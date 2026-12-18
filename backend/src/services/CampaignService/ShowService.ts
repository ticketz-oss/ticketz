import { Op } from "sequelize";
import Campaign from "../../models/Campaign";
import AppError from "../../errors/AppError";
import CampaignShipping from "../../models/CampaignShipping";
import ContactList from "../../models/ContactList";
import ContactListItem from "../../models/ContactListItem";
import Whatsapp from "../../models/Whatsapp";

const ShowService = async (
  id: string | number
): Promise<{
  campaign: Campaign;
  valids: number;
  delivered: number;
  read: number;
  sent: number;
  failed: number;
  pending: number;
  confirmationRequested: number;
  confirmed: number;
}> => {
  const campaign = await Campaign.findByPk(id, {
    include: [
      { model: ContactList },
      { model: Whatsapp, attributes: ["id", "name"] }
    ]
  });

  if (!campaign) {
    throw new AppError("ERR_NO_TICKETNOTE_FOUND", 404);
  }

  const valids = await ContactListItem.count({
    where: {
      contactListId: campaign.contactListId,
      isWhatsappValid: true
    }
  });

  const delivered = await CampaignShipping.count({
    where: {
      campaignId: campaign.id,
      ack: { [Op.gte]: 3 }
    }
  });

  const read = await CampaignShipping.count({
    where: {
      campaignId: campaign.id,
      ack: { [Op.gte]: 4 }
    }
  });

  const sent = await CampaignShipping.count({
    where: {
      campaignId: campaign.id,
      ack: { [Op.gte]: 1, [Op.ne]: -1 }
    }
  });

  const failed = await CampaignShipping.count({
    where: {
      campaignId: campaign.id,
      ack: -1
    }
  });

  const pending = await CampaignShipping.count({
    where: {
      campaignId: campaign.id,
      [Op.or]: [{ ack: 0 }, { ack: null }]
    }
  });

  const confirmationRequested = await CampaignShipping.count({
    where: {
      campaignId: campaign.id,
      confirmationRequestedAt: {
        [Op.ne]: null
      }
    }
  });

  const confirmed = await CampaignShipping.count({
    where: {
      campaignId: campaign.id,
      confirmedAt: {
        [Op.ne]: null
      }
    }
  });

  return {
    campaign,
    valids,
    delivered,
    read,
    sent,
    failed,
    pending,
    confirmationRequested,
    confirmed
  };
};

export default ShowService;
