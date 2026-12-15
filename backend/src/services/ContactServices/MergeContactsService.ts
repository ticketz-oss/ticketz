import { Transaction, Op, col, fn } from "sequelize";
import sequelize from "../../database";
import CampaignShipping from "../../models/CampaignShipping";
import Contact from "../../models/Contact";
import ContactCustomField from "../../models/ContactCustomField";
import ContactTag from "../../models/ContactTag";
import Message from "../../models/Message";
import Schedule from "../../models/Schedule";
import Ticket from "../../models/Ticket";
import TicketNote from "../../models/TicketNote";
import WhatsappLidMap from "../../models/WhatsappLidMap";
import { getIO } from "../../libs/socket";
import ShowTicketService from "../TicketServices/ShowTicketService";
import UpdateTicketService, {
  websocketUpdateTicket
} from "../TicketServices/UpdateTicketService";

type MergeContactsCallback = (
  winner: Contact,
  loser: Contact,
  transaction: Transaction
) => Promise<void>;

type PrepareLoserCallback = (
  winner: Contact,
  loser: Contact,
  transaction: Transaction
) => Promise<void>;

interface MergeContactsOptions {
  companyId: number;
  preferredWinner?: Contact;
  resolveWinner?: (contacts: Contact[]) => Promise<Contact> | Contact;
  prepareLoser?: PrepareLoserCallback;
  mergeRelatedData?: MergeContactsCallback;
}

const closeDuplicatedOpenTicketsPerConnection = async (
  contactId: number,
  companyId: number
): Promise<void> => {
  const openTickets = await Ticket.findAll({
    where: {
      contactId,
      status: {
        [Op.or]: ["open", "pending"]
      }
    }
  });

  if (openTickets.length <= 1) {
    return;
  }

  const ticketIds = openTickets.map(ticket => ticket.id);
  const messageActivityRows = (await Message.findAll({
    attributes: ["ticketId", [fn("MAX", col("createdAt")), "latestActivityAt"]],
    where: {
      ticketId: {
        [Op.in]: ticketIds
      }
    },
    group: ["ticketId"],
    raw: true
  })) as unknown as Array<{
    ticketId: number;
    latestActivityAt: string | null;
  }>;

  const activityByTicketId = new Map<number, number>();

  for (let index = 0; index < messageActivityRows.length; index += 1) {
    const row = messageActivityRows[index];
    const latestMessageTime = row.latestActivityAt
      ? new Date(row.latestActivityAt).getTime()
      : 0;
    activityByTicketId.set(row.ticketId, latestMessageTime);
  }

  const orderedTickets = [...openTickets].sort((a, b) => {
    if (a.whatsappId !== b.whatsappId) {
      return a.whatsappId - b.whatsappId;
    }

    const aActivity = Math.max(
      activityByTicketId.get(a.id) || 0,
      new Date(a.updatedAt).getTime()
    );
    const bActivity = Math.max(
      activityByTicketId.get(b.id) || 0,
      new Date(b.updatedAt).getTime()
    );

    if (aActivity !== bActivity) {
      return bActivity - aActivity;
    }

    return b.id - a.id;
  });

  const keepOpenByConnection = new Set<number>();

  for (let index = 0; index < orderedTickets.length; index += 1) {
    const ticket = orderedTickets[index];

    if (!keepOpenByConnection.has(ticket.whatsappId)) {
      keepOpenByConnection.add(ticket.whatsappId);
      continue;
    }

    await UpdateTicketService({
      ticketData: { status: "closed", justClose: true },
      ticketId: ticket.id,
      companyId
    });
  }
};

const getOldestContact = (contacts: Contact[]): Contact => {
  const sorted = [...contacts].sort((a, b) => {
    const aTime = new Date(a.createdAt).getTime();
    const bTime = new Date(b.createdAt).getTime();

    if (aTime !== bTime) {
      return aTime - bTime;
    }

    return a.id - b.id;
  });

  return sorted[0];
};

const mergeContactTags = async (
  winner: Contact,
  loser: Contact,
  transaction: Transaction
): Promise<void> => {
  const loserTags = await ContactTag.findAll({
    where: { contactId: loser.id },
    transaction
  });

  for (let index = 0; index < loserTags.length; index += 1) {
    const loserTag = loserTags[index];
    const existing = await ContactTag.findOne({
      where: {
        contactId: winner.id,
        tagId: loserTag.tagId
      },
      transaction
    });

    if (!existing) {
      await ContactTag.create(
        {
          contactId: winner.id,
          tagId: loserTag.tagId
        },
        { transaction }
      );
    }
  }

  await ContactTag.destroy({
    where: { contactId: loser.id },
    transaction
  });
};

const moveWhatsappLidMaps = async (
  winner: Contact,
  loser: Contact,
  companyId: number,
  transaction: Transaction
): Promise<void> => {
  const lidMaps = await WhatsappLidMap.findAll({
    where: {
      companyId,
      contactId: loser.id
    },
    transaction
  });

  for (let index = 0; index < lidMaps.length; index += 1) {
    const lidMap = lidMaps[index];
    const existing = await WhatsappLidMap.findOne({
      where: {
        companyId,
        lid: lidMap.lid
      },
      transaction
    });

    if (!existing) {
      await lidMap.update({ contactId: winner.id }, { transaction });
      continue;
    }

    if (existing.contactId !== winner.id) {
      await existing.update({ contactId: winner.id }, { transaction });
    }

    if (existing.id === lidMap.id) {
      continue;
    }

    await lidMap.destroy({ transaction });
  }
};

