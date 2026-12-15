import fs from "fs";
import axios from "axios";
import { Transform } from "stream";
import { Op } from "sequelize";
import {
  downloadContentFromMessage,
  normalizeMessageContent,
  proto,
  WAMessageKey
} from "libzapitu-rf";
import { logger } from "../utils/logger";
import { Session, getWbot } from "../libs/wbot";
import Whatsapp from "../models/Whatsapp";
import Message from "../models/Message";
import Ticket from "../models/Ticket";
import Contact from "../models/Contact";
import CreateMessageService from "./MessageServices/CreateMessageService";

export interface OsPhotoConfig {
  enabled: boolean;
  groupJids: Set<string>;
  groupNames: string[];
  whatsappIds: Set<number>;
  allowTicket: boolean;
  receiverUrl: string;
  apiKey: string;
  windowMs: number;
  albumWaitMs: number;
  batchWaitMs: number;
  sendTextConfirmation: boolean;
}

interface OsMemoryEntry {
  osNumber: string;
  expiresAt: number;
  messageId?: string;
}

interface QueuedPhotoItem {
  messageId: string;
  key: WAMessageKey;
  rawMessage?: proto.IWebMessageInfo;
  buffer?: Buffer;
  mimetype: string;
  filename: string;
  caption: string;
  quotedOs: string | null;
  senderKey: string;
  senderName: string;
  ticket?: Ticket;
}

interface PhotoBatchBucket {
  bucketKey: string;
  wbot: Session;
  whatsappId: number;
  groupJid: string;
  senderKey: string;
  senderName: string;
  isAlbum: boolean;
  expectedCount: number;
  explicitOs: string | null;
  quotedOs: string | null;
  items: QueuedPhotoItem[];
  timer: NodeJS.Timeout | null;
  maxTimer: NodeJS.Timeout | null;
  ticket?: Ticket;
}

export interface DiscoveredGroup {
  whatsappId: number;
  whatsappName: string;
  jid: string;
  subject: string;
  participantsCount: number;
}

