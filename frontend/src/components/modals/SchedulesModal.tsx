import React, { useEffect, useState, useCallback } from "react";
import { CalendarClock, Plus, Search, Edit2, Trash2, Loader2, Clock, CheckCircle2 } from "lucide-react";
import api from "../../services/api";
import socketService from "../../services/socket";
import { useAuth } from "../../context/AuthContext";
import { useTickets } from "../../context/TicketsContext";
import { ModalShell } from "../common/ModalShell";
import type { Contact, ScheduleItem } from "../../types";

function toLocalDateTimeInputValue(dateStr?: string): string {
  const d = dateStr ? new Date(dateStr) : new Date(Date.now() + 60 * 60 * 1000);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export const SchedulesModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    preselectedContactForSchedule,
    setPreselectedContactForSchedule,
  } = useTickets();
  const { user } = useAuth();

  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [contactSearch, setContactSearch] = useState("");
  const [selectedContactObj, setSelectedContactObj] = useState<Contact | null>(null);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const [contactId, setContactId] = useState<number | "">("");
  const [body, setBody] = useState("");
  const [sendAt, setSendAt] = useState(() => toLocalDateTimeInputValue());
  const [saveMessage, setSaveMessage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchSchedules = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<any>("/schedules", {
        params: { searchParam: search.trim(), pageNumber: 1 },
      });
      setSchedules(Array.isArray(data?.schedules) ? data.schedules : []);
    } catch (err) {
      console.error("Error fetching schedules:", err);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    if (activeModal !== "schedules") return;
    fetchSchedules();
  }, [activeModal, fetchSchedules]);

  // Debounced contact search using paginated GET /contacts (v1.0.143+ removed /contacts/list)
  useEffect(() => {
    if (activeModal !== "schedules" || !showForm || selectedContactObj) return;
    let active = true;
    setLoadingContacts(true);
    const timer = setTimeout(async () => {
      try {
        const cleanQuery = contactSearch.trim();
        const { data } = await api.get<any>("/contacts", {
          params: { searchParam: cleanQuery, pageNumber: 1 },
        });
        if (active) {
          const list: Contact[] = Array.isArray(data?.contacts)
            ? data.contacts
            : Array.isArray(data)
            ? data
            : [];
          setContacts(list);
        }
      } catch {
        if (active) setContacts([]);
      } finally {
        if (active) setLoadingContacts(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeModal, showForm, contactSearch, selectedContactObj]);

  useEffect(() => {
    if (activeModal === "schedules" && preselectedContactForSchedule) {
      setEditing(null);
      setContactId(preselectedContactForSchedule.id);
      setSelectedContactObj(preselectedContactForSchedule);
      setContactSearch("");
      setBody("");
      setSendAt(toLocalDateTimeInputValue());
      setShowForm(true);
      setPreselectedContactForSchedule(null);
    }
  }, [activeModal, preselectedContactForSchedule, setPreselectedContactForSchedule]);

  useEffect(() => {
    if (activeModal !== "schedules") return;
    const socket = socketService.getSocket();
    const companyId = localStorage.getItem("companyId");
    if (!socket || !companyId) return;

    const onSchedule = () => fetchSchedules();
    socket.on(`company-${companyId}-schedule`, onSchedule);
    return () => {
      socket.off(`company-${companyId}-schedule`, onSchedule);
    };
  }, [activeModal, fetchSchedules]);

  const openCreate = () => {
    setEditing(null);
    setContactId("");
    setSelectedContactObj(null);
    setContactSearch("");
    setBody("");
    setSendAt(toLocalDateTimeInputValue());
    setSaveMessage(false);
    setErrorMsg("");
    setShowForm(true);
  };

  const openEdit = (item: ScheduleItem) => {
    setEditing(item);
    const cid = item.contactId || item.contact?.id || "";
    setContactId(cid);
    setSelectedContactObj(
      item.contact
        ? (item.contact as Contact)
        : cid
        ? ({ id: Number(cid), name: `Contato #${cid}`, number: "" } as Contact)
        : null
    );
    setContactSearch("");
    if (!item.contact && cid) {
      api
        .get<Contact>(`/contacts/${cid}`)
        .then(({ data }) => {
          if (data?.id) setSelectedContactObj(data);
        })
        .catch(() => {});
    }
    setBody(item.body || "");
    setSendAt(toLocalDateTimeInputValue(item.sendAt));
    setSaveMessage(Boolean(item.saveMessage));
    setErrorMsg("");
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactId || !body.trim() || !sendAt) {
      setErrorMsg("Selecione o contato, informe a mensagem e a data/hora.");
      return;
    }
    setSaving(true);
    setErrorMsg("");

    try {
      const localDate = new Date(sendAt);
      const offsetMin = -localDate.getTimezoneOffset();
      const sign = offsetMin >= 0 ? "+" : "-";
      const abs = Math.abs(offsetMin);
      const tz = `${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(
        abs % 60
      ).padStart(2, "0")}`;
      const sendAtIso = `${sendAt}:00${tz}`;

      const payload = {
        contactId: Number(contactId),
        body: body.trim(),
        sendAt: sendAtIso,
        userId: user?.id,
        saveMessage,
      };

      if (editing) {
        await api.put(`/schedules/${editing.id}`, payload);
      } else {
        await api.post("/schedules", payload);
      }

      setShowForm(false);
      await fetchSchedules();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || err?.response?.data?.error || "Erro ao salvar agendamento."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ScheduleItem) => {
    if (!window.confirm("Excluir este agendamento?")) return;
    try {
      await api.delete(`/schedules/${item.id}`);
      await fetchSchedules();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <ModalShell
      open={activeModal === "schedules"}
      onClose={() => setActiveModal(null)}
      title={`Agendamentos (${schedules.length})`}
      subtitle="Programe mensagens automáticas futuras para contatos"
      icon={<CalendarClock size={19} />}
      size="lg"
      headerActions={
        <button
          type="button"
          onClick={openCreate}
          className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus size={14} />
          <span>Novo Agendamento</span>
        </button>
      }
    >
      {showForm && (
        <form
          onSubmit={handleSave}
          className="p-4 bg-gray-50 dark:bg-[#182229] border-b border-gray-200 dark:border-[#222e35] space-y-3 shrink-0"
        >
          <div className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">
            {editing ? "Editar Agendamento" : "Agendar Mensagem"}
          </div>
          {errorMsg && (
            <div className="p-2 text-xs rounded-lg bg-red-500/10 text-red-500 border border-red-500/20">
              {errorMsg}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <label className="block text-[10px] font-semibold text-gray-500 mb-1">
                Contato Destinatário *
              </label>
              {selectedContactObj ? (
                <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-whatsapp-green/50">
                  <span className="truncate font-medium text-gray-900 dark:text-[#e9edef]">
                    {selectedContactObj.name}
                    {selectedContactObj.number ? ` (${selectedContactObj.number})` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedContactObj(null);
                      setContactId("");
                      setContactSearch("");
                    }}
                    className="text-[11px] font-semibold text-red-500 hover:underline shrink-0"
                  >
                    Alterar
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="relative">
                    <Search
                      size={13}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="text"
                      value={contactSearch}
                      onChange={(e) => setContactSearch(e.target.value)}
                      placeholder="Buscar contato por nome ou telefone..."
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                    />
                  </div>
                  <div className="max-h-36 overflow-y-auto rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] divide-y divide-gray-100 dark:divide-[#2a3942]">
                    {loadingContacts ? (
                      <div className="px-3 py-2 text-[11px] text-gray-400 flex items-center gap-1.5">
                        <Loader2 size={12} className="animate-spin text-whatsapp-green" />
                        <span>Buscando contatos...</span>
                      </div>
                    ) : contacts.length === 0 ? (
                      <div className="px-3 py-2 text-[11px] text-gray-400">
                        Nenhum contato encontrado.
                      </div>
                    ) : (
                      contacts.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSelectedContactObj(c);
                            setContactId(c.id);
                          }}
                          className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-[#182229] flex items-center justify-between gap-2"
                        >
                          <span className="truncate font-medium text-gray-800 dark:text-[#e9edef]">
                            {c.name || c.number}
                          </span>
                          <span className="text-[10px] font-mono text-gray-400 shrink-0">
                            {c.number}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 mb-1">
                Data e Hora de Envio *
              </label>
              <input
                type="datetime-local"
                value={sendAt}
                onChange={(e) => setSendAt(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-gray-500 mb-1">Mensagem *</label>
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Texto que será enviado automaticamente na data e hora..."
              className="w-full p-2.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={saveMessage}
                onChange={(e) => setSaveMessage(e.target.checked)}
                className="rounded text-whatsapp-green"
              />
              <span>Registrar envio no ticket do contato</span>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-3 py-1.5 rounded-xl text-xs text-gray-500"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
              >
                {saving ? "Salvando..." : "Salvar Agendamento"}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="p-3 border-b border-gray-200 dark:border-[#222e35] shrink-0">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Pesquisar agendamentos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-gray-50 dark:bg-[#202c33] text-xs border border-gray-200 dark:border-[#2a3942]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-[#222e35]">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={22} className="animate-spin text-whatsapp-green" />
          </div>
        ) : schedules.length === 0 ? (
          <div className="p-10 text-center text-xs text-gray-400">
            Nenhum agendamento encontrado.
          </div>
        ) : (
          schedules.map((s) => (
            <div
              key={s.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-gray-50 dark:hover:bg-[#182229]"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-gray-900 dark:text-[#e9edef]">
                    {s.contact?.name || `Contato #${s.contactId}`}
                  </span>
                  <span className="text-[11px] font-mono text-gray-400">{s.contact?.number}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                      s.status === "ENVIADA"
                        ? "bg-emerald-500/15 text-emerald-500"
                        : s.status === "ERRO"
                        ? "bg-red-500/15 text-red-500"
                        : "bg-amber-500/15 text-amber-500"
                    }`}
                  >
                    {s.status === "ENVIADA" ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                    {s.status || "PENDENTE"}
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">{s.body}</p>
                <div className="text-[11px] text-gray-400">
                  Agendado para:{" "}
                  <strong className="text-gray-600 dark:text-gray-300">
                    {new Date(s.sendAt).toLocaleString("pt-BR")}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                {user?.profile === "admin" && (
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33]"
                    title="Editar"
                  >
                    <Edit2 size={14} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(s)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                  title="Excluir"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </ModalShell>
  );
};

export default SchedulesModal;
