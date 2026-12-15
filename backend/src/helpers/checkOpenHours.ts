import { DateTime } from "luxon";

type HourRange = { from: string; to: string };
type WeeklyRule = { days: string[]; hours: HourRange[] };
type Override = {
  date?: string;
  startDate?: string;
  endDate?: string;
  repeat?: "yearly";
  closed?: boolean;
  hours?: HourRange[];
  label?: string;
  message?: string;
};
export type OpenHoursData = {
  weeklyRules: WeeklyRule[];
  overrides: Override[];
  timezone: string;
};

export type OpenHoursResult = {
  isOpen: boolean;
  overrideMessage?: string;
};

function isNowInRange(now: DateTime, hr: HourRange): boolean {
  const [fromHour, fromMinute] = hr.from.split(":").map(Number);
  const [toHour, toMinute] = hr.to.split(":").map(Number);

  const from = now.set({
    hour: fromHour,
    minute: fromMinute,
    second: 0,
    millisecond: 0
  });
  const to = now.set({
    hour: toHour,
    minute: toMinute,
    second: 0,
    millisecond: 0
  });

  return now >= from && now < to;
}

export function checkOpenHours(data: OpenHoursData): OpenHoursResult {
  const now = DateTime.now().setZone(data.timezone);
  const todayStr = now.toISODate(); // e.g., "2026-02-16"
  const todayMonthDay = now.toFormat("MM-dd"); // e.g., "12-25"
  const weekday = now.toFormat("ccc").toLowerCase().slice(0, 3); // "mon", "tue", etc.

  // 1. Check for override
  const override: Override = data.overrides.find(o => {
    const isYearly = o.repeat === "yearly";

    // Date range support
    if (o.startDate && o.endDate) {
      if (isYearly) {
        const startMD = o.startDate.slice(5); // "MM-dd"
        const endMD = o.endDate.slice(5);
        if (startMD <= endMD) {
          // Normal range (e.g., 03-15 to 03-20)
          return todayMonthDay >= startMD && todayMonthDay <= endMD;
        }
        // Range spanning year boundary (e.g., 12-28 to 01-05)
        return todayMonthDay >= startMD || todayMonthDay <= endMD;
      }
      return todayStr >= o.startDate && todayStr <= o.endDate;
    }

    // Single date (backward compat)
    if (o.date) {
      if (isYearly) {
        return o.date.slice(5) === todayMonthDay;
      }
      return o.date === todayStr;
    }

    return false;
  });

  if (override) {
    if (override.closed) {
      return { isOpen: false, overrideMessage: override.message };
    }
    if (override.hours && override.hours.length > 0) {
      const inRange = override.hours.some(hr => isNowInRange(now, hr));
      if (!inRange) {
        return { isOpen: false, overrideMessage: override.message };
      }
      return { isOpen: true };
    }
    // If override exists but not closed and no hours, treat as closed
    return { isOpen: false, overrideMessage: override.message };
  }

  // 2. Check weekly rules
  // eslint-disable-next-line no-restricted-syntax
  for (const rule of data.weeklyRules) {
    if (rule.days.includes(weekday)) {
      if (rule.hours.length === 0) return { isOpen: false };
      if (rule.hours.some(hr => isNowInRange(now, hr))) {
        return { isOpen: true };
      }
    }
  }
  return { isOpen: false };
}
