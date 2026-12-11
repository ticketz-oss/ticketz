import { proto } from "libzapitu-rf";
import { createHmac, createDecipheriv } from "crypto";
import { logger } from "../../utils/logger";
import { Session } from "../../libs/wbot";

const stripDevice = (jid?: string | null): string =>
  (jid || "").replace(/:\d+(?=@)/, "").trim();

const decodeBase64 = (base64: string): Uint8Array => {
  return Uint8Array.from(Buffer.from(base64, "base64"));
};

const toUint8Array = (value: Uint8Array | string, isBase64 = false): Uint8Array => {
  if (value instanceof Uint8Array) {
    return value;
  }
  if (isBase64) {
    return decodeBase64(value);
  }
  return new TextEncoder().encode(value);
};

const concatUint8 = (parts: Uint8Array[]): Uint8Array => {
  const totalSize = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(totalSize);
  let offset = 0;

  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }

  return output;
};

const pushUnique = (list: string[], jid?: string | null) => {
  const clean = stripDevice(jid);
  if (clean && !list.includes(clean)) {
    list.push(clean);
  }
};

function tryDecryptReactionWithPair(
  encPayload: Uint8Array,
  encIv: Uint8Array,
  messageSecret: Uint8Array,
  origId: string,
  origJid: string,
  modJid: string
): proto.Message.IReactionMessage | null {
  try {
    const info = concatUint8([
      toUint8Array(origId),
      toUint8Array(origJid),
      toUint8Array(modJid),
      toUint8Array("Enc Reaction")
    ]);

    // HKDF-SHA256 (empty salt -> 32 zero bytes)
    const prk = Uint8Array.from(
      createHmac("sha256", new Uint8Array(32)).update(messageSecret).digest()
    );
    const key = Uint8Array.from(
      createHmac("sha256", prk)
        .update(info)
        .update(Uint8Array.from([1]))
        .digest()
    );

    const tag = encPayload.slice(-16);
    const data = encPayload.slice(0, -16);
    const decipher = createDecipheriv("aes-256-gcm", key, encIv);
    decipher.setAuthTag(tag);
    const chunk = Uint8Array.from(decipher.update(data));
    const finalChunk = Uint8Array.from(decipher.final());
    const plaintext = concatUint8([chunk, finalChunk]);

    const decoded = proto.Message.ReactionMessage.decode(plaintext);
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Decrypts a WhatsApp `encReactionMessage` using the target message's stored `messageSecret`.
 * Tries LID and PN JID combinations in case the target message used a different JID space.
 */
export function decryptMessageReaction(
  msg: proto.IWebMessageInfo,
  originalMsg: proto.IWebMessageInfo,
  wbot?: Session
): proto.Message.IReactionMessage | null {
  try {
    const enc = msg.message?.encReactionMessage;
    const secretB64 = originalMsg?.message?.messageContextInfo?.messageSecret;
    if (!enc?.encPayload || !enc?.encIv || !secretB64) {
      return null;
    }

    const origId = originalMsg?.key?.id || enc.targetMessageKey?.id;
    if (!origId) return null;

    const messageSecret = toUint8Array(secretB64 as any, true);
    const encPayload = toUint8Array(enc.encPayload as any, typeof enc.encPayload === "string");
    const encIv = toUint8Array(enc.encIv as any, typeof enc.encIv === "string");

    const origKeyAny = (originalMsg?.key || {}) as any;
    const targetKeyAny = (enc.targetMessageKey || {}) as any;
    const msgKeyAny = (msg?.key || {}) as any;

    const origSenders: string[] = [];
    pushUnique(origSenders, origKeyAny.participant);
    pushUnique(origSenders, origKeyAny.participant_pn);
    pushUnique(origSenders, origKeyAny.sender_pn);
    pushUnique(origSenders, targetKeyAny.participant);
    if (origKeyAny.fromMe || targetKeyAny.fromMe) {
      pushUnique(origSenders, (wbot as any)?.myLid);
      pushUnique(origSenders, (wbot as any)?.myJid);
      pushUnique(origSenders, (wbot as any)?.user?.lid);
      pushUnique(origSenders, (wbot as any)?.user?.id);
    }
    pushUnique(origSenders, origKeyAny.remoteJid);
    pushUnique(origSenders, targetKeyAny.remoteJid);

    const modSenders: string[] = [];
    pushUnique(modSenders, msgKeyAny.participant);
    pushUnique(modSenders, msgKeyAny.participant_pn);
    pushUnique(modSenders, msgKeyAny.sender_pn);
    pushUnique(modSenders, (msg as any)?.participant);
    if (msgKeyAny.fromMe) {
      pushUnique(modSenders, (wbot as any)?.myLid);
      pushUnique(modSenders, (wbot as any)?.myJid);
      pushUnique(modSenders, (wbot as any)?.user?.lid);
      pushUnique(modSenders, (wbot as any)?.user?.id);
    }
    pushUnique(modSenders, msgKeyAny.remoteJid);

    for (const origJid of origSenders) {
      for (const modJid of modSenders) {
        const decoded = tryDecryptReactionWithPair(
          encPayload,
          encIv,
          messageSecret,
          origId,
          origJid,
          modJid
        );
        if (decoded) {
          return {
            key: decoded.key || enc.targetMessageKey,
            text: decoded.text ?? "",
            senderTimestampMs: decoded.senderTimestampMs
          };
        }
      }
    }

    return null;
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    logger.debug(`[encReaction] Failed decrypting reaction: ${errorMessage}`);
    return null;
  }
}
