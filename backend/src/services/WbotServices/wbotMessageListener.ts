import path from "path";
import fs from "fs";
import * as Sentry from "@sentry/node";
import { isNil, head, keys } from "lodash";

import {
  WASocket,
  downloadContentFromMessage,
  extractMessageContent,
  getContentType,
  jidNormalizedUser,
  MessageUpsertType,
  proto,
  WAMessage,
  WAMessageUpdate,
  WAMessageStubType,
  WAGenericMediaMessage,
  WALocationMessage,
  WAMessageStatus,
  WAMessageKey,
  normalizeMessageContent
} from "libzapitu-rf";
import { Mutex } from "async-mutex";
import { Op } from "sequelize";
import moment from "moment";
import { Transform } from "stream";
import { Throttle } from "stream-throttle";
import { Sequelize } from "sequelize-typescript";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import Message, { MessageErrorPayload } from "../../models/Message";
import OldMessage from "../../models/OldMessage";

import { getIO } from "../../libs/socket";
import CreateMessageService, {
  websocketCreateMessage
} from "../MessageServices/CreateMessageService";
import { logger } from "../../utils/logger";
import FindOrCreateTicketService from "../TicketServices/FindOrCreateTicketService";
import ShowWhatsAppService from "../WhatsappService/ShowWhatsAppService";
import UpdateTicketService, {
  UpdateTicketData
} from "../TicketServices/UpdateTicketService";
import formatBody from "../../helpers/Mustache";
import TicketTraking from "../../models/TicketTraking";
import UserRating from "../../models/UserRating";
import SendWhatsAppMessage from "./SendWhatsAppMessage";
import Queue from "../../models/Queue";
import QueueOption from "../../models/QueueOption";
import VerifyCurrentSchedule, {
  ScheduleResult
} from "../CompanyService/VerifyCurrentSchedule";
import Campaign from "../../models/Campaign";
import CampaignShipping from "../../models/CampaignShipping";
import { campaignQueue } from "../../queues/campaign";
import User from "../../models/User";
import Setting from "../../models/Setting";
import { debounce } from "../../helpers/Debounce";
import { getMessageFileOptions, MediaInfo } from "./SendWhatsAppMedia";
import { makeRandomId } from "../../helpers/MakeRandomId";
import {
  getOsPhotoConfig,
  initOsPhotoListener,
  isAllowedOsPhotosGroup,
  processGroupMessageForOsPhotos
} from "../OsPhotoImportService";
import CheckSettings, { GetCompanySetting } from "../../helpers/CheckSettings";
import Whatsapp from "../../models/Whatsapp";
import { SimpleObjectCache } from "../../helpers/simpleObjectCache";
import { getPublicPath } from "../../helpers/GetPublicPath";
import { Session } from "../../libs/wbot";
import { checkCompanyCompliant } from "../../helpers/CheckCompanyCompliant";
import { transcriber } from "../../helpers/transcriber";
import { parseToMilliseconds } from "../../helpers/parseToMilliseconds";
import { randomValue } from "../../helpers/randomValue";
import { getJidOf } from "./getJidOf";
import { verifyContact } from "./verifyContact";
import { decryptMessageEdit } from "./decryptMessageEdit";
import { decryptMessageReaction } from "./decryptMessageReaction";
import GetTicketWbot from "../../helpers/GetTicketWbot";
import saveMediaToFile from "../../helpers/saveMediaFile";
import { _t } from "../TranslationServices/i18nService";
import WhatsappLidMap from "../../models/WhatsappLidMap";
import normalizePhone from "../../helpers/NormalizePhone";

export interface ImessageUpsert {
  messages: proto.IWebMessageInfo[];
  type: MessageUpsertType;
}

export interface MentionPayload {
  contactId?: number;
  name?: string;
  number?: string;
}

interface IMe {
  name: string;
  id: string;
}

const wbotMutex = new Mutex();
const ackMutex = new Mutex();

const groupContactCache = new SimpleObjectCache<Contact>(1000 * 30, logger);
const outOfHoursCache = new SimpleObjectCache<boolean>(1000 * 60 * 5, logger);

const getTypeMessage = (msg: proto.IWebMessageInfo): string => {
  return getContentType(msg.message);
};

export const isViewOnceMsg = (msg: proto.IWebMessageInfo): boolean => {
  const m = msg?.message as Record<string, any> | undefined;
  if (!m) return false;
  return Boolean(
    m.viewOnceMessage ||
      m.viewOnceMessageV2 ||
      m.viewOnceMessageV2Extension ||
      m.imageMessage?.viewOnce ||
      m.videoMessage?.viewOnce ||
      m.audioMessage?.viewOnce ||
      m.viewOnceMessage?.message?.imageMessage?.viewOnce ||
      m.viewOnceMessage?.message?.videoMessage?.viewOnce ||
      m.viewOnceMessage?.message?.audioMessage?.viewOnce ||
      m.viewOnceMessageV2?.message?.imageMessage?.viewOnce ||
      m.viewOnceMessageV2?.message?.videoMessage?.viewOnce ||
      m.viewOnceMessageV2?.message?.audioMessage?.viewOnce ||
      m.viewOnceMessageV2Extension?.message?.audioMessage?.viewOnce
  );
};

const msgLocationBody = (locationMessage: WALocationMessage) => {
  if (!locationMessage) return "";

  let body = "📍\n";

  if (locationMessage.name) {
    body += `*${locationMessage.name}*\n`;
  }

  if (locationMessage.address) {
    body += `_${locationMessage.address}_\n`;
  }

  if (locationMessage.degreesLatitude && locationMessage.degreesLongitude) {
    body += `https://maps.google.com/maps?q=${locationMessage.degreesLatitude}%2C${locationMessage.degreesLongitude}&z=17&hl=pt-BR\n`;
  }

  return body;
};

export const getBodyFromTemplateMessage = (
  templateMessage: proto.Message.ITemplateMessage
) => {
  const title =
    templateMessage.interactiveMessageTemplate?.header?.title?.trim() ||
    templateMessage.hydratedTemplate?.hydratedTitleText?.trim();

  const body =
    templateMessage.interactiveMessageTemplate?.body?.text?.trim() ||
    templateMessage.hydratedTemplate?.hydratedContentText?.trim() ||
    "";

  const footer =
    templateMessage.interactiveMessageTemplate?.footer?.text?.trim() ||
    templateMessage.hydratedTemplate?.hydratedFooterText?.trim();

  return (
    (title ? `*${title}*\n\n` : "") +
    (body || "") +
    (footer ? `\n\n⣿${footer}⣿` : "")
  );
};

const processMention = async (body: string, mention: string) => {
  const payload: MentionPayload = {};

  let contact: Contact;
  if (mention.endsWith("@lid")) {
    const lidMap = await WhatsappLidMap.findOne({
      where: { lid: mention },
      include: [Contact]
    });
    contact = lidMap?.contact;
  }

  if (!contact) {
    contact = await Contact.findOne({
      where: {
        number: {
          [Op.or]: [mention, mention.split("@")[0]]
        }
      }
    });
  }

  if (contact) {
    payload.contactId = contact.id;
    payload.name = contact.name;
    payload.number = contact.number;
  } else {
    payload.number = mention.split("@")[0];
  }

  const b64payload = Buffer.from(JSON.stringify(payload)).toString("base64");
  body = body.replace(`@${mention.split("@")[0]}`, `@[${b64payload}]`);
  return body;
};

