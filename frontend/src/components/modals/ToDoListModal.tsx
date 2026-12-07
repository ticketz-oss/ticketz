import React, { useEffect, useState } from "react";
import { CheckSquare, Plus, Edit2, Trash2, Check } from "lucide-react";
import { useTickets } from "../../context/TicketsContext";
import { ModalShell } from "../common/ModalShell";

interface TaskItem {
  text: string;
  createdAt: string;
  updatedAt: string;
  done?: boolean;
}

export const ToDoListModal: React.FC = () => {
  const { activeModal, setActiveModal } = useTickets();
  const [taskInput, setTaskInput] = useState("");
  const [editIndex, setEditIndex] = useState(-1);
  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    try {
      const saved = localStorage.getItem("tasks");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch {}
  }, [tasks]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    const now = new Date().toISOString();
    if (editIndex >= 0) {
      setTasks((prev) =>
        prev.map((t, i) =>
          i === editIndex ? { ...t, text: taskInput.trim(), updatedAt: now } : t
        )
      );
      setEditIndex(-1);
    } else {
      setTasks((prev) => [
        { text: taskInput.trim(), createdAt: now, updatedAt: now, done: false },
        ...prev,
      ]);
    }
    setTaskInput("");
  };

  return (
    <ModalShell
      open={activeModal === "todolist"}
      onClose={() => setActiveModal(null)}
      title={`Tarefas & Lembretes (${tasks.length})`}
      subtitle="Lista pessoal rápida sincronizada neste dispositivo"
      icon={<CheckSquare size={19} />}
      size="md"
    >
      <div className="flex-1 flex flex-col overflow-hidden">
        <form
          onSubmit={handleSave}
          className="p-4 bg-gray-50 dark:bg-[#182229] border-b border-gray-200 dark:border-[#222e35] flex gap-2 shrink-0"
        >
          <input
            type="text"
            placeholder="Digite uma nova tarefa ou lembrete..."
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] focus:outline-none focus:border-whatsapp-green"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1.5"
          >
            {editIndex >= 0 ? <Check size={14} /> : <Plus size={14} />}
            <span>{editIndex >= 0 ? "Salvar" : "Adicionar"}</span>
          </button>
        </form>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {tasks.length === 0 ? (
            <div className="text-center py-12 text-xs text-gray-400">
              Nenhuma tarefa cadastrada ainda.
            </div>
          ) : (
            tasks.map((t, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex items-center justify-between gap-2"
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() =>
                      setTasks((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, done: !item.done } : item))
                      )
                    }
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                      t.done
                        ? "bg-whatsapp-green border-whatsapp-green text-white"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    {t.done && <Check size={11} />}
                  </button>
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-medium break-words ${
                        t.done
                          ? "line-through text-gray-400"
                          : "text-gray-900 dark:text-[#e9edef]"
                      }`}
                    >
                      {t.text}
                    </div>
                    <div className="text-[10px] text-gray-400 mt-0.5">
                      {new Date(t.updatedAt).toLocaleString("pt-BR")}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setTaskInput(t.text);
                      setEditIndex(idx);
                    }}
                    className="p-1.5 text-gray-500 hover:bg-gray-200 dark:hover:bg-[#202c33] rounded-lg"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTasks((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </ModalShell>
  );
};

export default ToDoListModal;
