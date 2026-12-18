import type { Holiday } from './bulgarianHolidays';

const dateKey = (date: Date) => date.toISOString().slice(0, 10);
const shift = (date: Date, days: number) => new Date(date.getTime() + days * 86400000);

// Bridge at most two working days between existing breaks. At least one
// adjacent break must contain an official holiday, not just a weekend.
export function getVacationSuggestions(holidays: Holiday[], firstYear: number, lastYear: number): Holiday[] {
  const official = new Set(holidays.filter(h => h.nonWorking).map(h => h.date));
  const isOff = (date: Date) => date.getUTCDay() === 0 || date.getUTCDay() === 6 || official.has(dateKey(date));
  const result: Holiday[] = [];
  const end = new Date(Date.UTC(lastYear + 1, 0, 1));

  for (let day = new Date(Date.UTC(firstYear, 0, 1)); day < end; day = shift(day, 1)) {
    if (isOff(day) || !isOff(shift(day, -1))) continue;
    const working: Date[] = [];
    let after = day;
    while (!isOff(after) && working.length < 3) {
      working.push(after);
      after = shift(after, 1);
    }
    if (working.length > 2 || !isOff(after)) continue;
    let start = shift(day, -1);
    while (isOff(shift(start, -1))) start = shift(start, -1);
    let finish = after;
    while (isOff(shift(finish, 1))) finish = shift(finish, 1);
    let hasOfficial = false;
    for (let cursor = start; cursor <= finish; cursor = shift(cursor, 1)) {
      if (official.has(dateKey(cursor))) hasOfficial = true;
    }
    if (!hasOfficial) continue;
    const total = Math.round((finish.getTime() - start.getTime()) / 86400000) + 1;
    for (const date of working) {
      result.push({
        date: dateKey(date), name: 'Предложение за отпуска', type: 'vacation',
        description: `${working.length} ${working.length === 1 ? 'ден' : 'дни'} отпуска за ${total} последователни дни почивка (${dateKey(start)} – ${dateKey(finish)}). Предложение за стандартна работна седмица понеделник–петък, не официален почивен ден.`,
        descriptionEn: `${working.length} day(s) of leave for ${total} consecutive days off (${dateKey(start)} – ${dateKey(finish)}). Suggested for a Monday–Friday workweek; not an official non-working day.`,
      });
    }
  }
  return result;
}