export const getBodyMessage = async (msg: proto.IMessage): Promise<string> => {
  try {
    if (!msg) {
      return "";
    }

    const unpackedMsg = (normalizeMessageContent(msg) || msg) as Record<string, any>;
    const type = getContentType(unpackedMsg as proto.IMessage);
    const rawMsg = msg as Record<string, any>;

    const types = {
      conversation: unpackedMsg?.conversation,
      editedMessage:
        unpackedMsg?.editedMessage?.message?.protocolMessage?.editedMessage
          ?.conversation,
      imageMessage: unpackedMsg?.imageMessage?.caption,
      videoMessage: unpackedMsg?.videoMessage?.caption,
      extendedTextMessage: unpackedMsg?.extendedTextMessage?.text,
      buttonsMessage: unpackedMsg?.buttonsMessage?.contentText,
      listMessage: unpackedMsg?.listMessage?.description,
      templateMessage:
        unpackedMsg?.templateMessage &&
        getBodyFromTemplateMessage(unpackedMsg.templateMessage),
      buttonsResponseMessage: unpackedMsg?.buttonsResponseMessage?.selectedButtonId,
      templateButtonReplyMessage:
        unpackedMsg?.templateButtonReplyMessage?.selectedId,
      messageContextInfo:
        unpackedMsg?.buttonsResponseMessage?.selectedButtonId ||
        unpackedMsg?.listResponseMessage?.title,
      viewOnceMessage:
        rawMsg?.viewOnceMessage?.message?.imageMessage?.caption ||
        rawMsg?.viewOnceMessage?.message?.videoMessage?.caption ||
        "",
      viewOnceMessageV2:
        rawMsg?.viewOnceMessageV2?.message?.imageMessage?.caption ||
        rawMsg?.viewOnceMessageV2?.message?.videoMessage?.caption ||
        "",
      viewOnceMessageV2Extension:
        rawMsg?.viewOnceMessageV2Extension?.message?.imageMessage?.caption ||
        rawMsg?.viewOnceMessageV2Extension?.message?.videoMessage?.caption ||
        "",
      stickerMessage: "sticker",
      contactMessage:
        unpackedMsg?.contactMessage?.vcard &&
        JSON.stringify({
          ticketzvCard: [
            {
              displayName: unpackedMsg.contactMessage.displayName,
              vcard: unpackedMsg.contactMessage.vcard
            }
          ]
        }),
      contactsArrayMessage:
        unpackedMsg?.contactsArrayMessage &&
        JSON.stringify({
          ticketzvCard: unpackedMsg.contactsArrayMessage.contacts
        }),
      locationMessage: msgLocationBody(unpackedMsg?.locationMessage),
      liveLocationMessage: `Latitude: ${unpackedMsg?.liveLocationMessage?.degreesLatitude} - Longitude: ${unpackedMsg?.liveLocationMessage?.degreesLongitude}`,
      documentMessage: unpackedMsg?.documentMessage?.caption,
      documentWithCaptionMessage:
        unpackedMsg?.documentWithCaptionMessage?.message?.documentMessage
          ?.caption,
      audioMessage: "🔊",
      listResponseMessage:
        unpackedMsg?.listResponseMessage?.singleSelectReply?.selectedRowId,
      reactionMessage: unpackedMsg?.reactionMessage?.text || "reaction",
      interactiveMessage: unpackedMsg?.interactiveMessage?.body?.text || "",
      albumMessage: (() => {
        const imgCount = unpackedMsg?.albumMessage?.expectedImageCount || 0;
        const vidCount = unpackedMsg?.albumMessage?.expectedVideoCount || 0;
        const total = imgCount + vidCount;
        return total > 0
          ? `🖼️ Álbum (${total} mídias)`
          : "🖼️ Álbum de mídias";
      })()
    };

    const objKey = Object.keys(types).find(key => key === type);

    if (!objKey) {
      logger.warn({ type, msg }, "received unsupported message");
      return `unsupported message: ${type}`;
    }
    let body = types[type] || "";
    if (!body && type !== "imageMessage") {
      logger.debug({ msg, type }, "Body is empty");
    }
    if (typeof body !== "string") {
      body = "unsupported body content";
    }

    // eslint-disable-next-line no-restricted-syntax
    for (const mention of (msg[type] as any)?.contextInfo?.mentionedJid ?? []) {
      body = await processMention(body, mention);
    }

    return body;
  } catch (error) {
    logger.error({ error, msg }, `getBodyMessage: error: ${error?.message}`);
    return null;
  }
};

type QuotedMessage = {
  quotedId: string;
  quotedMsg: proto.IMessage | undefined;
  participant: string;
};

/**
 * @description: extract quoted message info from a message
 * @param {proto.IWebMessageInfo} msg - message to extract quoted info from
 * @return {QuotedMessage} - object containing quotedId and quotedMsg
 */
const getQuotedMessage = (msg: proto.IWebMessageInfo): QuotedMessage => {
  const unpacked = (normalizeMessageContent(msg?.message) || msg?.message) as
    | Record<string, any>
    | undefined;
  const contentType = unpacked ? getContentType(unpacked as proto.IMessage) : undefined;
  const message =
    (contentType && unpacked?.[contentType]) ||
    (msg?.message &&
      extractMessageContent(msg.message)[
        Object.keys(msg.message).values().next().value
      ]);

  return {
    quotedId:
      message?.contextInfo?.stanzaId ||
      unpacked?.reactionMessage?.key?.id ||
      msg?.message?.reactionMessage?.key?.id ||
      unpacked?.encReactionMessage?.targetMessageKey?.id,
    quotedMsg: message?.contextInfo?.quotedMessage,
    participant: message?.contextInfo?.participant
  };
};

const getMeSocket = (wbot: Session): IMe => {
  return {
    id: jidNormalizedUser((wbot as WASocket).user.id),
    name: (wbot as WASocket).user.name
  };
};

const getSenderMessage = (
  msg: proto.IWebMessageInfo,
  wbot: Session
): string => {
  const me = getMeSocket(wbot);
  if (msg.key.fromMe) return me.id;

  const senderId =
    msg.participant || msg.key.participant || msg.key.remoteJid || undefined;

  return senderId && jidNormalizedUser(senderId);
};

const getContactMessage = async (msg: WAMessage, wbot: Session) => {
  const isGroup = msg.key.remoteJid.includes("g.us");
  const mainJid = isGroup
    ? msg.key.remoteJid
    : msg.key?.sender_pn || msg.key?.peer_recipient_pn || msg.key.remoteJid;
  const numberJid = msg.key?.sender_pn || msg.key?.peer_recipient_pn;
  const rawNumber = mainJid.replace(/\D/g, "");
  return isGroup
    ? {
        id: getSenderMessage(msg, wbot),
        name: msg.pushName
      }
    : {
        id: mainJid,
        lid:
          msg.key?.sender_lid ||
          msg.key?.peer_recipient_lid ||
          (msg.key?.peer_recipient_pn ? msg.key.remoteJid : undefined),
        jid: numberJid,
        name: msg.key.fromMe ? rawNumber : msg.pushName || msg.verifiedBizName
      };
};

const getUnpackedMessage = (msg: proto.IWebMessageInfo) => {
  const normalized = normalizeMessageContent(msg.message);
  return (
    normalized?.documentWithCaptionMessage?.message ||
    normalized?.interactiveMessage?.header ||
    normalized?.highlyStructuredMessage?.hydratedHsm?.hydratedTemplate ||
    normalized ||
    msg.message
  );
};

const getMessageMedia = (message: proto.IMessage) => {
  return (
    message?.imageMessage ||
    message?.audioMessage ||
    message?.videoMessage ||
    message?.stickerMessage ||
    message?.documentMessage ||
    message?.documentWithCaptionMessage?.message?.documentMessage ||
    message?.templateMessage?.interactiveMessageTemplate?.header
      ?.imageMessage ||
    message?.templateMessage?.interactiveMessageTemplate?.header
      ?.videoMessage ||
    message?.templateMessage?.interactiveMessageTemplate?.header
      ?.documentMessage ||
    message?.templateMessage?.hydratedTemplate?.imageMessage ||
    message?.templateMessage?.hydratedTemplate?.videoMessage ||
    message?.templateMessage?.hydratedTemplate?.documentMessage ||
    null
  );
};

const downloadStream = async (stream: Transform): Promise<Buffer> => {
  const MAX_SPEED = (5 * 1024 * 1024) / 8; // 5Mbps
  const THROTTLE_SPEED = (1024 * 1024) / 8; // 1Mbps
  const LARGE_FILE_SIZE = 1024 * 1024; // 1 MiB

  const throttle = new Throttle({ rate: MAX_SPEED });
  const chunks: Uint8Array[] = [];
  let totalSize = 0;

  try {
    // eslint-disable-next-line no-restricted-syntax
    for await (const chunk of stream.pipe(throttle)) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      chunks.push(buf as unknown as Uint8Array);
      totalSize += chunk.length;

      if (totalSize > LARGE_FILE_SIZE) {
        throttle.rate = THROTTLE_SPEED;
      }
    }
  } catch (error) {
    Sentry.setExtra("ERR_WAPP_DOWNLOAD_MEDIA", { error });
    Sentry.captureException(new Error("ERR_WAPP_DOWNLOAD_MEDIA"));
    throw new Error("ERR_WAPP_DOWNLOAD_MEDIA");
  }

  return Buffer.concat(chunks);
};

type ThumbnailMessage = {
  mediaKey?: Uint8Array | null;
  thumbnailDirectPath?: string | null;
  mimetype?: string;
};

export const normalizeThumbnailMediaType = (
  mimetype: string
): "thumbnail-video" | "thumbnail-image" | "thumbnail-document" => {
  const types = ["thumbnail-video", "thumbnail-image", "thumbnail-document"];
  const type = `thumbnail-${mimetype.split("/")[0]}`;

  if (!types.includes(type)) {
    return "thumbnail-document";
  }

  return type as "thumbnail-video" | "thumbnail-image" | "thumbnail-document";
};

const downloadThumbnail = async ({
  thumbnailDirectPath: directPath,
  mediaKey,
  mimetype
}: ThumbnailMessage) => {
  if (!directPath || !mediaKey) {
    return null;
  }

  const mediaType = mimetype
    ? normalizeThumbnailMediaType(mimetype)
    : "thumbnail-link";

  const stream = await downloadContentFromMessage(
    { mediaKey, directPath },
    mediaType
  );

  if (!stream) {
    throw new Error("Failed to get stream");
  }

  const buffer = await downloadStream(stream);

  if (!buffer) {
    throw new Error("ERR_WAPP_DOWNLOAD_MEDIA");
  }

  const filename = `thumbnail-${makeRandomId(5)}-${new Date().getTime()}.jpg`;

  const media = {
    data: buffer,
    mimetype: "image/jpeg",
    filename
  };
  return media;
};

export const normalizeMediaType = (
  mimetype: string
): "audio" | "video" | "image" | "document" => {
  if (!mimetype || typeof mimetype !== "string") {
    return "image";
  }
  const types = ["audio", "video", "image", "document"];
  const type = mimetype.split("/")[0];

  if (!types.includes(type)) {
    return "document";
  }

  return type as "audio" | "video" | "image" | "document";
};

