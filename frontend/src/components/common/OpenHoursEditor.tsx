import React, { useMemo, useState } from "react";
import { Plus, Trash2, Clock, CalendarOff, Globe, AlertTriangle } from "lucide-react";
import type { OpenHoursData, LegacyScheduleDay, SchedulesPayload } from "../../types";

const DAY_DEFS: { key: string; short: string; full: string }[] = [
  { key: "mon", short: "Seg", full: "Segunda-feira" },
  { key: "tue", short: "Ter", full: "Terça-feira" },
  { key: "wed", short: "Qua", full: "Quarta-feira" },
  { key: "thu", short: "Qui", full: "Quinta-feira" },
  { key: "fri", short: "Sex", full: "Sexta-feira" },
  { key: "sat", short: "Sáb", full: "Sábado" },
  { key: "sun", short: "Dom", full: "Domingo" },
];

const COMMON_TIMEZONES = [
  "America/Sao_Paulo",
  "America/Manaus",
  "America/Belem",
  "America/Fortaleza",
  "America/Recife",
  "America/Cuiaba",
  "America/Rio_Branco",
  "America/Noronha",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Buenos_Aires",
  "America/Santiago",
  "America/Bogota",
  "America/Lima",
  "America/Mexico_City",
  "Europe/Lisbon",
  "Europe/Madrid",
  "Europe/London",
  "UTC",
];

export function isOpenHoursData(val: any): val is OpenHoursData {
  if (!val || (typeof val === "object" && !Array.isArray(val) && Object.keys(val).length === 0)) {
    return true;
  }
  return (
    typeof val === "object" &&
    !Array.isArray(val) &&
    Array.isArray(val.weeklyRules) &&
    Array.isArray(val.overrides)
  );
}

export function normalizeOpenHours(val: SchedulesPayload | null | undefined): OpenHoursData {
  const defaultTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Sao_Paulo";
  if (val && typeof val === "object" && !Array.isArray(val) && Array.isArray((val as OpenHoursData).weeklyRules)) {
    const typed = val as OpenHoursData;
    return {
      weeklyRules: typed.weeklyRules,
      overrides: Array.isArray(typed.overrides) ? typed.overrides : [],
      timezone: typed.timezone || defaultTz,
    };
  }
  return {
    weeklyRules: [
      {
        days: ["mon", "tue", "wed", "thu", "fri"],
        hours: [{ from: "08:00", to: "18:00" }],
      },
    ],
    overrides: [],
    timezone: defaultTz,
  };
}

interface OpenHoursEditorProps {
  value: SchedulesPayload | null | undefined;
  onChange: (next: SchedulesPayload) => void;
  title?: string;
}

