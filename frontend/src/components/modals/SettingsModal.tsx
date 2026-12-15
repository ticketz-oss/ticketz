import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Palette,
  Sliders,
  Bot,
  HardDrive,
  Bell,
  Server,
  Upload,
  Check,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  AlertTriangle,
  Image as ImageIcon,
  Clock,
  Building2,
  CreditCard,
  HelpCircle,
  Wallet,
  Globe2,
  Terminal,
  Copy,
  Trash2,
  KeyRound,
  Plus,
} from "lucide-react";
import api, { getBackendUrl } from "../../services/api";
import { useTickets } from "../../context/TicketsContext";
import { useAuth } from "../../context/AuthContext";
import { useSettingsContext } from "../../context/SettingsContext";
import { useAudioPlayback } from "../../context/AudioPlaybackContext";
import { useAppUpdate } from "../../context/AppUpdateContext";
import { useEscapeKey } from "../common/useEscapeKey";
import { OpenHoursEditor } from "../common/OpenHoursEditor";
import {
  CompaniesManagerPanel,
  PlansManagerPanel,
  HelpsManagerPanel,
  PaymentGatewayPanel,
  I18nSettingsPanel,
  ContainersAndLogsPanel,
} from "./settings/SuperAdminPanels";
import type { SchedulesPayload, Company } from "../../types";

type SettingsTab =
  | "visual"
  | "service"
  | "schedules"
  | "ai"
  | "storage"
  | "privacy"
  | "companies"
  | "plans"
  | "helps"
  | "payments"
  | "i18n"
  | "docker"
  | "server";

function generateToken(length = 33): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  const arr = new Uint8Array(length);
  crypto.getRandomValues(arr);
  for (let i = 0; i < length; i++) {
    result += chars[arr[i] % chars.length];
  }
  return result;
}

