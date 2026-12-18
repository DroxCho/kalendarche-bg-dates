// Shared dates take priority; ordinary visits open today's local calendar date.
export function getCalendarOpeningDate(sharedDate: string | null, now = new Date()): Date {
  if (sharedDate) {
    const [year, month, day] = sharedDate.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}