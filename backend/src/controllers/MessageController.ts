import { Request, Response } from "express";
import fs from "fs";
import { Op, Sequelize, WhereOptions } from "sequelize";
import AppError from "../errors/AppError";

import SetTicketMessagesAsRead from "../helpers/SetTicketMessagesAsRead";
import { getIO } from "../libs/socket";
import Queue from "../models/Queue";
import User from "../models/User";
import Whatsapp from "../models/Whatsapp";

import ListMessagesService from "../services/MessageServices/ListMessagesService";
import ShowTicketService from "../services/TicketServices/ShowTicketService";
import DeleteWhatsAppMessage from "../services/WbotServices/DeleteWhatsAppMessage";
import SendWhatsAppMedia from "../services/WbotServices/SendWhatsAppMedia";
import SendWhatsAppMessage from "../services/WbotServices/SendWhatsAppMessage";
import CheckContactNumber from "../services/WbotServices/CheckNumber";
import EditWhatsAppMessage from "../services/WbotServices/EditWhatsAppMessage";

import { logger } from "../utils/logger";
import { MessageData } from "../helpers/SendMessage";
import Message from "../models/Message";
import Contact from "../models/Contact";
import Ticket from "../models/Ticket";
import OldMessage from "../models/OldMessage";
import ForwardMessageService from "../services/MessageServices/ForwardMessageService";
import { getWbot } from "../libs/wbot";
import { verifyMessage } from "../services/WbotServices/wbotMessageListener";
import { getJidOf } from "../services/WbotServices/getJidOf";
import ShowContactService from "../services/ContactServices/ShowContactService";
import { verifyContact } from "../services/WbotServices/verifyContact";
import { isBrazilianLocalNumber } from "../helpers/NormalizePhone";

type IndexQuery = {
  nextId?: string;
  markAsRead: string;
  minUpdatedAt?: string;
  aroundMessageId?: string;
};

type ForwardData = {
  contactId: number;
  ticketId: number;
  messageId: string;
  queueId: number;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { ticketId } = req.params;
  const { nextId, markAsRead, minUpdatedAt, aroundMessageId } =
    req.query as IndexQuery;
  const { companyId, profile } = req.user;
  const queues: number[] = [];

  const user = await User.findByPk(req.user.id, {
    include: [{ model: Queue, as: "queues" }]
  });

  if (profile !== "admin") {
    user.queues.forEach(queue => {
      queues.push(queue.id);
    });
  }

  const {
    count,
    messages,
    ticket,
    hasMore,
    nextId: responseNextId
  } = await ListMessagesService({
    nextId,
    ticketId,
    user,
    companyId,
    queues,
    minUpdatedAt,
    aroundMessageId
  });

  if (ticket.channel === "whatsapp" && markAsRead === "true") {
    SetTicketMessagesAsRead(ticket);
  }

  return res.json({ count, messages, ticket, hasMore, nextId: responseNextId });
};

export const historyByMessageId = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { messageId } = req.params;
  const { companyId } = req.user;

  const message = await Message.findOne({
    where: {
      id: messageId,
      companyId
    },
    attributes: ["id"],
    include: [
      {
        model: Ticket,
        as: "ticket",
        attributes: [
          "id",
          "companyId",
          "status",
          "userId",
          "queueId",
          "isGroup"
        ]
      }
    ]
  });

  if (!message) {
    throw new AppError("ERR_MESSAGE_NOT_FOUND", 404);
  }

  const ticket = message.ticket as Ticket;

  if (ticket.companyId !== companyId) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const oldMessages = await OldMessage.findAll({
    where: {
      messageId
    },
    order: [["createdAt", "ASC"]]
  });

  return res.json({ oldMessages });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { ticketId } = req.params;
  const { body, quotedMsg }: MessageData = req.body;
  const medias = req.files as Express.Multer.File[];
  const { companyId } = req.user;
  const userId = Number(req.user.id) || null;

  let ticket = await ShowTicketService(ticketId, companyId);
  const { channel } = ticket;
  if (channel === "whatsapp") {
    await SetTicketMessagesAsRead(ticket);
    if (!ticket.isGroup) {
      const contact = await ShowContactService(ticket.contactId, companyId);
      if (
        !contact.number.includes("@") &&
        (!contact.whatsappLidMap || isBrazilianLocalNumber(contact.number))
      ) {
        await verifyContact(
          { id: `${contact.number}@s.whatsapp.net`, name: contact.name },
          getWbot(ticket.whatsappId),
          companyId
        );
        ticket = await ShowTicketService(ticketId, companyId);
      }
    }
  }

  if (medias) {
    if (channel === "whatsapp") {
      const isViewOnce =
        req.body.isViewOnce === "true" || req.body.isViewOnce === true;
      await Promise.all(
        medias.map(async (media: Express.Multer.File, index: number) => {
          await SendWhatsAppMedia({
            media,
            ticket,
            caption: index === 0 && body ? body : undefined,
            isViewOnce
          });
          fs.unlinkSync(media.path);
        })
      );
    }
  } else if (channel === "whatsapp") {
    await SendWhatsAppMessage({ body, ticket, userId, quotedMsg });
  }

  return res.send();
};

