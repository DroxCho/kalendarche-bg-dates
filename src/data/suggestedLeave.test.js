import { describe, expect, test } from 'bun:test';
import { getHolidaysForDate } from './bulgarianHolidays';
import { getSuggestedLeaveInputs, isSuggestedLeaveFullySaved } from './suggestedLeave';

const suggestion = () => getHolidaysForDate('2026-03-04').find(h => h.type === 'vacation');

describe('save suggested leave', () => {
  test('hides a suggestion only when every suggested working date is saved', () => {
    const saved = getSuggestedLeaveInputs(suggestion(), [], 'Отпуска');
    expect(isSuggestedLeaveFullySaved(suggestion(), saved)).toBe(true);
    expect(isSuggestedLeaveFullySaved(suggestion(), saved.slice(1))).toBe(false);
    expect(isSuggestedLeaveFullySaved(suggestion(), [])).toBe(false);
  });
  test('accepts covering all-day ranges, but not timed leave or other holiday types', () => {
    const range = { startDate: '2026-03-02', endDate: '2026-03-06', allDay: true };
    expect(isSuggestedLeaveFullySaved(suggestion(), [range])).toBe(true);
    expect(isSuggestedLeaveFullySaved(suggestion(), [{ ...range, allDay: false }])).toBe(false);
    expect(isSuggestedLeaveFullySaved({ date: '2026-03-03', type: 'national' }, [range])).toBe(false);
  });
  test('saves every suggested working day, not the holiday or weekends', () => {
    const inputs = getSuggestedLeaveInputs(suggestion(), [], 'Отпуска');
    expect(inputs.map(input => input.startDate)).toEqual(['2026-03-02', '2026-03-04', '2026-03-05', '2026-03-06']);
    expect(inputs.every(input => input.startDate === input.endDate && input.allDay && input.color === 'green')).toBe(true);
  });
  test('does not add dates already covered by saved leave and adds only missing days', () => {
    const existing = [{ startDate: '2026-03-04', endDate: '2026-03-05', allDay: true }];
    expect(getSuggestedLeaveInputs(suggestion(), existing, 'Отпуска').map(input => input.startDate)).toEqual(['2026-03-02', '2026-03-06']);
    const saved = getSuggestedLeaveInputs(suggestion(), [], 'Отпуска');
    expect(getSuggestedLeaveInputs(suggestion(), saved, 'Отпуска')).toEqual([]);
  });
  test('keeps timed events and other holiday categories separate', () => {
    expect(getSuggestedLeaveInputs(suggestion(), [{ startDate: '2026-03-04', endDate: '2026-03-04', allDay: false }], 'Отпуска')).toHaveLength(4);
    expect(getSuggestedLeaveInputs({ date: '2026-03-03', type: 'national' }, [], 'Отпуска')).toEqual([]);
  });
  test('deduplicates dates and preserves supplied title and description', () => {
    const inputs = getSuggestedLeaveInputs({ ...suggestion(), vacationDates: ['2026-03-04', '2026-03-04'] }, [], 'Leave', 'Suggested week');
    expect(inputs).toEqual([{ title: 'Leave', description: 'Suggested week', startDate: '2026-03-04', endDate: '2026-03-04', allDay: true, color: 'green' }]);
  });
});