const OS_PATTERN = /(?:\bo\s*\.?\s*s\.?\s*[:#\-]?\s*(\d{2,6})\b|#(\d{3,6})\b)/i;
const MAX_RECENT_MESSAGES = 500;
const MAX_SEEN_IDS = 2000;

const discoveredByWbot = new Map<number, Map<string, DiscoveredGroup>>();
const matchedJidsByWbot = new Map<number, Set<string>>();
const lastOsBySender = new Map<string, OsMemoryEntry>();
const lastOsByGroup = new Map<string, OsMemoryEntry>();
const recentMessageTexts = new Map<string, string>();
const seenMessageIds = new Set<string>();
const botSentMessageIds = new Set<string>();
const pendingBuckets = new Map<string, PhotoBatchBucket>();

function normalizeTextForCompare(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function getOsPhotoConfig(): OsPhotoConfig {
  const jidRaw = process.env.OS_PHOTOS_GROUP_JID || "";
  const groupJids = new Set(
    jidRaw
      .split(",")
      .map(s => s.trim())
      .filter(Boolean)
  );

  const nameRaw = process.env.OS_PHOTOS_GROUP_NAME ?? "TECNICOS RP";
  const groupNames = nameRaw
    .split(",")
    .map(s => normalizeTextForCompare(s))
    .filter(Boolean);

  const wappRaw = process.env.OS_PHOTOS_WHATSAPP_ID || "";
  const whatsappIds = new Set(
    wappRaw
      .split(",")
      .map(s => Number(s.trim()))
      .filter(n => Number.isFinite(n) && n > 0)
  );

  const enabledFlag = process.env.OS_PHOTOS_ENABLED;
  const hasTarget = groupJids.size > 0 || groupNames.length > 0;
  const enabled =
    enabledFlag !== undefined
      ? enabledFlag.trim().toLowerCase() === "true"
      : hasTarget && Boolean(process.env.OS_PHOTOS_RECEIVER_URL);

  const windowMinutes = Math.max(
    1,
    Number(process.env.OS_PHOTOS_WINDOW_MINUTES || "5") || 5
  );

  return {
    enabled,
    groupJids,
    groupNames,
    whatsappIds,
    allowTicket:
      (process.env.OS_PHOTOS_ALLOW_TICKET ?? "true").trim().toLowerCase() !==
      "false",
    receiverUrl: (
      process.env.OS_PHOTOS_RECEIVER_URL || "http://192.168.0.200:8787"
    ).replace(/\/+$/, ""),
    apiKey: (process.env.OS_PHOTOS_API_KEY || "").trim(),
    windowMs: windowMinutes * 60 * 1000,
    albumWaitMs: Number(process.env.OS_PHOTOS_ALBUM_WAIT_MS || "6000") || 6000,
    batchWaitMs: Number(process.env.OS_PHOTOS_BATCH_WAIT_MS || "1800") || 1800,
    sendTextConfirmation:
      (process.env.OS_PHOTOS_SEND_TEXT_CONFIRMATION ?? "false")
        .trim()
        .toLowerCase() === "true"
  };
}

export function extractOsNumber(text?: string | null): string | null {
  if (!text || typeof text !== "string") return null;
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("✅") ||
    trimmed.startsWith("❌") ||
    trimmed.startsWith("\u200e")
  ) {
    return null;
  }
  const match = OS_PATTERN.exec(trimmed);
  if (!match) return null;
  const rawDigits = match[1] || match[2];
  if (!rawDigits) return null;
  const num = parseInt(rawDigits, 10);
  if (!Number.isFinite(num) || num <= 0) return null;
  return String(num);
}

function trackBounded<T>(map: Map<string, T>, key: string, value: T, max: number): void {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  while (map.size > max) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
    else break;
  }
}

function markSeenId(set: Set<string>, id: string): void {
  if (!id) return;
  if (set.has(id)) set.delete(id);
  set.add(id);
  while (set.size > MAX_SEEN_IDS) {
    const oldest = set.values().next().value;
    if (oldest !== undefined) set.delete(oldest);
    else break;
  }
}

function unwrapMessageContent(
  msg?: proto.IMessage | null
): proto.IMessage | undefined {
  if (!msg) return undefined;
  return (normalizeMessageContent(msg) as proto.IMessage) || msg;
}

function extractTextFromProtoMessage(msg?: proto.IMessage | null): string {
  const unpacked = unwrapMessageContent(msg);
  if (!unpacked) return "";
  return (
    unpacked.conversation ||
    unpacked.extendedTextMessage?.text ||
    unpacked.imageMessage?.caption ||
    unpacked.videoMessage?.caption ||
    unpacked.documentMessage?.caption ||
    unpacked.documentWithCaptionMessage?.message?.documentMessage?.caption ||
    unpacked.buttonsResponseMessage?.selectedDisplayText ||
    unpacked.listResponseMessage?.title ||
    ""
  );
}

function extractImageMediaNode(
  msg?: proto.IMessage | null
): {
  node: any;
  mediaType: "image" | "document";
  mimetype: string;
  filename: string;
  caption: string;
  contextInfo?: proto.IContextInfo | null;
} | null {
  const unpacked = unwrapMessageContent(msg);
  if (!unpacked) return null;

  if (unpacked.imageMessage) {
    const img = unpacked.imageMessage;
    return {
      node: img,
      mediaType: "image",
      mimetype: img.mimetype || "image/jpeg",
      filename: `photo-${Date.now()}.jpg`,
      caption: img.caption || "",
      contextInfo: img.contextInfo
    };
  }

  const doc =
    unpacked.documentMessage ||
    unpacked.documentWithCaptionMessage?.message?.documentMessage;
  if (doc && doc.mimetype && doc.mimetype.toLowerCase().startsWith("image/")) {
    return {
      node: doc,
      mediaType: "document",
      mimetype: doc.mimetype,
      filename: doc.fileName || `photo-${Date.now()}.jpg`,
      caption: doc.caption || "",
      contextInfo: doc.contextInfo
    };
  }

  return null;
}

function extractAlbumAssociationId(msg?: proto.IWebMessageInfo | null): string | null {
  const assoc = (msg?.message as any)?.messageContextInfo?.messageAssociation;
  if (
    assoc?.associationType === "MEDIA_ALBUM" &&
    assoc?.parentMessageKey?.id
  ) {
    return String(assoc.parentMessageKey.id);
  }
  return null;
}

function getSenderKey(msg: proto.IWebMessageInfo): string {
  if (msg.key?.fromMe) return "me";
  const keyAny = msg.key as any;
  return (
    keyAny?.participantAlt ||
    keyAny?.sender_pn ||
    msg.key?.participant ||
    msg.key?.remoteJid ||
    "unknown"
  );
}

export function isAllowedOsPhotosGroup(
  remoteJid?: string | null,
  whatsappId?: number | null
): boolean {
  if (!remoteJid || !remoteJid.endsWith("@g.us")) return false;
  const cfg = getOsPhotoConfig();
  if (!cfg.enabled) return false;

  if (cfg.whatsappIds.size > 0) {
    if (!whatsappId || !cfg.whatsappIds.has(whatsappId)) {
      return false;
    }
  }

  if (cfg.groupJids.size > 0) {
    return cfg.groupJids.has(remoteJid);
  }

  if (whatsappId) {
    const matched = matchedJidsByWbot.get(whatsappId);
    if (matched?.has(remoteJid)) return true;
  }
  for (const matchedSet of matchedJidsByWbot.values()) {
    if (matchedSet.has(remoteJid)) return true;
  }

  return false;
}

export async function discoverOsPhotosGroups(
  wbot: Session
): Promise<DiscoveredGroup[]> {
  if (!wbot?.id) return [];
  const cfg = getOsPhotoConfig();
  try {
    const whatsapp = await Whatsapp.findByPk(wbot.id);
    const whatsappName = whatsapp?.name || `Session ${wbot.id}`;
    const groupsObj = await (wbot as any).groupFetchAllParticipating();
    const map = new Map<string, DiscoveredGroup>();
    const matched = new Set<string>();

    for (const [jid, meta] of Object.entries<any>(groupsObj || {})) {
      const subject = String(meta?.subject || "");
      const info: DiscoveredGroup = {
        whatsappId: wbot.id,
        whatsappName,
        jid,
        subject,
        participantsCount: Array.isArray(meta?.participants)
          ? meta.participants.length
          : 0
      };
      map.set(jid, info);

      if (
        cfg.groupNames.length > 0 &&
        cfg.groupNames.includes(normalizeTextForCompare(subject))
      ) {
        matched.add(jid);
      }
    }

    discoveredByWbot.set(wbot.id, map);
    matchedJidsByWbot.set(wbot.id, matched);

    if (matched.size > 0) {
      logger.info(
        { whatsappId: wbot.id, whatsappName, matched: [...matched] },
        "[OsPhotoImport] Discovered target WhatsApp group(s)"
      );
    }

    return [...map.values()];
  } catch (err) {
    logger.warn(
      { err, whatsappId: wbot.id },
      "[OsPhotoImport] Failed to fetch participating groups"
    );
    return [];
  }
}

export async function listAllParticipatingGroups(): Promise<DiscoveredGroup[]> {
  const whatsapps = await Whatsapp.findAll({
    where: { status: "CONNECTED" },
    order: [["id", "ASC"]]
  });
  const results: DiscoveredGroup[] = [];
  for (const wa of whatsapps) {
    try {
      const wbot = getWbot(wa.id);
      const groups = await discoverOsPhotosGroups(wbot);
      results.push(...groups);
    } catch (err) {
      logger.warn(
        { err, whatsappId: wa.id },
        "[OsPhotoImport] Session not active while listing groups"
      );
    }
  }
  return results;
}

export function initOsPhotoListener(wbot: Session): void {
  const cfg = getOsPhotoConfig();
  if (!cfg.enabled || (cfg.groupNames.length === 0 && cfg.groupJids.size === 0)) {
    return;
  }
  if (cfg.whatsappIds.size > 0 && (!wbot?.id || !cfg.whatsappIds.has(wbot.id))) {
    return;
  }
  setTimeout(() => {
    discoverOsPhotosGroups(wbot).catch(() => undefined);
  }, 8000);
}

function recordOsContext(
  whatsappId: number,
  groupJid: string,
  senderKey: string,
  osNumber: string,
  messageId?: string,
  ttlMs?: number
): void {
  const cfg = getOsPhotoConfig();
  const expiresAt = Date.now() + (ttlMs ?? cfg.windowMs);
  const entry: OsMemoryEntry = { osNumber, expiresAt, messageId };
  lastOsBySender.set(`${whatsappId}:${groupJid}:${senderKey}`, entry);
  lastOsByGroup.set(`${whatsappId}:${groupJid}`, entry);
}

function lookupRecentOs(
  whatsappId: number,
  groupJid: string,
  senderKey: string
): string | null {
  const now = Date.now();
  const senderEntry = lastOsBySender.get(
    `${whatsappId}:${groupJid}:${senderKey}`
  );
  if (senderEntry && senderEntry.expiresAt > now) {
    return senderEntry.osNumber;
  }
  const groupEntry = lastOsByGroup.get(`${whatsappId}:${groupJid}`);
  if (groupEntry && groupEntry.expiresAt > now) {
    return groupEntry.osNumber;
  }
  return null;
}

async function resolveQuotedOs(
  msg: proto.IWebMessageInfo,
  contextInfo?: proto.IContextInfo | null
): Promise<string | null> {
  const unpacked = unwrapMessageContent(msg.message);
  const ctx =
    contextInfo ||
    unpacked?.imageMessage?.contextInfo ||
    unpacked?.documentMessage?.contextInfo ||
    unpacked?.documentWithCaptionMessage?.message?.documentMessage?.contextInfo ||
    unpacked?.extendedTextMessage?.contextInfo;

  if (!ctx) return null;

  if (ctx.quotedMessage) {
    const quotedText = extractTextFromProtoMessage(ctx.quotedMessage);
    const os = extractOsNumber(quotedText);
    if (os) return os;
  }

  if (ctx.stanzaId) {
    const cachedText = recentMessageTexts.get(ctx.stanzaId);
    const cachedOs = extractOsNumber(cachedText);
    if (cachedOs) return cachedOs;

    try {
      const dbMsg = await Message.findByPk(ctx.stanzaId);
      if (dbMsg?.body) {
        const dbOs = extractOsNumber(dbMsg.body);
        if (dbOs) return dbOs;
      }
    } catch {
      // ignore lookup error
    }
  }

  return null;
}

async function streamToBuffer(stream: Transform): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of stream) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    chunks.push(buf as unknown as Uint8Array);
  }
  return Buffer.concat(chunks);
}

