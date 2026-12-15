import React, { useState, useRef, useEffect } from "react";
import SidebarHeader from "./SidebarHeader";
import TabsBar from "./TabsBar";
import SearchBar from "./SearchBar";
import TicketListItem from "./TicketListItem";
import { useTickets } from "../../context/TicketsContext";
import {
  MessageSquare,
  Loader2,
  Search,
  Smartphone,
  LayoutGrid,
  Users,
  MessagesSquare,
  CalendarClock,
} from "lucide-react";
import { ChatPeekModal } from "../common/ChatPeekModal";
import type { Ticket } from "../../types";

function highlightText(text: string, query: string): React.ReactNode {
  if (!text || !query.trim()) return text;
  const q = query.trim();
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const normText = normalize(text);
  const normQuery = normalize(q);
  if (!normQuery) return text;

  const idx = normText.indexOf(normQuery);
  if (idx === -1) return text;

  // Slice around match if very long message
  const start = Math.max(0, idx - 35);
  const end = Math.min(text.length, idx + normQuery.length + 75);
  const prefix = start > 0 ? "..." : "";
  const suffix = end < text.length ? "..." : "";

  const before = text.slice(start, idx);
  const match = text.slice(idx, idx + normQuery.length);
  const after = text.slice(idx + normQuery.length, end);

  return (
    <>
      {prefix}
      {before}
      <mark className="bg-whatsapp-green/25 text-whatsapp-green dark:text-[#25d366] font-semibold rounded px-0.5">
        {match}
      </mark>
      {after}
      {suffix}
    </>
  );
}

