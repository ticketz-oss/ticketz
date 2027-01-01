import moment from "moment";
import AppError from "../../errors/AppError";
import { plainText, validateButtons } from "../../helpers/announcementContent";
import Announcement from "../../models/Announcement";

type AnnouncementInput = Partial<
  Pick<
    Announcement,
    | "title"
    | "text"
    | "content"
    | "actionButtons"
    | "status"
    | "priority"
    | "targetAudience"
    | "footer"
  >
> & { scheduledAt?: Date | string; expiresAt?: Date | string };

function instant(value: unknown): Date | null {
  if (value === null || value === undefined) return null;
  if (
    typeof value !== "string" ||
    !/T.*(Z|[+-]\d\d:\d\d)$/.test(value) ||
    !moment(value, moment.ISO_8601, true).isValid() ||
    !Number.isFinite(Date.parse(value))
  )
    throw new AppError("ERR_ANNOUNCEMENT_DATES");
  return new Date(value);
}

export default function validateAnnouncement(
  data: AnnouncementInput,
  previous?: Announcement
) {
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new AppError("ERR_ANNOUNCEMENT_INVALID");
  const {
    title = previous?.title,
    priority = previous?.priority ?? 3,
    status = previous?.status ?? false,
    targetAudience = previous?.targetAudience ?? "all",
    footer = previous?.footer ?? null,
    actionButtons = previous?.actionButtons ?? null
  } = data;
  const scheduledAt =
    data.scheduledAt === undefined
      ? (previous?.scheduledAt ?? null)
      : instant(data.scheduledAt);
  const expiresAt =
    data.expiresAt === undefined
      ? (previous?.expiresAt ?? null)
      : instant(data.expiresAt);
  if (scheduledAt && expiresAt && expiresAt <= scheduledAt)
    throw new AppError("ERR_ANNOUNCEMENT_DATES");
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 255 ||
    ![1, 2, 3].includes(priority) ||
    typeof status !== "boolean" ||
    !["all", "admins", "users"].includes(targetAudience) ||
    (footer !== null && (typeof footer !== "string" || footer.length > 120))
  )
    throw new AppError("ERR_ANNOUNCEMENT_INVALID");
  validateButtons(actionButtons);
  // Older clients only submit text. Keep Markdown until that text actually changes.
  const { text = previous?.text } = data;
  const {
    content = text === previous?.text ? (previous?.content ?? null) : null
  } = data;
  const fallback = content === null ? text : plainText(content);
  if (
    typeof fallback !== "string" ||
    !fallback.trim() ||
    (fallback !== previous?.text && Buffer.byteLength(fallback) > 20480)
  )
    throw new AppError("ERR_ANNOUNCEMENT_CONTENT");
  return {
    title: title.trim(),
    priority,
    status,
    targetAudience,
    scheduledAt,
    expiresAt,
    content,
    text: fallback,
    footer: footer?.trim() || null,
    actionButtons
  };
}
