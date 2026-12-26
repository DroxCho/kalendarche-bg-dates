import { describe, expect, test } from 'bun:test';
import { mergeLeaveDisplayEvents, getSuggestedLeaveDisplayEvents, isSavedLeaveDate, getLeaveCellSegments, holidaysNear, suggestionsCovering } from './leaveDisplayRanges';
import { getHolidaysForDate } from './bulgarianHolidays';

const event = (id, startDate, endDate = startDate) => ({ id, title: 'Отпуска', startDate, endDate, color: 'green', allDay: true });

describe('continuous leave display ranges', () => {
  test('continues saved leave on a new week with a new label and unchanged range', () => {
    const dates = Array.from({ length: 14 }, (_, i) => `2026-09-${String(21 + i).padStart(2, '0')}`);
    const saved = event('saved', '2026-09-21', '2026-09-29');
    const cells = getLeaveCellSegments(dates, [saved]);
    expect(cells[0][0].isStart).toBe(true);
    expect(cells[6][0].isEnd).toBe(true);
    expect(cells[7][0].isStart).toBe(true);
    expect(cells[8][0].isEnd).toBe(true);
    expect(cells[9][0]).toBe(null);
    expect(saved.endDate).toBe('2026-09-29');
  });
  test('keeps overlapping events in stable lanes and clips yearly month padding', () => {
    const cells = getLeaveCellSegments([null, '2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', null, null], [
      event('first', '2026-03-01', '2026-03-04'), event('second', '2026-03-03', '2026-03-06'),
    ]);
    expect(cells[0]).toEqual([null, null]);
    expect(cells[1][0].isStart).toBe(true);
    expect(cells[1][1]).toBe(null);
    expect(cells[2].map(s => s.event.id)).toEqual(['first', 'second']);
    expect(cells[4][0]).toBe(null);
    expect(cells[4][1].isEnd).toBe(true);
  });
  test('leave of two kinds on neighbouring days shares one line, marked as separate entries', () => {
    const week = Array.from({ length: 7 }, (_, i) => `2026-12-${28 + i > 31 ? '' : 28 + i}`).map((d, i) => i < 4 ? d : `2027-01-0${i - 3}`);
    const cells = getLeaveCellSegments(week, [
      { ...event('sick', '2026-12-29'), leaveType: 'sick' }, event('paid', '2026-12-30', '2026-12-31'), event('long', '2026-12-28', '2026-12-31'),
    ]);
    expect(cells[1].map(s => s?.event.id)).toEqual(['long', 'sick']);
    expect(cells[2].map(s => s?.event.id)).toEqual(['long', 'paid']);
    expect(cells[2][1].isStart).toBe(true);
    expect(cells[2][1].afterOther).toBe(true);
    expect(cells[1][1].afterOther).toBeUndefined();
  });
  const dates = ['2026-03-02', '2026-03-04', '2026-03-05', '2026-03-06'];
  const suggestion = [{ date: dates[0], name: 'Предложение за отпуска', type: 'vacation', vacationDates: dates }];
  test('hides a fully covered suggestion after grouping saved leave', () => {
    const saved = dates.map((date, i) => ({ ...event(String(i), date), description: 'Same proposed week' }));
    const merged = mergeLeaveDisplayEvents(saved, date => date === '2026-03-03');
    expect(getSuggestedLeaveDisplayEvents(suggestion, merged)).toEqual([]);
    expect(saved.map(e => e.startDate)).toEqual(dates);
  });
  test('keeps only uncovered portions of a partially overlapping suggestion', () => {
    const result = getSuggestedLeaveDisplayEvents(suggestion, [event('saved', '2026-03-04')]);
    expect(result.map(e => [e.startDate, e.endDate])).toEqual([
      ['2026-03-02', '2026-03-03'], ['2026-03-05', '2026-03-06'],
    ]);
  });
  test('does not hide suggestions for unrelated dates or timed events', () => {
    expect(getSuggestedLeaveDisplayEvents(suggestion, [event('other', '2026-04-02')])).toHaveLength(1);
    expect(getSuggestedLeaveDisplayEvents(suggestion, [{ ...event('timed', '2026-03-02', '2026-03-06'), allDay: false }])).toHaveLength(1);
  });
  test('detects saved all-day leave for weekly cells, including ranges', () => {
    expect(isSavedLeaveDate('2026-03-04', [event('saved', '2026-03-02', '2026-03-06')])).toBe(true);
    expect(isSavedLeaveDate('2026-03-09', [event('saved', '2026-03-02', '2026-03-06')])).toBe(false);
  });
  test('joins consecutive saved leave dates without modifying their records', () => {
    const saved = [event('1', '2026-09-21'), event('2', '2026-09-22'), event('3', '2026-09-23')];
    expect(mergeLeaveDisplayEvents(saved, () => false)).toEqual([event('1', '2026-09-21', '2026-09-23')]);
    expect(saved[0].endDate).toBe('2026-09-21');
  });
  test('bridges only non-working gaps within the same described leave plan', () => {
    const saved = [event('1', '2026-03-02'), event('2', '2026-03-04', '2026-03-06')].map(e => ({ ...e, description: 'Same proposed week' }));
    expect(mergeLeaveDisplayEvents(saved, date => date === '2026-03-03')).toHaveLength(1);
    expect(mergeLeaveDisplayEvents(saved, () => false)).toHaveLength(2);
  });
  test('keeps adjacent leave of different types as separate bars', () => {
    const sick = { ...event('2', '2026-09-22'), leaveType: 'sick' };
    expect(mergeLeaveDisplayEvents([event('1', '2026-09-21'), sick], () => false)).toHaveLength(2);
    expect(mergeLeaveDisplayEvents([{ ...event('1', '2026-09-21'), leaveType: 'sick' }, sick], () => false)).toHaveLength(1);
    expect(mergeLeaveDisplayEvents([{ ...event('1', '2026-09-21'), leaveType: 'paid' }, event('2', '2026-09-22')], () => false)).toHaveLength(1);
  });
  test('does not merge timed events or unrelated colors and titles', () => {
    expect(mergeLeaveDisplayEvents([event('1', '2026-09-21'), { ...event('2', '2026-09-22'), allDay: false }], () => false)).toHaveLength(2);
    expect(mergeLeaveDisplayEvents([event('1', '2026-09-21'), { ...event('2', '2026-09-22'), color: 'blue' }], () => false)).toHaveLength(2);
  });
  test('uses a single suggestion range across its proposed dates including the intervening holiday', () => {
    const dates = ['2026-03-02', '2026-03-04', '2026-03-05', '2026-03-06'];
    const holidays = dates.map(date => ({ date, name: 'Предложение за отпуска', type: 'vacation', vacationDates: dates }));
    const result = getSuggestedLeaveDisplayEvents(holidays);
    expect(result).toHaveLength(1);
    expect(result[0].startDate).toBe('2026-03-02');
    expect(result[0].endDate).toBe('2026-03-06');
  });
  test('a week holding only the days off beside a suggestion still gets its bars', () => {
    const bars = (first, last) => getSuggestedLeaveDisplayEvents(holidaysNear(first, last, getHolidaysForDate))
      .filter(bar => bar.startDate <= last && bar.endDate >= first)
      .map(bar => [bar.suggestionVariant, bar.startDate, bar.endDate]).sort();
    // 19-20 December 2026: the weekend before the leave dates of the long break and short variant 1.
    expect(bars('2026-12-14', '2026-12-20')).toEqual([[0, '2026-12-19', '2027-01-03'], [1, '2026-12-19', '2026-12-28']]);
    // 28 December is the last day off of short variant 1, whose leave dates are a week earlier.
    expect(bars('2026-12-28', '2027-01-03')).toEqual([[0, '2026-12-19', '2027-01-03'], [1, '2026-12-19', '2026-12-28'], [2, '2026-12-24', '2027-01-03']]);
  });
  test('a day off inside the breaks lists the long suggestion, then its shorter variants', () => {
    const variants = date => suggestionsCovering(date, getHolidaysForDate).map(h => h.vacationVariant);
    expect(variants('2026-12-26')).toEqual([0, 1, 2]);
    expect(variants('2026-12-20')).toEqual([0, 1]);
    expect(variants('2026-12-30')).toEqual([0, 2]);
    expect(variants('2026-12-16')).toEqual([]);
  });
});
