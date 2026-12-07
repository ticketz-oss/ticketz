import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Megaphone,
  ListChecks,
  Settings2,
  Plus,
  Edit2,
  Trash2,
  Play,
  Square,
  BarChart2,
  Upload,
  Loader2,
  Users,
  ArrowLeft,
  Paperclip,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import api from "../../services/api";
import socketService from "../../services/socket";
import { useTickets } from "../../context/TicketsContext";
import { ModalShell } from "../common/ModalShell";
import type { Campaign, ContactList, ContactListItem } from "../../types";

export const CampaignsModal: React.FC = () => {
  const { activeModal, setActiveModal, whatsapps } = useTickets();
  const [tab, setTab] = useState<"campaigns" | "lists" | "config">("campaigns");

  // Campaigns
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Partial<Campaign> | null>(null);
  const [msgTabIdx, setMsgTabIdx] = useState(1);
  const [campaignAttachment, setCampaignAttachment] = useState<File | null>(null);
  const [reportData, setReportData] = useState<any | null>(null);
  const campaignFileRef = useRef<HTMLInputElement | null>(null);

  // Contact Lists
  const [contactLists, setContactLists] = useState<ContactList[]>([]);
  const [editingListName, setEditingListName] = useState<{ id?: number; name: string } | null>(null);
  const [activeListDetail, setActiveListDetail] = useState<ContactList | null>(null);
  const [listItems, setListItems] = useState<ContactListItem[]>([]);
  const [newItem, setNewItem] = useState({ name: "", number: "", email: "" });
  const importFileRef = useRef<HTMLInputElement | null>(null);
  const [importTargetListId, setImportTargetListId] = useState<number | null>(null);

  // Campaign Settings
  const [campSettings, setCampSettings] = useState<{
    messageInterval: number;
    longerIntervalAfter: number;
    greaterInterval: number;
    variables: { key: string; value: string }[];
  }>({
    messageInterval: 20,
    longerIntervalAfter: 20,
    greaterInterval: 60,
    variables: [],
  });
  const [newVar, setNewVar] = useState({ key: "", value: "" });
  const [savingSettings, setSavingSettings] = useState(false);

  const loadCampaigns = useCallback(async () => {
    setLoadingCampaigns(true);
    try {
      const [cRes, lRes] = await Promise.all([
        api.get<any>("/campaigns", { params: { pageNumber: 1 } }),
        api.get<any>("/contact-lists", { params: { pageNumber: 1 } }),
      ]);
      setCampaigns(Array.isArray(cRes.data?.records) ? cRes.data.records : []);
      setContactLists(Array.isArray(lRes.data?.records) ? lRes.data.records : []);
    } catch {}
    finally {
      setLoadingCampaigns(false);
    }
  }, []);

  const loadCampaignSettings = useCallback(async () => {
    try {
      const { data } = await api.get<any[]>("/campaign-settings");
      if (Array.isArray(data) && data.length > 0) {
        const obj: any = { ...campSettings };
        data.forEach((item) => {
          try {
            obj[item.key] = JSON.parse(item.value);
          } catch {
            obj[item.key] = item.value;
          }
        });
        setCampSettings(obj);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (activeModal === "campaigns") {
      loadCampaigns();
      loadCampaignSettings();
    }
  }, [activeModal, loadCampaigns, loadCampaignSettings]);

  useEffect(() => {
    if (activeModal !== "campaigns") return;
    const socket = socketService.getSocket();
    const companyId = localStorage.getItem("companyId");
    if (!socket || !companyId) return;
    const onCamp = () => loadCampaigns();
    socket.on(`company-${companyId}-campaign`, onCamp);
    socket.on(`company-${companyId}-contactlist`, onCamp);
    return () => {
      socket.off(`company-${companyId}-campaign`, onCamp);
      socket.off(`company-${companyId}-contactlist`, onCamp);
    };
  }, [activeModal, loadCampaigns]);

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign?.name?.trim()) return;
    try {
      const payload: any = {};
      Object.entries(editingCampaign).forEach(([k, v]) => {
        if (k === "scheduledAt" && v) {
          payload[k] = String(v).replace("T", " ").slice(0, 19);
        } else {
          payload[k] = v === "" ? null : v;
        }
      });

      let savedId = editingCampaign.id;
      if (savedId) {
        await api.put(`/campaigns/${savedId}`, payload);
      } else {
        const { data } = await api.post<Campaign>("/campaigns", payload);
        savedId = data.id;
      }

      if (campaignAttachment && savedId) {
        const fd = new FormData();
        fd.append("file", campaignAttachment);
        await api.post(`/campaigns/${savedId}/media-upload`, fd);
      }

      setEditingCampaign(null);
      setCampaignAttachment(null);
      await loadCampaigns();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Erro ao salvar campanha.");
    }
  };

  const openReport = async (id: number) => {
    try {
      const { data } = await api.get(`/campaigns/${id}`);
      setReportData(data);
    } catch {}
  };

  const loadListItems = async (list: ContactList) => {
    setActiveListDetail(list);
    try {
      const { data } = await api.get<any>("/contact-list-items", {
        params: { contactListId: list.id, pageNumber: 1 },
      });
      setListItems(Array.isArray(data?.contacts) ? data.contacts : []);
    } catch {}
  };

  const handleAddListItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeListDetail || !newItem.name.trim() || !newItem.number.trim()) return;
    try {
      await api.post("/contact-list-items", {
        ...newItem,
        contactListId: activeListDetail.id,
      });
      setNewItem({ name: "", number: "", email: "" });
      loadListItems(activeListDetail);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Erro ao adicionar contato na lista.");
    }
  };

  const handleImportSpreadsheet = async (file: File) => {
    if (!importTargetListId) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      await api.post(`/contact-lists/${importTargetListId}/upload`, fd);
      await loadCampaigns();
      if (activeListDetail?.id === importTargetListId) {
        loadListItems(activeListDetail);
      }
      alert("Planilha importada com sucesso!");
    } catch {
      alert("Erro ao importar arquivo para lista.");
    }
  };

  return (
    <ModalShell
      open={activeModal === "campaigns"}
      onClose={() => setActiveModal(null)}
      title="Campanhas & Disparos em Massa"
      subtitle="Gerencie campanhas, listas de contatos e intervalos de envio"
      icon={<Megaphone size={19} />}
      size="xl"
    >
      {/* Top Tabs */}
      <div className="px-5 pt-2.5 bg-gray-50 dark:bg-[#182229] border-b border-gray-200 dark:border-[#222e35] flex items-center gap-2 overflow-x-auto shrink-0">
        {[
          { id: "campaigns" as const, label: "Listagem de Campanhas", icon: Megaphone },
          { id: "lists" as const, label: "Listas de Contatos", icon: ListChecks },
          { id: "config" as const, label: "Configurações de Disparo", icon: Settings2 },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
                active
                  ? "border-whatsapp-green text-whatsapp-green"
                  : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              <Icon size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
        {/* TAB 1: CAMPAIGNS */}
        {tab === "campaigns" && (
          <>
            {reportData ? (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => setReportData(null)}
                  className="text-xs font-semibold text-whatsapp-green flex items-center gap-1"
                >
                  <ArrowLeft size={14} />
                  <span>Voltar às Campanhas</span>
                </button>
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">{reportData.campaign?.name}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-whatsapp-green/15 text-whatsapp-green">
                      {reportData.campaign?.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { l: "Contatos Válidos", v: reportData.valids || 0 },
                      { l: "Entregues", v: reportData.delivered || 0 },
                      { l: "Confirmações Solicitadas", v: reportData.confirmationRequested || 0 },
                      { l: "Confirmados", v: reportData.confirmed || 0 },
                    ].map((s) => (
                      <div
                        key={s.l}
                        className="p-3 rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                      >
                        <span className="text-[10px] text-gray-400 block">{s.l}</span>
                        <span className="text-lg font-black">{s.v}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span>Progresso</span>
                      <span>
                        {reportData.valids > 0
                          ? Math.round((reportData.delivered / reportData.valids) * 100)
                          : 0}
                        %
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-gray-200 dark:bg-[#202c33] overflow-hidden">
                      <div
                        className="h-full bg-whatsapp-green transition-all"
                        style={{
                          width: `${
                            reportData.valids > 0
                              ? Math.min(100, (reportData.delivered / reportData.valids) * 100)
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : editingCampaign ? (
              <form
                onSubmit={handleSaveCampaign}
                className="p-4 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">
                    {editingCampaign.id ? "Editar Campanha" : "Nova Campanha"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Nome da Campanha *"
                    value={editingCampaign.name || ""}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, name: e.target.value })
                    }
                    className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                  <select
                    value={editingCampaign.contactListId || ""}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        contactListId: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  >
                    <option value="">Lista de Contatos...</option>
                    {contactLists.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={editingCampaign.whatsappId || ""}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        whatsappId: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  >
                    <option value="">Conexão WhatsApp...</option>
                    {whatsapps.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="datetime-local"
                    value={
                      editingCampaign.scheduledAt
                        ? String(editingCampaign.scheduledAt).replace(" ", "T").slice(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, scheduledAt: e.target.value })
                    }
                    className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                </div>

                {/* 5 Message Variations */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setMsgTabIdx(n)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                          msgTabIdx === n
                            ? "bg-whatsapp-green text-white"
                            : "bg-white dark:bg-[#202c33] text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        Mensagem {n}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    placeholder={`Texto da mensagem ${msgTabIdx} (use {nome}, {numero}, {email})...`}
                    value={(editingCampaign as any)[`message${msgTabIdx}`] || ""}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        [`message${msgTabIdx}`]: e.target.value,
                      })
                    }
                    className="w-full p-2.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                  {editingCampaign.confirmation && (
                    <textarea
                      rows={2}
                      placeholder={`Mensagem de confirmação ${msgTabIdx}...`}
                      value={(editingCampaign as any)[`confirmationMessage${msgTabIdx}`] || ""}
                      onChange={(e) =>
                        setEditingCampaign({
                          ...editingCampaign,
                          [`confirmationMessage${msgTabIdx}`]: e.target.value,
                        })
                      }
                      className="w-full p-2.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingCampaign.confirmation)}
                        onChange={(e) =>
                          setEditingCampaign({
                            ...editingCampaign,
                            confirmation: e.target.checked,
                          })
                        }
                        className="rounded text-whatsapp-green"
                      />
                      <span>Solicitar Confirmação</span>
                    </label>
                    <input
                      ref={campaignFileRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) setCampaignAttachment(e.target.files[0]);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => campaignFileRef.current?.click()}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs flex items-center gap-1"
                    >
                      <Paperclip size={12} />
                      <span>
                        {campaignAttachment
                          ? campaignAttachment.name
                          : editingCampaign.mediaName || "Anexar Mídia"}
                      </span>
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingCampaign(null)}
                      className="px-3 py-1.5 rounded-xl text-xs text-gray-500"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
                    >
                      Salvar Campanha
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCampaign({
                        name: "",
                        status: "INATIVA",
                        confirmation: false,
                        scheduledAt: "",
                        whatsappId: whatsapps[0]?.id || null,
                        contactListId: contactLists[0]?.id || null,
                      })
                    }
                    className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Plus size={14} />
                    <span>Nova Campanha</span>
                  </button>
                </div>

                {loadingCampaigns ? (
                  <div className="flex justify-center py-10">
                    <Loader2 size={22} className="animate-spin text-whatsapp-green" />
                  </div>
                ) : campaigns.length === 0 ? (
                  <div className="p-10 text-center text-xs text-gray-400">
                    Nenhuma campanha cadastrada.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {campaigns.map((c) => (
                      <div
                        key={c.id}
                        className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold">{c.name}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-whatsapp-green/15 text-whatsapp-green">
                              {c.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-gray-500 dark:text-[#8696a0] mt-0.5 flex flex-wrap gap-2">
                            <span>Lista: {c.contactList?.name || "-"}</span>
                            <span>• Linha: {c.whatsapp?.name || "-"}</span>
                            {c.scheduledAt && (
                              <span>
                                • Agendado: {new Date(c.scheduledAt).toLocaleString("pt-BR")}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openReport(c.id)}
                            className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-500/10"
                            title="Relatório da Campanha"
                          >
                            <BarChart2 size={14} />
                          </button>
                          {c.status === "EM_ANDAMENTO" && (
                            <button
                              type="button"
                              onClick={async () => {
                                await api.post(`/campaigns/${c.id}/cancel`);
                                loadCampaigns();
                              }}
                              className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-500/10"
                              title="Cancelar disparos"
                            >
                              <Square size={14} />
                            </button>
                          )}
                          {c.status === "CANCELADA" && (
                            <button
                              type="button"
                              onClick={async () => {
                                await api.post(`/campaigns/${c.id}/restart`);
                                loadCampaigns();
                              }}
                              className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/10"
                              title="Reiniciar disparos"
                            >
                              <Play size={14} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingCampaign(c)}
                            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33]"
                            title="Editar"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (window.confirm(`Excluir campanha "${c.name}"?`)) {
                                await api.delete(`/campaigns/${c.id}`);
                                loadCampaigns();
                              }
                            }}
                            className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                            title="Excluir"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* TAB 2: CONTACT LISTS */}
        {tab === "lists" && (
          <>
            <input
              ref={importFileRef}
              type="file"
              accept=".xls,.xlsx,.csv"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) handleImportSpreadsheet(e.target.files[0]);
              }}
            />

            {activeListDetail ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveListDetail(null)}
                    className="text-xs font-semibold text-whatsapp-green flex items-center gap-1"
                  >
                    <ArrowLeft size={14} />
                    <span>Voltar às Listas</span>
                  </button>
                  <span className="text-xs font-bold">Lista: {activeListDetail.name}</span>
                </div>

                <form onSubmit={handleAddListItem} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Nome *"
                    value={newItem.name}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    className="px-3 py-1.5 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Número com DDI/DDD *"
                    value={newItem.number}
                    onChange={(e) => setNewItem({ ...newItem, number: e.target.value })}
                    className="px-3 py-1.5 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                  <input
                    type="email"
                    placeholder="E-mail (opcional)"
                    value={newItem.email}
                    onChange={(e) => setNewItem({ ...newItem, email: e.target.value })}
                    className="px-3 py-1.5 text-xs rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
                  >
                    Adicionar Contato
                  </button>
                </form>

                <div className="space-y-1.5">
                  {listItems.map((it) => (
                    <div
                      key={it.id}
                      className="p-2.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        {it.isWhatsappValid ? (
                          <CheckCircle2 size={14} className="text-emerald-500" />
                        ) : (
                          <XCircle size={14} className="text-gray-400" />
                        )}
                        <span className="font-semibold">{it.name}</span>
                        <span className="font-mono text-gray-500">{it.number}</span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.delete(`/contact-list-items/${it.id}`);
                          loadListItems(activeListDetail);
                        }}
                        className="p-1 text-red-400"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setEditingListName({ name: "" })}
                    className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Plus size={14} />
                    <span>Nova Lista de Contatos</span>
                  </button>
                </div>

                {editingListName && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!editingListName.name.trim()) return;
                      if (editingListName.id) {
                        await api.put(`/contact-lists/${editingListName.id}`, {
                          name: editingListName.name.trim(),
                        });
                      } else {
                        await api.post("/contact-lists", { name: editingListName.name.trim() });
                      }
                      setEditingListName(null);
                      loadCampaigns();
                    }}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex gap-2"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Nome da Lista *"
                      value={editingListName.name}
                      onChange={(e) =>
                        setEditingListName({ ...editingListName, name: e.target.value })
                      }
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
                    >
                      Salvar
                    </button>
                  </form>
                )}

                {contactLists.map((l) => (
                  <div
                    key={l.id}
                    className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold">{l.name}</div>
                      <div className="text-[11px] text-gray-500">
                        Contatos: {l.contactsCount ?? 0}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => loadListItems(l)}
                        className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-500 text-xs font-semibold flex items-center gap-1"
                      >
                        <Users size={13} />
                        <span>Contatos</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImportTargetListId(l.id);
                          importFileRef.current?.click();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 text-xs font-semibold flex items-center gap-1"
                      >
                        <Upload size={13} />
                        <span>Importar XLSX/CSV</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingListName({ id: l.id, name: l.name })}
                        className="p-1.5 text-gray-500"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (window.confirm(`Excluir lista "${l.name}"?`)) {
                            await api.delete(`/contact-lists/${l.id}`);
                            loadCampaigns();
                          }
                        }}
                        className="p-1.5 text-red-400"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* TAB 3: CAMPAIGNS CONFIG */}
        {tab === "config" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: "messageInterval", label: "Intervalo entre mensagens (seg)" },
                { key: "longerIntervalAfter", label: "Intervalo maior após X envios" },
                { key: "greaterInterval", label: "Duração do intervalo maior (seg)" },
              ].map((f) => (
                <div
                  key={f.key}
                  className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35]"
                >
                  <label className="block text-[11px] font-bold mb-1">{f.label}</label>
                  <input
                    type="number"
                    value={(campSettings as any)[f.key] ?? 20}
                    onChange={(e) =>
                      setCampSettings({ ...campSettings, [f.key]: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-3">
              <div className="text-xs font-bold">Variáveis Personalizadas de Disparo</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Atalho (ex: link_site)"
                  value={newVar.key}
                  onChange={(e) => setNewVar({ ...newVar, key: e.target.value })}
                  className="px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                />
                <input
                  type="text"
                  placeholder="Conteúdo substituído"
                  value={newVar.value}
                  onChange={(e) => setNewVar({ ...newVar, value: e.target.value })}
                  className="px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newVar.key.trim()) return;
                    setCampSettings((prev) => ({
                      ...prev,
                      variables: [...(prev.variables || []), { ...newVar }],
                    }));
                    setNewVar({ key: "", value: "" });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
                >
                  Adicionar Variável
                </button>
              </div>
              {(campSettings.variables || []).map((v, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white dark:bg-[#202c33]">
                  <span>
                    <code>{`{${v.key}}`}</code> → {v.value}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCampSettings((prev) => ({
                        ...prev,
                        variables: prev.variables.filter((_, idx) => idx !== i),
                      }))
                    }
                    className="text-red-400"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingSettings}
                onClick={async () => {
                  setSavingSettings(true);
                  try {
                    await api.post("/campaign-settings", { settings: campSettings });
                    alert("Configurações de campanha salvas!");
                  } finally {
                    setSavingSettings(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
              >
                {savingSettings ? "Salvando..." : "Salvar Configurações"}
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};

export default CampaignsModal;
