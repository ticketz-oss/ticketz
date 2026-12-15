import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp";
import {
  getPhoneLookupCandidates,
  isBrazilianLocalNumber
} from "../../helpers/NormalizePhone";
import { getWbot } from "../../libs/wbot";
import Contact from "../../models/Contact";
import ContactCustomField from "../../models/ContactCustomField";
import Whatsapp from "../../models/Whatsapp";
import { CheckNumberAndCreateContact } from "../WbotServices/CheckNumber";
import CreateContactService from "./CreateContactService";

interface ExtraInfo extends ContactCustomField {
  name: string;
  value: string;
}

interface Request {
  name: string;
  number: string;
  companyId: number;
  whatsappId?: number;
  email?: string;
  profilePicUrl?: string;
  extraInfo?: ExtraInfo[];
}

const getConnectedWhatsapp = async (
  companyId: number,
  whatsappId?: number
): Promise<Whatsapp | null> => {
  if (whatsappId) {
    const requested = await Whatsapp.findOne({
      where: { id: whatsappId, companyId }
    });
    if (requested?.status === "CONNECTED") {
      try {
        if (getWbot(requested.id)) return requested;
      } catch {
        // fallback to default connected whatsapp
      }
    }
  }

  try {
    const defaultWhatsapp = await GetDefaultWhatsApp(companyId);
    if (defaultWhatsapp && getWbot(defaultWhatsapp.id)) {
      return defaultWhatsapp;
    }
  } catch {
    return null;
  }

  return null;
};

const FindOrCreateContactService = async ({
  name,
  number,
  companyId,
  whatsappId
}: Request): Promise<Contact> => {
  const candidates = getPhoneLookupCandidates(number);
  const existing = candidates.length
    ? await Contact.findOne({
        where: {
          companyId,
          number:
            candidates.length > 1 ? { [Op.in]: candidates } : candidates[0]
        },
        include: ["tags", "extraInfo", "whatsappLidMap"],
        order: [["id", "ASC"]]
      })
    : null;

  const isLegacyUnnormalized =
    !!existing &&
    !existing.isGroup &&
    isBrazilianLocalNumber(existing.number);

  if (existing && !isLegacyUnnormalized) {
    return existing;
  }

  const trimmed = (number || "").trim();
  const isDirectPhone = trimmed && !trimmed.includes("@");

  if (isDirectPhone) {
    const connectedWhatsapp = await getConnectedWhatsapp(companyId, whatsappId);
    if (connectedWhatsapp) {
      try {
        return await CheckNumberAndCreateContact(
          number,
          existing?.name || name,
          companyId,
          connectedWhatsapp
        );
      } catch (err) {
        if (err instanceof AppError && err.message === "ERR_CHECK_NUMBER") {
          if (existing) {
            return existing;
          }
          throw err;
        }
        throw err;
      }
    }
  }

  if (existing) {
    return existing;
  }

  return CreateContactService({
    name,
    number,
    companyId,
    returnFound: true
  });
};

export default FindOrCreateContactService;
