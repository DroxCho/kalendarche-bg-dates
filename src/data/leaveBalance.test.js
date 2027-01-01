import { describe, expect, test } from 'bun:test';
import { leaveBalanceFor } from './leaveBalance';

const leave = (startDate, endDate, extra = {}) => ({ id: startDate, title: 'Отпуск', startDate, endDate, allDay: true, color: 'green', leaveType: 'paid', ...extra });
const dayOff = date => date === '2027-05-06';

describe('paid leave balance', () => {
  test('used days are the working days of saved paid leave and the rest remain', () => {
    // Mon 26 – Thu 29 April 2027, then Wed 5 – Sun 9 May with Gergyovden (6 May) off.
    const result = leaveBalanceFor([leave('2027-04-26', '2027-04-29'), leave('2027-05-05', '2027-05-09')], 2027, 20, dayOff);
    expect(result).toEqual({ total: 20, used: 6, left: 14 });
  });
  test('a date saved twice counts once', () => {
    expect(leaveBalanceFor([leave('2027-04-26', '2027-04-27'), leave('2027-04-27', '2027-04-27')], 2027, 20, dayOff).used).toBe(2);
  });
  test('sick, unpaid and timed leave do not use paid days', () => {
    const events = [leave('2027-04-26', '2027-04-26', { leaveType: 'sick' }), leave('2027-04-27', '2027-04-27', { leaveType: 'unpaid' }), leave('2027-04-28', '2027-04-28', { allDay: false })];
    expect(leaveBalanceFor(events, 2027, 20, dayOff)).toEqual({ total: 20, used: 0, left: 20 });
  });
  test('only days of the asked year count and nothing remains below zero', () => {
    // Wed 29 December 2027 – Tue 4 January 2028: three working days in 2027.
    const events = [leave('2027-12-29', '2028-01-04')];
    expect(leaveBalanceFor(events, 2027, 2, dayOff)).toEqual({ total: 2, used: 3, left: 0 });
    expect(leaveBalanceFor(events, 2028, 20, dayOff).used).toBe(2);
  });
});
