import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import type { Holiday } from "@/data/bulgarianHolidays";
import { monthName, weekdayName } from "@/lib/calendar";
import { kinds, sectionSurface, useKindColor } from "@/lib/kinds";

import { KindIcon } from "./KindIcon";
import { Numeral } from "./Numeral";

/** One named day as a row: its leaf number, then what the day is called. */
export function DayRow({ dayKey, holidays, detail, showMonth = false }: { dayKey: string; holidays: Holiday[]; detail?: string; showMonth?: boolean }) {
  const color = useKindColor();
  const first = holidays[0];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/day/[date]", params: { date: dayKey } })}
      style={first ? sectionSurface(color(first.type)) : undefined}
      className="mx-margin min-h-[64px] flex-row items-center gap-item rounded-card px-item py-stack active:opacity-70"
    >
      <View className="w-[52px] items-center">
        <Numeral dayKey={dayKey} size={34} />
        <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
          {showMonth ? monthName(dayKey).slice(0, 3) : weekdayName(dayKey).slice(0, 3)}
        </Text>
      </View>
      <View className="flex-1 gap-inline">
        {holidays.slice(0, 2).map((h) => (
          <View key={`${h.type}|${h.name}`} className="flex-row items-center gap-stack">
            <KindIcon type={h.type} size={15} />
            <Text style={{ color: color(h.type) }} className="flex-1 text-[17px]" numberOfLines={1}>
              {h.name}
            </Text>
          </View>
        ))}
        {detail ? (
          <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
            {detail}
          </Text>
        ) : first && holidays.length > 2 ? (
          <Text style={{ color: color(first.type) }} className="text-[13px]">
            и още {holidays.length - 2} · {kinds[first.type].label.toLowerCase()}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
