import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/calendar/KindIcon";
import { DateField, useNow } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { dayKey, parseKey } from "@/lib/calendar";
import { success } from "@/lib/haptics";
import { leaveTypes, personalColors, useKindColor } from "@/lib/kinds";
import { readable, TABLET_WIDTH } from "@/lib/layout";
import { LEAVE_TYPES, type LeaveType } from "@/lib/leave";
import { addLeave, addNote, addYearly, type PersonalKind } from "@/lib/personal";
import { useAppColorScheme } from "@/lib/theme";

// Same order, icons and colors as the "Добави за този ден" buttons on the day screen.
const KINDS = [
  { label: "Бележка", value: "note", sf: "note.text", android: "sticky_note_2" },
  { label: "Рожден ден", value: "birthday", sf: "birthday.cake.fill", android: "cake" },
  { label: "Годишнина", value: "anniversary", sf: "heart.fill", android: "favorite" },
  { label: "Отпуска", value: "leave", sf: "palm", android: "beach_access" },
] as const satisfies readonly { label: string; value: PersonalKind; sf: string; android: string }[];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default function AddScreen() {
  const params = useLocalSearchParams<{ kind?: string; date?: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const now = useNow("hour");
  const start = typeof params.date === "string" && DATE.test(params.date) ? parseKey(params.date) : now;
  const [kind, setKind] = useState<PersonalKind>(KINDS.some((k) => k.value === params.kind) ? (params.kind as PersonalKind) : "note");
  const [date, setDate] = useState(start);
  const [end, setEnd] = useState(start);
  const [text, setText] = useState("");
  const [year, setYear] = useState("");
  const [leaveType, setLeaveType] = useState<LeaveType>("paid");
  const [error, setError] = useState("");

  const scheme = useAppColorScheme();
  const kindColor = useKindColor();
  const green = kindColor("vacation");
  const tabColor = (k: PersonalKind) => (k === "leave" ? green : personalColors[k][scheme]);
  // A phone is too narrow for icon and name side by side in four tabs: there the icon sits above the name.
  const wide = useWindowDimensions().width >= TABLET_WIDTH;

  const yearly = kind === "birthday" || kind === "anniversary";
  const lastDay = end < date ? date : end;

  const save = () => {
    const value = text.trim();
    if (kind !== "leave" && !value) {
      setError(kind === "note" ? "Напиши бележката." : "Напиши име.");
      return;
    }
    const born = year.trim() ? Number(year.trim()) : undefined;
    if (yearly && born !== undefined && (!Number.isInteger(born) || born < 1900 || born > date.getFullYear())) {
      setError("Годината трябва да е между 1900 и тази на датата.");
      return;
    }
    if (kind === "leave") addLeave([{ startDate: dayKey(date), endDate: dayKey(lastDay), leaveType }]);
    else if (kind === "note") addNote(dayKey(date), value.slice(0, 500));
    else addYearly(kind, { name: value.slice(0, 100), month: date.getMonth() + 1, day: date.getDate(), ...(born ? { year: born } : {}) });
    success();
    toast.show({ message: "Записано" });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }]}
      >
        <View className="flex-row gap-1 rounded-control bg-muted p-1" accessibilityRole="tablist">
          {KINDS.map((k) => {
            const selected = k.value === kind;
            const tint = tabColor(k.value);
            return (
              <Pressable
                key={k.value}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => {
                  setKind(k.value);
                  setError("");
                }}
                style={{ minHeight: 44, borderColor: selected ? tint : "transparent", backgroundColor: selected ? `${tint}26` : "transparent" }}
                className={`flex-1 items-center justify-center gap-1 rounded-control border px-1 py-1.5 active:opacity-70 ${wide ? "flex-row gap-2" : ""}`}
              >
                <Icon sf={k.sf} android={k.android} color={tint} size={18} />
                <Text numberOfLines={1} style={{ color: tint }} className={`text-[13px] ${selected ? "font-semibold" : ""}`}>
                  {k.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View className="rounded-card bg-card px-inset py-stack">
          <DateField label={kind === "leave" ? "От" : "Дата"} value={date} onChange={setDate} />
          {kind === "leave" ? <DateField label="До" value={lastDay} onChange={setEnd} /> : null}
        </View>
        {kind === "leave" ? (
          <View className="flex-row flex-wrap gap-x-item" accessibilityRole="radiogroup" accessibilityLabel="Вид отпуск">
            {LEAVE_TYPES.map((type) => {
              const checked = type === leaveType;
              const tint = leaveTypes[type][scheme];
              return (
                <Pressable
                  key={type}
                  accessibilityRole="radio"
                  aria-checked={checked}
                  onPress={() => setLeaveType(type)}
                  className="min-h-[44px] flex-row items-center gap-stack active:opacity-60"
                >
                  <View style={{ borderColor: tint }} className="h-[20px] w-[20px] items-center justify-center rounded-full border-2">
                    {checked ? <View style={{ backgroundColor: tint }} className="h-[10px] w-[10px] rounded-full" /> : null}
                  </View>
                  <Text style={{ color: tint }} className="text-[15px]">
                    {leaveTypes[type].label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        {kind !== "leave" ? (
          <Input
            value={text}
            onChangeText={(t) => {
              setText(t);
              setError("");
            }}
            placeholder={kind === "note" ? "Бележка за деня" : kind === "birthday" ? "Чий рожден ден е" : "Какво се отбелязва"}
            accessibilityLabel={kind === "note" ? "Бележка" : "Име"}
            multiline={kind === "note"}
            maxLength={kind === "note" ? 500 : 100}
          />
        ) : null}
        {yearly ? (
          <Input
            value={year}
            onChangeText={(t) => {
              setYear(t.replace(/[^0-9]/g, ""));
              setError("");
            }}
            placeholder="Година, ако я знаеш"
            accessibilityLabel="Година"
            keyboardType="number-pad"
            maxLength={4}
          />
        ) : null}
        {error ? <Text className="text-[15px] text-destructive">{error}</Text> : null}
        {/* As on the website: the save button takes the color of the chosen kind of leave. */}
        <Button testID="save-entry" onPress={save} tint={kind === "leave" && leaveType !== "paid" ? leaveTypes[leaveType].light : green}>
          Запиши
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
