import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Layers,
  Plus,
  Edit2,
  Trash2,
  Clock,
  GitBranch,
  Paperclip,
  Save,
  Loader2,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import api from "../../services/api";
import { useTickets } from "../../context/TicketsContext";
import { useAuth } from "../../context/AuthContext";
import { useEscapeKey } from "../common/useEscapeKey";
import { OpenHoursEditor } from "../common/OpenHoursEditor";
import type { Queue, QueueOptionItem, SchedulesPayload } from "../../types";

const PRESET_COLORS = [
  "#00a884",
  "#1273DE",
  "#6366F1",
  "#8B5CF6",
  "#EC4899",
  "#EF4444",
  "#F59E0B",
  "#14B8A6",
];

interface QueueOptionsTreeProps {
  queueId: number;
  allQueues: Queue[];
}

const QueueOptionsTree: React.FC<QueueOptionsTreeProps> = ({ queueId, allQueues }) => {
  const [options, setOptions] = useState<QueueOptionItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRootOptions = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<QueueOptionItem[]>("/queue-options", {
        params: { queueId, parentId: -1 },
      });
      setOptions(
        (Array.isArray(data) ? data : []).map((opt) => ({
          ...opt,
          children: [],
          edition: false,
        }))
      );
    } catch (err) {
      console.error("Error loading queue options:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRootOptions();
  }, [queueId]);

  const loadChildren = async (parentId: number): Promise<QueueOptionItem[]> => {
    const { data } = await api.get<QueueOptionItem[]>("/queue-options", {
      params: { queueId, parentId },
    });
    return (Array.isArray(data) ? data : []).map((opt) => ({
      ...opt,
      children: [],
      edition: false,
    }));
  };

  const addRootOption = () => {
    setOptions((prev) => [
      ...prev,
      {
        title: "",
        message: "",
        option: String(prev.length + 1),
        queueId,
        parentId: null,
        exitChatbot: false,
        forwardQueueId: "",
        edition: true,
        children: [],
      },
    ]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-gray-800 dark:text-[#e9edef] block">
            Opções de Submenu / Chatbot da Fila
          </span>
          <span className="text-[11px] text-gray-500 dark:text-[#8696a0]">
            Crie opções numéricas (1, 2, 3...) com resposta automática, anexo ou redirecionamento
          </span>
        </div>
        <button
          type="button"
          onClick={addRootOption}
          className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-whatsapp-green/90 transition"
        >
          <Plus size={14} />
          <span>Adicionar Opção</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8 text-xs text-gray-400 gap-2">
          <Loader2 size={16} className="animate-spin text-whatsapp-green" />
          <span>Carregando árvore de opções...</span>
        </div>
      ) : options.length === 0 ? (
        <div className="p-6 text-center rounded-xl border border-dashed border-gray-300 dark:border-[#2a3942] text-xs text-gray-400">
          Nenhuma opção configurada nesta fila. Clique em &quot;Adicionar Opção&quot; para montar um menu automático.
        </div>
      ) : (
        <QueueOptionList
          items={options}
          queueId={queueId}
          allQueues={allQueues}
          onChangeList={setOptions}
          loadChildren={loadChildren}
        />
      )}
    </div>
  );
};

interface QueueOptionListProps {
  items: QueueOptionItem[];
  queueId: number;
  allQueues: Queue[];
  onChangeList: (next: QueueOptionItem[]) => void;
  loadChildren: (parentId: number) => Promise<QueueOptionItem[]>;
}

