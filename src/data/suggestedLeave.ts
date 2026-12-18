import type { Holiday } from './bulgarianHolidays';
import type { CustomEvent, CustomEventInput } from '../hooks/useCustomEvents';

/** Save only suggested working dates not already covered by all-day personal leave. */
export function getSuggestedLeaveInputs(holiday: Holiday, existing: CustomEvent[], title: string, description?: string): CustomEventInput[] {
  if (holiday.type !== 'vacation') return [];
  const dates = [...new Set(holiday.vacationDates ?? [holiday.date])].sort();
  return dates.filter(date => !existing.some(event => event.allDay && event.startDate <= date && event.endDate >= date))
    .map(date => ({ title, description, startDate: date, endDate: date, allDay: true, color: 'green' }));
}