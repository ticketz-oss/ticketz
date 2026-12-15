import { WAMessage } from "libzapitu-rf";
import { Session } from "../../libs/wbot";
import Ticket from "../../models/Ticket";
import WhatsappLidMap from "../../models/WhatsappLidMap";
import { logger } from "../../utils/logger";
import { getJidOf } from "./getJidOf";

const isRetryableJidError = (err: unknown): boolean => {
  const errObj = err as { data?: number; message?: string };
  if (errObj?.data === 400) return true;
  const message = typeof errObj?.message === "string" ? errObj.message : "";
  return /bad-request/i.test(message);
};

/**
 * Resolves a contact's @lid JID from cached relations, DB map, or WhatsApp USync.
 */
export const resolveContactLid = async (
  ticket: Ticket,
  wbot: Session,
  fallbackJid: string
): Promise<string | null> => {
  const cachedLid = (
    ticket.contact as { whatsappLidMap?: { lid?: string } } | undefined
  )?.whatsappLidMap?.lid;

  if (cachedLid?.endsWith("@lid")) {
    return cachedLid;
  }

  if (ticket.contactId && ticket.companyId) {
    const lidMap = await WhatsappLidMap.findOne({
      where: {
        contactId: ticket.contactId,
        companyId: ticket.companyId
      }
    });
    if (lidMap?.lid?.endsWith("@lid")) {
      return lidMap.lid;
    }
  }

  try {
    const results = await wbot.onWhatsApp(fallbackJid);
    const resolvedLid =
      typeof results?.[0]?.lid === "string" && results[0].lid.endsWith("@lid")
        ? results[0].lid
        : null;

    if (resolvedLid && ticket.contactId && ticket.companyId) {
      const existingByLid = await WhatsappLidMap.findOne({
        where: { companyId: ticket.companyId, lid: resolvedLid }
      });
      if (!existingByLid) {
        await WhatsappLidMap.create({
          companyId: ticket.companyId,
          lid: resolvedLid,
          contactId: ticket.contactId
        }).catch(() => undefined);
      }
    }

    return resolvedLid;
  } catch (err) {
    logger.warn(
      { err, fallbackJid },
      "resolveContactLid onWhatsApp lookup failed"
    );
    return null;
  }
};

/**
 * Executes a WhatsApp send callback with ticket's primary JID and retries once
 * with @lid when WhatsApp rejects the PN key-bundle query (400 bad-request).
 */
export const sendWithLidFallback = async (
  ticket: Ticket,
  wbot: Session,
  sendFn: (jid: string) => Promise<WAMessage>
): Promise<{ sentMessage: WAMessage; targetJid: string }> => {
  const primaryJid = getJidOf(ticket);

  try {
    const sentMessage = await sendFn(primaryJid);
    return { sentMessage, targetJid: primaryJid };
  } catch (err) {
    if (
      ticket.isGroup ||
      primaryJid.endsWith("@lid") ||
      primaryJid.endsWith("@g.us") ||
      !isRetryableJidError(err)
    ) {
      throw err;
    }

    const lidJid = await resolveContactLid(ticket, wbot, primaryJid);
    if (!lidJid || lidJid === primaryJid) {
      throw err;
    }

    logger.warn(
      { ticketId: ticket.id, primaryJid, lidJid },
      "Retrying WhatsApp send via @lid after bad-request"
    );

    const sentMessage = await sendFn(lidJid);
    return { sentMessage, targetJid: lidJid };
  }
};