const downloadMedia = async (
  msg: proto.IMessage,
  wbot: Session,
  ticket: Ticket,
  fromMe: boolean
) => {
  const message = getMessageMedia(msg);

  if (!message) {
    return null;
  }

  if (!message.mediaKey && !message.directPath && !message.url) {
    return null;
  }

  if (!message.mimetype) {
    message.mimetype = "image/jpeg";
  }

  const fileLimit = parseInt(await CheckSettings("downloadLimit", "15"), 10);
  if (
    wbot &&
    message?.fileLength &&
    +message.fileLength > fileLimit * 1024 * 1024
  ) {
    const autoMessage = _t("*Automated message*", ticket);
    const limitMessage = _t("Our system only accepts files up to ", ticket);
    const limitInstructions = _t(
      "We received a file beyond the size limit, If necessary, it can be obtained in the WhatsApp application.",
      ticket
    );
    const fileLimitMessage = {
      text: `${autoMessage}: ${limitMessage} ${fileLimit} MiB`
    };

    if (!ticket.isGroup && !fromMe) {
      const sendMsg = await wbot.sendMessage(
        getJidOf(ticket.contact),
        fileLimitMessage
      );

      sendMsg.message.extendedTextMessage.text = `${autoMessage}: ${limitInstructions}.`;

      await verifyMessage(sendMsg, ticket, ticket.contact);
    }
    throw new Error("ERR_FILESIZE_OVER_LIMIT");
  }

  const messageType = msg?.documentMessage
    ? "document"
    : normalizeMediaType(message.mimetype);

  let stream: Transform;
  let contDownload = 0;

  while (contDownload < 10 && !stream) {
    try {
      const tmpMessage = { ...message };
      if (tmpMessage?.directPath) {
        tmpMessage.url = "";
      }

      stream = await downloadContentFromMessage(tmpMessage, messageType);
    } catch (error) {
      contDownload += 1;

      await new Promise(resolve => {
        setTimeout(resolve, 1000 * contDownload * 2);
      });
      logger.warn({ msg }, `>>>> erro ${contDownload} de baixar o arquivo`);
    }
  }

  if (!stream) {
    throw new Error("Failed to get stream");
  }

  const buffer = await downloadStream(stream);

  if (!buffer) {
    Sentry.setExtra("ERR_WAPP_DOWNLOAD_MEDIA", { msg });
    Sentry.captureException(new Error("ERR_WAPP_DOWNLOAD_MEDIA"));
    throw new Error("ERR_WAPP_DOWNLOAD_MEDIA");
  }

  let filename = msg?.documentMessage?.fileName || "";

  if (!filename) {
    const ext = message.mimetype.split("/")[1].split(";")[0];
    filename = `${makeRandomId(5)}-${new Date().getTime()}.${ext}`;
  }

  const media = {
    data: buffer,
    mimetype: message.mimetype,
    filename
  };
  return media;
};

const storeQuotedMessage = async (
  quotedMessage: QuotedMessage,
  ticket: Ticket,
  wbot: Session
): Promise<Message> => {
  const { quotedId, quotedMsg, participant } = quotedMessage;

  if (!quotedMsg || !quotedId || !participant) return null;

  if (!wbot) {
    wbot = await GetTicketWbot(ticket);
  }

  const body = (await getBodyMessage(quotedMsg)) || "";
  const fromMe = !!wbot.myJid && participant === wbot.myJid;

  const messageMedia = getMessageMedia(quotedMsg);

  const thumbnailMsg =
    messageMedia && keys(messageMedia).includes("thumbnailDirectPath")
      ? messageMedia
      : null;
  const thumbnailMedia =
    thumbnailMsg && (await downloadThumbnail(thumbnailMsg));
  const media =
    messageMedia && (await downloadMedia(quotedMsg, wbot, ticket, fromMe));

  let mediaUrl = null;
  if (media) {
    mediaUrl = await saveMediaToFile(media, { destination: ticket });
  }

  let thumbnailUrl = null;
  if (thumbnailMedia) {
    thumbnailUrl = await saveMediaToFile(thumbnailMedia, {
      destination: ticket
    });
  }

  const mediaType =
    media?.mimetype.split("/")[0] ||
    (quotedMsg?.albumMessage ? "album" : undefined);

  const messageData = {
    id: `${quotedId}-${ticket.id}`,
    ticketId: ticket.id,
    body,
    fromMe,
    mediaType,
    mediaUrl,
    thumbnailUrl,
    read: true,
    dataJson: JSON.stringify(quotedMsg)
  };

  return CreateMessageService({
    messageData,
    companyId: ticket.companyId
  });
};

const verifyQuotedMessage = async (
  msg: proto.IWebMessageInfo,
  ticket: Ticket,
  wbot?: Session
): Promise<Message | null> => {
  if (!msg) return null;
  const quotedMessage = getQuotedMessage(msg);
  const { quotedId } = quotedMessage;

  if (!quotedId) return null;

  const quotedTicketId = `${quotedId}-${ticket.id}`;

  // find message for any of quotedId and quotedTicketId
  const dbQuotedMsg = await Message.findOne({
    where: {
      id: {
        [Op.or]: [quotedId, quotedTicketId]
      },
      ticketId: ticket?.id
    }
  });

  if (!dbQuotedMsg) {
    return storeQuotedMessage(quotedMessage, ticket, wbot);
  }

  return dbQuotedMsg;
};

const getWAMessageDate = (msg: proto.IWebMessageInfo): Date => {
  const fallback = new Date();
  const rawTs = (msg as any)?.messageTimestamp;
  if (rawTs === undefined || rawTs === null) {
    return fallback;
  }

  let num: number | undefined;
  if (typeof rawTs === "number") {
    num = rawTs;
  } else if (typeof rawTs === "string") {
    num = Number(rawTs);
  } else if (typeof rawTs === "object") {
    if (typeof rawTs.toNumber === "function") {
      num = rawTs.toNumber();
    } else if (typeof rawTs.low === "number") {
      num =
        (rawTs.low >>> 0) +
        (typeof rawTs.high === "number" ? rawTs.high * 4294967296 : 0);
    }
  }

  if (!Number.isFinite(num) || !num || num <= 0) {
    return fallback;
  }

  const ms = num > 1e12 ? num : num * 1000;
  if (ms < 1577836800000 || ms > Date.now() + 10 * 60 * 1000) {
    return fallback;
  }
  return new Date(ms);
};

const updateTicketLastMessageWithDate = async (
  ticket: Ticket,
  lastMessage: string,
  msgDate: Date
): Promise<void> => {
  const msgMs = msgDate instanceof Date ? msgDate.getTime() : Date.now();
  const latestMsg = await Message.findOne({
    where: { ticketId: ticket.id, companyId: ticket.companyId },
    attributes: ["createdAt"],
    order: [["createdAt", "DESC"]]
  });
  const latestMs = latestMsg?.createdAt
    ? new Date(latestMsg.createdAt).getTime()
    : 0;

  if (latestMs > msgMs + 1000) {
    const ticketUpdatedMs = ticket?.updatedAt
      ? new Date(ticket.updatedAt).getTime()
      : 0;
    if (ticketUpdatedMs > latestMs + 5000) {
      await ticket.sequelize.query(
        'UPDATE "Tickets" SET "updatedAt" = :updatedAt WHERE id = :id',
        { replacements: { updatedAt: new Date(latestMs), id: ticket.id } }
      );
      ticket.setDataValue("updatedAt", new Date(latestMs));
    }
    return;
  }

  const cleanLastMessage = String(lastMessage || "").substring(0, 255);
  const targetDate = new Date(msgMs);
  await ticket.sequelize.query(
    'UPDATE "Tickets" SET "lastMessage" = :lastMessage, "updatedAt" = :updatedAt WHERE id = :id',
    {
      replacements: {
        lastMessage: cleanLastMessage,
        updatedAt: targetDate,
        id: ticket.id
      }
    }
  );
  ticket.setDataValue("lastMessage", cleanLastMessage);
  ticket.setDataValue("updatedAt", targetDate);
};

/**
 * @description: call UpdateTicketService to update ticket status, if ticketData have a queue id it will not run the chatbot
 * @params {Ticket} ticket - ticket to be updated
 * @params {UpdateTicketData} ticketData - data to be updated
 * @returns {Promise<Ticket>} - updated ticket
 */
async function updateTicket(
  ticket: Ticket,
  ticketData: UpdateTicketData
): Promise<Ticket> {
  await UpdateTicketService({
    ticketData,
    ticketId: ticket.id,
    companyId: ticket.companyId,
    dontRunChatbot: !!ticketData.queueId
  });
  await ticket.reload();
  return ticket;
}

type VerifyMessageOptions = {
  userId?: number;
  skipWebsocket?: boolean;
};

type VerifyMediaMessageOptions = VerifyMessageOptions & {
  messageMedia?: WAGenericMediaMessage | null;
  mediaInfo?: MediaInfo | null;
  wbot?: Session | null;
  isViewOnce?: boolean;
};

