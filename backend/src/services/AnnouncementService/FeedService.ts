import { Op } from "sequelize";
import Announcement from "../../models/Announcement";
import AppError from "../../errors/AppError";

interface Request {
  searchParam?: string;
  pageNumber?: string;
  unreadOnly?: boolean;
  userId: number;
  companyId: number;
  profile: string;
  isSuper: boolean;
}

interface FeedRecord {
  id: number;
  title: string;
  text: string;
  priority: number;
  readAt: Date | null;
  isRead: boolean;
}

interface Response {
  records: FeedRecord[];
  count: number;
  hasMore: boolean;
  unreadCount: number;
}

const FeedService = async ({
  searchParam = "",
  pageNumber = "1",
  unreadOnly = false,
  userId,
  companyId,
  profile,
  isSuper
}: Request): Promise<Response> => {
  // For PR 1: Only filter by status=true (active announcements)
  // targetAudience, scheduledAt, expiresAt will be added in PR 3
  let whereCondition: any = {
    status: true
  };

  // Apply search filter
  if (searchParam) {
    whereCondition = {
      ...whereCondition,
      [Op.or]: [
        {
          title: {
            [Op.iLike]: `%${searchParam}%`
          }
        }
      ]
    };
  }

  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  // Get total count for unreadCount (all visible, not just paginated)
  const allVisibleAnnouncements = await Announcement.findAll({
    where: whereCondition,
    attributes: ["id"],
    order: [["createdAt", "DESC"]]
  });

  const visibleIds = allVisibleAnnouncements.map(a => a.id);

  // For PR 1, AnnouncementRead table doesn't exist yet (PR 2)
  // So we treat all as unread for now
  const readAnnouncementIds: number[] = [];
  const readSet = new Set(readAnnouncementIds);

  // Filter for unread only if requested (no-op for PR 1)
  let finalWhereCondition = whereCondition;
  if (unreadOnly && readAnnouncementIds.length > 0) {
    finalWhereCondition = {
      ...whereCondition,
      id: { [Op.notIn]: readAnnouncementIds }
    };
  }

  const { count, rows: records } = await Announcement.findAndCountAll({
    where: finalWhereCondition,
    limit,
    offset,
    order: [["createdAt", "DESC"]]
  });

  const hasMore = count > offset + records.length;

  // Calculate unreadCount from all visible announcements
  const unreadCount = visibleIds.filter(id => !readSet.has(id)).length;

  // Transform records to include read status
  const feedRecords: FeedRecord[] = records.map(record => ({
    id: record.id,
    title: record.title,
    text: record.text,
    priority: record.priority,
    readAt: null,
    isRead: false
  }));

  return {
    records: feedRecords,
    count,
    hasMore,
    unreadCount
  };
};

export default FeedService;