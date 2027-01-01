import type { CustomEvent } from '../hooks/useCustomEvents';

export interface LeaveBalanceSummary {
  total: number;
  used: number;
  left: number;
}

/**
 * The paid leave of one year: the working days (Monday to Friday, not an
 * official day off) covered by saved all-day paid leave count as used, each
 * date once; what remains never drops below zero.
 */
export function leaveBalanceFor(
  events: CustomEvent[],
  year: number,
  total: number,
  isOfficialDayOff: (date: string) => boolean,
): LeaveBalanceSummary {
  const dates = new Set<string>();
  for (const event of events) {
    if (!event.allDay || (event.leaveType ?? 'paid') !== 'paid') continue;
    const first = Math.max(Date.parse(`${event.startDate}T00:00:00Z`), Date.UTC(year, 0, 1));
    const last = Math.min(Date.parse(`${event.endDate}T00:00:00Z`), Date.UTC(year, 11, 31));
    for (let time = first; time <= last; time += 86400000) {
      const weekday = new Date(time).getUTCDay();
      const date = new Date(time).toISOString().slice(0, 10);
      if (weekday !== 0 && weekday !== 6 && !isOfficialDayOff(date)) dates.add(date);
    }
  }
  return { total, used: dates.size, left: Math.max(0, total - dates.size) };
}
