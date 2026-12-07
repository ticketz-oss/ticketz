/// <reference types="jest" />

import { Sequelize, WhereOptions } from "sequelize";
import Contact from "../../models/Contact";
import ListContactsService from "../../services/ContactServices/ListContactsService";

jest.mock("../../models/Contact", () => ({
  __esModule: true,
  default: { findAndCountAll: jest.fn() }
}));

const findContacts = Contact.findAndCountAll as jest.Mock;
const sequelize = new Sequelize("test", "test", "test", {
  dialect: "postgres",
  logging: false
});
const queryGenerator = sequelize.getQueryInterface().queryGenerator as {
  whereQuery: (where: WhereOptions) => string;
};

beforeEach(() => {
  findContacts.mockResolvedValue({ count: 0, rows: [] });
});

afterAll(async () => {
  await sequelize.close();
});

test("escapes SQL syntax in both name and number searches", async () => {
  await ListContactsService({ searchParam: "' OR 1=1 --", companyId: 7 });

  const { where } = findContacts.mock.calls[0][0];
  expect(queryGenerator.whereQuery(where)).toBe(
    `WHERE (LOWER(UNACCENT("Contact"."name")) LIKE concat('%', UNACCENT(''' or 1=1 --'), '%') OR "number" LIKE '%'' or 1=1 --%') AND "companyId" = 7`
  );
});

test("keeps accent-insensitive name and substring number search", async () => {
  await ListContactsService({ searchParam: " João ", companyId: 7 });

  const { where } = findContacts.mock.calls[0][0];
  expect(queryGenerator.whereQuery(where)).toBe(
    `WHERE (LOWER(UNACCENT("Contact"."name")) LIKE concat('%', UNACCENT('joão'), '%') OR "number" LIKE '%joão%') AND "companyId" = 7`
  );
});

test("keeps trailing-dot searches restricted to number suffixes", async () => {
  await ListContactsService({ searchParam: "123.", companyId: 7 });

  const { where } = findContacts.mock.calls[0][0];
  expect(queryGenerator.whereQuery(where)).toBe(
    `WHERE "companyId" = 7 AND "number" LIKE '%123'`
  );
});