export const verifyMediaMessage = async (
  msg: proto.IWebMessageInfo,
  ticket: Ticket,
  contact: Contact,
  {
    wbot,
    messageMedia,
    userId,
    mediaInfo,
    skipWebsocket,
    isViewOnce: isViewOnceOption
  }: VerifyMediaMessageOptions = {}
): Promise<Message> => {
  const isViewOnce = Boolean(
    isViewOnceOption || isViewOnceMsg(msg) || mediaInfo?.isViewOnce
  );
  const io = getIO();
  const quotedMsg = await verifyQuotedMessage(msg, ticket, wbot);

  const thumbnailMsg = messageMedia || msg?.message?.extendedTextMessage;
  const thumbnailMedia =
    thumbnailMsg && (await downloadThumbnail(thumbnailMsg));
  let media = null;
  try {
    if (!mediaInfo) {
      media = await downloadMedia(
        getUnpackedMessage(msg),
        wbot,
        ticket,
        msg.key?.fromMe
      );
    }
  } catch (e) {
    logger.warn({ err: e }, "Failed to download media in verifyMediaMessage");
  }

  if (!mediaInfo && !media && !thumbnailMedia) {
    if (!isViewOnce) {
      throw new Error("ERR_WAPP_DOWNLOAD_MEDIA");
    }
  }

  let mediaUrl = mediaInfo?.mediaUrl || null;
  if (media) {
    mediaUrl = await saveMediaToFile(media, { destination: ticket });
  }

  let thumbnailUrl = null;
  if (thumbnailMedia) {
    thumbnailUrl = await saveMediaToFile(thumbnailMedia, {
      destination: ticket
    });
  }

  const mimetype =
    mediaInfo?.mimetype || media?.mimetype || (isViewOnce ? "image/jpeg" : "");
  const mediaType = mimetype ? mimetype.split("/")[0] : "image";
  const filename = mediaInfo?.filename || media?.filename || "file.bin";

  let body =
    (await getBodyMessage(msg?.message)) ||
    (isViewOnce ? "📷 Foto de visualização única" : "");

  if (
    mediaType === "audio" &&
    (await GetCompanySetting(
      ticket.companyId,
      "audioTranscriptions",
      "disabled"
    )) === "enabled"
  ) {
    const apiKey = await GetCompanySetting(ticket.companyId, "openAiKey", null);
    const provider = await GetCompanySetting(
      ticket.companyId,
      "aiProvider",
      "openai"
    );

    if (apiKey) {
      try {
        const audioTranscription = await transcriber(
          mediaUrl.startsWith("http")
            ? mediaUrl
            : `${getPublicPath()}/${mediaUrl}`,
          { apiKey, provider },
          filename
        );
        if (audioTranscription) {
          body = audioTranscription;
        }
      } catch (error) {
        logger.error(
          { message: error?.message },
          "Error transcribing audio message"
        );
      }
    }
  }

  const msgDate = getWAMessageDate(msg);
  let dataJsonStr = JSON.stringify(msg);
  if (isViewOnce) {
    try {
      const parsed = JSON.parse(dataJsonStr);
      parsed.isViewOnce = true;
      dataJsonStr = JSON.stringify(parsed);
    } catch {
      // ignore json patch error
    }
  }

  const messageData = {
    id: msg.key.id,
    ticketId: ticket.id,
    userId,
    contactId: msg.key.fromMe ? undefined : contact.id,
    body: body || "",
    fromMe: msg.key.fromMe,
    read: msg.key.fromMe,
    mediaUrl,
    mediaType,
    thumbnailUrl,
    quotedMsgId: quotedMsg?.id,
    ack: msg.status || 0,
    remoteJid: msg.key.remoteJid,
    participant: msg.key.participant,
    createdAt: msgDate,
    dataJson: dataJsonStr
  };

  await updateTicketLastMessageWithDate(
    ticket,
    body || filename ? `📎 ${filename}` : "",
    msgDate
  );

  const newMessage = await CreateMessageService({
    messageData,
    companyId: ticket.companyId,
    skipWebsocket
  });

  if (!msg.key.fromMe && ticket.status === "closed") {
    await updateTicket(ticket, { status: "pending" });
    await ticket.reload({
      include: [
        { model: Queue, as: "queue" },
        { model: User, as: "user" },
        { model: Contact, as: "contact" }
      ]
    });

    io.to(`company-${ticket.companyId}-closed`)
      .to(`queue-${ticket.queueId}-closed`)
      .emit(`company-${ticket.companyId}-ticket`, {
        action: "delete",
        ticket,
        ticketId: ticket.id
      });

    io.to(`company-${ticket.companyId}-${ticket.status}`)
      .to(`queue-${ticket.queueId}-${ticket.status}`)
      .to(ticket.id.toString())
      .emit(`company-${ticket.companyId}-ticket`, {
        action: "update",
        ticket,
        ticketId: ticket.id
      });
  }

  return newMessage;
};

export const verifyMessage = async (
  msg: proto.IWebMessageInfo,
  ticket: Ticket,
  contact: Contact,
  { userId, skipWebsocket }: VerifyMessageOptions = {}
) => {
  const io = getIO();
  const quotedMsg = await verifyQuotedMessage(msg, ticket);
  const body = await getBodyMessage(msg?.message);
  const msgDate = getWAMessageDate(msg);

  const unpackedMessage = (normalizeMessageContent(msg?.message) || msg?.message) as
    | Record<string, any>
    | undefined;
  const isReaction = Boolean(unpackedMessage?.reactionMessage);

  const messageData = {
    id: msg.key.id,
    ticketId: ticket.id,
    userId,
    contactId: msg.key.fromMe ? undefined : contact.id,
    body,
    fromMe: msg.key.fromMe,
    mediaType: isReaction
      ? "reactionMessage"
      : msg.message?.albumMessage
      ? "album"
      : null,
    read: msg.key.fromMe || isReaction,
    quotedMsgId: quotedMsg?.id,
    ack: msg.status || 0,
    remoteJid: msg.key.remoteJid,
    participant: msg.key.participant,
    createdAt: msgDate,
    dataJson: JSON.stringify(msg),
    isEdited: false
  };

  if (!isReaction) {
    await updateTicketLastMessageWithDate(
      ticket,
      body.substring(0, 255).replace(/\n/g, " "),
      msgDate
    );
  }

  const newMessage = await CreateMessageService({
    messageData,
    companyId: ticket.companyId,
    skipWebsocket
  });

  if (!isReaction && !msg.key.fromMe && ticket.status === "closed") {
    await updateTicket(ticket, { status: "pending" });
    await ticket.reload({
      include: [
        { model: Queue, as: "queue" },
        { model: User, as: "user" },
        { model: Contact, as: "contact" }
      ]
    });

    io.to(`company-${ticket.companyId}-closed`)
      .to(`queue-${ticket.queueId}-closed`)
      .emit(`company-${ticket.companyId}-ticket`, {
        action: "delete",
        ticket,
        ticketId: ticket.id
      });

    io.to(`company-${ticket.companyId}-${ticket.status}`)
      .to(`queue-${ticket.queueId}-${ticket.status}`)
      .to(ticket.id.toString())
      .emit(`company-${ticket.companyId}-ticket`, {
        action: "update",
        ticket,
        ticketId: ticket.id
      });
  }

  return newMessage;
};

export const verifyEditedMessage = async (
  msg: proto.IMessage,
  ticket: Ticket,
  msgId: string
) => {
  const editedText =
    msg.conversation ||
    msg.extendedTextMessage?.text ||
    msg.imageMessage?.caption ||
    msg.videoMessage?.caption ||
    msg.documentMessage?.caption ||
    msg.documentWithCaptionMessage?.message?.documentMessage?.caption;

  if (!editedText) return;

  const editedMsg = await Message.findByPk(msgId);
  const messageData = {
    id: editedMsg.id,
    ticketId: editedMsg.ticketId,
    contactId: editedMsg.contactId,
    body: editedText,
    fromMe: editedMsg.fromMe,
    mediaType: editedMsg.mediaType,
    read: editedMsg.read,
    quotedMsgId: editedMsg.quotedMsgId,
    ack: editedMsg.ack,
    remoteJid: editedMsg.remoteJid,
    participant: editedMsg.participant,
    dataJson: editedMsg.dataJson,
    isEdited: true
  };

  const oldMessage = {
    messageId: messageData.id,
    body: editedMsg.body,
    ticketId: editedMsg.ticketId
  };

  await OldMessage.upsert(oldMessage);

  await ticket.update({
    lastMessage: messageData.body
  });

  await CreateMessageService({ messageData, companyId: ticket.companyId });

  const io = getIO();

  io.to(ticket.status)
    .to(ticket.id.toString())
    .emit(`company-${ticket.companyId}-ticket`, {
      action: "update",
      ticket,
      ticketId: ticket.id
    });
};

const markEditedMessageWithError = async (ticket: Ticket, msgId: string) => {
  const editedMsg = await Message.findByPk(msgId);
  if (!editedMsg) {
    return;
  }

  const editErrorLabel = _t("Failed to process message edit", ticket);
  const errorBody = editedMsg.body
    ? `${editedMsg.body}\n[${editErrorLabel}]`
    : `[${editErrorLabel}]`;

  const messageData = {
    id: editedMsg.id,
    ticketId: editedMsg.ticketId,
    contactId: editedMsg.contactId,
    body: errorBody,
    fromMe: editedMsg.fromMe,
    mediaType: editedMsg.mediaType,
    read: editedMsg.read,
    quotedMsgId: editedMsg.quotedMsgId,
    ack: editedMsg.ack,
    remoteJid: editedMsg.remoteJid,
    participant: editedMsg.participant,
    dataJson: editedMsg.dataJson,
    isEdited: true
  };

  const oldMessage = {
    messageId: messageData.id,
    body: editedMsg.body,
    ticketId: editedMsg.ticketId
  };

  await OldMessage.upsert(oldMessage);

  await ticket.update({
    lastMessage: messageData.body.substring(0, 255).replace(/\n/g, " ")
  });

  await CreateMessageService({ messageData, companyId: ticket.companyId });

  const io = getIO();

  io.to(ticket.status)
    .to(ticket.id.toString())
    .emit(`company-${ticket.companyId}-ticket`, {
      action: "update",
      ticket,
      ticketId: ticket.id
    });
};

