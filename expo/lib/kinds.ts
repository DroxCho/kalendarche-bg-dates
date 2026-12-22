import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import type { HolidayType } from "@/data/bulgarianHolidays";

import { useAppColorScheme } from "./theme";

type Kind = { label: string; sf: SFSymbol; android: AndroidSymbol; light: string; dark: string };

// The website's holiday hues, darkened where needed so text and icons read on the paper ground.
export const kinds: Record<HolidayType, Kind> = {
  national: { label: "Национален", sf: "flag.fill", android: "flag", light: "#b81a3b", dark: "#f0718a" },
  nonworking: { label: "Неработен", sf: "flag.fill", android: "flag", light: "#c02626", dark: "#f47c7c" },
  orthodox: { label: "Православен", sf: "cross.fill", android: "church", light: "#8f6508", dark: "#e3b341" },
  nameday: { label: "Имен ден", sf: "star.fill", android: "star", light: "#8a39c2", dark: "#c592ee" },
  folk: { label: "Народен", sf: "camera.macro", android: "local_florist", light: "#b4530f", dark: "#f29a5c" },
  fasting: { label: "Постен", sf: "leaf.fill", android: "eco", light: "#2563eb", dark: "#7aa7f5" },
  vacation: { label: "Предложение за отпуска", sf: "beach.umbrella.fill", android: "beach_access", light: "#11796d", dark: "#4fcfc0" },
};

export const FILTER_ORDER: HolidayType[] = ["national", "orthodox", "nameday", "folk", "fasting", "vacation"];

/** Saved leave, the light green of the website. */
export const leaveColor = { light: "#2e8b47", dark: "#6fd08a" };
export const personalColors = {
  note: { light: "#475569", dark: "#94a3b8" },
  birthday: { light: "#c2337a", dark: "#f48cbc" },
  // Turquoise as on the website, so anniversaries never read as name days.
  anniversary: { light: "#0e7490", dark: "#22d3ee" },
};

export function useKindColor() {
  const scheme = useAppColorScheme();
  return (type: HolidayType) => kinds[type][scheme];
}
