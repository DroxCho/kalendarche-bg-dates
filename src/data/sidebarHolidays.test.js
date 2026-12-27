import { describe, expect, test } from 'bun:test';
import { getAllHolidays, getHolidaysForDate } from './bulgarianHolidays';
import { getSidebarHolidays } from './sidebarHolidays';

const all = getAllHolidays();
const fasts = month => getSidebarHolidays(all, 2026, month).filter(h => h.type === 'fasting');

describe('fasting entries in the right-hand holiday list', () => {
  test('shows only the start and end of the Dormition Fast', () => {
    expect(fasts(7).filter(h => h.name.includes('Богородичен')).map(h => h.date))
      .toEqual(['2026-08-01', '2026-08-14']);
  });

  test('shows Nativity Fast boundaries in their respective months', () => {
    expect(fasts(10).map(h => h.date)).toEqual(['2026-11-15']);
    expect(fasts(11).map(h => h.date)).toEqual(['2026-12-24']);
  });

  test('shows Great Lent boundaries once, without daily entries', () => {
    expect(fasts(1).map(h => h.date)).toEqual(['2026-02-23']);
    expect(fasts(2)).toEqual([]);
    expect(fasts(3).map(h => h.date)).toEqual(['2026-04-11']);
  });

  test('shows only the start and end of the Apostles Fast', () => {
    expect(fasts(5).map(h => h.date)).toEqual(['2026-06-01', '2026-06-28']);
  });

  test('keeps single-day fasts', () => {
    expect(fasts(0).map(h => h.date)).toEqual(['2026-01-05']);
    expect(fasts(7).some(h => h.date === '2026-08-29')).toBe(true);
    expect(fasts(8).map(h => h.date)).toEqual(['2026-09-14']);
  });

  test('keeps other holidays and the daily calendar fasting entries unchanged', () => {
    const sidebar = getSidebarHolidays(all, 2026, 11);
    const kept = h => h.type !== 'fasting' && h.type !== 'vacation';
    expect(sidebar.filter(kept)).toEqual(
      all.filter(h => h.date.startsWith('2026-12') && kept(h))
        .sort((a, b) => a.date.localeCompare(b.date)),
    );
    expect(getHolidaysForDate('2026-12-18').some(h => h.name === 'Коледен пост')).toBe(true);
  });

  test('lists a suggested leave date once when a long break and a shorter one both offer it', () => {
    expect(all.filter(h => h.type === 'vacation' && h.date === '2027-04-26').length).toBe(2);
    const dates = month => getSidebarHolidays(all, 2027, month).filter(h => h.type === 'vacation').map(h => h.date);
    expect(dates(3)).toEqual(['2027-04-26', '2027-04-27', '2027-04-28', '2027-04-29']);
    expect(dates(4)).toEqual(['2027-05-05', '2027-05-07', '2027-05-25', '2027-05-26', '2027-05-27', '2027-05-28']);
  });
});