export const verifyDeleteMessage = async (
  msg: proto.Message.IProtocolMessage,
  ticket: Ticket
) => {
  const message = await Message.findByPk(msg.key.id, {
    include: [
      "contact",
      {
        model: Ticket,
        include: [
          {
            model: Contact
          }
        ]
      }
    ]
  });

  if (!message) {
    return;
  }

  await message.update({
    isDeleted: true
  });

  const io = getIO();
  io.to(message.ticketId.toString())
    .to(message.ticket.status)
    .to("notification")
    .emit(`company-${ticket.companyId}-appMessage`, {
      action: "create",
      message,
      ticket: message.ticket,
      contact: message.ticket.contact
    });
};

const quickMessage = async (
  wbot: Session,
  ticket: Ticket,
  text: string,
  saveOnTicket = false
) => {
  const debouncedSentMessage = debounce(
    async () => {
      const sentMessage = await wbot.sendMessage(getJidOf(ticket.contact), {
        text: `\u200e${text}`
      });
      if (saveOnTicket) {
        verifyMessage(sentMessage, ticket, ticket.contact);
      }
    },
    1000,
    ticket.id
  );
  debouncedSentMessage();
};

const isValidMsg = (msg: proto.IWebMessageInfo): boolean => {
  if (msg.key.remoteJid === "status@broadcast") return false;
  try {
    const msgType = getTypeMessage(msg);
    if (!msgType) {
      return false;
    }

    const ifType =
      msgType === "conversation" ||
      msgType === "editedMessage" ||
      msgType === "secretEncryptedMessage" ||
      msgType === "extendedTextMessage" ||
      msgType === "audioMessage" ||
      msgType === "videoMessage" ||
      msgType === "imageMessage" ||
      msgType === "documentMessage" ||
      msgType === "documentWithCaptionMessage" ||
      msgType === "stickerMessage" ||
      msgType === "buttonsResponseMessage" ||
      msgType === "buttonsMessage" ||
      msgType === "templateButtonReplyMessage" ||
      msgType === "messageContextInfo" ||
      msgType === "locationMessage" ||
      msgType === "liveLocationMessage" ||
      msgType === "contactMessage" ||
      msgType === "voiceMessage" ||
      msgType === "mediaMessage" ||
      msgType === "contactsArrayMessage" ||
      msgType === "reactionMessage" ||
      msgType === "encReactionMessage" ||
      msgType === "ephemeralMessage" ||
      msgType === "protocolMessage" ||
      msgType === "listResponseMessage" ||
      msgType === "listMessage" ||
      msgType === "templateMessage" ||
      msgType === "interactiveMessage" ||
      msgType === "viewOnceMessage" ||
      msgType === "viewOnceMessageV2" ||
      msgType === "viewOnceMessageV2Extension" ||
      msgType === "albumMessage";

    if (!ifType) {
      logger.warn(`#### Nao achou o type em isValidMsg: ${msgType}
${JSON.stringify(msg?.message)}`);
      Sentry.setExtra("Mensagem", { BodyMsg: msg.message, msg, msgType });
      Sentry.captureException(new Error("Novo Tipo de Mensagem em isValidMsg"));
    }

    return !!ifType;
  } catch (error) {
    Sentry.setExtra("Error isValidMsg", { msg });
    Sentry.captureException(error);
    return false;
  }
};

const emojiNumberOption = (number: number): string => {
  const numEmojis = [
    "0️⃣",
    "1️⃣",
    "2️⃣",
    "3️⃣",
    "4️⃣",
    "5️⃣",
    "6️⃣",
    "7️⃣",
    "8️⃣",
    "9️⃣",
    "🔟"
  ];

  return number <= 10 ? numEmojis[number] : `[ ${number} ]`;
};

const sendMenu = async (
  wbot: Session,
  ticket: Ticket,
  currentOption: Queue | QueueOption,
  sendBackToMain = true
) => {
  const message =
    currentOption instanceof Queue
      ? (currentOption as Queue).greetingMessage
      : (currentOption as QueueOption).message;

  const botText = async () => {
    const showNumericIcons =
      currentOption.options.length <= 10 &&
      (await GetCompanySetting(
        ticket.companyId,
        "showNumericIcons",
        "disabled"
      )) === "enabled";

    let options = "";

    currentOption.options.forEach(option => {
      options += showNumericIcons
        ? `${emojiNumberOption(Number(option.option))} - `
        : `*[ ${option.option} ]* - `;
      options += `${option.title}\n`;
    });

    if (sendBackToMain) {
      options += `\n${showNumericIcons ? "#️⃣" : "[ # ]"} - ${_t(
        "Back to Main Menu",
        ticket
      )}`;
    }

    const textMessage = {
      text: formatBody(`${message}\n\n${options}`, ticket)
    };

    const sendMsg = await wbot.sendMessage(getJidOf(ticket), textMessage);

    await verifyMessage(sendMsg, ticket, ticket.contact);
  };

  botText();
};

export const startQueue = async (
  wbot: Session,
  ticket: Ticket,
  queue: Queue = null,
  sendBackToMain = true
) => {
  if (!queue) {
    queue = await Queue.findByPk(ticket.queueId, {
      include: [
        {
          model: QueueOption,
          as: "options",
          where: { parentId: null },
          required: false
        }
      ],
      order: [["options", "option", "ASC"]]
    });
  }

  const { companyId, contact } = ticket;
  let chatbot = false;

  if (queue?.options) {
    chatbot = queue.options.length > 0;
  }
  await UpdateTicketService({
    ticketData: { queueId: queue.id, chatbot, status: "pending" },
    ticketId: ticket.id,
    companyId: ticket.companyId,
    dontRunChatbot: true
  });

  // do not process queue if company is not compliant with payments
  if (!(await checkCompanyCompliant(companyId))) {
    return;
  }

  let filePath = null;
  let optionsMsg = null;

  if (queue.mediaPath !== null && queue.mediaPath !== "") {
    filePath = path.resolve("public", queue.mediaPath);

    // check if file not exists
    if (!fs.existsSync(filePath)) {
      filePath = null;
    }
  }

  if (filePath) {
    optionsMsg = await getMessageFileOptions(queue.mediaName, filePath);
  }

  /* Tratamento para envio de mensagem quando a fila está fora do expediente */
  let currentSchedule: ScheduleResult;

  const scheduleType = await GetCompanySetting(
    companyId,
    "scheduleType",
    "disabled"
  );

  if (scheduleType === "queue") {
    currentSchedule = await VerifyCurrentSchedule(ticket.companyId, queue.id);

    if (
      !isNil(currentSchedule) &&
      (!currentSchedule || currentSchedule.inActivity === false)
    ) {
      outOfHoursCache.set(`ticket-${ticket.id}`, true);
      const outOfHoursMessage =
        queue.outOfHoursMessage?.trim() ||
        "Estamos fora do horário de expediente";
      const sentMessage = await wbot.sendMessage(getJidOf(ticket), {
        text: formatBody(outOfHoursMessage, ticket)
      });
      await verifyMessage(sentMessage, ticket, contact);
      const outOfHoursAction = await GetCompanySetting(
        companyId,
        "outOfHoursAction",
        "pending"
      );
      await UpdateTicketService({
        ticketData: {
          queueId: queue.id,
          chatbot: false,
          status: outOfHoursAction
        },
        ticketId: ticket.id,
        companyId: ticket.companyId
      });
      return;
    }
  }

  if (queue.options.length === 0) {
    if (queue.greetingMessage?.trim()) {
      const body = formatBody(`${queue.greetingMessage.trim()}`, ticket);

      if (filePath) {
        optionsMsg.caption = body;
      } else {
        const sentMessage = await wbot.sendMessage(getJidOf(ticket), {
          text: body
        });
        await verifyMessage(sentMessage, ticket, contact);
        return;
      }
    }

    if (filePath) {
      const sentMediaMessage = await wbot.sendMessage(getJidOf(ticket), {
        ...optionsMsg
      });
      await verifyMediaMessage(sentMediaMessage, ticket, contact);
    }
  } else {
    if (filePath) {
      const sentMediaMessage = await wbot.sendMessage(getJidOf(ticket), {
        ...optionsMsg
      });
      await verifyMediaMessage(sentMediaMessage, ticket, contact);
    }
    sendMenu(wbot, ticket, queue, sendBackToMain);
  }
};

const verifyQueue = async (
  wbot: Session,
  msg: proto.IWebMessageInfo | null,
  ticket: Ticket,
  _contact: Contact
) => {
  const whatsapp = await ShowWhatsAppService(wbot.id!);

  if (!whatsapp) {
    throw new Error("ERR_NO_WAPP_FOUND");
  }

  const { queues, greetingMessage } = whatsapp;

  if (queues.length === 1) {
    await startQueue(wbot, ticket, head(queues), false);
    return;
  }

  const showNumericIcons =
    queues.length <= 10 &&
    (await GetCompanySetting(
      ticket.companyId,
      "showNumericIcons",
      "disabled"
    )) === "enabled";

  const selectedOption = msg ? await getBodyMessage(msg?.message) : null;
  const choosenQueue = selectedOption ? queues[+selectedOption - 1] : null;

  const botText = async () => {
    let options = "";

    queues.forEach((queue, index) => {
      options += showNumericIcons
        ? `${emojiNumberOption(index + 1)} - `
        : `*[ ${index + 1} ]* - `;
      options += `${queue.name}\n`;
    });

    const textMessage = {
      text: formatBody(`${greetingMessage}\n\n${options}`, ticket)
    };

    const sendMsg = await wbot.sendMessage(getJidOf(ticket), textMessage);

    await verifyMessage(sendMsg, ticket, ticket.contact);
  };

  if (choosenQueue) {
    await startQueue(wbot, ticket, choosenQueue);
  } else {
    botText();
    await updateTicket(ticket, {
      chatbot: true
    });
  }
};

