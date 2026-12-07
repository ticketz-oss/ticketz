import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  MessagesSquare,
  Plus,
  Send,
  Paperclip,
  Edit2,
  Trash2,
  Loader2,
  ArrowLeft,
  Users,
  FileText,
} from "lucide-react";
import api, { getBackendUrl } from "../../services/api";
import socketService from "../../services/socket";
import { useAuth } from "../../context/AuthContext";
import { useTickets } from "../../context/TicketsContext";
import { ModalShell } from "../common/ModalShell";
import type { InternalChat, InternalChatMessage, User } from "../../types";

export const InternalChatModal: React.FC = () => {
  const { activeModal, setActiveModal, refreshUnreadChats } = useTickets();
  const { user } = useAuth();

  const [chats, setChats] = useState<InternalChat[]>([]);
  const [selectedChat, setSelectedChat] = useState<InternalChat | null>(null);
  const [messages, setMessages] = useState<InternalChatMessage[]>([]);
  const [loadingChats, setLoadingChats] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [msgText, setMsgText] = useState("");
  const [sending, setSending] = useState(false);

  // Create / Edit modal state
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [editingChat, setEditingChat] = useState<InternalChat | null>(null);
  const [chatTitle, setChatTitle] = useState("");
  const [companyUsers, setCompanyUsers] = useState<User[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [savingGroup, setSavingGroup] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const msgEndRef = useRef<HTMLDivElement | null>(null);
  const backendUrl = getBackendUrl();

  const getMediaUrl = (mediaPath?: string | null) => {
    if (!mediaPath) return "";
    if (mediaPath.startsWith("http")) return mediaPath;
    const base = backendUrl.startsWith("http") ? `${backendUrl}/public` : `/backend/public`;
    return `${base}/${mediaPath}`;
  };

  const fetchChats = useCallback(async () => {
    setLoadingChats(true);
    try {
      const { data } = await api.get<any>("/chats/", { params: { pageNumber: 1 } });
      setChats(Array.isArray(data?.records) ? data.records : []);
    } catch (err) {
      console.error("Error loading chats:", err);
    } finally {
      setLoadingChats(false);
    }
  }, []);

  const loadMessages = useCallback(
    async (chat: InternalChat) => {
      setLoadingMsgs(true);
      try {
        const { data } = await api.get<any>(`/chats/${chat.id}/messages`, {
          params: { pageNumber: 1 },
        });
        const list = Array.isArray(data?.records) ? data.records : Array.isArray(data) ? data : [];
        setMessages(list);
        await api.post(`/chats/${chat.id}/read`, { userId: user?.id });
        refreshUnreadChats();
        setTimeout(() => msgEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      } catch (err) {
        console.error("Error loading chat messages:", err);
      } finally {
        setLoadingMsgs(false);
      }
    },
    [user?.id, refreshUnreadChats]
  );

  useEffect(() => {
    if (activeModal === "chats") {
      fetchChats();
      api
        .get<User[]>("/users/list")
        .then(({ data }) => setCompanyUsers(Array.isArray(data) ? data : []))
        .catch(() => {});
    }
  }, [activeModal, fetchChats]);

  useEffect(() => {
    if (activeModal !== "chats") return;
    const socket = socketService.getSocket();
    const companyId = localStorage.getItem("companyId");
    if (!socket || !companyId) return;

    const onChatEvent = (data: any) => {
      if (data.action === "new-message" || data.action === "update" || data.action === "create") {
        fetchChats();
        if (selectedChat && data.chat?.id === selectedChat.id && data.newMessage) {
          setMessages((prev) =>
            prev.some((m) => m.id === data.newMessage.id) ? prev : [...prev, data.newMessage]
          );
          api.post(`/chats/${selectedChat.id}/read`, { userId: user?.id }).catch(() => {});
          setTimeout(() => msgEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
        }
      }
      if (data.action === "delete") {
        setChats((prev) => prev.filter((c) => c.id !== Number(data.id)));
        if (selectedChat?.id === Number(data.id)) setSelectedChat(null);
      }
    };

    const chatChannel = `company-${companyId}-chat`;
    socket.on(chatChannel, onChatEvent);
    if (selectedChat) {
      socket.on(`${chatChannel}-${selectedChat.id}`, onChatEvent);
    }

    return () => {
      socket.off(chatChannel, onChatEvent);
      if (selectedChat) {
        socket.off(`${chatChannel}-${selectedChat.id}`, onChatEvent);
      }
    };
  }, [activeModal, selectedChat, fetchChats, user?.id]);

  const handleSelectChat = (chat: InternalChat) => {
    setSelectedChat(chat);
    loadMessages(chat);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChat || !msgText.trim()) return;
    setSending(true);
    try {
      await api.post(`/chats/${selectedChat.id}/messages`, {
        message: msgText.trim(),
      });
      setMsgText("");
      await loadMessages(selectedChat);
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleUploadMedia = async (file: File) => {
    if (!selectedChat) return;
    const fd = new FormData();
    fd.append("medias", file);
    fd.append("message", file.name);
    try {
      await api.post(`/chats/${selectedChat.id}/messages`, fd);
      await loadMessages(selectedChat);
    } catch (err) {
      console.error(err);
    }
  };

  const openCreateChat = () => {
    setEditingChat(null);
    setChatTitle("");
    setSelectedUserIds([]);
    setShowGroupForm(true);
  };

  const openEditChat = (chat: InternalChat) => {
    setEditingChat(chat);
    setChatTitle(chat.title);
    setSelectedUserIds(
      (chat.users || [])
        .map((u) => u.userId || u.user?.id || 0)
        .filter((id) => id > 0)
    );
    setShowGroupForm(true);
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatTitle.trim() || selectedUserIds.length === 0) {
      alert("Informe o título da conversa e selecione pelo menos um colega.");
      return;
    }
    setSavingGroup(true);
    try {
      const usersPayload = companyUsers
        .filter((u) => selectedUserIds.includes(u.id))
        .map((u) => ({ id: u.id, name: u.name }));

      if (editingChat) {
        await api.put(`/chats/${editingChat.id}`, {
          title: chatTitle.trim(),
          users: usersPayload,
        });
      } else {
        const { data } = await api.post<InternalChat>("/chats", {
          title: chatTitle.trim(),
          users: usersPayload,
        });
        setSelectedChat(data);
        loadMessages(data);
      }
      setShowGroupForm(false);
      await fetchChats();
    } catch (err) {
      console.error(err);
    } finally {
      setSavingGroup(false);
    }
  };

  const handleDeleteChat = async (chat: InternalChat) => {
    if (!window.confirm(`Excluir conversa interna "${chat.title}"?`)) return;
    try {
      await api.delete(`/chats/${chat.id}`);
      if (selectedChat?.id === chat.id) setSelectedChat(null);
      await fetchChats();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <ModalShell
      open={activeModal === "chats"}
      onClose={() => setActiveModal(null)}
      title="Chat Interno da Equipe"
      subtitle="Converse em tempo real com outros atendentes da sua empresa"
      icon={<MessagesSquare size={19} />}
      size="xl"
      headerActions={
        <button
          type="button"
          onClick={openCreateChat}
          className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus size={14} />
          <span>Nova Conversa</span>
        </button>
      }
    >
      {showGroupForm && (
        <form
          onSubmit={handleSaveGroup}
          className="p-4 bg-gray-50 dark:bg-[#182229] border-b border-gray-200 dark:border-[#222e35] space-y-3 shrink-0"
        >
          <div className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">
            {editingChat ? "Editar Conversa / Participantes" : "Nova Conversa Interna"}
          </div>
          <input
            type="text"
            placeholder="Título da conversa ou grupo *"
            value={chatTitle}
            onChange={(e) => setChatTitle(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
          />
          <div>
            <span className="block text-[11px] font-semibold text-gray-500 mb-1.5">
              Selecionar Participantes:
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {companyUsers
                .filter((u) => u.id !== user?.id)
                .map((u) => {
                  const active = selectedUserIds.includes(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() =>
                        setSelectedUserIds((prev) =>
                          prev.includes(u.id) ? prev.filter((id) => id !== u.id) : [...prev, u.id]
                        )
                      }
                      className={`px-2.5 py-1 rounded-xl text-xs border transition ${
                        active
                          ? "bg-whatsapp-green text-white border-whatsapp-green"
                          : "bg-white dark:bg-[#202c33] border-gray-200 dark:border-[#2a3942] text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {u.name}
                    </button>
                  );
                })}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowGroupForm(false)}
              className="px-3 py-1.5 rounded-xl text-xs text-gray-500"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savingGroup}
              className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
            >
              {savingGroup ? "Salvando..." : "Salvar Conversa"}
            </button>
          </div>
        </form>
      )}

      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left List */}
        <div
          className={`w-full sm:w-72 border-r border-gray-200 dark:border-[#222e35] flex-col overflow-y-auto ${
            selectedChat ? "hidden sm:flex" : "flex"
          }`}
        >
          {loadingChats && chats.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={20} className="animate-spin text-whatsapp-green" />
            </div>
          ) : chats.length === 0 ? (
            <div className="p-6 text-center text-xs text-gray-400">
              Nenhuma conversa interna ainda. Clique em &quot;Nova Conversa&quot;.
            </div>
          ) : (
            chats.map((c) => {
              const myRecord = (c.users || []).find((u) => u.userId === user?.id);
              const unreads = myRecord?.unreads || 0;
              const isSel = selectedChat?.id === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => handleSelectChat(c)}
                  className={`p-3 border-b border-gray-100 dark:border-[#222e35]/60 cursor-pointer flex items-center justify-between gap-2 transition ${
                    isSel
                      ? "bg-whatsapp-green/10 border-l-4 border-l-whatsapp-green"
                      : "hover:bg-gray-50 dark:hover:bg-[#182229]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-gray-900 dark:text-[#e9edef] truncate">
                      {c.title}
                    </div>
                    <div className="text-[11px] text-gray-500 dark:text-[#8696a0] truncate">
                      {c.lastMessage || "Sem mensagens"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {unreads > 0 && (
                      <span className="px-1.5 min-w-5 h-5 rounded-full bg-whatsapp-green text-white text-[10px] font-bold flex items-center justify-center">
                        {unreads}
                      </span>
                    )}
                    {c.ownerId === user?.id && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditChat(c);
                          }}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteChat(c);
                          }}
                          className="p-1 text-red-400 hover:text-red-500"
                        >
                          <Trash2 size={12} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Messages */}
        <div
          className={`flex-1 flex-col min-w-0 bg-[#efeae2] dark:bg-[#0b141a] ${
            !selectedChat ? "hidden sm:flex" : "flex"
          }`}
        >
          {!selectedChat ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
              <Users size={36} className="mb-2 opacity-30" />
              <span className="text-xs">Selecione uma conversa interna ao lado para começar.</span>
            </div>
          ) : (
            <>
              <div className="px-4 py-2.5 bg-white dark:bg-[#202c33] border-b border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedChat(null)}
                    className="sm:hidden p-1 text-gray-500"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-gray-900 dark:text-[#e9edef] truncate">
                      {selectedChat.title}
                    </div>
                    <div className="text-[10px] text-gray-500 truncate">
                      {(selectedChat.users || [])
                        .map((u) => u.user?.name)
                        .filter(Boolean)
                        .join(", ")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {loadingMsgs ? (
                  <div className="flex justify-center py-8">
                    <Loader2 size={20} className="animate-spin text-whatsapp-green" />
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderId === user?.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col max-w-[80%] rounded-xl px-3 py-2 text-xs shadow-2xs ${
                          isMe
                            ? "ml-auto bg-[#d9fdd3] dark:bg-[#005c4b] text-gray-900 dark:text-[#e9edef]"
                            : "mr-auto bg-white dark:bg-[#202c33] text-gray-900 dark:text-[#e9edef]"
                        }`}
                      >
                        {!isMe && m.sender?.name && (
                          <span className="text-[10px] font-bold text-whatsapp-green mb-0.5">
                            {m.sender.name}
                          </span>
                        )}
                        {m.mediaPath && (
                          <a
                            href={getMediaUrl(m.mediaPath)}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 underline mb-1"
                          >
                            <FileText size={13} />
                            <span>{m.mediaName || "Anexo"}</span>
                          </a>
                        )}
                        <p className="whitespace-pre-wrap break-words">{m.message}</p>
                        <span className="text-[9px] text-gray-500 dark:text-gray-300 self-end mt-0.5">
                          {new Date(m.createdAt).toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={msgEndRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-2.5 bg-[#f0f2f5] dark:bg-[#202c33] border-t border-gray-200 dark:border-[#222e35] flex items-center gap-2 shrink-0"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadMedia(f);
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-[#2a3942]"
                  title="Enviar arquivo"
                >
                  <Paperclip size={18} />
                </button>
                <input
                  type="text"
                  placeholder="Digite uma mensagem interna..."
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-[#2a3942] text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !msgText.trim()}
                  className="p-2 rounded-full bg-whatsapp-green text-white hover:bg-whatsapp-green/90 disabled:opacity-50"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </ModalShell>
  );
};

export default InternalChatModal;
