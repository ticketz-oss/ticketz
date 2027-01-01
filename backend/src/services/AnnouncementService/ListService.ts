import { Op, WhereOptions } from "sequelize";
import AppError from "../../errors/AppError";
import Announcement from "../../models/Announcement";
import { Reader, pagination, visibleTo } from "./visibility";

export default async function ListService(
  query: { status?: unknown; searchParam?: unknown; pageNumber?: unknown },
  user: Reader
) {
  const { status = "true" } = query;
  if (status !== "true" && status !== "false" && status !== "all")
    throw new AppError("ERR_ANNOUNCEMENT_INVALID");
  if (!user.isSuper && status !== "true")
    throw new AppError("ERR_UNAUTHORIZED", 403);
  const { limit, offset, search } = pagination(query);
  let scope: WhereOptions = visibleTo(user.profile);
  if (user.isSuper) {
    scope =
      status === "all"
        ? {}
        : { status: status === "true" ? true : { [Op.or]: [false, null] } };
  }
  const { count, rows: records } = await Announcement.findAndCountAll({
    where: { ...scope, ...search },
    limit,
    offset,
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"]
    ]
  });
  return { records, count, hasMore: count > offset + records.length };
}
