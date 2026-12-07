import React, { useEffect, useState, useCallback } from "react";
import {
  BarChart3,
  Users,
  MessageSquare,
  Clock,
  CheckCircle2,
  Timer,
  RefreshCw,
  Loader2,
  Star,
  UserCheck,
  Hourglass,
  TrendingUp,
} from "lucide-react";
import api from "../../services/api";
import socketService from "../../services/socket";
import { useTickets } from "../../context/TicketsContext";
import { ModalShell } from "../common/ModalShell";

function formatDurationMinutesOrSeconds(val: number | null | undefined): string {
  if (!val || Number.isNaN(Number(val))) return "0m 0s";
  // Backend stores waitTime / serviceTime in minutes or seconds depending on version;
  // format sensibly matching upstream formatTimeInterval (minutes)
  const mins = Math.floor(Number(val));
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) return `${hrs}h ${remMins}m`;
  return `${mins} min`;
}

function getTzOffsetString(): string {
  const offsetMin = -new Date().getTimezoneOffset();
  const sign = offsetMin >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMin);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `${sign}${hh}:${mm}`;
}

interface RingSegment {
  name: string;
  value: number;
  color: string;
}

const DonutMini: React.FC<{ segments: RingSegment[] }> = ({ segments }) => {
  const total = segments.reduce((acc, s) => acc + s.value, 0);
  const size = 68;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  if (total <= 0) {
    return (
      <svg width={size} height={size} className="shrink-0">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-gray-200 dark:text-gray-700"
        />
      </svg>
    );
  }

  let offset = 0;
  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0">
      {segments.map((seg, i) => {
        const dash = (seg.value / total) * circ;
        const el = (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={seg.color || "#00a884"}
            strokeWidth={stroke}
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeDashoffset={-offset}
          />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
};

export const DashboardModal: React.FC = () => {
  const { activeModal, setActiveModal } = useTickets();

  const [period, setPeriod] = useState<string>("7");
  const [dateFrom, setDateFrom] = useState<string>(() => {
    const d = new Date();
    d.setDate(1);
    return `${d.toISOString().slice(0, 10)}T00:00`;
  });
  const [dateTo, setDateTo] = useState<string>(() => {
    return `${new Date().toISOString().slice(0, 10)}T23:59`;
  });

  const [loading, setLoading] = useState(false);
  const [openedTotal, setOpenedTotal] = useState(0);
  const [openedChart, setOpenedChart] = useState<RingSegment[]>([]);
  const [pendingTotal, setPendingTotal] = useState(0);
  const [pendingChart, setPendingChart] = useState<RingSegment[]>([]);
  const [usersOnline, setUsersOnline] = useState(0);
  const [usersOffline, setUsersOffline] = useState(0);

  const [ticketsData, setTicketsData] = useState<any>({});
  const [usersReport, setUsersReport] = useState<any[]>([]);

  const fetchLiveStatus = useCallback(async () => {
    try {
      const { data } = await api.get<any>("/dashboard/status");
      if (!data) return;

      let online = 0;
      let offline = 0;
      (data.usersStatusSummary || []).forEach((u: any) => {
        if (u.online) online++;
        else offline++;
      });
      setUsersOnline(online);
      setUsersOffline(offline);

      let pTotal = 0;
      let oTotal = 0;
      const pChart: RingSegment[] = [];
      const oChart: RingSegment[] = [];

      (data.ticketsStatusSummary || []).forEach((item: any) => {
        const count = Number(item.count || 0);
        const seg: RingSegment = {
          name: item.queue?.name || "Sem fila",
          value: count,
          color: item.queue?.color || "#8696a0",
        };
        if (item.status === "pending") {
          pTotal += count;
          pChart.push(seg);
        } else if (item.status === "open") {
          oTotal += count;
          oChart.push(seg);
        }
      });

      setPendingTotal(pTotal);
      setPendingChart(pChart);
      setOpenedTotal(oTotal);
      setOpenedChart(oChart);
    } catch {}
  }, []);

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { tz: getTzOffsetString() };
      const days = Number(period);
      if (days > 0) {
        const now = new Date();
        const start = new Date();
        start.setDate(now.getDate() - days);
        params.date_from = start.toISOString().slice(0, 10);
        params.date_to = now.toISOString().slice(0, 10);
      } else {
        if (dateFrom) {
          params.date_from = dateFrom.slice(0, 10);
          params.hour_from = `${dateFrom.slice(11, 16) || "00:00"}:00`;
        }
        if (dateTo) {
          params.date_to = dateTo.slice(0, 10);
          params.hour_to = `${dateTo.slice(11, 16) || "23:59"}:59`;
        }
      }

      const [tRes, uRes] = await Promise.allSettled([
        api.get<any>("/dashboard/tickets", { params }),
        api.get<any>("/dashboard/users", { params }),
      ]);

      if (tRes.status === "fulfilled" && tRes.value?.data) {
        setTicketsData(tRes.value.data);
      }
      if (uRes.status === "fulfilled" && uRes.value?.data) {
        setUsersReport(uRes.value.data.userReport || []);
      }
    } finally {
      setLoading(false);
    }
  }, [period, dateFrom, dateTo]);

  useEffect(() => {
    if (activeModal !== "dashboard") return;
    fetchLiveStatus();
    fetchMetrics();

    const socket = socketService.getSocket();
    if (!socket) return;
    socket.on("userOnlineChange", fetchLiveStatus);
    socket.on("counter", fetchLiveStatus);
    return () => {
      socket.off("userOnlineChange", fetchLiveStatus);
      socket.off("counter", fetchLiveStatus);
    };
  }, [activeModal, fetchLiveStatus, fetchMetrics]);

  const stats = ticketsData?.ticketStatistics || {};
  const counters = ticketsData?.ticketCounters || {};

  const sumSerie = (serieObj: any): number => {
    const arr = serieObj?.counters || [];
    if (!Array.isArray(arr)) return 0;
    return arr.reduce((acc: number, c: any) => acc + Number(c.counter || c.count || 0), 0);
  };

  const createdCount = sumSerie(counters.create);
  const acceptedCount = sumSerie(counters.accept);
  const transferredCount = sumSerie(counters.transfer);
  const closedCount = stats.totalClosed ?? sumSerie(counters.close);

  return (
    <ModalShell
      open={activeModal === "dashboard"}
      onClose={() => setActiveModal(null)}
      title="Dashboard & Métricas"
      subtitle="Indicadores em tempo real e desempenho da equipe"
      icon={<BarChart3 size={19} />}
      size="2xl"
      headerActions={
        <button
          type="button"
          onClick={() => {
            fetchLiveStatus();
            fetchMetrics();
          }}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-[#2a3942] transition"
          title="Atualizar indicadores"
        >
          <RefreshCw size={16} className={loading ? "animate-spin text-whatsapp-green" : ""} />
        </button>
      }
    >
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* Live Status Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-gray-500 dark:text-[#8696a0] block">
                Em Atendimento Agora
              </span>
              <span className="text-2xl font-black text-gray-900 dark:text-[#e9edef] mt-1 block">
                {openedTotal}
              </span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                Tickets abertos por fila
              </span>
            </div>
            <DonutMini segments={openedChart} />
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-gray-500 dark:text-[#8696a0] block">
                Aguardando na Fila
              </span>
              <span className="text-2xl font-black text-gray-900 dark:text-[#e9edef] mt-1 block">
                {pendingTotal}
              </span>
              <span className="text-[11px] text-amber-600 dark:text-amber-400">
                Pendentes de aceite
              </span>
            </div>
            <DonutMini segments={pendingChart} />
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border border-blue-500/20 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-gray-500 dark:text-[#8696a0] block">
                Atendentes Online
              </span>
              <span className="text-2xl font-black text-gray-900 dark:text-[#e9edef] mt-1 block">
                {usersOnline}{" "}
                <span className="text-sm font-medium text-gray-400">
                  / {usersOnline + usersOffline}
                </span>
              </span>
              <span className="text-[11px] text-blue-600 dark:text-blue-400">
                {usersOffline} offline no momento
              </span>
            </div>
            <DonutMini
              segments={[
                { name: "Online", value: usersOnline, color: "#10b981" },
                { name: "Offline", value: usersOffline, color: "#ef4444" },
              ]}
            />
          </div>
        </div>

        {/* Period Filter */}
        <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">
              Período de Análise
            </label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
            >
              <option value="1">Últimas 24 horas / Hoje</option>
              <option value="3">Últimos 3 dias</option>
              <option value="7">Últimos 7 dias</option>
              <option value="15">Últimos 15 dias</option>
              <option value="30">Últimos 30 dias</option>
              <option value="90">Últimos 90 dias</option>
              <option value="0">Personalizado</option>
            </select>
          </div>

          {period === "0" && (
            <>
              <div>
                <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">
                  Data Inicial
                </label>
                <input
                  type="datetime-local"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">
                  Data Final
                </label>
                <input
                  type="datetime-local"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                />
              </div>
              <button
                type="button"
                onClick={fetchMetrics}
                className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
              >
                Filtrar
              </button>
            </>
          )}
        </div>

        {/* Period KPIs */}
        {loading && usersReport.length === 0 ? (
          <div className="flex justify-center py-10">
            <Loader2 size={24} className="animate-spin text-whatsapp-green" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: "Criados", val: createdCount, icon: MessageSquare, color: "text-blue-500" },
                { label: "Aceitos", val: acceptedCount, icon: UserCheck, color: "text-emerald-500" },
                { label: "Transferidos", val: transferredCount, icon: TrendingUp, color: "text-purple-500" },
                { label: "Finalizados", val: closedCount || 0, icon: CheckCircle2, color: "text-whatsapp-green" },
                {
                  label: "T.M. Espera",
                  val: formatDurationMinutesOrSeconds(stats.avgWaitTime),
                  icon: Hourglass,
                  color: "text-amber-500",
                },
                {
                  label: "T.M. Atendimento",
                  val: formatDurationMinutesOrSeconds(stats.avgServiceTime),
                  icon: Timer,
                  color: "text-cyan-500",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="p-3.5 rounded-2xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35]"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-medium text-gray-500 dark:text-[#8696a0]">
                        {card.label}
                      </span>
                      <Icon size={14} className={card.color} />
                    </div>
                    <div className="text-lg font-black text-gray-900 dark:text-[#e9edef]">
                      {card.val}
                    </div>
                  </div>
                );
              })}
            </div>

            {stats.newContacts !== null && stats.newContacts !== undefined && (
              <div className="text-xs text-gray-500 dark:text-[#8696a0] flex items-center gap-2">
                <Users size={14} className="text-whatsapp-green" />
                <span>
                  Novos contatos no período:{" "}
                  <strong className="text-gray-900 dark:text-[#e9edef]">
                    {stats.newContacts || 0}
                  </strong>
                </span>
              </div>
            )}

            {/* Attendants Table */}
            <div className="rounded-2xl border border-gray-200 dark:border-[#222e35] overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 dark:bg-[#182229] border-b border-gray-200 dark:border-[#222e35] flex items-center justify-between">
                <h3 className="text-xs font-bold text-gray-800 dark:text-[#e9edef] flex items-center gap-2">
                  <Clock size={14} className="text-whatsapp-green" />
                  Desempenho por Atendente ({usersReport.length})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50/70 dark:bg-[#182229]/70 text-[11px] text-gray-500 dark:text-[#8696a0] uppercase">
                    <tr>
                      <th className="px-4 py-2.5">Atendente</th>
                      <th className="px-3 py-2.5 text-center">Status</th>
                      <th className="px-3 py-2.5 text-center">Abertos</th>
                      <th className="px-3 py-2.5 text-center">Fechados</th>
                      <th className="px-3 py-2.5 text-center">Total</th>
                      <th className="px-3 py-2.5 text-center">T.M. Espera</th>
                      <th className="px-3 py-2.5 text-center">T.M. Atend.</th>
                      <th className="px-3 py-2.5 text-center">Avaliação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200/60 dark:divide-[#222e35]">
                    {usersReport.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                          Nenhum dado encontrado para o período selecionado.
                        </td>
                      </tr>
                    ) : (
                      usersReport.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-[#182229]/60">
                          <td className="px-4 py-2.5 font-semibold text-gray-900 dark:text-[#e9edef]">
                            {u.name}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                u.online
                                  ? "bg-emerald-500/15 text-emerald-500"
                                  : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-300"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  u.online ? "bg-emerald-500" : "bg-gray-400"
                                }`}
                              />
                              {u.online ? "Online" : "Offline"}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center font-mono">{u.openTickets ?? 0}</td>
                          <td className="px-3 py-2.5 text-center font-mono">{u.closedTickets ?? 0}</td>
                          <td className="px-3 py-2.5 text-center font-mono font-bold">
                            {u.totalTickets ?? 0}
                          </td>
                          <td className="px-3 py-2.5 text-center text-gray-500">
                            {formatDurationMinutesOrSeconds(u.avgWaitTime)}
                          </td>
                          <td className="px-3 py-2.5 text-center text-gray-500">
                            {formatDurationMinutesOrSeconds(u.avgServiceTime)}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            {u.averageRating ? (
                              <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                                <Star size={11} className="fill-amber-400" />
                                {Number(u.averageRating).toFixed(1)}
                              </span>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </ModalShell>
  );
};

export default DashboardModal;
