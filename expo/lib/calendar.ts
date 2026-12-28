import { BULGARIAN_DAYS_FULL, BULGARIAN_MONTHS, getAllHolidays, type Holiday, type HolidayType } from "@/data/bulgarianHolidays";
import { isIntermediateFastingDay } from "@/data/sidebarHolidays";

export type { Holiday, HolidayType };

/** The calendar covers December 2025 to January 2028, as the website does. */
export const FIRST_MONTH = { year: 2025, month: 11 };
export const LAST_MONTH = { year: 2028, month: 0 };
export const LAST_DAY = "2028-01-31";
export const FIRST_DAY = "2025-12-01";

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function parseKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export const addDays = (key: string, days: number) => {
  const d = parseKey(key);
  d.setDate(d.getDate() + days);
  return dayKey(d);
};

export const daysBetween = (from: string, to: string) => Math.round((parseKey(to).getTime() - parseKey(from).getTime()) / 86400000);

let byDate: Map<string, Holiday[]> | null = null;
let all: Holiday[] | null = null;

export function allHolidays(): Holiday[] {
  all ??= getAllHolidays();
  return all;
}

function index(): Map<string, Holiday[]> {
  if (byDate) return byDate;
  byDate = new Map();
  for (const h of allHolidays()) {
    const list = byDate.get(h.date);
    if (list) list.push(h);
    else byDate.set(h.date, [h]);
  }
  return byDate;
}

export const holidaysOn = (key: string): Holiday[] => index().get(key) ?? [];

/** What a day is named for: everything except leave ideas and the middle days of a long fast. */
export const namedHolidays = (key: string): Holiday[] =>
  holidaysOn(key).filter((h) => h.type !== "vacation" && !isIntermediateFastingDay(h));

export const isOfficialDayOff = (key: string) => holidaysOn(key).some((h) => h.nonWorking);

export function isWeekendKey(key: string) {
  const day = parseKey(key).getDay();
  return day === 0 || day === 6;
}

/** Rest days are printed in red on a Bulgarian wall calendar. */
export const isRestDay = (key: string) => isWeekendKey(key) || isOfficialDayOff(key);

const month = (d: Date) => (BULGARIAN_MONTHS[d.getMonth()] ?? "").toLowerCase();
export const weekdayName = (key: string) => (BULGARIAN_DAYS_FULL[(parseKey(key).getDay() + 6) % 7] ?? "").toLowerCase();
export const monthName = (key: string) => month(parseKey(key));
export const monthTitle = (year: number, m: number) => `${BULGARIAN_MONTHS[m] ?? ""} ${year}`;
/** "24 декември" */
export const dayAndMonth = (key: string) => `${parseKey(key).getDate()} ${monthName(key)}`;
/** "четвъртък, 24 декември 2026" */
export const longDate = (key: string) => `${weekdayName(key)}, ${dayAndMonth(key)} ${parseKey(key).getFullYear()}`;

/** "21–23 декември" or "30 декември – 2 януари" */
export function rangeLabel(startDate: string, endDate: string) {
  if (startDate === endDate) return dayAndMonth(startDate);
  if (startDate.slice(0, 7) === endDate.slice(0, 7)) return `${parseKey(startDate).getDate()}–${dayAndMonth(endDate)}`;
  return `${dayAndMonth(startDate)} – ${dayAndMonth(endDate)}`;
}

export function inDays(n: number) {
  if (n <= 0) return "днес";
  if (n === 1) return "утре";
  return `след ${n} дни`;
}

/** The next official non-working weekday after `from`. */
export function nextDayOff(from: string): { key: string; holiday: Holiday } | null {
  for (let key = addDays(from, 1); key <= LAST_DAY; key = addDays(key, 1)) {
    if (isWeekendKey(key)) continue;
    const holiday = holidaysOn(key).find((h) => h.nonWorking);
    if (holiday) return { key, holiday };
  }
  return null;
}

/** The next days that have a name, starting after `from`. */
export function upcomingDays(from: string, count: number): { key: string; holidays: Holiday[] }[] {
  const out: { key: string; holidays: Holiday[] }[] = [];
  for (let key = addDays(from, 1); key <= LAST_DAY && out.length < count; key = addDays(key, 1)) {
    const holidays = namedHolidays(key);
    if (holidays.length) out.push({ key, holidays });
  }
  return out;
}

