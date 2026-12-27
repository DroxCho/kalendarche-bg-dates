import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";

import { DayRow } from "@/components/calendar/DayRow";
import { Icon, KindIcon, LeaveIcon } from "@/components/calendar/KindIcon";
import { type GridBar, WeekGrid } from "@/components/calendar/WeekGrid";
import { useNow } from "@/components/native";
import { AccountButton, AddButton, FloatingAddButton } from "@/components/calendar/AddButton";
import { BULGARIAN_DAYS, type Holiday, type HolidayType } from "@/data/bulgarianHolidays";
import { getSidebarHolidays } from "@/data/sidebarHolidays";
import { allHolidays, dayKey, FIRST_MONTH, holidaysOn, isRestDay, LAST_MONTH, monthTitle } from "@/lib/calendar";
import { tick } from "@/lib/haptics";
import { FILTER_ORDER, kinds, leaveColor, leaveTypes, onKind, personalColors, useKindColor } from "@/lib/kinds";
import { readable, useIsTablet, useIsWide } from "@/lib/layout";
import { leaveTypeOn } from "@/lib/leave";
import { entriesOn, hasEntries, usePersonal } from "@/lib/personal";
import { useTabInsets } from "@/lib/tabInsets";
import { display, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const FIRST = FIRST_MONTH.year * 12 + FIRST_MONTH.month;
const LAST = LAST_MONTH.year * 12 + LAST_MONTH.month;
const two = (n: number) => String(n).padStart(2, "0");

export default function MonthScreen() {
  const c = useThemeColors();
  const tablet = useIsTablet();
  const wide = useIsWide();
  const scheme = useAppColorScheme();
  const color = useKindColor();
  const pad = useTabInsets();
  const personal = usePersonal();
  const now = useNow("hour");
  const today = dayKey(now);
  const thisMonth = Math.min(LAST, Math.max(FIRST, now.getFullYear() * 12 + now.getMonth()));
  const [at, setAt] = useState(thisMonth);
  const [active, setActive] = useState<HolidayType[]>(FILTER_ORDER);
  const year = Math.floor(at / 12);
  const month = at % 12;
  const shows = (h: Holiday) => active.includes(h.type === "nonworking" ? "national" : h.type);

  const weeks = useMemo(() => {
    const lead = (new Date(year, month, 1).getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const cells: (string | null)[] = [...Array.from({ length: lead }, () => null), ...Array.from({ length: days }, (_, i) => `${year}-${two(month + 1)}-${two(i + 1)}`)];
    while (cells.length % 7) cells.push(null);
    return Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
  }, [year, month]);

  const rows = useMemo(() => {
    const byDay = new Map<string, Holiday[]>();
    for (const h of getSidebarHolidays(allHolidays(), year, month)) {
      if (h.type === "vacation" || !active.includes(h.type === "nonworking" ? "national" : h.type)) continue;
      byDay.set(h.date, [...(byDay.get(h.date) ?? []), h]);
    }
    return [...byDay.entries()].map(([key, holidays]) => ({ key, holidays }));
  }, [year, month, active]);

  const go = (next: number) => {
    if (next < FIRST || next > LAST) return;
    tick();
    setAt(next);
  };
  const toggle = (type: HolidayType) => setActive((a) => (a.includes(type) ? a.filter((t) => t !== type) : [...a, type]));

  const title = (
    <View style={wide ? readable : undefined}>
      <View className="flex-row items-center gap-stack px-margin">
        <AccountButton />
        <Text accessibilityRole="header" style={{ fontFamily: display, fontSize: tablet ? 34 : 30, lineHeight: 44, color: c.foreground }} className={tablet ? "flex-1" : "flex-1 text-center"} numberOfLines={1}>
          {monthTitle(year, month)}
        </Text>
        <AddButton />
      </View>
      <View className="flex-row items-center px-margin">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Предишен месец"
          disabled={at === FIRST}
          onPress={() => go(at - 1)}
          style={{ opacity: at === FIRST ? 0.3 : 1 }}
          className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
        >
          <Icon sf="chevron.left" color={c.primary} size={20} />
        </Pressable>
        <View className="flex-1 items-center">
          {at === thisMonth ? (
            <Text className="text-[15px] text-muted-foreground">Този месец</Text>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => go(thisMonth)} className="min-h-[44px] min-w-[44px] items-center justify-center px-item active:opacity-60">
              <Text className="text-[15px] font-semibold text-primary">Към този месец</Text>
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Следващ месец"
          disabled={at === LAST}
          onPress={() => go(at + 1)}
          style={{ opacity: at === LAST ? 0.3 : 1 }}
          className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
        >
          <Icon sf="chevron.right" color={c.primary} size={20} />
        </Pressable>
      </View>
    </View>
  );

  const weekdays = (
    <View className={wide ? "mt-stack flex-row" : "mt-stack flex-row px-stack"}>
      {BULGARIAN_DAYS.map((d, i) => (
        <Text key={d} style={{ color: i > 4 ? c.primary : c.mutedForeground }} className="flex-1 text-center text-[13px]">
          {d}
        </Text>
      ))}
    </View>
  );

  const filterChips = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: wide ? 0 : 20, gap: 8, paddingTop: 12, paddingBottom: 12 }}>
      {FILTER_ORDER.map((type) => {
        const on = active.includes(type);
        return (
          <Pressable
            key={type}
            accessibilityRole="switch"
            accessibilityState={{ checked: on }}
            accessibilityLabel={kinds[type].label}
            onPress={() => toggle(type)}
            style={{ opacity: on ? 1 : 0.5 }}
            className="min-h-[44px] flex-row items-center gap-inline rounded-full bg-secondary px-item active:opacity-60"
          >
            <KindIcon type={type} size={15} />
            <Text className="text-[15px] text-foreground">{kinds[type].label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  const header = (
    <View>
      {title}
      {weekdays}
      <View className="px-stack">
        {weeks.map((week, r) => (
          <View key={r} className="flex-row">
            {week.map((key, i) => {
              if (!key) return <View key={i} className="flex-1" style={{ height: 58 }} />;
              const holidays = holidaysOn(key).filter(shows);
              const types = [...new Set(holidays.filter((h) => h.type !== "vacation").map((h) => (h.type === "nonworking" ? "national" : h.type)))].slice(0, 3);
              const leaveType = leaveTypeOn(key, personal.leave);
              const saved = leaveType !== null;
              const suggested = !saved && holidays.some((h) => h.type === "vacation");
              const own = hasEntries({ ...entriesOn(personal, key), leave: [] });
              const isToday = key === today;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={`${Number(key.slice(8))} ${monthTitle(year, month)}${holidays[0] ? `, ${holidays[0].name}` : ""}${leaveType ? `, отпуска (${leaveTypes[leaveType].label.toLowerCase()})` : ""}`}
                  onPress={() => router.push({ pathname: "/day/[date]", params: { date: key } })}
                  style={{ height: 58 }}
                  className="flex-1 items-center pt-inline active:opacity-50"
                >
                  <View
                    style={isToday ? { backgroundColor: c.primary } : undefined}
                    className="h-[32px] w-[32px] items-center justify-center rounded-full"
                  >
                    <Text
                      style={{ color: isToday ? c.primaryForeground : isRestDay(key) ? c.primary : c.foreground, fontVariant: ["tabular-nums"] }}
                      className={cn("text-[17px]", (isToday || own) && "font-bold")}
                    >
                      {Number(key.slice(8))}
                    </Text>
                  </View>
                  <View className="mt-[3px] h-[6px] flex-row items-center gap-[3px]">
                    {types.map((t) => (
                      <View key={t} style={{ backgroundColor: color(t) }} className="h-[6px] w-[6px] rounded-full" />
                    ))}
                  </View>
                  {saved || suggested ? (
                    <View
                      style={{ backgroundColor: saved ? leaveColor[scheme] : color("vacation"), opacity: saved ? 1 : 0.45 }}
                      className="absolute bottom-[3px] left-0 right-0 h-[4px]"
                    >
                      {/* Sick and unpaid leave: the lower half of the same bar takes the kind's color. */}
                      {leaveType && leaveType !== "paid" ? <View testID={`leave-stripe-${leaveType}`} style={{ backgroundColor: leaveTypes[leaveType].light }} className="absolute bottom-0 left-0 right-0 h-[2px]" /> : null}
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {filterChips}
    </View>
  );

  // Landscape tablets: the month as the website draws it, cells that name their holidays beside the month's list.
  if (wide) {
    const barsOn = (key: string): GridBar[] => {
      const leaveType = leaveTypeOn(key, personal.leave);
      if (leaveType) {
        const other = leaveType !== "paid";
        return [
          {
            id: `saved-${leaveType}`,
            color: leaveColor[scheme],
            label: other ? leaveTypes[leaveType].label : "Отпуска",
            stripe: other ? leaveTypes[leaveType].light : undefined,
            icon: other ? <LeaveIcon type={leaveType} color={leaveTypes[leaveType].light} outline={onKind} size={14} /> : <Icon sf="palm" color={onKind} size={14} />,
            testID: `leave-bar-${leaveType}`,
          },
        ];
      }
      if (!active.includes("vacation") || !holidaysOn(key).some((h) => h.type === "vacation")) return [];
      return [{ id: "suggested", color: color("vacation"), label: "Предложение", icon: <Icon sf="palm" color={onKind} size={14} />, testID: "suggested-bar" }];
    };
    const iconsOn = (key: string) => {
      const mine = entriesOn(personal, key);
      return [
        ...(mine.birthdays.length ? [{ id: "b", sf: "birthday.cake.fill" as const, android: "cake" as const, tint: personalColors.birthday[scheme], text: "" }] : []),
        ...(mine.anniversaries.length ? [{ id: "a", sf: "heart.fill" as const, android: "favorite" as const, tint: personalColors.anniversary[scheme], text: "" }] : []),
        ...(mine.notes.length ? [{ id: "n", sf: "note.text" as const, android: "sticky_note_2" as const, tint: personalColors.note[scheme], text: "" }] : []),
      ];
    };
    return (
      <View className="flex-1 flex-row bg-background">
        <ScrollView className="flex-1" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[pad, { paddingLeft: 20 }]}>
          {title}
          {filterChips}
          {weekdays}
          <View testID="month-grid" className="mt-inline">
            {weeks.map((week, r) => (
              // Each row's top line sits on the one above, so the grid has single lines.
              <View key={r} style={r ? { marginTop: -1 } : undefined}>
                <WeekGrid
                  days={week}
                  today={today}
                  shows={shows}
                  bars={barsOn}
                  entries={iconsOn}
                  minHeight={104}
                  max={3}
                  compact
                  onPress={(key) => router.push({ pathname: "/day/[date]", params: { date: key } })}
                />
              </View>
            ))}
          </View>
        </ScrollView>
        <FlatList
          style={{ width: 360, flexGrow: 0 }}
          contentInsetAdjustmentBehavior="automatic"
          data={rows}
          keyExtractor={(r) => r.key}
          ListHeaderComponent={<Text accessibilityRole="header" className="px-margin pb-item text-[22px] font-semibold text-foreground">Празници</Text>}
          ListEmptyComponent={<Text className="px-margin py-group text-[15px] text-muted-foreground">Няма празници за избраните видове през този месец.</Text>}
          ItemSeparatorComponent={() => <View className="h-[8px]" />}
          renderItem={({ item }) => <DayRow dayKey={item.key} holidays={item.holidays} />}
          contentContainerStyle={pad}
        />
        <FloatingAddButton offset={0} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        data={rows}
        keyExtractor={(r) => r.key}
        ListHeaderComponent={header}
        ListEmptyComponent={<Text className="px-margin py-group text-[15px] text-muted-foreground">Няма празници за избраните видове през този месец.</Text>}
        ItemSeparatorComponent={() => <View className="h-[8px]" />}
        renderItem={({ item }) => <DayRow dayKey={item.key} holidays={item.holidays} />}
        contentContainerStyle={[readable, pad]}
      />
      <FloatingAddButton offset={0} />
    </View>
  );
}
