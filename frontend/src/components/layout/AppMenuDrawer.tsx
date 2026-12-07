import React, { useState } from "react";
import {
  X,
  MessageSquare,
  Plus,
  CheckSquare,
  Zap,
  Users,
  CalendarClock,
  Tag,
  MessagesSquare,
  HelpCircle,
  Megaphone,
  BarChart3,
  Smartphone,
  Layers,
  UserCog,
  Code2,
  Wallet,
  Settings,
  Bell,
  Sun,
  Moon,
  LogOut,
  User as UserIcon,
  ShieldAlert,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useTickets, type ModalType } from "../../context/TicketsContext";
import { useSettingsContext } from "../../context/SettingsContext";
import { useNotification } from "../../context/NotificationContext";
import { useAppUpdate } from "../../context/AppUpdateContext";
import { useEscapeKey } from "../common/useEscapeKey";

interface NavEntry {
  id: string;
  label: string;
  icon: React.FC<{ size?: number; className?: string }>;
  modal: ModalType;
  badge?: number | string;
  badgeColor?: "green" | "red";
  adminOnly?: boolean;
}

export const AppMenuDrawer: React.FC = () => {
  const { user, logout } = useAuth();
  const { settings, getMediaUrl } = useSettingsContext();
  const { muted } = useNotification();
  const { currentVersion } = useAppUpdate();
  const {
    mobileMenuOpen,
    setMobileMenuOpen,
    activeModal,
    setActiveModal,
    tabCounts,
    whatsapps,
    unreadChatsCount,
  } = useTickets();

  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  useEscapeKey(() => setMobileMenuOpen(false), mobileMenuOpen);

  if (!mobileMenuOpen) return null;

  const isAdmin = user?.profile === "admin";
  const isImpersonated = localStorage.getItem("impersonated") === "true";

  const hasConnectionWarning = whatsapps.some(
    (w) =>
      w.status === "qrcode" ||
      w.status === "PAIRING" ||
      w.status === "DISCONNECTED" ||
      w.status === "TIMEOUT" ||
      w.status === "OPENING"
  );

  const toggleTheme = () => {
    const root = document.documentElement;
    if (root.classList.contains("dark")) {
      root.classList.remove("dark");
      setIsDark(false);
    } else {
      root.classList.add("dark");
      setIsDark(true);
    }
  };

  const openModule = (modal: ModalType) => {
    setActiveModal(modal);
    setMobileMenuOpen(false);
  };

  const handleBackToSuper = async () => {
    try {
      const { data } = await api.post<any>("/auth/impersonate/back");
      localStorage.removeItem("impersonated");
      if (data?.token && data?.user) {
        localStorage.setItem("token", JSON.stringify(data.token));
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("companyId", String(data.user.companyId || 1));
      }
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  const serviceItems: NavEntry[] = [
    {
      id: "tickets",
      label: "Atendimentos",
      icon: MessageSquare,
      modal: null,
      badge: tabCounts.open > 0 ? tabCounts.open : undefined,
      badgeColor: "green",
    },
    { id: "newTicket", label: "Novo Atendimento", icon: Plus, modal: "newTicket" },
    { id: "todolist", label: "Tarefas / Lembretes", icon: CheckSquare, modal: "todolist" },
    { id: "quickMessages", label: "Respostas Rápidas", icon: Zap, modal: "quickMessages" },
    { id: "contacts", label: "Contatos", icon: Users, modal: "contacts" },
    { id: "schedules", label: "Agendamentos", icon: CalendarClock, modal: "schedules" },
    { id: "tags", label: "Tags / Etiquetas", icon: Tag, modal: "tags" },
    {
      id: "chats",
      label: "Chat Interno",
      icon: MessagesSquare,
      modal: "chats",
      badge: unreadChatsCount > 0 ? unreadChatsCount : undefined,
      badgeColor: "green",
    },
    { id: "helps", label: "Ajuda & Tutoriais", icon: HelpCircle, modal: "helps" },
    { id: "announcements", label: "Informativos", icon: Megaphone, modal: "announcements" },
  ];

  const adminItems: NavEntry[] = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3, modal: "dashboard", adminOnly: true },
    { id: "campaigns", label: "Campanhas & Listas", icon: Megaphone, modal: "campaigns", adminOnly: true },
    {
      id: "connections",
      label: "Conexões WhatsApp",
      icon: Smartphone,
      modal: "connections",
      badge: hasConnectionWarning ? "!" : undefined,
      badgeColor: "red",
      adminOnly: true,
    },
    { id: "queues", label: "Filas & Chatbot", icon: Layers, modal: "queues", adminOnly: true },
    { id: "users", label: "Usuários", icon: UserCog, modal: "users", adminOnly: true },
    { id: "messagesApi", label: "API de Mensagens", icon: Code2, modal: "messagesApi", adminOnly: true },
    { id: "financeiro", label: "Financeiro & Assinatura", icon: Wallet, modal: "financeiro", adminOnly: true },
    { id: "settings", label: "Configurações", icon: Settings, modal: "settings", adminOnly: true },
  ];

  const brandLogo = isDark
    ? settings.appLogoDark || settings.appLogoLight
    : settings.appLogoLight || settings.appLogoDark;

  const renderSection = (title: string, items: NavEntry[]) => (
    <div className="space-y-1">
      <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-[#8696a0]">
        {title}
      </div>
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.modal === activeModal || (item.modal === null && activeModal === null);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => openModule(item.modal)}
            className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold transition ${
              active
                ? "bg-whatsapp-green text-white shadow-xs"
                : "text-gray-700 dark:text-[#e9edef] hover:bg-gray-100 dark:hover:bg-[#202c33]"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon size={17} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </div>
            {item.badge !== undefined && (
              <span
                className={`px-1.5 min-w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                  item.badgeColor === "red"
                    ? "bg-red-500 text-white"
                    : active
                    ? "bg-white text-whatsapp-green"
                    : "bg-whatsapp-green text-white"
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex animate-fadeIn"
      onClick={() => setMobileMenuOpen(false)}
    >
      <div
        className="w-72 sm:w-80 max-w-[85vw] h-full bg-white dark:bg-[#111b21] border-r border-gray-200 dark:border-[#222e35] shadow-2xl flex flex-col overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-4 py-3.5 bg-[#f0f2f5] dark:bg-[#202c33] border-b border-gray-200 dark:border-[#2a3942] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-whatsapp-green flex items-center justify-center text-white font-bold overflow-hidden p-1 shrink-0">
              {brandLogo ? (
                <img src={getMediaUrl(brandLogo)} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <span>💬</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-gray-900 dark:text-[#e9edef] truncate">
                {settings.appName || "Ticketz Neo"}
              </div>
              <div className="text-[10px] text-gray-500 dark:text-[#8696a0] truncate">
                {user?.company?.name || `v${currentVersion}`}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-[#2a3942]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Impersonation banner */}
        {isImpersonated && (
          <div className="px-4 py-2 bg-amber-500/15 border-b border-amber-500/30 flex items-center justify-between gap-2 shrink-0">
            <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <ShieldAlert size={13} />
              <span>Empresa personificada</span>
            </span>
            <button
              type="button"
              onClick={handleBackToSuper}
              className="px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] font-bold"
            >
              Voltar Admin
            </button>
          </div>
        )}

        {/* User Profile Shortcut */}
        <button
          type="button"
          onClick={() => openModule("profile")}
          className="mx-3 mt-3 p-2.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-2 hover:border-whatsapp-green/50 transition text-left shrink-0"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-whatsapp-green/15 text-whatsapp-green flex items-center justify-center shrink-0">
              <UserIcon size={16} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-gray-900 dark:text-[#e9edef] truncate">
                {user?.name || "Meu Perfil"}
              </div>
              <div className="text-[10px] text-gray-500 dark:text-[#8696a0] truncate">
                {user?.super
                  ? "Super Administrador"
                  : isAdmin
                  ? "Administrador"
                  : "Atendente"}
              </div>
            </div>
          </div>
          <span className="text-[10px] text-whatsapp-green font-semibold">Perfil</span>
        </button>

        {/* Scrollable Menu Groups */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3">
          {renderSection("Atendimento", serviceItems)}
          {isAdmin && (
            <>
              <div className="h-px bg-gray-200 dark:bg-[#222e35]" />
              {renderSection("Gerência & Administração", adminItems)}
            </>
          )}
        </div>

        {/* Footer quick controls */}
        <div className="p-3 bg-gray-50 dark:bg-[#182229] border-t border-gray-200 dark:border-[#222e35] grid grid-cols-3 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openModule("notifications")}
            className="py-2 rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-[11px] font-semibold flex items-center justify-center gap-1"
          >
            <Bell size={13} className={muted ? "text-red-500" : "text-whatsapp-green"} />
            <span>Sons</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="py-2 rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-[11px] font-semibold flex items-center justify-center gap-1"
          >
            {isDark ? <Sun size={13} /> : <Moon size={13} />}
            <span>{isDark ? "Claro" : "Escuro"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Deseja realmente sair do sistema?")) {
                setMobileMenuOpen(false);
                logout();
              }
            }}
            className="py-2 rounded-xl bg-red-500/10 text-red-500 text-[11px] font-semibold flex items-center justify-center gap-1"
          >
            <LogOut size={13} />
            <span>Sair</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppMenuDrawer;
