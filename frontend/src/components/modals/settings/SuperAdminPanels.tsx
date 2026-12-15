import React, { useEffect, useState, useRef } from "react";
import {
  Building2,
  CreditCard,
  HelpCircle,
  Globe2,
  Container,
  Terminal,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  LogIn,
  RefreshCw,
  Upload,
  Download,
  Play,
  Square,
  Search,
  Wallet,
} from "lucide-react";
import api from "../../../services/api";
import socketService from "../../../services/socket";
import type { Company, Plan, HelpItem } from "../../../types";

interface SuperPanelProps {
  settings: Record<string, string>;
  onUpdateSetting: (key: string, value: string) => Promise<void>;
  savingKey: string | null;
  onStatus: (msg: { type: "success" | "error"; text: string }) => void;
}

/* ============================================================================
 * 1. EMPRESAS (CompaniesManager)
 * ============================================================================ */
export const CompaniesManagerPanel: React.FC<{
  onStatus: SuperPanelProps["onStatus"];
}> = ({ onStatus }) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Partial<Company> | null>(null);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cRes, pRes] = await Promise.all([
        api.get<Company[]>("/companies"),
        api.get<Plan[]>("/plans/list"),
      ]);
      setCompanies(Array.isArray(cRes.data) ? cRes.data : []);
      setPlans(Array.isArray(pRes.data) ? pRes.data : []);
    } catch (err: any) {
      onStatus({
        type: "error",
        text: err?.response?.data?.message || "Erro ao carregar empresas.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const incrementDueDate = () => {
    if (!editing?.dueDate) return;
    const base = new Date(editing.dueDate);
    if (isNaN(base.getTime())) return;
    const monthsMap: Record<string, number> = {
      MENSAL: 1,
      BIMESTRAL: 2,
      TRIMESTRAL: 3,
      SEMESTRAL: 6,
      ANUAL: 12,
    };
    const m = monthsMap[editing.recurrence || "MENSAL"] || 1;
    base.setMonth(base.getMonth() + m);
    setEditing({ ...editing, dueDate: base.toISOString().slice(0, 10) });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name?.trim() || !editing?.email?.trim()) {
      onStatus({ type: "error", text: "Preencha nome e e-mail da empresa." });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...editing,
        dueDate: editing.dueDate ? editing.dueDate : null,
      };
      if (editing.id) {
        await api.put(`/companies/${editing.id}`, payload);
      } else {
        await api.post("/companies", payload);
      }
      setEditing(null);
      await loadData();
      onStatus({ type: "success", text: "Empresa salva com sucesso!" });
    } catch (err: any) {
      onStatus({
        type: "error",
        text: err?.response?.data?.message || "Erro ao salvar empresa.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Company) => {
    if (!window.confirm(`Excluir permanentemente a empresa "${c.name}"?`)) return;
    try {
      await api.delete(`/companies/${c.id}`);
      await loadData();
      onStatus({ type: "success", text: "Empresa excluída." });
    } catch (err: any) {
      onStatus({
        type: "error",
        text: err?.response?.data?.message || "Erro ao excluir empresa.",
      });
    }
  };

  const handleImpersonate = async (companyId: number) => {
    if (!window.confirm("Acessar esta empresa como administrador temporário?")) return;
    try {
      const { data } = await api.post<any>(`/auth/impersonate/${companyId}`);
      if (data?.token && data?.user) {
        localStorage.setItem("impersonated", "true");
        localStorage.setItem("token", JSON.stringify(data.token));
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("companyId", String(data.user.companyId || companyId));
        window.location.reload();
      }
    } catch (err: any) {
      onStatus({
        type: "error",
        text: err?.response?.data?.message || "Não foi possível personificar esta empresa.",
      });
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-[#222e35] pb-3">
        <div>
          <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
            <Building2 size={16} className="text-whatsapp-green" />
            Gerenciar Empresas ({companies.length})
          </h3>
          <p className="text-xs text-gray-500 dark:text-[#8696a0]">
            Empresas, planos, vencimentos, campanhas e acesso administrativo
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              email: "",
              phone: "",
              planId: plans[0]?.id,
              status: true,
              campaignsEnabled: true,
              dueDate: "",
              recurrence: "MENSAL",
              language: "pt",
            })
          }
          className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus size={14} />
          <span>Nova Empresa</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Nome da Empresa *"
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
            <input
              type="email"
              placeholder="E-mail *"
              value={editing.email || ""}
              onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
            <input
              type="text"
              placeholder="Telefone"
              value={editing.phone || ""}
              onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
              className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={editing.planId || ""}
              onChange={(e) => setEditing({ ...editing, planId: Number(e.target.value) })}
              className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            >
              <option value="">Selecione um plano...</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.users}u / {p.connections}w)
                </option>
              ))}
            </select>

            <input
              type="date"
              value={editing.dueDate ? String(editing.dueDate).slice(0, 10) : ""}
              onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })}
              className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />

            <select
              value={editing.recurrence || "MENSAL"}
              onChange={(e) => setEditing({ ...editing, recurrence: e.target.value })}
              className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            >
              <option value="MENSAL">Mensal</option>
              <option value="BIMESTRAL">Bimestral</option>
              <option value="TRIMESTRAL">Trimestral</option>
              <option value="SEMESTRAL">Semestral</option>
              <option value="ANUAL">Anual</option>
            </select>

            <button
              type="button"
              onClick={incrementDueDate}
              className="px-3 py-2 text-xs rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold hover:bg-blue-500/20 transition"
            >
              + Somar Recorrência
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.status !== false}
                  onChange={(e) => setEditing({ ...editing, status: e.target.checked })}
                  className="rounded text-whatsapp-green"
                />
                <span>Ativa</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.campaignsEnabled)}
                  onChange={(e) =>
                    setEditing({ ...editing, campaignsEnabled: e.target.checked })
                  }
                  className="rounded text-whatsapp-green"
                />
                <span>Campanhas Habilitadas</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-gray-500"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Salvar Empresa"}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-10 text-xs text-gray-400 gap-2">
          <Loader2 size={18} className="animate-spin text-whatsapp-green" />
          <span>Carregando empresas...</span>
        </div>
      ) : (
        <div className="space-y-2">
          {companies.map((c) => (
            <div
              key={c.id}
              className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-gray-900 dark:text-[#e9edef]">
                    #{c.id} {c.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      c.status !== false
                        ? "bg-whatsapp-green/15 text-whatsapp-green"
                        : "bg-red-500/15 text-red-500"
                    }`}
                  >
                    {c.status !== false ? "Ativa" : "Inativa"}
                  </span>
                  {c.plan?.name && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-500/15 text-blue-500 font-semibold">
                      {c.plan.name}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-gray-500 dark:text-[#8696a0] mt-0.5 flex flex-wrap gap-2">
                  <span>{c.email}</span>
                  {c.dueDate && (
                    <span>• Vencimento: {new Date(c.dueDate).toLocaleDateString("pt-BR")}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleImpersonate(c.id)}
                  className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20 text-[11px] font-semibold flex items-center gap-1"
                  title="Entrar como esta empresa"
                >
                  <LogIn size={12} />
                  <span>Acessar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(c)}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33]"
                >
                  <Edit2 size={13} />
                </button>
                {c.id !== 1 && (
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
                    className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. PLANOS (PlansManager)
 * ============================================================================ */
export const PlansManagerPanel: React.FC<{
  onStatus: SuperPanelProps["onStatus"];
}> = ({ onStatus }) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Partial<Plan> | null>(null);
  const [saving, setSaving] = useState(false);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Plan[]>("/plans/list");
      setPlans(Array.isArray(data) ? data : []);
    } catch (err: any) {
      onStatus({
        type: "error",
        text: err?.response?.data?.message || "Erro ao carregar planos.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name?.trim()) return;
    setSaving(true);
    try {
      const payload = {
        ...editing,
        value: Number(editing.value || 0),
        users: Number(editing.users || 1),
        connections: Number(editing.connections || 1),
        queues: Number(editing.queues || 1),
      };
      if (editing.id) {
        await api.put(`/plans/${editing.id}`, payload);
      } else {
        await api.post("/plans", payload);
      }
      setEditing(null);
      await loadPlans();
      onStatus({ type: "success", text: "Plano salvo com sucesso!" });
    } catch (err: any) {
      onStatus({
        type: "error",
        text: err?.response?.data?.message || "Erro ao salvar plano.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Plan) => {
    if (!window.confirm(`Excluir plano "${p.name}"?`)) return;
    try {
      await api.delete(`/plans/${p.id}`);
      await loadPlans();
    } catch (err: any) {
      onStatus({
        type: "error",
        text: err?.response?.data?.message || "Erro ao excluir plano.",
      });
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-[#222e35] pb-3">
        <div>
          <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
            <CreditCard size={16} className="text-whatsapp-green" />
            Gerenciar Planos ({plans.length})
          </h3>
          <p className="text-xs text-gray-500 dark:text-[#8696a0]">
            Defina limites de usuários, conexões, filas e preços de assinatura
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              value: 0,
              currency: "BRL",
              users: 5,
              connections: 2,
              queues: 5,
              isPublic: true,
            })
          }
          className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus size={14} />
          <span>Novo Plano</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 mb-1">Nome *</label>
              <input
                type="text"
                required
                value={editing.name || ""}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 mb-1">Moeda</label>
              <select
                value={editing.currency || "BRL"}
                onChange={(e) => setEditing({ ...editing, currency: e.target.value })}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
              >
                <option value="BRL">BRL - Real Brasileiro</option>
                <option value="USD">USD - Dólar Americano</option>
                <option value="EUR">EUR - Euro</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 mb-1">Valor</label>
              <input
                type="number"
                step="0.01"
                value={editing.value ?? 0}
                onChange={(e) => setEditing({ ...editing, value: Number(e.target.value) })}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 mb-1">Usuários</label>
              <input
                type="number"
                value={editing.users ?? 1}
                onChange={(e) => setEditing({ ...editing, users: Number(e.target.value) })}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 mb-1">Conexões</label>
              <input
                type="number"
                value={editing.connections ?? 1}
                onChange={(e) => setEditing({ ...editing, connections: Number(e.target.value) })}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 mb-1">Filas</label>
              <input
                type="number"
                value={editing.queues ?? 1}
                onChange={(e) => setEditing({ ...editing, queues: Number(e.target.value) })}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isPublic !== false}
                onChange={(e) => setEditing({ ...editing, isPublic: e.target.checked })}
                className="rounded text-whatsapp-green"
              />
              <span>Público (Visível na tela de cadastro)</span>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-gray-500"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
              >
                {saving ? "Salvando..." : "Salvar Plano"}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={18} className="animate-spin text-whatsapp-green" />
        </div>
      ) : (
        <div className="space-y-2">
          {plans.map((p) => (
            <div
              key={p.id}
              className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-3"
            >
              <div>
                <span className="text-xs font-bold text-gray-900 dark:text-[#e9edef] block">
                  {p.name}
                </span>
                <span className="text-[11px] text-gray-500 dark:text-[#8696a0]">
                  {p.currency || "BRL"} {Number(p.value || 0).toFixed(2)} • {p.users} usuários •{" "}
                  {p.connections} conexões • {p.queues} filas •{" "}
                  {p.isPublic !== false ? "Público" : "Privado"}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(p)}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33]"
                >
                  <Edit2 size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. GERENCIAR AJUDA (HelpsManager)
 * ============================================================================ */
export const HelpsManagerPanel: React.FC<{
  onStatus: SuperPanelProps["onStatus"];
}> = ({ onStatus }) => {
  const [helps, setHelps] = useState<HelpItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Partial<HelpItem> | null>(null);

  const loadHelps = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<HelpItem[]>("/helps/list");
      setHelps(Array.isArray(data) ? data : []);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHelps();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title?.trim()) return;
    try {
      if (editing.id) {
        await api.put(`/helps/${editing.id}`, editing);
      } else {
        await api.post("/helps", editing);
      }
      setEditing(null);
      await loadHelps();
      onStatus({ type: "success", text: "Artigo de ajuda salvo!" });
    } catch (err: any) {
      onStatus({ type: "error", text: err?.response?.data?.message || "Erro ao salvar ajuda." });
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Excluir este item de ajuda?")) return;
    try {
      await api.delete(`/helps/${id}`);
      await loadHelps();
    } catch {}
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-[#222e35] pb-3">
        <div>
          <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
            <HelpCircle size={16} className="text-whatsapp-green" />
            Gerenciar Tutoriais de Ajuda ({helps.length})
          </h3>
          <p className="text-xs text-gray-500 dark:text-[#8696a0]">
            Vídeos do YouTube e manuais exibidos no menu Ajuda de todas as empresas
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ title: "", video: "", description: "" })}
          className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus size={14} />
          <span>Novo Tutorial</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Título *"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
            <input
              type="text"
              placeholder="Código do Vídeo YouTube (ex: dQw4w9WgXcQ)"
              value={editing.video || ""}
              onChange={(e) => setEditing({ ...editing, video: e.target.value })}
              className="px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Descrição"
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full p-2.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
          />
          <div className="flex justify-end gap-2">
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
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={18} className="animate-spin text-whatsapp-green" />
        </div>
      ) : (
        <div className="space-y-2">
          {helps.map((h) => (
            <div
              key={h.id}
              className="p-3 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-gray-900 dark:text-[#e9edef] truncate">
                  {h.title}
                </div>
                <div className="text-[11px] text-gray-500 dark:text-[#8696a0] truncate">
                  YouTube ID: {h.video || "-"} • {h.description}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(h)}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33]"
                >
                  <Edit2 size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(h.id)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 4. GATEWAYS DE PAGAMENTO (PaymentGateway: Pix Ticketz & Efí)
 * ============================================================================ */
export const PaymentGatewayPanel: React.FC<SuperPanelProps> = ({
  settings,
  onUpdateSetting,
  onStatus,
}) => {
  const [gw, setGw] = useState(settings._paymentGateway || "");
  const [local, setLocal] = useState<Record<string, string>>(settings);
  const certInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setLocal(settings);
    setGw(settings._paymentGateway || "");
  }, [settings]);

  const handleUploadEfiCert = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("settingKey", "efiCertFile");
    try {
      const { data } = await api.post<string>("/settings/privateFile", fd);
      const val = typeof data === "string" ? data : file.name;
      setLocal((p) => ({ ...p, _efiCertFile: val }));
      onStatus({ type: "success", text: "Certificado Efí enviado com sucesso!" });
    } catch (err: any) {
      onStatus({
        type: "error",
        text: err?.response?.data?.message || "Erro ao enviar certificado privado.",
      });
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="border-b border-gray-200 dark:border-[#222e35] pb-3">
        <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
          <Wallet size={16} className="text-whatsapp-green" />
          Gateways de Pagamento (Cobrança & Assinaturas)
        </h3>
        <p className="text-xs text-gray-500 dark:text-[#8696a0]">
          Configure a integração para emissão de faturas e recebimento automático via PIX
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
          Gateway Ativo
        </label>
        <select
          value={gw}
          onChange={async (e) => {
            const v = e.target.value;
            setGw(v);
            await onUpdateSetting("_paymentGateway", v);
          }}
          className="w-full sm:w-80 px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
        >
          <option value="">Nenhum (Desativado)</option>
          <option value="pixTicketz">Pix Ticketz (PixPDV)</option>
          <option value="efi">Efí (Gerencianet PIX)</option>
        </select>
      </div>

      {gw === "pixTicketz" && (
        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-3">
          <div className="text-xs font-bold text-whatsapp-green">Credenciais Pix Ticketz / PixPDV</div>
          {[
            { k: "_owenCnpj", l: "CNPJ" },
            { k: "_owenToken", l: "Token" },
            { k: "_owenSecretKey", l: "Secret Key" },
          ].map((f) => (
            <div key={f.k} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder={f.l}
                value={local[f.k] || ""}
                onChange={(e) => setLocal({ ...local, [f.k]: e.target.value })}
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] font-mono"
              />
              <button
                type="button"
                onClick={() => onUpdateSetting(f.k, local[f.k] || "")}
                className="px-3 py-2 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
              >
                Salvar {f.l}
              </button>
            </div>
          ))}
        </div>
      )}

      {gw === "efi" && (
        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-3">
          <div className="text-xs font-bold text-whatsapp-green">Credenciais Efí (Gerencianet)</div>
          <div className="flex items-center gap-2">
            <input
              ref={certInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) handleUploadEfiCert(e.target.files[0]);
              }}
            />
            <input
              type="text"
              readOnly
              value={local._efiCertFile || ""}
              placeholder="Certificado .p12 privado"
              className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            />
            <button
              type="button"
              onClick={() => certInputRef.current?.click()}
              className="px-3 py-2 rounded-xl bg-gray-200 dark:bg-[#202c33] text-xs font-semibold flex items-center gap-1"
            >
              <Upload size={13} />
              <span>Enviar .p12</span>
            </button>
          </div>
          {[
            { k: "_efiClientId", l: "Client ID" },
            { k: "_efiClientSecret", l: "Client Secret" },
            { k: "_efiPixKey", l: "Chave PIX Efí" },
          ].map((f) => (
            <div key={f.k} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder={f.l}
                value={local[f.k] || ""}
                onChange={(e) => setLocal({ ...local, [f.k]: e.target.value })}
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] font-mono"
              />
              <button
                type="button"
                onClick={() => onUpdateSetting(f.k, local[f.k] || "")}
                className="px-3 py-2 bg-whatsapp-green text-white text-xs font-semibold rounded-xl"
              >
                Salvar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 5. IDIOMAS / TRADUÇÕES (I18nSettings)
 * ============================================================================ */
export const I18nSettingsPanel: React.FC<{
  onStatus: SuperPanelProps["onStatus"];
}> = ({ onStatus }) => {
  const [languages, setLanguages] = useState<string[]>([]);
  const [selectedLang, setSelectedLang] = useState("");
  const [translations, setTranslations] = useState<{ key: string; value: string }[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get<{ languages: string[] }>("/translations/languages")
      .then(({ data }) => {
        const list = data?.languages || [];
        setLanguages(list);
        if (list.length > 0 && !selectedLang) setSelectedLang(list[0]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedLang) return;
    setLoading(true);
    api
      .get<any>("/translations", { params: { namespace: "backend", language: selectedLang } })
      .then(({ data }) => {
        if (Array.isArray(data)) setTranslations(data);
        else if (Array.isArray(data?.translations)) setTranslations(data.translations);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedLang]);

  const handleSaveEntry = async (key: string, value: string) => {
    try {
      await api.post("/translations", {
        namespace: "backend",
        language: selectedLang,
        key,
        value,
      });
      onStatus({ type: "success", text: `Tradução "${key}" atualizada.` });
    } catch (err: any) {
      onStatus({ type: "error", text: err?.response?.data?.message || "Erro ao salvar tradução." });
    }
  };

  const visible = translations.filter(
    (t) =>
      !filter.trim() ||
      t.key.toLowerCase().includes(filter.toLowerCase()) ||
      t.value.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="border-b border-gray-200 dark:border-[#222e35] pb-3">
        <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
          <Globe2 size={16} className="text-whatsapp-green" />
          Traduções do Backend (i18n)
        </h3>
        <p className="text-xs text-gray-500 dark:text-[#8696a0]">
          Personalize mensagens automáticas do servidor por idioma
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <select
          value={selectedLang}
          onChange={(e) => setSelectedLang(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
        >
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Filtrar chave ou texto..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={18} className="animate-spin text-whatsapp-green" />
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {visible.map((t, idx) => (
            <div
              key={t.key}
              className="p-2.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex flex-col sm:flex-row gap-2 sm:items-center"
            >
              <code className="text-[11px] font-mono text-gray-600 dark:text-gray-300 sm:w-56 shrink-0 truncate">
                {t.key}
              </code>
              <input
                type="text"
                value={t.value}
                onChange={(e) => {
                  const val = e.target.value;
                  setTranslations((prev) =>
                    prev.map((item, i) => (i === idx || item.key === t.key ? { ...item, value: val } : item))
                  );
                }}
                className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
              />
              <button
                type="button"
                onClick={() => handleSaveEntry(t.key, t.value)}
                className="px-3 py-1.5 rounded-lg bg-whatsapp-green text-white text-xs font-semibold shrink-0"
              >
                Salvar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 6. DOCKER CONTAINERS & BACKEND LOGS
 * ============================================================================ */
export const ContainersAndLogsPanel: React.FC<{
  onStatus: SuperPanelProps["onStatus"];
}> = ({ onStatus }) => {
  const [containers, setContainers] = useState<any[]>([]);
  const [dockerAvailable, setDockerAvailable] = useState(true);
  const [loadingContainers, setLoadingContainers] = useState(false);

  // Live backend logs state
  const [loggingEnabled, setLoggingEnabled] = useState(false);
  const [logLevel, setLogLevel] = useState("info");
  const [logFilter, setLogFilter] = useState("");
  const [logs, setLogs] = useState<any[]>([]);
  const consoleRef = useRef<HTMLDivElement | null>(null);

  const loadContainers = async () => {
    setLoadingContainers(true);
    try {
      const { data } = await api.get<any>("/docker/containers");
      setContainers(Array.isArray(data) ? data : data?.containers || []);
      setDockerAvailable(true);
    } catch {
      setDockerAvailable(false);
    } finally {
      setLoadingContainers(false);
    }
  };

  useEffect(() => {
    loadContainers();
  }, []);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    const onLog = (logInfo: any) => {
      if (logInfo?.logs?.[0]?.currentLevel) {
        setLogLevel(logInfo.logs[0].currentLevel);
      }
      setLogs((prev) => [...prev.slice(-300), logInfo]);
      setTimeout(() => {
        if (consoleRef.current) {
          consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
        }
      }, 30);
    };

    socket.on("backendlog", onLog);
    return () => {
      socket.off("backendlog", onLog);
      socket.emit("leaveBackendlog");
    };
  }, []);

  const toggleLogs = () => {
    const socket = socketService.getSocket();
    if (!socket) return;
    if (!loggingEnabled) {
      setLogs([]);
      socket.emit("joinBackendlog");
      setLoggingEnabled(true);
    } else {
      socket.emit("leaveBackendlog");
      setLoggingEnabled(false);
    }
  };

  const changeLogLevel = (lvl: string) => {
    setLogLevel(lvl);
    socketService.getSocket()?.emit("setLoglevel", lvl);
  };

  const exportLogs = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "backend_logs.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Live Backend Logs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 dark:border-[#222e35] pb-3">
          <div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-[#e9edef] flex items-center gap-2">
              <Terminal size={16} className="text-whatsapp-green" />
              Console de Logs do Backend em Tempo Real
            </h3>
            <p className="text-xs text-gray-500 dark:text-[#8696a0]">
              Stream ao vivo dos eventos do servidor (equivale ao ícone de Bug / Backendlogs)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={logLevel}
              onChange={(e) => changeLogLevel(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            >
              <option value="info">Info</option>
              <option value="debug">Debug</option>
              <option value="trace">Trace</option>
            </select>
            <button
              type="button"
              onClick={toggleLogs}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                loggingEnabled
                  ? "bg-red-500 text-white"
                  : "bg-whatsapp-green text-white"
              }`}
            >
              {loggingEnabled ? <Square size={12} /> : <Play size={12} />}
              <span>{loggingEnabled ? "Parar Stream" : "Iniciar Logs"}</span>
            </button>
            <button
              type="button"
              onClick={() => setLogs([])}
              className="px-2.5 py-1.5 rounded-xl bg-gray-200 dark:bg-[#202c33] text-xs"
              title="Limpar console"
            >
              Limpar
            </button>
            <button
              type="button"
              onClick={exportLogs}
              className="p-1.5 rounded-xl bg-gray-200 dark:bg-[#202c33] text-gray-600 dark:text-gray-300"
              title="Exportar logs JSON"
            >
              <Download size={14} />
            </button>
          </div>
        </div>

        <input
          type="text"
          placeholder="Filtrar linhas de log..."
          value={logFilter}
          onChange={(e) => setLogFilter(e.target.value)}
          className="w-full px-3 py-1.5 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
        />

        <div
          ref={consoleRef}
          className="h-64 w-full rounded-xl bg-[#0d1117] text-gray-200 p-3 font-mono text-[11px] overflow-y-auto space-y-1 border border-gray-800"
        >
          {logs.length === 0 ? (
            <div className="text-gray-500 italic">
              {loggingEnabled ? "Aguardando logs do servidor..." : "Clique em 'Iniciar Logs' para acompanhar em tempo real."}
            </div>
          ) : (
            logs
              .filter((l) => {
                if (!logFilter.trim()) return true;
                return JSON.stringify(l).toLowerCase().includes(logFilter.toLowerCase());
              })
              .map((l, i) => {
                const text = (l.logs || [])
                  .map((x: any) => (typeof x === "string" ? x : JSON.stringify(x)))
                  .join(" ");
                return (
                  <div key={i} className="leading-snug break-all">
                    <span className="text-gray-500">
                      [{l.timestamp ? new Date(l.timestamp).toLocaleTimeString() : "--:--"}]
                    </span>{" "}
                    <span className="text-emerald-400">{text}</span>
                  </div>
                );
              })
          )}
        </div>
      </div>

      {/* Docker Containers */}
      <div className="space-y-3 pt-2 border-t border-gray-200 dark:border-[#222e35]">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-xs text-gray-800 dark:text-[#e9edef] flex items-center gap-1.5">
              <Container size={15} className="text-blue-500" />
              Containers Docker (AutoInstaller)
            </h4>
          </div>
          <button
            type="button"
            onClick={loadContainers}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33]"
            title="Atualizar lista"
          >
            <RefreshCw size={14} className={loadingContainers ? "animate-spin" : ""} />
          </button>
        </div>

        {!dockerAvailable ? (
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#182229] text-xs text-gray-500">
            Socket Docker indisponível ou módulo ContainersManager não habilitado neste host.
          </div>
        ) : containers.length === 0 ? (
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#182229] text-xs text-gray-500">
            Nenhum container listado.
          </div>
        ) : (
          <div className="space-y-2">
            {containers.map((ct: any) => (
              <div
                key={ct.id || ct.Id}
                className="p-3 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-gray-900 dark:text-[#e9edef] truncate">
                    {ct.name || ct.Names?.[0] || ct.id}
                  </div>
                  <div className="text-[11px] text-gray-500 truncate">
                    {ct.image || ct.Image} • {ct.status || ct.Status}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await api.post(`/docker/containers/${ct.id || ct.Id}/restart`);
                        onStatus({ type: "success", text: `Container reiniciado.` });
                      } catch {
                        onStatus({ type: "error", text: `Falha ao reiniciar container.` });
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-semibold"
                  >
                    Reiniciar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
