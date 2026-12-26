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
  const plural = (count: number) => count === 1 ? 'ден' : 'дни';
  type Week = { working: Date[]; start: Date; finish: Date };

  const emit = (working: Date[], week: Week, variant: number, description: string, descriptionEn: string) => {
    const vacationRange: [string, string] = [dateKey(week.start), dateKey(week.finish)];
    const vacationDates = working.map(dateKey);
    for (const date of working) {
      result.push({ date: dateKey(date), name: 'Предложение за отпуска', type: 'vacation', vacationDates, vacationRange, vacationVariant: variant, description, descriptionEn });
    }
  };
  // Weeks joined only by days off form one long break: offered first, then each week on its own.
  const flush = (chain: Week[]) => {
    const first = chain[0];
    const last = chain[chain.length - 1];
    if (!first || !last) return;
    if (chain.length > 1) {
      const working = chain.flatMap(week => week.working);
      const total = Math.round((last.finish.getTime() - first.start.getTime()) / 86400000) + 1;
      emit(working, { working, start: first.start, finish: last.finish }, 0,
        `${working.length} ${plural(working.length)} отпуска за ${total} последователни дни почивка (${dateKey(first.start)} – ${dateKey(last.finish)}). Обединен вариант: свързва съседните празнични седмици в една дълга почивка. Предложение за стандартна работна седмица понеделник–петък, не официален почивен ден.`,
        `${working.length} day(s) of leave for ${total} consecutive days off (${dateKey(first.start)} – ${dateKey(last.finish)}). Combined option: joins the neighbouring holiday weeks into one long break. Suggested for a Monday–Friday workweek; not an official non-working day.`);
    }
    for (const [index, week] of chain.entries()) {
      const { working, start, finish } = week;
      const total = Math.round((finish.getTime() - start.getTime()) / 86400000) + 1;
      emit(working, week, chain.length > 1 ? index + 1 : 0,
        `${working.length} ${plural(working.length)} отпуска за цяла свободна седмица и ${total} последователни дни почивка (${dateKey(start)} – ${dateKey(finish)}). Предложение за стандартна работна седмица понеделник–петък, не официален почивен ден.`,
        `${working.length} day(s) of leave to complete a full week off and get ${total} consecutive days off (${dateKey(start)} – ${dateKey(finish)}). Suggested for a Monday–Friday workweek; not an official non-working day.`);
    }
  };

  let chain: Week[] = [];
  const firstMonday = shift(firstDay, -((firstDay.getUTCDay() + 6) % 7));
  for (let monday = firstMonday; monday < end; monday = shift(monday, 7)) {
    const weekdays: Date[] = [];
    let hasOfficialWeekday = false;
    for (let offset = 0; offset < 5; offset++) {
      const day = shift(monday, offset);
      if (official.has(dateKey(day))) hasOfficialWeekday = true;
      else weekdays.push(day);
    }
    if (!hasOfficialWeekday || weekdays.length === 0 || weekdays.length > 4) continue;
    let start = monday;
    while (isOff(shift(start, -1))) start = shift(start, -1);
    let finish = shift(monday, 6);
    while (isOff(shift(finish, 1))) finish = shift(finish, 1);
    const working = weekdays.filter(day => day >= firstDay && day < end);
    const firstWorking = working[0];
    if (!firstWorking) continue;
    const previous = chain[chain.length - 1];
    if (previous && shift(firstWorking, -1) > previous.finish) {
      flush(chain);
      chain = [];
    }
    chain.push({ working, start, finish });
  }
  flush(chain);
  return result;
}
