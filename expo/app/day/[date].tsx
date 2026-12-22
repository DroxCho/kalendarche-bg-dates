import { router, useLocalSearchParams } from "expo-router";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EntryRow } from "@/components/calendar/EntryRow";
import { Icon, KindIcon } from "@/components/calendar/KindIcon";
import { Numeral } from "@/components/calendar/Numeral";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { getFolkHolidayDetails } from "@/data/folkHolidayDetails";
import { dayKey, holidaysOn, leaveIdeaSummary, monthName, parseKey, rangeLabel, weekdayName } from "@/lib/calendar";
import { success } from "@/lib/haptics";
import { kinds, leaveColor, personalColors, useKindColor } from "@/lib/kinds";
import { readable } from "@/lib/layout";
import { missingLeaveDates, toRanges } from "@/lib/leave";
import { addLeave, entriesOn, leaveDayCount, type PersonalKind, usePersonal, yearsOn } from "@/lib/personal";
import { useAppColorScheme, useDepth, useThemeColors } from "@/lib/theme";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default function DayScreen() {
  const params = useLocalSearchParams<{ date: string }>();
  const key = typeof params.date === "string" && DATE.test(params.date) ? params.date : dayKey(new Date());
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const color = useKindColor();
  const depth = useDepth();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const personal = usePersonal();
  const mine = entriesOn(personal, key);

  const holidays = holidaysOn(key);
  const idea = holidays.find((h) => h.type === "vacation");
  const missing = missingLeaveDates(idea?.vacationDates ?? [], personal.leave);
  const rest = holidays.filter((h) => h.type !== "vacation");
  const add = (kind: PersonalKind) => router.push({ pathname: "/add", params: { kind, date: key } });

  const saveIdea = () => {
    const undo = addLeave(toRanges(missing));
    success();
    toast.show({ message: "Отпуската е записана", action: { label: "Отмени", onPress: undo } });
  };

  const own = [
    {
      kind: "leave" as const,
      title: "Отпуска",
      sf: "beach.umbrella.fill" as const,
      android: "beach_access" as const,
      color: leaveColor[scheme],
      rows: mine.leave.map((l) => ({ id: l.id, title: rangeLabel(l.startDate, l.endDate), detail: `${leaveDayCount(l)} ${leaveDayCount(l) === 1 ? "ден" : "дни"}` })),
    },
    {
      kind: "note" as const,
      title: "Бележки",
      sf: "note.text" as const,
      android: "sticky_note_2" as const,
      color: personalColors.note[scheme],
      rows: mine.notes.map((n) => ({ id: n.id, title: n.text, detail: "" })),
    },
    {
      kind: "birthday" as const,
      title: "Рождени дни",
      sf: "gift.fill" as const,
      android: "redeem" as const,
      color: personalColors.birthday[scheme],
      rows: mine.birthdays.map((b) => ({ id: b.id, title: b.name, detail: yearsOn(b, key) ? `навършва ${yearsOn(b, key)} г.` : "" })),
    },
    {
      kind: "anniversary" as const,
      title: "Годишнини и събития",
      sf: "heart.fill" as const,
      android: "favorite" as const,
      color: personalColors.anniversary[scheme],
      rows: mine.anniversaries.map((a) => ({ id: a.id, title: a.name, detail: yearsOn(a, key) ? `${yearsOn(a, key)} г.` : "" })),
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingHorizontal: 20, paddingBottom: insets.bottom + 32 }]}
    >
      <View className="items-center">
        <Text className="text-center text-[22px] font-semibold text-foreground">{weekdayName(key)}</Text>
        <Text className="text-center text-[15px] text-muted-foreground">
          {monthName(key)} {parseKey(key).getFullYear()}
        </Text>
        <Numeral dayKey={key} size={96} style={{ letterSpacing: -2, textAlign: "center" }} />
      </View>

      {idea && missing.length > 0 ? (
        <View style={depth} className="mt-inset gap-item rounded-card bg-card p-inset">
          <View className="flex-row items-start gap-item">
            <KindIcon type="vacation" size={22} />
            <View className="flex-1">
              <Text style={{ color: color("vacation") }} className="text-[17px] font-semibold">
                {kinds.vacation.label}
              </Text>
              <Text className="text-[15px] text-foreground">
                {rangeLabel(idea.vacationDates?.[0] ?? key, idea.vacationDates?.[idea.vacationDates.length - 1] ?? key)}, {leaveIdeaSummary(idea)}
              </Text>
            </View>
          </View>
          <Button onPress={saveIdea} tint={color("vacation")}>
            Запиши в моята отпуска
          </Button>
        </View>
      ) : null}

      {own
        .filter((s) => s.rows.length > 0)
        .map((s) => (
          <View key={s.kind} className="mt-group">
            <View className="flex-row items-center gap-stack">
              <Icon sf={s.sf} android={s.android} color={s.color} size={18} />
              <Text style={{ color: s.color }} className="text-[17px] font-semibold">
                {s.title}
              </Text>
            </View>
            {s.rows.map((r) => (
              <EntryRow key={r.id} kind={s.kind} id={r.id} title={r.title} {...(r.detail ? { detail: r.detail } : {})} />
            ))}
          </View>
        ))}

      {rest.length === 0 ? <Text className="mt-group text-[17px] text-muted-foreground">Обикновен ден, без празник.</Text> : null}
      {rest.map((h, i) => {
        const folk = h.type === "folk" ? getFolkHolidayDetails(h.name) : undefined;
        const text = folk?.description ?? h.description;
        const source = folk?.sourceUrl ?? h.sourceUrl;
        return (
          <View key={`${h.type}|${h.name}|${i}`} className="mt-group gap-inline">
            <View className="flex-row items-center gap-stack">
              <KindIcon type={h.type} size={15} />
              <Text style={{ color: color(h.type) }} className="text-[13px] font-semibold">
                {kinds[h.type].label}
                {h.nonWorking ? ", неработен ден" : ""}
              </Text>
            </View>
            <Text className="text-[22px] font-semibold text-foreground">{h.name}</Text>
            {h.namedayNames?.length ? <Text className="text-[17px] text-foreground">Празнуват {h.namedayNames.join(", ")}</Text> : null}
            {text ? <Text className="text-[15px] leading-[22px] text-muted-foreground">{text}</Text> : null}
            {source ? (
              <Pressable
                accessibilityRole="link"
                onPress={() => Linking.openURL(source)}
                className="min-h-[44px] flex-row items-center gap-inline self-start active:opacity-60"
              >
                <Text className="text-[15px] text-primary">Източник</Text>
                <Icon sf="arrow.up.right" android="open_in_new" color={c.primary} size={13} />
              </Pressable>
            ) : null}
          </View>
        );
      })}

      <Text className="mb-item mt-pause text-[17px] font-semibold text-foreground">Добави за този ден</Text>
      <View className="flex-row flex-wrap gap-stack">
        <Button variant="tinted" tint={personalColors.note[scheme]} onPress={() => add("note")}>
          Бележка
        </Button>
        <Button variant="tinted" tint={personalColors.birthday[scheme]} onPress={() => add("birthday")}>
          Рожден ден
        </Button>
        <Button variant="tinted" tint={personalColors.anniversary[scheme]} onPress={() => add("anniversary")}>
          Годишнина
        </Button>
        <Button variant="tinted" tint={color("vacation")} onPress={() => add("leave")}>
          Отпуска
        </Button>
      </View>
    </ScrollView>
  );
}
