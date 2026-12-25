import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import {
  createAnniversary,
  createBirthday,
  createLeave,
  createNote,
  deleteAnniversary,
  deleteBirthday,
  deleteLeave,
  deleteNote,
  importPersonal,
  listPersonal,
  type ListPersonalOutput,
} from "./api.gen";
import { datesBetween, normalizeLeaveType, type LeaveRange } from "./leave";

export type Note = { id: string; date: string; text: string };
export type YearlyEntry = { id: string; name: string; month: number; day: number; year?: number };
export type Leave = LeaveRange & { id: string };

type Data = { notes: Note[]; birthdays: YearlyEntry[]; anniversaries: YearlyEntry[]; leave: Leave[] };
export type Personal = Data & {
  ready: boolean;
  /** Signed in: the entries are the account's, the same ones the website shows. */
  account: boolean;
};

export type PersonalKind = "note" | "birthday" | "anniversary" | "leave";
type Entry = Note | YearlyEntry | Leave;

const KEY = "bulgarian-calendar-personal-v1";
const lists = { note: "notes", birthday: "birthdays", anniversary: "anniversaries", leave: "leave" } as const;
const empty = (): Data => ({ notes: [], birthdays: [], anniversaries: [], leave: [] });
const count = (d: Data) => d.notes.length + d.birthdays.length + d.anniversaries.length + d.leave.length;

let state: Personal = { ready: false, account: false, ...empty() };
// What this phone keeps for a person who is not signed in; emptied once it has moved into an account.
let guest: Data = empty();
const listeners = new Set<() => void>();
const failures = new Set<(message: string) => void>();

/** Tells the app when the account could not be read or a change did not reach it. */
export function onSyncFailure(listener: (message: string) => void) {
  failures.add(listener);
  return () => {
    failures.delete(listener);
  };
}
const fail = (message: string) => failures.forEach((l) => l(message));

function set(next: Personal) {
  state = next;
  listeners.forEach((l) => l());
  if (next.account) return;
  const { ready: _ready, account: _account, ...data } = next;
  guest = data;
  // Kept on this phone until the person signs in; a failed write leaves the entry on screen for this session.
  AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
}

const guestLoaded = AsyncStorage.getItem(KEY)
  .then((raw) => {
    const saved = raw ? (JSON.parse(raw) as Partial<Data>) : {};
    guest = { notes: saved.notes ?? [], birthdays: saved.birthdays ?? [], anniversaries: saved.anniversaries ?? [], leave: saved.leave ?? [] };
  })
  .catch(() => {})
  .then(() => {
    if (!state.account) state = { ...state, ready: true, ...guest };
    listeners.forEach((l) => l());
  });

const fromAccount = (d: ListPersonalOutput): Data => ({
  notes: d.notes,
  birthdays: d.birthdays,
  anniversaries: d.anniversaries,
  leave: d.leave.map((l) => ({ ...l, leaveType: normalizeLeaveType(l.leaveType) })),
});

// A new entry shows at once under a phone-made id; the account's id for it arrives a moment later.
const accountId = new Map<string, Promise<string>>();
const knownAccountId = new Map<string, string>();
const is = (id: string) => (e: { id: string }) => e.id === id || e.id === knownAccountId.get(id);
let writes = 0;
let session = 0;

/** A person signed in: their phone-only entries move into the account, then the account's entries show. */
export async function connectAccount() {
  const mine = ++session;
  await guestLoaded;
  if (mine !== session) return;
  state = { ...state, account: true, ready: false };
  listeners.forEach((l) => l());
  try {
    const moving = count(guest) > 0;
    const data = moving
      ? await importPersonal({
          notes: guest.notes.map(({ date, text }) => ({ date, text })),
          birthdays: guest.birthdays.map(({ id: _id, ...e }) => e),
          anniversaries: guest.anniversaries.map(({ id: _id, ...e }) => e),
          leave: guest.leave.map(({ startDate, endDate, leaveType }) => ({ startDate, endDate, leaveType: normalizeLeaveType(leaveType) })),
        })
      : await listPersonal();
    if (moving) {
      // Only now, with the entries safely in the account, does the phone let go of its own copy.
      guest = empty();
      await AsyncStorage.removeItem(KEY).catch(() => {});
    }
    if (mine === session) set({ ready: true, account: true, ...fromAccount(data) });
  } catch {
    if (mine !== session) return;
    set({ ready: true, account: true, ...empty() });
    fail("Записите от профила не се заредиха. Провери връзката с интернет.");
  }
}

