// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface CreateAnniversaryInput {
  name: string;
  month: number;
  day: number;
  year?: number;
}
export interface CreateAnniversaryOutput {
  id: string;
  name: string;
  month: number;
  day: number;
  year?: number;
}
export function createAnniversary(input: CreateAnniversaryInput): Promise<CreateAnniversaryOutput> {
  return api.post<CreateAnniversaryOutput>(`/api/public/anniversaries`, input);
}

export interface CreateBirthdayInput {
  name: string;
  month: number;
  day: number;
  year?: number;
}
export interface CreateBirthdayOutput {
  id: string;
  name: string;
  month: number;
  day: number;
  year?: number;
}
export function createBirthday(input: CreateBirthdayInput): Promise<CreateBirthdayOutput> {
  return api.post<CreateBirthdayOutput>(`/api/public/birthdays`, input);
}

export interface CreateLeaveInput {
  startDate: string;
  endDate: string;
  leaveType?: "paid" | "sick" | "unpaid";
}
export interface CreateLeaveOutput {
  id: string;
  startDate: string;
  endDate: string;
  leaveType: "paid" | "sick" | "unpaid" | "__unknown__";
}
export function createLeave(input: CreateLeaveInput): Promise<CreateLeaveOutput> {
  return api.post<CreateLeaveOutput>(`/api/public/leave`, input).then((data) => _knownEnums(data, {"props":{"leaveType":{"enum":["paid","sick","unpaid"]}}}) as CreateLeaveOutput);
}

export interface CreateNoteInput {
  date: string;
  text: string;
}
export interface CreateNoteOutput {
  id: string;
  date: string;
  text: string;
}
export function createNote(input: CreateNoteInput): Promise<CreateNoteOutput> {
  return api.post<CreateNoteOutput>(`/api/public/notes`, input);
}

export interface DeleteAccountOutput {
  deleted: true | "__unknown__";
}
/** Deletes the signed-in person's account and everything saved in it. */
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteAccountOutput);
}

export interface DeleteAnniversaryInput {
  id: string;
}
export interface DeleteAnniversaryOutput {
  id: string;
}
export function deleteAnniversary(input: DeleteAnniversaryInput): Promise<DeleteAnniversaryOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteAnniversaryOutput>(`/api/public/anniversaries/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteBirthdayInput {
  id: string;
}
export interface DeleteBirthdayOutput {
  id: string;
}
export function deleteBirthday(input: DeleteBirthdayInput): Promise<DeleteBirthdayOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteBirthdayOutput>(`/api/public/birthdays/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteLeaveInput {
  id: string;
}
export interface DeleteLeaveOutput {
  id: string;
}
export function deleteLeave(input: DeleteLeaveInput): Promise<DeleteLeaveOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteLeaveOutput>(`/api/public/leave/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteNoteInput {
  id: string;
}
export interface DeleteNoteOutput {
  id: string;
}
export function deleteNote(input: DeleteNoteInput): Promise<DeleteNoteOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteNoteOutput>(`/api/public/notes/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ImportPersonalInput {
  /**
   * @maxItems 500
   */
  notes: {
    date: string;
    text: string;
  }[];
  /**
   * @maxItems 500
   */
  birthdays: {
    name: string;
    month: number;
    day: number;
    year?: number;
  }[];
  /**
   * @maxItems 500
   */
  anniversaries: {
    name: string;
    month: number;
    day: number;
    year?: number;
  }[];
  /**
   * @maxItems 500
   */
  leave: {
    startDate: string;
    endDate: string;
    leaveType?: "paid" | "sick" | "unpaid";
  }[];
}
export interface ImportPersonalOutput {
  notes: {
    id: string;
    date: string;
    text: string;
  }[];
  birthdays: {
    id: string;
    name: string;
    month: number;
    day: number;
    year?: number;
  }[];
  anniversaries: {
    id: string;
    name: string;
    month: number;
    day: number;
    year?: number;
  }[];
  leave: {
    id: string;
    startDate: string;
    endDate: string;
    leaveType: "paid" | "sick" | "unpaid" | "__unknown__";
  }[];
}
/** Moves the entries a phone kept before sign-in into the account, without duplicates. */
export function importPersonal(input: ImportPersonalInput): Promise<ImportPersonalOutput> {
  return api.post<ImportPersonalOutput>(`/api/public/personal`, input).then((data) => _knownEnums(data, {"props":{"leave":{"items":{"props":{"leaveType":{"enum":["paid","sick","unpaid"]}}}}}}) as ImportPersonalOutput);
}

export interface ListPersonalOutput {
  notes: {
    id: string;
    date: string;
    text: string;
  }[];
  birthdays: {
    id: string;
    name: string;
    month: number;
    day: number;
    year?: number;
  }[];
  anniversaries: {
    id: string;
    name: string;
    month: number;
    day: number;
    year?: number;
  }[];
  leave: {
    id: string;
    startDate: string;
    endDate: string;
    leaveType: "paid" | "sick" | "unpaid" | "__unknown__";
  }[];
}
export function listPersonal(): Promise<ListPersonalOutput> {
  return api.get<ListPersonalOutput>(`/api/public/personal`).then((data) => _knownEnums(data, {"props":{"leave":{"items":{"props":{"leaveType":{"enum":["paid","sick","unpaid"]}}}}}}) as ListPersonalOutput);
}
