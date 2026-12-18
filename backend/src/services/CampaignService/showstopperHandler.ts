import moment from "moment";
import { Boom } from "@hapi/boom";
import Campaign from "../../models/Campaign";
import CampaignShipping from "../../models/CampaignShipping";
import { MessageErrorPayload } from "../../models/Message";
import { campaignQueue } from "../../queues/campaign";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";

const SHOWSTOPPER_STATUS_CODES = new Set([
  401, // loggedOut
  403, // forbidden
  411, // multideviceMismatch
  428, // connectionClosed
  500 // badSession
]);

const SHOWSTOPPER_MESSAGE_PATTERNS = [
  "not authenticated",
  "connection closed",
  "connection terminated",
  "connection failure",
  "stream errored",
  "qr refs attempts ended",
  "intentional logout",
  "multi-device beta not joined"
];

export function isShowstopperError(
  error: MessageErrorPayload,
  driverCheck?: (error: MessageErrorPayload) => boolean
): boolean {
  if (driverCheck?.(error)) return true;

  const raw = error.rawPayload;

  if (raw instanceof Boom) {
    const statusCode = raw.output?.statusCode;
    if (statusCode && SHOWSTOPPER_STATUS_CODES.has(statusCode)) {
      return true;
    }
  }

  const message = (error.message || "").toLowerCase();
  return SHOWSTOPPER_MESSAGE_PATTERNS.some(pattern =>
    message.includes(pattern)
  );
}

export async function handleShowstopper(
  campaign: Campaign,
  campaignShipping: CampaignShipping,
  error: MessageErrorPayload
): Promise<void> {
  logger.error(
    { campaignId: campaign.id, error },
    "Campaign showstopper error — stopping campaign"
  );

  await campaignShipping.update({
    ack: -1,
    error: {
      ...error,
      message: `Campaign stopped: ${error.message}`
    }
  });

  await campaign.update({
    status: "CANCELADA",
    completedAt: moment()
  });

  const pendingJobs = await campaignQueue.getJobs(["waiting", "delayed"]);
  await Promise.all(
    pendingJobs
      .filter(job => job.data.campaignId === campaign.id)
      .map(job => job.remove())
  );

  const io = getIO();
  io.emit(`company-${campaign.companyId}-campaign`, {
    action: "update",
    record: campaign,
    error: {
      type: "showstopper",
      message: error.message
    }
  });
}
