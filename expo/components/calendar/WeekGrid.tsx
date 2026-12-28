import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { isIntermediateFastingDay } from "@/data/sidebarHolidays";
import { dayAndMonth, type Holiday, holidaysOn, isRestDay, weekdayName } from "@/lib/calendar";
import { onKind, useKindColor } from "@/lib/kinds";
import { barLanes } from "@/lib/lanes";
import { useThemeColors } from "@/lib/theme";

import { Icon, type AppSymbol, KindIcon } from "./KindIcon";
import { Numeral } from "./Numeral";

/** A leave bar in a day's cell. Neighbouring days with the same `id` join into one continuous bar, as on the website. */
export type GridBar = { id: string; color: string; label: string; icon?: ReactNode; stripe?: string | undefined; testID?: string; /** Drawn as an outline in its color instead of filled. */ outline?: boolean };
export type GridEntry = { id: string; sf: AppSymbol; android?: Parameters<typeof Icon>[0]["android"]; tint: string; text: string };

type Props = {
  /** Seven day keys, Monday first; `null` leaves the cell empty (days of another month). */
  days: (string | null)[];
  today?: string;
  /** Which holidays the cells name; leave suggestions and the middle days of a fast are never named. */
  shows?: (holiday: Holiday) => boolean;
  bars?: (key: string) => GridBar[];
  entries?: (key: string) => GridEntry[];
  /** Days drawn on the leave color, such as the whole break in a preview. */
  tinted?: (key: string) => boolean;
  onPress?: (key: string) => void;
  minHeight: number;
  /** Month cells: the number only, single-line names and icons for personal entries. */
  compact?: boolean;
  /** Three-letter weekday names, for columns too narrow for the full ones. */
  shortNames?: boolean;
  /** At most this many holiday names per cell. */
  max?: number;
  testID?: string;
  cellTestID?: (key: string) => string;
};

const PAD = 8;

