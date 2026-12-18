import { describe, expect, test } from 'bun:test';
import { getVacationSuggestions } from './vacationSuggestions';
import { getHolidaysForDate } from './bulgarianHolidays';

const holiday = date => ({ date, name: 'Празник', type: 'national', nonWorking: true });
const dates = holidays => getVacationSuggestions(holidays, 2026, 2026).map(h => h.date);

describe('leave suggestions around official holidays', () => {
  test('bridges a single working day between a Thursday holiday and the weekend', () => {
    expect(dates([holiday('2026-01-01')])).toEqual(['2026-01-02']);
  });
  test('bridges up to two working days but not three', () => {
    expect(dates([holiday('2026-03-03')])).toEqual(['2026-03-02']);
    expect(dates([holiday('2026-05-06')])).toEqual(['2026-05-04', '2026-05-05', '2026-05-07', '2026-05-08']);
  });
  test('does not suggest regular weeks, weekends or official days off', () => {
    expect(dates([])).toEqual([]);
    expect(dates([holiday('2026-05-01')])).toEqual([]);
    expect(dates([holiday('2026-01-01')])).not.toContain('2026-01-01');
    expect(dates([holiday('2026-01-01')])).not.toContain('2026-01-03');
  });
  test('accounts for substitute holidays and marks suggestions as working days', () => {
    expect(dates([holiday('2026-01-01'), holiday('2026-01-02')])).toEqual([]);
    const suggestion = getHolidaysForDate('2026-03-02').find(h => h.type === 'vacation');
    expect(suggestion?.nonWorking).toBeUndefined();
    expect(suggestion?.description).toContain('4 последователни дни');
    expect(suggestion?.descriptionEn).toContain('not an official non-working day');
  });
});