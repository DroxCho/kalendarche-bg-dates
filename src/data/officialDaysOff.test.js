import { describe, expect, test } from 'bun:test';
import { getHolidaysForDate, hasNonWorkingHoliday } from './bulgarianHolidays';

const isOff = date => {
  const [y, m, d] = date.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  return weekday === 0 || weekday === 6 || hasNonWorkingHoliday(date);
};

describe('official days off in 2027', () => {
  test('official holidays are non-working', () => {
    for (const date of ['2027-01-01', '2027-03-03', '2027-05-06', '2027-05-24', '2027-09-06', '2027-09-22', '2027-12-24']) {
      expect(hasNonWorkingHoliday(date)).toBe(true);
    }
  });

  test('Labour Day on Holy Saturday is compensated on 4 May, 5 May is working', () => {
    for (const date of ['2027-04-30', '2027-05-01', '2027-05-02', '2027-05-03', '2027-05-04']) {
      expect(isOff(date)).toBe(true);
    }
    expect(isOff('2027-05-05')).toBe(false);
  });

  test('Christmas break runs 24–28 December', () => {
    for (const date of ['2027-12-24', '2027-12-25', '2027-12-26', '2027-12-27', '2027-12-28']) {
      expect(isOff(date)).toBe(true);
    }
    expect(isOff('2027-12-29')).toBe(false);
  });

  test('1 November is listed but is not a general day off', () => {
    expect(getHolidaysForDate('2027-11-01').some(h => h.name === 'Ден на народните будители')).toBe(true);
    expect(hasNonWorkingHoliday('2027-11-01')).toBe(false);
  });

  test('Whit Monday is not a day off', () => {
    expect(hasNonWorkingHoliday('2027-06-21')).toBe(false);
  });

  test('24 May uses the full official name', () => {
    expect(getHolidaysForDate('2027-05-24').some(h => h.name === 'Ден на Светите братя Кирил и Методий, на българската азбука, просвета и култура и на славянската книжовност')).toBe(true);
  });
});
