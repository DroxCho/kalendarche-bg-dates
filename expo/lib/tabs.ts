import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import type { TabAction } from "@/components/tab-action-shared";
import type { TabGlyphName } from "@/components/tab-glyph";

/** The app's tabs, defined once: the phone layout and the Quick view layout both map over this list. */
export type AppTab = { name: string; title: string } & (
  | { sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol; web: string }
  // The website's own icon: `glyph` draws it in the app's bar, `image` is the same drawing for the system bar on phones.
  | { glyph: TabGlyphName; image: number }
);

export const tabs: AppTab[] = [
  { name: "index", title: "Днес", glyph: "sun", image: require("../assets/tabs/sun.png") },
  { name: "week", title: "Седмица", glyph: "calendarRange", image: require("../assets/tabs/calendar-range.png") },
  { name: "month", title: "Месец", sf: { default: "calendar", selected: "calendar" }, md: "calendar_month", web: "calendar_month" },
  { name: "mine", title: "Моите", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
  { name: "search", title: "Търси", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search", web: "search" },
];

export const tabAction: TabAction = { title: "Нов запис", sf: "plus", md: "add", web: "add", href: "/add" };
