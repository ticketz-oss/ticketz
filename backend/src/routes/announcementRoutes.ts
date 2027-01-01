import express, { RequestHandler } from "express";
import multer from "multer";
import isAuth from "../middleware/isAuth";
import AppError from "../errors/AppError";
import User from "../models/User";
import * as controller from "../controllers/AnnouncementController";

const routes = express.Router();
const uploader = (mb: number, count: number) =>
  multer({
    storage: multer.memoryStorage(),
    limits: {
      files: count,
      fileSize: mb * 1024 * 1024 + 1,
      fields: 1,
      fieldSize: 160 * 1024
    }
  });
let activeUploads = 0;
const upload =
  (handler: RequestHandler): RequestHandler =>
  (req, res, next) => {
    if (!req.is("multipart/form-data")) return next();
    if (activeUploads >= 2)
      return next(new AppError("ERR_ANNOUNCEMENT_FILE", 429));
    activeUploads++;
    res.once("close", () => {
      activeUploads--;
    });
    return handler(req, res, err =>
      next(err ? new AppError("ERR_ANNOUNCEMENT_FILE") : undefined)
    );
  };
const form = upload(
  uploader(10, 2).fields([
    { name: "attachment", maxCount: 1 },
    { name: "header", maxCount: 1 }
  ])
);

routes.use("/announcements", isAuth, async (req, res, next) => {
  const user = await User.findByPk(req.user.id, {
    attributes: ["profile", "super", "companyId"]
  });
  if (!user) throw new AppError("ERR_UNAUTHORIZED", 401);
  req.user = {
    ...req.user,
    profile: user.profile,
    companyId: user.companyId,
    isSuper: user.super
  };
  res.set("Cache-Control", "private, no-store");
  next();
});

routes.get("/announcements/list", controller.findList);
routes.get("/announcements", controller.index);
routes.get("/announcements/feed", controller.feed);
routes.post("/announcements/:id/read", controller.markAsRead);
routes.get("/announcements/:id", controller.show);
const admin: RequestHandler = (req, res, next) => {
  if (!req.user.isSuper) throw new AppError("ERR_UNAUTHORIZED", 403);
  next();
};
routes.post("/announcements", admin, form, controller.store);
routes.put("/announcements/:id", admin, form, controller.update);
routes.delete("/announcements/:id", admin, controller.remove);

[true, false].forEach(header => {
  const base = header
    ? "/announcements/:id/header-image"
    : "/announcements/:id/media-upload";
  routes.post(
    base,
    admin,
    upload(uploader(header ? 2 : 10, 1).single("file")),
    controller.changeFile(header)
  );
  routes.delete(base, admin, controller.changeFile(header));
  routes.get(
    header ? base : "/announcements/:id/download",
    controller.download(header)
  );
});

export default routes;
