import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import api from "../services/api";
import socketService from "../services/socket";
import type { Ticket, Contact, Whatsapp, Queue } from "../types";
import { useAuth } from "./AuthContext";
import { useNotification } from "./NotificationContext";
import {
  isPrivateName,
  isWhatsappPrivate,
  getUserAllowedWhatsappIds,
  syncPrivacySettingsFromBackend,
} from "../services/privacyService";
import { isSamePhoneNumber, normalizeOutgoingPhoneInput } from "../utils/phone";
import { isWhatsAppCdnUrlExpired, preloadImageUrl } from "../utils/profilePhoto";

export interface ProfilePhotoModalState {
  contactId?: number;
  title: string;
  subtitle?: string;
  src: string | null;
  previewSrc?: string | null;
  loadingHighRes: boolean;
  notFound?: boolean;
  whatsappId?: number | null;
}

export type TabType = "open" | "pending" | "closed" | "groups";

export type ModalType =
  | "newTicket"
  | "contacts"
  | "quickMessages"
  | "tags"
  | "queues"
  | "connections"
  | "transfer"
  | "users"
  | "notifications"
  | "settings"
  | "dashboard"
  | "chats"
  | "schedules"
  | "todolist"
  | "campaigns"
  | "messagesApi"
  | "financeiro"
  | "helps"
  | "announcements"
  | "profile"
  | null;

interface SearchResults {
  contacts: Contact[];
  messages: { id: string; ticket: Ticket; body: string; createdAt: string }[];
}

interface TabCounts {
  open: number;
  pending: number;
  closed: number;
  groups: number;
}

