import React, { useState, useEffect } from "react";
import { User as UserIcon, Save, Loader2, LogOut, ShieldAlert, Info } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useTickets } from "../../context/TicketsContext";
import { useSettingsContext } from "../../context/SettingsContext";
import { useAppUpdate } from "../../context/AppUpdateContext";
import { ModalShell } from "../common/ModalShell";

export const ProfileModal: React.FC = () => {
  const { activeModal, setActiveModal } = useTickets();
  const { user, logout, updateSessionUser } = useAuth();
  const { settings } = useSettingsContext();
  const { currentVersion } = useAppUpdate();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const isImpersonated = localStorage.getItem("impersonated") === "true";

  useEffect(() => {
    if (activeModal === "profile" && user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPassword("");
      setMsg(null);
    }
  }, [activeModal, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !name.trim() || !email.trim()) return;
    setSaving(true);
    setMsg(null);
    try {
      const payload: any = { name: name.trim(), email: email.trim() };
      if (password.trim()) payload.password = password.trim();
      const { data } = await api.put<any>(`/users/${user.id}`, payload);
      updateSessionUser({ ...user, ...data, name: name.trim(), email: email.trim() });
      setPassword("");
      setMsg({ type: "ok", text: "Perfil atualizado com sucesso!" });
    } catch (err: any) {
      setMsg({
        type: "err",
        text: err?.response?.data?.message || "Erro ao atualizar perfil.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReturnFromImpersonation = async () => {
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

  const userCompanyId = Number(user?.companyId ?? user?.company?.id ?? 0);
  const showDueDate = user?.profile === "admin" && userCompanyId !== 1 && user?.company?.dueDate;

  return (
    <ModalShell
      open={activeModal === "profile"}
      onClose={() => setActiveModal(null)}
      title="Meu Perfil & Conta"
      subtitle={`${user?.company?.name || "Empresa"} • ${
        user?.super ? "Super Admin" : user?.profile === "admin" ? "Administrador" : "Atendente"
      }`}
      icon={<UserIcon size={19} />}
      size="sm"
    >
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {isImpersonated && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
              <ShieldAlert size={15} />
              <span>Acesso Temporário (Personificação Ativa)</span>
            </div>
            <button
              type="button"
              onClick={handleReturnFromImpersonation}
              className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
            >
              Voltar para Super Admin
            </button>
          </div>
        )}

        {showDueDate && (
          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-600 dark:text-blue-400">
            Assinatura válida até:{" "}
            <strong>
              {new Date(user!.company!.dueDate!).toLocaleDateString("pt-BR")}
            </strong>
          </div>
        )}

        {msg && (
          <div
            className={`p-3 rounded-xl text-xs font-medium ${
              msg.type === "ok"
                ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/30"
                : "bg-red-500/10 text-red-500 border border-red-500/30"
            }`}
          >
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-gray-500 mb-1">Nome</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-gray-500 mb-1">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-gray-500 mb-1">
              Nova Senha (deixe vazio para manter a atual)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-whatsapp-green text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>Salvar Dados do Perfil</span>
          </button>
        </form>

        <div className="pt-4 border-t border-gray-200 dark:border-[#222e35] flex items-center justify-between text-[11px] text-gray-500">
          <span className="flex items-center gap-1.5">
            <Info size={13} className="text-whatsapp-green" />
            <span>
              {settings.appName || "Ticketz Neo"} v{currentVersion}
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Deseja realmente sair do sistema?")) {
                setActiveModal(null);
                logout();
              }
            }}
            className="text-red-500 font-bold flex items-center gap-1 hover:underline"
          >
            <LogOut size={13} />
            <span>Sair da Conta</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

export default ProfileModal;