async function downloadPhotoBuffer(
  item: QueuedPhotoItem
): Promise<Buffer> {
  if (item.buffer) return item.buffer;
  const mediaInfo = extractImageMediaNode(item.rawMessage?.message);
  if (!mediaInfo) {
    throw new Error("Unsupported media node");
  }
  let stream: Transform | null = null;
  let attempt = 0;
  while (attempt < 5 && !stream) {
    try {
      const tmpNode = { ...mediaInfo.node };
      if (tmpNode.directPath) {
        tmpNode.url = "";
      }
      stream = await downloadContentFromMessage(tmpNode, mediaInfo.mediaType);
    } catch (err) {
      attempt += 1;
      if (attempt >= 5) throw err;
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
  if (!stream) {
    throw new Error("Failed to open WhatsApp media stream");
  }
  return streamToBuffer(stream);
}

async function sendReceiverRequest(payload: unknown): Promise<any> {
  const cfg = getOsPhotoConfig();
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };
  if (cfg.apiKey) {
    headers["X-Api-Key"] = cfg.apiKey;
  }

  let lastErr: any;
  const delays = [0, 1500, 4000];
  for (let i = 0; i < delays.length; i += 1) {
    if (delays[i] > 0) {
      await new Promise(resolve => setTimeout(resolve, delays[i]));
    }
    try {
      const resp = await axios.post(`${cfg.receiverUrl}/import`, payload, {
        headers,
        timeout: 30000,
        maxBodyLength: 60 * 1024 * 1024,
        maxContentLength: 60 * 1024 * 1024
      });
      return resp.data;
    } catch (err: any) {
      lastErr = err;
      const status = err?.response?.status;
      if (status && status >= 400 && status < 500) {
        throw err;
      }
    }
  }
  throw lastErr;
}

async function resolveGroupTicketForReaction(
  wbot: Session,
  groupJid: string,
  items: QueuedPhotoItem[],
  explicitTicket?: Ticket
): Promise<Ticket | null> {
  if (explicitTicket?.id) return explicitTicket;
  const itemTicket = items.find(i => i.ticket?.id)?.ticket;
  if (itemTicket?.id) return itemTicket;

  const lookupOnce = async (): Promise<Ticket | null> => {
    const itemIds = items.map(i => i.messageId).filter(Boolean);
    if (itemIds.length > 0) {
      const msgWithTicket = await Message.findOne({
        where: { id: { [Op.in]: itemIds } },
        include: [{ model: Ticket, as: "ticket" }],
        order: [["createdAt", "DESC"]]
      });
      if (msgWithTicket?.ticket) {
        return msgWithTicket.ticket;
      }
    }

    const whatsappId = wbot?.id;
    const whatsapp = whatsappId ? await Whatsapp.findByPk(whatsappId) : null;
    const cleanNumber = groupJid.split("@")[0];
    const contactWhere: any = {
      isGroup: true,
      number: { [Op.in]: [groupJid, cleanNumber] }
    };
    if (whatsapp?.companyId) {
      contactWhere.companyId = whatsapp.companyId;
    }

    const groupContact = await Contact.findOne({ where: contactWhere });
    if (!groupContact) return null;

    const ticketWhere: any = {
      contactId: groupContact.id,
      companyId: groupContact.companyId
    };
    if (whatsappId) {
      ticketWhere.whatsappId = whatsappId;
    }

    return Ticket.findOne({
      where: ticketWhere,
      order: [["id", "DESC"]]
    });
  };

  const found = await lookupOnce();
  if (found) return found;

  if (getOsPhotoConfig().allowTicket) {
    await new Promise(resolve => setTimeout(resolve, 600));
    return lookupOnce();
  }

  return null;
}

async function persistAutoReaction(
  ticket: Ticket,
  groupJid: string,
  item: QueuedPhotoItem,
  emoji: string,
  sentReaction: proto.IWebMessageInfo | undefined
): Promise<void> {
  try {
    const reactionMsgId =
      sentReaction?.key?.id ||
      `osreact-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    markSeenId(botSentMessageIds, reactionMsgId);

    const serializedMsg: Record<string, any> = sentReaction
      ? { ...sentReaction }
      : {
          key: { id: reactionMsgId, remoteJid: groupJid, fromMe: true },
          messageTimestamp: Math.floor(Date.now() / 1000)
        };

    if (!serializedMsg.message?.reactionMessage) {
      serializedMsg.message = {
        ...(serializedMsg.message || {}),
        reactionMessage: {
          key: item.key,
          text: emoji,
          senderTimestampMs: Date.now()
        }
      };
    }

    await CreateMessageService({
      messageData: {
        id: reactionMsgId,
        ticketId: ticket.id,
        body: emoji || "reaction",
        fromMe: true,
        read: true,
        mediaType: "reactionMessage",
        quotedMsgId: item.messageId,
        ack: sentReaction?.status || 1,
        remoteJid: groupJid,
        dataJson: JSON.stringify(serializedMsg),
        createdAt: new Date()
      },
      companyId: ticket.companyId
    });
  } catch (err) {
    logger.warn(
      { err, groupJid, messageId: item.messageId },
      "[OsPhotoImport] Failed to persist group reaction in ticket"
    );
  }
}

export async function reactAndNotify(
  wbot: Session,
  groupJid: string,
  items: QueuedPhotoItem[],
  emoji: string,
  replyText?: string,
  ticket?: Ticket
): Promise<void> {
  const targetTicket = await resolveGroupTicketForReaction(
    wbot,
    groupJid,
    items,
    ticket
  ).catch(() => null);

  for (const item of items) {
    try {
      const sentReaction = await wbot.sendMessage(groupJid, {
        react: {
          text: emoji,
          key: item.key
        }
      });
      if (sentReaction?.key?.id) {
        markSeenId(botSentMessageIds, sentReaction.key.id);
      }
      if (targetTicket) {
        await persistAutoReaction(targetTicket, groupJid, item, emoji, sentReaction);
      }
    } catch (err) {
      logger.warn(
        { err, groupJid, messageId: item.messageId },
        "[OsPhotoImport] Failed to send reaction"
      );
    }
  }

  if (replyText) {
    try {
      const first = items[0];
      const options: any = first?.rawMessage
        ? { quoted: first.rawMessage }
        : first?.key
          ? { quoted: { key: first.key, message: { conversation: first.caption || "" } } }
          : {};

      const sent = await wbot.sendMessage(
        groupJid,
        { text: `\u200e${replyText}` },
        options
      );
      if (sent?.key?.id) {
        markSeenId(botSentMessageIds, sent.key.id);
      }
      if (sent && typeof wbot.cacheMessage === "function") {
        wbot.cacheMessage(sent);
      }

      if (sent && ticket) {
        try {
          const { verifyMessage } = require("./WbotServices/wbotMessageListener");
          const contact =
            ticket.contact || (await Contact.findByPk(ticket.contactId));
          if (contact && typeof verifyMessage === "function") {
            await verifyMessage(sent, ticket, contact);
          }
        } catch {
          // ignore ticket persistence error for feedback message
        }
      }
    } catch (err) {
      logger.warn(
        { err, groupJid },
        "[OsPhotoImport] Failed to send confirmation reply"
      );
    }
  }
}

function formatFilesSummary(filenames: string[]): string {
  if (filenames.length === 0) return "";
  if (filenames.length === 1) return filenames[0];
  const stripExt = (n: string) => n.replace(/\.[^.]+$/, "");
  return `${stripExt(filenames[0])}..${stripExt(filenames[filenames.length - 1])}`;
}

async function flushBucket(bucketKey: string): Promise<void> {
  const bucket = pendingBuckets.get(bucketKey);
  if (!bucket) return;
  pendingBuckets.delete(bucketKey);

  if (bucket.timer) clearTimeout(bucket.timer);
  if (bucket.maxTimer) clearTimeout(bucket.maxTimer);

  const items = bucket.items;
  if (items.length === 0) return;

  const hasNonOsCaption =
    !bucket.explicitOs &&
    items.some(item => Boolean(item.caption && item.caption.trim()));

  const resolvedOs =
    bucket.explicitOs ||
    bucket.quotedOs ||
    (hasNonOsCaption
      ? null
      : lookupRecentOs(bucket.whatsappId, bucket.groupJid, bucket.senderKey));

  if (!resolvedOs) {
    logger.debug(
      {
        groupJid: bucket.groupJid,
        senderKey: bucket.senderKey,
        hasNonOsCaption,
        count: items.length
      },
      "[OsPhotoImport] Ignoring group photo(s) without OS reference"
    );
    return;
  }

  try {
    const uploadItems = [];
    for (const item of items) {
      const buf = await downloadPhotoBuffer(item);
      uploadItems.push({
        messageId: item.messageId,
        filename: item.filename,
        mimetype: item.mimetype,
        dataBase64: buf.toString("base64")
      });
    }

    const result = await sendReceiverRequest({
      osNumber: resolvedOs,
      sender: bucket.senderKey,
      senderName: bucket.senderName,
      groupJid: bucket.groupJid,
      items: uploadItems
    });

    const createdFiles: string[] = Array.isArray(result?.files)
      ? result.files.map((f: any) => String(f.filename))
      : [];
    const dupCount = Number(result?.duplicateCount || 0);

    let replyMsg: string;
    if (createdFiles.length > 0) {
      const count = createdFiles.length;
      const label = count === 1 ? "foto importada" : "fotos importadas";
      replyMsg = `✅ ${count} ${label} para a OS ${resolvedOs} (${formatFilesSummary(createdFiles)})`;
    } else if (dupCount > 0) {
      replyMsg = `✅ Foto(s) já importada(s) anteriormente para a OS ${resolvedOs}`;
    } else {
      replyMsg = `✅ Importação concluída para a OS ${resolvedOs}`;
    }

    await reactAndNotify(
      bucket.wbot,
      bucket.groupJid,
      items,
      "✅",
      getOsPhotoConfig().sendTextConfirmation ? replyMsg : undefined,
      bucket.ticket
    );
  } catch (err: any) {
    const detail =
      err?.response?.data?.error || err?.message || "Erro desconhecido";
    logger.error(
      { err, osNumber: resolvedOs, groupJid: bucket.groupJid },
      "[OsPhotoImport] Failed importing photos to SHOficina"
    );
    await reactAndNotify(
      bucket.wbot,
      bucket.groupJid,
      items,
      "❌",
      `❌ Falha ao importar fotos para a OS ${resolvedOs}: ${detail}`,
      bucket.ticket
    );
  }
}

function enqueuePhotoItem(
  bucketKey: string,
  wbot: Session,
  groupJid: string,
  senderKey: string,
  senderName: string,
  item: QueuedPhotoItem,
  options: { isAlbum: boolean; expectedCount?: number; explicitOs: string | null }
): void {
  const cfg = getOsPhotoConfig();
  const whatsappId = wbot.id || 0;
  let bucket = pendingBuckets.get(bucketKey);

  if (!bucket) {
    bucket = {
      bucketKey,
      wbot,
      whatsappId,
      groupJid,
      senderKey,
      senderName,
      isAlbum: options.isAlbum,
      expectedCount: options.expectedCount || 0,
      explicitOs: options.explicitOs,
      quotedOs: item.quotedOs,
      items: [],
      timer: null,
      maxTimer: null,
      ticket: item.ticket
    };
    pendingBuckets.set(bucketKey, bucket);

    const maxDelay = options.isAlbum ? Math.max(cfg.albumWaitMs * 2, 12000) : 8000;
    bucket.maxTimer = setTimeout(() => {
      flushBucket(bucketKey).catch(() => undefined);
    }, maxDelay);
  }

  if (options.expectedCount && options.expectedCount > bucket.expectedCount) {
    bucket.expectedCount = options.expectedCount;
  }
  if (options.explicitOs && !bucket.explicitOs) {
    bucket.explicitOs = options.explicitOs;
  }
  if (item.quotedOs && !bucket.quotedOs) {
    bucket.quotedOs = item.quotedOs;
  }
  if (item.ticket && !bucket.ticket) {
    bucket.ticket = item.ticket;
  }

  if (!bucket.items.some(existing => existing.messageId === item.messageId)) {
    bucket.items.push(item);
  }

  if (bucket.timer) clearTimeout(bucket.timer);

  if (
    bucket.isAlbum &&
    bucket.expectedCount > 0 &&
    bucket.items.length >= bucket.expectedCount
  ) {
    flushBucket(bucketKey).catch(() => undefined);
    return;
  }

  const waitMs = bucket.isAlbum ? cfg.albumWaitMs : cfg.batchWaitMs;
  bucket.timer = setTimeout(() => {
    flushBucket(bucketKey).catch(() => undefined);
  }, waitMs);
}

export async function processGroupMessageForOsPhotos(
  msg: proto.IWebMessageInfo,
  wbot: Session
): Promise<void> {
  const groupJid = msg.key?.remoteJid;
  const whatsappId = wbot?.id || 0;
  if (!isAllowedOsPhotosGroup(groupJid, whatsappId)) return;

  const messageId = msg.key?.id || "";
  if (messageId && (botSentMessageIds.has(messageId) || seenMessageIds.has(messageId))) {
    return;
  }
  if (messageId) markSeenId(seenMessageIds, messageId);

  const unpacked = unwrapMessageContent(msg.message);
  if (!unpacked) return;

  const senderKey = getSenderKey(msg);
  const senderName =
    msg.pushName || (msg.key?.fromMe ? "Ticketz/Celular" : senderKey);

  // Register album envelope metadata if present
  if (unpacked.albumMessage && messageId) {
    const expectedImages = Number(unpacked.albumMessage.expectedImageCount || 0);
    if (expectedImages > 0) {
      const albumKey = `album:${whatsappId}:${groupJid}:${messageId}`;
      const existing = pendingBuckets.get(albumKey);
      if (existing) {
        existing.expectedCount = expectedImages;
        if (existing.items.length >= expectedImages) {
          flushBucket(albumKey).catch(() => undefined);
        }
      } else {
        const cfg = getOsPhotoConfig();
        const quotedOs = await resolveQuotedOs(msg, unpacked.albumMessage as any);
        const bucket: PhotoBatchBucket = {
          bucketKey: albumKey,
          wbot,
          whatsappId,
          groupJid,
          senderKey,
          senderName,
          isAlbum: true,
          expectedCount: expectedImages,
          explicitOs: null,
          quotedOs,
          items: [],
          timer: setTimeout(() => flushBucket(albumKey).catch(() => undefined), cfg.albumWaitMs),
          maxTimer: setTimeout(() => flushBucket(albumKey).catch(() => undefined), Math.max(cfg.albumWaitMs * 2, 12000))
        };
        pendingBuckets.set(albumKey, bucket);
      }
    }
    return;
  }

  // Record text / OS announcements for Case B and Case C
  const rawText = extractTextFromProtoMessage(msg.message);
  if (rawText && messageId) {
    trackBounded(recentMessageTexts, messageId, rawText, MAX_RECENT_MESSAGES);
  }

  const imageNode = extractImageMediaNode(msg.message);
  const explicitOs = extractOsNumber(rawText);

  if (!imageNode) {
    if (explicitOs) {
      recordOsContext(whatsappId, groupJid, senderKey, explicitOs, messageId);
    }
    return;
  }

  const quotedOs = await resolveQuotedOs(msg, imageNode.contextInfo);

  const albumId = extractAlbumAssociationId(msg);
  const bucketKey = albumId
    ? `album:${whatsappId}:${groupJid}:${albumId}`
    : `batch:${whatsappId}:${groupJid}:${senderKey}`;

  enqueuePhotoItem(
    bucketKey,
    wbot,
    groupJid,
    senderKey,
    senderName,
    {
      messageId: messageId || `wa-${Date.now()}-${Math.random()}`,
      key: msg.key,
      rawMessage: msg,
      mimetype: imageNode.mimetype,
      filename: imageNode.filename,
      caption: imageNode.caption,
      quotedOs,
      senderKey,
      senderName
    },
    {
      isAlbum: Boolean(albumId),
      explicitOs
    }
  );
}

export function recordOutgoingGroupText(
  whatsappId: number,
  groupJid: string,
  body?: string | null,
  messageId?: string
): void {
  if (!isAllowedOsPhotosGroup(groupJid, whatsappId)) return;
  if (messageId) {
    markSeenId(seenMessageIds, messageId);
    if (body) trackBounded(recentMessageTexts, messageId, body, MAX_RECENT_MESSAGES);
  }
  const osNumber = extractOsNumber(body);
  if (osNumber) {
    recordOsContext(whatsappId, groupJid, "me", osNumber, messageId);
  }
}

export function preRegisterOutgoingMediaCaption(
  whatsappId: number,
  groupJid: string,
  caption?: string | null
): void {
  if (!isAllowedOsPhotosGroup(groupJid, whatsappId)) return;
  const osNumber = extractOsNumber(caption);
  if (osNumber) {
    recordOsContext(whatsappId, groupJid, "me", osNumber, undefined, 15000);
  }
}

export async function processOutgoingGroupMedia(params: {
  wbot: Session;
  ticket: Ticket;
  groupJid: string;
  sentMessage: proto.IWebMessageInfo;
  filePath: string;
  mimetype: string;
  filename: string;
  caption?: string;
}): Promise<void> {
  const { wbot, ticket, groupJid, sentMessage, filePath, mimetype, filename, caption } =
    params;
  const whatsappId = wbot?.id || ticket.whatsappId;
  if (!isAllowedOsPhotosGroup(groupJid, whatsappId)) return;
  if (!mimetype || !mimetype.toLowerCase().startsWith("image/")) return;

  const messageId = sentMessage?.key?.id || "";
  if (messageId) {
    if (seenMessageIds.has(messageId)) return;
    markSeenId(seenMessageIds, messageId);
  }

  let buffer: Buffer;
  try {
    buffer = await fs.promises.readFile(filePath);
  } catch (err) {
    logger.warn({ err, filePath }, "[OsPhotoImport] Could not read outgoing media file");
    return;
  }

  const explicitOs = extractOsNumber(caption);

  const bucketKey = `batch:${whatsappId}:${groupJid}:me`;
  enqueuePhotoItem(
    bucketKey,
    wbot,
    groupJid,
    "me",
    "Ticketz",
    {
      messageId: messageId || `tz-${Date.now()}-${Math.random()}`,
      key: sentMessage.key,
      rawMessage: sentMessage,
      buffer,
      mimetype,
      filename,
      caption: caption || "",
      quotedOs: null,
      senderKey: "me",
      senderName: "Ticketz",
      ticket
    },
    {
      isAlbum: false,
      explicitOs
    }
  );
}

export async function getOsPhotoServiceStatus(): Promise<Record<string, unknown>> {
  const cfg = getOsPhotoConfig();
  let receiverHealth: unknown = null;
  try {
    const resp = await axios.get(`${cfg.receiverUrl}/health`, { timeout: 3000 });
    receiverHealth = resp.data;
  } catch (err: any) {
    receiverHealth = { ok: false, error: err?.message || "Unreachable" };
  }

  const discovered: Record<string, DiscoveredGroup[]> = {};
  for (const [wid, map] of discoveredByWbot.entries()) {
    discovered[String(wid)] = [...map.values()];
  }

  return {
    enabled: cfg.enabled,
    allowTicket: cfg.allowTicket,
    groupJids: [...cfg.groupJids],
    groupNames: cfg.groupNames,
    whatsappIds: [...cfg.whatsappIds],
    receiverUrl: cfg.receiverUrl,
    windowMinutes: cfg.windowMs / 60000,
    receiverHealth,
    matchedJids: Object.fromEntries(
      [...matchedJidsByWbot.entries()].map(([k, v]) => [String(k), [...v]])
    ),
    discoveredCountByWbot: Object.fromEntries(
      Object.entries(discovered).map(([k, v]) => [k, v.length])
    )
  };
}
