import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod/v4";

import type { Database } from "@/integrations/supabase/types";

import type { LeaveInput, NoteInput, Personal, PersonalImport, YearlyInput } from "./api-schemas/personal";

type Db = SupabaseClient<Database>;
type YearlyRow = { id: string; name: string; month: number; day: number; year: number | null };
type LeaveRow = { id: string; start_date: string; end_date: string; leave_type: string };

const NOTE = "id, date, text";
const YEARLY = "id, name, month, day, year";
const LEAVE = "id, start_date, end_date, leave_type";
const PAGE = 1000;

export const toYearly = (r: YearlyRow) => ({ id: r.id, name: r.name, month: r.month, day: r.day, ...(r.year ? { year: r.year } : {}) });
const leaveType = (value: string): "paid" | "sick" | "unpaid" => (value === "sick" || value === "unpaid" ? value : "paid");
export const toLeave = (r: LeaveRow) => ({ id: r.id, startDate: r.start_date, endDate: r.end_date, leaveType: leaveType(r.leave_type) });

/** Reads every row of one list: the Data API caps a single answer, so it pages until a short page. */
async function all<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return rows;
  }
}

export async function listPersonal(supabase: Db): Promise<z.input<typeof Personal>> {
  const [notes, birthdays, anniversaries, leave] = await Promise.all([
    all((from, to) => supabase.from("calendar_notes").select(NOTE).order("created_at").order("id").range(from, to)),
    all((from, to) => supabase.from("birthdays").select(YEARLY).order("created_at").order("id").range(from, to)),
    all((from, to) => supabase.from("recurring_events").select(YEARLY).order("created_at").order("id").range(from, to)),
    all((from, to) => supabase.from("custom_events").select(LEAVE).order("start_date").order("id").range(from, to)),
  ]);
  return { notes, birthdays: birthdays.map(toYearly), anniversaries: anniversaries.map(toYearly), leave: leave.map(toLeave) };
}

export async function createNote(supabase: Db, userId: string, input: z.output<typeof NoteInput>) {
  const { data, error } = await supabase.from("calendar_notes").insert({ user_id: userId, date: input.date, text: input.text }).select(NOTE).single();
  if (error) throw error;
  return data;
}

export async function createBirthday(supabase: Db, userId: string, input: z.output<typeof YearlyInput>) {
  const { data, error } = await supabase
    .from("birthdays")
    .insert({ user_id: userId, name: input.name, month: input.month, day: input.day, year: input.year ?? null })
    .select(YEARLY)
    .single();
  if (error) throw error;
  return toYearly(data);
}

// The website's defaults for a yearly event; the phone edits neither the kind, the icon nor the color.
export async function createAnniversary(supabase: Db, userId: string, input: z.output<typeof YearlyInput>) {
  const { data, error } = await supabase
    .from("recurring_events")
    .insert({ user_id: userId, name: input.name, month: input.month, day: input.day, year: input.year ?? null, event_type: "anniversary" })
    .select(YEARLY)
    .single();
  if (error) throw error;
  return toYearly(data);
}

// Saved as the website saves leave: an all-day entry titled as its Leave form titles it, in the leave green.
export async function createLeave(supabase: Db, userId: string, input: z.output<typeof LeaveInput>) {
  const { data, error } = await supabase
    .from("custom_events")
    .insert({ user_id: userId, title: "Отпуск", start_date: input.startDate, end_date: input.endDate, all_day: true, color: "green", leave_type: input.leaveType ?? "paid" })
    .select(LEAVE)
    .single();
  if (error) throw error;
  return toLeave(data);
}

/** Adds the entries a phone kept before sign-in, skipping any the account already has, and returns the whole account. */
export async function importPersonal(supabase: Db, userId: string, input: z.output<typeof PersonalImport>) {
  const have = await listPersonal(supabase);
  const yearlyKey = (e: { name: string; month: number; day: number }) => `${e.name.toLowerCase()}|${e.month}|${e.day}`;
  const notes = new Set(have.notes.map((n) => `${n.date}|${n.text}`));
  const birthdays = new Set(have.birthdays.map(yearlyKey));
  const anniversaries = new Set(have.anniversaries.map(yearlyKey));
  const leave = new Set(have.leave.map((l) => `${l.startDate}|${l.endDate}`));
  for (const n of input.notes) if (!notes.has(`${n.date}|${n.text}`)) await createNote(supabase, userId, n);
  for (const b of input.birthdays) if (!birthdays.has(yearlyKey(b))) await createBirthday(supabase, userId, b);
  for (const a of input.anniversaries) if (!anniversaries.has(yearlyKey(a))) await createAnniversary(supabase, userId, a);
  for (const l of input.leave) if (!leave.has(`${l.startDate}|${l.endDate}`)) await createLeave(supabase, userId, l);
  return listPersonal(supabase);
}
