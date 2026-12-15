import React, { useEffect, useState } from "react";
import { HelpCircle, ChevronDown, ChevronRight, Loader2, PlayCircle } from "lucide-react";
import api from "../../services/api";
import { useTickets } from "../../context/TicketsContext";
import { ModalShell } from "../common/ModalShell";
import type { HelpItem } from "../../types";

export const HelpsModal: React.FC = () => {
  const { activeModal, setActiveModal } = useTickets();
  const [records, setRecords] = useState<HelpItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    if (activeModal !== "helps") return;
    setLoading(true);
    api
      .get<HelpItem[]>("/helps/list")
      .then(({ data }) => setRecords(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeModal]);

  return (
    <ModalShell
      open={activeModal === "helps"}
      onClose={() => setActiveModal(null)}
      title="Central de Ajuda & Tutoriais"
      subtitle="Vídeos e instruções de uso do Ticketz"
      icon={<HelpCircle size={19} />}
      size="lg"
    >
      <div className="flex-1 overflow-y-auto p-5 space-y-3">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={22} className="animate-spin text-whatsapp-green" />
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12 text-xs text-gray-400">
            Nenhum tutorial de ajuda cadastrado pelo administrador ainda.
          </div>
        ) : (
          records.map((rec) => {
            const expanded = openId === rec.id;
            return (
              <div
                key={rec.id}
                className="rounded-2xl border border-gray-200 dark:border-[#222e35] bg-gray-50 dark:bg-[#182229] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? null : rec.id)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-gray-100/70 dark:hover:bg-[#202c33]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlayCircle size={18} className="text-whatsapp-green shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-gray-900 dark:text-[#e9edef] truncate">
                        {rec.title}
                      </div>
                      {rec.description && (
                        <div className="text-[11px] text-gray-500 dark:text-[#8696a0] truncate">
                          {rec.description}
                        </div>
                      )}
                    </div>
                  </div>
                  {expanded ? (
                    <ChevronDown size={16} className="text-gray-400 shrink-0" />
                  ) : (
                    <ChevronRight size={16} className="text-gray-400 shrink-0" />
                  )}
                </button>
                {expanded && rec.video && (
                  <div className="p-4 border-t border-gray-200 dark:border-[#222e35] bg-black/5 dark:bg-black/20">
                    <div className="aspect-video w-full max-w-2xl mx-auto rounded-xl overflow-hidden bg-black">
                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${rec.video}`}
                        title={rec.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </ModalShell>
  );
};

export default HelpsModal;