interface MergeSummary {
  loserIds: number[];
  movedTicketIds: number[];
}

const mergeContactsInTransaction = async (
  contacts: Contact[],
  {
    companyId,
    preferredWinner,
    prepareLoser,
    resolveWinner,
    mergeRelatedData
  }: MergeContactsOptions,
  transaction: Transaction,
  summary: MergeSummary
): Promise<Contact> => {
  if (contacts.length === 1) {
    return contacts[0];
  }

  const winner = preferredWinner
    ? contacts.find(contact => contact.id === preferredWinner.id) ||
      preferredWinner
    : resolveWinner
      ? await resolveWinner(contacts)
      : getOldestContact(contacts);

  const losers = contacts.filter(contact => contact.id !== winner.id);

  for (let index = 0; index < losers.length; index += 1) {
    const loser = losers[index];
    summary.loserIds.push(loser.id);

    if (prepareLoser) {
      await prepareLoser(winner, loser, transaction);
    }

    const loserTickets = await Ticket.findAll({
      where: {
        contactId: loser.id,
        companyId
      },
      attributes: ["id"],
      transaction
    });
    loserTickets.forEach(ticketRow => {
      if (!summary.movedTicketIds.includes(ticketRow.id)) {
        summary.movedTicketIds.push(ticketRow.id);
      }
    });

    await Message.update(
      { contactId: winner.id },
      {
        where: {
          contactId: loser.id,
          companyId
        },
        silent: true,
        transaction
      }
    );

    await Ticket.update(
      { contactId: winner.id },
      {
        where: {
          contactId: loser.id,
          companyId
        },
        silent: true,
        transaction
      }
    );

    await TicketNote.update(
      { contactId: winner.id },
      {
        where: { contactId: loser.id },
        silent: true,
        transaction
      }
    );

    await Schedule.update(
      { contactId: winner.id },
      {
        where: { contactId: loser.id },
        silent: true,
        transaction
      }
    );

    await CampaignShipping.update(
      { contactId: winner.id },
      {
        where: { contactId: loser.id },
        silent: true,
        transaction
      }
    );

    await ContactCustomField.update(
      { contactId: winner.id },
      {
        where: { contactId: loser.id },
        silent: true,
        transaction
      }
    );

    await mergeContactTags(winner, loser, transaction);
    await moveWhatsappLidMaps(winner, loser, companyId, transaction);

    if (mergeRelatedData) {
      await mergeRelatedData(winner, loser, transaction);
    }

    await loser.destroy({ transaction });
  }

  return winner;
};

const MergeContactsService = async (
  contacts: Contact[],
  options: MergeContactsOptions
): Promise<Contact | null> => {
  const uniqueContacts = contacts.filter(
    (contact, index, currentContacts) =>
      contact &&
      currentContacts.findIndex(
        currentContact => currentContact.id === contact.id
      ) === index
  );

  if (uniqueContacts.length === 0) {
    return null;
  }

  if (uniqueContacts.length === 1) {
    return uniqueContacts[0];
  }

  const winner = options.preferredWinner
    ? uniqueContacts.find(
        contact => contact.id === options.preferredWinner.id
      ) || options.preferredWinner
    : options.resolveWinner
      ? await options.resolveWinner(uniqueContacts)
      : getOldestContact(uniqueContacts);

  const summary: MergeSummary = {
    loserIds: [],
    movedTicketIds: []
  };

  const mergedWinner = await sequelize.transaction(transaction =>
    mergeContactsInTransaction(
      uniqueContacts,
      {
        ...options,
        preferredWinner: winner
      },
      transaction,
      summary
    )
  );

  await closeDuplicatedOpenTicketsPerConnection(
    mergedWinner.id,
    options.companyId
  );

  if (summary.loserIds.length > 0 || summary.movedTicketIds.length > 0) {
    try {
      const io = getIO();
      summary.loserIds.forEach(loserId => {
        io.to(`company-${options.companyId}-mainchannel`).emit(
          `company-${options.companyId}-contact`,
          {
            action: "delete",
            contactId: loserId
          }
        );
      });

      io.to(`company-${options.companyId}-mainchannel`).emit(
        `company-${options.companyId}-contact`,
        {
          action: "update",
          contact: mergedWinner
        }
      );

      for (let index = 0; index < summary.movedTicketIds.length; index += 1) {
        const refreshedTicket = await ShowTicketService(
          summary.movedTicketIds[index],
          options.companyId
        ).catch(() => null);
        if (refreshedTicket) {
          websocketUpdateTicket(refreshedTicket);
        }
      }
    } catch {
      // Ignore socket errors when running outside server context (e.g. unit tests)
    }
  }

  return mergedWinner;
};

export default MergeContactsService;
