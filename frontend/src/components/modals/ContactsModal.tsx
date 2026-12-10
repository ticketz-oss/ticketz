import React, { useState, useEffect } from "react";
import {
  X,
  Search,
  UserPlus,
  Phone,
  Mail,
  MessageSquare,
  Loader2,
  Edit2,
  Trash2,
  Copy,
  Check,
  CalendarClock,
  Plus,
} from "lucide-react";
import api from "../../services/api";
import { useTickets } from "../../context/TicketsContext";
import { useEscapeKey } from "../common/useEscapeKey";
import { normalizeOutgoingPhoneInput } from "../../utils/phone";
import type { Contact } from "../../types";

export const ContactsModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    startNewTicketWithContact,
    startScheduleWithContact,
    openProfilePhoto,
    profilePhotoModal,
  } = useTickets();

  useEscapeKey(() => setActiveModal(null), activeModal === "contacts" && !profilePhotoModal);

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState("");
  const [disableBot, setDisableBot] = useState(false);
  const [extraInfo, setExtraInfo] = useState<{ name: string; value: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (e: React.MouseEvent, text: string, key: string) => {
    e.stopPropagation();
    if (!text) return;
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const fetchContacts = async (searchParam = "") => {
    setLoading(true);
    try {
      const cleanDigits = searchParam.replace(/\D/g, "");
      const { data } = await api.get<any>("/contacts", {
        params: { searchParam: cleanDigits.length >= 4 ? cleanDigits : searchParam },
      });
      const list = data.contacts || data || [];
      setContacts(list);
    } catch (err) {
      console.error("Error fetching contacts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeModal === "contacts") {
      fetchContacts(search);
    }
  }, [activeModal]);

  useEffect(() => {
    if (activeModal !== "contacts") return;
    const timer = setTimeout(() => {
      fetchContacts(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, activeModal]);

  if (activeModal !== "contacts") return null;

  const resetForm = () => {
    setEditingContact(null);
    setName("");
    setNumber("");
    setEmail("");
    setLanguage("");
    setDisableBot(false);
    setExtraInfo([]);
    setFormError("");
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Informe o nome.");
      return;
    }
    const cleanNumber = normalizeOutgoingPhoneInput(number);
    if (cleanNumber.length < 10) {
      setFormError("Número inválido (mínimo 10 dígitos com DDD).");
      return;
    }

    setSaving(true);
    try {
      const cleanExtra = extraInfo
        .filter((i) => i.name.trim() || i.value.trim())
        .map((i) => ({ name: i.name.trim(), value: i.value.trim() }));

      const payload = {
        name: name.trim(),
        number: cleanNumber,
        email: email.trim() || undefined,
        language: language || undefined,
        disableBot,
        extraInfo: cleanExtra,
      };

      if (editingContact) {
        await api.put(`/contacts/${editingContact.id}`, payload);
      } else {
        await api.post("/contacts", payload);
      }

      resetForm();
      setShowAddForm(false);
      fetchContacts(search);
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.response?.data?.error || "Erro ao salvar contato.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteContact = async (contact: Contact) => {
    if (!window.confirm(`Deseja realmente excluir o contato "${contact.name}"?`)) return;
    try {
      await api.delete(`/contacts/${contact.id}`);
      setContacts((prev) => prev.filter((c) => c.id !== contact.id));
    } catch (err: any) {
      alert(err.response?.data?.message || "Erro ao excluir contato.");
    }
  };

  const handleStartChat = async (contact: Contact) => {
    setActiveModal(null);
    startNewTicketWithContact(contact);
  };

  const openEdit = async (contact: Contact) => {
    setEditingContact(contact);
    setName(contact.name);
    setNumber(contact.number);
    setEmail(contact.email || "");
    setLanguage(contact.language || "");
    setDisableBot(Boolean(contact.disableBot));
    setExtraInfo(contact.extraInfo ? contact.extraInfo.map((i) => ({ name: i.name, value: i.value })) : []);
    setShowAddForm(true);

    try {
      const { data } = await api.get<Contact>(`/contacts/${contact.id}`);
      if (data) {
        setLanguage(data.language || "");
        setDisableBot(Boolean(data.disableBot));
        setExtraInfo(
          Array.isArray(data.extraInfo)
            ? data.extraInfo.map((i) => ({ name: i.name, value: i.value }))
            : []
        );
      }
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
      onClick={() => setActiveModal(null)}
    >
      <div
        className="bg-white dark:bg-whatsapp-dark-panel rounded-2xl w-full max-w-3xl shadow-2xl border border-whatsapp-light-border dark:border-whatsapp-dark-border overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-whatsapp-light-border dark:border-whatsapp-dark-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-whatsapp-green/10 text-whatsapp-green flex items-center justify-center font-bold text-sm">
              👥
            </div>
            <div>
              <h2 className="text-base font-bold text-whatsapp-light-text dark:text-whatsapp-dark-text">
                Contatos ({contacts.length})
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Gerencie sua agenda de clientes e informações adicionais
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                resetForm();
                setShowAddForm(!showAddForm);
              }}
              type="button"
              className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-whatsapp-green/90 transition shadow-sm"
            >
              <UserPlus size={14} />
              <span>{showAddForm ? "Fechar Formulário" : "Novo Contato"}</span>
            </button>

            <button
              onClick={() => setActiveModal(null)}
              type="button"
              className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-whatsapp-dark-hover transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Add/Edit Form Collapsible */}
        {showAddForm && (
          <form
            onSubmit={handleSaveContact}
            className="p-4 bg-gray-50 dark:bg-whatsapp-dark-hover/50 border-b border-whatsapp-light-border dark:border-whatsapp-dark-border space-y-3 animate-fadeIn max-h-[50vh] overflow-y-auto shrink-0"
          >
            <div className="text-xs font-bold text-whatsapp-light-text dark:text-whatsapp-dark-text">
              {editingContact ? `Editar Contato: ${editingContact.name}` : "Cadastrar Novo Contato"}
            </div>

            {formError && (
              <div className="p-2 text-xs rounded bg-red-500/10 text-red-500 border border-red-500/20">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                placeholder="Nome completo *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-whatsapp-dark-panel text-xs border border-whatsapp-light-border dark:border-whatsapp-dark-border focus:outline-hidden focus:border-whatsapp-green"
              />
              <input
                type="text"
                placeholder="Número WhatsApp com DDD *"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-whatsapp-dark-panel text-xs border border-whatsapp-light-border dark:border-whatsapp-dark-border focus:outline-hidden focus:border-whatsapp-green"
              />
              <input
                type="email"
                placeholder="Email (opcional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-whatsapp-dark-panel text-xs border border-whatsapp-light-border dark:border-whatsapp-dark-border focus:outline-hidden focus:border-whatsapp-green"
              />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-whatsapp-dark-panel text-xs border border-whatsapp-light-border dark:border-whatsapp-dark-border focus:outline-hidden focus:border-whatsapp-green"
              >
                <option value="">Idioma Padrão</option>
                <option value="pt">Português</option>
                <option value="en">English</option>
                <option value="es">Español</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={disableBot}
                  onChange={(e) => setDisableBot(e.target.checked)}
                  className="rounded text-whatsapp-green focus:ring-whatsapp-green"
                />
                <span>Desabilitar Chatbot para este contato</span>
              </label>

              <button
                type="button"
                onClick={() => setExtraInfo((prev) => [...prev, { name: "", value: "" }])}
                className="text-xs font-semibold text-whatsapp-green hover:underline flex items-center gap-1"
              >
                <Plus size={13} />
                <span>Adicionar Informação Adicional</span>
              </button>
            </div>

            {extraInfo.length > 0 && (
              <div className="space-y-2 pt-1">
                {extraInfo.map((info, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Nome do campo (ex: CPF, OS)"
                      value={info.name}
                      onChange={(e) =>
                        setExtraInfo((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                        )
                      }
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-whatsapp-dark-panel text-xs border border-whatsapp-light-border dark:border-whatsapp-dark-border"
                    />
                    <input
                      type="text"
                      placeholder="Valor"
                      value={info.value}
                      onChange={(e) =>
                        setExtraInfo((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                        )
                      }
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-whatsapp-dark-panel text-xs border border-whatsapp-light-border dark:border-whatsapp-dark-border"
                    />
                    <button
                      type="button"
                      onClick={() => setExtraInfo((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 text-red-400 hover:text-red-500"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-200 dark:hover:bg-whatsapp-dark-hover transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-1.5 rounded-lg bg-whatsapp-green text-white text-xs font-semibold hover:bg-whatsapp-green/90 transition disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Salvar Contato"}
              </button>
            </div>
          </form>
        )}

        {/* Search Input */}
        <div className="p-3 border-b border-whatsapp-light-border dark:border-whatsapp-dark-border shrink-0">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Pesquisar por nome ou número..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-whatsapp-dark-hover rounded-xl text-xs border border-whatsapp-light-border dark:border-whatsapp-dark-border focus:outline-hidden focus:border-whatsapp-green text-whatsapp-light-text dark:text-whatsapp-dark-text"
            />
          </div>
        </div>

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto divide-y divide-whatsapp-light-border/40 dark:divide-whatsapp-dark-border/40">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <Loader2 className="animate-spin mb-2" size={24} />
              <span className="text-xs">Carregando contatos...</span>
            </div>
          ) : contacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <span className="text-xs">Nenhum contato encontrado.</span>
            </div>
          ) : (
            contacts.map((c) => (
              <div
                key={c.id}
                className="px-4 py-3 flex items-center justify-between gap-2 hover:bg-whatsapp-light-hover dark:hover:bg-whatsapp-dark-hover transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      openProfilePhoto(c);
                    }}
                    title="Visualizar foto de perfil"
                    className="relative w-10 h-10 rounded-full bg-whatsapp-green/20 text-whatsapp-green font-bold text-xs flex items-center justify-center shrink-0 cursor-pointer hover:ring-2 hover:ring-whatsapp-green transition overflow-hidden"
                  >
                    <span>{(c.name || "?").slice(0, 2).toUpperCase()}</span>
                    {(c.profilePicUrl || c.profileHiresPictureUrl) && (
                      <img
                        src={c.profilePicUrl || c.profileHiresPictureUrl}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="absolute inset-0 w-full h-full object-cover rounded-full"
                      />
                    )}
                  </div>
                  <div className="flex flex-col min-w-0 select-text">
                    <div className="flex items-center gap-1.5">
                      <span
                        data-selectable="true"
                        className="text-xs font-semibold text-whatsapp-light-text dark:text-whatsapp-dark-text truncate select-text cursor-text"
                      >
                        {c.name}
                      </span>
                      {c.disableBot && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[9px] font-bold">
                          Bot OFF
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, c.name, `name-${c.id}`)}
                        className="p-0.5 rounded text-gray-400 hover:text-whatsapp-green transition shrink-0 cursor-pointer"
                        title="Copiar nome"
                      >
                        {copiedField === `name-${c.id}` ? (
                          <Check size={11} className="text-whatsapp-green" />
                        ) : (
                          <Copy size={11} />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400 select-text">
                      <span className="flex items-center gap-1">
                        <Phone size={11} />
                        <span
                          data-selectable="true"
                          className="select-text cursor-text font-mono"
                        >
                          {c.number}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleCopy(e, c.number, `num-${c.id}`)}
                          className="p-0.5 rounded text-gray-400 hover:text-whatsapp-green transition shrink-0 cursor-pointer"
                          title="Copiar número"
                        >
                          {copiedField === `num-${c.id}` ? (
                            <Check size={10} className="text-whatsapp-green" />
                          ) : (
                            <Copy size={10} />
                          )}
                        </button>
                      </span>
                      {c.email && (
                        <span className="hidden sm:flex items-center gap-1 truncate select-text">
                          <Mail size={11} />
                          <span data-selectable="true" className="select-text cursor-text">
                            {c.email}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => startScheduleWithContact(c)}
                    type="button"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-whatsapp-green hover:bg-whatsapp-green/10 transition"
                    title="Agendar mensagem para este contato"
                  >
                    <CalendarClock size={14} />
                  </button>

                  <button
                    onClick={() => openEdit(c)}
                    type="button"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-whatsapp-dark-hover transition"
                    title="Editar contato"
                  >
                    <Edit2 size={14} />
                  </button>

                  <button
                    onClick={() => handleDeleteContact(c)}
                    type="button"
                    className="p-1.5 rounded-lg text-red-400 hover:text-red-500 hover:bg-red-500/10 transition"
                    title="Excluir contato"
                  >
                    <Trash2 size={14} />
                  </button>

                  <button
                    onClick={() => handleStartChat(c)}
                    type="button"
                    className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-whatsapp-green/10 text-whatsapp-green font-medium text-xs hover:bg-whatsapp-green hover:text-white transition active:scale-95"
                    title="Iniciar conversa"
                  >
                    <MessageSquare size={13} />
                    <span className="hidden sm:inline">Conversar</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactsModal;
