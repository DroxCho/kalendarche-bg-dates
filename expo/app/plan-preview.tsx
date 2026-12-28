import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, KindIcon } from "@/components/calendar/KindIcon";
import { Numeral } from "@/components/calendar/Numeral";
import { useSuggestionBars } from "@/components/calendar/leaveBars";
import { WeekGrid } from "@/components/calendar/WeekGrid";
import { previewWeeks } from "@/data/leavePlan";
import { isIntermediateFastingDay } from "@/data/sidebarHolidays";
import { addDays, type Holiday, type HolidayType, holidaysOn, isRestDay, leaveIdeaSpan, leaveIdeasOn, rangeLabel, weekdayName, weekLabel } from "@/lib/calendar";
import { tick } from "@/lib/haptics";
import { FILTER_ORDER, kinds, onKind, sectionSurface, useKindColor } from "@/lib/kinds";
import { readable } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";

/** “Преглед”: the weeks of one planned leave period, day by day, with the website's holiday filters. */
export default function PlanPreviewScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const color = useKindColor();
  const params = useLocalSearchParams<{ start: string; finish: string; leave: string }>();
  const start = params.start ?? "";
  const finish = params.finish ?? start;
  const leave = useMemo(() => new Set((params.leave ?? "").split(",").filter(Boolean)), [params.leave]);
  // A break that has variants is shown whole: the long break and every shorter variant inside it, each as its own bar.
  const family = useMemo(() => {
    const found = new Map<string, Holiday>();
    let from = start;
    let to = finish;
    // Twice: the first pass reaches the long break from a short one, the second its other short variants.
    for (let pass = 0; start && pass < 2; pass++) {
      for (let key = from; key <= to; key = addDays(key, 1)) for (const idea of leaveIdeasOn(key)) found.set(leaveIdeaSpan(idea).id, idea);
      for (const idea of found.values()) {
        const span = leaveIdeaSpan(idea);
        if (span.start < from) from = span.start;
        if (span.end > to) to = span.end;
      }
    }
    const ideas = [...found.values()];
    return ideas.some((idea) => leaveIdeaSpan(idea).variant > 0) ? { ideas, from, to } : null;
  }, [start, finish]);
  const ideaBar = useSuggestionBars();
  const weeks = useMemo(() => (start ? previewWeeks(family?.from ?? start, family?.to ?? finish) : []), [start, finish, family]);
  const [filters, setFilters] = useState<HolidayType[]>(FILTER_ORDER);
  const all = filters.length === FILTER_ORDER.length;
  const showLeave = filters.includes("vacation");
  // The sheet is narrower than the window on a tablet, so the layout follows the sheet's own width.
  const [width, setWidth] = useState(0);
  const grid = width >= 680;

  const chip = (label: string, checked: boolean, fill: string, onPress: () => void, type?: HolidayType) => (
    <Pressable
      key={label}
      accessibilityRole="checkbox"
      aria-checked={checked}
      accessibilityLabel={label}
      onPress={() => {
        tick();
        onPress();
      }}
      style={checked ? { backgroundColor: fill } : undefined}
      className={`min-h-[44px] flex-row items-center gap-inline rounded-full px-4 active:opacity-70 ${checked ? "" : "bg-muted"}`}
    >
      {type ? <Icon sf={kinds[type].sf} android={kinds[type].android} color={checked ? onKind : c.mutedForeground} size={14} /> : null}
      <Text style={{ color: checked ? onKind : c.mutedForeground }} className="text-[15px]">
        {label}
      </Text>
    </Pressable>
  );

  const header = (
    <View className="gap-item pb-item">
      <Text className="text-center text-[17px] text-muted-foreground">{start ? rangeLabel(start, finish) : ""}</Text>
      <View className="flex-row flex-wrap justify-center gap-stack" accessibilityLabel="Филтър">
        {chip("Всички", all, c.primary, () => setFilters(all ? [] : FILTER_ORDER))}
        {FILTER_ORDER.map((type) =>
          chip(kinds[type].label, filters.includes(type), color(type), () => setFilters(filters.includes(type) ? filters.filter((f) => f !== type) : [...filters, type]), type),
        )}
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-background" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <FlatList
        testID="leave-plan-preview"
        contentInsetAdjustmentBehavior="automatic"
        data={weeks}
        keyExtractor={(week) => week[0] ?? ""}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View className="h-[32px]" />}
        contentContainerStyle={[grid ? null : readable, { padding: space.margin, paddingBottom: insets.bottom + 32 }]}
        renderItem={({ item: week }) => (
          <View testID="leave-plan-preview-week" className="gap-stack">
            <Text accessibilityRole="header" className="text-[17px] font-semibold text-foreground">
              {weekLabel(week[0] ?? start)}
            </Text>
            {/* Wide enough for seven columns: the week as the website's preview draws it, the leave as one bar. */}
            {grid ? (
              <WeekGrid
                days={week}
                shows={(h) => filters.includes(h.type === "nonworking" ? "national" : h.type)}
                tinted={(key) => showLeave && key >= start && key <= finish}
                bars={(key) => {
                  if (!showLeave) return [];
                  if (!family) return leave.has(key) ? [{ id: "leave", color: color("vacation"), label: "Отпуск", icon: <Icon sf="palm" color={onKind} size={14} />, testID: "leave-plan-preview-leave" }] : [];
                  return [
                    ...family.ideas.filter((idea) => leaveIdeaSpan(idea).start <= key && key <= leaveIdeaSpan(idea).end).map(ideaBar),
                    // The leave days of the previewed period, one outlined chip a day as on the website.
                    ...(leave.has(key) ? [{ id: `leave-${key}`, color: color("vacation"), label: "Отпуск", outline: true, icon: <Icon sf="palm" color={color("vacation")} size={14} />, testID: "leave-plan-preview-leave" }] : []),
                  ];
                }}
                minHeight={180}
                shortNames={width < 900}
                cellTestID={(key) => `leave-plan-preview-day-${key}`}
              />
            ) : null}
            {(grid ? [] : week).map((key) => {
              const every = holidaysOn(key);
              const holidays = every.filter((h) => filters.includes(h.type) && h.type !== "vacation" && !isIntermediateFastingDay(h));
              const fasting = filters.includes("fasting") && every.some((h) => h.type === "fasting");
              const inPeriod = showLeave && key >= start && key <= finish;
              const onLeave = showLeave && leave.has(key);
              return (
                <View
                  key={key}
                  testID={`leave-plan-preview-day-${key}`}
                  style={inPeriod ? sectionSurface(color("vacation")) : { borderColor: c.border, borderWidth: 1 }}
                  className={`min-h-[72px] flex-row gap-item rounded-card px-item py-stack ${inPeriod ? "" : "bg-card"}`}
                >
                  <View className="w-[52px] items-center">
                    <Text style={isRestDay(key) ? { color: color("national") } : undefined} className={`text-[13px] ${isRestDay(key) ? "" : "text-muted-foreground"}`} numberOfLines={1}>
                      {weekdayName(key).slice(0, 3)}
                    </Text>
                    <Numeral dayKey={key} size={34} />
                    {fasting ? <KindIcon type="fasting" size={13} /> : null}
                  </View>
                  <View className="flex-1 justify-center gap-inline">
                    {onLeave ? (
                      <View testID="leave-plan-preview-leave" style={{ backgroundColor: color("vacation") }} className="flex-row items-center gap-inline rounded-control px-stack py-[4px]">
                        <Icon sf="palm" color={onKind} size={14} />
                        <Text style={{ color: onKind }} className="flex-1 text-[15px]">
                          Отпуск
                        </Text>
                      </View>
                    ) : null}
                    {holidays.map((h) => (
                      <View key={`${h.type}|${h.name}`} style={{ backgroundColor: color(h.type) }} className="rounded-control px-stack py-[4px]">
                        <Text style={{ color: onKind }} className="text-[15px]">
                          {h.name}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      />
    </View>
  );
}
