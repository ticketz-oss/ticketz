/// <reference types="jest" />
import { plainText, validateButtons } from "../../helpers/announcementContent";
import {
  pagination,
  positiveId
} from "../../services/AnnouncementService/visibility";
import validateAnnouncement from "../../services/AnnouncementService/validateAnnouncement";
import Announcement from "../../models/Announcement";

const valid = { title: "Update", text: "Legacy text", status: true };
const button = { label: "Read", url: "https://example.org/news" };

test("keeps line breaks, generates text and protects server-managed fields", () => {
  const input = {
    ...valid,
    content: "## Hello\n**World**\n- [News](https://example.org)",
    mediaPath: "forged",
    companyId: 99
  };
  const data = validateAnnouncement(input);
  expect(data.text).toBe("Hello\nWorld\nNews");
  expect(data).not.toHaveProperty("mediaPath");
  expect(data).not.toHaveProperty("companyId");
  const old = data as unknown as Announcement;
  expect(validateAnnouncement({ text: data.text }, old).content).toBe(
    data.content
  );
  expect(validateAnnouncement(valid, old).content).toBeNull();
});

test.each([
  "<script>x</script>",
  "hello <b>x</b>",
  "![x](https://example.org/img)",
  "[x](javascript:alert(1))",
  "[x](data:text/html,a)",
  "[x](file:///etc)",
  "[x](http://example.org)",
  "[x](https://me:pw@example.org)",
  "é".repeat(10241)
])("rejects unsupported Markdown %#", value => {
  expect(() => plainText(value)).toThrow();
});

test("button and footer limits", () => {
  validateButtons([button, button, button]);
  expect(() => validateButtons(Array(4).fill(button))).toThrow();
  expect(() => validateButtons([{ ...button, extra: true }])).toThrow();
  expect(() =>
    validateButtons([{ ...button, url: "https://user@example.org" }])
  ).toThrow();
  expect(() =>
    validateButtons([{ ...button, label: " ".repeat(2) }])
  ).toThrow();
  expect(() =>
    validateButtons([{ ...button, label: "x".repeat(26) }])
  ).toThrow();
  expect(() =>
    validateAnnouncement({ ...valid, footer: "x".repeat(121) })
  ).toThrow();
});

test("requires an explicit time zone and compares instants", () => {
  const parse = (start: string, end: string) =>
    validateAnnouncement({
      ...valid,
      scheduledAt: start,
      expiresAt: end
    });
  expect(
    parse(
      "2026-12-18T08:00:00-03:00",
      "2026-12-18T11:01:00Z"
    ).scheduledAt.toISOString()
  ).toBe("2026-12-18T11:00:00.000Z");
  expect(() => parse("2026-12-18T08:00:00", "2026-12-18T12:00:00Z")).toThrow();
  expect(() =>
    parse("2026-12-18T08:00:00-03:00", "2026-12-18T11:00:00Z")
  ).toThrow();
  expect(() =>
    validateAnnouncement({ ...valid, targetAudience: "admin" })
  ).toThrow();
});
test("rejects malformed ids, pages and structured search values", () => {
  expect(() => positiveId("3foo")).toThrow();
  expect(() => pagination({ pageNumber: "0" })).toThrow();
  expect(() => pagination({ searchParam: ["title"] })).toThrow();
});
