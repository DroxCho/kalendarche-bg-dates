import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { datesBetween, type LeaveRange } from "./leave";

export type Note = { id: string; date: string; text: string };
export type YearlyEntry = { id: string; name: string; month: number; day: number; year?: number };
export type Leave = LeaveRange & { id: string };

export type Personal = {
  ready: boolean;
  notes: Note[];
  birthdays: YearlyEntry[];
  anniversaries: YearlyEntry[];
  leave: Leave[];
};

export type PersonalKind = "note" | "birthday" | "anniversary" | "leave";

const KEY = "bulgarian-calendar-personal-v1";
const lists = { note: "notes", birthday: "birthdays", anniversary: "anniversaries", leave: "leave" } as const;

let state: Personal = { ready: false, notes: [], birthdays: [], anniversaries: [], leave: [] };
const listeners = new Set<() => void>();

function set(next: Personal, persist = true) {
  state = next;
  listeners.forEach((l) => l());
  if (!persist) return;
  const { ready: _ready, ...data } = next;
  // Kept on this phone; a failed write leaves the entry on screen for this session.
  AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
}

AsyncStorage.getItem(KEY)
  .then((raw) => {
    const saved = raw ? (JSON.parse(raw) as Partial<Personal>) : {};
    set(
      {
        ready: true,
        notes: saved.notes ?? [],
        birthdays: saved.birthdays ?? [],
        anniversaries: saved.anniversaries ?? [],
        leave: saved.leave ?? [],
      },
      false,
    );
  })
  .catch(() => set({ ...state, ready: true }, false));

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const read = () => state;

export function usePersonal(): Personal {
  return useSyncExternalStore(subscribe, read, read);
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function addNote(date: string, text: string) {
  set({ ...state, notes: [...state.notes, { id: newId(), date, text: text.trim() }] });
}

export function addYearly(kind: "birthday" | "anniversary", entry: Omit<YearlyEntry, "id">) {
  const list = lists[kind];
  set({ ...state, [list]: [...state[list], { ...entry, name: entry.name.trim(), id: newId() }] });
}

/** Adds the ranges and returns a function that takes them back out. */
export function addLeave(ranges: readonly LeaveRange[]): () => void {
  const added = ranges.map((r) => ({ ...r, id: newId() }));
  set({ ...state, leave: [...state.leave, ...added] });
  const ids = new Set(added.map((a) => a.id));
  return () => set({ ...state, leave: state.leave.filter((l) => !ids.has(l.id)) });
}

/** Removes an entry and returns a function that puts it back. */
export function removeEntry(kind: PersonalKind, id: string): () => void {
  const list = lists[kind];
  const before = state[list] as { id: string }[];
  const removed = before.find((e) => e.id === id);
  set({ ...state, [list]: before.filter((e) => e.id !== id) });
  return () => {
    if (removed) set({ ...state, [list]: [...(state[list] as { id: string }[]), removed] });
  };
}

export type DayEntries = { notes: Note[]; birthdays: YearlyEntry[]; anniversaries: YearlyEntry[]; leave: Leave[] };

export function entriesOn(p: Personal, key: string): DayEntries {
  const month = Number(key.slice(5, 7));
  const day = Number(key.slice(8, 10));
  const yearly = (e: YearlyEntry) => e.month === month && e.day === day;
  return {
    notes: p.notes.filter((n) => n.date === key),
    birthdays: p.birthdays.filter(yearly),
    anniversaries: p.anniversaries.filter(yearly),
    leave: p.leave.filter((l) => l.startDate <= key && key <= l.endDate),
  };
}

export const hasEntries = (e: DayEntries) => e.notes.length + e.birthdays.length + e.anniversaries.length + e.leave.length > 0;

export const leaveDayCount = (l: LeaveRange) => datesBetween(l.startDate, l.endDate).length;

/** "навършва 40" for a birthday with a known year. */
export const yearsOn = (e: YearlyEntry, key: string) => (e.year ? Number(key.slice(0, 4)) - e.year : null);
