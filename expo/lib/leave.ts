// Pure date helpers for leave; no react-native imports so `bun test` can run them.
export type LeaveRange = { startDate: string; endDate: string };

const DAY = 86400000;
const toUtc = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};
const toKey = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Every date from start to end, both included. */
export function datesBetween(startDate: string, endDate: string): string[] {
  const out: string[] = [];
  for (let t = toUtc(startDate); t <= toUtc(endDate); t += DAY) out.push(toKey(t));
  return out;
}

export function isLeaveDate(date: string, leave: readonly LeaveRange[]): boolean {
  return leave.some((l) => l.startDate <= date && date <= l.endDate);
}

/** Suggested dates that are not saved yet. */
export function missingLeaveDates(dates: readonly string[], leave: readonly LeaveRange[]): string[] {
  return dates.filter((d) => !isLeaveDate(d, leave));
}

/** Joins dates into runs of calendar-consecutive days, one saved entry per run. */
export function toRanges(dates: readonly string[]): LeaveRange[] {
  const sorted = [...new Set(dates)].sort();
  const ranges: LeaveRange[] = [];
  for (const date of sorted) {
    const last = ranges[ranges.length - 1];
    if (last && toUtc(date) - toUtc(last.endDate) === DAY) last.endDate = date;
    else ranges.push({ startDate: date, endDate: date });
  }
  return ranges;
}