interface TicketsContextType {
  tickets: Ticket[];
  loading: boolean;
  loadingMore: boolean;
  hasMoreTickets: boolean;
  selectedTicket: Ticket | null;
  setSelectedTicket: (ticket: Ticket | null) => void;
  tab: TabType;
  setTab: (tab: TabType) => void;
  tabCounts: TabCounts;
  tabHasMore: { open: boolean; pending: boolean };
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: SearchResults | null;
  searching: boolean;
  targetMessageId: { ticketId: number; messageId: string } | null;
  setTargetMessageId: (target: { ticketId: number; messageId: string } | null) => void;
  jumpToMessage: (ticket: Ticket, messageId: string) => void;
  whatsapps: Whatsapp[];
  selectedWhatsappId: number | null;
  setSelectedWhatsappId: (id: number | null) => void;
  queues: Queue[];
  selectedQueueIds: number[];
  setSelectedQueueIds: (ids: number[]) => void;
  showAll: boolean;
  setShowAll: (show: boolean) => void;
  activeModal: ModalType;
  setActiveModal: (modal: ModalType) => void;
  contactDrawerOpen: boolean;
  setContactDrawerOpen: (open: boolean) => void;
  zoomedImage: string | null;
  setZoomedImage: (url: string | null) => void;
  profilePhotoModal: ProfilePhotoModalState | null;
  openProfilePhoto: (contact?: Partial<Contact> | null, whatsappId?: number | null) => void;
  closeProfilePhoto: () => void;
  retryProfilePhotoRefresh: (failedSrc: string) => void;
  pdfModalData: { url: string; filename: string } | null;
  setPdfModalData: (data: { url: string; filename: string } | null) => void;
  droppedFiles: File[];
  setDroppedFiles: (files: File[]) => void;
  presences: Record<number, { presence: string; updatedAt: number; wasAvailable?: boolean }>;
  preselectedContactForNewTicket: Contact | null;
  setPreselectedContactForNewTicket: (contact: Contact | null) => void;
  startNewTicketWithContact: (contact: Contact) => void;
  preselectedContactForSchedule: Contact | null;
  setPreselectedContactForSchedule: (contact: Contact | null) => void;
  startScheduleWithContact: (contact: Contact) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  unreadChatsCount: number;
  refreshUnreadChats: () => Promise<void>;
  acceptTicket: (ticketId: number) => Promise<void>;
  reopenTicket: (ticketId: number) => Promise<Ticket>;
  returnToQueue: (ticketId: number) => Promise<void>;
  transferTicket: (ticketId: number, data: { queueId?: number | null; userId?: number | null }) => Promise<void>;
  resolveTicket: (ticketId: number) => Promise<void>;
  syncTicketTags: (ticketId: number, tagIds: number[]) => Promise<void>;
  openOrCreateTicket: (contactInfo: {
    name: string;
    number: string;
    id?: number;
    queueId?: number;
    whatsappId?: number;
  }) => Promise<Ticket | null>;
  fetchTickets: () => Promise<void>;
  loadMoreTickets: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const TicketsContext = createContext<TicketsContextType>({} as TicketsContextType);

export const TicketsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuth, privateLinesHidden } = useAuth();
  const { notifyNewMessage } = useNotification();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreTickets, setHasMoreTickets] = useState(false);
  const [tabHasMore, setTabHasMore] = useState<{ open: boolean; pending: boolean }>({
    open: false,
    pending: false,
  });
  const [selectedTicket, setSelectedTicketState] = useState<Ticket | null>(() => {
    try {
      const stored = localStorage.getItem("chatv2_selected_ticket");
      if (stored) return JSON.parse(stored);
    } catch {}
    return null;
  });

  const setSelectedTicket = useCallback(
    (valueOrUpdater: Ticket | null | ((prev: Ticket | null) => Ticket | null)) => {
      setSelectedTicketState((prev) => {
        const next = typeof valueOrUpdater === "function" ? valueOrUpdater(prev) : valueOrUpdater;
        try {
          if (next) {
            localStorage.setItem("chatv2_selected_ticket", JSON.stringify(next));
          } else {
            localStorage.removeItem("chatv2_selected_ticket");
          }
        } catch {}
        return next;
      });
    },
    []
  );
  const [tab, setTab] = useState<TabType>("open");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [searching, setSearching] = useState(false);
  const [targetMessageId, setTargetMessageId] = useState<{ ticketId: number; messageId: string } | null>(null);

  const jumpToMessage = useCallback(
    (ticket: Ticket, messageId: string) => {
      setSelectedTicket(ticket);
      setTargetMessageId({ ticketId: ticket.id, messageId });
    },
    [setSelectedTicket]
  );
  const [presences, setPresences] = useState<Record<number, { presence: string; updatedAt: number; wasAvailable?: boolean }>>({});

  const [whatsapps, setWhatsapps] = useState<Whatsapp[]>([]);
  const [selectedWhatsappId, setSelectedWhatsappId] = useState<number | null>(null);

  const [queues, setQueues] = useState<Queue[]>([]);
  const [selectedQueueIds, setSelectedQueueIds] = useState<number[]>([]);
  const [showAll, setShowAllState] = useState<boolean>(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const u = storedUser ? JSON.parse(storedUser) : user;
      const uId = u?.id;
      if (uId) {
        const saved = localStorage.getItem(`chatv2_showAll_${uId}`);
        if (saved !== null) {
          return saved === "true";
        }
      }
      return u?.profile === "admin";
    } catch {}
    return true;
  });

  const setShowAll = useCallback(
    (valueOrUpdater: boolean | ((prev: boolean) => boolean)) => {
      setShowAllState((prev) => {
        const next = typeof valueOrUpdater === "function" ? valueOrUpdater(prev) : valueOrUpdater;
        try {
          const storedUser = localStorage.getItem("user");
          const u = storedUser ? JSON.parse(storedUser) : user;
          const uId = u?.id || user?.id;
          if (uId) {
            localStorage.setItem(`chatv2_showAll_${uId}`, String(next));
          }
        } catch {}
        return next;
      });
    },
    [user]
  );

  // Sync saved position if user logs in or profile changes
  useEffect(() => {
    if (user?.id) {
      try {
        const saved = localStorage.getItem(`chatv2_showAll_${user.id}`);
        if (saved !== null) {
          setShowAllState(saved === "true");
        } else if (user.profile === "admin") {
          setShowAllState(true);
        }
      } catch {}
    }
  }, [user?.id, user?.profile]);

  const [tabCounts, setTabCounts] = useState<TabCounts>({
    open: 0,
    pending: 0,
    closed: 0,
    groups: 0,
  });

  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [preselectedContactForNewTicket, setPreselectedContactForNewTicket] = useState<Contact | null>(null);
  const [preselectedContactForSchedule, setPreselectedContactForSchedule] = useState<Contact | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadChatsCount, setUnreadChatsCount] = useState(0);
  const [contactDrawerOpen, setContactDrawerOpen] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [profilePhotoModal, setProfilePhotoModal] = useState<ProfilePhotoModalState | null>(null);
  const profilePhotoModalRef = useRef<ProfilePhotoModalState | null>(null);
  const profilePhotoReqSeqRef = useRef(0);
  const profilePhotoRefreshedContactRef = useRef<number | null>(null);
  useEffect(() => {
    profilePhotoModalRef.current = profilePhotoModal;
  }, [profilePhotoModal]);
  const [pdfModalData, setPdfModalData] = useState<{ url: string; filename: string } | null>(null);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);

  const syncContactProfileUrls = useCallback(
    (contactId: number, profilePicUrl?: string, profileHiresPictureUrl?: string) => {
      const patchContact = (c: Contact): Contact => ({
        ...c,
        profilePicUrl: profilePicUrl !== undefined ? profilePicUrl : c.profilePicUrl,
        profileHiresPictureUrl:
          profileHiresPictureUrl !== undefined ? profileHiresPictureUrl : c.profileHiresPictureUrl,
      });

      setTickets((prev) =>
        prev.map((t) =>
          t.contact && (t.contactId === contactId || t.contact.id === contactId)
            ? { ...t, contact: patchContact(t.contact) }
            : t
        )
      );

      setSelectedTicket((prev) =>
        prev?.contact && (prev.contactId === contactId || prev.contact.id === contactId)
          ? { ...prev, contact: patchContact(prev.contact) }
          : prev
      );

      setSearchResults((prev) =>
        prev
          ? {
              contacts: prev.contacts.map((c) => (c.id === contactId ? patchContact(c) : c)),
              messages: prev.messages.map((m) =>
                m.ticket.contact &&
                (m.ticket.contactId === contactId || m.ticket.contact.id === contactId)
                  ? { ...m, ticket: { ...m.ticket, contact: patchContact(m.ticket.contact) } }
                  : m
              ),
            }
          : prev
      );
    },
    [setSelectedTicket]
  );

  const fetchAndUpgradeProfilePhoto = useCallback(
    async (
      contactId: number,
      reqSeq: number,
      currentDisplaySrc: string | null,
      whatsappId?: number | null,
      forceRefresh = false
    ) => {
      try {
        const { data } = await api.get<{
          id: number;
          profilePicUrl?: string;
          profileHiresPictureUrl?: string;
        }>(`/contacts/${contactId}/profile-picture`, {
          params: {
            ...(whatsappId ? { whatsappId } : {}),
            ...(forceRefresh ? { refresh: true } : {}),
          },
        });

        if (profilePhotoReqSeqRef.current !== reqSeq) return;

        const remotePreview = data?.profilePicUrl || "";
        const remoteHires = data?.profileHiresPictureUrl || "";

        syncContactProfileUrls(contactId, remotePreview, remoteHires);

        const candidates = [remoteHires, remotePreview].filter(
          (url, idx, arr) => Boolean(url) && arr.indexOf(url) === idx
        );

        let resolvedUrl: string | null = null;
        for (const candidate of candidates) {
          if (candidate === currentDisplaySrc && currentDisplaySrc) {
            resolvedUrl = candidate;
            break;
          }
          const loaded = await preloadImageUrl(candidate);
          if (profilePhotoReqSeqRef.current !== reqSeq) return;
          if (loaded) {
            resolvedUrl = candidate;
            break;
          }
        }

        const nextSrc = resolvedUrl || (!forceRefresh ? currentDisplaySrc : null);
        setProfilePhotoModal((prev) =>
          prev && profilePhotoReqSeqRef.current === reqSeq
            ? {
                ...prev,
                src: nextSrc,
                previewSrc: remotePreview || (!forceRefresh ? prev.previewSrc : null) || null,
                loadingHighRes: false,
                notFound: !nextSrc,
              }
            : prev
        );
      } catch {
        if (profilePhotoReqSeqRef.current !== reqSeq) return;
        const fallbackSrc = !forceRefresh ? currentDisplaySrc : null;
        setProfilePhotoModal((prev) =>
          prev && profilePhotoReqSeqRef.current === reqSeq
            ? {
                ...prev,
                src: fallbackSrc,
                loadingHighRes: false,
                notFound: !fallbackSrc,
              }
            : prev
        );
      }
    },
    [syncContactProfileUrls]
  );

  const closeProfilePhoto = useCallback(() => {
    profilePhotoReqSeqRef.current += 1;
    profilePhotoRefreshedContactRef.current = null;
    setProfilePhotoModal(null);
  }, []);

  const openProfilePhoto = useCallback(
    (contact?: Partial<Contact> | null, whatsappId?: number | null) => {
      if (!contact) return;

      const reqSeq = ++profilePhotoReqSeqRef.current;
      profilePhotoRefreshedContactRef.current = null;

      const title = contact.name || contact.number || "Foto de perfil";
      const subtitle =
        contact.name && contact.number && contact.name !== contact.number ? contact.number : undefined;

      const rawPreview = contact.profilePicUrl || null;
      const rawHires = contact.profileHiresPictureUrl || null;
      const hiresExpired = isWhatsAppCdnUrlExpired(rawHires);
      const previewExpired = isWhatsAppCdnUrlExpired(rawPreview);

      const initialSrc =
        (rawHires && !hiresExpired ? rawHires : null) ||
        (rawPreview && !previewExpired ? rawPreview : null) ||
        rawHires ||
        rawPreview ||
        null;

      const needsFetch = Boolean(
        contact.id && (!rawHires || hiresExpired || !rawPreview || previewExpired)
      );

      setProfilePhotoModal({
        contactId: contact.id,
        title,
        subtitle,
        src: initialSrc,
        previewSrc: rawPreview,
        loadingHighRes: needsFetch,
        notFound: !needsFetch && !initialSrc,
        whatsappId: whatsappId ?? null,
      });

      if (needsFetch && contact.id) {
        void fetchAndUpgradeProfilePhoto(
          contact.id,
          reqSeq,
          initialSrc,
          whatsappId,
          hiresExpired || previewExpired
        );
      }
    },
    [fetchAndUpgradeProfilePhoto]
  );

  const retryProfilePhotoRefresh = useCallback(
    (failedSrc: string) => {
      const current = profilePhotoModalRef.current;
      if (!current) return;

      const alternatePreview =
        current.previewSrc &&
        current.previewSrc !== failedSrc &&
        !isWhatsAppCdnUrlExpired(current.previewSrc)
          ? current.previewSrc
          : null;

      if (!current.contactId || profilePhotoRefreshedContactRef.current === current.contactId) {
        setProfilePhotoModal({
          ...current,
          src: alternatePreview,
          loadingHighRes: false,
          notFound: !alternatePreview,
        });
        return;
      }

      profilePhotoRefreshedContactRef.current = current.contactId;
      const reqSeq = ++profilePhotoReqSeqRef.current;

      setProfilePhotoModal({
        ...current,
        src: alternatePreview,
        loadingHighRes: true,
        notFound: false,
      });

      void fetchAndUpgradeProfilePhoto(
        current.contactId,
        reqSeq,
        alternatePreview,
        current.whatsappId,
        true
      );
    },
    [fetchAndUpgradeProfilePhoto]
  );

  // REFS to ensure stable callbacks and eliminate infinite re-render loops
  const queuesRef = useRef<Queue[]>([]);
  const whatsappsRef = useRef<Whatsapp[]>([]);
  const selectedQueueIdsRef = useRef<number[]>([]);
  const tabRef = useRef<TabType>("open");
  const showAllRef = useRef<boolean>(showAll);
  const selectedWhatsappIdRef = useRef<number | null>(null);
  const privateLinesHiddenRef = useRef<boolean>(privateLinesHidden);
  const selectedTicketRef = useRef<Ticket | null>(null);
  const previousTicketIdRef = useRef<number | null>(null);
  const ticketsRef = useRef<Ticket[]>([]);
  const ticketsCursorRef = useRef<{ updatedAt: string; id: number } | null>(null);
  const hasMoreTicketsRef = useRef(false);
  const loadingMoreRef = useRef(false);
  const fetchSeqRef = useRef(0);

  useEffect(() => { ticketsRef.current = tickets; }, [tickets]);
  useEffect(() => { queuesRef.current = queues; }, [queues]);
  useEffect(() => { whatsappsRef.current = whatsapps; }, [whatsapps]);
  useEffect(() => { selectedQueueIdsRef.current = selectedQueueIds; }, [selectedQueueIds]);
  useEffect(() => { tabRef.current = tab; }, [tab]);
  useEffect(() => { showAllRef.current = showAll; }, [showAll]);
  useEffect(() => { selectedWhatsappIdRef.current = selectedWhatsappId; }, [selectedWhatsappId]);
  useEffect(() => { privateLinesHiddenRef.current = privateLinesHidden; }, [privateLinesHidden]);
  useEffect(() => { selectedTicketRef.current = selectedTicket; }, [selectedTicket]);

  // Determine active queue IDs safely from refs or user permissions
  const getQueueIds = useCallback((): number[] => {
    if (selectedQueueIdsRef.current.length > 0) {
      return selectedQueueIdsRef.current;
    }
    // Respect the queues assigned to this user first!
    if (user?.queues && user.queues.length > 0) {
      let uIds = user.queues.map((q) => q.id);
      if (privateLinesHiddenRef.current) {
        uIds = uIds.filter((id) => {
          const q = user.queues?.find((queue) => queue.id === id);
          return !isPrivateName(q?.name);
        });
      }
      return uIds.length > 0 ? uIds : [1];
    }
    if (queuesRef.current.length > 0) {
      let allIds = queuesRef.current.map((q) => q.id);
      if (privateLinesHiddenRef.current) {
        allIds = allIds.filter((id) => {
          const q = queuesRef.current.find((queue) => queue.id === id);
          return !isPrivateName(q?.name);
        });
      }
      return allIds.length > 0 ? allIds : [1];
    }
    return [1];
  }, [user?.queues]);

  const filterTicketsForUser = useCallback(
    (rawList: Ticket[]): Ticket[] => {
      let list = rawList;

      // 1. Filter by connection if selected in dropdown
      const wId = selectedWhatsappIdRef.current;
      if (wId) {
        list = list.filter((t) => t.whatsappId === wId);
      }

      // 2. Validate restricted connection access for this user
      if (user?.id) {
        const allowedWhatsapps = getUserAllowedWhatsappIds(user.id);
        if (allowedWhatsapps && allowedWhatsapps.length > 0) {
          list = list.filter((t) => !t.whatsappId || allowedWhatsapps.includes(t.whatsappId));
        }
      }

      // 3. Trava de Linha e Fila Particular (O CADEADO)
      if (privateLinesHiddenRef.current) {
        list = list.filter((t) => {
          const qName = t.queue?.name || "";
          const wName = t.whatsapp?.name || "";
          return !isPrivateName(qName) && !isWhatsappPrivate(t.whatsappId, wName);
        });
      }

      return list;
    },
    [user?.id]
  );

  // 1. Fetch Tab Counts without triggering re-fetch of tickets
  const fetchTabCounts = useCallback(async () => {
    if (!isAuth) return;
    try {
      const qIds = getQueueIds();
      const baseParams = {
        showAll: showAllRef.current ? "true" : "false",
        queueIds: JSON.stringify(qIds),
      };

      const [openRes, pendingRes] = await Promise.allSettled([
        api.get<{ count: number | null; tickets: Ticket[]; hasMore?: boolean }>("/tickets", {
          params: { ...baseParams, status: "open" },
        }),
        api.get<{ count: number | null; tickets: Ticket[]; hasMore?: boolean }>("/tickets", {
          params: { ...baseParams, status: "pending" },
        }),
      ]);

      const openFiltered =
        openRes.status === "fulfilled"
          ? filterTicketsForUser(openRes.value.data.tickets || []).length
          : 0;
      const pendingFiltered =
        pendingRes.status === "fulfilled"
          ? filterTicketsForUser(pendingRes.value.data.tickets || []).length
          : 0;

      const openCount =
        openRes.status === "fulfilled" ? (openRes.value.data.count ?? openFiltered) : 0;
      const pendingCount =
        pendingRes.status === "fulfilled" ? (pendingRes.value.data.count ?? pendingFiltered) : 0;

      const openMore =
        openRes.status === "fulfilled"
          ? Boolean(openRes.value.data.hasMore ?? (openRes.value.data.tickets?.length || 0) >= 40)
          : false;
      const pendingMore =
        pendingRes.status === "fulfilled"
          ? Boolean(
              pendingRes.value.data.hasMore ?? (pendingRes.value.data.tickets?.length || 0) >= 40
            )
          : false;

      setTabHasMore({ open: openMore, pending: pendingMore });
      setTabCounts((prev) => ({
        ...prev,
        open:
          tabRef.current === "open" && ticketsRef.current.length > openCount
            ? ticketsRef.current.length
            : openCount,
        pending:
          tabRef.current === "pending" && ticketsRef.current.length > pendingCount
            ? ticketsRef.current.length
            : pendingCount,
      }));
    } catch (err) {
      console.error("Error fetching tab counts:", err);
    }
  }, [isAuth, getQueueIds, filterTicketsForUser]);

  // 2. Fetch Tickets for current tab & filters (page 1)
  const fetchTickets = useCallback(async () => {
    if (!isAuth) return;

    const seq = ++fetchSeqRef.current;
    ticketsCursorRef.current = null;
    loadingMoreRef.current = false;
    setLoadingMore(false);

    // Only display full spinner if list is currently empty to prevent UI epilepsy/flickering
    if (ticketsRef.current.length === 0) {
      setLoading(true);
    }

    try {
      const qIds = getQueueIds();
      const currentTab = tabRef.current;
      const currentShowAll = showAllRef.current;

      const params: Record<string, any> = {
        status: currentTab === "groups" ? "open" : currentTab,
        showAll: currentShowAll ? "true" : "false",
        queueIds: JSON.stringify(qIds),
      };

      if (currentTab === "groups") {
        params.groups = "true";
      }

      const { data } = await api.get<{
        tickets: Ticket[];
        count: number | null;
        hasMore?: boolean;
      }>("/tickets", { params });

      if (fetchSeqRef.current !== seq) return;

      const rawList = data.tickets || [];
      const lastRaw = rawList[rawList.length - 1];
      ticketsCursorRef.current = lastRaw
        ? { updatedAt: String(lastRaw.updatedAt), id: lastRaw.id }
        : null;

      const nextHasMore =
        typeof data.hasMore === "boolean" ? data.hasMore : rawList.length >= 40;
      hasMoreTicketsRef.current = nextHasMore;
      setHasMoreTickets(nextHasMore);

      const list = filterTicketsForUser(rawList);

      setTickets(list);
      setSelectedTicket((prev) => {
        if (!prev) return prev;
        const fresh = list.find((t) => t.id === prev.id);
        return fresh ? { ...prev, ...fresh, contact: fresh.contact || prev.contact } : prev;
      });

      setTabCounts((prev) => ({
        ...prev,
        [currentTab]: list.length,
      }));
      if (currentTab === "open" || currentTab === "pending") {
        setTabHasMore((prev) => ({ ...prev, [currentTab]: nextHasMore }));
      }
    } catch (err) {
      console.error("Error fetching tickets:", err);
    } finally {
      if (fetchSeqRef.current === seq) {
        setLoading(false);
      }
    }
  }, [isAuth, getQueueIds, filterTicketsForUser]);

  // 2b. Load older conversations after the last fetched ticket
  const loadMoreTickets = useCallback(async () => {
    if (!isAuth || loadingMoreRef.current || !hasMoreTicketsRef.current || !ticketsCursorRef.current) {
      return;
    }

    const seq = fetchSeqRef.current;
    const cursor = ticketsCursorRef.current;
    loadingMoreRef.current = true;
    setLoadingMore(true);

    try {
      const qIds = getQueueIds();
      const currentTab = tabRef.current;
      const currentShowAll = showAllRef.current;

      const params: Record<string, any> = {
        status: currentTab === "groups" ? "open" : currentTab,
        showAll: currentShowAll ? "true" : "false",
        queueIds: JSON.stringify(qIds),
        nextUpdatedAt: cursor.updatedAt,
        nextTicketId: cursor.id,
      };

      if (currentTab === "groups") {
        params.groups = "true";
      }

      const { data } = await api.get<{
        tickets: Ticket[];
        count: number | null;
        hasMore?: boolean;
      }>("/tickets", { params });

      if (fetchSeqRef.current !== seq) return;

      const rawList = data.tickets || [];
      if (rawList.length === 0) {
        ticketsCursorRef.current = null;
        hasMoreTicketsRef.current = false;
        setHasMoreTickets(false);
        if (currentTab === "open" || currentTab === "pending") {
          setTabHasMore((prev) => ({ ...prev, [currentTab]: false }));
        }
        return;
      }

      const lastRaw = rawList[rawList.length - 1];
      ticketsCursorRef.current = {
        updatedAt: String(lastRaw.updatedAt),
        id: lastRaw.id,
      };

      const nextHasMore =
        typeof data.hasMore === "boolean" ? data.hasMore : rawList.length >= 40;
      hasMoreTicketsRef.current = nextHasMore;
      setHasMoreTickets(nextHasMore);

      const filteredBatch = filterTicketsForUser(rawList);
      const existingIds = new Set(ticketsRef.current.map((t) => t.id));
      const newUniqueCount = filteredBatch.filter((t) => !existingIds.has(t.id)).length;

      if (newUniqueCount > 0) {
        const expectedTotal = ticketsRef.current.length + newUniqueCount;
        setTickets((prev) => {
          const seen = new Set(prev.map((t) => t.id));
          const appended = filteredBatch.filter((t) => !seen.has(t.id));
          return appended.length > 0 ? [...prev, ...appended] : prev;
        });
        setTabCounts((prev) => ({
          ...prev,
          [currentTab]: Math.max(prev[currentTab] || 0, expectedTotal),
        }));
      }

      if (currentTab === "open" || currentTab === "pending") {
        setTabHasMore((prev) => ({ ...prev, [currentTab]: nextHasMore }));
      }
    } catch (err) {
      console.error("Error loading more tickets:", err);
    } finally {
      if (fetchSeqRef.current === seq) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [isAuth, getQueueIds, filterTicketsForUser]);

  // 3. Initial Load: runs ONCE when user authenticates
  useEffect(() => {
    if (!isAuth) return;

    let mounted = true;

    const init = async () => {
      try {
        await syncPrivacySettingsFromBackend();
        const [qRes, wRes] = await Promise.allSettled([
          api.get<Queue[]>("/queue"),
          api.get<Whatsapp[]>("/whatsapp/"),
        ]);

        if (!mounted) return;

        if (qRes.status === "fulfilled") {
          const loadedQueues = qRes.value.data || [];
          setQueues(loadedQueues);
          queuesRef.current = loadedQueues;
        }

        if (wRes.status === "fulfilled") {
          const loadedWhats = wRes.value.data || [];
          setWhatsapps(loadedWhats);
          whatsappsRef.current = loadedWhats;
        }

        // Fetch counts and initial ticket list
        await fetchTabCounts();
        await fetchTickets();

        const cachedSelected = selectedTicketRef.current;
        if (cachedSelected?.id) {
          api
            .get<Ticket>(`/tickets/${cachedSelected.id}`)
            .then(({ data }) => {
              if (!mounted || !data?.id) return;
              setSelectedTicket((prev) =>
                prev && prev.id === data.id
                  ? { ...prev, ...data, contact: data.contact || prev.contact }
                  : prev
              );
            })
            .catch((tErr) => {
              if (tErr?.response?.status === 404) {
                setSelectedTicket(null);
              }
            });
        }
      } catch (err) {
        console.error("Error in initial load:", err);
      }
    };

    init();

    return () => {
      mounted = false;
    };
  }, [isAuth, fetchTabCounts, fetchTickets]);

  // 4. User Interaction Effect: triggers ONLY when user actively changes tab/filters
  useEffect(() => {
    if (isAuth) {
      fetchTickets();
    }
  }, [tab, showAll, selectedQueueIds, selectedWhatsappId, privateLinesHidden, isAuth, fetchTickets]);

  // 5. Two-tiered search (Contacts + Real Message Content)
  useEffect(() => {
    const cleanQuery = searchQuery.trim();
    if (!cleanQuery) {
      setSearchResults(null);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);

    const timer = setTimeout(async () => {
      try {
        const contactsPromise = api.get<Contact[]>("/contacts", {
          params: { searchParam: cleanQuery },
        });

        const messagesPromise = api.get<{ messages: any[] }>("/messages/search", {
          params: { q: cleanQuery, limit: 35 },
        });

        const [contactsRes, messagesRes] = await Promise.allSettled([contactsPromise, messagesPromise]);
        if (cancelled) return;

        const contactsList: Contact[] =
          contactsRes.status === "fulfilled"
            ? (contactsRes.value.data as any).contacts || contactsRes.value.data || []
            : [];

        const rawMessages: any[] =
          messagesRes.status === "fulfilled" ? messagesRes.value.data?.messages || [] : [];

        const messagesMatch = rawMessages
          .filter((m) => {
            if (!m.ticket) return false;
            if (privateLinesHidden) {
              const qName = m.ticket.queue?.name || "";
              const wName = m.ticket.whatsapp?.name || "";
              if (qName.toLowerCase().includes("particular") || wName.toLowerCase().includes("particular")) {
                return false;
              }
            }
            return true;
          })
          .map((m) => ({
            id: String(m.id),
            ticket: m.ticket,
            body: m.body || "",
            createdAt: m.createdAt,
          }));

        setSearchResults({
          contacts: contactsList.slice(0, 20),
          messages: messagesMatch.slice(0, 30),
        });
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, privateLinesHidden]);

  // 6. Stable WebSocket subscription: registered ONCE, does NOT disconnect on tab switch
  useEffect(() => {
    if (!isAuth) return;
    const socket = socketService.getSocket();
    const companyId = localStorage.getItem("companyId");
    if (!socket || !companyId) return;

    socket.emit("joinNotification");
    socket.emit("joinTickets", "open");
    socket.emit("joinTickets", "pending");
    socket.emit("joinTickets", "closed");

    const isTicketAllowed = (ticket?: Ticket): boolean => {
      if (!ticket) return false;

      // 1. Linha/Fila Particular e Cadeado de Proteção
      const qName = ticket.queue?.name || "";
      const wName = ticket.whatsapp?.name || "";
      const isPrivQ = isPrivateName(qName);
      const isPrivW = isWhatsappPrivate(ticket.whatsappId, wName);

      if (privateLinesHiddenRef.current && (isPrivQ || isPrivW)) {
        return false;
      }

      // 2. Permissão de Conexão do Usuário
      if (user?.id) {
        const allowedWhatsapps = getUserAllowedWhatsappIds(user.id);
        if (allowedWhatsapps !== null) {
          if (ticket.whatsappId && !allowedWhatsapps.includes(ticket.whatsappId)) {
            return false;
          }
        } else {
          // Se não há permissão explícita, linha particular NUNCA é permitida
          if (isPrivW) {
            return false;
          }
        }
      }

      // 3. Permissão de Fila (para não-admin)
      if (user?.profile !== "admin" && user?.queues && user.queues.length > 0) {
        if (ticket.queueId) {
          const userHasQueue = user.queues.some((q) => q.id === ticket.queueId);
          if (!userHasQueue) return false;
        }
      }

      // 4. Filtro de Conexão selecionada no dropdown
      const selectedWId = selectedWhatsappIdRef.current;
      if (selectedWId && ticket.whatsappId !== selectedWId) {
        return false;
      }

      return true;
    };

    const onTicketUpdate = (data: { action: string; ticket: Ticket; ticketId?: number }) => {
      if (data.action === "update" && data.ticket) {
        // If ticket is not allowed for current user, purge it from view immediately
        if (!isTicketAllowed(data.ticket)) {
          setTickets((prev) => prev.filter((t) => t.id !== data.ticket.id));
          setSelectedTicket((prev) => (prev && prev.id === data.ticket.id ? null : prev));
          return;
        }

        setTickets((prev) => {
          const index = prev.findIndex((t) => t.id === data.ticket.id);
          const currentTab = tabRef.current;
          if (index !== -1) {
            if (data.ticket.status !== currentTab && currentTab !== "groups") {
              return prev.filter((t) => t.id !== data.ticket.id);
            }
            const updated = [...prev];
            updated[index] = { ...updated[index], ...data.ticket };
            return updated;
          }
          if (data.ticket.status === currentTab) {
            return [data.ticket, ...prev];
          }
          return prev;
        });

        setSelectedTicket((prev) => {
          if (prev && prev.id === data.ticket.id) {
            return { ...prev, ...data.ticket };
          }
          return prev;
        });

        fetchTabCounts();
      }

      if (data.action === "delete" && data.ticketId) {
        setTickets((prev) => prev.filter((t) => t.id !== data.ticketId));
        setSelectedTicket((prev) => (prev && prev.id === data.ticketId ? null : prev));
        fetchTabCounts();
      }
    };

    const onAppMessage = (data: { action: string; message: any; ticket: Ticket }) => {
      if (data.action === "create" && data.ticket) {
        // STRICT PRIVACY CHECK: Drop immediately if unauthorized!
        // No sound, no notification popup, no flashing ticket in list!
        if (!isTicketAllowed(data.ticket)) {
          return;
        }

        // Trigger notification sound and pop-ups for incoming messages
        if (!data.message?.fromMe) {
          const isCurrent = selectedTicketRef.current?.id === data.ticket.id;
          notifyNewMessage({
            ticket: data.ticket,
            message: data.message,
            contact: data.ticket.contact,
            isCurrentTicketOpen: isCurrent,
            privateLinesHidden: privateLinesHiddenRef.current,
          });
        }

        setTickets((prev) => {
          const currentTab = tabRef.current;
          const exists = prev.find((t) => t.id === data.ticket.id);
          if (exists) {
            if (data.ticket.status !== currentTab && currentTab !== "groups") {
              return prev.filter((t) => t.id !== data.ticket.id);
            }
            const filtered = prev.filter((t) => t.id !== data.ticket.id);
            const updated: Ticket = {
              ...exists,
              ...data.ticket,
              lastMessage: data.message?.body || exists.lastMessage,
              unreadMessages: (exists.unreadMessages || 0) + (data.message?.fromMe ? 0 : 1),
              updatedAt: data.message?.createdAt || exists.updatedAt,
            };
            return [updated, ...filtered];
          }
          if (data.ticket.status === currentTab) {
            return [data.ticket, ...prev];
          }
          return prev;
        });

        setSelectedTicket((prev) => {
          if (prev && prev.id === data.ticket.id) {
            return {
              ...prev,
              ...data.ticket,
              contact: data.ticket.contact || prev.contact,
              lastMessage: data.message?.body || prev.lastMessage,
              updatedAt: data.message?.createdAt || prev.updatedAt,
            };
          }
          return prev;
        });

        fetchTabCounts();
      }
    };

    const onPresenceUpdate = (data: { ticketId: number; presence: string }) => {
      if (!data?.ticketId) return;

      const ticketId = data.ticketId;
      const incoming = data.presence;

      setPresences((prev) => {
        const previous = prev[ticketId];
        if (incoming === "available") {
          return {
            ...prev,
            [ticketId]: { presence: "available", updatedAt: Date.now(), wasAvailable: true },
          };
        }
        if (incoming === "unavailable") {
          return {
            ...prev,
            [ticketId]: { presence: "unavailable", updatedAt: Date.now(), wasAvailable: false },
          };
        }
        if (incoming === "paused") {
          return {
            ...prev,
            [ticketId]: {
              presence: previous?.wasAvailable ? "available" : "unavailable",
              updatedAt: Date.now(),
              wasAvailable: previous?.wasAvailable,
            },
          };
        }
        // composing / recording
        return {
          ...prev,
          [ticketId]: {
            presence: incoming,
            updatedAt: Date.now(),
            wasAvailable: previous?.wasAvailable,
          },
        };
      });

      if (incoming === "composing" || incoming === "recording") {
        setTimeout(() => {
          setPresences((prev) => {
            const current = prev[ticketId];
            if (current && (current.presence === "composing" || current.presence === "recording") && Date.now() - current.updatedAt >= 4500) {
              return {
                ...prev,
                [ticketId]: {
                  presence: current.wasAvailable ? "available" : "unavailable",
                  updatedAt: Date.now(),
                  wasAvailable: current.wasAvailable,
                },
              };
            }
            return prev;
          });
        }, 5000);
      } else if (incoming === "available") {
        setTimeout(() => {
          setPresences((prev) => {
            const current = prev[ticketId];
            if (current && current.presence === "available" && Date.now() - current.updatedAt >= 115000) {
              return {
                ...prev,
                [ticketId]: { presence: "unavailable", updatedAt: Date.now(), wasAvailable: false },
              };
            }
            return prev;
          });
        }, 120000);
      }
    };

    const onContactUpdate = (data: { action: string; contact?: Contact; contactId?: number }) => {
      if (data.action === "update" && data.contact) {
        const updatedContact = data.contact;
        setTickets((prev) =>
          prev.map((t) =>
            t.contactId === updatedContact.id
              ? { ...t, contact: { ...t.contact, ...updatedContact } }
              : t
          )
        );
        setSelectedTicket((prev) =>
          prev && prev.contactId === updatedContact.id
            ? { ...prev, contact: { ...prev.contact, ...updatedContact } }
            : prev
        );
      }

      if (data.action === "delete" && data.contactId) {
        const deletedId = Number(data.contactId);
        const currentSelected = selectedTicketRef.current;
        if (currentSelected?.contactId === deletedId && currentSelected.id) {
          api
            .get<Ticket>(`/tickets/${currentSelected.id}`)
            .then(({ data: fresh }) => {
              if (fresh?.id) {
                setSelectedTicket((prev) =>
                  prev && prev.id === fresh.id
                    ? { ...prev, ...fresh, contact: fresh.contact || prev.contact }
                    : prev
                );
              }
            })
            .catch(() => {});
        }
        fetchTickets();
      }
    };

    socket.on(`company-${companyId}-ticket`, onTicketUpdate);
    socket.on(`company-${companyId}-appMessage`, onAppMessage);
    socket.on(`company-${companyId}-presence`, onPresenceUpdate);
    socket.on(`company-${companyId}-contact`, onContactUpdate);

    let hasConnectedOnce = socket.connected;
    let lastHiddenAt = 0;

    const onSocketReconnect = () => {
      socket.emit("joinNotification");
      socket.emit("joinTickets", "open");
      socket.emit("joinTickets", "pending");
      socket.emit("joinTickets", "closed");
      if (hasConnectedOnce) {
        fetchTickets();
        fetchTabCounts();
      }
      hasConnectedOnce = true;
    };

    const onVisibilityOrOnline = () => {
      if (document.visibilityState === "hidden") {
        lastHiddenAt = Date.now();
        return;
      }
      const wasDisconnected = !socket.connected;
      socketService.ensureConnected();
      const hiddenDuration = lastHiddenAt ? Date.now() - lastHiddenAt : 0;
      if (wasDisconnected || hiddenDuration > 15000) {
        lastHiddenAt = 0;
        fetchTickets();
        fetchTabCounts();
      }
    };

    socket.on("connect", onSocketReconnect);
    document.addEventListener("visibilitychange", onVisibilityOrOnline);
    window.addEventListener("online", onVisibilityOrOnline);

    return () => {
      socket.off("connect", onSocketReconnect);
      document.removeEventListener("visibilitychange", onVisibilityOrOnline);
      window.removeEventListener("online", onVisibilityOrOnline);
      socket.off(`company-${companyId}-ticket`, onTicketUpdate);
      socket.off(`company-${companyId}-appMessage`, onAppMessage);
      socket.off(`company-${companyId}-presence`, onPresenceUpdate);
      socket.off(`company-${companyId}-contact`, onContactUpdate);
    };
  }, [isAuth, fetchTabCounts, fetchTickets]);

  const refreshUnreadChats = useCallback(async () => {
    if (!isAuth || !user?.id) return;
    try {
      const { data } = await api.get<any>("/chats/", { params: { pageNumber: 1 } });
      const records = data?.records || [];
      let total = 0;
      for (const chat of records) {
        for (const cu of chat.users || []) {
          if (cu.userId === user.id) {
            total += Number(cu.unreads || 0);
          }
        }
      }
      setUnreadChatsCount(total);
    } catch {
      // Ignore quietly if chats table/endpoint empty
    }
  }, [isAuth, user?.id]);

  useEffect(() => {
    refreshUnreadChats();
  }, [refreshUnreadChats]);

  useEffect(() => {
    if (!isAuth || !user?.id) return;
    const socket = socketService.getSocket();
    const companyId = localStorage.getItem("companyId");
    if (!socket || !companyId) return;

    const onChatUpdate = () => {
      refreshUnreadChats();
    };
    socket.on(`company-${companyId}-chat`, onChatUpdate);
    return () => {
      socket.off(`company-${companyId}-chat`, onChatUpdate);
    };
  }, [isAuth, user?.id, refreshUnreadChats]);

  // Track chatbox join/leave when active ticket changes (also triggers WhatsApp presenceSubscribe)
  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    const previousId = previousTicketIdRef.current;
    if (previousId && previousId !== selectedTicket?.id) {
      socket.emit("leaveChatBox", String(previousId));
    }

    if (selectedTicket?.id) {
      const currentId = String(selectedTicket.id);
      socket.emit("joinChatBox", currentId);
      previousTicketIdRef.current = selectedTicket.id;

      // Re-subscribe on socket reconnect or every 50s while ticket is open so online status stays live
      const onReconnect = () => {
        socket.emit("joinChatBox", currentId);
      };
      socket.on("connect", onReconnect);

      const refreshInterval = setInterval(() => {
        if (socket.connected) {
          socket.emit("joinChatBox", currentId);
        }
      }, 50000);

      return () => {
        socket.off("connect", onReconnect);
        clearInterval(refreshInterval);
      };
    } else {
      previousTicketIdRef.current = null;
    }
  }, [selectedTicket?.id, isAuth]);

  // 7. Ticket Actions
  const acceptTicket = async (ticketId: number) => {
    try {
      const { data: updatedTicket } = await api.put<Ticket>(`/tickets/${ticketId}`, {
        status: "open",
        userId: user?.id,
      });
      setSelectedTicket(updatedTicket);
      setTab("open");
      await fetchTickets();
      fetchTabCounts();
    } catch (err) {
      console.error("Error accepting ticket:", err);
      throw err;
    }
  };

  const reopenTicket = async (ticketId: number): Promise<Ticket> => {
    try {
      const targetTicket = tickets.find((t) => t.id === ticketId) || selectedTicket;
      const { data: updatedTicket } = await api.put<Ticket>(`/tickets/${ticketId}`, {
        status: "open",
        userId: user?.id,
        queueId: targetTicket?.queueId,
        whatsappId: targetTicket?.whatsappId,
      });
      setSelectedTicket(updatedTicket);
      await fetchTickets();
      fetchTabCounts();
      return updatedTicket;
    } catch (err) {
      console.error("Error reopening ticket:", err);
      throw err;
    }
  };

  const startNewTicketWithContact = (contact: Contact) => {
    setPreselectedContactForNewTicket(contact);
    setActiveModal("newTicket");
  };

  const startScheduleWithContact = (contact: Contact) => {
    setPreselectedContactForSchedule(contact);
    setActiveModal("schedules");
  };

  const returnToQueue = async (ticketId: number) => {
    try {
      await api.put(`/tickets/${ticketId}`, {
        status: "pending",
        userId: null,
      });
      setSelectedTicket(null);
      await fetchTickets();
      fetchTabCounts();
    } catch (err) {
      console.error("Error returning ticket to queue:", err);
      throw err;
    }
  };

  const transferTicket = async (
    ticketId: number,
    data: { queueId?: number | null; userId?: number | null }
  ) => {
    try {
      const { data: updatedTicket } = await api.put<Ticket>(`/tickets/${ticketId}`, {
        queueId: data.queueId !== undefined ? data.queueId : undefined,
        userId: data.userId !== undefined ? data.userId : undefined,
        status: data.userId ? "open" : "pending",
      });
      setSelectedTicket(updatedTicket);
      setActiveModal(null);
      await fetchTickets();
      fetchTabCounts();
    } catch (err) {
      console.error("Error transferring ticket:", err);
      throw err;
    }
  };

  const resolveTicket = async (ticketId: number) => {
    try {
      await api.put(`/tickets/${ticketId}`, {
        status: "closed",
        userId: user?.id,
      });

      const currentIndex = tickets.findIndex((t) => t.id === ticketId);
      const remaining = tickets.filter((t) => t.id !== ticketId);
      setTickets(remaining);

      if (selectedTicket?.id === ticketId) {
        if (remaining.length > 0) {
          const nextTicket = remaining[Math.min(currentIndex, remaining.length - 1)];
          setSelectedTicket(nextTicket);
        } else {
          setSelectedTicket(null);
        }
      }
      fetchTabCounts();
    } catch (err) {
      console.error("Error resolving ticket:", err);
      throw err;
    }
  };

  const syncTicketTags = async (ticketId: number, tagIds: number[]) => {
    try {
      await api.post("/tags/sync", {
        ticketId,
        tags: tagIds,
      });
      if (selectedTicket && selectedTicket.id === ticketId) {
        const { data: refreshed } = await api.get<Ticket>(`/tickets/${ticketId}`);
        setSelectedTicket(refreshed);
      }
    } catch (err) {
      console.error("Error syncing tags:", err);
      throw err;
    }
  };

  const activateTicketView = (targetTicket: Ticket) => {
    setTab(targetTicket.status === "pending" ? "pending" : "open");
    setSelectedTicket(targetTicket);
    setSearchQuery("");
    setSearchResults(null);
    setActiveModal(null);
    setTimeout(() => {
      const textarea = document.querySelector("textarea") as HTMLTextAreaElement;
      textarea?.focus();
      const chatContainer = document.getElementById("chat-messages-container");
      if (chatContainer) {
        chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" });
      }
    }, 120);
  };

  const openOrCreateTicket = async (contactInfo: {
    name: string;
    number: string;
    id?: number;
    queueId?: number;
    whatsappId?: number;
  }) => {
    const rawNumber = contactInfo.number || "";
    const cleanDigits = normalizeOutgoingPhoneInput(rawNumber);
    let contactId = contactInfo.id;
    const qIds = getQueueIds();

    try {
      // 1. If we don't have contactId, find or insert contact
      if (!contactId && (cleanDigits || contactInfo.name)) {
        try {
          const { data: contact } = await api.post<Contact>("/contacts/findOrInsert", {
            name: contactInfo.name || cleanDigits,
            number: cleanDigits,
            whatsappId: contactInfo.whatsappId || selectedWhatsappId || undefined,
          });
          contactId = contact.id;
        } catch (cErr: any) {
          console.warn("Could not findOrInsert contact:", cErr);
          const status = cErr?.response?.status;
          if (status === 400 || status === 404) {
            throw cErr;
          }
        }
      }

      // 2. Check in-memory tickets first (respecting target whatsapp connection if specified)
      const targetWhatsappId = contactInfo.whatsappId || undefined;
      const existingInState = tickets.find((t) => {
        if (targetWhatsappId && t.whatsappId !== targetWhatsappId) return false;
        if (contactId && t.contactId === contactId) return true;
        if (cleanDigits && t.contact?.number) {
          return isSamePhoneNumber(cleanDigits, t.contact.number);
        }
        return false;
      });

      if (existingInState) {
        activateTicketView(existingInState);
        return existingInState;
      }

      // 3. Check server for existing tickets and inspect contact history
      let detectedWhatsappId = contactInfo.whatsappId;
      let detectedQueueId = contactInfo.queueId;

      if (contactId) {
        try {
          const { data: searchData } = await api.get<{ tickets: Ticket[] }>("/tickets", {
            params: {
              contactId,
              showAll: "true",
            },
          });
          const contactTickets = searchData.tickets || [];

          // 3a. If contact already has an open or pending ticket on this connection, activate and return it
          const active = contactTickets.find(
            (t) =>
              (t.status === "open" || t.status === "pending") &&
              (!targetWhatsappId || t.whatsappId === targetWhatsappId)
          );
          if (active) {
            activateTicketView(active);
            return active;
          }

          // 3b. If no active ticket, preserve origin connection and queue from previous tickets
          if (contactTickets.length > 0) {
            const sorted = [...contactTickets].sort((a, b) => b.id - a.id);
            const lastTicket = sorted[0];
            if (!detectedWhatsappId && lastTicket.whatsappId) {
              detectedWhatsappId = lastTicket.whatsappId;
            }
            if (!detectedQueueId && lastTicket.queueId) {
              detectedQueueId = lastTicket.queueId;
            }
          }
        } catch (sErr) {
          console.warn("Could not check existing tickets by contactId:", sErr);
        }
      }

      if (cleanDigits && (!detectedWhatsappId || !detectedQueueId)) {
        try {
          const searchParam = cleanDigits.length >= 8 ? cleanDigits.slice(-8) : cleanDigits;
          const { data: searchData } = await api.get<{ tickets: Ticket[] }>("/tickets", {
            params: {
              searchParam,
              showAll: "true",
            },
          });
          const contactTickets = searchData.tickets || [];
          const active = contactTickets.find(
            (t) =>
              (t.status === "open" || t.status === "pending") &&
              (!targetWhatsappId || t.whatsappId === targetWhatsappId) &&
              (isSamePhoneNumber(cleanDigits, t.contact?.number) || (contactId && t.contactId === contactId))
          );
          if (active) {
            activateTicketView(active);
            return active;
          }

          if (contactTickets.length > 0) {
            const sorted = [...contactTickets].sort((a, b) => b.id - a.id);
            const lastTicket = sorted[0];
            if (!detectedWhatsappId && lastTicket.whatsappId) {
              detectedWhatsappId = lastTicket.whatsappId;
            }
            if (!detectedQueueId && lastTicket.queueId) {
              detectedQueueId = lastTicket.queueId;
            }
          }
        } catch (sErr) {
          console.warn("Could not search existing tickets by cleanDigits:", sErr);
        }
      }

      // 4. Create ticket on origin queue and origin whatsapp connection
      const finalQueueId =
        detectedQueueId || (queuesRef.current.length > 0 ? queuesRef.current[0].id : 1);
      const finalWhatsappId =
        detectedWhatsappId || selectedWhatsappId || undefined;

      const { data: ticket } = await api.post<Ticket>("/tickets", {
        contactId,
        status: "open",
        userId: user?.id,
        queueId: finalQueueId,
        whatsappId: finalWhatsappId,
      });

      activateTicketView(ticket);
      await fetchTickets();
      fetchTabCounts();
      return ticket;
    } catch (err: any) {
      console.error("Error opening or creating ticket:", err);
      const errCode = err?.response?.data?.message || err?.response?.data?.error;
      if (errCode === "ERR_CHECK_NUMBER" || errCode === "ERR_WAPP_INVALID_CONTACT") {
        throw err;
      }
      if (err.response?.data?.ticket) {
        const existingTicket = err.response.data.ticket;
        activateTicketView(existingTicket);
        return existingTicket;
      }

      // If backend threw collision or error, locate and open the existing ticket
      try {
        const searchParam = cleanDigits.length >= 8 ? cleanDigits.slice(-8) : (cleanDigits || contactInfo.name);
        const { data: searchData } = await api.get<{ tickets: Ticket[] }>("/tickets", {
          params: {
            searchParam,
            showAll: "true",
            notClosed: "true",
            queueIds: JSON.stringify(qIds),
          },
        });
        const found =
          (searchData.tickets || []).find(
            (t) =>
              (contactId && t.contactId === contactId) ||
              (cleanDigits && isSamePhoneNumber(cleanDigits, t.contact?.number))
          ) || (searchData.tickets || [])[0];

        if (found) {
          activateTicketView(found);
          return found;
        }
      } catch (sErr) {
        console.warn("Could not find existing ticket after collision:", sErr);
      }
      return null;
    }
  };

  const refreshAll = useCallback(async () => {
    try {
      const [qRes, wRes] = await Promise.allSettled([
        api.get<Queue[]>("/queue"),
        api.get<Whatsapp[]>("/whatsapp/"),
      ]);

      if (qRes.status === "fulfilled") {
        setQueues(qRes.value.data || []);
      }
      if (wRes.status === "fulfilled") {
        setWhatsapps(wRes.value.data || []);
      }
      await fetchTabCounts();
      await fetchTickets();
    } catch (err) {
      console.error("Error refreshing all:", err);
    }
  }, [fetchTabCounts, fetchTickets]);

  return (
    <TicketsContext.Provider
      value={{
        tickets,
        loading,
        loadingMore,
        hasMoreTickets,
        selectedTicket,
        setSelectedTicket,
        tab,
        setTab,
        tabCounts,
        tabHasMore,
        searchQuery,
        setSearchQuery,
        searchResults,
        searching,
        targetMessageId,
        setTargetMessageId,
        jumpToMessage,
        whatsapps,
        selectedWhatsappId,
        setSelectedWhatsappId,
        queues,
        selectedQueueIds,
        setSelectedQueueIds,
        showAll,
        setShowAll,
        activeModal,
        setActiveModal,
        contactDrawerOpen,
        setContactDrawerOpen,
        zoomedImage,
        setZoomedImage,
        profilePhotoModal,
        openProfilePhoto,
        closeProfilePhoto,
        retryProfilePhotoRefresh,
        pdfModalData,
        setPdfModalData,
        droppedFiles,
        setDroppedFiles,
        presences,
        preselectedContactForNewTicket,
        setPreselectedContactForNewTicket,
        startNewTicketWithContact,
        preselectedContactForSchedule,
        setPreselectedContactForSchedule,
        startScheduleWithContact,
        mobileMenuOpen,
        setMobileMenuOpen,
        unreadChatsCount,
        refreshUnreadChats,
        acceptTicket,
        reopenTicket,
        returnToQueue,
        transferTicket,
        resolveTicket,
        syncTicketTags,
        openOrCreateTicket,
        fetchTickets,
        loadMoreTickets,
        refreshAll,
      }}
    >
      {children}
    </TicketsContext.Provider>
  );
};

export const useTickets = () => useContext(TicketsContext);
