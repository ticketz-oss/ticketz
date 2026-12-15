/// <reference types="jest" />

import { createHmac, createCipheriv, randomBytes } from "crypto";
import { proto } from "libzapitu-rf";
import { decryptMessageReaction } from "../../services/WbotServices/decryptMessageReaction";

function concatBytes(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(new ArrayBuffer(total));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

function toUtf8Bytes(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(new TextEncoder().encode(value));
}

function encryptTestReaction(params: {
  messageSecret: Uint8Array;
  origId: string;
  origJid: string;
  modJid: string;
  targetKey: proto.IMessageKey;
  emoji: string;
}) {
  const plaintext = Uint8Array.from(
    proto.Message.ReactionMessage.encode({
      key: params.targetKey,
      text: params.emoji,
      senderTimestampMs: 1796997900000
    }).finish()
  );

  const info = concatBytes([
    toUtf8Bytes(params.origId),
    toUtf8Bytes(params.origJid),
    toUtf8Bytes(params.modJid),
    toUtf8Bytes("Enc Reaction")
  ]);

  const secretBytes = Uint8Array.from(params.messageSecret);
  const prk = Uint8Array.from(
    createHmac("sha256", new Uint8Array(32)).update(secretBytes).digest()
  );
  const key = Uint8Array.from(
    createHmac("sha256", prk)
      .update(info)
      .update(Uint8Array.from([1]))
      .digest()
  );

  const iv = Uint8Array.from(randomBytes(12));
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Uint8Array.from(cipher.update(plaintext));
  const finalChunk = Uint8Array.from(cipher.final());
  const tag = Uint8Array.from(cipher.getAuthTag());

  return {
    encIv: iv,
    encPayload: concatBytes([encrypted, finalChunk, tag])
  };
}

describe("decryptMessageReaction", () => {
  it("decrypts an encReactionMessage using original messageSecret and participant JID", () => {
    const secret = Uint8Array.from(randomBytes(32));
    const origId = "A546DA6C688C97761C7E4B7DE4DB689D";
    const targetKey: proto.IMessageKey = {
      remoteJid: "120363311225970517@g.us",
      fromMe: false,
      id: origId,
      participant: "172979891781783@lid"
    };

    const { encIv, encPayload } = encryptTestReaction({
      messageSecret: secret,
      origId,
      origJid: "172979891781783@lid",
      modJid: "11970090655755@lid",
      targetKey,
      emoji: "✅"
    });

    const incomingMsg: proto.IWebMessageInfo = {
      key: {
        remoteJid: "120363311225970517@g.us",
        fromMe: false,
        id: "REACT_ID_1",
        participant: "11970090655755:12@lid"
      },
      message: {
        encReactionMessage: {
          targetMessageKey: targetKey,
          encPayload,
          encIv
        }
      }
    };

    const originalMsg: proto.IWebMessageInfo = {
      key: {
        ...targetKey,
        participant: "172979891781783:3@lid"
      },
      message: {
        messageContextInfo: {
          messageSecret: secret
        }
      }
    };

    const res = decryptMessageReaction(incomingMsg, originalMsg);
    expect(res).not.toBeNull();
    expect(res?.text).toBe("✅");
    expect(res?.key?.id).toBe(origId);
  });

  it("falls back to participant_pn JID when encrypted under PN rather than LID", () => {
    const secret = Uint8Array.from(randomBytes(32));
    const origId = "ORIG_MSG_PN";
    const targetKey: proto.IMessageKey = {
      remoteJid: "120363311225970517@g.us",
      fromMe: false,
      id: origId,
      participant: "172979891781783@lid"
    };

    const { encIv, encPayload } = encryptTestReaction({
      messageSecret: secret,
      origId,
      origJid: "554499482000@s.whatsapp.net",
      modJid: "5544998599803@s.whatsapp.net",
      targetKey,
      emoji: "👍"
    });

    const incomingMsg: any = {
      key: {
        remoteJid: "120363311225970517@g.us",
        fromMe: false,
        id: "REACT_PN",
        participant: "11970090655755@lid",
        participant_pn: "5544998599803@s.whatsapp.net"
      },
      message: {
        encReactionMessage: {
          targetMessageKey: targetKey,
          encPayload,
          encIv
        }
      }
    };

    const originalMsg: any = {
      key: {
        ...targetKey,
        participant_pn: "554499482000@s.whatsapp.net"
      },
      message: {
        messageContextInfo: {
          messageSecret: Buffer.from(secret).toString("base64")
        }
      }
    };

    const res = decryptMessageReaction(incomingMsg, originalMsg);
    expect(res).not.toBeNull();
    expect(res?.text).toBe("👍");
  });

  it("returns null gracefully when messageSecret is absent or auth fails", () => {
    const res = decryptMessageReaction(
      {
        key: { remoteJid: "120363311225970517@g.us", id: "R1" },
        message: {
          encReactionMessage: {
            targetMessageKey: { id: "ORIG_1" },
            encPayload: new Uint8Array(32),
            encIv: new Uint8Array(12)
          }
        }
      },
      {
        key: { id: "ORIG_1" },
        message: {}
      }
    );
    expect(res).toBeNull();
  });
});
