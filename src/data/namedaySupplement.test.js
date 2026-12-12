import { describe, expect, test } from 'bun:test';
import { getHolidaysForDate } from './bulgarianHolidays';

describe('imenidni.eu supplementary name days', () => {
  test('includes Spiridon and Spiro on December 12 with description and source', () => {
    const holiday = getHolidaysForDate('2026-12-12').find(h => h.sourceUrl === 'https://imenidni.eu/den/v5ge');
    expect(holiday?.namedayNames).toEqual(['Спиридон', 'Спиро']);
    expect(holiday?.description).toContain('занаятчиите');
    expect(holiday?.type).toBe('nameday');
  });

  test('supplements rather than duplicates the existing Gergyovden name day on May 6', () => {
    const holidays = getHolidaysForDate('2026-05-06').filter(h => h.type === 'nameday');
    expect(holidays).toHaveLength(1);
    expect(holidays[0]?.namedayNames).toContain('Георги');
    expect(holidays[0]?.namedayNames).toContain('Галин');
    expect(holidays[0]?.namedayNames).toContain('Георгина');
  });

  test('resolves Lazarovden to April 24 in 2027 instead of the 2026 source date', () => {
    expect(getHolidaysForDate('2027-04-24').some(h => h.sourceUrl === 'https://imenidni.eu/den/61ga')).toBe(true);
    expect(getHolidaysForDate('2027-04-04').some(h => h.sourceUrl === 'https://imenidni.eu/den/61ga')).toBe(false);
  });

  test('keeps coincident fixed and movable holidays separate on May 21, 2026', () => {
    const holidays = getHolidaysForDate('2026-05-21');
    expect(holidays.find(h => h.sourceUrl?.endsWith('/2s2a'))?.namedayNames).toContain('Елена');
    expect(holidays.find(h => h.sourceUrl?.endsWith('/qt31'))?.namedayNames).toContain('Спас');
  });

  test('resolves Ascension to June 10 in 2027', () => {
    expect(getHolidaysForDate('2027-06-10').some(h => h.sourceUrl?.endsWith('/qt31'))).toBe(true);
    expect(getHolidaysForDate('2027-05-21').some(h => h.sourceUrl?.endsWith('/qt31'))).toBe(false);
  });
});