export const SettingsModal: React.FC = () => {
  const { activeModal, setActiveModal, queues } = useTickets();
  const { user } = useAuth();
  const { settings: contextSettings, updateSettingValue, refreshSettings } = useSettingsContext();
  const { proximityEarpieceEnabled, setProximityEarpieceEnabled } = useAudioPlayback();
  const { currentVersion, isChecking: isCheckingUpdate, checkUpdatesManual } = useAppUpdate();

  const [manualUpdateMsg, setManualUpdateMsg] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState<SettingsTab>("service");
  const [loading, setLoading] = useState(false);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [saveSuccessKey, setSaveSuccessKey] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState<string | null>(null);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showRecaptchaSecret, setShowRecaptchaSecret] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [restartLoading, setRestartLoading] = useState(false);
  const [buildingExtension, setBuildingExtension] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [settings, setSettings] = useState<Record<string, string>>(() => contextSettings || {});
  const [companySchedules, setCompanySchedules] = useState<SchedulesPayload>({});
  const [savingSchedules, setSavingSchedules] = useState(false);

  useEffect(() => {
    if (contextSettings && Object.keys(contextSettings).length > 0) {
      setSettings((prev) => ({ ...contextSettings, ...prev }));
    }
  }, [contextSettings]);

  const backendUrl = getBackendUrl();
  const fileInputLightRef = useRef<HTMLInputElement | null>(null);
  const fileInputDarkRef = useRef<HTMLInputElement | null>(null);
  const fileInputFaviconRef = useRef<HTMLInputElement | null>(null);
  const fileInputSidePanelRef = useRef<HTMLInputElement | null>(null);
  const fileInputBgRef = useRef<HTMLInputElement | null>(null);

  useEscapeKey(() => {
    setActiveModal(null);
  }, activeModal === "settings");

  useEffect(() => {
    if (activeModal === "settings") {
      loadSettings();
    }
  }, [activeModal]);

  const showToast = (msg: { type: "success" | "error"; text: string }) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const loadSettings = async () => {
    setLoading(true);
    try {
      const companyId = user?.companyId || localStorage.getItem("companyId");
      const [settingsRes, companyRes] = await Promise.allSettled([
        api.get<any[]>("/settings"),
        companyId ? api.get<Company>(`/companies/${companyId}`) : Promise.resolve({ data: null }),
      ]);

      if (settingsRes.status === "fulfilled" && Array.isArray(settingsRes.value.data)) {
        const dict: Record<string, string> = {};
        settingsRes.value.data.forEach((s) => {
          if (s.key) dict[s.key] = s.value ?? "";
        });
        setSettings(dict);
        setStatusMsg(null);
      }

      if (companyRes.status === "fulfilled" && companyRes.value?.data?.schedules) {
        setCompanySchedules(companyRes.value.data.schedules as SchedulesPayload);
      }
    } catch (err: any) {
      console.warn("Error loading settings:", err);
      showToast({
        type: "error",
        text: err?.response?.data?.message || "Erro ao carregar configurações do servidor.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSetting = async (key: string, value: string) => {
    setSavingKey(key);
    try {
      await api.put(`/settings/${key}`, { value });
      setSettings((prev) => ({ ...prev, [key]: value }));
      await updateSettingValue(key, value);
      setSaveSuccessKey(key);
      setTimeout(() => {
        setSaveSuccessKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch (err: any) {
      console.error(`Error saving setting ${key}:`, err);
      showToast({
        type: "error",
        text: err?.response?.data?.message || `Erro ao salvar a configuração "${key}".`,
      });
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveCompanySchedules = async () => {
    const companyId = user?.companyId || localStorage.getItem("companyId");
    if (!companyId) return;
    setSavingSchedules(true);
    try {
      await api.put(`/companies/${companyId}/schedules`, {
        id: companyId,
        schedules: companySchedules,
      });
      showToast({ type: "success", text: "Horários de funcionamento da empresa salvos!" });
    } catch (err: any) {
      showToast({
        type: "error",
        text: err?.response?.data?.message || "Erro ao salvar horários da empresa.",
      });
    } finally {
      setSavingSchedules(false);
    }
  };

  const handleUploadLogo = async (mode: "Light" | "Dark" | "Favicon", file: File) => {
    setUploadingLogo(mode);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("mode", mode);

      const { data } = await api.post("/settings/logo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const settingKey = `appLogo${mode}`;
      const newFilename = typeof data === "string" ? data : file.name;
      setSettings((prev) => ({ ...prev, [settingKey]: newFilename }));
      await refreshSettings();
      showToast({ type: "success", text: `Logo ${mode} atualizado com sucesso!` });
    } catch (err: any) {
      showToast({
        type: "error",
        text: err?.response?.data?.message || `Erro ao enviar logotipo ${mode}.`,
      });
    } finally {
      setUploadingLogo(null);
    }
  };

  const handleUploadPublicFile = async (
    settingKey: "loginSidePanelImage" | "loginBackgroundContent",
    file: File
  ) => {
    setUploadingLogo(settingKey);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("settingKey", settingKey);

      const { data } = await api.post("/settings/publicFile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const newFilename = typeof data === "string" ? data : file.name;
      setSettings((prev) => ({ ...prev, [settingKey]: newFilename }));
      await refreshSettings();
      showToast({ type: "success", text: "Arquivo da tela de login atualizado com sucesso!" });
    } catch (err: any) {
      showToast({
        type: "error",
        text: err?.response?.data?.message || "Erro ao enviar imagem de login.",
      });
    } finally {
      setUploadingLogo(null);
    }
  };

  const handleRestartBackend = async () => {
    if (
      !window.confirm(
        "Tem certeza que deseja reiniciar o servidor backend agora? As conexões ativas serão restabelecidas em poucos segundos."
      )
    ) {
      return;
    }

    setRestartLoading(true);
    try {
      await api.post("/restart");
      showToast({
        type: "success",
        text: "Comando de reinicialização enviado. O servidor estará de volta em instantes.",
      });
    } catch (err: any) {
      showToast({
        type: "error",
        text: err?.response?.data?.message || "Erro ao enviar comando de reinicialização.",
      });
    } finally {
      setTimeout(() => setRestartLoading(false), 3000);
    }
  };

  if (activeModal !== "settings") return null;

  const isSuper = Boolean(user?.super);

  const getMediaUrl = (filename?: string) => {
    if (!filename) return "";
    if (filename.startsWith("http")) return filename;
    const base = backendUrl.startsWith("http") ? `${backendUrl}/public` : `/backend/public`;
    return `${base}/${filename}`;
  };

  // Parse loginPageLinks JSON array safely
  let loginLinks: { label: string; url: string }[] = [];
  try {
    const parsed = settings.loginPageLinks ? JSON.parse(settings.loginPageLinks) : [];
    if (Array.isArray(parsed)) loginLinks = parsed;
  } catch {}

  const tabs: {
    id: SettingsTab;
    label: string;
    icon: React.FC<{ size?: number; className?: string }>;
    superOnly?: boolean;
  }[] = [
    { id: "service", label: "Atendimento & Opções", icon: Sliders },
    { id: "schedules", label: "Horários da Empresa", icon: Clock },
    { id: "visual", label: "Identidade & Visual", icon: Palette },
    { id: "ai", label: "Inteligência Artificial", icon: Bot },
    { id: "storage", label: "Armazenamento & Mídia", icon: HardDrive },
    { id: "privacy", label: "Grupos, Cadastro & Idioma", icon: Bell },
    ...(isSuper
      ? [
          { id: "companies" as SettingsTab, label: "Empresas", icon: Building2, superOnly: true },
          { id: "plans" as SettingsTab, label: "Planos", icon: CreditCard, superOnly: true },
          { id: "helps" as SettingsTab, label: "Gerenciar Ajuda", icon: HelpCircle, superOnly: true },
          { id: "payments" as SettingsTab, label: "Pagamentos (PIX)", icon: Wallet, superOnly: true },
          { id: "i18n" as SettingsTab, label: "Traduções (i18n)", icon: Globe2, superOnly: true },
          { id: "docker" as SettingsTab, label: "Docker & Logs", icon: Terminal, superOnly: true },
        ]
      : []),
    { id: "server", label: "Sistema & Servidor", icon: Server },
  ];

  // Shared Select Card helper for Settings Options
  const renderSelectCard = (
    key: string,
    title: string,
    desc: string,
    options: { value: string; label: string }[],
    defaultValue: string,
    disabled = false
  ) => (
    <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">{title}</label>
        {saveSuccessKey === key && <Check size={14} className="text-whatsapp-green shrink-0" />}
      </div>
      <p className="text-[11px] text-gray-500 dark:text-[#8696a0]">{desc}</p>
      <select
        value={settings[key] ?? defaultValue}
        disabled={disabled}
        onChange={(e) => {
          const val = e.target.value;
          setSettings((prev) => ({ ...prev, [key]: val }));
          handleUpdateSetting(key, val);
        }}
        className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-gray-900 dark:text-[#e9edef] focus:outline-none focus:border-whatsapp-green disabled:opacity-50"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );

  // Shared Number-in-Minutes Card helper (matches Ticketz backend subMinutes unit!)
  const renderMinutesCard = (key: string, title: string, desc: string) => {
    const val = settings[key] ?? "0";
    return (
      <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">{title}</label>
          <span className="text-[11px] text-gray-400 font-mono">
            {Number(val) > 0 ? `${val} min` : "Desativado"}
          </span>
        </div>
        <p className="text-[11px] text-gray-500 dark:text-[#8696a0]">{desc}</p>
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            value={val}
            onChange={(e) => setSettings((prev) => ({ ...prev, [key]: e.target.value }))}
            className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-gray-900 dark:text-[#e9edef] focus:outline-none focus:border-whatsapp-green"
          />
          <button
            type="button"
            onClick={() => handleUpdateSetting(key, settings[key] ?? "0")}
            disabled={savingKey === key}
            className="px-3 py-2 bg-whatsapp-green hover:bg-whatsapp-green-dark text-white text-xs font-semibold rounded-xl transition flex items-center gap-1"
          >
            {saveSuccessKey === key ? <Check size={13} /> : null}
            <span>Salvar</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-fadeIn"
      onClick={() => setActiveModal(null)}
    >
      <div
        className="w-full max-w-5xl bg-white dark:bg-[#111b21] rounded-2xl shadow-2xl border border-gray-200 dark:border-[#222e35] flex flex-col overflow-hidden h-[92vh] sm:h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#f0f2f5] dark:bg-[#202c33] border-b border-gray-200 dark:border-[#2a3942] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-whatsapp-green/15 text-whatsapp-green flex items-center justify-center">
              <Sliders size={18} />
            </div>
            <div>
              <h2 className="font-bold text-sm sm:text-base text-gray-900 dark:text-[#e9edef]">
                Configurações do Sistema
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-[#8696a0]">
                Parâmetros oficiais do Ticketz, horários de expediente, Whitelabel e administração
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadSettings}
              disabled={loading}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-[#2a3942] transition"
              title="Recarregar Configurações"
            >
              <RefreshCw size={17} className={loading ? "animate-spin text-whatsapp-green" : ""} />
            </button>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-[#2a3942] transition"
              title="Fechar (Esc)"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        {/* Status Toast Banner */}
        {statusMsg && (
          <div
            className={`px-4 py-2 text-xs font-medium flex items-center gap-2 border-b shrink-0 animate-fadeIn ${
              statusMsg.type === "success"
                ? "bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400"
                : "bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-400"
            }`}
          >
            {statusMsg.type === "success" ? <Check size={15} /> : <AlertTriangle size={15} />}
            <span className="flex-1">{statusMsg.text}</span>
            <button type="button" onClick={() => setStatusMsg(null)} className="p-1">
              <X size={13} />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-full md:w-60 bg-[#f7f8fa] dark:bg-[#182229] border-b md:border-b-0 md:border-r border-gray-200 dark:border-[#222e35] flex md:flex-col overflow-x-auto md:overflow-y-auto p-2 gap-1 shrink-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCurrentTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition text-left ${
                    isActive
                      ? "bg-whatsapp-green text-white shadow-xs"
                      : "text-gray-600 dark:text-[#8696a0] hover:bg-gray-200/70 dark:hover:bg-[#202c33] hover:text-gray-900 dark:hover:text-[#e9edef]"
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  <span>{tab.label}</span>
                  {tab.superOnly && !isActive && (
                    <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-500 font-bold">
                      SUPER
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white dark:bg-[#111b21] space-y-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-2">
                <Loader2 size={28} className="animate-spin text-whatsapp-green" />
                <span className="text-xs">Carregando configurações...</span>
              </div>
            ) : (
              <>
                {/* TAB: ATENDIMENTO & OPÇÕES (Options.js) */}
                {currentTab === "service" && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="border-b border-gray-200 dark:border-[#222e35] pb-3">
                      <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
                        <Sliders size={16} className="text-whatsapp-green" />
                        Opções Gerais, Expediente & Timeouts
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-[#8696a0]">
                        Comportamento de atendimento, horários de expediente, respostas rápidas, etiquetas e API
                      </p>
                    </div>

                    {/* Office Hours Management */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        Horário de Expediente
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {renderSelectCard(
                          "scheduleType",
                          "Gerenciamento de Expediente",
                          "Define se o controle de horários usa os horários da Empresa ou de cada Fila.",
                          [
                            { value: "disabled", label: "Desabilitado" },
                            { value: "queue", label: "Gerenciamento por Fila / Setor" },
                            { value: "company", label: "Gerenciamento por Empresa" },
                          ],
                          "disabled"
                        )}
                        {renderSelectCard(
                          "outOfHoursAction",
                          "Ação Fora do Horário de Expediente",
                          "Destino do ticket quando cliente envia mensagem fora do expediente.",
                          [
                            { value: "pending", label: "Manter como Pendente (Aguardando)" },
                            { value: "closed", label: "Fechar Ticket Automaticamente" },
                          ],
                          "pending"
                        )}
                      </div>
                    </div>

                    {/* Service & Bot behavior */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        Atendimento & Chatbot
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {renderSelectCard(
                          "userRating",
                          "Avaliações (NPS)",
                          "Envia pesquisa de satisfação ao finalizar atendimento.",
                          [
                            { value: "disabled", label: "Desabilitado" },
                            { value: "enabled", label: "Habilitado" },
                          ],
                          "disabled"
                        )}
                        {renderSelectCard(
                          "call",
                          "Aceitar Chamadas WhatsApp",
                          "Quando desativado, recusa chamadas de voz/vídeo com aviso.",
                          [
                            { value: "enabled", label: "Aceitar Chamadas" },
                            { value: "disabled", label: "Recusar Automaticamente" },
                          ],
                          "enabled"
                        )}
                        {renderSelectCard(
                          "chatbotAutoExit",
                          "Saída Automática do Chatbot",
                          "Sai do menu de chatbot após selecionar uma fila.",
                          [
                            { value: "disabled", label: "Desabilitado" },
                            { value: "enabled", label: "Habilitado" },
                          ],
                          "disabled"
                        )}
                        {renderSelectCard(
                          "quickMessages",
                          "Escopo de Respostas Rápidas",
                          "Define se respostas rápidas são compartilhadas ou individuais.",
                          [
                            { value: "company", label: "Compartilhadas por Empresa" },
                            { value: "individual", label: "Individuais por Usuário" },
                          ],
                          "company"
                        )}
                        {renderSelectCard(
                          "tagsMode",
                          "Modo de Etiquetas (Tags)",
                          "Vincular tags ao chamado, ao contato ou ambos.",
                          [
                            { value: "ticket", label: "Por Atendimento (Ticket)" },
                            { value: "contact", label: "Por Contato" },
                            { value: "both", label: "Ambos (Ticket e Contato)" },
                          ],
                          "ticket"
                        )}
                        {renderSelectCard(
                          "chatBotType",
                          "Tipo de Menu do Chatbot",
                          "Formato do menu enviado pelo robô.",
                          [
                            { value: "text", label: "Texto Numérico" },
                            { value: "button", label: "Botões" },
                            { value: "list", label: "Lista" },
                          ],
                          "text"
                        )}
                        {renderSelectCard(
                          "showNumericIcons",
                          "Ícones Numéricos nas Filas",
                          "Usa emojis 1️⃣ 2️⃣ 3️⃣ no lugar de números simples no menu.",
                          [
                            { value: "disabled", label: "Desabilitado" },
                            { value: "enabled", label: "Habilitado" },
                          ],
                          "disabled"
                        )}
                        {renderSelectCard(
                          "messageVisibility",
                          "Visibilidade de Mensagens",
                          "Como permissões de fila filtram histórico antigo.",
                          [
                            { value: "message", label: "Respeitar fila da mensagem" },
                            { value: "ticket", label: "Respeitar fila atual do ticket" },
                          ],
                          "message"
                        )}
                        {renderSelectCard(
                          "keepUserAndQueue",
                          "Manter Atendente e Fila ao Reabrir",
                          "Mantém último usuário/fila quando o cliente retorna.",
                          [
                            { value: "enabled", label: "Habilitado" },
                            { value: "disabled", label: "Desabilitado" },
                          ],
                          "enabled"
                        )}
                        {renderSelectCard(
                          "allowSpy",
                          "Permitir Espiar Chamados Pendentes",
                          "Permite que operadores visualizem mensagens de tickets aguardando na fila antes de aceitar.",
                          [
                            { value: "disabled", label: "Desabilitado (Somente Admin)" },
                            { value: "enabled", label: "Habilitado para Fila" },
                          ],
                          "disabled"
                        )}
                        {renderSelectCard(
                          "allowSilentlyClose",
                          "Permitir Fechar Chamado Silenciosamente",
                          "Permite encerrar atendimentos sem enviar mensagem de despedida/avaliação.",
                          [
                            { value: "enabled", label: "Habilitado" },
                            { value: "disabled", label: "Desabilitado (Somente Admin)" },
                          ],
                          "enabled"
                        )}
                      </div>
                    </div>

                    {/* Auto Messages */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        {
                          key: "ticketAcceptedMessage",
                          title: "Mensagem ao Aceitar Atendimento",
                          hint: "Variáveis: {{firstname}} {{name}} {{user}} {{queue}}",
                        },
                        {
                          key: "transferMessage",
                          title: "Mensagem Padrão ao Transferir",
                          hint: "Variáveis: {{firstname}} {{name}} {{user}} {{queue}}",
                        },
                      ].map((m) => (
                        <div
                          key={m.key}
                          className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2"
                        >
                          <label className="text-xs font-bold text-gray-800 dark:text-[#e9edef] block">
                            {m.title}
                          </label>
                          <textarea
                            rows={3}
                            value={settings[m.key] || ""}
                            onChange={(e) =>
                              setSettings((prev) => ({ ...prev, [m.key]: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] text-gray-400">{m.hint}</span>
                            <button
                              type="button"
                              onClick={() => handleUpdateSetting(m.key, settings[m.key] || "")}
                              className="px-3 py-1.5 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
                            >
                              Salvar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Timeouts (in MINUTES matching backend!) */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        Timeouts Automáticos (em Minutos)
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {renderMinutesCard(
                          "ratingsTimeout",
                          "Timeout para Avaliação (min)",
                          "Tempo máximo aguardando resposta da pesquisa NPS."
                        )}
                        {renderMinutesCard(
                          "autoReopenTimeout",
                          "Timeout Reabertura Automática (min)",
                          "Reabre ticket automaticamente ao invés de criar novo."
                        )}
                        {renderMinutesCard(
                          "openTicketTimeout",
                          "Timeout Ticket Aberto (min)",
                          "Tempo sem movimentação em atendimento aberto."
                        )}
                        {renderSelectCard(
                          "openTicketTimeoutAction",
                          "Ação Timeout Ticket Aberto",
                          "O que fazer quando estourar o tempo do chamado aberto.",
                          [
                            { value: "pending", label: "Retornar para a Fila (Pendente)" },
                            { value: "closed", label: "Fechar Atendimento" },
                          ],
                          "pending"
                        )}
                        {renderMinutesCard(
                          "noQueueTimeout",
                          "Timeout Ticket Sem Fila (min)",
                          "Tempo máximo de ticket aguardando sem fila definida."
                        )}
                        {renderSelectCard(
                          "noQueueTimeoutAction",
                          "Ação Timeout Sem Fila",
                          "Destino do chamado sem fila após timeout.",
                          [
                            { value: "0", label: "Fechar" },
                            ...queues.map((q) => ({
                              value: String(q.id),
                              label: `Transferir para ${q.name}`,
                            })),
                          ],
                          "0"
                        )}
                        {renderMinutesCard(
                          "pendingTicketTimeout",
                          "Timeout Ticket Pendente (min)",
                          "Tempo máximo de chamado aguardando na fila."
                        )}
                        {renderSelectCard(
                          "pendingTicketTimeoutAction",
                          "Ação Timeout Ticket Pendente",
                          "Destino do chamado pendente após timeout.",
                          [
                            { value: "0", label: "Fechar" },
                            ...queues.map((q) => ({
                              value: String(q.id),
                              label: `Transferir para ${q.name}`,
                            })),
                          ],
                          "0"
                        )}
                        {renderMinutesCard(
                          "chatbotTicketTimeout",
                          "Timeout Chatbot (min)",
                          "Tempo aguardando interação no menu automático."
                        )}
                        {renderSelectCard(
                          "chatbotTicketTimeoutAction",
                          "Ação Timeout Chatbot",
                          "Destino após cliente não responder ao menu.",
                          [
                            { value: "0", label: "Fechar" },
                            ...queues.map((q) => ({
                              value: String(q.id),
                              label: `Transferir para ${q.name}`,
                            })),
                          ],
                          "0"
                        )}
                      </div>
                    </div>

                    {/* API Token */}
                    <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-800 dark:text-[#e9edef] flex items-center gap-1.5">
                          <KeyRound size={14} className="text-whatsapp-green" />
                          Token Geral da API de Integração (apiToken)
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          readOnly
                          value={settings.apiToken || ""}
                          placeholder="Nenhum token gerado ainda"
                          className="flex-1 px-3 py-2 text-xs font-mono rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                        />
                        {settings.apiToken ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(settings.apiToken || "");
                                setCopiedToken(true);
                                setTimeout(() => setCopiedToken(false), 2000);
                              }}
                              className="px-3 py-2 rounded-xl bg-gray-200 dark:bg-[#202c33] text-xs font-semibold flex items-center gap-1"
                            >
                              {copiedToken ? <Check size={13} className="text-whatsapp-green" /> : <Copy size={13} />}
                              <span>{copiedToken ? "Copiado" : "Copiar"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm("Remover token da API?")) {
                                  handleUpdateSetting("apiToken", "");
                                }
                              }}
                              className="px-3 py-2 rounded-xl bg-red-500/10 text-red-500 text-xs font-semibold flex items-center gap-1"
                            >
                              <Trash2 size={13} />
                              <span>Remover</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleUpdateSetting("apiToken", generateToken(33))}
                            className="px-4 py-2 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
                          >
                            Gerar Novo Token
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB: HORÁRIOS DA EMPRESA */}
                {currentTab === "schedules" && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="border-b border-gray-200 dark:border-[#222e35] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
                          <Clock size={16} className="text-whatsapp-green" />
                          Horários de Atendimento da Empresa
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-[#8696a0]">
                          Utilizado quando &quot;Gerenciamento de Expediente&quot; está como &quot;Empresa&quot;
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={savingSchedules}
                        onClick={handleSaveCompanySchedules}
                        className="px-4 py-2 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center disabled:opacity-50"
                      >
                        {savingSchedules && <Loader2 size={13} className="animate-spin" />}
                        <span>Salvar Horários</span>
                      </button>
                    </div>

                    {settings.scheduleType !== "company" && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          O gerenciamento atual está como <strong>{settings.scheduleType || "disabled"}</strong>. Para usar os horários da empresa abaixo, ative o modo Empresa.
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateSetting("scheduleType", "company")}
                          className="px-3 py-1 rounded-lg bg-amber-500 text-white font-semibold"
                        >
                          Ativar Modo Empresa
                        </button>
                      </div>
                    )}

                    <OpenHoursEditor value={companySchedules} onChange={setCompanySchedules} />
                  </div>
                )}

                {/* TAB: VISUAL & MARCA (Whitelabel) */}
                {currentTab === "visual" && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="border-b border-gray-200 dark:border-[#222e35] pb-3">
                      <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
                        <Palette size={16} className="text-whatsapp-green" />
                        Identidade Visual & Whitelabel
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-[#8696a0]">
                        Nome da aplicação, cores, logotipos, links e personalização do login
                      </p>
                    </div>

                    {/* App Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                        Nome da Aplicação (Título da Janela e Header)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={settings.appName || ""}
                          onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                          className="flex-1 px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                          placeholder="Ex: Chat Atendimento"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateSetting("appName", settings.appName || "")}
                          className="px-4 py-2 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
                        >
                          Salvar
                        </button>
                      </div>
                    </div>

                    {/* Colors: Light & Dark */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { key: "primaryColorLight", label: "Cor Primária (Modo Claro)", def: "#170FAD" },
                        { key: "primaryColorDark", label: "Cor Primária (Modo Escuro)", def: "#00a884" },
                      ].map((col) => (
                        <div key={col.key} className="space-y-2">
                          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            {col.label}
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={settings[col.key] || col.def}
                              onChange={(e) =>
                                setSettings({ ...settings, [col.key]: e.target.value })
                              }
                              className="w-9 h-9 rounded-xl cursor-pointer border border-gray-200 dark:border-[#2a3942]"
                            />
                            <input
                              type="text"
                              value={settings[col.key] || col.def}
                              onChange={(e) =>
                                setSettings({ ...settings, [col.key]: e.target.value })
                              }
                              className="w-28 px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] font-mono"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateSetting(col.key, settings[col.key] || col.def)
                              }
                              className="px-3 py-2 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
                            >
                              Salvar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop action icon zoom (compatibility with classic v1 setting) */}
                    <div className="pt-2 border-t border-gray-200 dark:border-[#222e35]">
                      {renderSelectCard(
                        "desktopActionIconZoom",
                        "Tamanho dos Ícones de Ação Desktop",
                        "Configuração de escala de botões de ação em telas desktop.",
                        [
                          { value: "1", label: "Grande (100%)" },
                          { value: "0.8", label: "Médio (80%)" },
                          { value: "0.6", label: "Pequeno (60%)" },
                        ],
                        "0.8"
                      )}
                    </div>

                    {/* Logos Upload Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                      {[
                        {
                          mode: "Light" as const,
                          key: "appLogoLight",
                          label: "Logo Modo Claro",
                          refObj: fileInputLightRef,
                          bgClass: "bg-white border-gray-200",
                        },
                        {
                          mode: "Dark" as const,
                          key: "appLogoDark",
                          label: "Logo Modo Escuro",
                          refObj: fileInputDarkRef,
                          bgClass: "bg-[#111b21] border-gray-700",
                        },
                        {
                          mode: "Favicon" as const,
                          key: "appLogoFavicon",
                          label: "Favicon",
                          refObj: fileInputFaviconRef,
                          bgClass: "bg-gray-100 dark:bg-[#202c33] border-gray-200 dark:border-[#2a3942]",
                        },
                      ].map((item) => (
                        <div
                          key={item.key}
                          className="p-3.5 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-3 flex flex-col"
                        >
                          <span className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">
                            {item.label}
                          </span>
                          <div
                            className={`h-20 rounded-xl border flex items-center justify-center p-2 overflow-hidden ${item.bgClass}`}
                          >
                            {settings[item.key] ? (
                              <img
                                src={getMediaUrl(settings[item.key])}
                                alt={item.label}
                                className="max-h-full max-w-full object-contain"
                              />
                            ) : (
                              <ImageIcon size={24} className="text-gray-400" />
                            )}
                          </div>
                          <input
                            ref={item.refObj}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                handleUploadLogo(item.mode, e.target.files[0]);
                              }
                            }}
                          />
                          <button
                            type="button"
                            disabled={uploadingLogo === item.mode}
                            onClick={() => item.refObj.current?.click()}
                            className="w-full py-1.5 px-3 bg-gray-200 hover:bg-gray-300 dark:bg-[#202c33] dark:hover:bg-[#2a3942] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                          >
                            {uploadingLogo === item.mode ? (
                              <Loader2 size={13} className="animate-spin text-whatsapp-green" />
                            ) : (
                              <Upload size={13} />
                            )}
                            <span>Alterar</span>
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Login Screen Images */}
                    <div className="pt-2 border-t border-gray-200 dark:border-[#222e35] space-y-3">
                      <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300">
                        Personalização da Tela de Login
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-3 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold">Painel Lateral do Login</span>
                          <input
                            ref={fileInputSidePanelRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                handleUploadPublicFile("loginSidePanelImage", e.target.files[0]);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => fileInputSidePanelRef.current?.click()}
                            className="px-3 py-1.5 bg-gray-200 dark:bg-[#202c33] rounded-xl text-xs font-semibold"
                          >
                            Trocar
                          </button>
                        </div>
                        <div className="p-3 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold">Fundo da Tela de Login</span>
                          <input
                            ref={fileInputBgRef}
                            type="file"
                            accept="image/*,video/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                handleUploadPublicFile("loginBackgroundContent", e.target.files[0]);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => fileInputBgRef.current?.click()}
                            className="px-3 py-1.5 bg-gray-200 dark:bg-[#202c33] rounded-xl text-xs font-semibold"
                          >
                            Trocar
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Login Page Links */}
                    <div className="pt-2 border-t border-gray-200 dark:border-[#222e35] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300">
                          Links da Tela de Login (loginPageLinks)
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...loginLinks, { label: "", url: "" }];
                            setSettings({ ...settings, loginPageLinks: JSON.stringify(next) });
                          }}
                          className="text-xs text-whatsapp-green font-semibold flex items-center gap-1"
                        >
                          <Plus size={13} />
                          <span>Adicionar Link</span>
                        </button>
                      </div>
                      {loginLinks.map((lk, idx) => (
                        <div key={idx} className="flex gap-2 items-center">
                          <input
                            type="text"
                            placeholder="Texto do link"
                            value={lk.label}
                            onChange={(e) => {
                              const next = loginLinks.map((x, i) =>
                                i === idx ? { ...x, label: e.target.value } : x
                              );
                              setSettings({ ...settings, loginPageLinks: JSON.stringify(next) });
                            }}
                            className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                          />
                          <input
                            type="text"
                            placeholder="https://..."
                            value={lk.url}
                            onChange={(e) => {
                              const next = loginLinks.map((x, i) =>
                                i === idx ? { ...x, url: e.target.value } : x
                              );
                              setSettings({ ...settings, loginPageLinks: JSON.stringify(next) });
                            }}
                            className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = loginLinks.filter((_, i) => i !== idx);
                              setSettings({ ...settings, loginPageLinks: JSON.stringify(next) });
                            }}
                            className="p-1.5 text-red-400"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                      {loginLinks.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSetting("loginPageLinks", settings.loginPageLinks || "[]")
                          }
                          className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
                        >
                          Salvar Links de Login
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB: IA */}
                {currentTab === "ai" && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="border-b border-gray-200 dark:border-[#222e35] pb-3">
                      <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
                        <Bot size={16} className="text-whatsapp-green" />
                        Inteligência Artificial & Transcrição de Áudio
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-[#8696a0]">
                        Configure o provedor de IA para transcrição de áudios e integrações inteligentes
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                          Provedor de IA
                        </label>
                        <select
                          value={settings.aiProvider || "openai"}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSettings({ ...settings, aiProvider: val });
                            handleUpdateSetting("aiProvider", val);
                          }}
                          className="w-full sm:w-80 px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                        >
                          <option value="groq">Groq (Ultra Rápido / Whisper / Llama)</option>
                          <option value="openai">OpenAI (Whisper / GPT)</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                          Chave da API ({settings.aiProvider === "groq" ? "Groq API Key" : "OpenAI API Key"})
                        </label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <input
                              type={showApiKey ? "text" : "password"}
                              value={settings.openAiKey || ""}
                              onChange={(e) =>
                                setSettings({ ...settings, openAiKey: e.target.value })
                              }
                              className="w-full pl-3 pr-10 py-2 text-xs font-mono rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                              placeholder={settings.aiProvider === "groq" ? "gsk_..." : "sk-..."}
                            />
                            <button
                              type="button"
                              onClick={() => setShowApiKey(!showApiKey)}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                            >
                              {showApiKey ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleUpdateSetting("openAiKey", settings.openAiKey || "")}
                            className="px-4 py-2 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
                          >
                            Salvar Chave
                          </button>
                        </div>
                      </div>

                      {renderSelectCard(
                        "audioTranscriptions",
                        "Transcrição Automática de Áudios Recebidos",
                        "Transcreve mensagens de voz do cliente automaticamente para leitura rápida.",
                        [
                          { value: "disabled", label: "Desativado" },
                          { value: "enabled", label: "Ativado (Transcrever Áudios)" },
                        ],
                        "disabled"
                      )}
                    </div>
                  </div>
                )}

                {/* TAB: ARMAZENAMENTO & MÍDIA */}
                {currentTab === "storage" && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="border-b border-gray-200 dark:border-[#222e35] pb-3">
                      <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
                        <HardDrive size={16} className="text-whatsapp-green" />
                        Armazenamento, Limites & App
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { key: "uploadLimit", label: "Limite Máximo de Upload (MB)", def: "15" },
                        { key: "downloadLimit", label: "Limite Máximo de Download (MB)", def: "15" },
                      ].map((item) => (
                        <div
                          key={item.key}
                          className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2"
                        >
                          <label className="text-xs font-bold">{item.label}</label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min="1"
                              max="2048"
                              value={settings[item.key] || item.def}
                              onChange={(e) =>
                                setSettings({ ...settings, [item.key]: e.target.value })
                              }
                              className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateSetting(item.key, settings[item.key] || item.def)
                              }
                              className="px-3 py-2 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
                            >
                              Salvar
                            </button>
                          </div>
                        </div>
                      ))}

                      {isSuper && (
                        <>
                          {renderSelectCard(
                            "useMultiThreadedWbot",
                            "Baileys Multi-Thread (useMultiThreadedWbot)",
                            "Isola workers do WhatsApp para maior estabilidade em múltiplas conexões.",
                            [
                              { value: "disabled", label: "Desabilitado" },
                              { value: "enabled", label: "Habilitado" },
                            ],
                            "disabled"
                          )}
                          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2">
                            <label className="text-xs font-bold">Período de Carência (gracePeriod - dias)</label>
                            <div className="flex gap-2">
                              <input
                                type="number"
                                min="0"
                                value={settings.gracePeriod || "0"}
                                onChange={(e) =>
                                  setSettings({ ...settings, gracePeriod: e.target.value })
                                }
                                className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateSetting("gracePeriod", settings.gracePeriod || "0")
                                }
                                className="px-3 py-2 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
                              >
                                Salvar
                              </button>
                            </div>
                          </div>
                        </>
                      )}

                      {/* Proximity Sensor Earpiece Toggle */}
                      <div className="sm:col-span-2 p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-gray-800 dark:text-[#e9edef] block">
                            👂 Aproxime para Ouvir (Sensor de Proximidade Mobile)
                          </span>
                          <span className="text-[11px] text-gray-500 dark:text-[#8696a0] block">
                            Escurece a tela e alterna áudio para o auricular do telefone ao encostar no ouvido.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProximityEarpieceEnabled(!proximityEarpieceEnabled)}
                          className={`w-12 h-6 rounded-full transition-colors flex items-center px-0.5 shrink-0 ${
                            proximityEarpieceEnabled
                              ? "bg-whatsapp-green justify-end"
                              : "bg-gray-300 dark:bg-gray-600 justify-start"
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-white shadow-md" />
                        </button>
                      </div>

                      {/* App Version & Update */}
                      <div className="sm:col-span-2 p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold">Versão do App Ticketz Neo</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-whatsapp-green/20 text-whatsapp-green">
                              v{currentVersion}
                            </span>
                          </div>
                          {manualUpdateMsg && (
                            <span className="text-[11px] text-whatsapp-green font-semibold block mt-0.5">
                              ✓ {manualUpdateMsg}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={isCheckingUpdate}
                          onClick={async () => {
                            setManualUpdateMsg(null);
                            const res = await checkUpdatesManual();
                            if (!res.hasUpdate) {
                              setManualUpdateMsg("Você já está na versão mais recente!");
                              setTimeout(() => setManualUpdateMsg(null), 4000);
                            }
                          }}
                          className="px-4 py-2 bg-whatsapp-green text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2"
                        >
                          <RefreshCw size={14} className={isCheckingUpdate ? "animate-spin" : ""} />
                          <span>Verificar Atualizações</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB: GRUPOS, CADASTRO & IDIOMA */}
                {currentTab === "privacy" && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="border-b border-gray-200 dark:border-[#222e35] pb-3">
                      <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
                        <Bell size={16} className="text-whatsapp-green" />
                        Grupos do WhatsApp, Cadastro Público & Idioma
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {renderSelectCard(
                        "CheckMsgIsGroup",
                        "Ignorar Mensagens de Grupos",
                        "Não cria novos atendimentos a partir de mensagens de grupos.",
                        [
                          { value: "enabled", label: "Ativado (Ignorar Grupos)" },
                          { value: "disabled", label: "Desativado (Receber Grupos)" },
                        ],
                        "enabled"
                      )}
                      {renderSelectCard(
                        "groupsTab",
                        "Separar Grupos em Aba Exclusiva",
                        "Separa conversas de grupos da aba Abertos/Aguardando.",
                        [
                          { value: "disabled", label: "Desabilitado" },
                          { value: "enabled", label: "Habilitado" },
                        ],
                        "disabled",
                        settings.CheckMsgIsGroup === "enabled"
                      )}
                      {renderSelectCard(
                        "soundGroupNotifications",
                        "Notificações Sonoras para Grupos",
                        "Emite alerta sonoro quando chega mensagem em grupos.",
                        [
                          { value: "disabled", label: "Desabilitado" },
                          { value: "enabled", label: "Habilitado" },
                        ],
                        "disabled"
                      )}
                      {renderSelectCard(
                        "allowSignup",
                        "Permitir Cadastro na Tela de Login",
                        "Exibe opção de criar conta pública para novas empresas.",
                        [
                          { value: "disabled", label: "Desativado (Somente Admin)" },
                          { value: "enabled", label: "Ativado (Permitir Cadastro)" },
                        ],
                        "disabled"
                      )}
                      {renderSelectCard(
                        "defaultLanguage",
                        "Idioma Padrão do Sistema",
                        "Idioma base usado nas mensagens automáticas do servidor.",
                        [
                          { value: "pt", label: "Português (Brasil)" },
                          { value: "pt_PT", label: "Português (Portugal)" },
                          { value: "en", label: "English" },
                          { value: "es", label: "Español" },
                        ],
                        "pt"
                      )}
                    </div>

                    {/* reCAPTCHA v2 Settings (v1.0.143+) */}
                    <div className="pt-2 border-t border-gray-200 dark:border-[#222e35] space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        Proteção reCAPTCHA no Cadastro Público
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2">
                          <label className="text-xs font-bold text-gray-800 dark:text-[#e9edef] block">
                            reCAPTCHA Site Key (Chave Pública)
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={settings.recaptchaSiteKey || ""}
                              onChange={(e) =>
                                setSettings((prev) => ({
                                  ...prev,
                                  recaptchaSiteKey: e.target.value,
                                }))
                              }
                              placeholder="Opcional: 6Le..."
                              className="flex-1 px-3 py-2 text-xs font-mono rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateSetting(
                                  "recaptchaSiteKey",
                                  settings.recaptchaSiteKey || ""
                                )
                              }
                              className="px-3 py-2 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
                            >
                              Salvar
                            </button>
                          </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2">
                          <label className="text-xs font-bold text-gray-800 dark:text-[#e9edef] block">
                            reCAPTCHA Secret Key (Chave Secreta)
                          </label>
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <input
                                type={showRecaptchaSecret ? "text" : "password"}
                                value={settings.recaptchaSecretKey || ""}
                                onChange={(e) =>
                                  setSettings((prev) => ({
                                    ...prev,
                                    recaptchaSecretKey: e.target.value,
                                  }))
                                }
                                placeholder="Opcional"
                                className="w-full pl-3 pr-9 py-2 text-xs font-mono rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                              />
                              <button
                                type="button"
                                onClick={() => setShowRecaptchaSecret(!showRecaptchaSecret)}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                              >
                                {showRecaptchaSecret ? <EyeOff size={14} /> : <Eye size={14} />}
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateSetting(
                                  "recaptchaSecretKey",
                                  settings.recaptchaSecretKey || ""
                                )
                              }
                              className="px-3 py-2 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
                            >
                              Salvar
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUPER ADMIN TABS */}
                {isSuper && currentTab === "companies" && (
                  <CompaniesManagerPanel onStatus={showToast} />
                )}
                {isSuper && currentTab === "plans" && <PlansManagerPanel onStatus={showToast} />}
                {isSuper && currentTab === "helps" && <HelpsManagerPanel onStatus={showToast} />}
                {isSuper && currentTab === "payments" && (
                  <PaymentGatewayPanel
                    settings={settings}
                    onUpdateSetting={handleUpdateSetting}
                    savingKey={savingKey}
                    onStatus={showToast}
                  />
                )}
                {isSuper && currentTab === "i18n" && <I18nSettingsPanel onStatus={showToast} />}
                {isSuper && currentTab === "docker" && (
                  <ContainersAndLogsPanel onStatus={showToast} />
                )}

                {/* TAB: SISTEMA & SERVIDOR */}
                {currentTab === "server" && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="border-b border-gray-200 dark:border-[#222e35] pb-3">
                      <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
                        <Server size={16} className="text-whatsapp-green" />
                        Diagnóstico & Ações do Servidor
                      </h3>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold">Endpoint Backend Configurado</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-500/15 text-green-600 dark:text-green-400">
                            Online
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-gray-600 dark:text-[#8696a0] break-all">
                          {backendUrl}
                        </p>
                      </div>

                      {isSuper && (
                        <>
                          <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/20 space-y-2">
                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 block">
                              Extensão de Captura do Navegador
                            </span>
                            <p className="text-[11px] text-gray-600 dark:text-[#8696a0]">
                              Gera pacote ZIP atualizado da extensão configurada para esta URL.
                            </p>
                            <button
                              type="button"
                              disabled={buildingExtension}
                              onClick={async () => {
                                setBuildingExtension(true);
                                try {
                                  await api.post("/build-capture-extension");
                                  showToast({
                                    type: "success",
                                    text: "Compilação da extensão iniciada no backend.",
                                  });
                                } catch {
                                  showToast({
                                    type: "error",
                                    text: "Erro ao iniciar build da extensão.",
                                  });
                                } finally {
                                  setBuildingExtension(false);
                                }
                              }}
                              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50"
                            >
                              {buildingExtension ? "Compilando..." : "Gerar Extensão de Captura"}
                            </button>
                          </div>

                          <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/20 space-y-3">
                            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-xs">
                              <AlertTriangle size={16} />
                              <span>Reinicialização do Backend Ticketz</span>
                            </div>
                            <p className="text-[11px] text-gray-600 dark:text-[#8696a0]">
                              Reinicia o serviço backend do Ticketz para recarregar módulos e conexões.
                            </p>
                            <button
                              type="button"
                              onClick={handleRestartBackend}
                              disabled={restartLoading}
                              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 disabled:opacity-50"
                            >
                              {restartLoading ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <RefreshCw size={14} />
                              )}
                              <span>Reiniciar Servidor Agora</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
