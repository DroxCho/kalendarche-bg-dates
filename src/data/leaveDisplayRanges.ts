import type { CustomEvent } from '../hooks/useCustomEvents';
import type { Holiday } from './bulgarianHolidays';

const nextDate = (date: string) => new Date(new Date(`${date}T00:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10);

export interface LeaveCellSegment {
  event: CustomEvent;
  isStart: boolean;
  isEnd: boolean;
}

/** Stable row lanes keep bars aligned, splitting only at row or visible-month boundaries. */
export function getLeaveCellSegments(dates: (string | null)[], events: CustomEvent[]): (LeaveCellSegment | null)[][] {
  const cells: (LeaveCellSegment | null)[][] = dates.map(() => []);
  for (let row = 0; row < dates.length; row += 7) {
    const rowDates = dates.slice(row, row + 7);
    const ranges = events.map(event => ({ event, indices: rowDates.flatMap((date, i) => date && event.startDate <= date && event.endDate >= date ? [i] : []) }))
      .filter(range => range.indices.length > 0)
      .sort((a, b) => (a.indices[0] ?? 0) - (b.indices[0] ?? 0) || a.event.id.localeCompare(b.event.id));
    rowDates.forEach((_, i) => {
      cells[row + i] = ranges.map(({ event, indices }) => indices.includes(i)
        ? { event, isStart: i === indices[0], isEnd: i === indices[indices.length - 1] }
        : null);
    });
  }
  return cells;
}

// Display-only grouping: never changes the individually saved leave dates.
export function mergeLeaveDisplayEvents(events: CustomEvent[], isOff: (date: string) => boolean): CustomEvent[] {
  const result: CustomEvent[] = [];
  for (const event of [...events].sort((a, b) => a.startDate.localeCompare(b.startDate))) {
    const previous = [...result].reverse().find(candidate => candidate.allDay && event.allDay && candidate.title === event.title && candidate.color === event.color && (candidate.leaveType ?? 'paid') === (event.leaveType ?? 'paid') && (candidate.description ?? '') === (event.description ?? ''));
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
    const firstDate = dates[0];
    const lastDate = dates[dates.length - 1];
    if (!firstDate || !lastDate) continue;
    const id = `suggestion:${dates.join(',')}`;
    ranges.set(id, { id, title: holiday.name, startDate: firstDate, endDate: lastDate, allDay: true, color: 'green' });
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