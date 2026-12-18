import { describe, expect, test } from 'bun:test';
import { getHolidaysForDate } from './bulgarianHolidays';
import { isIntermediateFastingDay } from './sidebarHolidays';

describe('fasting labels in calendar cells', () => {
  test('hides intermediate dates of all four major fasting periods', () => {
    for (const name of ['Великопостен ден', 'Петров пост', 'Богородичен пост', 'Коледен пост']) {
      expect(isIntermediateFastingDay({ type: 'fasting', name })).toBe(true);
    }
  });
  test('retains start and end labels and single-day fasts', () => {
    for (const date of ['2026-08-01', '2026-08-14', '2026-11-15', '2026-12-24', '2026-01-05', '2026-08-29']) {
      const fasting = getHolidaysForDate(date).filter(h => h.type === 'fasting');
      expect(fasting.length).toBeGreaterThan(0);
      expect(fasting.some(h => !isIntermediateFastingDay(h))).toBe(true);
    }
  });
  test('keeps intermediate fasting data for corner icons and date dialogs', () => {
    const fasting = getHolidaysForDate('2026-08-05').filter(h => h.type === 'fasting');
    expect(fasting.length).toBeGreaterThan(0);
    expect(fasting.every(isIntermediateFastingDay)).toBe(true);
    expect(isIntermediateFastingDay({ type: 'national', name: 'Коледен пост' })).toBe(false);
  });
});