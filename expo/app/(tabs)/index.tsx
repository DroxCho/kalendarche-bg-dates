import { router } from "expo-router";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";

import { Icon, KindIcon } from "@/components/calendar/KindIcon";
import { Numeral } from "@/components/calendar/Numeral";
import { useNow } from "@/components/native";
import { AddButton } from "@/components/calendar/AddButton";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import {
  dayAndMonth,
  dayKey,
  daysBetween,
  holidaysOn,
  inDays,
  leaveIdeaSummary,
  monthName,
  namedHolidays,
  nextDayOff,
  nextLeaveSuggestion,
  parseKey,
  rangeLabel,
  upcomingDays,
  weekdayName,
} from "@/lib/calendar";
import { success } from "@/lib/haptics";
import { kinds, leaveColor, personalColors, sectionSurface, useKindColor } from "@/lib/kinds";
import { readable } from "@/lib/layout";
import { missingLeaveDates, toRanges } from "@/lib/leave";
import { addLeave, entriesOn, usePersonal, yearsOn } from "@/lib/personal";
import { cn } from "@/lib/utils";
import { useTabInsets } from "@/lib/tabInsets";
import { display, displaySoft, palette, space, useAppColorScheme, useDepth, useThemeColors } from "@/lib/theme";

const openDay = (date: string) => router.push({ pathname: "/day/[date]", params: { date } });

