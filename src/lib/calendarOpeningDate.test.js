import { describe, expect, test } from 'bun:test';
import { getCalendarOpeningDate } from './calendarOpeningDate';

describe('initial calendar date dialog', () => {
  test('ordinary visits open today at local midnight', () => {
    const now = new Date(2026, 11, 18, 7, 46);
    expect(getCalendarOpeningDate(null, now)).toEqual(new Date(2026, 11, 18));
  });

  test('a shared date opens instead of today', () => {
    expect(getCalendarOpeningDate('2028-01-06', new Date(2026, 11, 18)))
      .toEqual(new Date(2028, 0, 6));
  });
});