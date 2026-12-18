import Announcement from "../../models/Announcement";
import { Files, withFiles } from "./announcementFiles";
import ShowService from "./ShowService";
import validateAnnouncement from "./validateAnnouncement";

export default async function UpdateService(
  id: number,
  data: Partial<Announcement> | null,
  files: Files = {}
) {
  return withFiles(files, (changes, obsolete) =>
    Announcement.sequelize.transaction(async transaction => {
      const record = await ShowService(id, null, transaction);
      if ("headerImagePath" in changes) obsolete.push(record.headerImagePath);
      if ("mediaPath" in changes) obsolete.push(record.mediaPath);
      const values = data === null ? {} : validateAnnouncement(data, record);
      return record.update({ ...values, ...changes }, { transaction });
    })
  );
}
