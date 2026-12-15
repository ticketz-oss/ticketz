import { Sequelize, Op, WhereOptions, Order } from "sequelize";
import Contact from "../../models/Contact";

interface Request {
  searchParam?: string;
  pageNumber?: string;
  companyId: number;
}

interface Response {
  contacts: Contact[];
  count: number;
  hasMore: boolean;
}

const ListContactsService = async ({
  searchParam = "",
  pageNumber = "1",
  companyId
}: Request): Promise<Response> => {
  const normalizedSearchParam = (searchParam || "").toLowerCase().trim();
  const isNumberSuffixSearch = /^\d+\.$/.test(normalizedSearchParam);
  const numberSuffix = isNumberSuffixSearch
    ? normalizedSearchParam.slice(0, -1)
    : "";
  const digitsOnly = normalizedSearchParam.replace(/\D/g, "");

  const whereCondition: WhereOptions<Contact> = {
    companyId: {
      [Op.eq]: companyId
    }
  };

  if (isNumberSuffixSearch) {
    whereCondition.number = {
      [Op.like]: `%${numberSuffix}`
    };
  } else if (normalizedSearchParam) {
    const orConditions: any[] = [
      {
        name: Sequelize.where(
          Sequelize.fn(
            "LOWER",
            Sequelize.fn("UNACCENT", Sequelize.col("Contact.name"))
          ),
          {
            [Op.like]: Sequelize.fn(
              "concat",
              "%",
              Sequelize.fn("UNACCENT", normalizedSearchParam),
              "%"
            )
          }
        )
      },
      { number: { [Op.like]: `%${normalizedSearchParam}%` } }
    ];

    if (digitsOnly.length >= 3 && digitsOnly !== normalizedSearchParam) {
      orConditions.push({ number: { [Op.like]: `%${digitsOnly}%` } });
    }

    if (normalizedSearchParam.includes("@")) {
      orConditions.push({
        email: { [Op.iLike]: `%${normalizedSearchParam}%` }
      });
    }

    whereCondition[Op.or] = orConditions;
  }

  const limit = normalizedSearchParam ? 40 : 20;
  const offset = limit * (+pageNumber - 1);

  const order: Order =
    normalizedSearchParam && !isNumberSuffixSearch
      ? [
          [
            Sequelize.fn(
              "starts_with",
              Sequelize.fn(
                "UNACCENT",
                Sequelize.fn("LOWER", Sequelize.col("Contact.name"))
              ),
              Sequelize.fn("UNACCENT", normalizedSearchParam)
            ),
            "DESC"
          ],
          [Sequelize.col("Contact.name"), "ASC"]
        ]
      : [[Sequelize.col("Contact.name"), "ASC"]];

  const { count, rows: contacts } = await Contact.findAndCountAll({
    where: whereCondition,
    include: ["tags"],
    limit,
    offset,
    order
  });

  const hasMore = count > offset + contacts.length;

  return {
    contacts,
    count,
    hasMore
  };
};

export default ListContactsService;