export const react = async (req: Request, res: Response): Promise<Response> => {
  const { messageId } = req.params;
  const { companyId } = req.user;
  const { ticketId, emoji } = req.body;

  const message = await Message.findOne({
    where: {
      id: messageId,
      ticketId
    }
  });

  if (!message) {
    throw new AppError("ERR_MESSAGE_NOT_FOUND", 404);
  }

  const ticket = await ShowTicketService(ticketId, companyId);
  const wbot = getWbot(ticket.whatsappId);

  if (!wbot) {
    throw new AppError("ERR_WHATSAPP_NOT_FOUND", 500);
  }

  const msg = JSON.parse(message.dataJson);

  const sentMessage = await wbot.sendMessage(getJidOf(ticket), {
    react: {
      text: emoji,
      key: msg.key
    }
  });

  if (!sentMessage) {
    throw new AppError("ERR_WHATSAPP_MESSAGE_NOT_SENT", 500);
  }

  await verifyMessage(sentMessage, ticket, ticket.contact);
  return res.send();
};

export const edit = async (req: Request, res: Response): Promise<Response> => {
  const { messageId } = req.params;
  const { companyId } = req.user;
  const userId = Number(req.user.id) || null;
  const { body }: MessageData = req.body;

  const { ticketId, message } = await EditWhatsAppMessage({
    messageId,
    companyId,
    userId,
    body
  });

  const io = getIO();
  io.to(ticketId.toString()).emit(`company-${companyId}-appMessage`, {
    action: "update",
    message
  });

  return res.send();
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { messageId } = req.params;
  const { companyId } = req.user;

  const message = await DeleteWhatsAppMessage(messageId);

  const io = getIO();
  io.to(message.ticketId.toString()).emit(`company-${companyId}-appMessage`, {
    action: "update",
    message
  });

  return res.send();
};

export const forward = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { contactId, ticketId, messageId, queueId }: ForwardData = req.body;
  const { companyId } = req.user;

  const user = await User.findByPk(req.user.id, {
    include: [{ model: Queue, as: "queues" }]
  });

  if (
    user.profile !== "admin" &&
    queueId &&
    !user.queues.find(q => q.id === queueId)
  ) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }

  const message = await Message.findOne({
    where: {
      id: messageId,
      ticketId
    },
    include: [
      {
        model: Ticket,
        as: "ticket",
        include: [
          {
            model: Whatsapp,
            as: "whatsapp"
          }
        ]
      },
      "contact"
    ]
  });

  if (!message) {
    throw new AppError("ERR_MESSAGE_NOT_FOUND", 404);
  }

  const contact = await Contact.findByPk(contactId);

  if (!contact) {
    throw new AppError("ERR_CONTACT_NOT_FOUND", 404);
  }

  const queue = queueId && (await Queue.findByPk(queueId));

  if (queueId && !queue) {
    throw new AppError("ERR_QUEUE_NOT_FOUND", 404);
  }

  if (
    message.companyId !== companyId ||
    contact.companyId !== companyId ||
    (queue && queue.companyId !== companyId)
  ) {
    throw new AppError("ERR_ACCESS_DENIED", 403);
  }

  await ForwardMessageService(user, message, contact, queue);

  return res.send();
};

export const send = async (req: Request, res: Response): Promise<Response> => {
  const { whatsappId } = req.params;
  const messageData: MessageData = req.body;
  const medias = req.files as Express.Multer.File[];

  if (messageData.number === undefined) {
    throw new AppError("ERR_SYNTAX", 400);
  }
  const whatsapp = await Whatsapp.findByPk(whatsappId);

  if (!whatsapp) {
    throw new AppError("ERR_WHATSAPP_NOT_FOUND", 404);
  }

  try {
    let { number } = messageData;
    const { body, linkPreview } = messageData;
    const saveOnTicket = !!messageData.saveOnTicket;

    if (!number.includes("@")) {
      const numberToTest = messageData.number;

      const { companyId } = whatsapp;

      const CheckValidNumber = await CheckContactNumber(
        numberToTest,
        companyId,
        whatsapp
      );
      number = CheckValidNumber.jid.replace(/\D/g, "");
    }

    if (medias) {
      await Promise.all(
        medias.map(async (media: Express.Multer.File, index: number) => {
          await req.app.get("queues").messageQueue.add(
            "SendMessage",
            {
              whatsappId,
              data: {
                number,
                body: media.originalname,
                mediaPath: media.path,
                saveOnTicket
              }
            },
            { removeOnComplete: true, removeOnFail: 100, attempts: 3 }
          );
        })
      );
    } else {
      req.app.get("queues").messageQueue.add(
        "SendMessage",
        {
          whatsappId,
          data: {
            number,
            body,
            linkPreview,
            saveOnTicket
          }
        },

        { removeOnComplete: true, removeOnFail: 100, attempts: 3 }
      );
    }

    return res.send({ mensagem: "Message added to queue" });
  } catch (err) {
    const error = { errType: typeof err, serialized: JSON.stringify(err), err };
    if (err?.message) {
      console.error(error, `MessageController.send: ${err.message}`);
    } else {
      logger.error(
        error,
        "MessageController.send: Failed to put message on queue"
      );
    }
    throw new AppError("ERR_INTERNAL", 500);
  }
};