export const Sidebar: React.FC = () => {
  const {
    tickets,
    loading,
    loadingMore,
    hasMoreTickets,
    loadMoreTickets,
    tab,
    selectedTicket,
    setSelectedTicket,
    searchQuery,
    searchResults,
    searching,
    openOrCreateTicket,
    jumpToMessage,
    resolveTicket,
    activeModal,
    setActiveModal,
    setMobileMenuOpen,
    tabCounts,
    unreadChatsCount,
    whatsapps,
    openProfilePhoto,
  } = useTickets();

  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listScrollRef.current) {
      listScrollRef.current.scrollTop = 0;
    }
  }, [tab]);

  useEffect(() => {
    if (searchQuery.trim() || !hasMoreTickets || loading || loadingMore) return;
    const root = listScrollRef.current;
    const sentinel = loadMoreSentinelRef.current;
    if (!root || !sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadMoreTickets();
        }
      },
      {
        root,
        rootMargin: "160px",
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreTickets, loading, loadingMore, loadMoreTickets, searchQuery, tickets.length]);

  const handleListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (searchQuery.trim() || !hasMoreTickets || loading || loadingMore) return;
    const el = e.currentTarget;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 160) {
      void loadMoreTickets();
    }
  };

  const hasConnectionWarning = whatsapps.some(
    (w) =>
      w.status === "qrcode" ||
      w.status === "PAIRING" ||
      w.status === "DISCONNECTED" ||
      w.status === "TIMEOUT"
  );

  const [peekTicket, setPeekTicket] = useState<Ticket | null>(null);

  return (
    <div className="w-full md:w-[360px] lg:w-[380px] h-full flex flex-col bg-whatsapp-light-panel dark:bg-whatsapp-dark-panel border-r border-whatsapp-light-border dark:border-whatsapp-dark-border shrink-0 select-none">
      <SidebarHeader />
      <SearchBar />
      {!searchQuery && <TabsBar />}

      {/* Peek Sneak Preview Modal */}
      <ChatPeekModal
        ticket={peekTicket}
        onClose={() => setPeekTicket(null)}
        onOpenFullChat={(ticket) => setSelectedTicket(ticket)}
        onResolveTicket={(ticket) => resolveTicket(ticket.id)}
      />

      <div
        ref={listScrollRef}
        onScroll={handleListScroll}
        className="flex-1 overflow-y-auto"
      >
        {loading && tickets.length === 0 && !searchQuery ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400">
            <Loader2 className="animate-spin mb-2" size={24} />
            <span className="text-xs">Carregando atendimentos...</span>
          </div>
        ) : searchQuery.trim() ? (
          searching && !searchResults ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400">
              <Loader2 className="animate-spin mb-2 text-whatsapp-green" size={22} />
              <span className="text-xs">Pesquisando contatos e mensagens...</span>
            </div>
          ) : searchResults ? (
            <div className="p-2 space-y-4">
              {searching && (
                <div className="flex items-center gap-1.5 px-2 text-[11px] text-whatsapp-green">
                  <Loader2 className="animate-spin" size={12} />
                  <span>Atualizando resultados...</span>
                </div>
              )}

              <div>
                <div className="px-2 py-1 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                  Contatos ({searchResults.contacts.length})
                </div>
                {searchResults.contacts.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-gray-400">Nenhum contato encontrado.</div>
                ) : (
                  searchResults.contacts.map((contact) => {
                    const avatarSrc = contact.profilePicUrl || contact.profileHiresPictureUrl;
                    return (
                    <div
                      key={contact.id}
                      onClick={() => openOrCreateTicket(contact)}
                      className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-whatsapp-light-hover dark:hover:bg-whatsapp-dark-hover cursor-pointer transition"
                    >
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          openProfilePhoto(contact);
                        }}
                        title="Visualizar foto de perfil"
                        className="relative w-9 h-9 rounded-full bg-whatsapp-green/20 text-whatsapp-green font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden cursor-pointer hover:ring-2 hover:ring-whatsapp-green transition"
                      >
                        <span>{(contact.name || contact.number || "?").slice(0, 2).toUpperCase()}</span>
                        {avatarSrc && (
                          <img
                            src={avatarSrc}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-semibold text-whatsapp-light-text dark:text-whatsapp-dark-text truncate">
                          {highlightText(contact.name || contact.number, searchQuery)}
                        </span>
                        <span className="text-[11px] text-gray-400 font-mono">
                          {highlightText(contact.number || "", searchQuery)}
                        </span>
                      </div>
                    </div>
                    );
                  })
                )}
              </div>

              <div>
                <div className="px-2 py-1 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                  Mensagens ({searchResults.messages.length})
                </div>
                {searchResults.messages.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-gray-400">Nenhuma mensagem encontrada.</div>
                ) : (
                  searchResults.messages.map((match) => (
                    <div
                      key={match.id}
                      onClick={() => jumpToMessage(match.ticket, match.id)}
                      className="flex flex-col p-2.5 rounded-lg hover:bg-whatsapp-light-hover dark:hover:bg-whatsapp-dark-hover cursor-pointer transition border-b border-whatsapp-light-border/40 dark:border-whatsapp-dark-border/40"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-whatsapp-light-text dark:text-whatsapp-dark-text mb-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="truncate">
                            {match.ticket.contact?.name || match.ticket.contact?.number}
                          </span>
                          {match.ticket.whatsapp?.name && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-gray-100 dark:bg-[#2a3942] text-[9px] text-gray-500 dark:text-gray-300 font-normal shrink-0">
                              <Smartphone size={9} className="text-whatsapp-green" />
                              {match.ticket.whatsapp.name}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-400 font-normal shrink-0">
                          {new Date(match.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 break-words">
                        {highlightText(match.body, searchQuery)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400">
              <Search size={24} className="mb-2 opacity-40" />
              <span className="text-xs">Digite para pesquisar...</span>
            </div>
          )
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-56 text-gray-400 px-6 text-center">
            <MessageSquare size={36} className="mb-2 opacity-30" />
            <span className="text-xs font-medium">Nenhum atendimento nesta fila.</span>
            <span className="text-[11px] text-gray-400 mt-0.5">
              Novas mensagens recebidas aparecerão aqui em tempo real.
            </span>
          </div>
        ) : (
          <>
            {tickets.map((ticket) => (
              <TicketListItem
                key={ticket.id}
                ticket={ticket}
                isSelected={selectedTicket?.id === ticket.id}
                onSelect={() => setSelectedTicket(ticket)}
                onPeek={(t) => setPeekTicket(t)}
                onResolve={(t) => resolveTicket(t.id)}
              />
            ))}

            {/* Infinite scroll sentinel & status footer */}
            <div ref={loadMoreSentinelRef} className="py-3 px-4 flex justify-center">
              {loadingMore ? (
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <Loader2 size={14} className="animate-spin text-whatsapp-green" />
                  <span>Carregando conversas mais antigas...</span>
                </div>
              ) : hasMoreTickets ? (
                <button
                  type="button"
                  onClick={() => void loadMoreTickets()}
                  className="text-xs font-medium text-whatsapp-green hover:underline cursor-pointer"
                >
                  Carregar conversas mais antigas
                </button>
              ) : tickets.length > 40 ? (
                <span className="text-[11px] text-gray-400 dark:text-gray-500">
                  Fim da lista • {tickets.length} conversas carregadas
                </span>
              ) : null}
            </div>
          </>
        )}
      </div>

      {/* Mobile WhatsApp-style Bottom Navigation Bar (< sm: 640px) */}
      <nav className="sm:hidden flex items-center justify-around px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] bg-whatsapp-light-panel dark:bg-whatsapp-dark-panel border-t border-whatsapp-light-border dark:border-whatsapp-dark-border shrink-0">
        <button
          type="button"
          onClick={() => setActiveModal(null)}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold relative ${
            activeModal === null ? "text-whatsapp-green" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          <MessageSquare size={18} />
          <span>Conversas</span>
          {tabCounts.open > 0 && (
            <span className="absolute top-0.5 right-2 px-1 min-w-4 h-3.5 rounded-full bg-whatsapp-green text-white text-[9px] font-bold flex items-center justify-center">
              {tabCounts.open > 99 ? "99+" : tabCounts.open}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveModal("chats")}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold relative ${
            activeModal === "chats" ? "text-whatsapp-green" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          <MessagesSquare size={18} />
          <span>Equipe</span>
          {unreadChatsCount > 0 && (
            <span className="absolute top-0.5 right-2 px-1 min-w-4 h-3.5 rounded-full bg-whatsapp-green text-white text-[9px] font-bold flex items-center justify-center">
              {unreadChatsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveModal("schedules")}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold ${
            activeModal === "schedules" ? "text-whatsapp-green" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          <CalendarClock size={18} />
          <span>Agenda</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal("contacts")}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold ${
            activeModal === "contacts" ? "text-whatsapp-green" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          <Users size={18} />
          <span>Contatos</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold text-gray-500 dark:text-gray-400 relative"
        >
          <LayoutGrid size={18} />
          <span>Menus</span>
          {hasConnectionWarning && (
            <span className="absolute top-0.5 right-2.5 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          )}
        </button>
      </nav>
    </div>
  );
};

export default Sidebar;
