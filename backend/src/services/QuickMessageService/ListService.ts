import { Sequelize, Op, WhereOptions } from "sequelize";
import QuickMessage from "../../models/QuickMessage";
import { GetCompanySetting } from "../../helpers/CheckSettings";

interface Request {
  searchParam?: string;
  pageNumber?: string;
  companyId: number | string;
  userId: number | string;
}

interface Response {
  records: QuickMessage[];
  count: number;
  hasMore: boolean;
}

const ListService = async ({
  searchParam = "",
  pageNumber = "1",
  companyId,
  userId
}: Request): Promise<Response> => {
  const normalizedSearch = (searchParam || "").toLowerCase().trim();
  const quickMessagesSetting = await GetCompanySetting(
    Number(companyId),
    "quickMessages",
    "company"
  );

  const whereCondition: WhereOptions<QuickMessage> = {
    companyId: {
      [Op.eq]: companyId
    }
  };

  if (quickMessagesSetting === "individual") {
    whereCondition.userId = {
      [Op.eq]: userId
    };
  }

  if (normalizedSearch) {
    whereCondition[Op.or] = [
      {
        shortcode: Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("shortcode")),
          "LIKE",
          `%${normalizedSearch}%`
        )
      },
      {
        message: Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("message")),
          "LIKE",
          `%${normalizedSearch}%`
        )
      }
    ];
  }

  const limit = 100;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: records } = await QuickMessage.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["shortcode", "ASC"]]
  });

  const hasMore = count > offset + records.length;

  return {
    records,
    count,
    hasMore
  };
};

export default ListService;
