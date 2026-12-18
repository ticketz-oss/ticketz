import AppError from "../../errors/AppError";
import Announcement from "../../models/Announcement";
import AnnouncementRead from "../../models/AnnouncementRead";
import { pagination, Reader, visibleTo } from "./visibility";

export default async function FeedService(
  query: { searchParam?: unknown; pageNumber?: unknown; unreadOnly?: unknown },
  user: Reader
) {
  const { unreadOnly = "false" } = query;
  if (unreadOnly !== "true" && unreadOnly !== "false")
    throw new AppError("ERR_ANNOUNCEMENT_INVALID");
  const { limit, offset, search } = pagination(query);
  const scope = visibleTo(user.profile);
  // The unique (announcementId, userId) index guarantees at most one joined row.
  const join = {
    model: AnnouncementRead,
    as: "reads",
    required: false,
    duplicating: false,
    where: { userId: user.id }
  };
  const unread = { "$reads.userId$": null };
  const [{ rows, count }, unreadCount] = await Promise.all([
    Announcement.findAndCountAll({
      attributes: ["id", "title", "priority", "createdAt"],
      where: { ...scope, ...search, ...(unreadOnly === "true" ? unread : {}) },
      include: [{ ...join, attributes: ["readAt"] }],
      limit,
      offset,
      order: [
        ["createdAt", "DESC"],
        ["id", "DESC"]
      ]
    }),
    Announcement.count({
      where: { ...scope, ...unread },
      include: [{ ...join, attributes: [] }]
    })
  ]);
  const records = rows.map(({ id, title, priority, createdAt, reads }) => {
    const readAt = reads[0]?.readAt ?? null;
    return { id, title, priority, createdAt, readAt, isRead: !!readAt };
  });
  return {
    records,
    count,
    hasMore: count > offset + records.length,
    unreadCount
  };
}
