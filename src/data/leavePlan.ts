import type { Holiday } from './bulgarianHolidays';
import type { SchoolBreak } from './schoolHolidays';

export interface LeavePlanPeriod {
  /** The leave suggestion this period comes from. */
  holiday: Holiday;
  leaveDates: string[];
  start: string;
  finish: string;
  daysOff: number;
  /** Falls in a school holiday; set only when school holidays are taken into account. */
  school: boolean;
  /** 'combined' joins the neighbouring periods listed after it ('part') into one break; 'bridge' is a week plus one bridge day; their days count once. */
  variant?: 'combined' | 'bridge' | 'part';
}

export interface LeavePlan {
  periods: LeavePlanPeriod[];
  used: number;
  summer: number;
  left: number;
}

const DAY = 86400000;
const key = (time: number) => new Date(time).toISOString().slice(0, 10);
const time = (date: string) => Date.parse(`${date}T00:00:00Z`);

/**
 * Spends the leave days not kept for summer on the suggestions around official
 * holidays that give the most consecutive days off per leave day. A suggestion
 * is taken whole or not at all; dates before `from` are already gone. With
 * `school`, the working days of school holidays become periods too, and every
 * period in a school holiday is planned before the others.
 */
export function planLeave(
  holidays: Holiday[],
  { year, remaining, summer, from, school }: { year: number; remaining: number; summer: number; from?: string; school?: SchoolBreak[] },
): LeavePlan {
  const total = Math.max(0, Math.floor(remaining));
  const kept = Math.min(total, Math.max(0, Math.floor(summer)));
  const official = new Set(holidays.filter(h => h.nonWorking).map(h => h.date));
  const isOff = (t: number) => {
    const weekday = new Date(t).getUTCDay();
    return weekday === 0 || weekday === 6 || official.has(key(t));
  };

  const seen = new Set<string>();
  const suggested = new Set<string>();
  const candidates: LeavePlanPeriod[] = [];
  const add = (holiday: Holiday, leaveDates: string[]) => {
    const first = leaveDates[0];
    const last = leaveDates[leaveDates.length - 1];
    if (!first || !last || (from && first < from)) return;
    let start = time(first);
    while (isOff(start - DAY)) start -= DAY;
    let finish = time(last);
    while (isOff(finish + DAY)) finish += DAY;
    const period = { holiday, leaveDates, start: key(start), finish: key(finish), daysOff: Math.round((finish - start) / DAY) + 1 };
    candidates.push({ ...period, school: (school ?? []).some(b => b.start <= period.finish && b.end >= period.start) });
  };
  for (const holiday of holidays) {
    if (holiday.type !== 'vacation') continue;
    const leaveDates = [...new Set(holiday.vacationDates ?? [holiday.date])].sort();
    const first = leaveDates[0];
    const id = leaveDates.join(',');
    if (!first || seen.has(id)) continue;
    seen.add(id);
    for (const date of leaveDates) suggested.add(date);
    if (first.startsWith(`${year}-`)) add(holiday, leaveDates);
  }

  for (const range of school ?? []) {
    const leaveDates: string[] = [];
    for (let t = time(range.start); t <= time(range.end); t += DAY) {
      const date = key(t);
      if (date.startsWith(`${year}-`) && !isOff(t) && !suggested.has(date)) leaveDates.push(date);
    }
    const first = leaveDates[0];
    if (!first) continue;
    add({
      date: first, name: 'Предложение за отпуск', type: 'vacation', vacationDates: leaveDates,
      description: 'Отпуск по време на ученическа ваканция.',
      descriptionEn: 'Leave during a school holiday.',
    }, leaveDates);
  }

  // A combined suggestion holds the same days as its weeks: plan the weeks, then offer it as a variant.
  const contains = (whole: LeavePlanPeriod, part: LeavePlanPeriod) =>
    whole.leaveDates.length > part.leaveDates.length && part.leaveDates.every(date => whole.leaveDates.includes(date));
  const combined = candidates.filter(whole => candidates.some(part => contains(whole, part)));
  const single = candidates.filter(candidate => !combined.includes(candidate));

  single.sort((a, b) =>
    Number(b.school) - Number(a.school) ||
    b.daysOff / b.leaveDates.length - a.daysOff / a.leaveDates.length ||
    a.leaveDates.length - b.leaveDates.length ||
    a.start.localeCompare(b.start));

  let budget = total - kept;
  let periods: LeavePlanPeriod[] = [];
  for (const candidate of single) {
    if (candidate.leaveDates.length > budget) continue;
    budget -= candidate.leaveDates.length;
    periods.push(candidate);
  }
  for (const whole of combined) {
    const planned = new Set(periods.flatMap(period => period.leaveDates));
    if (!whole.leaveDates.every(date => planned.has(date))) continue;
    const bridge = Boolean(whole.holiday.vacationBridge);
    if (!bridge) periods = periods.map(period => contains(whole, period) ? { ...period, variant: 'part' as const } : period);
    periods.push({ ...whole, variant: bridge ? 'bridge' : 'combined' });
  }
  periods.sort((a, b) => a.start.localeCompare(b.start) || b.leaveDates.length - a.leaveDates.length);
  return { periods, used: total - kept - budget, summer: kept, left: budget };
}

/** Every date of the weeks (Monday to Sunday) that a period touches, one week per row. */
export function previewWeeks(start: string, finish: string): string[][] {
  const first = time(start);
  const monday = first - ((new Date(first).getUTCDay() + 6) % 7) * DAY;
  const weeks: string[][] = [];
  for (let week = monday; week <= time(finish); week += 7 * DAY) {
    weeks.push(Array.from({ length: 7 }, (_, i) => key(week + i * DAY)));
  }
  return weeks;
}
