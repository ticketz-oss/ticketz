import { Op, WhereOptions } from "sequelize";
import AppError from "../../errors/AppError";

export type Reader = Express.Request["user"];

export function visibleTo(profile: string, now = new Date()): WhereOptions {
  const targets = ["all"];
  if (profile === "admin") targets.push("admins");
  if (profile === "user") targets.push("users");
  return {
    status: true,
    targetAudience: { [Op.in]: targets },
    [Op.and]: [
      { [Op.or]: [{ scheduledAt: null }, { scheduledAt: { [Op.lte]: now } }] },
      { [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gt]: now } }] }
    ]
  };
}

export function positiveId(value: unknown): number {
  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value) ||
    Number(value) > 2147483647
  )
    throw new AppError("ERR_ANNOUNCEMENT_INVALID");
  return Number(value);
}

export function pagination({
  pageNumber = "1",
  searchParam = ""
}: {
  pageNumber?: unknown;
  searchParam?: unknown;
}) {
  if (typeof searchParam !== "string" || searchParam.length > 255)
    throw new AppError("ERR_ANNOUNCEMENT_INVALID");
  const limit = 20;
  return {
    limit,
    offset: limit * (positiveId(pageNumber) - 1),
    search: searchParam.trim()
      ? { title: { [Op.iLike]: `%${searchParam.trim()}%` } }
      : {}
  };
}