export const stickers = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { companyId } = req.user;
  try {
    const messages = await Message.findAll({
      include: [
        {
          model: Ticket,
          as: "ticket",
          where: { companyId },
          attributes: ["id", "companyId"]
        }
      ],
      where: {
        [Op.or]: [
          { mediaType: "sticker" },
          { mediaUrl: { [Op.like]: "%.webp" } },
          { dataJson: { [Op.like]: "%stickerMessage%" } }
        ]
      },
      attributes: ["id", "mediaUrl", "mediaType", "fromMe", "createdAt"],
      order: [["createdAt", "DESC"]],
      limit: 500
    });

    const countMap: Record<string, number> = {};
    const allList: string[] = [];
    const receivedList: string[] = [];

    for (const m of messages) {
      const url = m.mediaUrl;
      if (!url) continue;
      countMap[url] = (countMap[url] || 0) + (m.fromMe ? 2 : 1);
      if (!allList.includes(url)) {
        allList.push(url);
      }
      if (!m.fromMe && !receivedList.includes(url)) {
        receivedList.push(url);
      }
    }

    const mostUsed = [...allList].sort(
      (a, b) => (countMap[b] || 0) - (countMap[a] || 0)
    );

    return res.json({
      stickers: allList,
      received: receivedList,
      mostUsed: mostUsed.slice(0, 30)
    });
  } catch (err) {
    logger.error({ err }, "MessageController.stickers error");
    throw new AppError("ERR_INTERNAL", 500);
  }
};

export const search = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { companyId, profile } = req.user;
  const { q, searchParam, ticketId, contactId, whatsappId, limit } =
    req.query;
  const queryStr = String(q || searchParam || "").trim();
  if (!queryStr) {
    return res.json({ messages: [], count: 0 });
  }

  const normalizedQuery = queryStr.toLowerCase();
  const maxLimit = Math.min(Number(limit) || (ticketId ? 100 : 40), 150);

  try {
    const whereMsg: Record<string | symbol, unknown> = {
      companyId,
      mediaType: {
        [Op.or]: [{ [Op.ne]: "reactionMessage" }, { [Op.is]: null }]
      },
      body: Sequelize.where(
        Sequelize.fn("UNACCENT", Sequelize.fn("LOWER", Sequelize.col("Message.body"))),
        {
          [Op.like]: Sequelize.fn(
            "concat",
            "%",
            Sequelize.fn("UNACCENT", normalizedQuery),
            "%"
          )
        }
      )
    };

    const ticketWhere: WhereOptions<Ticket> = { companyId };
    if (contactId && whatsappId) {
      const relatedTickets = await Ticket.findAll({
        where: {
          companyId,
          contactId: Number(contactId),
          whatsappId: Number(whatsappId)
        },
        attributes: ["id"]
      });
      const ids = relatedTickets.map(t => t.id);
      if (ticketId && !ids.includes(Number(ticketId))) {
        ids.push(Number(ticketId));
      }
      if (ids.length === 0) {
        return res.json({ messages: [], count: 0 });
      }
      whereMsg.ticketId = { [Op.in]: ids };
    } else if (ticketId) {
      whereMsg.ticketId = Number(ticketId);
    } else if (profile !== "admin") {
      const user = await User.findByPk(req.user.id, {
        include: [{ model: Queue, as: "queues" }]
      });
      const queueIds = (user?.queues || []).map(qu => qu.id);
      ticketWhere[Op.or] = [
        { queueId: { [Op.in]: queueIds } },
        { queueId: { [Op.is]: null } }
      ];
    }

    const messages = await Message.findAll({
      where: whereMsg,
      include: [
        "contact",
        {
          model: Ticket,
          as: "ticket",
          required: true,
          where: ticketWhere,
          include: [
            {
              model: Contact,
              as: "contact",
              attributes: ["id", "name", "number", "profilePicUrl"]
            },
            { model: Queue, as: "queue", attributes: ["id", "name", "color"] },
            { model: Whatsapp, as: "whatsapp", attributes: ["id", "name"] },
            { model: User, as: "user", attributes: ["id", "name"] }
          ]
        }
      ],
      order: [["createdAt", "DESC"]],
      limit: maxLimit
    });

    return res.json({ messages, count: messages.length });
  } catch (err) {
    logger.error({ err }, "MessageController.search error");
    throw new AppError("ERR_INTERNAL", 500);
  }
};
