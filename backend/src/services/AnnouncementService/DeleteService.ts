import Announcement from "../../models/Announcement";
import { cleanup } from "./announcementFiles";
import ShowService from "./ShowService";

export default async function DeleteService(id: number) {
  const paths = await Announcement.sequelize.transaction(async transaction => {
    const record = await ShowService(id, null, transaction);
    await record.destroy({ transaction });
    return [record.headerImagePath, record.mediaPath];
  });
  await cleanup(paths);
}
