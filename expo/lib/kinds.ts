import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import type { HolidayType } from "@/data/bulgarianHolidays";

import { useAppColorScheme } from "./theme";

type Kind = { label: string; sf: SFSymbol | "palm"; android: AndroidSymbol; light: string; dark: string };

// The website's holiday hues, darkened where needed so text and icons read on the paper ground.
export const kinds: Record<HolidayType, Kind> = {
  national: { label: "Национален", sf: "flag.fill", android: "flag", light: "#b81a3b", dark: "#f0718a" },
  nonworking: { label: "Неработен", sf: "flag.fill", android: "flag", light: "#c02626", dark: "#f47c7c" },
  orthodox: { label: "Православен", sf: "cross.fill", android: "church", light: "#8f6508", dark: "#e3b341" },
  nameday: { label: "Имен ден", sf: "star.fill", android: "star", light: "#8a39c2", dark: "#c592ee" },
  folk: { label: "Народен", sf: "camera.macro", android: "local_florist", light: "#b4530f", dark: "#f29a5c" },
  fasting: { label: "Постен", sf: "leaf.fill", android: "eco", light: "#2563eb", dark: "#7aa7f5" },
  vacation: { label: "Предложение за отпуска", sf: "palm", android: "beach_access", light: "#13867c", dark: "#2fb5aa" },
};

export const FILTER_ORDER: HolidayType[] = ["national", "orthodox", "nameday", "folk", "fasting", "vacation"];

// The website's own section colors and icons: palm for leave, cake for birthdays.
/** Saved leave, the light green of the website. */
export const leaveColor = { light: "#16a34a", dark: "#4ade80" };
export const personalColors = {
  note: { light: "#64748b", dark: "#94a3b8" },
  birthday: { light: "#ec4899", dark: "#f472b6" },
  // Turquoise, so anniversaries never read as name days.
  anniversary: { light: "#0891b2", dark: "#22d3ee" },
};

/** A section's tinted surface, as in the website's date dialog and Day view: its color at 10% with a 30% border. */
export const sectionSurface = (color: string) => ({ backgroundColor: `${color}1a`, borderColor: `${color}4d`, borderWidth: 1 });

export function useKindColor() {
  const scheme = useAppColorScheme();
  return (type: HolidayType) => kinds[type][scheme];
}
