/// <reference types="jest" />

import { sendWithLidFallback } from "../../services/WbotServices/sendWithLidFallback";
import WhatsappLidMap from "../../models/WhatsappLidMap";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";

jest.mock("../../models/WhatsappLidMap", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    create: jest.fn()
  }
}));

const makeTicket = (number: string, lid?: string) => {
  const contact = Object.create(Contact.prototype);
  contact.id = 1351;
  contact.number = number;
  contact.isGroup = false;
  contact.whatsappLidMap = lid ? { lid } : undefined;

  const ticket = Object.create(Ticket.prototype);
  ticket.id = 1129;
  ticket.companyId = 1;
  ticket.contactId = 1351;
  ticket.isGroup = false;
  ticket.contact = contact;
  return ticket as Ticket;
};

beforeEach(() => {
  jest.clearAllMocks();
});

test("sends cleanly with primary PN JID when accepted", async () => {
  const ticket = makeTicket("5544998599803", "49765937106999@lid");
  const wbot = { onWhatsApp: jest.fn() } as any;
  const sendFn = jest.fn().mockResolvedValue({ key: { id: "msg1" } });

  const result = await sendWithLidFallback(ticket, wbot, sendFn);

  expect(sendFn).toHaveBeenCalledTimes(1);
  expect(sendFn).toHaveBeenCalledWith("554498599803@s.whatsapp.net");
  expect(result.targetJid).toBe("554498599803@s.whatsapp.net");
});

test("falls back to @lid when primary PN JID fails with 400 bad-request", async () => {
  const ticket = makeTicket("5544998599803");
  (WhatsappLidMap.findOne as jest.Mock).mockResolvedValue({
    lid: "49765937106999@lid"
  });
  const wbot = { onWhatsApp: jest.fn() } as any;
  const err400 = Object.assign(new Error("bad-request"), { data: 400 });
  const sendFn = jest
    .fn()
    .mockRejectedValueOnce(err400)
    .mockResolvedValueOnce({ key: { id: "msg2" } });

  const result = await sendWithLidFallback(ticket, wbot, sendFn);

  expect(sendFn).toHaveBeenNthCalledWith(1, "554498599803@s.whatsapp.net");
  expect(sendFn).toHaveBeenNthCalledWith(2, "49765937106999@lid");
  expect(result.targetJid).toBe("49765937106999@lid");
});

test("resolves missing @lid via wbot.onWhatsApp on bad-request fallback", async () => {
  const ticket = makeTicket("5544998599803");
  (WhatsappLidMap.findOne as jest.Mock).mockResolvedValue(null);
  (WhatsappLidMap.create as jest.Mock).mockResolvedValue({});
  const wbot = {
    onWhatsApp: jest
      .fn()
      .mockResolvedValue([{ exists: true, jid: "554498599803@s.whatsapp.net", lid: "49765937106999@lid" }])
  } as any;
  const err400 = Object.assign(new Error("bad-request"), { data: 400 });
  const sendFn = jest
    .fn()
    .mockRejectedValueOnce(err400)
    .mockResolvedValueOnce({ key: { id: "msg3" } });

  const result = await sendWithLidFallback(ticket, wbot, sendFn);

  expect(wbot.onWhatsApp).toHaveBeenCalledWith("554498599803@s.whatsapp.net");
  expect(WhatsappLidMap.create).toHaveBeenCalledWith({
    companyId: 1,
    lid: "49765937106999@lid",
    contactId: 1351
  });
  expect(result.targetJid).toBe("49765937106999@lid");
});
