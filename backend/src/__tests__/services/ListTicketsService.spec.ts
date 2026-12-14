/// <reference types="jest" />

import { Op } from "sequelize";
import ListTicketsService from "../../services/TicketServices/ListTicketsService";
import Ticket from "../../models/Ticket";
import ShowUserService from "../../services/UserServices/ShowUserService";
import { GetCompanySetting } from "../../helpers/CheckSettings";

jest.mock("../../models/Ticket", () => ({
  __esModule: true,
  default: {
    findAll: jest.fn()
  }
}));

jest.mock("../../services/UserServices/ShowUserService", () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock("../../helpers/CheckSettings", () => ({
  GetCompanySetting: jest.fn()
}));

jest.mock("../../models/TicketTag", () => ({ __esModule: true, default: {} }));
jest.mock("../../models/ContactTag", () => ({ __esModule: true, default: {} }));

describe("ListTicketsService cursor pagination", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (ShowUserService as jest.Mock).mockResolvedValue({
      id: 1,
      profile: "admin"
    });
    (GetCompanySetting as jest.Mock).mockResolvedValue("disabled");
  });

  it("queries limit+1 and returns hasMore=true with 40 items when more older tickets exist", async () => {
    const fakeRows = Array.from({ length: 41 }, (_, i) => ({
      id: 1000 - i,
      updatedAt: new Date(1797000000000 - i * 1000)
    }));
    (Ticket.findAll as jest.Mock).mockResolvedValue(fakeRows);

    const res = await ListTicketsService({
      userId: "1",
      companyId: 1,
      queueIds: [1],
      tags: [],
      users: [],
      status: "pending",
      showAll: "true"
    });

    expect(Ticket.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        limit: 41
      })
    );
    expect(res.hasMore).toBe(true);
    expect(res.tickets).toHaveLength(40);
    expect(res.tickets[39].id).toBe(961);
  });

  it("returns hasMore=false and applies composite (updatedAt, id) cursor filter", async () => {
    (Ticket.findAll as jest.Mock).mockResolvedValue([
      { id: 500, updatedAt: new Date("2026-12-10T10:00:00.000Z") }
    ]);

    const cursorDate = "2026-12-11T10:00:00.000Z";
    const res = await ListTicketsService({
      userId: "1",
      companyId: 1,
      queueIds: [1],
      tags: [],
      users: [],
      status: "pending",
      showAll: "true",
      nextUpdatedAt: cursorDate,
      nextTicketId: 888
    });

    expect(res.hasMore).toBe(false);
    expect(res.tickets).toHaveLength(1);

    const callArg = (Ticket.findAll as jest.Mock).mock.calls[0][0];
    const andClauses = callArg.where[Op.and];
    expect(andClauses).toEqual(
      expect.arrayContaining([
        {
          [Op.or]: [
            { updatedAt: { [Op.lt]: new Date(cursorDate) } },
            {
              updatedAt: new Date(cursorDate),
              id: { [Op.lt]: 888 }
            }
          ]
        }
      ])
    );
  });
});
