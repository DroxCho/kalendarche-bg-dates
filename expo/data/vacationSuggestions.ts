import type { Holiday } from './bulgarianHolidays';

const dateKey = (date: Date) => date.toISOString().slice(0, 10);
const shift = (date: Date, days: number) => new Date(date.getTime() + days * 86400000);

// Complete Monday–Friday with up to four leave days when that week
// contains an official non-working weekday.
export function getVacationSuggestions(holidays: Holiday[], firstYear: number, lastYear: number): Holiday[] {
  const official = new Set(holidays.filter(h => h.nonWorking).map(h => h.date));
  const isOff = (date: Date) => date.getUTCDay() === 0 || date.getUTCDay() === 6 || official.has(dateKey(date));
  const result: Holiday[] = [];
  const end = new Date(Date.UTC(lastYear + 1, 0, 1));

  const firstDay = new Date(Date.UTC(firstYear, 0, 1));
  const firstMonday = shift(firstDay, -((firstDay.getUTCDay() + 6) % 7));
  for (let monday = firstMonday; monday < end; monday = shift(monday, 7)) {
    const working: Date[] = [];
    let hasOfficialWeekday = false;
    for (let offset = 0; offset < 5; offset++) {
      const day = shift(monday, offset);
      if (official.has(dateKey(day))) hasOfficialWeekday = true;
      else working.push(day);
    }
    if (!hasOfficialWeekday || working.length === 0 || working.length > 4) continue;
    let start = monday;
    while (isOff(shift(start, -1))) start = shift(start, -1);
    let finish = shift(monday, 6);
    while (isOff(shift(finish, 1))) finish = shift(finish, 1);
    const total = Math.round((finish.getTime() - start.getTime()) / 86400000) + 1;
    for (const date of working) {
      if (date < firstDay || date >= end) continue;
      result.push({
        date: dateKey(date), name: 'Предложение за отпуска', type: 'vacation',
        vacationDates: working.filter(day => day >= firstDay && day < end).map(dateKey),
        description: `${working.length} ${working.length === 1 ? 'ден' : 'дни'} отпуска за цяла свободна седмица и ${total} последователни дни почивка (${dateKey(start)} – ${dateKey(finish)}). Предложение за стандартна работна седмица понеделник–петък, не официален почивен ден.`,
        descriptionEn: `${working.length} day(s) of leave to complete a full week off and get ${total} consecutive days off (${dateKey(start)} – ${dateKey(finish)}). Suggested for a Monday–Friday workweek; not an official non-working day.`,
      });
    }
  }
  return result;
}