import React, { useState, useEffect } from "react";
import {
  X,
  Smartphone,
  RefreshCw,
  Power,
  QrCode,
  Loader2,
  Plus,
  Trash2,
  Lock,
  Unlock,
  Edit2,
  Shield,
  MessageSquare,
  Save,
  ArrowLeft,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import api from "../../services/api";
import socketService from "../../services/socket";
import { useTickets } from "../../context/TicketsContext";
import { useEscapeKey } from "../common/useEscapeKey";
import {
  isWhatsappPrivate,
  setWhatsappPrivate,
  syncPrivacySettingsFromBackend,
} from "../../services/privacyService";
import type { Whatsapp } from "../../types";

interface PrivacyState {
  readreceipts: string;
  profile: string;
  status: string;
  online: string;
  last: string;
  groupadd: string;
  calladd: string;
  disappearing: string;
}

const DEFAULT_PRIVACY: PrivacyState = {
  readreceipts: "all",
  profile: "all",
  status: "all",
  online: "all",
  last: "all",
  groupadd: "all",
  calladd: "all",
  disappearing: "0",
};

const TEMPLATE_VARS = [
  { token: "{{name}}", label: "Nome" },
  { token: "{{ms}}", label: "Turno (Bom dia/tarde)" },
  { token: "{{protocol}}", label: "Protocolo" },
  { token: "{{hora}}", label: "Hora" },
];

export const ConnectionsModal: React.FC = () => {
  const { activeModal, setActiveModal, whatsapps, refreshAll, queues } = useTickets();

  const [loadingAction, setLoadingAction] = useState<number | null>(null);
  const [activeQrModal, setActiveQrModal] = useState<Whatsapp | null>(null);

  // Create/Edit form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formTab, setFormTab] = useState<"general" | "messages" | "privacy">("general");
  const [loadingEdit, setLoadingEdit] = useState(false);

  const [name, setName] = useState("");
  const [selectedQueueIds, setSelectedQueueIds] = useState<number[]>([]);
  const [isDefault, setIsDefault] = useState(false);
  const [greetingMessage, setGreetingMessage] = useState("");
  const [outOfHoursMessage, setOutOfHoursMessage] = useState("");
  const [complationMessage, setComplationMessage] = useState("");
  const [transferMessage, setTransferMessage] = useState("");
  const [ratingMessage, setRatingMessage] = useState("");
  const [farewellMessage, setFarewellMessage] = useState("");
  const [token, setToken] = useState("");
  const [language, setLanguage] = useState("");

  // Baileys privacy state (when editing connected line)
  const [editingStatus, setEditingStatus] = useState("");
  const [privacy, setPrivacy] = useState<PrivacyState>(DEFAULT_PRIVACY);
  const [loadingPrivacy, setLoadingPrivacy] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEscapeKey(() => {
    if (activeQrModal) {
      setActiveQrModal(null);
    } else if (showForm) {
      setShowForm(false);
    } else {
      setActiveModal(null);
    }
  }, activeModal === "connections");

  useEffect(() => {
    if (activeModal === "connections") {
      syncPrivacySettingsFromBackend();
    }
  }, [activeModal]);

  // Real-time listener and active polling while QR Code modal is open
  useEffect(() => {
    if (!activeQrModal?.id) return;
    const socket = socketService.getSocket();
    const companyId = localStorage.getItem("companyId");

    const fetchLiveWhatsapp = async () => {
      try {
        const { data } = await api.get<Whatsapp>(`/whatsapp/${activeQrModal.id}`);
        if (data) {
          setActiveQrModal(data);
          if (data.status === "CONNECTED") {
            await refreshAll();
            setTimeout(() => setActiveQrModal(null), 1500);
          }
        }
      } catch {}
    };

    fetchLiveWhatsapp();
    const interval = setInterval(fetchLiveWhatsapp, 2500);

    const onWhatsappUpdate = (data: any) => {
      if (
        data.action === "update" &&
        (data.whatsapp?.id === activeQrModal.id || data.session?.id === activeQrModal.id)
      ) {
        const updated = data.whatsapp || data.session;
        setActiveQrModal((prev) => (prev ? { ...prev, ...updated } : updated));
        if (updated.status === "CONNECTED") {
          refreshAll();
          setTimeout(() => setActiveQrModal(null), 1500);
        }
      }
    };

    if (socket && companyId) {
      socket.on(`company-${companyId}-whatsapp`, onWhatsappUpdate);
      socket.on(`company-${companyId}-whatsappSession`, onWhatsappUpdate);
    }

    return () => {
      clearInterval(interval);
      if (socket && companyId) {
        socket.off(`company-${companyId}-whatsapp`, onWhatsappUpdate);
        socket.off(`company-${companyId}-whatsappSession`, onWhatsappUpdate);
      }
    };
  }, [activeQrModal?.id, refreshAll]);

  if (activeModal !== "connections") return null;

  const resetForm = () => {
    setEditingId(null);
    setEditingStatus("");
    setFormTab("general");
    setName("");
    setSelectedQueueIds([]);
    setIsDefault(whatsapps.length === 0);
    setGreetingMessage("");
    setOutOfHoursMessage("");
    setComplationMessage("");
    setTransferMessage("");
    setRatingMessage("");
    setFarewellMessage("");
    setToken("");
    setLanguage(localStorage.getItem("language") || "");
    setPrivacy(DEFAULT_PRIVACY);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = async (item: Whatsapp, initialTab: "general" | "messages" | "privacy" = "messages") => {
    resetForm();
    setEditingId(item.id);
    setEditingStatus(item.status);
    setFormTab(initialTab);
    setShowForm(true);
    setLoadingEdit(true);

    try {
      const { data } = await api.get<Whatsapp>(`/whatsapp/${item.id}?session=0`);
      setName(data.name || "");
      setIsDefault(Boolean(data.isDefault));
      setSelectedQueueIds(data.queues?.map((q) => q.id) || []);
      setGreetingMessage(data.greetingMessage || "");
      setOutOfHoursMessage(data.outOfHoursMessage || "");
      setComplationMessage(data.complationMessage || "");
      setTransferMessage(data.transferMessage || "");
      setRatingMessage(data.ratingMessage || "");
      setFarewellMessage(data.farewellMessage || "");
      setToken(data.token || "");
      setLanguage(data.language || "");
      setEditingStatus(data.status || item.status);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Erro ao carregar dados da conexão.");
    } finally {
      setLoadingEdit(false);
    }
  };

  const loadPrivacy = async (id: number) => {
    setLoadingPrivacy(true);
    setErrorMsg("");
    try {
      const { data } = await api.get<PrivacyState>(`/whatsapp/privacy/${id}`);
      if (data) setPrivacy({ ...DEFAULT_PRIVACY, ...data });
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message ||
          "Privacidade disponível apenas quando o WhatsApp está conectado."
      );
    } finally {
      setLoadingPrivacy(false);
    }
  };

  const handleSavePrivacy = async () => {
    if (!editingId) return;
    setSavingPrivacy(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await api.put(`/whatsapp/privacy/${editingId}`, privacy);
      setSuccessMsg("Configurações de privacidade do WhatsApp atualizadas!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Erro ao atualizar privacidade no WhatsApp.");
    } finally {
      setSavingPrivacy(false);
    }
  };

  const handleSaveConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Informe um nome para a conexão (ex: Linha Suporte ou Particular).");
      return;
    }

    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    const payload = {
      name: name.trim(),
      isDefault,
      queueIds: selectedQueueIds,
      greetingMessage,
      outOfHoursMessage,
      complationMessage,
      transferMessage,
      ratingMessage,
      farewellMessage,
      token,
      language,
    };

    try {
      if (editingId) {
        await api.put(`/whatsapp/${editingId}`, payload);
        await refreshAll();
        setShowForm(false);
        resetForm();
      } else {
        const { data: newConn } = await api.post<Whatsapp>("/whatsapp", payload);
        await refreshAll();
        setShowForm(false);
        resetForm();

        try {
          await api.post(`/whatsappsession/${newConn.id}`);
        } catch (sessErr) {
          console.warn("Session init request:", sessErr);
        }
        setActiveQrModal(newConn);
      }
    } catch (err: any) {
      console.error("Error saving connection:", err);
      setErrorMsg(err.response?.data?.message || err.response?.data?.error || "Erro ao salvar conexão.");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenQrModal = async (item: Whatsapp) => {
    setActiveQrModal(item);
    try {
      await api.post(`/whatsappsession/${item.id}`);
    } catch (err) {
      console.warn("Starting session error:", err);
    }
  };

  const handleRestart = async (id: number) => {
    setLoadingAction(id);
    try {
      await api.post(`/whatsappsession/${id}`);
      await refreshAll();
    } catch (err) {
      console.error("Error restarting whatsapp session:", err);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDisconnect = async (id: number) => {
    if (!window.confirm("Deseja realmente desconectar esta linha de WhatsApp?")) return;
    setLoadingAction(id);
    try {
      await api.delete(`/whatsappsession/${id}`);
      await refreshAll();
    } catch (err) {
      console.error("Error disconnecting session:", err);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Deseja realmente EXCLUIR esta conexão de WhatsApp?")) return;
    setLoadingAction(id);
    try {
      await api.delete(`/whatsapp/${id}`);
      await refreshAll();
    } catch (err) {
      console.error("Error deleting whatsapp connection:", err);
      alert("Não foi possível excluir a conexão.");
    } finally {
      setLoadingAction(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONNECTED":
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-whatsapp-green/15 text-whatsapp-green">
            <span className="w-2 h-2 rounded-full bg-whatsapp-green animate-pulse" />
            Conectado
          </span>
        );
      case "PAIRING":
      case "qrcode":
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            Aguardando QR Code
          </span>
        );
      case "OPENING":
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/15 text-blue-600 dark:text-blue-400">
            <Loader2 size={12} className="animate-spin text-blue-500" />
            Iniciando...
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-500/15 text-red-600 dark:text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Desconectado
          </span>
        );
    }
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
        <div className="px-5 py-4 border-b border-whatsapp-light-border dark:border-whatsapp-dark-border flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {showForm ? (
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-whatsapp-dark-hover transition"
                title="Voltar à lista"
              >
                <ArrowLeft size={18} />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center shrink-0">
                <Smartphone size={19} />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-whatsapp-light-text dark:text-whatsapp-dark-text truncate">
                {showForm
                  ? editingId
                    ? `Editar Conexão: ${name || `#${editingId}`}`
                    : "Adicionar Nova Conexão"
                  : `Conexões do WhatsApp (${whatsapps.length})`}
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {showForm
                  ? "Configure mensagens automáticas, filas vinculadas, token da API e privacidade"
                  : "Gerencie seus aparelhos, mensagens automáticas e linhas privadas"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!showForm && (
              <button
                onClick={openCreateForm}
                type="button"
                className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-whatsapp-green/90 transition shadow-sm"
              >
                <Plus size={14} />
                <span>Nova Conexão</span>
              </button>
            )}
            <button
              onClick={() => setActiveModal(null)}
              type="button"
              className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-whatsapp-dark-hover transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Create / Edit Full View */}
        {showForm ? (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {/* Inner tabs */}
            <div className="px-5 pt-2.5 bg-gray-50 dark:bg-[#182229] border-b border-whatsapp-light-border dark:border-whatsapp-dark-border flex items-center gap-2 overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => setFormTab("general")}
                className={`px-3 py-2 text-xs font-semibold border-b-2 transition whitespace-nowrap ${
                  formTab === "general"
                    ? "border-whatsapp-green text-whatsapp-green"
                    : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                Geral & Filas
              </button>
              <button
                type="button"
                onClick={() => setFormTab("messages")}
                className={`px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
                  formTab === "messages"
                    ? "border-whatsapp-green text-whatsapp-green"
                    : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                <MessageSquare size={13} />
                <span>Mensagens & Fora de Expediente</span>
              </button>
              {editingId && editingStatus === "CONNECTED" && (
                <button
                  type="button"
                  onClick={() => {
                    setFormTab("privacy");
                    loadPrivacy(editingId);
                  }}
                  className={`px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
                    formTab === "privacy"
                      ? "border-whatsapp-green text-whatsapp-green"
                      : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                  }`}
                >
                  <Shield size={13} />
                  <span>Privacidade da Conta</span>
                </button>
              )}
            </div>

            {loadingEdit ? (
              <div className="flex-1 flex flex-col items-center justify-center py-16 text-gray-400">
                <Loader2 size={26} className="animate-spin text-whatsapp-green mb-2" />
                <span className="text-xs">Carregando detalhes da conexão...</span>
              </div>
            ) : formTab === "privacy" ? (
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {errorMsg && (
                  <div className="p-2.5 text-xs bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl">
                    {errorMsg}
                  </div>
                )}
                {successMsg && (
                  <div className="p-2.5 text-xs bg-whatsapp-green/10 text-whatsapp-green border border-whatsapp-green/30 rounded-xl">
                    {successMsg}
                  </div>
                )}

                {loadingPrivacy ? (
                  <div className="flex items-center justify-center py-12 text-xs text-gray-400 gap-2">
                    <Loader2 size={18} className="animate-spin text-whatsapp-green" />
                    <span>Consultando privacidade no WhatsApp...</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        key: "last",
                        label: "Visto por Último",
                        options: [
                          { v: "all", l: "Todos" },
                          { v: "contacts", l: "Meus Contatos" },
                          { v: "contact_blacklist", l: "Contatos exceto..." },
                          { v: "none", l: "Ninguém" },
                        ],
                      },
                      {
                        key: "online",
                        label: "Status Online",
                        options: [
                          { v: "all", l: "Todos" },
                          { v: "match_last_seen", l: "Mesmo que Visto por Último" },
                        ],
                      },
                      {
                        key: "profile",
                        label: "Foto do Perfil",
                        options: [
                          { v: "all", l: "Todos" },
                          { v: "contacts", l: "Meus Contatos" },
                          { v: "contact_blacklist", l: "Contatos exceto..." },
                          { v: "none", l: "Ninguém" },
                        ],
                      },
                      {
                        key: "status",
                        label: "Recado / Status",
                        options: [
                          { v: "all", l: "Todos" },
                          { v: "contacts", l: "Meus Contatos" },
                          { v: "contact_blacklist", l: "Contatos exceto..." },
                          { v: "none", l: "Ninguém" },
                        ],
                      },
                      {
                        key: "readreceipts",
                        label: "Confirmação de Leitura (Tick Azul)",
                        options: [
                          { v: "all", l: "Ativado" },
                          { v: "none", l: "Desativado" },
                        ],
                      },
                      {
                        key: "groupadd",
                        label: "Quem pode adicionar em Grupos",
                        options: [
                          { v: "all", l: "Todos" },
                          { v: "contacts", l: "Meus Contatos" },
                          { v: "contact_blacklist", l: "Contatos exceto..." },
                        ],
                      },
                      {
                        key: "calladd",
                        label: "Ligações no WhatsApp",
                        options: [
                          { v: "all", l: "Todos" },
                          { v: "known", l: "Apenas Contatos Salvos" },
                        ],
                      },
                      {
                        key: "disappearing",
                        label: "Mensagens Temporárias Padrão",
                        options: [
                          { v: "0", l: "Desativado" },
                          { v: "86400", l: "24 horas" },
                          { v: "604800", l: "7 dias" },
                          { v: "7776000", l: "90 dias" },
                        ],
                      },
                    ].map((field) => (
                      <div
                        key={field.key}
                        className="p-3 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-1.5"
                      >
                        <label className="block text-xs font-bold text-gray-800 dark:text-[#e9edef]">
                          {field.label}
                        </label>
                        <select
                          value={(privacy as any)[field.key] || field.options[0].v}
                          onChange={(e) =>
                            setPrivacy((prev) => ({ ...prev, [field.key]: e.target.value }))
                          }
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                        >
                          {field.options.map((opt) => (
                            <option key={opt.v} value={opt.v}>
                              {opt.l}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-gray-200 dark:border-[#222e35]">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-medium text-gray-600 dark:text-gray-300"
                  >
                    Voltar
                  </button>
                  <button
                    type="button"
                    disabled={savingPrivacy || loadingPrivacy}
                    onClick={handleSavePrivacy}
                    className="px-4 py-2 rounded-xl bg-whatsapp-green text-white text-xs font-semibold hover:bg-whatsapp-green/90 transition flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {savingPrivacy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    <span>Aplicar Privacidade no WhatsApp</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveConnection} className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {errorMsg && (
                    <div className="p-2.5 text-xs bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl">
                      {errorMsg}
                    </div>
                  )}

                  {formTab === "general" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                            Nome da Conexão / Linha *
                          </label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex: Comercial, Suporte SP ou Particular"
                            className="w-full px-3 py-2 bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] rounded-xl text-xs focus:outline-none focus:border-whatsapp-green"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                            Idioma Padrão da Conexão
                          </label>
                          <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="w-full px-3 py-2 bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] rounded-xl text-xs focus:outline-none focus:border-whatsapp-green"
                          >
                            <option value="">Padrão do Sistema</option>
                            <option value="pt">Português (BR)</option>
                            <option value="pt_PT">Português (PT)</option>
                            <option value="en">English</option>
                            <option value="es">Español</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                          Token da API de Mensagens (Conexão)
                        </label>
                        <input
                          type="text"
                          value={token}
                          onChange={(e) => setToken(e.target.value)}
                          placeholder="Token opcional para autenticação via /api/messages/send"
                          className="w-full px-3 py-2 bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] rounded-xl text-xs font-mono focus:outline-none focus:border-whatsapp-green"
                        />
                      </div>

                      {queues.length > 0 && (
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                            Filas vinculadas a esta linha:
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {queues.map((q) => {
                              const isChecked = selectedQueueIds.includes(q.id);
                              return (
                                <button
                                  key={q.id}
                                  type="button"
                                  onClick={() =>
                                    setSelectedQueueIds((prev) =>
                                      prev.includes(q.id)
                                        ? prev.filter((id) => id !== q.id)
                                        : [...prev, q.id]
                                    )
                                  }
                                  className={`px-3 py-1 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
                                    isChecked
                                      ? "bg-whatsapp-green text-white border-whatsapp-green shadow-2xs"
                                      : "bg-gray-50 dark:bg-[#202c33] border-gray-200 dark:border-[#2a3942] text-gray-600 dark:text-gray-300"
                                  }`}
                                >
                                  <span
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: isChecked ? "#fff" : q.color }}
                                  />
                                  <span>{q.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <label className="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={isDefault}
                          onChange={(e) => setIsDefault(e.target.checked)}
                          className="rounded text-whatsapp-green focus:ring-whatsapp-green"
                        />
                        <span>Tornar conexão principal (padrão para novos envios)</span>
                      </label>
                    </div>
                  )}

                  {formTab === "messages" && (
                    <div className="space-y-4">
                      <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[11px] text-blue-600 dark:text-blue-400 flex flex-wrap items-center gap-2">
                        <span className="font-semibold">Variáveis disponíveis:</span>
                        {TEMPLATE_VARS.map((v) => (
                          <code
                            key={v.token}
                            className="px-1.5 py-0.5 rounded bg-blue-500/15 font-mono text-[10px]"
                            title={v.label}
                          >
                            {v.token} ({v.label})
                          </code>
                        ))}
                      </div>

                      <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/30 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">
                            Mensagem de Fora de Expediente (outOfHoursMessage)
                          </label>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold">
                            Enviada automaticamente fora do horário
                          </span>
                        </div>
                        <textarea
                          rows={3}
                          value={outOfHoursMessage}
                          onChange={(e) => setOutOfHoursMessage(e.target.value)}
                          placeholder="Ex: Olá! No momento estamos fora do horário de expediente. Caso seja urgente, ligue para..."
                          className="w-full p-2.5 rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs focus:outline-none focus:border-whatsapp-green"
                        />
                        <p className="text-[10px] text-gray-500 dark:text-[#8696a0]">
                          Se ficar em branco, o Ticketz envia o texto padrão: &quot;Estamos fora do horário de expediente no momento&quot;.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Mensagem de Saudação
                          </label>
                          <textarea
                            rows={3}
                            value={greetingMessage}
                            onChange={(e) => setGreetingMessage(e.target.value)}
                            placeholder="Enviada quando não há filas automáticas ou no 1º contato..."
                            className="w-full p-2.5 rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs focus:outline-none focus:border-whatsapp-green"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Mensagem de Conclusão / Finalização
                          </label>
                          <textarea
                            rows={3}
                            value={complationMessage}
                            onChange={(e) => setComplationMessage(e.target.value)}
                            placeholder="Enviada ao finalizar um atendimento..."
                            className="w-full p-2.5 rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs focus:outline-none focus:border-whatsapp-green"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Mensagem de Transferência
                          </label>
                          <textarea
                            rows={3}
                            value={transferMessage}
                            onChange={(e) => setTransferMessage(e.target.value)}
                            placeholder="Sobrescreve a mensagem padrão ao transferir chamado nesta conexão..."
                            className="w-full p-2.5 rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs focus:outline-none focus:border-whatsapp-green"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Mensagem de Avaliação (Pesquisa NPS)
                          </label>
                          <textarea
                            rows={3}
                            value={ratingMessage}
                            onChange={(e) => setRatingMessage(e.target.value)}
                            placeholder="Ex: De 1 a 3, como avalia nosso atendimento?"
                            className="w-full p-2.5 rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs focus:outline-none focus:border-whatsapp-green"
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Mensagem de Despedida (Farewell)
                          </label>
                          <textarea
                            rows={2}
                            value={farewellMessage}
                            onChange={(e) => setFarewellMessage(e.target.value)}
                            placeholder="Opcional..."
                            className="w-full p-2.5 rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs focus:outline-none focus:border-whatsapp-green"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-5 py-3 bg-gray-50 dark:bg-[#182229] border-t border-whatsapp-light-border dark:border-whatsapp-dark-border flex justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-medium text-gray-600 dark:text-gray-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-whatsapp-green text-white text-xs font-semibold hover:bg-whatsapp-green/90 transition shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    <span>{editingId ? "Salvar Alterações" : "Salvar e Gerar QR Code"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          /* List of connections */
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {whatsapps.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 text-gray-400">
                <Smartphone size={32} className="mb-2 opacity-30" />
                <span className="text-xs">Nenhuma conexão WhatsApp cadastrada.</span>
              </div>
            ) : (
              whatsapps.map((item) => {
                const isConnected = item.status === "CONNECTED";
                const displayNumber = item.connectedNumber || item.number;
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-whatsapp-light-border dark:border-whatsapp-dark-border bg-gray-50/60 dark:bg-whatsapp-dark-hover/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-whatsapp-green/10 text-whatsapp-green flex items-center justify-center shrink-0">
                        <Smartphone size={20} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="font-bold text-xs sm:text-sm text-whatsapp-light-text dark:text-whatsapp-dark-text truncate">
                            {item.name}
                          </span>
                          {item.isDefault && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-whatsapp-green/20 text-whatsapp-green">
                              Padrão
                            </span>
                          )}
                          {isWhatsappPrivate(item.id, item.name) && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center gap-1">
                              <Lock size={9} />
                              Particular
                            </span>
                          )}
                        </div>
                        <div className="flex items-center flex-wrap gap-2 mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                          <span>{displayNumber ? `+${displayNumber}` : "Sem número registrado"}</span>
                          <span>•</span>
                          {getStatusBadge(item.status)}
                        </div>
                        {item.outOfHoursMessage && (
                          <div className="text-[10px] text-amber-600 dark:text-amber-400 mt-1 line-clamp-1">
                            Fora de expediente: &quot;{item.outOfHoursMessage}&quot;
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                      {/* Edit connection button */}
                      <button
                        type="button"
                        onClick={() => openEditForm(item, "messages")}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-200 hover:bg-gray-200/80 dark:hover:bg-whatsapp-dark-hover transition flex items-center gap-1"
                        title="Editar conexão e mensagens automáticas"
                      >
                        <Edit2 size={14} />
                        <span>Editar</span>
                      </button>

                      {/* Private line toggle button */}
                      <button
                        type="button"
                        onClick={() => {
                          const cur = isWhatsappPrivate(item.id, item.name);
                          setWhatsappPrivate(item.id, !cur);
                          refreshAll();
                        }}
                        className={`p-2 rounded-lg transition ${
                          isWhatsappPrivate(item.id, item.name)
                            ? "text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/30"
                            : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        }`}
                        title={
                          isWhatsappPrivate(item.id, item.name)
                            ? "Linha Particular (protegida pelo cadeado). Clique para desmarcar."
                            : "Marcar como Linha Particular (proteger com cadeado)"
                        }
                      >
                        {isWhatsappPrivate(item.id, item.name) ? <Lock size={16} /> : <Unlock size={16} />}
                      </button>

                      {/* QR code button if disconnected or pairing */}
                      {!isConnected && (
                        <button
                          type="button"
                          onClick={() => handleOpenQrModal(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-whatsapp-green/90 transition shadow-sm"
                          title="Escanear QR Code para conectar"
                        >
                          <QrCode size={14} />
                          <span>Conectar</span>
                        </button>
                      )}

                      {/* Restart session */}
                      <button
                        type="button"
                        disabled={loadingAction === item.id}
                        onClick={() => handleRestart(item.id)}
                        className="p-2 rounded-lg text-gray-500 hover:text-whatsapp-green hover:bg-black/5 dark:hover:bg-white/5 transition"
                        title="Reiniciar sessão do WhatsApp"
                      >
                        <RefreshCw
                          size={16}
                          className={loadingAction === item.id ? "animate-spin text-whatsapp-green" : ""}
                        />
                      </button>

                      {/* Disconnect session */}
                      {isConnected && (
                        <button
                          type="button"
                          disabled={loadingAction === item.id}
                          onClick={() => handleDisconnect(item.id)}
                          className="p-2 rounded-lg text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                          title="Desconectar linha"
                        >
                          <Power size={16} />
                        </button>
                      )}

                      {/* Delete connection */}
                      <button
                        type="button"
                        disabled={loadingAction === item.id}
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                        title="Excluir conexão"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* QR Code Inner Modal */}
        {activeQrModal && (
          <div className="p-4 bg-white dark:bg-whatsapp-dark-panel border-t border-whatsapp-light-border dark:border-whatsapp-dark-border flex flex-col items-center gap-3 animate-fadeIn shrink-0">
            <span className="text-xs font-bold text-whatsapp-light-text dark:text-whatsapp-dark-text">
              Escaneie o QR Code no seu WhatsApp ({activeQrModal.name})
            </span>
            <div className="p-4 bg-white rounded-xl shadow-lg border border-gray-200 flex items-center justify-center">
              {activeQrModal.qrcode ? (
                activeQrModal.qrcode.startsWith("data:image") ? (
                  <img
                    src={activeQrModal.qrcode}
                    alt="QR Code"
                    className="w-52 h-52 object-contain"
                  />
                ) : (
                  <QRCodeSVG
                    value={activeQrModal.qrcode}
                    size={210}
                    level="M"
                    includeMargin
                  />
                )
              ) : (
                <div className="w-52 h-52 flex flex-col items-center justify-center text-gray-500 text-xs text-center p-3">
                  <Loader2 size={28} className="animate-spin mb-3 text-whatsapp-green" />
                  <span className="font-semibold text-gray-700">Iniciando sessão do WhatsApp...</span>
                  <span className="text-[10px] text-gray-400 mt-1">Gerando QR Code com Baileys</span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActiveQrModal(null)}
              className="text-xs text-gray-500 hover:underline"
            >
              Fechar QR Code
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionsModal;
