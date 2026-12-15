import AppError from "../../errors/AppError";
import CheckContactOpenTickets from "../../helpers/CheckContactOpenTickets";
import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp";
import Ticket from "../../models/Ticket";
import ShowContactService from "../ContactServices/ShowContactService";
import { getIO } from "../../libs/socket";
import FindOrCreateATicketTrakingService from "./FindOrCreateATicketTrakingService";
import Contact from "../../models/Contact";
import { incrementCounter } from "../CounterServices/IncrementCounter";

interface Request {
  contactId: number;
  userId: number;
  companyId: number;
  queueId?: number;
  whatsappId?: number;
}

const CreateTicketService = async ({
  contactId,
  userId,
  queueId,
  companyId,
  whatsappId
}: Request): Promise<Ticket> => {
  let chosenWhatsappId = whatsappId;
  let chosenQueueId = queueId;

  // 1. If whatsappId was not provided, reuse contact's origin connection from previous tickets
  if (!chosenWhatsappId) {
    const lastTicket = await Ticket.findOne({
      where: { contactId, companyId },
      order: [["id", "DESC"]]
    });
    if (lastTicket) {
      chosenWhatsappId = lastTicket.whatsappId;
      if (!chosenQueueId) chosenQueueId = lastTicket.queueId;
    }
  }

  if (!chosenWhatsappId) {
    const defaultWhatsapp = await GetDefaultWhatsApp(companyId);
    chosenWhatsappId = defaultWhatsapp?.id;
  }

  // 2. If queueId was not provided, reuse contact's previous queue on this connection
  if (!chosenQueueId && chosenWhatsappId) {
    const lastTicketOnLine = await Ticket.findOne({
      where: { contactId, companyId, whatsappId: chosenWhatsappId },
      order: [["id", "DESC"]]
    });
    if (lastTicketOnLine?.queueId) {
      chosenQueueId = lastTicketOnLine.queueId;
    }
  }

  let ticket = await CheckContactOpenTickets(
    contactId,
    chosenWhatsappId,
    true
  );

  const include = [
    {
      model: Contact,
      as: "contact",
      include: ["tags", "extraInfo"]
    },
    "queue",
    "whatsapp",
    "user",
    "tags"
  ];

  if (ticket) {
    await ticket.reload({
      include
    });
    return ticket;
  }

  const { isGroup } = await ShowContactService(contactId, companyId);

  ticket = await Ticket.create({
    contactId,
    companyId,
    queueId: chosenQueueId,
    whatsappId: chosenWhatsappId,
    status: "open",
    isGroup,
    userId
  });

  if (!ticket) {
    throw new AppError("ERR_CREATING_TICKET");
  }

  await FindOrCreateATicketTrakingService({
    ticketId: ticket.id,
    companyId: ticket.companyId,
    whatsappId: ticket.whatsappId,
    userId: ticket.userId
  });

  incrementCounter(ticket.companyId, "ticket-create");

  await ticket.reload({
    include
  });

  const io = getIO();

  io.to(ticket.id.toString()).emit("ticket", {
    action: "update",
    ticket
  });

  return ticket;
};

export default CreateTicketService;
