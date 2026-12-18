import moment from "moment";
import CampaignShipping from "../../models/CampaignShipping";
import Campaign from "../../models/Campaign";
import { MessageErrorPayload } from "../../models/Message";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";
import ShowService from "./ShowService";

const STATS_DEBOUNCE_MS = 2000;
const pendingStatsUpdates = new Map<number, NodeJS.Timeout>();

function scheduleStatsEmission(campaignId: number, companyId: number): void {
  const existing = pendingStatsUpdates.get(campaignId);
  if (existing) clearTimeout(existing);

  const timeout = setTimeout(async () => {
    pendingStatsUpdates.delete(campaignId);
    try {
      const data = await ShowService(campaignId);
      const io = getIO();
      io.emit(`company-${companyId}-campaign`, data);
    } catch (err) {
      logger.error({ campaignId, err }, "Failed to emit campaign stats");
    }
  }, STATS_DEBOUNCE_MS);

  pendingStatsUpdates.set(campaignId, timeout);
}

export async function propagateAckToCampaign(
  messageId: string,
  status: number,
  errorPayload?: MessageErrorPayload
): Promise<void> {
  if (!messageId) return;

  const campaignShipping = await CampaignShipping.findOne({
    where: { messageId },
    include: [{ model: Campaign, as: "campaign" }]
  });

  if (!campaignShipping || status <= (campaignShipping.ack || 0)) return;

  const newAck = errorPayload ? -1 : status;
  const updateData: Record<string, unknown> = { ack: newAck };
  if (errorPayload) updateData.error = errorPayload;
  if (newAck >= 3 && !campaignShipping.deliveredAt) {
    updateData.deliveredAt = moment();
  }

  await campaignShipping.update(updateData);

  if (campaignShipping.campaign) {
    scheduleStatsEmission(
      campaignShipping.campaign.id,
      campaignShipping.campaign.companyId
    );
  }

  logger.debug({ messageId, status, newAck }, "Campaign ACK propagated");
}