/** One week as seven columns, the website's weekly and monthly calendar on screens wide enough for it. */
export function WeekGrid({ days, today, shows, bars, entries, tinted, onPress, minHeight, compact, shortNames, max = 4, testID, cellTestID }: Props) {
  const c = useThemeColors();
  const color = useKindColor();
  // Each bar keeps its row across the week, so a long suggestion and its shorter variants read as separate lines.
  const barsOf = barLanes(days.map((key) => (key && bars ? bars(key) : [])));
  const named = (i: number) => barsOf[i]?.find((b) => b)?.label;
  return (
    <View testID={testID} style={{ borderColor: c.border }} className="flex-row border-b border-r border-t">
      {days.map((key, i) => {
        if (!key) return <View key={i} style={{ minHeight, minWidth: 0, borderColor: c.border }} className="flex-1 border-l bg-background" />;
        const every = holidaysOn(key);
        const holidays = every.filter((h) => h.type !== "vacation" && !isIntermediateFastingDay(h) && (shows ? shows(h) : true));
        const fasting = every.some((h) => h.type === "fasting" && (shows ? shows(h) : true));
        const rest = isRestDay(key);
        const isToday = key === today;
        const own = entries ? entries(key) : [];
        const tint = tinted?.(key) ? `${color("vacation")}26` : rest ? `${color("national")}14` : undefined;
        const body = (
          <>
            <View className="mb-[6px] min-h-[28px] flex-row items-start justify-between">
              {compact ? (
                <View style={isToday ? { backgroundColor: c.primary } : undefined} className="h-[28px] min-w-[28px] items-center justify-center rounded-full px-[4px]">
                  <Text style={{ color: isToday ? c.primaryForeground : rest ? c.primary : c.foreground, fontVariant: ["tabular-nums"] }} className={`text-[17px] ${isToday || own.length ? "font-bold" : ""}`}>
                    {Number(key.slice(8))}
                  </Text>
                </View>
              ) : (
                <View className="flex-1">
                  <Text style={rest ? { color: c.primary } : undefined} className={`text-[12px] uppercase ${rest ? "" : "text-muted-foreground"}`} numberOfLines={1}>
                    {shortNames ? weekdayName(key).slice(0, 3) : weekdayName(key)}
                  </Text>
                  <Numeral dayKey={key} size={28} />
                </View>
              )}
              <View className="flex-row items-center gap-[4px] pt-[4px]">
                {fasting ? <KindIcon type="fasting" size={13} /> : null}
                {compact ? own.slice(0, 3).map((e) => <Icon key={e.id} sf={e.sf} android={e.android} color={e.tint} size={13} />) : null}
              </View>
            </View>
            {barsOf[i]?.map((bar, lane) => {
              if (!bar) return <View key={lane} className="mb-[4px] h-[24px]" />;
              const joinsPrev = barsOf[i - 1]?.[lane]?.id === bar.id;
              const joinsNext = barsOf[i + 1]?.[lane]?.id === bar.id;
              return (
                <View
                  key={bar.id}
                  testID={bar.testID}
                  style={{
                    ...(bar.outline ? { borderWidth: 1, borderColor: bar.color } : { backgroundColor: bar.color }),
                    // Joined days reach over the cell's own border, so the bar reads as one piece.
                    marginLeft: joinsPrev ? -(PAD + 1) : -4,
                    marginRight: joinsNext ? -PAD : -4,
                    borderTopLeftRadius: joinsPrev ? 0 : 6,
                    borderBottomLeftRadius: joinsPrev ? 0 : 6,
                    borderTopRightRadius: joinsNext ? 0 : 6,
                    borderBottomRightRadius: joinsNext ? 0 : 6,
                  }}
                  className="mb-[4px] h-[24px] flex-row items-center gap-[4px] overflow-hidden px-[6px]"
                >
                  {bar.stripe ? <View style={{ backgroundColor: bar.stripe }} className="absolute bottom-0 left-0 right-0 h-[5px]" /> : null}
                  {joinsPrev ? null : (
                    <>
                      {bar.icon}
                      <Text style={{ color: bar.outline ? c.foreground : onKind }} className="flex-1 text-[13px]" numberOfLines={1}>
                        {bar.label}
                      </Text>
                    </>
                  )}
                </View>
              );
            })}
            <View className="gap-[4px]">
              {holidays.slice(0, max).map((h) => (
                <View key={`${h.type}|${h.name}`} style={{ backgroundColor: color(h.type) }} className={compact ? "rounded-[4px] px-[4px] py-[1px]" : "rounded-[6px] px-[6px] py-[3px]"}>
                  <Text style={{ color: onKind }} className={compact ? "text-[11px]" : "text-[13px]"} numberOfLines={compact ? 1 : 4}>
                    {h.name}
                  </Text>
                </View>
              ))}
              {holidays.length > max ? <Text className="text-[11px] text-muted-foreground">и още {holidays.length - max}</Text> : null}
              {compact
                ? null
                : own.map((e) => (
                    <View key={e.id} style={{ backgroundColor: `${e.tint}26` }} className="flex-row items-start gap-[4px] rounded-[6px] px-[6px] py-[3px]">
                      <View className="pt-[2px]">
                        <Icon sf={e.sf} android={e.android} color={e.tint} size={12} />
                      </View>
                      <Text className="flex-1 text-[13px] text-foreground" numberOfLines={3}>
                        {e.text}
                      </Text>
                    </View>
                  ))}
            </View>
            {isToday ? <View pointerEvents="none" style={{ borderColor: c.primary }} className="absolute bottom-0 left-0 right-0 top-0 border-2" /> : null}
          </>
        );
        const style = { minHeight, minWidth: 0, padding: PAD, borderColor: c.border, ...(tint ? { backgroundColor: tint } : null) };
        const className = `flex-1 border-l ${tint ? "" : "bg-card"}`;
        return onPress ? (
          <Pressable
            key={key}
            testID={cellTestID?.(key)}
            accessibilityRole="button"
            accessibilityLabel={`${weekdayName(key)}, ${dayAndMonth(key)}${isToday ? ", днес" : ""}${holidays[0] ? `, ${holidays[0].name}` : ""}${named(i) ? `, ${named(i)}` : ""}. Отвори деня`}
            onPress={() => onPress(key)}
            style={style}
            className={`${className} active:opacity-70`}
          >
            {body}
          </Pressable>
        ) : (
          <View key={key} testID={cellTestID?.(key)} style={style} className={className}>
            {body}
          </View>
        );
      })}
    </View>
  );
}
