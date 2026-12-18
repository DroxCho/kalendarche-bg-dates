import type { CustomEvent } from '../hooks/useCustomEvents';
import type { Holiday } from './bulgarianHolidays';

const nextDate = (date: string) => new Date(new Date(`${date}T00:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10);

// Display-only grouping: never changes the individually saved leave dates.
export function mergeLeaveDisplayEvents(events: CustomEvent[], isOff: (date: string) => boolean): CustomEvent[] {
  const result: CustomEvent[] = [];
  for (const event of [...events].sort((a, b) => a.startDate.localeCompare(b.startDate))) {
    const previous = [...result].reverse().find(candidate => candidate.allDay && event.allDay && candidate.title === event.title && candidate.color === event.color && (candidate.description ?? '') === (event.description ?? ''));
    let joins = !!previous && event.startDate <= nextDate(previous.endDate);
    if (previous && !joins && previous.description) {
      joins = true;
      for (let date = nextDate(previous.endDate); date < event.startDate; date = nextDate(date)) {
        if (!isOff(date)) { joins = false; break; }
      }
    }
    if (previous && joins) previous.endDate = previous.endDate > event.endDate ? previous.endDate : event.endDate;
    else result.push({ ...event });
  }
  return result;
}

export function isSavedLeaveDate(date: string, events: CustomEvent[]): boolean {
  return events.some(event => event.allDay && event.startDate <= date && event.endDate >= date);
}

export function getSuggestedLeaveDisplayEvents(holidays: Holiday[], savedLeave: CustomEvent[] = []): CustomEvent[] {
  const ranges = new Map<string, CustomEvent>();
  for (const holiday of holidays) {
    if (holiday.type !== 'vacation') continue;
    const dates = [...(holiday.vacationDates ?? [holiday.date])].sort();
    if (!dates.length) continue;
    const id = `suggestion:${dates.join(',')}`;
    ranges.set(id, { id, title: holiday.name, startDate: dates[0], endDate: dates[dates.length - 1], allDay: true, color: 'green' });
  }
  return [...ranges.values()].flatMap(range => {
    const uncovered: CustomEvent[] = [];
    let segment: CustomEvent | undefined;
    for (let date = range.startDate; date <= range.endDate; date = nextDate(date)) {
      if (isSavedLeaveDate(date, savedLeave)) {
        segment = undefined;
      } else if (segment) {
        segment.endDate = date;
      } else {
        segment = { ...range, id: `${range.id}:${date}`, startDate: date, endDate: date };
        uncovered.push(segment);
      }
    }
    return uncovered;
  });
}