/** The next leave idea whose dates are still ahead. */
export function nextLeaveSuggestion(from: string): Holiday | null {
  let best: Holiday | null = null;
  for (const h of allHolidays()) {
    if (h.type !== "vacation" || !h.vacationDates?.length) continue;
    const first = h.vacationDates[0];
    if (!first || first <= from) continue;
    if (!best || first < (best.vacationDates?.[0] ?? "")) best = h;
  }
  return best;
}

/** A leave idea's identity (its leave dates), its whole break and which variant it is: 0 for the long or only one. */
export function leaveIdeaSpan(h: Holiday) {
  const dates = [...(h.vacationDates ?? [h.date])].sort();
  const [start, end] = h.vacationRange ?? [dates[0] ?? h.date, dates[dates.length - 1] ?? h.date];
  return { id: dates.join(","), start, end, variant: h.vacationVariant ?? 0 };
}

/** Every leave idea whose whole break covers the day, the long one before its shorter variants. An idea is stored on its leave dates only. */
export function leaveIdeasOn(key: string): Holiday[] {
  const found = new Map<string, Holiday>();
  for (let offset = -14; offset <= 14; offset++) {
    for (const h of holidaysOn(addDays(key, offset))) {
      if (h.type !== "vacation") continue;
      const { id, start, end } = leaveIdeaSpan(h);
      if (start > key || end < key) continue;
      if (!found.has(id)) found.set(id, h);
    }
  }
  return [...found.values()].sort((a, b) => (a.vacationVariant ?? 0) - (b.vacationVariant ?? 0) || a.date.localeCompare(b.date));
}

/** The Monday of the week that holds `key`. */
export const weekStart = (key: string) => addDays(key, -((parseKey(key).getDay() + 6) % 7));

/** "21 – 27 декември 2026", or "28 декември – 3 януари 2027" across months. */
export function weekLabel(start: string) {
  const end = addDays(start, 6);
  const year = parseKey(end).getFullYear();
  return start.slice(0, 7) === end.slice(0, 7)
    ? `${parseKey(start).getDate()} – ${dayAndMonth(end)} ${year}`
    : `${dayAndMonth(start)} – ${dayAndMonth(end)} ${year}`;
}

/** "3 дни отпуска за 10 дни почивка" */
export function leaveIdeaSummary(h: Holiday) {
  const days = h.vacationDates?.length ?? 0;
  const total = /(\d+) последователни/.exec(h.description ?? "")?.[1];
  const lead = `${days} ${days === 1 ? "ден" : "дни"} отпуска`;
  return total ? `${lead} за ${total} дни почивка` : lead;
}

const norm = (s: string) => s.toLocaleLowerCase("bg").replace(/\s+/g, " ").trim();

export type SearchHit = { key: string; holiday: Holiday; names: string[] };

/** Finds holidays by name, a person's name, or a date such as "24.05" or "24.05.2027". */
export function search(query: string, from: string, limit = 60): SearchHit[] {
  const q = norm(query);
  if (q.length < 2) return [];
  const date = /^(\d{1,2})[./\- ](\d{1,2})(?:[./\- ](\d{4}))?\.?$/.exec(q);
  const hits: SearchHit[] = [];
  const seen = new Set<string>();
  for (const h of allHolidays()) {
    if (h.type === "vacation" || isIntermediateFastingDay(h)) continue;
    let names: string[] = [];
    if (date) {
      const [, d, m, y] = date;
      const suffix = `-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      if (!h.date.endsWith(suffix) || (y && !h.date.startsWith(y))) continue;
    } else {
      names = (h.namedayNames ?? []).filter((n) => norm(n).includes(q));
      if (!names.length && !norm(h.name).includes(q)) continue;
    }
    const id = `${h.date}|${h.name}`;
    if (seen.has(id)) continue;
    seen.add(id);
    hits.push({ key: h.date, holiday: h, names });
  }
  const ahead = hits.filter((h) => h.key >= from).sort((a, b) => a.key.localeCompare(b.key));
  const past = hits.filter((h) => h.key < from).sort((a, b) => b.key.localeCompare(a.key));
  return [...ahead, ...past].slice(0, limit);
}