const QueueOptionList: React.FC<QueueOptionListProps> = ({
  items,
  queueId,
  allQueues,
  onChangeList,
  loadChildren,
}) => {
  const [expandedMap, setExpandedMap] = useState<Record<number, boolean>>({});
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const updateAt = (idx: number, patch: Partial<QueueOptionItem>) => {
    onChangeList(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const toggleExpand = async (idx: number) => {
    const item = items[idx];
    const nextExpanded = !expandedMap[idx];
    setExpandedMap((prev) => ({ ...prev, [idx]: nextExpanded }));
    if (nextExpanded && item.id && (!item.children || item.children.length === 0)) {
      try {
        const children = await loadChildren(item.id);
        updateAt(idx, { children });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSaveItem = async (idx: number) => {
    const item = items[idx];
    setSavingIdx(idx);
    try {
      const payload = {
        ...item,
        forwardQueueId: item.forwardQueueId === "" ? null : item.forwardQueueId,
      };
      let saved: QueueOptionItem;
      if (item.id) {
        const { data } = await api.put<QueueOptionItem>(`/queue-options/${item.id}`, payload);
        saved = data;
      } else {
        const { data } = await api.post<QueueOptionItem>("/queue-options", payload);
        saved = data;
      }
      updateAt(idx, { ...saved, edition: false, children: item.children || [] });
    } catch (err) {
      console.error("Error saving queue option:", err);
      alert("Erro ao salvar opção da fila.");
    } finally {
      setSavingIdx(null);
    }
  };

  const handleDeleteItem = async (idx: number) => {
    const item = items[idx];
    if (item.id) {
      if (!window.confirm(`Excluir opção "${item.title || item.option}"?`)) return;
      try {
        await api.delete(`/queue-options/${item.id}`);
      } catch (err) {
        console.error(err);
        return;
      }
    }
    const remaining = items
      .filter((_, i) => i !== idx)
      .map((opt, pos) => ({ ...opt, option: String(pos + 1) }));
    onChangeList(remaining);
  };

  const handleUploadOptionMedia = async (idx: number, file: File) => {
    const item = items[idx];
    if (!item.id) {
      alert("Salve a opção antes de enviar um anexo.");
      return;
    }
    const fd = new FormData();
    fd.append("file", file);
    try {
      await api.post(`/queue-options/${item.id}/media-upload`, fd);
      updateAt(idx, { mediaName: file.name, mediaPath: file.name });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteOptionMedia = async (idx: number) => {
    const item = items[idx];
    if (!item.id) return;
    try {
      await api.delete(`/queue-options/${item.id}/media-upload`);
      updateAt(idx, { mediaName: null, mediaPath: null });
    } catch (err) {
      console.error(err);
    }
  };

  const addChild = (idx: number) => {
    const parent = items[idx];
    if (!parent.id) return;
    const nextChildren: QueueOptionItem[] = [
      ...(parent.children || []),
      {
        title: "",
        message: "",
        option: String((parent.children?.length || 0) + 1),
        queueId,
        parentId: parent.id,
        exitChatbot: false,
        forwardQueueId: "",
        edition: true,
        children: [],
      },
    ];
    updateAt(idx, { children: nextChildren });
    setExpandedMap((prev) => ({ ...prev, [idx]: true }));
  };

  return (
    <div className="space-y-2">
      {items.map((item, idx) => {
        const isExpanded = Boolean(expandedMap[idx]);
        return (
          <div
            key={item.id || `new-${idx}`}
            className="rounded-xl border border-gray-200 dark:border-[#2a3942] bg-gray-50/70 dark:bg-[#182229] overflow-hidden"
          >
            <div className="px-3 py-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleExpand(idx)}
                className="flex items-center gap-2 min-w-0 flex-1 text-left"
              >
                {isExpanded ? (
                  <ChevronDown size={15} className="text-gray-400 shrink-0" />
                ) : (
                  <ChevronRight size={15} className="text-gray-400 shrink-0" />
                )}
                <span className="w-6 h-6 rounded-lg bg-whatsapp-green/15 text-whatsapp-green text-xs font-bold flex items-center justify-center shrink-0">
                  {item.option || idx + 1}
                </span>
                <span className="text-xs font-bold text-gray-800 dark:text-[#e9edef] truncate">
                  {item.title || "(Sem título — clique em Editar)"}
                </span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                {item.id && (
                  <button
                    type="button"
                    onClick={() => addChild(idx)}
                    className="px-2 py-1 rounded-lg text-[11px] font-semibold text-whatsapp-green hover:bg-whatsapp-green/10 flex items-center gap-1"
                    title="Adicionar sub-opção"
                  >
                    <Plus size={12} />
                    <span className="hidden sm:inline">Sub-opção</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    updateAt(idx, { edition: !item.edition });
                    if (!isExpanded) setExpandedMap((prev) => ({ ...prev, [idx]: true }));
                  }}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33]"
                  title="Editar opção"
                >
                  <Edit2 size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteItem(idx)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                  title="Excluir opção"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {(isExpanded || item.edition) && (
              <div className="px-3 pb-3 pt-1 border-t border-gray-200/70 dark:border-[#222e35] space-y-2.5 bg-white/60 dark:bg-[#111b21]/50">
                {item.edition ? (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                          Número
                        </label>
                        <input
                          type="text"
                          value={item.option}
                          onChange={(e) => updateAt(idx, { option: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                          Título da Opção
                        </label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateAt(idx, { title: e.target.value })}
                          placeholder="Ex: Falar com Financeiro"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                        Mensagem de Resposta
                      </label>
                      <textarea
                        rows={3}
                        value={item.message}
                        onChange={(e) => updateAt(idx, { message: e.target.value })}
                        placeholder="Texto enviado quando o cliente escolhe esta opção..."
                        className="w-full p-2.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
                      <label className="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(item.exitChatbot)}
                          disabled={Boolean(item.forwardQueueId && !item.exitChatbot)}
                          onChange={(e) =>
                            updateAt(idx, {
                              exitChatbot: e.target.checked,
                              forwardQueueId: e.target.checked ? "" : item.forwardQueueId,
                            })
                          }
                          className="rounded text-whatsapp-green focus:ring-whatsapp-green"
                        />
                        <span>Encerrar chatbot após esta opção</span>
                      </label>

                      <div>
                        <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                          Encaminhar para Fila
                        </label>
                        <select
                          value={item.forwardQueueId || ""}
                          disabled={Boolean(item.exitChatbot && !item.forwardQueueId)}
                          onChange={(e) =>
                            updateAt(idx, {
                              forwardQueueId: e.target.value ? Number(e.target.value) : "",
                              exitChatbot: e.target.value ? false : item.exitChatbot,
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs"
                        >
                          <option value="">Nenhuma</option>
                          {allQueues.map((q) => (
                            <option key={q.id} value={q.id}>
                              {q.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        <input
                          ref={(el) => {
                            fileRefs.current[idx] = el;
                          }}
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadOptionMedia(idx, f);
                          }}
                        />
                        {item.id && (
                          <button
                            type="button"
                            onClick={() => fileRefs.current[idx]?.click()}
                            className="px-2.5 py-1 rounded-lg border border-gray-300 dark:border-[#2a3942] text-[11px] flex items-center gap-1 text-gray-600 dark:text-gray-300"
                          >
                            <Paperclip size={12} />
                            <span>{item.mediaName ? item.mediaName : "Anexar Arquivo"}</span>
                          </button>
                        )}
                        {item.mediaPath && (
                          <button
                            type="button"
                            onClick={() => handleDeleteOptionMedia(idx)}
                            className="p-1 text-red-400 hover:text-red-500"
                            title="Remover anexo"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateAt(idx, { edition: false })}
                          className="px-3 py-1 rounded-lg text-xs text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33]"
                        >
                          Fechar
                        </button>
                        <button
                          type="button"
                          disabled={savingIdx === idx}
                          onClick={() => handleSaveItem(idx)}
                          className="px-3 py-1 rounded-lg bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1"
                        >
                          {savingIdx === idx ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Save size={12} />
                          )}
                          <span>Salvar Opção</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-gray-600 dark:text-gray-300 whitespace-pre-wrap py-1">
                    {item.message || <span className="italic text-gray-400">Sem mensagem definida</span>}
                  </p>
                )}

                {item.children && item.children.length > 0 && (
                  <div className="pl-4 border-l-2 border-whatsapp-green/30 pt-1">
                    <QueueOptionList
                      items={item.children}
                      queueId={queueId}
                      allQueues={allQueues}
                      onChangeList={(nextChildren) => updateAt(idx, { children: nextChildren })}
                      loadChildren={loadChildren}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const QueuesModal: React.FC = () => {
  const { activeModal, setActiveModal, queues, refreshAll } = useTickets();
  const { user } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [editingQueue, setEditingQueue] = useState<Queue | null>(null);
  const [formTab, setFormTab] = useState<"data" | "schedules" | "options">("data");

  const [name, setName] = useState("");
  const [color, setColor] = useState("#1273DE");
  const [greetingMessage, setGreetingMessage] = useState("");
  const [outOfHoursMessage, setOutOfHoursMessage] = useState("");
  const [schedules, setSchedules] = useState<SchedulesPayload>({});
  const [attachment, setAttachment] = useState<File | null>(null);
  const [mediaPath, setMediaPath] = useState<string | null>(null);
  const [mediaName, setMediaName] = useState<string | null>(null);

  const [scheduleType, setScheduleType] = useState<string>("disabled");
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEscapeKey(() => {
    if (showForm) setShowForm(false);
    else setActiveModal(null);
  }, activeModal === "queues");

  useEffect(() => {
    if (activeModal === "queues" && user?.profile === "admin") {
      api
        .get<any[]>("/settings")
        .then(({ data }) => {
          if (Array.isArray(data)) {
            const s = data.find((d) => d.key === "scheduleType");
            if (s?.value) setScheduleType(s.value);
          }
        })
        .catch(() => {});
    }
  }, [activeModal, user?.profile]);

  if (activeModal !== "queues") return null;

  const openCreate = () => {
    setEditingQueue(null);
    setFormTab("data");
    setName("");
    setColor(PRESET_COLORS[0]);
    setGreetingMessage("");
    setOutOfHoursMessage("");
    setSchedules({});
    setAttachment(null);
    setMediaPath(null);
    setMediaName(null);
    setErrorMsg("");
    setShowForm(true);
  };

  const openEdit = async (q: Queue) => {
    setEditingQueue(q);
    setFormTab("data");
    setName(q.name || "");
    setColor(q.color || PRESET_COLORS[0]);
    setGreetingMessage(q.greetingMessage || "");
    setOutOfHoursMessage(q.outOfHoursMessage || "");
    setSchedules((q.schedules as SchedulesPayload) || {});
    setMediaPath(q.mediaPath || null);
    setMediaName(q.mediaName || null);
    setAttachment(null);
    setErrorMsg("");
    setShowForm(true);

    setLoadingDetail(true);
    try {
      const { data } = await api.get<Queue>(`/queue/${q.id}`);
      setName(data.name || "");
      setColor(data.color || PRESET_COLORS[0]);
      setGreetingMessage(data.greetingMessage || "");
      setOutOfHoursMessage(data.outOfHoursMessage || "");
      setSchedules((data.schedules as SchedulesPayload) || {});
      setMediaPath(data.mediaPath || null);
      setMediaName(data.mediaName || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleDeleteMedia = async () => {
    if (attachment) {
      setAttachment(null);
      if (fileRef.current) fileRef.current.value = "";
    }
    if (editingQueue?.id && mediaPath) {
      try {
        await api.delete(`/queue/${editingQueue.id}/media-upload`);
        setMediaPath(null);
        setMediaName(null);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Informe o nome da fila.");
      return;
    }
    setSaving(true);
    setErrorMsg("");
    try {
      const payload = {
        name: name.trim(),
        color,
        greetingMessage,
        outOfHoursMessage,
        schedules,
      };
      let savedQueueId = editingQueue?.id;
      if (editingQueue) {
        await api.put(`/queue/${editingQueue.id}`, payload);
      } else {
        const { data } = await api.post<Queue>("/queue", payload);
        savedQueueId = data.id;
      }

      if (attachment && savedQueueId) {
        const fd = new FormData();
        fd.append("file", attachment);
        await api.post(`/queue/${savedQueueId}/media-upload`, fd);
      }

      setShowForm(false);
      await refreshAll();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.response?.data?.error || "Erro ao salvar fila.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQueue = async (q: Queue) => {
    if (!window.confirm(`Deseja realmente excluir a fila "${q.name}"?`)) return;
    try {
      await api.delete(`/queue/${q.id}`);
      await refreshAll();
    } catch (err: any) {
      alert(err.response?.data?.message || "Erro ao excluir fila.");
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
              >
                <ArrowLeft size={18} />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                <Layers size={19} />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-whatsapp-light-text dark:text-whatsapp-dark-text truncate">
                {showForm
                  ? editingQueue
                    ? `Editar Fila: ${name || editingQueue.name}`
                    : "Nova Fila de Atendimento"
                  : `Filas & Chatbot (${queues.length})`}
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {showForm
                  ? "Configure saudação, fora de expediente, horários da fila e árvore de opções"
                  : "Setores, departamentos e fluxos de atendimento automático"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!showForm && user?.profile === "admin" && (
              <button
                onClick={openCreate}
                type="button"
                className="px-3 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-whatsapp-green/90 transition shadow-sm"
              >
                <Plus size={14} />
                <span>Nova Fila</span>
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

        {showForm ? (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="px-5 pt-2.5 bg-gray-50 dark:bg-[#182229] border-b border-whatsapp-light-border dark:border-whatsapp-dark-border flex items-center gap-2 overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => setFormTab("data")}
                className={`px-3 py-2 text-xs font-semibold border-b-2 transition whitespace-nowrap ${
                  formTab === "data"
                    ? "border-whatsapp-green text-whatsapp-green"
                    : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                Dados da Fila
              </button>
              <button
                type="button"
                onClick={() => setFormTab("schedules")}
                className={`px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
                  formTab === "schedules"
                    ? "border-whatsapp-green text-whatsapp-green"
                    : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                <Clock size={13} />
                <span>Horários da Fila</span>
              </button>
              {editingQueue && (
                <button
                  type="button"
                  onClick={() => setFormTab("options")}
                  className={`px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
                    formTab === "options"
                      ? "border-whatsapp-green text-whatsapp-green"
                      : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                  }`}
                >
                  <GitBranch size={13} />
                  <span>Chatbot / Opções</span>
                </button>
              )}
            </div>

            {loadingDetail ? (
              <div className="flex-1 flex items-center justify-center py-16 text-xs text-gray-400 gap-2">
                <Loader2 size={22} className="animate-spin text-whatsapp-green" />
                <span>Carregando fila...</span>
              </div>
            ) : (
              <form onSubmit={handleSave} className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {errorMsg && (
                    <div className="p-2.5 text-xs rounded-xl bg-red-500/10 text-red-500 border border-red-500/20">
                      {errorMsg}
                    </div>
                  )}

                  {formTab === "data" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[11px] text-gray-600 dark:text-gray-300 font-semibold">
                            Nome da Fila *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: Comercial, Suporte, Financeiro..."
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#202c33] text-xs border border-gray-200 dark:border-[#2a3942] focus:outline-none focus:border-whatsapp-green"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-gray-600 dark:text-gray-300 font-semibold">
                            Cor da Fila
                          </label>
                          <div className="flex items-center gap-2 flex-wrap">
                            <input
                              type="color"
                              value={color}
                              onChange={(e) => setColor(e.target.value)}
                              className="w-8 h-8 rounded-lg border-none cursor-pointer bg-transparent"
                            />
                            {PRESET_COLORS.map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => setColor(c)}
                                className={`w-5 h-5 rounded-full transition ${
                                  color.toLowerCase() === c.toLowerCase()
                                    ? "ring-2 ring-offset-2 ring-whatsapp-green scale-110"
                                    : ""
                                }`}
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] text-gray-600 dark:text-gray-300 font-semibold">
                          Mensagem de Saudação
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Olá, você está no setor de Suporte..."
                          value={greetingMessage}
                          onChange={(e) => setGreetingMessage(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-gray-50 dark:bg-[#202c33] text-xs border border-gray-200 dark:border-[#2a3942] focus:outline-none focus:border-whatsapp-green"
                        />
                      </div>

                      <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/30 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">
                            Mensagem de Fora de Expediente da Fila
                          </label>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                            {scheduleType === "queue"
                              ? "Ativo (Por Fila)"
                              : `Modo atual: ${
                                  scheduleType === "company" ? "Por Empresa (use Conexão)" : "Desativado"
                                }`}
                          </span>
                        </div>
                        <textarea
                          rows={3}
                          placeholder="Ex: Nosso atendimento deste setor funciona de segunda a sexta. Caso for urgente..."
                          value={outOfHoursMessage}
                          onChange={(e) => setOutOfHoursMessage(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-white dark:bg-[#202c33] text-xs border border-gray-200 dark:border-[#2a3942] focus:outline-none focus:border-whatsapp-green"
                        />
                      </div>

                      {/* Optional Attachment */}
                      <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35]">
                        <input
                          ref={fileRef}
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) setAttachment(f);
                          }}
                        />
                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 truncate">
                          <Paperclip size={14} className="text-whatsapp-green shrink-0" />
                          <span className="truncate">
                            {attachment
                              ? attachment.name
                              : mediaName || "Nenhum arquivo anexado à saudação da fila"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {(attachment || mediaPath) && (
                            <button
                              type="button"
                              onClick={handleDeleteMedia}
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                              title="Remover anexo"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="px-3 py-1.5 rounded-lg bg-gray-200 dark:bg-[#202c33] text-xs font-semibold hover:bg-gray-300 dark:hover:bg-[#2a3942]"
                          >
                            Anexar Arquivo
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {formTab === "schedules" && (
                    <div className="space-y-3">
                      {scheduleType !== "queue" && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300">
                          O Gerenciamento de Expediente está definido como{" "}
                          <strong>{scheduleType === "company" ? "Por Empresa" : "Desativado"}</strong> em{" "}
                          <strong>Configurações → Atendimento</strong>. Para usar horários individuais por fila, selecione &quot;Por Fila&quot; lá.
                        </div>
                      )}
                      <OpenHoursEditor value={schedules} onChange={setSchedules} />
                    </div>
                  )}

                  {formTab === "options" && editingQueue && (
                    <QueueOptionsTree queueId={editingQueue.id} allQueues={queues} />
                  )}
                </div>

                {formTab !== "options" && (
                  <div className="px-5 py-3 bg-gray-50 dark:bg-[#182229] border-t border-whatsapp-light-border dark:border-whatsapp-dark-border flex justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-4 py-2 rounded-xl text-xs text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-700"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 rounded-xl bg-whatsapp-green text-white text-xs font-semibold hover:bg-whatsapp-green/90 transition flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                      <span>{editingQueue ? "Salvar Alterações" : "Criar Fila"}</span>
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        ) : (
          /* List */
          <div className="flex-1 overflow-y-auto divide-y divide-whatsapp-light-border/40 dark:divide-whatsapp-dark-border/40">
            {queues.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                <Layers size={28} className="mb-2 opacity-30 text-blue-500" />
                <span className="text-xs">Nenhuma fila configurada.</span>
              </div>
            ) : (
              queues.map((q: Queue) => (
                <div
                  key={q.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-whatsapp-light-hover dark:hover:bg-whatsapp-dark-hover transition"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 mt-1"
                      style={{ backgroundColor: q.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-whatsapp-light-text dark:text-whatsapp-dark-text truncate">
                          {q.name}
                        </span>
                        <span
                          className="px-1.5 py-0.5 rounded text-[10px] font-bold"
                          style={{ backgroundColor: `${q.color}20`, color: q.color }}
                        >
                          #{q.id}
                        </span>
                      </div>
                      {q.greetingMessage ? (
                        <span className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-1 block">
                          Saudação: {q.greetingMessage}
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-400 block">Sem mensagem inicial</span>
                      )}
                      {q.outOfHoursMessage && (
                        <span className="text-[10px] text-amber-600 dark:text-amber-400 line-clamp-1 block">
                          Fora de expediente: {q.outOfHoursMessage}
                        </span>
                      )}
                    </div>
                  </div>

                  {user?.profile === "admin" && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(q)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-200 hover:bg-gray-200/80 dark:hover:bg-whatsapp-dark-hover flex items-center gap-1 transition"
                        title="Editar fila, chatbot e horários"
                      >
                        <Edit2 size={13} />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQueue(q)}
                        className="p-1.5 rounded-lg text-red-400 hover:text-red-500 hover:bg-red-500/10 transition"
                        title="Excluir fila"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QueuesModal;
