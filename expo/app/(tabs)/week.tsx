import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";

import { AccountButton, AddButton, FloatingAddButton } from "@/components/calendar/AddButton";
import { Icon, KindIcon, LeaveIcon } from "@/components/calendar/KindIcon";
import { Numeral } from "@/components/calendar/Numeral";
import { type GridBar, WeekGrid } from "@/components/calendar/WeekGrid";
import { useNow } from "@/components/native";
import { isIntermediateFastingDay } from "@/data/sidebarHolidays";
import { addDays, dayAndMonth, dayKey, FIRST_DAY, holidaysOn, LAST_DAY, weekdayName, weekLabel, weekStart } from "@/lib/calendar";
import { tick } from "@/lib/haptics";
import { leaveColor, leaveTypes, onKind, personalColors, sectionSurface, useKindColor } from "@/lib/kinds";
import { readable, useIsTablet, useIsWide } from "@/lib/layout";
import { leaveTypeOn } from "@/lib/leave";
import { entriesOn, usePersonal, yearsOn } from "@/lib/personal";
import { useTabInsets } from "@/lib/tabInsets";
import { display, useAppColorScheme, useThemeColors } from "@/lib/theme";

const MAX_HOLIDAYS = 4;

export default function WeekScreen() {
  const c = useThemeColors();
  const tablet = useIsTablet();
  const wide = useIsWide();
  const { height } = useWindowDimensions();
  const scheme = useAppColorScheme();
  const color = useKindColor();
  const pad = useTabInsets();
  const personal = usePersonal();
  const today = dayKey(useNow("hour"));
  const thisWeek = weekStart(today);
  const [start, setStart] = useState(thisWeek);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const canPrev = addDays(start, -1) >= FIRST_DAY;
  const canNext = addDays(start, 7) <= LAST_DAY;

  // Opening the tab shows this week with today in view; coming back from a day or a new entry keeps the place.
  const list = useRef<FlatList<string>>(null);
  const away = useRef(false);
  const todayIndex = (new Date(`${today}T12:00:00`).getDay() + 6) % 7;
  const reveal = useRef(false);
  const showToday = useCallback(() => {
    if (reveal.current) list.current?.scrollToIndex({ index: todayIndex, viewOffset: 8, animated: false });
  }, [todayIndex]);
  useFocusEffect(
    useCallback(() => {
      if (away.current) {
        away.current = false;
        return;
      }
      setStart(thisWeek);
      // The rows are measured a moment after the tab opens, so try as they lay out and once more when settled.
      reveal.current = true;
      const timer = setTimeout(() => {
        showToday();
        reveal.current = false;
      }, 400);
      return () => clearTimeout(timer);
    }, [thisWeek, showToday]),
  );

  const go = (next: string) => {
    tick();
    setStart(next);
  };

  const ownOn = (key: string) => {
    const mine = entriesOn(personal, key);
    return [
      ...mine.birthdays.map((b) => ({ id: `b${b.id}`, sf: "birthday.cake.fill" as const, android: "cake" as const, tint: personalColors.birthday[scheme], text: `${b.name}${yearsOn(b, key) ? ` (${yearsOn(b, key)})` : ""}` })),
      ...mine.anniversaries.map((a) => ({ id: `a${a.id}`, sf: "heart.fill" as const, android: "favorite" as const, tint: personalColors.anniversary[scheme], text: `${a.name}${yearsOn(a, key) ? ` (${yearsOn(a, key)})` : ""}` })),
      ...mine.notes.map((n) => ({ id: `n${n.id}`, sf: "note.text" as const, android: "sticky_note_2" as const, tint: personalColors.note[scheme], text: n.text })),
    ];
  };

  // Saved leave, or the suggestion for a day without it; the same bar on neighbouring days joins into one.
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
    if (!holidaysOn(key).some((h) => h.type === "vacation")) return [];
    return [{ id: "suggested", color: color("vacation"), label: "Предложение", icon: <Icon sf="palm" color={onKind} size={14} />, testID: "suggested-bar" }];
  };

  const header = (
    <View style={wide ? readable : undefined} className="px-margin pb-item">
      <View className="flex-row items-center gap-stack">
        <AccountButton onOpen={() => (away.current = true)} style={{ top: -6 }} />
        <Text accessibilityRole="header" style={{ fontFamily: display, fontSize: 26, lineHeight: 32, color: c.foreground }} className={tablet ? "flex-1" : "flex-1 text-center"}>
          {weekLabel(start)}
        </Text>
        <AddButton />
      </View>
      <View className="mt-stack flex-row items-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Предишна седмица"
          disabled={!canPrev}
          onPress={() => go(addDays(start, -7))}
          style={{ opacity: canPrev ? 1 : 0.3 }}
          className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
        >
          <Icon sf="chevron.left" color={c.primary} size={20} />
        </Pressable>
        <View className="flex-1 items-center">
          {start === thisWeek ? (
            <Text className="text-[15px] text-muted-foreground">Тази седмица</Text>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => go(thisWeek)} className="min-h-[44px] min-w-[44px] items-center justify-center px-item active:opacity-60">
              <Text className="text-[15px] font-semibold text-primary">Към тази седмица</Text>
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Следваща седмица"
          disabled={!canNext}
          onPress={() => go(addDays(start, 7))}
          style={{ opacity: canNext ? 1 : 0.3 }}
          className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
        >
          <Icon sf="chevron.right" color={c.primary} size={20} />
        </Pressable>
      </View>
    </View>
  );

  // Landscape tablets: the week as seven columns, like the website's weekly calendar.
  if (wide) {
    return (
      <View className="flex-1 bg-background">
        <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={pad}>
          {header}
          <View className="px-margin">
            <WeekGrid
              testID="week-grid"
              days={days}
              today={today}
              bars={barsOn}
              entries={ownOn}
              minHeight={Math.max(320, height - pad.paddingTop - pad.paddingBottom - 150)}
              onPress={(key) => {
                away.current = true;
                router.push({ pathname: "/day/[date]", params: { date: key } });
              }}
            />
          </View>
        </ScrollView>
        <FloatingAddButton offset={-6} onOpen={() => (away.current = true)} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlatList
        ref={list}
        onScrollToIndexFailed={() => undefined}
        onContentSizeChange={showToday}
        contentInsetAdjustmentBehavior="automatic"
        data={days}
        keyExtractor={(key) => key}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View className="h-[8px]" />}
        contentContainerStyle={[readable, pad]}
        renderItem={({ item: key }) => {
          const all = holidaysOn(key);
          const holidays = all.filter((h) => h.type !== "vacation" && !isIntermediateFastingDay(h));
          const fasting = all.some((h) => h.type === "fasting");
          const leaveType = leaveTypeOn(key, personal.leave);
          const saved = leaveType !== null;
          const suggested = !saved && all.some((h) => h.type === "vacation");
          const isToday = key === today;
          const own = ownOn(key);
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${weekdayName(key)}, ${dayAndMonth(key)}${isToday ? ", днес" : ""}${holidays[0] ? `, ${holidays[0].name}` : ""}${leaveType ? `, отпуска (${leaveTypes[leaveType].label.toLowerCase()})` : ""}. Отвори деня`}
              onPress={() => {
                away.current = true;
                router.push({ pathname: "/day/[date]", params: { date: key } });
              }}
              style={{ borderColor: isToday ? c.primary : c.border, borderWidth: isToday ? 2 : 1 }}
              className="mx-margin min-h-[72px] flex-row gap-item rounded-card bg-card px-item py-stack active:opacity-70"
            >
              <View className="w-[52px] items-center">
                <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
                  {weekdayName(key).slice(0, 3)}
                </Text>
                {isToday ? (
                  <View style={{ backgroundColor: color("national") }} className="my-[2px] h-[44px] w-[44px] items-center justify-center rounded-full">
                    <Numeral dayKey={key} size={28} style={{ color: onKind }} />
                  </View>
                ) : (
                  <Numeral dayKey={key} size={34} />
                )}
                {fasting ? <KindIcon type="fasting" size={13} /> : null}
              </View>
              <View className="flex-1 justify-center gap-inline">
                {saved || suggested ? (
                  <View style={{ backgroundColor: saved ? leaveColor[scheme] : color("vacation") }} className="flex-row items-center gap-inline overflow-hidden rounded-control px-stack py-[4px]">
                    {/* Sick and unpaid leave: the website's lower stripe, inside the bar so its height stays the same. */}
                    {leaveType && leaveType !== "paid" ? <View testID={`leave-stripe-${leaveType}`} style={{ backgroundColor: leaveTypes[leaveType].light }} className="absolute bottom-0 left-0 right-0 h-[5px]" /> : null}
                    {leaveType && leaveType !== "paid" ? <LeaveIcon type={leaveType} color={leaveTypes[leaveType].light} outline={onKind} size={16} /> : <Icon sf="palm" color={onKind} size={16} />}
                    <Text style={{ color: onKind }} className="flex-1 text-[15px]" numberOfLines={1}>
                      {saved ? "Отпуска" : "Предложение за отпуска"}
                    </Text>
                  </View>
                ) : null}
                {holidays.slice(0, MAX_HOLIDAYS).map((h) => (
                  <View key={`${h.type}|${h.name}`} style={{ backgroundColor: color(h.type) }} className="rounded-control px-stack py-[4px]">
                    <Text style={{ color: onKind }} className="text-[15px]">
                      {h.name}
                    </Text>
                  </View>
                ))}
                {holidays.length > MAX_HOLIDAYS ? <Text className="text-[13px] text-muted-foreground">и още {holidays.length - MAX_HOLIDAYS}</Text> : null}
                {own.map((e) => (
                  <View key={e.id} style={sectionSurface(e.tint)} className="flex-row items-center gap-inline rounded-control px-stack py-[4px]">
                    <Icon sf={e.sf} android={e.android} color={e.tint} size={14} />
                    <Text className="flex-1 text-[15px] text-foreground" numberOfLines={2}>
                      {e.text}
                    </Text>
                  </View>
                ))}
              </View>
            </Pressable>
          );
        }}
      />
      <FloatingAddButton offset={-6} onOpen={() => (away.current = true)} />
    </View>
  );
}
