import type { Message } from "../types";

export function isAlbumStubMessage(msg: Message): boolean {
  if (msg.mediaType === "album") return true;
  if (msg.body === "unsupported message: albumMessage") return true;
  if (
    !msg.mediaUrl &&
    msg.dataJson &&
    msg.dataJson.includes('"albumMessage"') &&
    !msg.dataJson.includes('"extendedTextMessage"') &&
    !msg.dataJson.includes('"conversation"')
  ) {
    return true;
  }
  return false;
}

export function getAlbumParentId(msg: Message): string | null {
  if (!msg.dataJson) return null;
  try {
    const dj = typeof msg.dataJson === "string" ? JSON.parse(msg.dataJson) : msg.dataJson;
    const mObj = dj?.message || dj;
    const assoc = mObj?.messageContextInfo?.messageAssociation;
    if (assoc?.associationType === "MEDIA_ALBUM" && assoc?.parentMessageKey?.id) {
      return String(assoc.parentMessageKey.id);
    }
  } catch {}
  return null;
}

export function isMosaicCandidate(msg: Message): boolean {
  if (!msg.mediaUrl || msg.isDeleted) return false;
  const mt = (msg.mediaType || "").toLowerCase();
  const isImgOrVid =
    mt === "image" ||
    mt === "video" ||
    Boolean(msg.mediaUrl.match(/\.(png|jpe?g|gif|mp4|mov|webm|mkv)$/i));
  if (!isImgOrVid) return false;
  if (msg.dataJson?.includes('"viewOnce":true') || msg.dataJson?.includes('"viewOnceMessage')) {
    return false;
  }
  return true;
}

export function hasRealMediaCaption(msg: Message): boolean {
  const b = (msg.body || "").trim();
  if (!b) return false;
  if (b === "📷 Imagem" || b === "🎥 Vídeo" || b.startsWith("🖼️ Álbum")) return false;
  if (b.match(/^\*[^*]+:\*$/)) return false;
  return true;
}

export function filterVisibleMessages(messages: Message[]): Message[] {
  return messages.filter(
    (msg) => msg.mediaType !== "reactionMessage" && !isAlbumStubMessage(msg)
  );
}

export function groupMediaMessages(messages: Message[]): Message[][] {
  const groupedMessages: Message[][] = [];
  for (const msg of messages) {
    if (isMosaicCandidate(msg) && groupedMessages.length > 0) {
      const prevGroup = groupedMessages[groupedMessages.length - 1];
      const prevMsg = prevGroup[prevGroup.length - 1];
      if (
        isMosaicCandidate(prevMsg) &&
        prevMsg.fromMe === msg.fromMe &&
        prevMsg.ticketId === msg.ticketId
      ) {
        const curParent = getAlbumParentId(msg);
        const prevParent = getAlbumParentId(prevMsg);
        const sameNativeAlbum = Boolean(curParent && curParent === prevParent);
        const closeBurst =
          !msg.quotedMsg &&
          !prevMsg.quotedMsg &&
          Math.abs(new Date(msg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime()) <=
            10000;

        const multipleCaptions =
          hasRealMediaCaption(msg) && prevGroup.some(hasRealMediaCaption);

        if ((sameNativeAlbum || closeBurst) && !multipleCaptions) {
          prevGroup.push(msg);
          continue;
        }
      }
    }
    groupedMessages.push([msg]);
  }
  return groupedMessages;
}

export function getDateKey(dateStr?: string): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  } catch {
    return "";
  }
}

export function getDateSeparatorLabel(dateStr?: string): string {
  if (!dateStr) return "";
  try {
    const msgDate = new Date(dateStr);
    if (isNaN(msgDate.getTime())) return "";

    const today = new Date();
    const msgDay = new Date(msgDate.getFullYear(), msgDate.getMonth(), msgDate.getDate());
    const curDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const diffDays = Math.round(
      (curDay.getTime() - msgDay.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0) return "Hoje";
    if (diffDays === 1) return "Ontem";

    if (diffDays > 1 && diffDays < 7) {
      const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(msgDate);
      return weekday.charAt(0).toUpperCase() + weekday.slice(1);
    }

    if (msgDate.getFullYear() === today.getFullYear()) {
      return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long" }).format(
        msgDate
      );
    }

    return new Intl.DateTimeFormat("pt-BR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(msgDate);
  } catch {
    return "";
  }
}
