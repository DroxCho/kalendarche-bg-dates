import { describe, expect, test } from 'bun:test';
import { getVacationSuggestions } from './vacationSuggestions';
import { getHolidaysForDate } from './bulgarianHolidays';

const holiday = date => ({ date, name: 'Празник', type: 'national', nonWorking: true });
const dates = holidays => getVacationSuggestions(holidays, 2026, 2026).map(h => h.date);

describe('leave suggestions around official holidays', () => {
  test('completes a holiday week at the year boundary without emitting dates outside the range', () => {
    expect(dates([holiday('2026-01-01')])).toEqual(['2026-01-02']);
  });
  test('suggests all four working days around a Tuesday or Wednesday holiday', () => {
    expect(dates([holiday('2026-03-03')])).toEqual(['2026-03-02', '2026-03-04', '2026-03-05', '2026-03-06']);
    expect(dates([holiday('2026-05-06')])).toEqual(['2026-05-04', '2026-05-05', '2026-05-07', '2026-05-08']);
  });
  test('does not suggest regular weeks, weekends or official days off', () => {
    expect(dates([])).toEqual([]);
    expect(dates([holiday('2026-05-01')])).toEqual(['2026-04-27', '2026-04-28', '2026-04-29', '2026-04-30']);
    expect(dates([holiday('2026-01-01')])).not.toContain('2026-01-01');
    expect(dates([holiday('2026-01-01')])).not.toContain('2026-01-03');
  });
  test('accounts for substitute holidays and marks suggestions as working days', () => {
    expect(dates([holiday('2026-01-01'), holiday('2026-01-02')])).toEqual([]);
    const suggestion = getHolidaysForDate('2026-03-02').find(h => h.type === 'vacation');
    expect(suggestion?.nonWorking).toBeUndefined();
    expect(suggestion?.description).toContain('4 дни отпуска');
    expect(suggestion?.description).toContain('9 последователни дни');
    expect(suggestion?.descriptionEn).toContain('not an official non-working day');
  });
  test('does not qualify a week with only a weekend holiday or a working holiday', () => {
    expect(dates([holiday('2026-05-02')])).toEqual([]);
    expect(dates([{ ...holiday('2026-05-06'), nonWorking: false }])).toEqual([]);
  });
  test('suggests fewer days with several weekday holidays and none for an already free week', () => {
    expect(dates([holiday('2026-05-04'), holiday('2026-05-06')])).toEqual(['2026-05-05', '2026-05-07', '2026-05-08']);
    expect(dates(['04', '05', '06', '07', '08'].map(day => holiday(`2026-05-${day}`)))).toEqual([]);
  });
  test('includes substitute weekdays and spans months without duplicate suggestions', () => {
    expect(dates([holiday('2026-05-23'), holiday('2026-05-25')])).toEqual(['2026-05-26', '2026-05-27', '2026-05-28', '2026-05-29']);
    const result = dates([holiday('2026-04-30'), holiday('2026-05-01')]);
    expect(result).toEqual(['2026-04-27', '2026-04-28', '2026-04-29']);
    expect(new Set(result).size).toBe(result.length);
  });
  test('each variant spans the days off around its leave dates: long first, then the short ones', () => {
    const ideas = date => getHolidaysForDate(date).filter(h => h.type === 'vacation').map(h => [h.vacationVariant, ...h.vacationRange]);
    expect(ideas('2026-12-22')).toEqual([[0, '2026-12-19', '2027-01-03'], [1, '2026-12-19', '2026-12-28']]);
    expect(ideas('2026-12-30')).toEqual([[0, '2026-12-19', '2027-01-03'], [2, '2026-12-24', '2027-01-03']]);
    expect(ideas('2026-03-02')).toEqual([[0, '2026-02-28', '2026-03-08']]);
  });
  test('offers a week together with a single working day caught between days off beside it', () => {
    const ideas = date => getHolidaysForDate(date).filter(h => h.type === 'vacation').map(h => [h.vacationVariant, h.vacationDates.length, ...h.vacationRange]);
    // 5 May 2027 is the only working day between 4 May (day off) and 6 May (St George's Day).
    expect(ideas('2027-05-05')).toEqual([[0, 6, '2027-04-24', '2027-05-09'], [2, 2, '2027-04-30', '2027-05-09'], [3, 5, '2027-04-24', '2027-05-06']]);
    expect(ideas('2027-04-26')).toEqual([[0, 6, '2027-04-24', '2027-05-09'], [1, 4, '2027-04-24', '2027-05-04'], [3, 5, '2027-04-24', '2027-05-06']]);
    expect(ideas('2027-05-07')).toEqual([[0, 6, '2027-04-24', '2027-05-09'], [2, 2, '2027-04-30', '2027-05-09']]);
  });
});
