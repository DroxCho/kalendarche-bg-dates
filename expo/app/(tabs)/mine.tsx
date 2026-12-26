import { router } from "expo-router";
import { Pressable, SectionList, Text, View } from "react-native";

import { EntryRow } from "@/components/calendar/EntryRow";
import { Icon } from "@/components/calendar/KindIcon";
import { useNow } from "@/components/native";
import { AccountButton, AddButton, FloatingAddButton } from "@/components/calendar/AddButton";
import { Button } from "@/components/ui/Button";
import { dayAndMonth, dayKey, longDate, rangeLabel } from "@/lib/calendar";
import { leaveColor, leavePlanColor, leaveTypes, personalColors, sectionSurface, useKindColor } from "@/lib/kinds";
import { readable, useIsTablet } from "@/lib/layout";
import { type LeaveType, normalizeLeaveType } from "@/lib/leave";
import { leaveDayCount, type PersonalKind, usePersonal, type YearlyEntry } from "@/lib/personal";
import { useTabInsets } from "@/lib/tabInsets";
import { display, useAppColorScheme, useThemeColors } from "@/lib/theme";

type Row = { kind: PersonalKind; id: string; title: string; detail?: string; date: string; leaveType?: LeaveType };

const two = (n: number) => String(n).padStart(2, "0");

/** The next time a yearly date comes round, today included. */
function nextOccurrence(e: YearlyEntry, today: string) {
  const year = Number(today.slice(0, 4));
  const thisYear = `${year}-${two(e.month)}-${two(e.day)}`;
  return thisYear >= today ? thisYear : `${year + 1}-${two(e.month)}-${two(e.day)}`;
}

export default function MineScreen() {
  const c = useThemeColors();
  const tablet = useIsTablet();
  const scheme = useAppColorScheme();
  const kindColor = useKindColor();
  const pad = useTabInsets();
  const p = usePersonal();
  const today = dayKey(useNow("hour"));

  const yearly = (kind: "birthday" | "anniversary", list: YearlyEntry[]): Row[] =>
    list
      .map((e) => {
        const date = nextOccurrence(e, today);
        const years = e.year ? Number(date.slice(0, 4)) - e.year : null;
        return { kind, id: e.id, title: e.name, detail: `${dayAndMonth(date)}${years ? `, ${years} г.` : ""}`, date };
      })
      .sort((a, b) => a.date.localeCompare(b.date));

  const sections = [
    {
      title: "Отпуска",
      sf: "palm" as const,
      android: "beach_access" as const,
      color: leaveColor[scheme],
      data: [...p.leave]
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .map<Row>((l) => ({ kind: "leave", id: l.id, title: rangeLabel(l.startDate, l.endDate), detail: `${leaveDayCount(l)} ${leaveDayCount(l) === 1 ? "ден" : "дни"}, ${l.startDate.slice(0, 4)} г.`, date: l.startDate, leaveType: normalizeLeaveType(l.leaveType) })),
    },
    { title: "Рождени дни", sf: "birthday.cake.fill" as const, android: "cake" as const, color: personalColors.birthday[scheme], data: yearly("birthday", p.birthdays) },
    { title: "Годишнини и събития", sf: "heart.fill" as const, android: "favorite" as const, color: personalColors.anniversary[scheme], data: yearly("anniversary", p.anniversaries) },
    {
      title: "Бележки",
      sf: "note.text" as const,
      android: "sticky_note_2" as const,
      color: personalColors.note[scheme],
      data: [...p.notes].sort((a, b) => a.date.localeCompare(b.date)).map<Row>((n) => ({ kind: "note", id: n.id, title: n.text, detail: longDate(n.date), date: n.date })),
    },
  ].filter((s) => s.data.length > 0);

  return (
    <View className="flex-1 bg-background">
      <SectionList
        contentInsetAdjustmentBehavior="automatic"
        sections={sections}
        keyExtractor={(r) => `${r.kind}-${r.id}`}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={[readable, pad, { paddingHorizontal: 20 }]}
        ListHeaderComponent={
          <View>
            <View className="flex-row items-center gap-stack">
              <AccountButton style={{ top: -2 }} />
              <Text accessibilityRole="header" style={{ fontFamily: display, fontSize: tablet ? 34 : 30, lineHeight: 40, color: c.foreground }} className={tablet ? "flex-1" : "flex-1 text-center"}>
                Моите записи
              </Text>
              <AddButton />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={p.account ? "Профил" : "Вход в профила"}
              onPress={() => router.push("/account")}
              className="mt-inline min-h-[44px] flex-row items-center gap-stack active:opacity-60"
            >
              <Text className="flex-1 text-[15px] text-muted-foreground">
                {p.account ? "Общи със сайта, в твоя профил." : "Пазят се на този телефон. Влез, за да ги виждаш и в сайта."}
              </Text>
              <Text style={{ color: c.primary }} className="text-[15px] font-semibold">
                {p.account ? "Профил" : "Вход"}
              </Text>
            </Pressable>
            <Button onPress={() => router.push("/plan")} tint={leavePlanColor[scheme]} className="mt-stack">
              Планирай годишната си отпуска
            </Button>
          </View>
        }
        ListEmptyComponent={
          p.ready ? (
            <View className="mt-group gap-item">
              <Text className="text-[17px] text-foreground">Тук ще се подредят твоята отпуска, рождените дни, годишнините и бележките.</Text>
              <Button onPress={() => router.push("/add")} tint={kindColor("vacation")}>
                Добави първия запис
              </Button>
            </View>
          ) : (
            <View className="mt-group gap-item">
              <View className="h-[20px] w-2/3 rounded-control bg-muted" />
              <View className="h-[20px] w-1/2 rounded-control bg-muted" />
            </View>
          )
        }
        renderSectionHeader={({ section }) => (
          <View className="mt-group flex-row items-center gap-stack pb-stack">
            <Icon sf={section.sf} android={section.android} color={section.color} size={18} />
            <Text style={{ color: section.color }} className="text-[17px] font-semibold">
              {section.title}
            </Text>
          </View>
        )}
        ItemSeparatorComponent={() => <View className="h-[8px]" />}
        renderItem={({ item, section }) => (
          <View style={sectionSurface(section.color)} className="rounded-card pl-item">
            <EntryRow
              kind={item.kind}
              id={item.id}
              title={item.title}
              {...(item.detail ? { detail: item.detail } : {})}
              {...(item.kind === "leave" ? { color: section.color } : {})}
              {...(item.leaveType ? { tag: { label: leaveTypes[item.leaveType].label, color: leaveTypes[item.leaveType][scheme] } } : {})}
              onPress={() => router.push({ pathname: "/day/[date]", params: { date: item.date } })}
            />
          </View>
        )}
      />
      <FloatingAddButton offset={-2} />
    </View>
  );
}
