import { Mutex } from "async-mutex";
import { Op } from "sequelize";
import { Session } from "../../libs/wbot";
import normalizePhone, {
  getPhoneLookupCandidates,
  isBrazilianLocalNumber
} from "../../helpers/NormalizePhone";
import Contact from "../../models/Contact";
import CreateOrUpdateContactService, {
  updateContact
} from "../ContactServices/CreateOrUpdateContactService";
import MergeContactsService from "../ContactServices/MergeContactsService";
import WhatsappLidMap from "../../models/WhatsappLidMap";
import GetProfilePicUrl from "./GetProfilePicUrl";

const lidUpdateMutex = new Mutex();
const contactIncludes = ["tags", "extraInfo", "whatsappLidMap"];

interface IMe {
  name: string;
  id: string;
  lid?: string;
  jid?: string;
}

const getUniqueNumbers = (
  numbers: Array<string | null | undefined>
): string[] => [
  ...new Set(numbers.filter((value): value is string => !!value))
];

const getPreferredContact = (
  contacts: Contact[],
  preferredNumbers: string[]
): Contact | null => {
  for (let index = 0; index < preferredNumbers.length; index += 1) {
    const preferredNumber = preferredNumbers[index];
    const preferredContact = contacts.find(
      contact => contact.number === preferredNumber
    );

    if (preferredContact) {
      return preferredContact;
    }
  }

  if (contacts.length === 0) {
    return null;
  }

  return [...contacts].sort((a, b) => {
    const aTime = new Date(a.createdAt).getTime();
    const bTime = new Date(b.createdAt).getTime();

    if (aTime !== bTime) {
      return aTime - bTime;
    }

    return a.id - b.id;
  })[0];
};

const getPhoneCandidates = (number: string): string[] => {
  const normalized = normalizePhone(number);

  return getUniqueNumbers([number, normalized.phone, normalized.wphone]);
};

const mergeContacts = async (
  contacts: Contact[],
  companyId: number,
  preferredWinner?: Contact
): Promise<Contact | null> => {
  if (contacts.length === 0) {
    return null;
  }

  const winner = await MergeContactsService(contacts, {
    companyId,
    preferredWinner
  });

  await winner.reload({ include: contactIncludes });

  return winner;
};

const getContactsByNumbers = async (
  companyId: number,
  numbers: string[]
): Promise<Contact[]> => {
  if (numbers.length === 0) {
    return [];
  }

  return Contact.findAll({
    where: {
      companyId,
      number: {
        [Op.in]: numbers
      }
    },
    include: contactIncludes
  });
};

interface OnWhatsAppInfo {
  lid: string | null;
  jid: string | null;
}

async function getOnWhatsAppInfo(
  msgContact: IMe,
  wbot: Session
): Promise<OnWhatsAppInfo> {
  const existingLid =
    msgContact.lid || (msgContact.id.includes("@lid") ? msgContact.id : null);

  if (existingLid) {
    return { lid: existingLid, jid: msgContact.jid || null };
  }

  if (!wbot) {
    return { lid: null, jid: null };
  }

  const rawIdNumber = msgContact.id.split("@")[0];
  const candidates =
    msgContact.id.endsWith("@s.whatsapp.net") &&
    isBrazilianLocalNumber(rawIdNumber)
      ? getPhoneLookupCandidates(rawIdNumber).map(
          candidate => `${normalizePhone(candidate).wphone}@s.whatsapp.net`
        )
      : [msgContact.id];

  const uniqueJids = [...new Set(candidates)];
  let fallbackMatch: { lid?: unknown; jid?: string; exists?: unknown } | null =
    null;

  for (let index = 0; index < uniqueJids.length; index += 1) {
    const results = await wbot.onWhatsApp(uniqueJids[index]);
    const match = results?.[0];
    if (match?.exists) {
      return {
        lid: (match.lid as string) || null,
        jid: match.jid || null
      };
    }
    if (!fallbackMatch && match) {
      fallbackMatch = match;
    }
  }

  return {
    lid: (fallbackMatch?.lid as string) || null,
    jid: null
  };
}

