import Contact from "../../models/Contact";
import Whatsapp from "../../models/Whatsapp";
import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp";
import { getWbot, Session } from "../../libs/wbot";
import { getIO } from "../../libs/socket";
import ShowContactService from "./ShowContactService";
import GetProfilePicUrl from "../WbotServices/GetProfilePicUrl";
import { getJidOf } from "../WbotServices/getJidOf";

interface FetchContactProfilePicRequest {
  contactId: number | string;
  companyId: number;
  whatsappId?: number;
  refresh?: boolean;
}

export interface FetchContactProfilePicResult {
  id: number;
  profilePicUrl: string;
  profileHiresPictureUrl: string;
}

/**
 * Checks whether a WhatsApp CDN URL's hex `oe` expiry timestamp is in the past.
 */
export function isWhatsAppCdnUrlExpired(url?: string | null): boolean {
  if (!url) return false;
  const match = /[?&]oe=([0-9a-fA-F]+)/.exec(url);
  if (!match) return false;
  const expiresSec = parseInt(match[1], 16);
  if (!Number.isFinite(expiresSec) || expiresSec <= 0) return false;
  return expiresSec <= Math.floor(Date.now() / 1000);
}

function buildJidCandidates(contact: Contact): string[] {
  const candidates: string[] = [];
  const pushUnique = (jid?: string | null) => {
    const clean = jid?.trim();
    if (clean && !candidates.includes(clean)) {
      candidates.push(clean);
    }
  };

  if (contact.isGroup) {
    const raw = contact.number || "";
    pushUnique(raw.includes("@") ? raw : `${raw}@g.us`);
  } else {
    try {
      pushUnique(getJidOf(contact));
    } catch {
      if (contact.number) {
        try {
          pushUnique(getJidOf(contact.number));
        } catch {
          if (contact.number.includes("@")) {
            pushUnique(contact.number);
          }
        }
      }
    }
    if (/^\d+$/.test(contact.number || "")) {
      pushUnique(`${contact.number}@s.whatsapp.net`);
    }
    if (contact.whatsappLidMap?.lid) {
      pushUnique(contact.whatsappLidMap.lid);
    }
  }

  return candidates;
}

async function resolveConnectedWbot(
  companyId: number,
  preferredWhatsappId?: number
): Promise<Session | null> {
  if (preferredWhatsappId) {
    const preferred = await Whatsapp.findOne({
      where: {
        id: preferredWhatsappId,
        companyId,
        channel: "whatsapp",
        status: "CONNECTED"
      }
    });
    if (preferred) {
      try {
        return getWbot(preferred.id);
      } catch {
        // fall through to default/any connected socket
      }
    }
  }

  try {
    const defaultWhatsapp = await GetDefaultWhatsApp(companyId);
    return getWbot(defaultWhatsapp.id);
  } catch {
    // fall through
  }

  const anyConnected = await Whatsapp.findOne({
    where: {
      companyId,
      channel: "whatsapp",
      status: "CONNECTED"
    },
    order: [["id", "ASC"]]
  });
  if (!anyConnected) {
    return null;
  }
  try {
    return getWbot(anyConnected.id);
  } catch {
    return null;
  }
}

async function fetchFirstAvailablePic(
  jids: string[],
  type: "image" | "preview",
  wbot: Session,
  bypassCache: boolean
): Promise<string | undefined> {
  for (const jid of jids) {
    try {
      const url = await GetProfilePicUrl(jid, type, wbot, {
        bypassCache,
        timeoutMs: 3000
      });
      if (url) {
        return url;
      }
    } catch {
      // privacy settings or unavailable on this JID form; try next candidate
    }
  }
  return undefined;
}

const FetchContactProfilePicService = async ({
  contactId,
  companyId,
  whatsappId,
  refresh = false
}: FetchContactProfilePicRequest): Promise<FetchContactProfilePicResult> => {
  const contact = await ShowContactService(contactId, companyId);

  if (contact.channel && contact.channel !== "whatsapp") {
    return {
      id: contact.id,
      profilePicUrl: contact.profilePicUrl || "",
      profileHiresPictureUrl: contact.profileHiresPictureUrl || ""
    };
  }

  const storedPreview = contact.profilePicUrl || "";
  const storedHires = contact.profileHiresPictureUrl || "";

  const previewExpired = isWhatsAppCdnUrlExpired(storedPreview);
  const hiresExpired = isWhatsAppCdnUrlExpired(storedHires);

  const shouldFetchHires = refresh || !storedHires || hiresExpired;
  const shouldFetchPreview = refresh || !storedPreview || previewExpired;

  if (!shouldFetchHires && !shouldFetchPreview) {
    return {
      id: contact.id,
      profilePicUrl: storedPreview,
      profileHiresPictureUrl: storedHires
    };
  }

  const wbot = await resolveConnectedWbot(companyId, whatsappId);
  if (!wbot) {
    return {
      id: contact.id,
      profilePicUrl: storedPreview,
      profileHiresPictureUrl: storedHires
    };
  }

  const jids = buildJidCandidates(contact);
  if (jids.length === 0) {
    return {
      id: contact.id,
      profilePicUrl: storedPreview,
      profileHiresPictureUrl: storedHires
    };
  }

  const bypassCache = refresh || hiresExpired || previewExpired;

  const [fetchedHires, fetchedPreview] = await Promise.all([
    shouldFetchHires
      ? fetchFirstAvailablePic(jids, "image", wbot, bypassCache)
      : Promise.resolve(undefined),
    shouldFetchPreview
      ? fetchFirstAvailablePic(jids, "preview", wbot, bypassCache)
      : Promise.resolve(undefined)
  ]);

  const nextHires =
    fetchedHires || (refresh || hiresExpired ? "" : storedHires);
  const nextPreview =
    fetchedPreview || (refresh || previewExpired ? "" : storedPreview);

  if (nextHires !== storedHires || nextPreview !== storedPreview) {
    await contact.update({
      profileHiresPictureUrl: nextHires,
      profilePicUrl: nextPreview
    });

    try {
      const io = getIO();
      io.to(`company-${companyId}-mainchannel`).emit(
        `company-${companyId}-contact`,
        {
          action: "update",
          contact
        }
      );
    } catch {
      // safe when socket IO is not initialized in tests
    }
  }

  return {
    id: contact.id,
    profilePicUrl: nextPreview,
    profileHiresPictureUrl: nextHires
  };
};

export default FetchContactProfilePicService;
