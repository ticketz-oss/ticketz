export interface Contact {
  id: number;
  name: string;
  number: string;
  email?: string;
  profilePicUrl?: string;
  profileHiresPictureUrl?: string;
  presence?: string;
  language?: string;
  disableBot?: boolean;
  extraInfo?: { id?: number; name: string; value: string }[];
  tags?: Tag[];
}

export interface HourRange {
  from: string;
  to: string;
}

export interface WeeklyOpenHoursRule {
  days: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun" | string)[];
  hours: HourRange[];
}

export interface OpenHoursOverride {
  date: string;
  repeat?: "yearly";
  closed?: boolean;
  hours?: HourRange[];
  label?: string;
}

export interface OpenHoursData {
  weeklyRules: WeeklyOpenHoursRule[];
  overrides: OpenHoursOverride[];
  timezone: string;
}

export interface LegacyScheduleDay {
  weekday: string;
  weekdayEn: string;
  startTimeA: string;
  endTimeA: string;
  startTimeB: string;
  endTimeB: string;
}

export type SchedulesPayload = OpenHoursData | LegacyScheduleDay[] | Record<string, never>;

export interface QueueOptionItem {
  id?: number;
  title: string;
  message: string;
  option: string | number;
  queueId: number;
  parentId?: number | null;
  exitChatbot?: boolean;
  forwardQueueId?: number | "" | null;
  mediaPath?: string | null;
  mediaName?: string | null;
  edition?: boolean;
  children?: QueueOptionItem[];
}

export interface Queue {
  id: number;
  name: string;
  color: string;
  greetingMessage?: string;
  outOfHoursMessage?: string;
  schedules?: SchedulesPayload | null;
  mediaPath?: string | null;
  mediaName?: string | null;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
  kanban?: number;
}

export interface Whatsapp {
  id: number;
  name: string;
  status: string;
  number?: string;
  connectedNumber?: string;
  channel?: string;
  isDefault?: boolean;
  isPrivate?: boolean;
  qrcode?: string;
  greetingMessage?: string;
  complationMessage?: string;
  outOfHoursMessage?: string;
  ratingMessage?: string;
  transferMessage?: string;
  farewellMessage?: string;
  token?: string;
  language?: string;
  queues?: Queue[];
  updatedAt?: string;
}

export interface Plan {
  id: number;
  name: string;
  users: number;
  connections: number;
  queues: number;
  value: number;
  currency?: string;
  isPublic?: boolean;
}

export interface Company {
  id: number;
  uuid?: string;
  name: string;
  phone?: string;
  email?: string;
  status?: boolean;
  dueDate?: string | null;
  recurrence?: string;
  schedules?: SchedulesPayload | null;
  planId?: number;
  plan?: Plan;
  language?: string;
  campaignsEnabled?: boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  profile: "admin" | "user";
  super?: boolean;
  companyId?: number;
  company?: Company | null;
  language?: string;
  whatsappId?: number | null;
  queues?: Queue[];
  allowedWhatsappIds?: number[];
  online?: boolean;
}

export interface QuickMessage {
  id: number;
  shortcode: string;
  message: string;
  mediaPath?: string;
}

export interface TicketNote {
  id: number;
  note: string;
  userId: number;
  contactId: number;
  ticketId: number;
  createdAt: string;
  user?: { name: string };
}

export interface Message {
  id: string;
  ticketId: number;
  body: string;
  fromMe: boolean;
  read: boolean;
  mediaType?:
    | "image"
    | "video"
    | "audio"
    | "document"
    | "application"
    | "vcard"
    | "location"
    | "reactionMessage"
    | string
    | null;
  mediaUrl?: string;
  createdAt: string;
  updatedAt?: string;
  dataJson?: string;
  ack?: number;
  quotedMsgId?: string;
  isDeleted?: boolean;
  isEdited?: boolean;
  reactions?: string[];
  quotedMsg?: {
    id: string;
    body: string;
    contact?: {
      name: string;
    };
  } | null;
  contact?: Contact;
}

export interface Ticket {
  id: number;
  uuid: string;
  status: "open" | "pending" | "closed";
  lastMessage?: string;
  unreadMessages?: number;
  updatedAt: string;
  contact: Contact;
  contactId?: number;
  queue?: Queue | null;
  queueId?: number | null;
  user?: User | null;
  userId?: number | null;
  whatsapp?: Whatsapp | null;
  whatsappId?: number | null;
  isGroup?: boolean;
  tags?: Tag[];
}

export interface MediaUploadItem {
  id: string;
  file: File;
  previewUrl: string;
  type: "image" | "video" | "audio" | "document";
  caption: string;
  name: string;
  size: number;
}

export interface ScheduleItem {
  id: number;
  body: string;
  sendAt: string;
  sentAt?: string | null;
  contactId: number;
  contact?: Contact;
  userId?: number;
  user?: User;
  status?: string;
  saveMessage?: boolean;
}

export interface ContactList {
  id: number;
  name: string;
  contactsCount?: number;
  createdAt?: string;
}

export interface ContactListItem {
  id: number;
  name: string;
  number: string;
  email?: string;
  isWhatsappValid?: boolean;
  contactListId: number;
}

export interface Campaign {
  id: number;
  name: string;
  status: "INATIVA" | "PROGRAMADA" | "EM_ANDAMENTO" | "CANCELADA" | "FINALIZADA" | string;
  confirmation: boolean;
  scheduledAt?: string | null;
  completedAt?: string | null;
  whatsappId?: number | null;
  whatsapp?: Whatsapp;
  contactListId?: number | null;
  contactList?: ContactList;
  message1?: string;
  message2?: string;
  message3?: string;
  message4?: string;
  message5?: string;
  confirmationMessage1?: string;
  confirmationMessage2?: string;
  confirmationMessage3?: string;
  confirmationMessage4?: string;
  confirmationMessage5?: string;
  mediaPath?: string | null;
  mediaName?: string | null;
}

export interface InternalChatUser {
  id?: number;
  userId: number;
  unreads: number;
  user?: { id: number; name: string; email?: string };
}

export interface InternalChat {
  id: number;
  uuid?: string;
  title: string;
  ownerId: number;
  lastMessage?: string;
  updatedAt?: string;
  users: InternalChatUser[];
}

export interface InternalChatMessage {
  id: number;
  chatId: number;
  senderId: number;
  sender?: { id: number; name: string };
  message: string;
  mediaPath?: string | null;
  mediaName?: string | null;
  createdAt: string;
}

export interface AnnouncementItem {
  id: number;
  title: string;
  text: string;
  priority: number;
  status: boolean;
  mediaPath?: string | null;
  mediaName?: string | null;
  createdAt?: string;
}

export interface HelpItem {
  id: number;
  title: string;
  description: string;
  video: string;
}

export interface InvoiceItem {
  id: number;
  detail: string;
  value: number;
  dueDate: string;
  status: string;
}