async function getLid(
  msgContact: IMe,
  wbot: Session,
  preResolved?: OnWhatsAppInfo
): Promise<string> {
  if (preResolved?.lid) {
    return preResolved.lid;
  }

  const info = await getOnWhatsAppInfo(msgContact, wbot);
  return info.lid;
}

export async function verifyContact(
  msgContact: IMe,
  wbot: Session,
  companyId: number
): Promise<Contact> {
  const isInitialLid = !msgContact.jid && msgContact.id.includes("@lid");
  const isGroup = msgContact.id.includes("@g.us");
  const initialRawNumber =
    (msgContact.jid && msgContact.jid?.split("@")[0]) ||
    (isInitialLid ? msgContact.id : msgContact.id.split("@")[0]);

  let preResolved: OnWhatsAppInfo | undefined;
  let effectiveId = msgContact.id;
  if (
    !isInitialLid &&
    !isGroup &&
    wbot &&
    isBrazilianLocalNumber(initialRawNumber)
  ) {
    try {
      preResolved = await getOnWhatsAppInfo(msgContact, wbot);
      if (preResolved.jid?.endsWith("@s.whatsapp.net")) {
        effectiveId = preResolved.jid;
      }
    } catch {
      preResolved = undefined;
    }
  }

  let profilePicUrl: string | undefined;
  let profileHiresPictureUrl: string | undefined;

  try {
    profilePicUrl =
      (wbot && (await GetProfilePicUrl(effectiveId, "preview", wbot))) ||
      undefined;
  } catch {
    profilePicUrl = undefined;
  }

  try {
    profileHiresPictureUrl =
      (wbot && (await GetProfilePicUrl(effectiveId, "image", wbot))) ||
      undefined;
  } catch {
    profileHiresPictureUrl = undefined;
  }

  const jidNumber = msgContact.jid && msgContact.jid?.split("@")[0];
  const isLid = !jidNumber && effectiveId.includes("@lid");

  const canonicalRaw =
    jidNumber || (isLid ? effectiveId : effectiveId.split("@")[0]);
  const rawNumber = canonicalRaw;
  const normalizedPhone = !isLid && !isGroup ? normalizePhone(rawNumber) : null;
  const number = normalizedPhone?.phone || rawNumber;
  const phoneCandidates = normalizedPhone
    ? getUniqueNumbers([
        initialRawNumber,
        ...getPhoneCandidates(rawNumber)
      ])
    : [number];

  const contactData = {
    name: msgContact?.name || number || msgContact.id.replace(/\D/g, ""),
    number,
    profilePicUrl,
    profileHiresPictureUrl,
    isGroup: msgContact.id.includes("g.us"),
    companyId
  };

  if (isGroup) {
    return CreateOrUpdateContactService(contactData);
  }

  return lidUpdateMutex.runExclusive(async () => {
    const phoneContacts = isLid
      ? []
      : await getContactsByNumbers(companyId, phoneCandidates);
    const preferredPhoneContact = getPreferredContact(phoneContacts, [
      contactData.number,
      rawNumber,
      ...(normalizedPhone ? [normalizedPhone.wphone] : [])
    ]);
    const foundContact = await mergeContacts(
      phoneContacts,
      companyId,
      preferredPhoneContact
    );

    if (isLid) {
      const partialLid = number.includes("@")
        ? number.substring(0, number.indexOf("@"))
        : null;
      const lidContacts = await getContactsByNumbers(
        companyId,
        getUniqueNumbers([number, partialLid])
      );
      const foundMappedContact = await WhatsappLidMap.findOne({
        where: {
          companyId,
          lid: number
        },
        include: [
          {
            model: Contact,
            as: "contact",
            include: ["tags", "extraInfo", "whatsappLidMap"]
          }
        ]
      });
      const preferredLidContact =
        getPreferredContact(lidContacts, [number, partialLid]) ||
        foundMappedContact?.contact ||
        null;
      const mergedLidContact = await mergeContacts(
        [
          ...lidContacts,
          ...(foundMappedContact?.contact ? [foundMappedContact.contact] : [])
        ],
        companyId,
        preferredLidContact
      );

      if (mergedLidContact) {
        return updateContact(mergedLidContact, {
          profilePicUrl: contactData.profilePicUrl,
          profileHiresPictureUrl: contactData.profileHiresPictureUrl
        });
      }
    } else if (wbot && foundContact) {
      const lid = await getLid(msgContact, wbot, preResolved);
      const lidCandidates = lid
        ? getUniqueNumbers([
            lid,
            lid.includes("@") ? lid.substring(0, lid.indexOf("@")) : null
          ])
        : [];
      const lidContacts = await getContactsByNumbers(companyId, lidCandidates);
      const mappedContacts = lid
        ? await WhatsappLidMap.findAll({
            where: {
              companyId,
              lid
            },
            include: [
              {
                model: Contact,
                as: "contact",
                include: contactIncludes
              }
            ]
          })
        : [];
      const mergeCandidates = [
        foundContact,
        ...lidContacts,
        ...mappedContacts.map(lidMap => lidMap.contact)
      ];
      const preferredMerged =
        mergeCandidates.find(
          candidate => candidate && !isBrazilianLocalNumber(candidate.number)
        ) || foundContact;
      const mergedContact = await mergeContacts(
        mergeCandidates,
        companyId,
        preferredMerged
      );
      let currentContact = mergedContact || foundContact;
      let currentLidMap = currentContact.whatsappLidMap;

      if (currentLidMap && lid && lid !== currentLidMap.lid) {
        await WhatsappLidMap.destroy({
          where: { id: currentLidMap.id }
        });
        currentLidMap = null;
      }

      if (!currentLidMap && lid) {
        await WhatsappLidMap.create({
          companyId,
          lid,
          contactId: currentContact.id
        });
        await currentContact.reload({ include: contactIncludes });
      }

      return updateContact(currentContact, {
        number: contactData.number,
        profilePicUrl: contactData.profilePicUrl,
        profileHiresPictureUrl: contactData.profileHiresPictureUrl
      });
    } else {
      const lid = wbot && (await getLid(msgContact, wbot, preResolved));

      if (lid) {
        const lidCandidates = getUniqueNumbers([
          lid,
          lid.includes("@") ? lid.substring(0, lid.indexOf("@")) : null
        ]);
        const lidContacts = await getContactsByNumbers(
          companyId,
          lidCandidates
        );
        const mappedContacts = await WhatsappLidMap.findAll({
          where: {
            companyId,
            lid
          },
          include: [
            {
              model: Contact,
              as: "contact",
              include: contactIncludes
            }
          ]
        });
        const allLidContacts = [
          ...lidContacts,
          ...mappedContacts.map(lidMap => lidMap.contact)
        ];
        const preferredLidContact =
          getPreferredContact(allLidContacts, [
            contactData.number,
            rawNumber,
            ...lidCandidates
          ]) || null;
        const lidContact = await mergeContacts(
          allLidContacts,
          companyId,
          preferredLidContact
        );

        if (lidContact) {
          const existingLidMap = await WhatsappLidMap.findOne({
            where: {
              companyId,
              contactId: lidContact.id,
              lid
            }
          });

          if (!existingLidMap) {
            await WhatsappLidMap.create({
              companyId,
              lid,
              contactId: lidContact.id
            });
          }

          return updateContact(lidContact, {
            number: contactData.number,
            profilePicUrl: contactData.profilePicUrl,
            profileHiresPictureUrl: contactData.profileHiresPictureUrl
          });
        }
      }
    }

    return CreateOrUpdateContactService(contactData);
  });
}
