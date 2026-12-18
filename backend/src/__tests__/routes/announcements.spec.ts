/// <reference types="jest" />
import "express-async-errors";
import express, { NextFunction, Request, Response } from "express";
import request from "supertest";
import sharp from "sharp";
import * as XLSX from "xlsx";
import { sign } from "jsonwebtoken";
import { randomUUID } from "crypto";
import fs from "fs/promises";
import db from "../../database";
import AppError from "../../errors/AppError";
import User from "../../models/User";
import Announcement from "../../models/Announcement";
import AnnouncementRead from "../../models/AnnouncementRead";
import Company from "../../models/Company";
import routes from "../../routes/announcementRoutes";
import { filePath } from "../../services/AnnouncementService/announcementFiles";

const mockEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockEmit }));
jest.mock("../../libs/socket", () => ({
  getIO: () => ({ emit: mockEmit, to: mockTo })
}));
jest.mock("../../config/auth", () => ({ secret: "announcements-test" }));

// Opt in only on a disposable migrated database with the default company seed.
const integration =
  process.env.RUN_ANNOUNCEMENT_DB_TESTS === "1" &&
  process.env.DB_NAME?.endsWith("_test")
    ? describe
    : describe.skip;

integration("announcement API", () => {
  const app = express();
  app.use(express.json(), routes);
  app.use(
    (err: AppError, _req: Request, res: Response, _next: NextFunction) => {
      res.status(err.statusCode || 500).json({ error: err.message });
    }
  );
  const title = randomUUID();
  let admin: User;
  let agent: User;
  let other: User;
  let company: Company;
  const auth = (user: User) =>
    `Bearer ${sign({ id: user.id, companyId: user.companyId, profile: "admin", super: true }, "announcements-test")}`;
  const base = "/announcements";
  const data = { title, text: "old", status: true };
  beforeAll(async () => {
    company = await Company.create({ name: title, planId: 1 });
    const add = (profile: string, superUser = false, companyId = company.id) =>
      User.create({
        name: title,
        email: `${randomUUID()}@example.org`,
        password: "test",
        profile,
        super: superUser,
        companyId
      });
    admin = await add("admin", true, 1);
    agent = await add("user");
    other = await add("user");
  });
  afterAll(async () => {
    const rows = await Announcement.findAll({ where: { title } });
    await Promise.all(
      rows.map(row =>
        request(app)
          .delete(`${base}/${row.id}`)
          .set("Authorization", auth(admin))
      )
    );
    await User.destroy({ where: { name: title } });
    await company?.destroy();
    await db.close();
  });
  const post = () => request(app).post(base).set("Authorization", auth(admin));
  const get = (path: string, user = agent) =>
    request(app)
      .get(base + path)
      .set("Authorization", auth(user));
  const read = (id: number, user = agent) =>
    request(app).post(`${base}/${id}/read`).set("Authorization", auth(user));

  test("all entry points enforce current roles, dates and status", async () => {
    await request(app).get(base).expect(401);
    await request(app)
      .post(base)
      .set("Authorization", auth(agent))
      .send(data)
      .expect(403);
    await get("?status=all").expect(403);
    await get("?status=bogus", admin).expect(400);
    await get("/feed?pageNumber=-1").expect(400);
    await get("/feed?unreadOnly=no").expect(400);
    const hidden = [
      { status: false },
      { targetAudience: "admins" },
      { scheduledAt: "2099-12-18T00:00:00Z" },
      { expiresAt: "2001-12-18T00:00:00Z" }
    ];
    await Promise.all(
      hidden.map(async patch => {
        const { body } = await post()
          .send({ ...data, ...patch })
          .expect(200);
        await get(`/${body.id}`).expect(404);
        await get(`/${body.id}`, admin).expect(200);
        await read(body.id).expect(404);
      })
    );
    expect(mockEmit).toHaveBeenCalledWith("company-announcement", {
      action: "refresh"
    });
    expect((await get(`?searchParam=${title}`)).body.count).toBe(0);
    expect((await get(`/feed?searchParam=${title}`)).body.count).toBe(0);
    expect(
      (await get("/list?companyId=1")).body.some(row => row.title === title)
    ).toBe(false);
    expect(
      (await get(`?status=all&searchParam=${title}`, admin)).body.count
    ).toBe(4);
  });

  test("global feed, search-independent counts, concurrent reads, reactivation and cascades", async () => {
    const before = (await get("/feed")).body.unreadCount;
    const { body } = await post()
      .send({
        ...data,
        targetAudience: "users",
        companyId: 999,
        mediaPath: "ignored"
      })
      .expect(200);
    expect(body.companyId).toBe(1);
    expect(body.mediaPath).toBeFalsy();
    await read(body.id, admin).expect(404);
    const reads = await Promise.all(
      Array.from({ length: 5 }, () => read(body.id).expect(200))
    );
    expect(new Set(reads.map(r => r.body.readAt)).size).toBe(1);
    expect(mockTo).toHaveBeenCalledWith(`user-${agent.id}`);
    const path = `/feed?searchParam=${title}`;
    const feed = (await get(path).expect(200)).body;
    expect(feed.unreadCount).toBe(before);
    expect(feed.records[0].isRead).toBe(true);
    expect(feed.records[0]).not.toHaveProperty("text");
    expect((await get(path + "&unreadOnly=true")).body.count).toBe(0);
    expect((await get(path, other)).body.records[0].isRead).toBe(false);
    const url = `${base}/${body.id}`;
    await request(app)
      .put(url)
      .set("Authorization", auth(admin))
      .send({ status: false })
      .expect(200);
    await get(`/${body.id}`).expect(404);
    await request(app)
      .put(url)
      .set("Authorization", auth(admin))
      .send({ status: true })
      .expect(200);
    expect((await read(body.id)).body.readAt).toBe(reads[0].body.readAt);
    await request(app)
      .delete(url)
      .set("Authorization", auth(admin))
      .expect(200);
    expect(
      await AnnouncementRead.count({ where: { announcementId: body.id } })
    ).toBe(0);
  });

  test("validates spreadsheets, duplicate uploads and image size before publication", async () => {
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      book,
      XLSX.utils.aoa_to_sheet([["Example"], [42]]),
      "Data"
    );
    const sheet = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
    const { body } = await post()
      .field("data", JSON.stringify(data))
      .attach("attachment", sheet, "sample.xlsx")
      .expect(200);
    const media = `${base}/${body.id}/media-upload`;
    await request(app)
      .post(media)
      .set("Authorization", auth(admin))
      .attach("file", sheet, "one.xlsx")
      .attach("file", sheet, "two.xlsx")
      .expect(400);
    await request(app)
      .post(media)
      .set("Authorization", auth(admin))
      .attach("file", Buffer.from("not a worksheet"), "new.xlsx")
      .expect(400);
    await get(`/${body.id}/download`)
      .expect("Content-Disposition", /sample.xlsx/)
      .expect(200);
    const big = await sharp({
      create: { width: 4001, height: 3000, channels: 3, background: "blue" }
    })
      .png()
      .toBuffer();
    await post()
      .field("data", JSON.stringify(data))
      .attach("header", big, "big.png")
      .expect(400);
    await post()
      .field("data", JSON.stringify(data))
      .attach("header", Buffer.alloc(2097153), "oversize.jpg")
      .expect(400);
    await request(app)
      .delete(`${base}/${body.id}`)
      .set("Authorization", auth(admin))
      .expect(200);
  });

  test("authorized, independent files survive a failed replacement and are removed on deletion", async () => {
    const png = await sharp({
      create: { width: 1500, height: 600, channels: 3, background: "blue" }
    })
      .png()
      .toBuffer();
    const pdf = Buffer.from("%PDF-1.4\n%%EOF");
    const { body } = await post()
      .field(
        "data",
        JSON.stringify({
          ...data,
          content: "**Hello**",
          targetAudience: "users",
          actionButtons: [{ label: "Open", url: "https://example.org" }]
        })
      )
      .attach("header", png, "a.png")
      .attach("attachment", pdf, "report.pdf")
      .expect(200);
    expect(body.text).toBe("Hello");
    const url = `/${body.id}`;
    const image = await get(url + "/header-image").expect(200);
    expect(image.body.length).toBeLessThanOrEqual(150 * 1024);
    expect((await sharp(image.body).metadata()).width).toBe(1000);
    await get(url + "/download")
      .expect("Content-Disposition", /attachment.*report.pdf/)
      .expect(200);
    await get(url + "/download?view=feed", admin).expect(404);
    await request(app)
      .post(base + url + "/header-image")
      .set("Authorization", auth(admin))
      .attach("file", Buffer.from("<svg/>"), "fake.png")
      .expect(400);
    await get(url + "/header-image").expect(200);
    await request(app)
      .delete(base + url + "/media-upload")
      .set("Authorization", auth(admin))
      .expect(200);
    await get(url + "/download").expect(404);
    await get(url + "/header-image").expect(200);
    await request(app)
      .delete(base + url)
      .set("Authorization", auth(admin))
      .expect(200);
    await expect(fs.stat(filePath(body.headerImagePath))).rejects.toMatchObject(
      { code: "ENOENT" }
    );
  });
});
