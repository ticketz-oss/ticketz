import React, { useEffect, useState, useRef } from "react";
import { Megaphone, Plus, Edit2, Trash2, Loader2, Paperclip } from "lucide-react";
import api, { getBackendUrl } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useTickets } from "../../context/TicketsContext";
import { ModalShell } from "../common/ModalShell";
import type { AnnouncementItem } from "../../types";

export const AnnouncementsModal: React.FC = () => {
  const { activeModal, setActiveModal } = useTickets();
  const { user } = useAuth();
  const isSuper = Boolean(user?.super);

  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Partial<AnnouncementItem> | null>(null);
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const backendUrl = getBackendUrl();

  const getMediaUrl = (mediaPath?: string | null) => {
    if (!mediaPath) return "";
    if (mediaPath.startsWith("http")) return mediaPath;
    const base = backendUrl.startsWith("http") ? `${backendUrl}/public` : `/backend/public`;
    return `${base}/${mediaPath}`;
  };

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<any>(isSuper ? "/announcements" : "/announcements/list", {
        params: { pageNumber: 1 },
      });
      const list = Array.isArray(data) ? data : data?.records || [];
      setItems(list);
    } catch {}
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeModal === "announcements") {
      fetchAnnouncements();
    }
  }, [activeModal]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title?.trim() || !editing?.text?.trim()) return;
    try {
      let id = editing.id;
      if (id) {
        await api.put(`/announcements/${id}`, editing);
      } else {
        const { data } = await api.post<AnnouncementItem>("/announcements", editing);
        id = data.id;
      }
      if (attachment && id) {
        const fd = new FormData();
        fd.append("file", attachment);
        await api.post(`/announcements/${id}/media-upload`, fd);
      }
      setEditing(null);
      setAttachment(null);
      await fetchAnnouncements();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Erro ao salvar informativo.");
    }
  };

  const priorityBadge = (p: number) => {
    if (p === 1) return { l: "Alta", c: "bg-red-500/15 text-red-500" };
    if (p === 2) return { l: "Média", c: "bg-amber-500/15 text-amber-500" };
    return { l: "Baixa", c: "bg-blue-500/15 text-blue-500" };
  };

  return (
    <ModalShell
      open={activeModal === "announcements"}
      onClose={() => setActiveModal(null)}
      title="Informativos & Comunicados"
      subtitle="Avisos importantes da plataforma"
      icon={<Megaphone size={19} />}
      size="lg"
      headerActions={
        isSuper ? (
          <button
            type="button"
            onClick={() => {
              setAttachment(null);
              setEditing({ title: "", text: "", priority: 3, status: true });
            }}
            className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Novo Informativo</span>
          </button>
        ) : undefined
      }
    >
      {isSuper && editing && (
        <form
          onSubmit={handleSave}
          className="p-4 bg-gray-50 dark:bg-[#182229] border-b border-gray-200 dark:border-[#222e35] space-y-3 shrink-0"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Título *"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="sm:col-span-2 px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
            <select
              value={editing.priority ?? 3}
              onChange={(e) => setEditing({ ...editing, priority: Number(e.target.value) })}
              className="px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            >
              <option value={1}>Prioridade Alta</option>
              <option value={2}>Prioridade Média</option>
              <option value={3}>Prioridade Baixa</option>
            </select>
          </div>
          <textarea
            rows={3}
            required
            placeholder="Conteúdo do informativo *"
            value={editing.text || ""}
            onChange={(e) => setEditing({ ...editing, text: e.target.value })}
            className="w-full p-2.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.status !== false}
                  onChange={(e) => setEditing({ ...editing, status: e.target.checked })}
                  className="rounded text-whatsapp-green"
                />
                <span>Ativo</span>
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setAttachment(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs flex items-center gap-1"
              >
                <Paperclip size={12} />
                <span>{attachment ? attachment.name : editing.mediaPath || "Anexar Imagem"}</span>
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-3 py-1.5 text-xs text-gray-500"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
              >
                Salvar
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="flex-1 overflow-y-auto p-5 space-y-3">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={22} className="animate-spin text-whatsapp-green" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-xs text-gray-400">
            Nenhum informativo publicado.
          </div>
        ) : (
          items.map((a) => {
            const p = priorityBadge(a.priority);
            return (
              <div
                key={a.id}
                className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-gray-900 dark:text-[#e9edef]">
                      {a.title}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.c}`}>
                      {p.l}
                    </span>
                    {!a.status && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-gray-200 dark:bg-gray-700 text-gray-500">
                        Inativo
                      </span>
                    )}
                  </div>
                  {isSuper && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditing(a)}
                        className="p-1.5 text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33] rounded-lg"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (window.confirm(`Excluir informativo "${a.title}"?`)) {
                            await api.delete(`/announcements/${a.id}`);
                            fetchAnnouncements();
                          }
                        }}
                        className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
                {a.mediaPath && (
                  <img
                    src={getMediaUrl(a.mediaPath)}
                    alt={a.title}
                    className="max-h-56 rounded-xl object-contain bg-black/5"
                  />
                )}
                <p className="text-xs text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
                  {a.text}
                </p>
              </div>
            );
          })
        )}
      </div>
    </ModalShell>
  );
};

export default AnnouncementsModal;
