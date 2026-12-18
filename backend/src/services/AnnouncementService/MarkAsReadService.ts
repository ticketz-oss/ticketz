import Announcement from "../../models/Announcement";
import AnnouncementRead from "../../models/AnnouncementRead";
import AppError from "../../errors/AppError";
import { Reader, visibleTo } from "./visibility";

export default async function MarkAsReadService(
  announcementId: number,
  user: Reader
) {
  return Announcement.sequelize.transaction(async transaction => {
    // Keep the announcement visible and prevent concurrent deletion until the insert commits.
    const record = await Announcement.findOne({
      where: { id: announcementId, ...visibleTo(user.profile) },
      attributes: ["id"],
      transaction,
      lock: transaction.LOCK.SHARE
    });
    if (!record) throw new AppError("ERR_NO_ANNOUNCEMENT_FOUND", 404);
    const where = { announcementId, userId: Number(user.id) };
    await AnnouncementRead.bulkCreate([where], {
      ignoreDuplicates: true,
      transaction
    });
    const read = await AnnouncementRead.findOne({
      where,
      transaction,
      rejectOnEmpty: true
    });
    return { readAt: read.readAt };
  });
}
