import Announcement from "../../models/Announcement";
import { Files, withFiles } from "./announcementFiles";
import validateAnnouncement from "./validateAnnouncement";

export default async function CreateService(
  data: Partial<Announcement>,
  companyId: number,
  files: Files = {}
) {
  const values = validateAnnouncement(data);
  return withFiles(files, changes =>
    Announcement.create({ ...values, companyId, ...changes })
  );
}