export const OpenHoursEditor: React.FC<OpenHoursEditorProps> = ({ value, onChange, title }) => {
  const [subTab, setSubTab] = useState<"weekly" | "overrides">("weekly");

  const timezones = useMemo(() => {
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const intlSupported =
      typeof (Intl as any).supportedValuesOf === "function"
        ? ((Intl as any).supportedValuesOf("timeZone") as string[])
        : COMMON_TIMEZONES;
    const merged = Array.from(new Set([localTz, ...COMMON_TIMEZONES, ...intlSupported].filter(Boolean)));
    return merged;
  }, []);

  // Legacy array format detection & editor fallback
  if (Array.isArray(value)) {
    const legacy = value as LegacyScheduleDay[];
    const handleLegacyChange = (idx: number, field: keyof LegacyScheduleDay, nextVal: string) => {
      const updated = legacy.map((item, i) => (i === idx ? { ...item, [field]: nextVal } : item));
      onChange(updated);
    };

    const convertLegacyToModern = () => {
      const weeklyRules = legacy
        .filter((d) => (d.startTimeA && d.endTimeA) || (d.startTimeB && d.endTimeB))
        .map((d) => {
          const dayMap: Record<string, string> = {
            monday: "mon",
            tuesday: "tue",
            wednesday: "wed",
            thursday: "thu",
            friday: "fri",
            saturday: "sat",
            sunday: "sun",
          };
          const hours: { from: string; to: string }[] = [];
          if (d.startTimeA && d.endTimeA) hours.push({ from: d.startTimeA, to: d.endTimeA });
          if (d.startTimeB && d.endTimeB) hours.push({ from: d.startTimeB, to: d.endTimeB });
          return {
            days: [dayMap[d.weekdayEn?.toLowerCase()] || "mon"],
            hours,
          };
        });
      onChange({
        weeklyRules:
          weeklyRules.length > 0
            ? weeklyRules
            : [{ days: ["mon", "tue", "wed", "thu", "fri"], hours: [{ from: "08:00", to: "18:00" }] }],
        overrides: [],
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Sao_Paulo",
      });
    };

    return (
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-300">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <span>
              Estes horários estão no formato legado. Atualize para suportar feriados, múltiplas faixas e fuso horário.
            </span>
          </div>
          <button
            type="button"
            onClick={convertLegacyToModern}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shrink-0 transition"
          >
            Converter para Novo Formato
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {legacy.map((day, idx) => (
            <div
              key={day.weekdayEn || idx}
              className="p-3 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2"
            >
              <div className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">{day.weekday}</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-500 mb-0.5">Início 1</label>
                  <input
                    type="time"
                    value={day.startTimeA || ""}
                    onChange={(e) => handleLegacyChange(idx, "startTimeA", e.target.value)}
                    className="w-full px-2 py-1 text-xs rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-500 mb-0.5">Fim 1</label>
                  <input
                    type="time"
                    value={day.endTimeA || ""}
                    onChange={(e) => handleLegacyChange(idx, "endTimeA", e.target.value)}
                    className="w-full px-2 py-1 text-xs rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-500 mb-0.5">Início 2</label>
                  <input
                    type="time"
                    value={day.startTimeB || ""}
                    onChange={(e) => handleLegacyChange(idx, "startTimeB", e.target.value)}
                    className="w-full px-2 py-1 text-xs rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-500 mb-0.5">Fim 2</label>
                  <input
                    type="time"
                    value={day.endTimeB || ""}
                    onChange={(e) => handleLegacyChange(idx, "endTimeB", e.target.value)}
                    className="w-full px-2 py-1 text-xs rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const data = normalizeOpenHours(value);

  const emit = (patch: Partial<OpenHoursData>) => {
    onChange({
      ...data,
      ...patch,
    });
  };

  const toggleRuleDay = (ruleIdx: number, dayKey: string) => {
    const nextRules = data.weeklyRules.map((r, i) => {
      if (i !== ruleIdx) return r;
      const exists = r.days.includes(dayKey);
      return {
        ...r,
        days: exists ? r.days.filter((d) => d !== dayKey) : [...r.days, dayKey],
      };
    });
    emit({ weeklyRules: nextRules });
  };

  const addRuleHour = (ruleIdx: number) => {
    const nextRules = data.weeklyRules.map((r, i) =>
      i === ruleIdx ? { ...r, hours: [...r.hours, { from: "13:30", to: "18:00" }] } : r
    );
    emit({ weeklyRules: nextRules });
  };

  const updateRuleHour = (ruleIdx: number, hrIdx: number, field: "from" | "to", nextVal: string) => {
    const nextRules = data.weeklyRules.map((r, i) =>
      i === ruleIdx
        ? {
            ...r,
            hours: r.hours.map((h, hi) => (hi === hrIdx ? { ...h, [field]: nextVal } : h)),
          }
        : r
    );
    emit({ weeklyRules: nextRules });
  };

  const removeRuleHour = (ruleIdx: number, hrIdx: number) => {
    const nextRules = data.weeklyRules.map((r, i) =>
      i === ruleIdx ? { ...r, hours: r.hours.filter((_, hi) => hi !== hrIdx) } : r
    );
    emit({ weeklyRules: nextRules });
  };

  const addWeeklyRule = () => {
    emit({
      weeklyRules: [
        ...data.weeklyRules,
        { days: ["sat"], hours: [{ from: "08:00", to: "12:00" }] },
      ],
    });
  };

  const removeWeeklyRule = (ruleIdx: number) => {
    emit({ weeklyRules: data.weeklyRules.filter((_, i) => i !== ruleIdx) });
  };

  const addOverride = () => {
    const today = new Date().toISOString().slice(0, 10);
    emit({
      overrides: [
        ...data.overrides,
        { date: today, label: "Feriado", closed: true, hours: [] },
      ],
    });
  };

  const updateOverride = (idx: number, patch: Partial<OpenHoursData["overrides"][number]>) => {
    const next = data.overrides.map((o, i) => {
      if (i !== idx) return o;
      const merged = { ...o, ...patch };
      if (patch.closed === true) {
        delete merged.hours;
      } else if (patch.closed === false && (!merged.hours || merged.hours.length === 0)) {
        merged.hours = [{ from: "08:00", to: "12:00" }];
      }
      return merged;
    });
    emit({ overrides: next });
  };

  const removeOverride = (idx: number) => {
    emit({ overrides: data.overrides.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-4">
      {title && (
        <div className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">{title}</div>
      )}

      {/* Timezone & Subtabs bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35]">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Globe size={15} className="text-whatsapp-green shrink-0" />
          <div className="min-w-0 flex-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-[#8696a0]">
              Fuso Horário de Atendimento
            </label>
            <select
              value={data.timezone}
              onChange={(e) => emit({ timezone: e.target.value })}
              className="mt-0.5 w-full sm:w-72 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs text-gray-800 dark:text-[#e9edef] focus:outline-none focus:border-whatsapp-green"
            >
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-white dark:bg-[#202c33] p-1 rounded-xl border border-gray-200 dark:border-[#2a3942] shrink-0">
          <button
            type="button"
            onClick={() => setSubTab("weekly")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              subTab === "weekly"
                ? "bg-whatsapp-green text-white shadow-2xs"
                : "text-gray-600 dark:text-[#8696a0] hover:text-gray-900 dark:hover:text-[#e9edef]"
            }`}
          >
            <Clock size={13} />
            <span>Semanais ({data.weeklyRules.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("overrides")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              subTab === "overrides"
                ? "bg-whatsapp-green text-white shadow-2xs"
                : "text-gray-600 dark:text-[#8696a0] hover:text-gray-900 dark:hover:text-[#e9edef]"
            }`}
          >
            <CalendarOff size={13} />
            <span>Feriados / Exceções ({data.overrides.length})</span>
          </button>
        </div>
      </div>

      {subTab === "weekly" ? (
        <div className="space-y-3">
          {data.weeklyRules.map((rule, rIdx) => (
            <div
              key={rIdx}
              className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gray-800 dark:text-[#e9edef]">
                  Regra #{rIdx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeWeeklyRule(rIdx)}
                  className="p-1 rounded-lg text-red-400 hover:text-red-500 hover:bg-red-500/10 transition"
                  title="Remover regra"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Weekday toggles */}
              <div className="flex flex-wrap gap-1.5">
                {DAY_DEFS.map((d) => {
                  const active = rule.days.includes(d.key);
                  return (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => toggleRuleDay(rIdx, d.key)}
                      title={d.full}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                        active
                          ? "bg-whatsapp-green text-white border-whatsapp-green shadow-2xs"
                          : "bg-white dark:bg-[#202c33] text-gray-600 dark:text-[#8696a0] border-gray-200 dark:border-[#2a3942] hover:border-whatsapp-green/50"
                      }`}
                    >
                      {d.short}
                    </button>
                  );
                })}
              </div>

              {/* Hour slots */}
              <div className="space-y-2">
                {rule.hours.map((hr, hIdx) => (
                  <div key={hIdx} className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] text-gray-500 dark:text-[#8696a0] w-8">De</span>
                    <input
                      type="time"
                      value={hr.from}
                      onChange={(e) => updateRuleHour(rIdx, hIdx, "from", e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs font-mono text-gray-800 dark:text-[#e9edef]"
                    />
                    <span className="text-[11px] text-gray-500 dark:text-[#8696a0]">até</span>
                    <input
                      type="time"
                      value={hr.to}
                      onChange={(e) => updateRuleHour(rIdx, hIdx, "to", e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs font-mono text-gray-800 dark:text-[#e9edef]"
                    />
                    <button
                      type="button"
                      onClick={() => removeRuleHour(rIdx, hIdx)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-500/10 transition"
                      title="Remover turno"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addRuleHour(rIdx)}
                  className="text-xs font-semibold text-whatsapp-green hover:underline flex items-center gap-1 pt-0.5"
                >
                  <Plus size={13} />
                  <span>Adicionar turno neste dia</span>
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addWeeklyRule}
            className="w-full py-2 rounded-xl border border-dashed border-whatsapp-green/50 text-whatsapp-green hover:bg-whatsapp-green/5 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <Plus size={14} />
            <span>Adicionar Regra Semanal (ex: Sábado)</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {data.overrides.length === 0 && (
            <div className="text-center py-6 text-xs text-gray-400">
              Nenhuma exceção ou feriado cadastrado.
            </div>
          )}

          {data.overrides.map((ov, oIdx) => (
            <div
              key={oIdx}
              className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 mb-1">Data</label>
                  <input
                    type="date"
                    value={ov.date}
                    onChange={(e) => updateOverride(oIdx, { date: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs text-gray-800 dark:text-[#e9edef]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 mb-1">
                    Descrição (ex: Natal)
                  </label>
                  <input
                    type="text"
                    value={ov.label || ""}
                    placeholder="Motivo da exceção"
                    onChange={(e) => updateOverride(oIdx, { label: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs text-gray-800 dark:text-[#e9edef]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={ov.repeat || "none"}
                    onChange={(e) =>
                      updateOverride(oIdx, {
                        repeat: e.target.value === "yearly" ? "yearly" : undefined,
                      })
                    }
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs text-gray-800 dark:text-[#e9edef]"
                  >
                    <option value="none">Data única</option>
                    <option value="yearly">Repetir anualmente</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeOverride(oIdx)}
                    className="p-1.5 rounded-lg text-red-400 hover:text-red-500 hover:bg-red-500/10 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(ov.closed)}
                  onChange={(e) => updateOverride(oIdx, { closed: e.target.checked })}
                  className="rounded text-whatsapp-green focus:ring-whatsapp-green"
                />
                <span>Fechado o dia inteiro nesta data</span>
              </label>

              {!ov.closed && (
                <div className="space-y-2 pl-2 border-l-2 border-whatsapp-green/40">
                  {(ov.hours || []).map((hr, hIdx) => (
                    <div key={hIdx} className="flex items-center gap-2">
                      <input
                        type="time"
                        value={hr.from}
                        onChange={(e) => {
                          const next = (ov.hours || []).map((x, i) =>
                            i === hIdx ? { ...x, from: e.target.value } : x
                          );
                          updateOverride(oIdx, { hours: next });
                        }}
                        className="px-2 py-1 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs font-mono"
                      />
                      <span className="text-[11px] text-gray-500">até</span>
                      <input
                        type="time"
                        value={hr.to}
                        onChange={(e) => {
                          const next = (ov.hours || []).map((x, i) =>
                            i === hIdx ? { ...x, to: e.target.value } : x
                          );
                          updateOverride(oIdx, { hours: next });
                        }}
                        className="px-2 py-1 rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateOverride(oIdx, {
                            hours: (ov.hours || []).filter((_, i) => i !== hIdx),
                          })
                        }
                        className="p-1 rounded text-red-400 hover:text-red-500"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateOverride(oIdx, {
                        hours: [...(ov.hours || []), { from: "09:00", to: "13:00" }],
                      })
                    }
                    className="text-xs font-semibold text-whatsapp-green hover:underline flex items-center gap-1"
                  >
                    <Plus size={12} />
                    <span>Adicionar horário especial</span>
                  </button>
                </div>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={addOverride}
            className="w-full py-2 rounded-xl border border-dashed border-whatsapp-green/50 text-whatsapp-green hover:bg-whatsapp-green/5 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <Plus size={14} />
            <span>Adicionar Exceção / Feriado</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default OpenHoursEditor;
