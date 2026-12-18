import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DateField, SegmentedControl, useNow } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { dayKey, parseKey } from "@/lib/calendar";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { addLeave, addNote, addYearly, type PersonalKind } from "@/lib/personal";

const KINDS: { label: string; value: PersonalKind }[] = [
  { label: "Отпуска", value: "leave" },
  { label: "Бележка", value: "note" },
  { label: "Рожден ден", value: "birthday" },
  { label: "Годишнина", value: "anniversary" },
];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default function AddScreen() {
  const params = useLocalSearchParams<{ kind?: string; date?: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const now = useNow("hour");
  const start = typeof params.date === "string" && DATE.test(params.date) ? parseKey(params.date) : now;
  const [kind, setKind] = useState<PersonalKind>(KINDS.some((k) => k.value === params.kind) ? (params.kind as PersonalKind) : "leave");
  const [date, setDate] = useState(start);
  const [end, setEnd] = useState(start);
  const [text, setText] = useState("");
  const [year, setYear] = useState("");
  const [error, setError] = useState("");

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
    if (kind === "leave") addLeave([{ startDate: dayKey(date), endDate: dayKey(lastDay) }]);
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
        <SegmentedControl
          options={KINDS}
          value={kind}
          onChange={(k) => {
            setKind(k);
            setError("");
          }}
        />
        <View className="rounded-card bg-card px-inset py-stack">
          <DateField label={kind === "leave" ? "От" : "Дата"} value={date} onChange={setDate} />
          {kind === "leave" ? <DateField label="До" value={lastDay} onChange={setEnd} /> : null}
        </View>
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
        <Button onPress={save}>Запиши</Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