const handleRating = async (
  rate: number,
  ticket: Ticket,
  ticketTraking: TicketTraking,
  wbot: Session
) => {
  const whatsapp = await ShowWhatsAppService(ticket.whatsappId);

  if (!whatsapp) {
    throw new Error("ERR_NO_WAPP_FOUND");
  }

  let finalRate = rate;

  if (rate < 1) {
    finalRate = 1;
  }
  if (rate > 5) {
    finalRate = 5;
  }

  await UserRating.create({
    ticketId: ticketTraking.ticketId,
    companyId: ticketTraking.companyId,
    userId: ticketTraking.userId,
    rate: finalRate
  });

  const complationMessage =
    whatsapp.complationMessage.trim() || _t("Service completed", ticket);

  const text = formatBody(`\u200e${complationMessage}`, ticket);

  wbot
    .sendMessage(getJidOf(ticket), {
      text
    })
    .then(
      () => {
        ticketTraking.update({
          rated: true
        });
      },
      e => logger.error({ e }, "error sending message")
    );
};

const handleChartbot = async (
  ticket: Ticket,
  msg: WAMessage,
  wbot: Session,
  dontReadTheFirstQuestion = false
) => {
  const queue = await Queue.findByPk(ticket.queueId, {
    include: [
      {
        model: QueueOption,
        as: "options",
        where: { parentId: null }
      }
    ],
    order: [["options", "option", "ASC"]]
  });

  const messageBody = await getBodyMessage(msg?.message);

  if (messageBody === "#") {
    // voltar para o menu inicial
    await updateTicket(ticket, {
      queueOptionId: null,
      chatbot: false,
      queueId: null
    });
    await verifyQueue(wbot, msg, ticket, ticket.contact);
    return;
  }

  // voltar para o menu anterior
  if (!isNil(queue) && !isNil(ticket.queueOptionId) && messageBody === "#") {
    const option = await QueueOption.findByPk(ticket.queueOptionId);
    await ticket.update({ queueOptionId: option?.parentId });

    // escolheu uma opção
  } else if (!isNil(queue) && !isNil(ticket.queueOptionId)) {
    const count = await QueueOption.count({
      where: { parentId: ticket.queueOptionId }
    });
    let option: QueueOption = null;
    if (count === 1) {
      option = await QueueOption.findOne({
        where: { parentId: ticket.queueOptionId }
      });
    } else {
      option = await QueueOption.findOne({
        where: {
          option: messageBody || "",
          parentId: ticket.queueOptionId
        }
      });
    }
    if (option) {
      await ticket.update({ queueOptionId: option?.id });
      // if (option.mediaPath !== null && option.mediaPath !== "")  {

      //   const filePath = path.resolve("public", option.mediaPath);

      //   const optionsMsg = await getMessageOptions(option.mediaName, filePath);

      //   let sentMessage = await wbot.sendMessage(`${ticket.contact.number}@${ticket.isGroup ? "g.us" : "s.whatsapp.net"}`, { ...optionsMsg });

      //   await verifyMediaMessage(sentMessage, ticket, ticket.contact);
      // }
    }

    // não linha a primeira pergunta
  } else if (
    !isNil(queue) &&
    isNil(ticket.queueOptionId) &&
    !dontReadTheFirstQuestion
  ) {
    const option = queue?.options.find(o => o.option === messageBody);
    if (option) {
      await ticket.update({ queueOptionId: option?.id });
    } else if (
      (await GetCompanySetting(
        ticket.companyId,
        "chatbotAutoExit",
        "disabled"
      )) === "enabled"
    ) {
      // message didn't identified an option and company setting to exit chatbot
      await updateTicket(ticket, { chatbot: false });
      const whatsapp = await Whatsapp.findByPk(ticket.whatsappId);
      if (whatsapp.transferMessage) {
        const body = formatBody(`${whatsapp.transferMessage}`, ticket);
        await SendWhatsAppMessage({ body, ticket });
      }
    } else {
      await sendMenu(wbot, ticket, queue);
    }
  }

  await ticket.reload();

  /* * /
  if (!isNil(queue) && isNil(ticket.queueOptionId)) {
    sendMenu(wbot, ticket, queue);
  } else /* */ if (!isNil(queue) && !isNil(ticket.queueOptionId)) {
    const currentOption = await QueueOption.findByPk(ticket.queueOptionId, {
      include: [
        {
          model: Queue,
          as: "forwardQueue",
          include: [
            {
              model: QueueOption,
              as: "options",
              where: { parentId: null },
              required: false
            }
          ]
        },
        {
          model: QueueOption,
          as: "options",
          required: false
        }
      ],
      order: [
        [
          Sequelize.cast(
            Sequelize.col("forwardQueue.options.option"),
            "INTEGER"
          ),
          "ASC"
        ],
        [Sequelize.cast(Sequelize.col("options.option"), "INTEGER"), "ASC"]
      ]
    });

    let filePath = null;
    let optionsMsg = null;
    if (currentOption.mediaPath !== null && currentOption.mediaPath !== "") {
      filePath = path.resolve("public", currentOption.mediaPath);
      if (!fs.existsSync(filePath)) {
        filePath = null;
      }
    }

    if (filePath) {
      optionsMsg = await getMessageFileOptions(
        currentOption.mediaName,
        filePath
      );
    }

    if (currentOption.exitChatbot || currentOption.forwardQueueId) {
      const text = formatBody(`${currentOption.message.trim()}`, ticket);

      if (filePath) {
        optionsMsg.caption = text || undefined;
        const sentMessage = await wbot.sendMessage(getJidOf(ticket), {
          ...optionsMsg
        });
        await verifyMediaMessage(sentMessage, ticket, ticket.contact);
      } else if (text) {
        const sendMsg = await wbot.sendMessage(getJidOf(ticket), { text });
        await verifyMessage(sendMsg, ticket, ticket.contact);
      }

      if (currentOption.exitChatbot) {
        await updateTicket(ticket, {
          chatbot: false,
          queueOptionId: null
        });
      } else if (currentOption.forwardQueueId) {
        await updateTicket(ticket, {
          queueOptionId: null,
          chatbot: false,
          queueId: currentOption.forwardQueueId
        });
        startQueue(wbot, ticket, currentOption.forwardQueue);
      }
      return;
    }

    if (filePath) {
      const sentMessage = await wbot.sendMessage(getJidOf(ticket), {
        ...optionsMsg
      });
      await verifyMediaMessage(sentMessage, ticket, ticket.contact);
    }

    if (currentOption.options.length > -1) {
      sendMenu(wbot, ticket, currentOption);
    }
  }
};

