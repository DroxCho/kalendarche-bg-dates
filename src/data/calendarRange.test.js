import { describe, expect, test } from 'bun:test';
import { getMonthRange, getAllHolidays, getHolidaysForDate } from './bulgarianHolidays';

describe('calendar through January 2028 inclusive', () => {
  test('contains 26 consecutive months from December 2025 to January 2028', () => {
    const months = getMonthRange();
    expect(months).toHaveLength(26);
    expect(months[0]).toEqual({ year: 2025, month: 11 });
    expect(months.at(-1)).toEqual({ year: 2028, month: 0 });
    expect(months.map(m => m.year * 12 + m.month)).toEqual(
      Array.from({ length: 26 }, (_, index) => 2025 * 12 + 11 + index),
    );
  });

  test('has holidays and name days for every added month', () => {
    const holidays = getAllHolidays();
    for (const { year, month } of getMonthRange().filter(m => m.year >= 2027)) {
      const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
      const monthHolidays = holidays.filter(h => h.date.startsWith(prefix));
      expect(monthHolidays.some(h => h.type === 'orthodox')).toBe(true);
      expect(monthHolidays.some(h => h.type === 'nameday')).toBe(true);
    }
  });

  test('includes New Year and sourced name day details in January 2028', () => {
    expect(getHolidaysForDate('2028-01-01').some(h => h.name === 'Нова година' && h.nonWorking)).toBe(true);
    const nameday = getHolidaysForDate('2028-01-06').find(h => h.type === 'nameday');
    expect(nameday?.namedayNames).toContain('Йордан');
    expect(nameday?.sourceUrl).toStartWith('https://imenidni.eu/');
  });
});