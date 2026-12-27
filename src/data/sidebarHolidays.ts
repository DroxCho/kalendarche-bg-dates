import type { Holiday } from './bulgarianHolidays';

// Daily entries remain available for icons and date details, not named badges.
const intermediateFasts = new Set([
  'Великопостен ден',
  'Петров пост',
  'Богородичен пост',
  'Коледен пост',
  'Сряда - постен ден',
  'Петък - постен ден',
]);

export function isIntermediateFastingDay(holiday: Holiday): boolean {
  return holiday.type === 'fasting' && intermediateFasts.has(holiday.name);
}

/**
 * Month lists name a leave suggestion by date only, so a date offered by both the long break and a shorter
 * alternative is listed once.
 */
export function withoutRepeatedSuggestions(holidays: Holiday[]): Holiday[] {
  const suggested = new Set<string>();
  return holidays.filter(holiday => {
    if (holiday.type !== 'vacation') return true;
    if (suggested.has(holiday.date)) return false;
    suggested.add(holiday.date);
    return true;
  });
}

export function getSidebarHolidays(holidays: Holiday[], year: number, month: number): Holiday[] {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const fastingDates = new Set<string>();

  return withoutRepeatedSuggestions(holidays).filter(holiday => {
    if (!holiday.date.startsWith(prefix)) return false;
    if (holiday.type !== 'fasting') return true;
    if (isIntermediateFastingDay(holiday) || fastingDates.has(holiday.date)) return false;
    // Great Lent has two descriptions of each boundary; show each date once.
    fastingDates.add(holiday.date);
    return true;
  }).sort((a, b) => a.date.localeCompare(b.date));
}
