import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import type { HolidayType } from "@/data/bulgarianHolidays";

import { palette, useAppColorScheme } from "./theme";

type Kind = { label: string; sf: SFSymbol | "palm"; android: AndroidSymbol; light: string; dark: string };

// The website's own holiday colors (its --holiday-* values), used for icons, tints and holiday text alike.
export const kinds: Record<HolidayType, Kind> = {
  national: { label: "Национален", sf: "flag.fill", android: "flag", light: "#c91d3f", dark: "#dd3c5c" },
  nonworking: { label: "Неработен", sf: "flag.fill", android: "flag", light: "#d92626", dark: "#d74242" },
  orthodox: { label: "Православен", sf: "cross.fill", android: "church", light: "#e6ac19", dark: "#e2b236" },
  nameday: { label: "Имен ден", sf: "star.fill", android: "star", light: "#a347d1", dark: "#ac61d1" },
  folk: { label: "Народен", sf: "camera.macro", android: "local_florist", light: "#ee7c2b", dark: "#eb8b47" },
  fasting: { label: "Постен", sf: "leaf.fill", android: "eco", light: "#2463eb", dark: "#4c8bf0" },
  vacation: { label: "Предложение за отпуска", sf: "palm", android: "beach_access", light: "#13867c", dark: "#1f938a" },
};

/** Text on a bar filled with a kind's color: white in light and dark, as on the website. */
export const onKind = palette.light.primaryForeground;

export const FILTER_ORDER: HolidayType[] = ["national", "orthodox", "nameday", "folk", "fasting", "vacation"];

// The website's own section colors and icons: palm for leave, cake for birthdays.
/** Saved leave, the light green of the website. */
export const leaveColor = { light: "#16a34a", dark: "#4ade80" };
// The dark green of the yearly leave planner, as on the website.
export const leavePlanColor = { light: "#135335", dark: "#1e6745" };
/** Text of the leave planner, the website's dark green; lighter on dark surfaces so it stays readable. */
export const leavePlanText = { light: "#135335", dark: "#34d399" };
/** The planner's summer section, the website's orange. */
export const summerColor = { light: "#c2410c", dark: "#fdba74" };
/** Kinds of leave with the website's names and colors: paid green, sick purple, unpaid red. */
export const leaveTypes = {
  paid: { label: "Платен годишен", ...leaveColor },
  sick: { label: "Болничен", light: "#9333ea", dark: "#c084fc" },
  unpaid: { label: "Неплатен", light: "#dc2626", dark: "#f87171" },
};
/** The website's lower stripe on a leave suggestion: dark green for the long (or only) break, then one color per shorter variant. */
const VARIANT_STRIPES = ["#facc15", "#67e8f9", "#f472b6", "#bef264", "#a5b4fc"];
export const suggestionStripe = (variant: number | undefined, scheme: "light" | "dark") =>
  variant ? (VARIANT_STRIPES[(variant - 1) % VARIANT_STRIPES.length] ?? leavePlanColor[scheme]) : leavePlanColor[scheme];
/** A 4px lower stripe on a section, as under the website's suggestion and leave sections. */
export const lowerStripe = (color: string) => ({ borderBottomWidth: 4, borderBottomColor: color });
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
