import { router } from "expo-router";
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
import { leavePlanColor, leavePlanText, onKind, sectionSurface, summerColor, useKindColor } from "@/lib/kinds";
import { readable, useIsTablet } from "@/lib/layout";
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
  const text = leavePlanText[scheme];
  const orange = summerColor[scheme];
  const tablet = useIsTablet();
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

  const number = (label: string, value: string, onChange: (next: string) => void, color: string) => (
    <Input
      value={value}
      onChangeText={(next) => {
        onChange(next.replace(/[^0-9]/g, ""));
        setError("");
        setPlan(null);
      }}
      accessibilityLabel={label}
      keyboardType="number-pad"
      maxLength={3}
      style={{ color }}
      className="w-[120px] bg-background text-center"
    />
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { padding: 20, paddingBottom: insets.bottom + 32, gap: 20 }]}
      >
        <View className="flex-row items-center justify-center gap-inline">
          <Icon sf="palm" color={text} size={20} />
          <Text accessibilityRole="header" style={{ color: text }} className="text-[20px] font-semibold">
            Планирай годишната си отпуска
          </Text>
        </View>
        <Text style={{ color: text }} className="text-center text-[15px]">
          Въведи колко дни отпуск ти остават и колко пазиш за лятото – ще ти покажем как да уплътниш празниците.
        </Text>

        <View className={tablet ? "flex-row gap-item" : "gap-item"}>
          <View style={sectionSurface(text)} className={`items-center gap-stack rounded-card p-inset ${tablet ? "flex-1" : ""}`}>
            <Text style={{ color: text }} className="text-[17px] font-semibold">
              Година:
            </Text>
            <View className="flex-row gap-1 self-stretch rounded-control bg-background p-1" accessibilityRole="radiogroup" accessibilityLabel="Година">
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
                    style={{ minHeight: 44, borderColor: checked ? text : "transparent", backgroundColor: checked ? `${text}26` : "transparent" }}
                    className="flex-1 items-center justify-center rounded-control border active:opacity-70"
                  >
                    <Text style={{ color: text }} className={`text-[17px] ${checked ? "font-semibold" : ""}`}>
                      {y}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={sectionSurface(text)} className={`items-center gap-stack rounded-card p-inset ${tablet ? "flex-1" : ""}`}>
            <Text style={{ color: text }} className="text-center text-[17px] font-semibold">
              Оставащи дни отпуск:
            </Text>
            {number("Оставащи дни отпуск", remaining, setRemaining, text)}
            <Text style={{ color: text }} className="text-center text-[15px] italic">
              Колко дни отпуск ти остават да ползваш.
            </Text>
          </View>
        </View>

        <View style={sectionSurface(orange)} className="items-center gap-stack rounded-card p-inset">
          <View className="flex-row items-center justify-center gap-inline">
            <Icon sf="sun.max" android="light_mode" color={orange} size={20} />
            <Text style={{ color: orange }} className="text-[17px] font-semibold">
              Запазени дни за лятото:
            </Text>
          </View>
          <Text style={{ color: orange }} className="text-center text-[15px] italic">
            Колко дни искаш да ползваш през лятото – море, планина, екскурзии. Не могат да надвишават оставащия отпуск.
          </Text>
          {number("Запазени дни за лятото", summer, setSummer, orange)}
        </View>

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
            <Text style={{ color: text }} className="flex-1 text-[17px]">За мен са важни и ученическите ваканции</Text>
          </Pressable>
          {school && `${year}-12-31` > SCHOOL_BREAKS_KNOWN_THROUGH ? (
            <Text style={{ color: text }} className="text-[13px]">Ваканциите след септември 2027 г. още не са обявени.</Text>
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
            <View testID="leave-plan-summary" style={sectionSurface(text)} className="rounded-card p-inset">
              <Text style={{ color: text }} className="text-center text-[15px]">
                Дни около празници и ваканции: <Text className="font-bold">{plan.used}</Text> · Дни за лятото:{" "}
                <Text className="font-bold">{plan.summer}</Text> · <Text className="font-bold">Неразпределени дни: {plan.left}</Text>
              </Text>
            </View>
            <Text accessibilityRole="header" style={{ color: text }} className="text-center text-[22px] font-semibold">
              План за {year}
            </Text>
            {plan.periods.length === 0 ? (
              <Text style={{ color: text }} className="text-center text-[17px]">С тези дни няма подходяща седмица около празник до края на годината.</Text>
            ) : null}
            {plan.periods.map((period) => {
              const missing = missingLeaveDates(period.leaveDates, personal.leave);
              return (
                <View key={period.leaveDates.join()} style={sectionSurface(suggestion)} className="gap-stack rounded-card p-inset">
                  <Text style={{ color: text }} className="text-[17px] font-semibold">
                    {rangeLabel(period.start, period.finish)}
                  </Text>
                  {period.variant ? (
                    <View style={{ borderColor: green, borderWidth: 1 }} className="self-start rounded-full px-[10px] py-[3px]">
                      <Text style={{ color: text }} className="text-[13px]">
                        {period.variant === "combined" ? "Вариант: една дълга почивка" : period.variant === "bridge" ? "Вариант: с ден мост" : "Вариант: отделно"}
                      </Text>
                    </View>
                  ) : null}
                  {period.school ? (
                    <View style={{ backgroundColor: green }} className="self-start rounded-full px-[10px] py-[3px]">
                      <Text style={{ color: onKind }} className="text-[13px]">
                        Ученическа ваканция
                      </Text>
                    </View>
                  ) : null}
                  <Text style={{ color: text }} className="text-[15px]">
                    {days(period.leaveDates.length)} отпуск за {period.daysOff} поредни почивни дни
                  </Text>
                  <Text style={{ color: text }} className="text-[15px]">Отпуск на: {period.leaveDates.map(dayAndMonth).join(", ")}</Text>
                  {missing.length > 0 ? (
                    <Button onPress={() => save(period)} tint={suggestion}>
                      Запиши в моята отпуска
                    </Button>
                  ) : (
                    <Text style={{ color: suggestion }} className="text-[15px] font-semibold">
                      Записано в моята отпуска
                    </Text>
                  )}
                  <Button
                    variant="tinted"
                    tint={text}
                    accessibilityLabel={`Преглед на ${rangeLabel(period.start, period.finish)}`}
                    onPress={() => router.push({ pathname: "/plan-preview", params: { start: period.start, finish: period.finish, leave: period.leaveDates.join(",") } })}
                  >
                    Преглед
                  </Button>
                </View>
              );
            })}
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