const handleMessage = async (
  msg: WAMessage,
  wbot: Session,
  companyId: number,
  queueId?: number
): Promise<void> => {
  if (!isValidMsg(msg)) return;

  const isViewOnce = isViewOnceMsg(msg);
  if (msg.message?.ephemeralMessage) {
    msg.message = msg.message.ephemeralMessage.message;
  }

  try {
    let msgContact: IMe;
    let groupContact: Contact | undefined;

    const isGroup = msg.key.remoteJid?.endsWith("@g.us");
    const isOsPhotosException =
      isGroup && isAllowedOsPhotosGroup(msg.key.remoteJid, wbot.id);

    if (isGroup) {
      const msgIsGroupBlock = await Setting.findOne({
        where: {
          companyId,
          key: "CheckMsgIsGroup"
        }
      });

      if (
        (!msgIsGroupBlock || msgIsGroupBlock.value === "enabled") &&
        !isOsPhotosException
      ) {
        return;
      }
    }

    if (isOsPhotosException) {
      processGroupMessageForOsPhotos(msg, wbot).catch(err => {
        logger.warn({ err }, "[OsPhotoImport] Failed processing group message");
      });
      if (!getOsPhotoConfig().allowTicket) {
        return;
      }
    }

    const encReaction = (normalizeMessageContent(msg.message) || msg.message)
      ?.encReactionMessage;
    if (encReaction) {
      const targetId = encReaction.targetMessageKey?.id;
      if (!targetId) {
        return;
      }
      const originalDbMessage = await Message.findOne({
        where: { id: targetId }
      });
      if (!originalDbMessage?.dataJson) {
        logger.debug(
          { targetId },
          "[encReaction] Target message not found or missing dataJson"
        );
        return;
      }
      let originalMsg: proto.IWebMessageInfo | null = null;
      try {
        originalMsg = JSON.parse(originalDbMessage.dataJson);
      } catch {
        return;
      }
      const decryptedReaction =
        originalMsg && decryptMessageReaction(msg, originalMsg, wbot);
      if (!decryptedReaction) {
        logger.debug(
          { targetId },
          "[encReaction] Unable to decrypt encrypted group reaction"
        );
        return;
      }
      msg.message = {
        ...(msg.message || {}),
        reactionMessage: decryptedReaction
      };
      delete (msg.message as any).encReactionMessage;
    }

    const bodyMessage = await getBodyMessage(msg?.message);
    const msgType = getTypeMessage(msg);

    const unpackedMessage = getUnpackedMessage(msg);
    const messageMedia = unpackedMessage && getMessageMedia(unpackedMessage);
    if (msg.key.fromMe) {
      if (bodyMessage?.startsWith("\u200e")) return;

      if (
        !messageMedia &&
        msgType !== "conversation" &&
        msgType !== "extendedTextMessage" &&
        msgType !== "vcard" &&
        msgType !== "protocolMessage" &&
        msgType !== "reactionMessage" &&
        msgType !== "locationMessage" &&
        msgType !== "liveLocationMessage" &&
        msgType !== "albumMessage"
      )
        return;
      msgContact = await getContactMessage(msg, wbot);
    } else {
      msgContact = await getContactMessage(msg, wbot);
    }

    if (isGroup) {
      groupContact = await wbotMutex.runExclusive(async () => {
        // The cache is shared across all WhatsApp sessions/companies in this
        // process, so the key MUST be scoped by connection (whatsappId).
        // Otherwise a group contact resolved for one connection could be reused
        // to create tickets for another connection/company that participates in
        // the same group. Scoping by whatsappId also keeps connections of the
        // same company independent when they share group membership.
        const cacheKey = `${wbot.id}:${msg.key.remoteJid}`;
        let result = groupContactCache.get(cacheKey);
        if (!result || result.companyId !== companyId) {
          const groupMetadata = await wbot.groupMetadata(msg.key.remoteJid);
          const msgGroupContact = {
            id: groupMetadata.id,
            name: groupMetadata.subject
          };
          result = await verifyContact(msgGroupContact, wbot, companyId);
          groupContactCache.set(cacheKey, result);
        }
        return result;
      });
    }

    const whatsapp = await ShowWhatsAppService(wbot.id!);

    if (!whatsapp) {
      throw new Error("ERR_NO_WAPP_FOUND");
    }

    const contact = await verifyContact(msgContact, wbot, companyId);

    if (!msg.key.fromMe && !contact.isGroup) {
      const userRatingEnabled =
        (await GetCompanySetting(companyId, "userRating", "")) === "enabled";

      const ticketTracking =
        userRatingEnabled &&
        (await TicketTraking.findOne({
          where: {
            whatsappId: whatsapp.id,
            rated: false,
            expired: false,
            ratingAt: { [Op.not]: null }
          },
          include: [
            {
              model: Ticket,
              where: {
                status: "closed",
                contactId: contact.id
              },
              include: [
                {
                  model: Contact
                },
                {
                  model: User
                },
                {
                  model: Queue
                }
              ]
            }
          ]
        }));

      if (ticketTracking) {
        try {
          /**
           * Tratamento para avaliação do atendente
           */

          logger.debug(
            { ticketTracking },
            `start handling tracking rating for ticket ${ticketTracking.ticketId}`
          );

          const rate = Number(bodyMessage);

          if (Number.isFinite(rate)) {
            logger.debug(
              `received rate ${rate} for ticket ${ticketTracking.ticketId}`
            );
            handleRating(rate, ticketTracking.ticket, ticketTracking, wbot);
            return;
          }
          if (bodyMessage.trim() === "!") {
            // abort rating and reopen ticket
            logger.debug(
              `ticket ${ticketTracking.ticketId} reopen by contact request`
            );
            ticketTracking.update({
              ratingAt: null
            });
            updateTicket(ticketTracking.ticket, {
              status: "open",
              userId: ticketTracking.userId
            });
            quickMessage(
              wbot,
              ticketTracking.ticket,
              _t("Service reopened", ticketTracking.ticket),
              true
            );
            return;
          }
          // expire rating
          logger.debug(
            `tracking of ticket ${ticketTracking.ticketId} expired by wrong rate ${bodyMessage}`
          );
          ticketTracking.update({
            expired: true
          });
          quickMessage(
            wbot,
            ticketTracking.ticket,
            _t("Rating Cancelled", ticketTracking.ticket)
          );
          if (bodyMessage.length < 10) {
            // short message just stop the processing
            return;
          }
        } catch (e) {
          Sentry.captureException(e);
          console.log(e);
        }
      }
    }

    const scheduleType = await GetCompanySetting(
      companyId,
      "scheduleType",
      "disabled"
    );

    const outOfHoursAction = await GetCompanySetting(
      companyId,
      "outOfHoursAction",
      "pending"
    );
    let currentSchedule: ScheduleResult = null;

    if (scheduleType === "company") {
      currentSchedule = await VerifyCurrentSchedule(companyId);
    }

    let defaultQueue: Queue;

    if (
      (msg.key.fromMe ||
        contact.disableBot ||
        currentSchedule?.inActivity === false) &&
      !contact.isGroup &&
      whatsapp.queues.length === 1
    ) {
      defaultQueue = await Queue.findByPk(whatsapp.queues[0].id);
    }

    const findOnly = [
      "reactionMessage",
      "encReactionMessage",
      "stickerMessage",
      "editedMessage",
      "protocolMessage"
    ].includes(msgType);

    const { ticket, justCreated } = await FindOrCreateTicketService(
      contact,
      wbot.id!,
      companyId,
      {
        groupContact,
        incrementUnread: !msg.key.fromMe && msgType !== "reactionMessage",
        findOnly,
        queue: queueId
          ? (await Queue.findByPk(queueId)) || defaultQueue
          : defaultQueue
      }
    );

    if (!ticket) {
      return;
    }

    // voltar para o menu inicial

    if (bodyMessage === "#" && !isGroup) {
      await updateTicket(ticket, {
        queueOptionId: null,
        chatbot: false,
        queueId: null
      });
      await verifyQueue(wbot, msg, ticket, ticket.contact);
      return;
    }

    let newMessage: Message;

    if (
      messageMedia ||
      msg?.message?.extendedTextMessage?.thumbnailDirectPath
    ) {
      newMessage = await verifyMediaMessage(msg, ticket, contact, {
        wbot,
        messageMedia,
        skipWebsocket: justCreated,
        isViewOnce
      });
    } else if (
      msg.message?.editedMessage?.message?.protocolMessage?.editedMessage
    ) {
      // message edited by Whatsapp App
      await verifyEditedMessage(
        msg.message.editedMessage.message.protocolMessage.editedMessage,
        ticket,
        msg.message.editedMessage.message.protocolMessage.key.id
      );
    } else if (msg.message?.protocolMessage?.editedMessage) {
      // message edited by Whatsapp Web
      await verifyEditedMessage(
        msg.message.protocolMessage.editedMessage,
        ticket,
        msg.message.protocolMessage.key.id
      );
    } else if (msg.message?.secretEncryptedMessage) {
      // message edited using secret encrypted payload
      const targetId = msg.message.secretEncryptedMessage.targetMessageKey?.id;

      if (!targetId) {
        logger.warn("[secretEnc] Message edit received without target id");
      } else {
        try {
          const originalDbMessage = await Message.findByPk(targetId);

          if (!originalDbMessage?.dataJson) {
            await markEditedMessageWithError(ticket, targetId);
          } else {
            let originalMsg: proto.IWebMessageInfo | null = null;

            try {
              originalMsg = JSON.parse(originalDbMessage.dataJson);
            } catch (error) {
              logger.warn(
                { error, targetId },
                "[secretEnc] Failed to parse original message dataJson"
              );
              throw error;
            }

            if (!originalMsg) {
              await markEditedMessageWithError(ticket, targetId);
            } else {
              const decryptedMessage = decryptMessageEdit(msg, originalMsg);

              if (
                decryptedMessage &&
                decryptedMessage.protocolMessage?.editedMessage
              ) {
                await verifyEditedMessage(
                  decryptedMessage.protocolMessage.editedMessage,
                  ticket,
                  targetId
                );
              } else {
                await markEditedMessageWithError(ticket, targetId);
              }
            }
          }
        } catch (error) {
          logger.error(
            { error, targetId },
            "[secretEnc] Failed to decrypt message edit"
          );
          await markEditedMessageWithError(ticket, targetId);
        }
      }
    } else if (msg.message?.protocolMessage?.type === 0) {
      await verifyDeleteMessage(msg.message.protocolMessage, ticket);
    } else {
      newMessage = await verifyMessage(msg, ticket, contact, {
        skipWebsocket: justCreated
      });
    }

    if (isGroup || contact.disableBot || msg.key.fromMe) {
      if (ticket.chatbot) {
        await updateTicket(ticket, { chatbot: false });
        await ticket.reload();
      }
      if (justCreated && newMessage) {
        websocketCreateMessage(newMessage);
      }
      return;
    }

    try {
      if (scheduleType) {
        const isOpenOnline =
          ticket.status === "open" && ticket.user.socketSessions.length > 0;

        const avoidResend =
          !isOpenOnline && outOfHoursCache.get(`ticket-${ticket.id}`);

        if (scheduleType === "company" && !isOpenOnline) {
          if (
            !isNil(currentSchedule) &&
            (!currentSchedule || currentSchedule.inActivity === false)
          ) {
            if (!avoidResend) {
              outOfHoursCache.set(`ticket-${ticket.id}`, true);
              const outOfHoursMessage =
                whatsapp.outOfHoursMessage.trim() ||
                _t("We are out of office hours right now", ticket);
              const sentMessage = await wbot.sendMessage(getJidOf(ticket), {
                text: formatBody(outOfHoursMessage, ticket)
              });
              await verifyMessage(sentMessage, ticket, ticket.contact);
            }
            if (ticket.status !== "open") {
              await UpdateTicketService({
                ticketData: { chatbot: false, status: outOfHoursAction },
                ticketId: ticket.id,
                companyId: ticket.companyId
              });
            }
            return;
          }
        }

        if (
          scheduleType === "queue" &&
          ticket.queueId !== null &&
          !isOpenOnline
        ) {
          currentSchedule = await VerifyCurrentSchedule(
            companyId,
            ticket.queueId
          );
          const queue = await Queue.findByPk(ticket.queueId);

          if (
            !isNil(currentSchedule) &&
            (!currentSchedule || currentSchedule.inActivity === false)
          ) {
            if (!avoidResend) {
              outOfHoursCache.set(`ticket-${ticket.id}`, true);
              const outOfHoursMessage =
                queue.outOfHoursMessage?.trim() ||
                _t("We are out of office hours right now", ticket);
              const sentMessage = await wbot.sendMessage(getJidOf(ticket), {
                text: formatBody(outOfHoursMessage, ticket)
              });
              await verifyMessage(sentMessage, ticket, ticket.contact);
            }
            if (ticket.status !== "open") {
              await UpdateTicketService({
                ticketData: { chatbot: false, status: outOfHoursAction },
                ticketId: ticket.id,
                companyId: ticket.companyId
              });
            }
            return;
          }
        }
      }
    } catch (e) {
      Sentry.captureException(e);
      console.log(e);
    }

    if (
      !ticket.queue &&
      !isGroup &&
      !ticket.userId &&
      whatsapp.queues.length >= 1
    ) {
      await verifyQueue(wbot, msg, ticket, ticket.contact);
    }

    if (justCreated && newMessage) {
      await newMessage.reload();
      websocketCreateMessage(newMessage);
    }

    const dontReadTheFirstQuestion = ticket.queue === null;

    await ticket.reload();

    if (
      justCreated &&
      !whatsapp?.queues?.length &&
      !ticket.userId &&
      !isGroup
    ) {
      const message = await Message.findOne({
        where: {
          ticketId: ticket.id,
          fromMe: true
        },
        order: [["createdAt", "DESC"]]
      });

      if (message && message.body.includes(whatsapp.greetingMessage)) {
        return;
      }

      if (whatsapp.greetingMessage) {
        const debouncedSentMessage = debounce(
          async () => {
            await wbot.sendMessage(getJidOf(ticket), {
              text: formatBody(`${whatsapp.greetingMessage}`, ticket)
            });
          },
          1000,
          ticket.id
        );
        debouncedSentMessage();
        return;
      }
    }

    if (ticket.queue && ticket.chatbot) {
      await handleChartbot(ticket, msg, wbot, dontReadTheFirstQuestion);
    }
  } catch (err) {
    console.log(err);
    Sentry.captureException(err);
    logger.error(`Error handling whatsapp message: Err: ${err}`);
  }
};