/** Signed out: back to what this phone keeps on its own. */
export function disconnectAccount() {
  session++;
  void guestLoaded.then(() => {
    if (state.account) set({ ready: true, account: false, ...guest });
  });
}

/** Reads the account again, so changes made on the website show up. */
export async function refreshPersonal() {
  if (!state.account || writes > 0) return;
  const mine = session;
  try {
    const data = await listPersonal();
    if (mine === session && writes === 0) set({ ready: true, account: true, ...fromAccount(data) });
  } catch {
    // The entries already on screen stay; the next refresh tries again.
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const read = () => state;

export function usePersonal(): Personal {
  return useSyncExternalStore(subscribe, read, read);
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

function send(kind: PersonalKind, entry: Entry): Promise<{ id: string }> {
  if (kind === "note") return createNote({ date: (entry as Note).date, text: (entry as Note).text });
  if (kind === "leave") {
    const l = entry as Leave;
    return createLeave({ startDate: l.startDate, endDate: l.endDate, leaveType: normalizeLeaveType(l.leaveType) });
  }
  const { id: _id, ...yearly } = entry as YearlyEntry;
  return kind === "birthday" ? createBirthday(yearly) : createAnniversary(yearly);
}

const erase = { note: deleteNote, birthday: deleteBirthday, anniversary: deleteAnniversary, leave: deleteLeave };

const without = (kind: PersonalKind, id: string) => ({ ...state, [lists[kind]]: (state[lists[kind]] as Entry[]).filter((e) => !is(id)(e)) });
const withEntry = (kind: PersonalKind, entry: Entry) => ({ ...state, [lists[kind]]: [...(state[lists[kind]] as Entry[]), entry] });

/** Shows the entry at once and, when signed in, saves it to the account. Returns its id on this phone. */
function insert(kind: PersonalKind, fields: Omit<Note, "id"> | Omit<YearlyEntry, "id"> | LeaveRange): string {
  const entry = { ...fields, id: newId() } as Entry;
  set(withEntry(kind, entry));
  if (!state.account) return entry.id;
  writes++;
  const saved = send(kind, entry).then((r) => {
    knownAccountId.set(entry.id, r.id);
    return r.id;
  });
  accountId.set(entry.id, saved);
  saved
    .catch(() => {
      set(without(kind, entry.id));
      fail("Записът не се запази в профила. Опитай пак.");
    })
    .finally(() => writes--);
  return entry.id;
}

export function addNote(date: string, text: string) {
  insert("note", { date, text: text.trim() });
}

export function addYearly(kind: "birthday" | "anniversary", entry: Omit<YearlyEntry, "id">) {
  insert(kind, { ...entry, name: entry.name.trim() });
}

/** Adds the ranges and returns a function that takes them back out. */
export function addLeave(ranges: readonly LeaveRange[]): () => void {
  const ids = ranges.map((r) => insert("leave", r));
  return () => ids.forEach((id) => removeEntry("leave", id));
}

/** Removes an entry and returns a function that puts it back. */
export function removeEntry(kind: PersonalKind, id: string): () => void {
  const removed = (state[lists[kind]] as Entry[]).find(is(id));
  if (!removed) return () => {};
  set(without(kind, id));
  if (state.account) {
    writes++;
    (accountId.get(id) ?? Promise.resolve(removed.id))
      .then((saved) => erase[kind]({ id: saved }))
      .catch(() => {
        set(withEntry(kind, removed));
        fail("Записът не се изтри от профила. Опитай пак.");
      })
      .finally(() => writes--);
  }
  const { id: _id, ...fields } = removed;
  return () => {
    insert(kind, fields);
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
