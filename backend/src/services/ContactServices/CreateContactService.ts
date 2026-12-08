import { Op, Transaction, WhereOptions } from "sequelize";
import AppError from "../../errors/AppError";
import {
  getPhoneLookupCandidates,
  normalizeContactStoragePhone
} from "../../helpers/NormalizePhone";
import Contact from "../../models/Contact";
import ContactCustomField from "../../models/ContactCustomField";

interface ExtraInfo extends ContactCustomField {
  name: string;
  value: string;
}

interface Request {
  name: string;
  number: string;
  email?: string;
  profilePicUrl?: string;
  companyId: number;
  extraInfo?: ExtraInfo[];
  disableBot?: boolean;
  language?: string;
  returnFound?: boolean;
  transaction?: Transaction;
}

const CreateContactService = async ({
  name,
  number,
  email = "",
  companyId,
  extraInfo = [],
  disableBot = false,
  language,
  returnFound = false,
  transaction
}: Request): Promise<Contact> => {
  const candidates = getPhoneLookupCandidates(number);
  const canonicalNumber = normalizeContactStoragePhone(number) || number;
  const where: WhereOptions = {
    number:
      candidates.length > 1 ? { [Op.in]: candidates } : canonicalNumber,
    companyId
  };

  const numberExists = await Contact.findOne({
    where,
    include: returnFound
      ? ["tags", "extraInfo", "whatsappLidMap"]
      : undefined,
    order: [["id", "ASC"]],
    transaction
  });

  if (numberExists) {
    if (returnFound) {
      return numberExists;
    }
    throw new AppError("ERR_DUPLICATED_CONTACT");
  }

  const contact = await Contact.create(
    {
      name,
      number: canonicalNumber,
      email,
      extraInfo,
      companyId,
      disableBot,
      language
    },
    {
      include: ["extraInfo"],
      transaction
    }
  );

  await contact.reload({
    include: ["tags", "extraInfo"],
    transaction
  });

  return contact;
};

export default CreateContactService;
