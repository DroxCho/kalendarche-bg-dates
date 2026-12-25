import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import type { TabAction } from "@/components/tab-action-shared";

/** The app's tabs, defined once: the phone layout and the Quick view layout both map over this list. */
export const tabs: { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol; web: string }[] = [
  { name: "index", title: "Днес", sf: { default: "sun.max", selected: "sun.max.fill" }, md: "today", web: "today" },
  { name: "week", title: "Седмица", sf: { default: "calendar.day.timeline.left", selected: "calendar.day.timeline.left" }, md: "calendar_view_week", web: "calendar_view_week" },
  { name: "month", title: "Месец", sf: { default: "calendar", selected: "calendar" }, md: "calendar_month", web: "calendar_month" },
  { name: "mine", title: "Моите", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
  { name: "search", title: "Търси", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search", web: "search" },
];

export const tabAction: TabAction = { title: "Нов запис", sf: "plus", md: "add", web: "add", href: "/add" };
