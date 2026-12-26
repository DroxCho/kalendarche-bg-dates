import type { CustomEvent } from '../hooks/useCustomEvents';
import type { Holiday } from './bulgarianHolidays';

const nextDate = (date: string) => new Date(new Date(`${date}T00:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10);

const shiftDate = (date: string, days: number) => new Date(new Date(`${date}T00:00:00Z`).getTime() + days * 86400000).toISOString().slice(0, 10);

/**
 * Holidays for the visible dates plus a margin on both sides: a suggestion is stored on its
 * leave dates, while its bar also covers the days off beside them, which can be in view alone.
 */
export function holidaysNear(first: string, last: string, lookup: (date: string) => Holiday[], margin = 14): Holiday[] {
  const result: Holiday[] = [];
  const end = shiftDate(last, margin);
  for (let date = shiftDate(first, -margin); date <= end; date = nextDate(date)) result.push(...lookup(date));
  return result;
}

/** Every leave suggestion whose whole break covers the date, the long one before its shorter variants. */
export function suggestionsCovering(date: string, lookup: (date: string) => Holiday[]): Holiday[] {
  const found = new Map<string, Holiday>();
  for (const holiday of holidaysNear(date, date, lookup)) {
    if (holiday.type !== 'vacation') continue;
    const dates = [...(holiday.vacationDates ?? [holiday.date])].sort();
    const [start, end] = holiday.vacationRange ?? [dates[0] ?? holiday.date, dates[dates.length - 1] ?? holiday.date];
    if (start > date || end < date) continue;
    const key = dates.join(',');
    // Prefer the record stored on this very date, so its own details are shown.
    if (!found.has(key) || holiday.date === date) found.set(key, holiday);
  }
  return [...found.values()].sort((a, b) => (a.vacationVariant ?? 0) - (b.vacationVariant ?? 0) || a.date.localeCompare(b.date));
}

export interface LeaveCellSegment {
  event: CustomEvent;
  isStart: boolean;
  isEnd: boolean;
  /** Starts right after a different entry in the same lane: draw a divider. */
  afterOther?: true;
}

/** First free lane for a span of cell indices; entries that do not overlap share a lane. */
export function assignLanes<T extends { from: number; to: number }>(sorted: T[]): (T & { lane: number })[] {
  const lanes: number[] = [];
  return sorted.map(range => {
    let lane = lanes.findIndex(end => end < range.from);
    if (lane === -1) lane = lanes.length;
    lanes[lane] = range.to;
    return { ...range, lane };
  });
}

/** Stable row lanes keep bars aligned, splitting only at row or visible-month boundaries. */
export function getLeaveCellSegments(dates: (string | null)[], events: CustomEvent[]): (LeaveCellSegment | null)[][] {
  const cells: (LeaveCellSegment | null)[][] = dates.map(() => []);
  for (let row = 0; row < dates.length; row += 7) {
    const rowDates = dates.slice(row, row + 7);
    const ranges = events.map(event => ({ event, indices: rowDates.flatMap((date, i) => date && event.startDate <= date && event.endDate >= date ? [i] : []) }))
      .filter(range => range.indices.length > 0)
      .sort((a, b) => (a.indices[0] ?? 0) - (b.indices[0] ?? 0) || (a.event.suggestionVariant ?? 0) - (b.event.suggestionVariant ?? 0) || a.event.id.localeCompare(b.event.id));
    const placed = assignLanes(ranges.map(range => ({ ...range, from: range.indices[0] ?? 0, to: range.indices[range.indices.length - 1] ?? 0 })));
    const laneCount = Math.max(0, ...placed.map(range => range.lane + 1));
    rowDates.forEach((_, i) => {
      const cell: (LeaveCellSegment | null)[] = Array.from({ length: laneCount }, () => null);
      for (const { event, indices, lane, from, to } of placed) {
        if (!indices.includes(i)) continue;
        const segment: LeaveCellSegment = { event, isStart: i === from, isEnd: i === to };
        if (i === from && i > 0 && cells[row + i - 1]?.[lane]) segment.afterOther = true;
        cell[lane] = segment;
      }
      cells[row + i] = cell;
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
    // The bar covers the whole break: the leave dates and the days off beside them.
    const [startDate, endDate] = holiday.vacationRange ?? [firstDate, lastDate];
    ranges.set(id, { id, title: holiday.name, startDate, endDate, allDay: true, color: 'green', suggestionVariant: holiday.vacationVariant ?? 0 });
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