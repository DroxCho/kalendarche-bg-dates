import { describe, expect, test } from 'bun:test';
import { planLeave, previewWeeks } from './leavePlan';
import { getVacationSuggestions } from './vacationSuggestions';

const holiday = date => ({ date, name: 'Празник', type: 'national', nonWorking: true });
// Friday 1 May: 4 leave days for 9 days off. Monday 7 September: 4 for 9. Thursday 24 December + Friday 25: 3 for 9.
const official = [holiday('2026-05-01'), holiday('2026-09-07'), holiday('2026-12-24'), holiday('2026-12-25')];
const holidays = [...official, ...getVacationSuggestions(official, 2026, 2026)];
const plan = options => planLeave(holidays, { year: 2026, ...options });

describe('yearly leave plan', () => {
  test('days kept for summer are not spent on holiday weeks', () => {
    const result = plan({ remaining: 20, summer: 13 });
    expect(result.summer).toBe(13);
    expect(result.periods.map(p => p.leaveDates.length)).toEqual([4, 3]);
    expect(result.used).toBe(7);
    expect(result.left).toBe(0);
  });
  test('takes the weeks giving most days off per leave day first, listed in date order', () => {
    const result = plan({ remaining: 3, summer: 0 });
    expect(result.periods).toHaveLength(1);
    expect(result.periods[0].leaveDates).toEqual(['2026-12-21', '2026-12-22', '2026-12-23']);
    expect(result.periods[0].start).toBe('2026-12-19');
    expect(result.periods[0].finish).toBe('2026-12-27');
    expect(result.periods[0].daysOff).toBe(9);
    expect(plan({ remaining: 20, summer: 0 }).periods.map(p => p.start)).toEqual(['2026-04-25', '2026-09-05', '2026-12-19']);
  });
  test('never plans more days than remain and reports the unplanned ones', () => {
    const result = plan({ remaining: 2, summer: 0 });
    expect(result.periods).toEqual([]);
    expect(result.left).toBe(2);
    expect(plan({ remaining: 5, summer: 9 }).summer).toBe(5);
  });
  test('skips weeks that have already started', () => {
    expect(plan({ remaining: 20, summer: 0, from: '2026-04-28' }).periods.map(p => p.start)).toEqual(['2026-09-05', '2026-12-19']);
  });
  test('with school holidays, plans leave in them first, including weeks without a public holiday', () => {
    const school = [{ start: '2026-04-04', end: '2026-04-13' }];
    const result = plan({ remaining: 9, summer: 0, school });
    expect(result.periods.map(p => [p.start, p.finish, p.leaveDates.length, p.school])).toEqual([
      ['2026-04-04', '2026-04-13', 6, true],
      ['2026-12-19', '2026-12-27', 3, false],
    ]);
    expect(plan({ remaining: 9, summer: 0 }).periods.map(p => [p.start, p.school])).toEqual([['2026-04-25', false], ['2026-12-19', false]]);
  });
});

describe('neighbouring holiday weeks', () => {
  // 2027: Good Friday 30 April, Easter Monday 3 May, 4 May (for 1 May), St George 6 May.
  const days = ['2027-04-30', '2027-05-03', '2027-05-04', '2027-05-06'].map(holiday);
  const all = [...days, ...getVacationSuggestions(days, 2027, 2027)];
  test('offers the joined break first, then the two weeks, counting the days once', () => {
    const result = planLeave(all, { year: 2027, remaining: 20, summer: 0 });
    expect(result.periods.map(p => [p.variant, p.start, p.finish, p.leaveDates.length, p.daysOff])).toEqual([
      ['combined', '2027-04-24', '2027-05-09', 6, 16],
      ['bridge', '2027-04-24', '2027-05-06', 5, 13],
      ['part', '2027-04-24', '2027-05-04', 4, 11],
      ['part', '2027-04-30', '2027-05-09', 2, 10],
    ]);
    expect(result.periods[0].leaveDates).toEqual(['2027-04-26', '2027-04-27', '2027-04-28', '2027-04-29', '2027-05-05', '2027-05-07']);
    expect(result.used).toBe(6);
  });
  test('without enough days for both weeks there is no joined variant', () => {
    const result = planLeave(all, { year: 2027, remaining: 3, summer: 0 });
    expect(result.periods.map(p => [p.variant, p.leaveDates])).toEqual([[undefined, ['2027-05-05', '2027-05-07']]]);
  });
  test('the calendar lists the joined suggestion before the weekly one on the same date', () => {
    const onDay = all.filter(h => h.type === 'vacation' && h.date === '2027-05-05').map(h => h.vacationDates.length);
    expect(onDay).toEqual([6, 2, 5]);
  });
});

describe('leave preview weeks', () => {
  test('a period inside one week shows that week, Monday to Sunday', () => {
    expect(previewWeeks('2027-02-01', '2027-02-02')).toEqual([
      ['2027-02-01', '2027-02-02', '2027-02-03', '2027-02-04', '2027-02-05', '2027-02-06', '2027-02-07'],
    ]);
  });
  test('a period across two weeks shows both weeks as two rows', () => {
    const weeks = previewWeeks('2027-04-03', '2027-04-11');
    expect(weeks.map(week => [week[0], week[6]])).toEqual([['2027-03-29', '2027-04-04'], ['2027-04-05', '2027-04-11']]);
  });
});
