import { describe, expect, it } from 'vitest';
import { DEFAULT_LEAVE_TYPE, LEAVE_TYPES, normalizeLeaveType } from './useCustomEvents';

describe('leave type', () => {
  it('offers paid annual, sick and unpaid leave', () => {
    expect(LEAVE_TYPES).toEqual(['paid', 'sick', 'unpaid']);
  });
  it('defaults to paid annual leave', () => {
    expect(DEFAULT_LEAVE_TYPE).toBe('paid');
    expect(normalizeLeaveType(undefined)).toBe('paid');
    expect(normalizeLeaveType('something else')).toBe('paid');
  });
  it('keeps a chosen type', () => {
    expect(normalizeLeaveType('sick')).toBe('sick');
    expect(normalizeLeaveType('unpaid')).toBe('unpaid');
  });
});
