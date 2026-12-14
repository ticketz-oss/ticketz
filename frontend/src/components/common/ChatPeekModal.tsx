import React, { useEffect, useState, useRef } from "react";
import { X, Eye, MessageCircle, Loader2, ArrowRight, XCircle } from "lucide-react";
import api, { getBackendUrl } from "../../services/api";
import { ImageLightboxModal } from "./ImageLightboxModal";
import { PdfViewerModal } from "./PdfViewerModal";
import { useEscapeKey } from "./useEscapeKey";
import { loadContactMessagesHistory } from "../../services/contactHistoryService";
import { useTickets } from "../../context/TicketsContext";
import MessageItem from "../chat/MessageItem";
import { buildReactionAuthorsMap, getBubbleReactions } from "../../utils/reactions";
import {
  filterVisibleMessages,
  getAlbumParentId,
  getDateKey,
  getDateSeparatorLabel,
  groupMediaMessages,
} from "../../utils/messageGrouping";
import type { Ticket, Message } from "../../types";

interface ChatPeekModalProps {
  ticket: Ticket | null;
  onClose: () => void;
  onOpenFullChat: (ticket: Ticket) => void;
  onResolveTicket?: (ticket: Ticket) => void;
}

export const ChatPeekModal: React.FC<ChatPeekModalProps> = ({
  ticket,
  onClose,
  onOpenFullChat,
  onResolveTicket,
}) => {
  const { queues, openProfilePhoto, profilePhotoModal } = useTickets();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [zoomedState, setZoomedState] = useState<{ ticketId: number; url: string } | null>(null);
  const [pdfState, setPdfState] = useState<{
    ticketId: number;
    url: string;
    filename: string;
  } | null>(null);
  const [erroredUrl, setErroredUrl] = useState<string | null>(null);
  const [floatingDateLabel, setFloatingDateLabel] = useState<string>("");
  const [isScrollingDate, setIsScrollingDate] = useState<boolean>(false);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const scrollDateTimeoutRef = useRef<number | null>(null);
  const backendUrl = getBackendUrl();

  const avatarSrc = ticket?.contact?.profilePicUrl || ticket?.contact?.profileHiresPictureUrl;
  const imgError = Boolean(avatarSrc && erroredUrl === avatarSrc);
  const zoomedPic = zoomedState && ticket?.id === zoomedState.ticketId ? zoomedState.url : null;
  const pdfModalData = pdfState && ticket?.id === pdfState.ticketId ? pdfState : null;

  // Escape priority: inner lightboxes (profile/image/PDF) handle ESC first via their own capture listeners.
  useEscapeKey(
    onClose,
    Boolean(ticket) && !zoomedPic && !pdfModalData && !profilePhotoModal
  );

  useEffect(() => {
    return () => {
      if (scrollDateTimeoutRef.current) {
        window.clearTimeout(scrollDateTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setForbidden(false);
    setFloatingDateLabel("");
    setIsScrollingDate(false);
    if (!ticket?.id) {
      setMessages([]);
      return;
    }

    let isMounted = true;
    setLoading(true);

    // CRITICAL: markAsRead: "false" ensures Baileys/WhatsApp never sends blue ticks or marks as read!
    // 1. Load current ticket messages immediately
    api
      .get<any>(`/messages/${ticket.id}`, {
        params: { markAsRead: "false" },
      })
      .then(({ data }) => {
        if (isMounted) {
          setForbidden(false);
          const list = Array.isArray(data) ? data : data.messages || [];
          setMessages(list);
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
          }, 40);
        }
      })
      .catch((err) => {
        if (isMounted && err?.response?.status === 403) {
          setForbidden(true);
          setMessages([]);
        } else {
          console.error("Error peeking ticket messages:", err);
        }
      });

    // 2. Load complete contact history across all previous tickets without marking as read
    loadContactMessagesHistory(
      ticket,
      false,
      queues.map((q) => q.id)
    )
      .then((fullList) => {
        if (isMounted && fullList.length > 0) {
          setMessages(fullList);
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
          }, 40);
        }
      })
      .catch((err) => {
        console.warn("Error loading contact history in peek:", err);
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [ticket?.id]);

  if (!ticket) return null;

  const contactName = ticket.contact?.name || ticket.contact?.number || "Contato";
  const contactNumber = ticket.contact?.number || "";

  const getMediaUrl = (url?: string) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    const base = backendUrl.startsWith("http") ? `${backendUrl}/public` : `/backend/public`;
    return `${base}/${url}`;
  };

  const visibleMessages = filterVisibleMessages(messages);
  const groupedMessages = groupMediaMessages(visibleMessages);
  const reactionAuthorsMap = buildReactionAuthorsMap(messages, {});

  const handleTimelineScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const containerRect = container.getBoundingClientRect();
    const msgElements = container.querySelectorAll("[data-msg-date]");
    let activeDate: string | null = null;

    for (let i = 0; i < msgElements.length; i++) {
      const el = msgElements[i];
      const rect = el.getBoundingClientRect();
      if (rect.bottom >= containerRect.top + 35) {
        activeDate = el.getAttribute("data-msg-date");
        break;
      }
    }

    if (activeDate) {
      const label = getDateSeparatorLabel(activeDate);
      if (label) {
        setFloatingDateLabel(label);
      }
    }

    setIsScrollingDate(true);
    if (scrollDateTimeoutRef.current) window.clearTimeout(scrollDateTimeoutRef.current);
    scrollDateTimeoutRef.current = window.setTimeout(() => {
      setIsScrollingDate(false);
    }, 1500);
  };

  const handleScrollToQuoted = (targetId: string) => {
    const root = timelineRef.current;
    if (!root) return;
    const target = root.querySelector(`#msg-${CSS.escape(targetId)}`) as HTMLElement | null;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.classList.add("highlight-quote-flash");
      window.setTimeout(() => target.classList.remove("highlight-quote-flash"), 700);
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Prévia da conversa com ${contactName}`}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs overscroll-contain flex items-center justify-center p-2.5 sm:p-4 animate-fadeIn"
        onClick={onClose}
      >
        <div
          className="w-full max-w-2xl bg-white dark:bg-[#111b21] rounded-2xl shadow-2xl border border-gray-200 dark:border-[#222e35] flex flex-col overflow-hidden max-h-[88vh] animate-scaleUp"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-4 py-3 bg-[#f0f2f5] dark:bg-[#202c33] border-b border-gray-200 dark:border-[#2a3942] flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="relative cursor-pointer group shrink-0"
                onClick={(e) => {
                  if (ticket.contact) {
                    e.stopPropagation();
                    openProfilePhoto(ticket.contact, ticket.whatsappId);
                  }
                }}
                title={ticket.contact ? "Clique para ampliar foto de perfil" : ""}
              >
                {(ticket.contact?.profilePicUrl || ticket.contact?.profileHiresPictureUrl) &&
                !imgError ? (
                  <img
                    src={avatarSrc}
                    alt={contactName}
                    onError={() => setErroredUrl(avatarSrc || null)}
                    className="w-10 h-10 rounded-full object-cover group-hover:ring-2 group-hover:ring-whatsapp-green transition"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-whatsapp-green/20 text-whatsapp-green font-bold flex items-center justify-center text-sm">
                    {contactName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span
                  className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] shadow"
                  title="Modo Espiar"
                >
                  <Eye size={10} />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm text-whatsapp-light-text dark:text-whatsapp-dark-text truncate">
                    {contactName}
                  </h3>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/30">
                    Espiar
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                  {contactNumber}{" "}
                  {ticket.unreadMessages && ticket.unreadMessages > 0
                    ? `• ${ticket.unreadMessages} não lidas`
                    : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullChat(ticket);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-whatsapp-green hover:bg-whatsapp-green-dark text-white font-medium text-xs flex items-center gap-1 transition shadow-sm"
                title="Abrir no painel principal e responder"
              >
                <span>Abrir</span>
                <ArrowRight size={13} />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-whatsapp-dark-hover transition"
                title="Fechar (Esc)"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Floating Scroll Date Pill */}
          <div className="relative flex-1 min-h-[320px] flex flex-col overflow-hidden">
            {floatingDateLabel && isScrollingDate && !forbidden && (
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none animate-fadeIn">
                <span className="px-3.5 py-1 rounded-full bg-white/95 dark:bg-[#182229]/95 text-gray-700 dark:text-[#e9edef] text-[11px] font-semibold shadow-md border border-gray-200/80 dark:border-[#2a3942] backdrop-blur-md">
                  {floatingDateLabel}
                </span>
              </div>
            )}

            {/* Message preview timeline with full MessageItem media & date separators */}
            <div
              ref={timelineRef}
              onScroll={handleTimelineScroll}
              className="flex-1 overflow-y-auto py-3 px-1 sm:px-2 chat-wallpaper flex flex-col"
            >
              {loading && visibleMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center my-auto py-10 text-gray-400 gap-2">
                  <Loader2 size={24} className="animate-spin text-whatsapp-green" />
                  <span className="text-xs">Carregando histórico...</span>
                </div>
              ) : forbidden ? (
                <div className="flex flex-col items-center justify-center my-auto py-10 px-6 text-center text-gray-500 dark:text-[#8696a0] gap-2">
                  <Eye size={26} className="text-amber-500/80" />
                  <p className="text-xs font-semibold text-gray-700 dark:text-[#e9edef]">
                    Espiar atendimentos pendentes está desabilitado para operadores.
                  </p>
                  <p className="text-[11px]">
                    Clique em &quot;Abrir&quot; para assumir este chamado e visualizar as mensagens.
                  </p>
                </div>
              ) : visibleMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center my-auto py-10 text-gray-400">
                  <MessageCircle size={28} className="mb-1 opacity-50" />
                  <span className="text-xs">Nenhuma mensagem recente.</span>
                </div>
              ) : (
                <>
                  {loading && (
                    <div className="flex items-center justify-center py-1.5 text-[11px] text-gray-400 gap-1.5">
                      <Loader2 size={12} className="animate-spin text-whatsapp-green" />
                      <span>Carregando atendimentos anteriores...</span>
                    </div>
                  )}

                  {groupedMessages.map((group, idx) => {
                    const message = group[0];
                    const prevGroup = idx > 0 ? groupedMessages[idx - 1] : null;
                    const prevMsg = prevGroup ? prevGroup[0] : null;
                    const currentDayKey = getDateKey(message.createdAt);
                    const prevDayKey = prevMsg ? getDateKey(prevMsg.createdAt) : null;
                    const isDateChanged =
                      idx === 0 || (Boolean(currentDayKey) && currentDayKey !== prevDayKey);
                    const dateLabel = isDateChanged
                      ? getDateSeparatorLabel(message.createdAt)
                      : "";

                    const isDifferentTicket =
                      prevMsg &&
                      message.ticketId &&
                      prevMsg.ticketId &&
                      message.ticketId !== prevMsg.ticketId;

                    const albumParentId = getAlbumParentId(message);
                    const reactionTargetIds = albumParentId
                      ? [...group.map((gm) => gm.id), albumParentId]
                      : group.map((gm) => gm.id);
                    const bubbleReactions = getBubbleReactions(
                      reactionTargetIds,
                      reactionAuthorsMap
                    );

                    return (
                      <div key={message.id} data-msg-date={message.createdAt} className="w-full">
                        {isDateChanged && dateLabel && (
                          <div className="flex justify-center my-3 select-none">
                            <span className="px-3 py-1 rounded-lg bg-white/90 dark:bg-[#182229]/95 text-gray-600 dark:text-[#8696a0] text-[11px] font-medium shadow-xs border border-gray-200/60 dark:border-[#222d34] backdrop-blur-xs">
                              {dateLabel}
                            </span>
                          </div>
                        )}
                        {isDifferentTicket && (
                          <div className="flex items-center justify-center my-3 select-none">
                            <span className="px-3 py-1 rounded-full bg-black/10 dark:bg-white/10 text-[10px] text-gray-500 dark:text-gray-400 font-medium border border-black/5 dark:border-white/5 shadow-2xs backdrop-blur-xs">
                              ── Atendimento Anterior Finalizado ──
                            </span>
                          </div>
                        )}
                        <MessageItem
                          message={message}
                          albumMessages={group.length > 1 ? group : undefined}
                          reactions={bubbleReactions}
                          readOnly
                          onOpenImageModal={(url) =>
                            setZoomedState({ ticketId: ticket.id, url })
                          }
                          onOpenPdfModal={(url, filename) =>
                            setPdfState({ ticketId: ticket.id, url, filename })
                          }
                          onScrollToQuoted={handleScrollToQuoted}
                        />
                      </div>
                    );
                  })}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 bg-[#f0f2f5] dark:bg-[#202c33] border-t border-gray-200 dark:border-[#2a3942] flex items-center justify-between text-xs">
            <span className="text-gray-500 dark:text-[#8696a0] text-[11px]">
              {visibleMessages.length} mensagens no histórico
            </span>
            <div className="flex items-center gap-2">
              {onResolveTicket && ticket.status !== "closed" && (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Deseja cancelar/finalizar o chamado de "${contactName}" e mover para os Finalizados?`
                      )
                    ) {
                      onResolveTicket(ticket);
                      onClose();
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-red-500/30 text-red-500 hover:bg-red-500/10 font-semibold transition flex items-center gap-1.5"
                  title="Cancelar / Finalizar direto sem responder"
                >
                  <XCircle size={14} />
                  <span>Cancelar Chamado</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullChat(ticket);
                }}
                className="px-3 py-1.5 bg-whatsapp-green hover:bg-whatsapp-green-dark text-white rounded-lg font-medium transition flex items-center gap-1.5 shadow-xs"
              >
                <span>Responder no Chat</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <PdfViewerModal
        url={pdfModalData?.url || null}
        filename={pdfModalData?.filename}
        zIndexClassName="z-[95]"
        onClose={() => setPdfState(null)}
      />

      <ImageLightboxModal
        src={zoomedPic}
        images={visibleMessages
          .filter(
            (m) =>
              m.mediaUrl &&
              (m.mediaType === "image" || m.mediaUrl.match(/\.(png|jpe?g|webp)$/i))
          )
          .map((m) => getMediaUrl(m.mediaUrl))}
        alt={contactName}
        zIndexClassName="z-[95]"
        onClose={() => setZoomedState(null)}
      />
    </>
  );
};

export default ChatPeekModal;
