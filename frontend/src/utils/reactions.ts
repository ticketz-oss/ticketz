import type { Message } from "../types";

export interface MessageReactionBadge {
  emoji: string;
  count: number;
  hasMine?: boolean;
}

const stripDevice = (jid?: string | null): string =>
  (jid || "").replace(/:\d+(?=@)/, "").trim();

const normalizeTargetId = (rawTargetId?: string | null): string =>
  (rawTargetId || "").replace(/-\d+$/, "").trim();

interface ReactionEventEntry {
  id: string;
  targetId: string;
  authorKey: string;
  emoji: string;
  timestampMs: number;
}

function parseDataJsonSafe(dataJson?: string | null): any {
  if (!dataJson) return null;
  try {
    return typeof dataJson === "string" ? JSON.parse(dataJson) : dataJson;
  } catch {
    return null;
  }
}

function toReactionEventEntry(
  rep: any,
  fallbackTargetId?: string | null
): ReactionEventEntry | null {
  if (!rep || rep.mediaType !== "reactionMessage") return null;

  const parsedData = parseDataJsonSafe(rep.dataJson);
  const protoReaction = parsedData?.message?.reactionMessage;

  const rawTarget =
    rep.quotedMsgId ||
    rep.quotedMsg?.id ||
    protoReaction?.key?.id ||
    fallbackTargetId;
  const targetId = normalizeTargetId(rawTarget);
  if (!targetId) return null;

  const rawEmoji =
    typeof rep.body === "string" && rep.body !== "reaction"
      ? rep.body
      : typeof protoReaction?.text === "string"
      ? protoReaction.text
      : rep.body || "";

  const emoji = rawEmoji === "reaction" ? "" : rawEmoji.trim();

  const participant =
    stripDevice(rep.participant) ||
    stripDevice(parsedData?.key?.participant) ||
    stripDevice(parsedData?.key?.participant_pn);

  const authorKey = rep.fromMe
    ? "me"
    : participant ||
      (rep.contactId ? `c:${rep.contactId}` : stripDevice(rep.remoteJid) || `m:${rep.id}`);

  const senderTs = Number(protoReaction?.senderTimestampMs || 0);
  const createdTs = rep.createdAt ? new Date(rep.createdAt).getTime() : 0;
  const timestampMs =
    Number.isFinite(senderTs) && senderTs > 0
      ? senderTs
      : Number.isFinite(createdTs)
      ? createdTs
      : 0;

  return {
    id: String(rep.id || `${targetId}:${authorKey}:${timestampMs}`),
    targetId,
    authorKey,
    emoji,
    timestampMs,
  };
}

/**
 * Builds an ordered per-target -> per-author map of active emoji reactions,
 * honoring emoji switches and un-react removals ("reaction" / empty text).
 */
export function buildReactionAuthorsMap(
  messages: Message[],
  optimisticMyReactions: Record<string, string>
): Record<string, Map<string, string>> {
  const seenIds = new Set<string>();
  const events: ReactionEventEntry[] = [];

  for (const msg of messages) {
    const replies = (msg as any).replies;
    if (Array.isArray(replies)) {
      for (const rep of replies) {
        const entry = toReactionEventEntry(rep, msg.id);
        if (entry && !seenIds.has(entry.id)) {
          seenIds.add(entry.id);
          events.push(entry);
        }
      }
    }

    if (msg.mediaType === "reactionMessage") {
      const entry = toReactionEventEntry(msg, msg.quotedMsgId || msg.quotedMsg?.id);
      if (entry && !seenIds.has(entry.id)) {
        seenIds.add(entry.id);
        events.push(entry);
      }
    }
  }

  events.sort((a, b) => a.timestampMs - b.timestampMs);

  const byTarget: Record<string, Map<string, string>> = {};
  const ensureMap = (targetId: string) => {
    if (!byTarget[targetId]) {
      byTarget[targetId] = new Map<string, string>();
    }
    return byTarget[targetId];
  };

  for (const ev of events) {
    const map = ensureMap(ev.targetId);
    if (!ev.emoji) {
      map.delete(ev.authorKey);
    } else {
      map.set(ev.authorKey, ev.emoji);
    }
  }

  for (const [rawId, emoji] of Object.entries(optimisticMyReactions)) {
    const targetId = normalizeTargetId(rawId);
    if (!targetId) continue;
    const map = ensureMap(targetId);
    if (!emoji) {
      map.delete("me");
    } else {
      map.set("me", emoji);
    }
  }

  return byTarget;
}

/**
 * Collects unique reaction badges across all message IDs in a bubble (including album siblings/parent).
 */
export function getBubbleReactions(
  targetIds: string[],
  byTarget: Record<string, Map<string, string>>
): MessageReactionBadge[] {
  const seenAuthorEmoji = new Set<string>();
  const aggregated = new Map<string, { count: number; hasMine: boolean }>();

  for (const rawId of targetIds) {
    const targetId = normalizeTargetId(rawId);
    const authorMap = byTarget[targetId];
    if (!authorMap) continue;

    for (const [authorKey, emoji] of authorMap.entries()) {
      if (!emoji) continue;
      const dedupKey = `${authorKey}\u0000${emoji}`;
      if (seenAuthorEmoji.has(dedupKey)) continue;
      seenAuthorEmoji.add(dedupKey);

      const cur = aggregated.get(emoji) || { count: 0, hasMine: false };
      cur.count += 1;
      if (authorKey === "me") cur.hasMine = true;
      aggregated.set(emoji, cur);
    }
  }

  return Array.from(aggregated.entries()).map(([emoji, info]) => ({
    emoji,
    count: info.count,
    hasMine: info.hasMine,
  }));
}
