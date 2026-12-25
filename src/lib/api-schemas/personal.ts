import { z } from "zod/v4";

// The phone app's view of a person's own calendar entries; shared by the routes under src/routes/api/public.
const DateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Month = z.number().int().min(1).max(12);
const Day = z.number().int().min(1).max(31);
const Year = z.number().int().min(1900).max(2100);

export const LeaveType = z.enum(["paid", "sick", "unpaid"]);

export const NoteInput = z.object({ date: DateKey, text: z.string().trim().min(1).max(2000) });
export const Note = z.object({ id: z.uuid(), date: z.string(), text: z.string() });

export const YearlyInput = z.object({ name: z.string().trim().min(1).max(200), month: Month, day: Day, year: Year.optional() });
export const Yearly = z.object({ id: z.uuid(), name: z.string(), month: z.number(), day: z.number(), year: z.number().optional() });

export const LeaveInput = z
  .object({ startDate: DateKey, endDate: DateKey, leaveType: LeaveType.optional() })
  .refine((l) => l.endDate >= l.startDate, { message: "endDate is before startDate" });
export const Leave = z.object({ id: z.uuid(), startDate: z.string(), endDate: z.string(), leaveType: LeaveType });

export const Personal = z.object({
  notes: z.array(Note),
  birthdays: z.array(Yearly),
  anniversaries: z.array(Yearly),
  leave: z.array(Leave),
});

export const PersonalImport = z.object({
  notes: z.array(NoteInput).max(500),
  birthdays: z.array(YearlyInput).max(500),
  anniversaries: z.array(YearlyInput).max(500),
  leave: z.array(LeaveInput).max(500),
});
