/// <reference types="jest" />

import { reactAndNotify } from "../../services/OsPhotoImportService";
import CreateMessageService from "../../services/MessageServices/CreateMessageService";
import Message from "../../models/Message";

jest.mock("../../libs/wbot", () => ({
  getWbot: jest.fn()
}));

jest.mock("../../services/MessageServices/CreateMessageService", () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue({ id: "REACT_DB" })
}));

jest.mock("../../models/Message", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn()
  }
}));

jest.mock("../../models/Ticket", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn()
  }
}));

jest.mock("../../models/Contact", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn()
  }
}));

jest.mock("../../models/Whatsapp", () => ({
  __esModule: true,
  default: {
    findByPk: jest.fn()
  }
}));

describe("OsPhotoImportService reactAndNotify", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("persists auto-reactions on the group ticket via CreateMessageService after WhatsApp react", async () => {
    const groupJid = "120363311225970517@g.us";
    const sendMessage = jest.fn().mockResolvedValue({
      key: { id: "3EB0SENTREACT1", remoteJid: groupJid, fromMe: true },
      status: 1
    });

    (Message.findOne as jest.Mock).mockResolvedValue({
      ticket: { id: 1086, companyId: 1 }
    });

    const itemKey = {
      id: "A546DA6C688C97761C7E4B7DE4DB689D",
      remoteJid: groupJid,
      fromMe: false,
      participant: "172979891781783@lid"
    };

    await reactAndNotify(
      { id: 3, sendMessage } as any,
      groupJid,
      [
        {
          messageId: "A546DA6C688C97761C7E4B7DE4DB689D",
          key: itemKey,
          mimetype: "image/jpeg",
          filename: "photo.jpg",
          caption: "Os 4614",
          quotedOs: null,
          senderKey: "554499482000@s.whatsapp.net",
          senderName: "Marcelo"
        }
      ],
      "✅"
    );

    expect(sendMessage).toHaveBeenCalledWith(groupJid, {
      react: {
        text: "✅",
        key: itemKey
      }
    });

    expect(CreateMessageService).toHaveBeenCalledWith(
      expect.objectContaining({
        companyId: 1,
        messageData: expect.objectContaining({
          id: "3EB0SENTREACT1",
          ticketId: 1086,
          body: "✅",
          fromMe: true,
          mediaType: "reactionMessage",
          quotedMsgId: "A546DA6C688C97761C7E4B7DE4DB689D"
        })
      })
    );
  });
});
