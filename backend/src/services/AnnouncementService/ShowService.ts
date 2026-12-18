import { Transaction } from "sequelize";
import Announcement from "../../models/Announcement";
import AppError from "../../errors/AppError";
import { visibleTo } from "./visibility";

export default async function ShowService(
  id: number,
  profile: string | null,
  transaction?: Transaction
) {
  const record = await Announcement.findOne({
    where: { id, ...(profile === null ? {} : visibleTo(profile)) },
    transaction,
    lock: transaction?.LOCK.UPDATE
  });
  if (!record) throw new AppError("ERR_NO_ANNOUNCEMENT_FOUND", 404);
  return record;
}
