import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";

import { Icon, KindIcon } from "@/components/calendar/KindIcon";
import { Numeral } from "@/components/calendar/Numeral";
import { useNow } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import type { Holiday, HolidayType } from "@/data/bulgarianHolidays";
import { isIntermediateFastingDay } from "@/data/sidebarHolidays";
import { addDays, dayKey, FIRST_MONTH, holidaysOn, LAST_DAY, longDate, weekdayName, weekStart, weekTitle } from "@/lib/calendar";
import { tick } from "@/lib/haptics";
import { FILTER_ORDER, kinds, leaveColor, personalColors, sectionSurface, useKindColor } from "@/lib/kinds";
import { readable } from "@/lib/layout";
import { entriesOn, usePersonal, yearsOn } from "@/lib/personal";
import { tabAction } from "@/lib/tabs";
import { useTabInsets } from "@/lib/tabInsets";
import { display, palette, useAppColorScheme, useThemeColors } from "@/lib/theme";

const FIRST = weekStart(`${FIRST_MONTH.year}-${String(FIRST_MONTH.month + 1).padStart(2, "0")}-01`);
const LAST = weekStart(LAST_DAY);

/** The week as seven day cards, Monday first: the website's weekly view turned on its side for a phone. */
export default function WeekScreen() {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const color = useKindColor();
  const pad = useTabInsets();
  const personal = usePersonal();
  const today = dayKey(useNow("hour"));
  const clamp = (k: string) => (k < FIRST ? FIRST : k > LAST ? LAST : k);
  const thisWeek = clamp(weekStart(today));
  const [monday, setMonday] = useState(thisWeek);
  const [active, setActive] = useState<HolidayType[]>(FILTER_ORDER);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(monday, i)), [monday]);
  const shows = (h: Holiday) => active.includes(h.type === "nonworking" ? "national" : h.type);
  const go = (next: string) => {
    if (next < FIRST || next > LAST) return;
    tick();
    setMonday(next);
  };
  const toggle = (type: HolidayType) => setActive((a) => (a.includes(type) ? a.filter((t) => t !== type) : [...a, type]));

  const line = (key: string, tint: string, icon: React.ReactNode, text: string) => (
    <View key={key} style={sectionSurface(tint)} className="flex-row items-center gap-stack rounded-control px-stack py-inline">
      {icon}
      <Text style={{ color: tint }} className="flex-1 text-[15px]" numberOfLines={2}>
        {text}
      </Text>
    </View>
  );

  const header = (
    <View>
      <View className="flex-row items-center px-margin">
        <Text accessibilityRole="header" style={{ fontFamily: display, fontSize: 26, lineHeight: 32, color: c.foreground }} className="flex-1" numberOfLines={2}>
          {weekTitle(monday)}
        </Text>
        {monday !== thisWeek ? (
          <Pressable accessibilityRole="button" onPress={() => go(thisWeek)} className="min-h-[44px] min-w-[44px] items-center justify-center px-stack active:opacity-60">
            <Text className="text-[15px] font-semibold text-primary">Днес</Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Предишна седмица"
          disabled={monday === FIRST}
          onPress={() => go(addDays(monday, -7))}
          style={{ opacity: monday === FIRST ? 0.3 : 1 }}
          className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
        >
          <Icon sf="chevron.left" color={c.primary} size={20} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Следваща седмица"
          disabled={monday === LAST}
          onPress={() => go(addDays(monday, 7))}
          style={{ opacity: monday === LAST ? 0.3 : 1 }}
          className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
        >
          <Icon sf="chevron.right" color={c.primary} size={20} />
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 12, paddingBottom: 12 }}>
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
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        data={days}
        keyExtractor={(k) => k}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View className="h-[8px]" />}
        contentContainerStyle={[readable, pad]}
        renderItem={({ item: key }) => {
          const all = holidaysOn(key).filter(shows);
          const named = all.filter((h) => h.type !== "vacation" && !isIntermediateFastingDay(h));
          const midFast = all.some((h) => h.type === "fasting") && !named.some((h) => h.type === "fasting");
          const mine = entriesOn(personal, key);
          const suggested = mine.leave.length === 0 && all.some((h) => h.type === "vacation");
          const isToday = key === today;
          const leave = leaveColor[scheme];
          const empty = named.length + mine.notes.length + mine.birthdays.length + mine.anniversaries.length + mine.leave.length === 0 && !suggested;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={longDate(key)}
              onPress={() => router.push({ pathname: "/day/[date]", params: { date: key } })}
              style={{ borderColor: isToday ? color("national") : c.border, borderWidth: isToday ? 2 : 1 }}
              className="mx-margin min-h-[72px] flex-row gap-item rounded-card bg-card p-stack active:opacity-70"
            >
              <View className="w-[56px] items-center">
                <View style={isToday ? { backgroundColor: color("national") } : undefined} className="h-[44px] w-[44px] items-center justify-center rounded-full">
                  <Numeral dayKey={key} size={28} style={isToday ? { color: palette.light.primaryForeground } : undefined} />
                </View>
                <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
                  {weekdayName(key).slice(0, 3)}
                </Text>
                {midFast ? (
                  <View className="mt-inline">
                    <KindIcon type="fasting" size={13} />
                  </View>
                ) : null}
              </View>
              <View className="flex-1 justify-center gap-inline">
                {mine.leave.length ? line("leave", leave, <Icon sf="palm" color={leave} size={15} />, "Отпуска") : null}
                {suggested ? line("idea", color("vacation"), <KindIcon type="vacation" size={15} />, "Предложение за отпуска") : null}
                {named.map((h) => line(`${h.type}|${h.name}`, color(h.type), <KindIcon type={h.type} size={15} />, h.name))}
                {mine.birthdays.map((b) =>
                  line(b.id, personalColors.birthday[scheme], <Icon sf="birthday.cake.fill" android="cake" color={personalColors.birthday[scheme]} size={15} />, `${b.name}${yearsOn(b, key) ? `, ${yearsOn(b, key)} г.` : ""}`),
                )}
                {mine.anniversaries.map((a) =>
                  line(a.id, personalColors.anniversary[scheme], <Icon sf="heart.fill" android="favorite" color={personalColors.anniversary[scheme]} size={15} />, `${a.name}${yearsOn(a, key) ? `, ${yearsOn(a, key)} г.` : ""}`),
                )}
                {mine.notes.map((n) => line(n.id, personalColors.note[scheme], <Icon sf="note.text" android="sticky_note_2" color={personalColors.note[scheme]} size={15} />, n.text))}
                {empty ? <Text className="text-[15px] text-muted-foreground">Без празник</Text> : null}
              </View>
            </Pressable>
          );
        }}
      />
      <TabActionFab action={tabAction} />
    </View>
  );
}
