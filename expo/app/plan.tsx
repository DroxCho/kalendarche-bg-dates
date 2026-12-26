import { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/calendar/KindIcon";
import { useNow } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { planLeave, type LeavePlan, type LeavePlanPeriod } from "@/data/leavePlan";
import { SCHOOL_BREAKS, SCHOOL_BREAKS_KNOWN_THROUGH } from "@/data/schoolHolidays";
import { allHolidays, dayAndMonth, dayKey, rangeLabel } from "@/lib/calendar";
import { success } from "@/lib/haptics";
import { leavePlanColor, onKind, sectionSurface, useKindColor } from "@/lib/kinds";
import { readable } from "@/lib/layout";
import { missingLeaveDates, toRanges } from "@/lib/leave";
import { addLeave, usePersonal } from "@/lib/personal";
import { useAppColorScheme } from "@/lib/theme";

// The years the calendar covers in full.
const YEARS = [2026, 2027] as const;
const wholeNumber = (value: string) => (/^\d{1,3}$/.test(value.trim()) ? Number(value) : null);
const days = (n: number) => `${n} ${n === 1 ? "ден" : "дни"}`;

export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const scheme = useAppColorScheme();
  const green = leavePlanColor[scheme];
  const suggestion = useKindColor()("vacation");
  const personal = usePersonal();
  const today = dayKey(useNow("hour"));
  const thisYear = Number(today.slice(0, 4));
  const [year, setYear] = useState<number>(YEARS.find((y) => y === thisYear) ?? YEARS[0]);
  const [remaining, setRemaining] = useState("20");
  const [summer, setSummer] = useState("0");
  const [school, setSchool] = useState(true);
  const [error, setError] = useState("");
  const [plan, setPlan] = useState<LeavePlan | null>(null);
  const holidays = useMemo(() => allHolidays(), []);

  const calculate = () => {
    const left = wholeNumber(remaining);
    const kept = wholeNumber(summer);
    setPlan(null);
    if (left === null || kept === null) return setError("Въведи цели числа от 0 нагоре.");
    if (kept > left) return setError("Запазените за лятото дни не могат да надвишават оставащия отпуск.");
    setError("");
    setPlan(planLeave(holidays, { year, remaining: left, summer: kept, from: today, ...(school ? { school: SCHOOL_BREAKS } : {}) }));
  };

  const save = (period: LeavePlanPeriod) => {
    const undo = addLeave(toRanges(missingLeaveDates(period.leaveDates, personal.leave)));
    success();
    toast.show({ message: "Отпуската е записана", action: { label: "Отмени", onPress: undo } });
  };

  const field = (label: string, hint: string, value: string, onChange: (text: string) => void) => (
    <View className="gap-stack">
      <Text className="text-[17px] font-semibold text-foreground">{label}</Text>
      <Text className="text-[15px] text-muted-foreground">{hint}</Text>
      <Input
        value={value}
        onChangeText={(text) => {
          onChange(text.replace(/[^0-9]/g, ""));
          setError("");
          setPlan(null);
        }}
        accessibilityLabel={label}
        keyboardType="number-pad"
        maxLength={3}
        className="w-[120px] text-center"
      />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { padding: 20, paddingBottom: insets.bottom + 32, gap: 20 }]}
      >
        <Text className="text-[15px] text-muted-foreground">
          Въведи колко дни отпуск ти остават и колко пазиш за лятото – ще ти покажем как да уплътниш празниците.
        </Text>

        <View className="gap-stack">
          <Text className="text-[17px] font-semibold text-foreground">Година</Text>
          <View className="flex-row gap-1 rounded-control bg-muted p-1" accessibilityRole="radiogroup" accessibilityLabel="Година">
            {YEARS.map((y) => {
              const checked = y === year;
              return (
                <Pressable
                  key={y}
                  accessibilityRole="radio"
                  aria-checked={checked}
                  onPress={() => {
                    setYear(y);
                    setPlan(null);
                  }}
                  style={{ minHeight: 44, borderColor: checked ? green : "transparent", backgroundColor: checked ? `${green}26` : "transparent" }}
                  className="flex-1 items-center justify-center rounded-control border active:opacity-70"
                >
                  <Text style={{ color: green }} className={`text-[17px] ${checked ? "font-semibold" : ""}`}>
                    {y}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {field("Оставащи дни отпуск", "Колко дни отпуск ти остават да ползваш.", remaining, setRemaining)}
        {field("Запазени дни за лятото", "Колко дни искаш да ползваш през лятото – море, планина, екскурзии. Не могат да надвишават оставащия отпуск.", summer, setSummer)}

        <View>
          <Pressable
            accessibilityRole="checkbox"
            aria-checked={school}
            onPress={() => {
              setSchool(!school);
              setPlan(null);
            }}
            className="min-h-[44px] flex-row items-center gap-item active:opacity-60"
          >
            <View
              style={{ borderColor: green, backgroundColor: school ? green : "transparent" }}
              className="h-[24px] w-[24px] items-center justify-center rounded-[6px] border-2"
            >
              {school ? <Icon sf="checkmark" android="check" color={onKind} size={14} /> : null}
            </View>
            <Text className="flex-1 text-[17px] text-foreground">За мен са важни и ученическите ваканции</Text>
          </Pressable>
          {school && `${year}-12-31` > SCHOOL_BREAKS_KNOWN_THROUGH ? (
            <Text className="text-[13px] text-muted-foreground">Ваканциите след септември 2027 г. още не са обявени.</Text>
          ) : null}
        </View>

        {error ? (
          <Text accessibilityRole="alert" className="text-[15px] text-destructive">
            {error}
          </Text>
        ) : null}

        <Button onPress={calculate} tint={green}>
          Изчисляване
        </Button>

        {plan ? (
          <View testID="leave-plan-result" className="mt-item gap-item">
            <Text accessibilityRole="header" className="text-[22px] font-semibold text-foreground">
              План за {year}
            </Text>
            {plan.periods.length === 0 ? (
              <Text className="text-[17px] text-muted-foreground">С тези дни няма подходяща седмица около празник до края на годината.</Text>
            ) : null}
            {plan.periods.map((period) => {
              const missing = missingLeaveDates(period.leaveDates, personal.leave);
              return (
                <View key={period.start} style={sectionSurface(suggestion)} className="gap-stack rounded-card p-inset">
                  <Text style={{ color: suggestion }} className="text-[17px] font-semibold">
                    {rangeLabel(period.start, period.finish)}
                  </Text>
                  {period.school ? (
                    <Text style={{ color: green }} className="text-[15px] font-semibold">
                      Ученическа ваканция
                    </Text>
                  ) : null}
                  <Text style={{ color: suggestion }} className="text-[15px]">
                    {days(period.leaveDates.length)} отпуск за {period.daysOff} поредни почивни дни
                  </Text>
                  <Text className="text-[15px] text-foreground">Отпуск на: {period.leaveDates.map(dayAndMonth).join(", ")}</Text>
                  {missing.length > 0 ? (
                    <Button onPress={() => save(period)} tint={suggestion}>
                      Запиши в моята отпуска
                    </Button>
                  ) : (
                    <Text style={{ color: suggestion }} className="text-[15px] font-semibold">
                      Записано в моята отпуска
                    </Text>
                  )}
                </View>
              );
            })}
            <View className="gap-inline">
              <Text className="text-[15px] text-foreground">Около празници и ваканции: {days(plan.used)}</Text>
              <Text className="text-[15px] text-foreground">За лятото: {days(plan.summer)}</Text>
              <Text className="text-[15px] text-foreground">Неразпределени: {days(plan.left)}</Text>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