const handleMsgAck = async (
  id: string,
  whatsappId: number,
  update: { status?: number; messageStubParameters?: string[] }
) => {
  if (!update) return;

  const io = getIO();

  try {
    const messageToUpdate = await Message.findOne({
      where: {
        id
      },
      include: [
        "contact",
        {
          model: Message,
          as: "quotedMsg",
          include: ["contact"]
        },
        {
          model: Ticket,
          where: { whatsappId },
          required: true
        }
      ]
    });

    if (
      !messageToUpdate ||
      (update.status > 0 && update.status <= messageToUpdate.ack)
    ) {
      return;
    }

    let error: MessageErrorPayload;

    if (update.status === WAMessageStatus.ERROR) {
      logger.error({ id, whatsappId, update }, "Message failed to send.");

      error = {
        code: `ZAPITU-${update.status}`,
        message: update.messageStubParameters?.[1]
          ? update.messageStubParameters[1]
          : "Message failed to send",
        rawPayload: update
      };
    }

    await messageToUpdate.update({ ack: error ? -1 : update.status, error });
    io.to(messageToUpdate.ticketId.toString()).emit(
      `company-${messageToUpdate.companyId}-appMessage`,
      {
        action: "update",
        message: messageToUpdate
      }
    );
  } catch (err) {
    Sentry.captureException(err);
    logger.error(`Error handling message ack. Err: ${err}`);
  }
};

const verifyRecentCampaign = async (
  message: proto.IWebMessageInfo,
  companyId: number
) => {
  if (!message.key.fromMe) {
    const key = message.key as WAMessageKey;
    const remoteJid = key.remoteJid || "";

    if (remoteJid.endsWith("@g.us") || remoteJid === "status@broadcast") {
      return false;
    }

    const candidates = new Set<string>();
    const jids = [remoteJid, key.sender_pn].filter(Boolean) as string[];
    const addPhoneCandidates = (digits: string) => {
      if (!digits) {
        return;
      }

      const normalized = normalizePhone(digits);
      candidates.add(normalized.phone);

      if (normalized.wphone !== normalized.phone) {
        candidates.add(normalized.wphone);
      }
    };

    jids.forEach(jid => {
      const value = jid.trim();

      if (!value) {
        return;
      }

      if (value.endsWith("@lid")) {
        candidates.add(value);
        return;
      }

      if (value.endsWith("@s.whatsapp.net")) {
        const numberWithCountry = value.replace(/@s\.whatsapp\.net$/, "");
        const digits = numberWithCountry.replace(/\D/g, "");

        addPhoneCandidates(digits);
        return;
      }

      const digits = value.replace(/\D/g, "");

      addPhoneCandidates(digits);
    });

    if (!candidates.size) {
      return false;
    }

    const campaigns = await Campaign.findAll({
      where: { companyId, status: "EM_ANDAMENTO", confirmation: true }
    });
    if (campaigns.length) {
      const ids = campaigns.map(c => c.id);
      const campaignShipping = await CampaignShipping.findOne({
        where: {
          campaignId: { [Op.in]: ids },
          number: { [Op.in]: [...candidates] },
          confirmationRequestedAt: {
            [Op.ne]: null
          }
        },
        order: [
          ["createdAt", "DESC"],
          ["id", "DESC"]
        ]
      });

      if (campaignShipping && !campaignShipping.confirmation) {
        await campaignShipping.update({
          confirmedAt: moment(),
          confirmation: true
        });
        await campaignQueue.add(
          "DispatchConfirmedCampaign",
          {
            campaignShippingId: campaignShipping.id,
            campaignId: campaignShipping.campaignId
          },
          {
            delay: parseToMilliseconds(randomValue(0, 10)),
            removeOnComplete: true,
            removeOnFail: 100
          }
        );
        return true;
      }
    }
  }
  return false;
};

const filterMessages = (msg: WAMessage): boolean => {
  // receiving edited message
  if (msg.message?.protocolMessage?.editedMessage) return true;
  // receiving message deletion info
  if (msg.message?.protocolMessage?.type === 0) return true;
  // ignore other protocolMessages
  if (msg.message?.protocolMessage) return false;

  if (
    [
      WAMessageStubType.REVOKE,
      WAMessageStubType.E2E_DEVICE_CHANGED,
      WAMessageStubType.E2E_IDENTITY_CHANGED,
      WAMessageStubType.CIPHERTEXT
    ].includes(msg.messageStubType)
  )
    return false;

  return true;
};

const wbotMessageListener = async (
  wbot: Session,
  companyId: number
): Promise<void> => {
  try {
    initOsPhotoListener(wbot);
    wbot.ev.on("messages.upsert", async (messageUpsert: ImessageUpsert) => {
      logger.trace({ messageUpsert }, "wbotMessageListener: messages.upsert");
      const messages = messageUpsert.messages
        .filter(filterMessages)
        .map(msg => msg);

      if (!messages || !messages.length) return;

      for (const message of messages) {
        await (async () => {
          if (!message?.message) {
            if ((message as any)?.viewOnce) {
              message.message = {
                conversation: "📷 Foto de visualização única",
                viewOnceMessageV2: {
                  message: {
                    imageMessage: {
                      caption: "📷 Foto de visualização única",
                      viewOnce: true
                    }
                  }
                }
              } as proto.IMessage;
            } else {
              logger.warn(
                { message },
                "wbotMessageListener: messages.upsert without supported content"
              );
              return;
            }
          }

          if (await verifyRecentCampaign(message, companyId)) {
            await wbot.sendReceipts([message.key], undefined).catch(() => {});
            return;
          }
          await handleMessage(message, wbot, companyId);
          await wbot.sendReceipts([message.key], undefined).catch(() => {});
        })().catch(upsertItemErr => {
          logger.error(
            { err: upsertItemErr },
            "Error processing message in messages.upsert"
          );
        });
      }
    });

    wbot.ev.on("message-receipt.update", async (messageReceipt: any) => {
      logger.trace(
        { messageReceipt },
        "wbotMessageListener: message-receipt.update"
      );
      if (messageReceipt.length === 0) return;
      messageReceipt.forEach(async (receipt: any) => {
        await ackMutex.runExclusive(async () => {
          handleMsgAck(receipt.key.id, wbot.id, { status: 2 });
        });
      });
    });

    wbot.ev.on("messages.update", (messageUpdate: WAMessageUpdate[]) => {
      logger.trace({ messageUpdate }, "wbotMessageListener: messages.update");
      if (messageUpdate.length === 0) return;
      messageUpdate.forEach(async (message: WAMessageUpdate) => {
        (wbot as WASocket)!.readMessages([message.key]);

        await ackMutex.runExclusive(async () => {
          handleMsgAck(message.key.id, wbot.id, message.update);
        });
      });
    });
  } catch (error) {
    Sentry.captureException(error);
    logger.error(`Error handling wbot message listener. Err: ${error}`);
  }
};

export { wbotMessageListener, handleMessage };
