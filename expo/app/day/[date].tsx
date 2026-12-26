import { router, useLocalSearchParams } from "expo-router";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EntryRow } from "@/components/calendar/EntryRow";
import { Icon, KindIcon, LeaveIcon } from "@/components/calendar/KindIcon";
import { Numeral } from "@/components/calendar/Numeral";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { getFolkHolidayDetails } from "@/data/folkHolidayDetails";
import { dayKey, holidaysOn, isRestDay, leaveIdeaSummary, leaveIdeasOn, monthName, parseKey, rangeLabel, weekdayName } from "@/lib/calendar";
import { success } from "@/lib/haptics";
import { kinds, leaveColor, leaveTypes, lowerStripe, personalColors, sectionSurface, suggestionStripe, useKindColor } from "@/lib/kinds";
import { readable } from "@/lib/layout";
import { missingLeaveDates, normalizeLeaveType, toRanges } from "@/lib/leave";
import { addLeave, entriesOn, leaveDayCount, type PersonalKind, usePersonal, yearsOn } from "@/lib/personal";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default function DayScreen() {
  const params = useLocalSearchParams<{ date: string }>();
  const key = typeof params.date === "string" && DATE.test(params.date) ? params.date : dayKey(new Date());
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const color = useKindColor();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const personal = usePersonal();
  const mine = entriesOn(personal, key);

  const holidays = holidaysOn(key);
  // A day can belong to a joined break and to its shorter variants: all are offered on every day of the break, the joined one first.
  const covering = leaveIdeasOn(key);
  const hasVariants = covering.some((h) => (h.vacationVariant ?? 0) > 0);
  const ideas = covering
    .map((idea) => ({ idea, missing: missingLeaveDates(idea.vacationDates ?? [], personal.leave) }))
    .filter(({ missing }) => missing.length > 0);
  const rest = holidays.filter((h) => h.type !== "vacation");
  // As on the website: the first sick or unpaid entry decides the leave section's icon and lower stripe.
  const leaveKind = mine.leave.map((l) => normalizeLeaveType(l.leaveType)).find((t) => t !== "paid") ?? "paid";
  // Saved leave on a day that is otherwise a working day: the date turns green with a palm before it.
  const onLeave = mine.leave.length > 0 && !isRestDay(key);
  const add = (kind: PersonalKind) => router.push({ pathname: "/add", params: { kind, date: key } });

  const saveIdea = (missing: string[]) => {
    const undo = addLeave(toRanges(missing));
    success();
    toast.show({ message: "Отпуската е записана", action: { label: "Отмени", onPress: undo } });
  };

  const own = [
    {
      kind: "leave" as const,
      title: "Отпуска",
      sf: "palm" as const,
      android: "beach_access" as const,
      color: leaveColor[scheme],
      rows: mine.leave.map((l) => ({ id: l.id, title: rangeLabel(l.startDate, l.endDate), detail: `${leaveDayCount(l)} ${leaveDayCount(l) === 1 ? "ден" : "дни"}`, leaveType: normalizeLeaveType(l.leaveType) })),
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
      sf: "birthday.cake.fill" as const,
      android: "cake" as const,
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

  // Icon-only: the label is spoken, not shown. Leave uses the suggestion green of the website's Add button.
  const labels = { note: "бележка", birthday: "рожден ден", anniversary: "годишнина", leave: "отпуска" };
  const order = ["note", "birthday", "anniversary", "leave"] as const;
  const addButtons = order.flatMap((kind) => {
    const section = own.find((s) => s.kind === kind);
    return section ? [{ ...section, label: labels[kind], color: kind === "leave" ? color("vacation") : section.color }] : [];
  });

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={[readable, { paddingHorizontal: 20, paddingTop: insets.top, paddingBottom: insets.bottom + 32 }]}
    >
      <View className="items-center">
        {/* No header bar: the back arrow shares the weekday's row, on the page ground. */}
        <View className="min-h-[44px] flex-row items-center self-stretch">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Назад"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            className="-ml-[12px] min-h-[44px] w-[44px] items-center justify-center active:opacity-50"
          >
            <Icon sf="chevron.left" android="arrow_back" color={c.primary} size={22} />
          </Pressable>
          <View testID="day-date" className="flex-1 flex-row items-center justify-center gap-stack">
            {onLeave ? <Icon sf="palm" color={leaveColor[scheme]} size={22} /> : null}
            <Text style={onLeave ? { color: leaveColor[scheme] } : undefined} className="text-center text-[22px] font-semibold text-foreground">{weekdayName(key)}</Text>
          </View>
          <View className="-mr-[12px] w-[44px]" />
        </View>
        <Text className="text-center text-[15px] text-muted-foreground">
          {monthName(key)} {parseKey(key).getFullYear()}
        </Text>
        <Numeral dayKey={key} size={56} style={onLeave ? { textAlign: "center", color: leaveColor[scheme] } : { textAlign: "center" }} />
      </View>

      {ideas.map(({ idea, missing }) => (
        <View key={(idea.vacationDates ?? []).join()} testID="day-suggestion" style={[sectionSurface(color("vacation")), lowerStripe(suggestionStripe(idea.vacationVariant, scheme))]} className="mt-inset gap-item rounded-card p-inset">
          <View className="flex-row items-start gap-item">
            <KindIcon type="vacation" size={22} />
            <View className="flex-1">
              <Text style={{ color: color("vacation") }} className="text-[17px] font-semibold">
                {kinds.vacation.label}
              </Text>
              <Text style={{ color: color("vacation") }} className="text-[15px]">
                {rangeLabel(idea.vacationDates?.[0] ?? key, idea.vacationDates?.[idea.vacationDates.length - 1] ?? key)}, {leaveIdeaSummary(idea)}
              </Text>
              {hasVariants ? (
                <Text style={{ color: color("vacation") }} className="text-[15px] font-semibold">
                  {(idea.vacationVariant ?? 0) > 0 ? "Вариант: отделно" : "Вариант: една дълга почивка"}
                </Text>
              ) : null}
            </View>
          </View>
          <Button onPress={() => saveIdea(missing)} tint={color("vacation")}>
            Запиши в моята отпуска
          </Button>
          {(() => {
            // The whole break of this variant: its leave dates and the days off beside them.
            const dates = idea.vacationDates ?? [key];
            const [start, finish] = idea.vacationRange ?? [dates[0] ?? key, dates[dates.length - 1] ?? key];
            return (
              <Button
                variant="tinted"
                tint={color("vacation")}
                accessibilityLabel={`Преглед на ${rangeLabel(start, finish)}`}
                onPress={() => router.push({ pathname: "/plan-preview", params: { start, finish, leave: dates.join(",") } })}
              >
                Преглед
              </Button>
            );
          })()}
        </View>
      ))}

      {own
        .filter((s) => s.rows.length > 0)
        .map((s) => (
          <View key={s.kind} testID={`section-${s.kind}`} style={[sectionSurface(s.color), s.kind === "leave" && leaveKind !== "paid" ? lowerStripe(leaveTypes[leaveKind].light) : null]} className="mt-item rounded-card px-inset pb-inline pt-item">
            <View className="flex-row items-center gap-stack">
              {s.kind === "leave" && leaveKind !== "paid" ? <LeaveIcon type={leaveKind} color={leaveTypes[leaveKind][scheme]} size={18} /> : <Icon sf={s.sf} android={s.android} color={s.color} size={18} />}
              <Text style={{ color: s.color }} className="text-[17px] font-semibold">
                {s.title}
              </Text>
            </View>
            {s.rows.map((r) => (
              <EntryRow key={r.id} kind={s.kind} id={r.id} title={r.title} {...(r.detail ? { detail: r.detail } : {})} {...(s.kind === "leave" ? { color: s.color } : {})} {...("leaveType" in r ? { tag: { label: leaveTypes[r.leaveType].label, color: leaveTypes[r.leaveType][scheme] } } : {})} />
            ))}
          </View>
        ))}

      {rest.length === 0 ? <Text className="mt-group text-[17px] text-muted-foreground">Обикновен ден, без празник.</Text> : null}
      {rest.map((h, i) => {
        const folk = h.type === "folk" ? getFolkHolidayDetails(h.name) : undefined;
        const text = folk?.description ?? h.description;
        const source = folk?.sourceUrl ?? h.sourceUrl;
        return (
          <View key={`${h.type}|${h.name}|${i}`} style={sectionSurface(color(h.type))} className="mt-item gap-inline rounded-card p-inset">
            <View className="flex-row items-center gap-stack">
              <KindIcon type={h.type} size={15} />
              <Text style={{ color: color(h.type) }} className="text-[13px] font-semibold">
                {kinds[h.type].label}
                {h.nonWorking ? ", неработен ден" : ""}
              </Text>
            </View>
            <Text style={{ color: color(h.type) }} className="text-[22px] font-semibold">{h.name}</Text>
            {h.namedayNames?.length ? <Text style={{ color: color(h.type) }} className="text-[17px]">Празнуват {h.namedayNames.join(", ")}</Text> : null}
            {text ? <Text style={{ color: color(h.type) }} className="text-[15px] leading-[22px]">{text}</Text> : null}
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
      <View className="flex-row gap-stack">
        {addButtons.map((b) => (
          <Pressable
            key={b.kind}
            accessibilityRole="button"
            accessibilityLabel={`Добави ${b.label}`}
            onPress={() => add(b.kind)}
            // 8-digit hex: the section's color at 15% behind its icon.
            style={{ backgroundColor: `${b.color}26` }}
            className="min-h-[52px] flex-1 items-center justify-center rounded-control active:opacity-70"
          >
            <Icon sf={b.sf} android={b.android} color={b.color} size={24} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