export default function TodayScreen() {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const color = useKindColor();
  const depth = useDepth();
  const pad = useTabInsets();
  const toast = useToast();
  const personal = usePersonal();
  const today = dayKey(useNow("hour"));

  const named = namedHolidays(today);
  const fasting = holidaysOn(today).some((h) => h.type === "fasting");
  const names = [...new Set(named.flatMap((h) => h.namedayNames ?? []))];
  const mine = entriesOn(personal, today);
  const off = nextDayOff(today);
  const idea = nextLeaveSuggestion(today);
  const ideaDates = idea?.vacationDates ?? [];
  const missing = missingLeaveDates(ideaDates, personal.leave);
  const coming = upcomingDays(today, 10);

  const saveIdea = () => {
    const undo = addLeave(toRanges(missing));
    success();
    toast.show({ message: "Отпуската е записана", action: { label: "Отмени", onPress: undo } });
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, pad]}>
        <View style={{ position: "absolute", top: pad.paddingTop - 8, right: space.margin, zIndex: 1 }}>
          <AddButton />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Днес, ${weekdayName(today)}, ${dayAndMonth(today)}. Отвори деня`}
          onPress={() => openDay(today)}
          className="px-margin active:opacity-70"
        >
          <Text className="text-center text-[22px] font-semibold text-foreground">{weekdayName(today)}</Text>
          <Text className="text-center text-[15px] text-muted-foreground">
            {monthName(today)} {parseKey(today).getFullYear()}
          </Text>
          <View
            style={{ backgroundColor: color("national") }}
            className="my-stack h-[88px] w-[88px] items-center justify-center self-center rounded-full"
          >
            {/* White in both appearances: the red disc stays red in the dark. */}
            <Numeral dayKey={today} size={56} style={{ textAlign: "center", color: palette.light.primaryForeground }} />
          </View>
          <View className="gap-stack">
            {named.length === 0 && !fasting ? <Text className="text-[17px] text-muted-foreground">Обикновен ден, без празник</Text> : null}
            {named.map((h) => (
              <View key={`${h.type}|${h.name}`} style={sectionSurface(color(h.type))} className="flex-row items-center gap-stack rounded-control px-item py-stack">
                <KindIcon type={h.type} />
                <Text style={{ color: color(h.type) }} className="flex-1 text-[17px]">{h.name}</Text>
              </View>
            ))}
            {fasting && !named.some((h) => h.type === "fasting") ? (
              <View style={sectionSurface(color("fasting"))} className="flex-row items-center gap-stack rounded-control px-item py-stack">
                <KindIcon type="fasting" />
                <Text style={{ color: color("fasting") }} className="flex-1 text-[17px]">Постен ден</Text>
              </View>
            ) : null}
            {names.length ? (
              <View style={sectionSurface(color("nameday"))} className="rounded-control px-item py-stack">
                <Text style={{ color: color("nameday") }} className="text-[15px]" numberOfLines={3}>
                  Празнуват {names.join(", ")}
                </Text>
              </View>
            ) : null}
            {mine.birthdays.map((b) => (
              <View key={b.id} style={sectionSurface(personalColors.birthday[scheme])} className="rounded-control px-item py-stack">
                <Text className="text-[17px] text-foreground">
                  Рожден ден на {b.name}
                  {yearsOn(b, today) ? `, ${yearsOn(b, today)} г.` : ""}
                </Text>
              </View>
            ))}
            {mine.anniversaries.map((a) => (
              <View key={a.id} style={sectionSurface(personalColors.anniversary[scheme])} className="rounded-control px-item py-stack">
                <Text className="text-[17px] text-foreground">
                  {a.name}
                  {yearsOn(a, today) ? `, ${yearsOn(a, today)} г.` : ""}
                </Text>
              </View>
            ))}
            {mine.notes.map((n) => (
              <View key={n.id} style={sectionSurface(personalColors.note[scheme])} className="rounded-control px-item py-stack">
                <Text className="text-[15px] text-foreground" numberOfLines={2}>
                  {n.text}
                </Text>
              </View>
            ))}
          </View>
        </Pressable>

        {off ? (
          <Pressable accessibilityRole="button" onPress={() => openDay(off.key)} className="mt-group px-margin active:opacity-70">
            <Text style={{ color: color("national") }} className="text-[13px]">Следващ почивен ден</Text>
            <Text style={{ fontFamily: displaySoft, fontSize: 28, lineHeight: 34, color: color("national") }}>{inDays(daysBetween(today, off.key))}</Text>
            <Text style={{ color: color("national") }} className="text-[15px]">
              {off.holiday.name}, {weekdayName(off.key)}, {dayAndMonth(off.key)}
            </Text>
          </Pressable>
        ) : null}

        {idea && missing.length > 0 ? (
          <View style={sectionSurface(color("vacation"))} className="mx-margin mt-group gap-item rounded-card p-inset">
            <View className="flex-row items-start gap-item">
              <Icon sf={kinds.vacation.sf} android={kinds.vacation.android} color={color("vacation")} size={22} />
              <View className="flex-1">
                <Text style={{ color: color("vacation") }} className="text-[17px] font-semibold">Отпуска {rangeLabel(ideaDates[0] ?? "", ideaDates[ideaDates.length - 1] ?? "")}</Text>
                <Text style={{ color: color("vacation") }} className="text-[15px]">{leaveIdeaSummary(idea)}</Text>
              </View>
            </View>
            <Button onPress={saveIdea} tint={color("vacation")}>
              Запиши в моята отпуска
            </Button>
          </View>
        ) : idea ? (
          <View style={sectionSurface(leaveColor[scheme])} className="mx-margin mt-group flex-row items-center gap-stack rounded-card p-item">
            <Icon sf="checkmark.circle.fill" android="check_circle" color={leaveColor[scheme]} size={20} />
            <Text style={{ color: leaveColor[scheme] }} className="flex-1 text-[15px]">
              Отпуската ти {rangeLabel(ideaDates[0] ?? "", ideaDates[ideaDates.length - 1] ?? "")} е записана
            </Text>
          </View>
        ) : null}

        <Text className="mb-item mt-group px-margin text-[22px] font-semibold text-foreground">Предстои</Text>
        <FlatList
          horizontal
          data={coming}
          keyExtractor={(d) => d.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingBottom: 8 }}
          renderItem={({ item }) => {
            const first = item.holidays[0];
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${dayAndMonth(item.key)}, ${first?.name ?? ""}`}
                onPress={() => openDay(item.key)}
                style={[first ? sectionSurface(color(first.type)) : depth, { width: 148 }]}
                className={cn("min-h-[168px] rounded-card p-item active:opacity-70", !first && "bg-card")}
              >
                <Text className="text-[13px] text-muted-foreground">
                  {weekdayName(item.key).slice(0, 3)}, {monthName(item.key).slice(0, 3)}
                </Text>
                <Numeral dayKey={item.key} size={56} style={{ marginTop: -4 }} />
                {first ? (
                  <View className="mt-inline flex-row gap-inline">
                    <View className="pt-[2px]">
                      <KindIcon type={first.type} size={13} />
                    </View>
                    <Text style={{ color: color(first.type) }} className="flex-1 text-[15px]" numberOfLines={3}>
                      {first.name}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          }}
        />

        <Text accessibilityRole="header" style={{ fontFamily: display, fontSize: 22, lineHeight: 28, color: c.mutedForeground }} className="mt-pause text-center">
          Българският календар
        </Text>
      </ScrollView>
    </View>
  );
}
