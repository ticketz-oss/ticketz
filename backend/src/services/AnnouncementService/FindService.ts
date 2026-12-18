import Announcement from "../../models/Announcement";
import Company from "../../models/Company";
import { Reader, visibleTo } from "./visibility";

export default async function FindService(companyId: number, user: Reader) {
  return Announcement.findAll({
    where: { companyId, ...(user.isSuper ? {} : visibleTo(user.profile)) },
    include: [{ model: Company, as: "company", attributes: ["id", "name"] }],
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"]
    ]
  });
}
