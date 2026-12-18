import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Text, View } from "react-native";

import { DayRow } from "@/components/calendar/DayRow";
import { useNow } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { dayKey, parseKey, search } from "@/lib/calendar";
import { readable } from "@/lib/layout";
import { useTabInsets } from "@/lib/tabInsets";
import { display, useThemeColors } from "@/lib/theme";

export default function SearchScreen() {
  const c = useThemeColors();
  const pad = useTabInsets();
  const today = dayKey(useNow("hour"));
  const [query, setQuery] = useState("");
  const hits = useMemo(() => search(query, today), [query, today]);
  const asked = query.trim().length >= 2;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        data={hits}
        keyExtractor={(h) => `${h.key}|${h.holiday.name}`}
        contentContainerStyle={[readable, pad]}
        ListHeaderComponent={
          <View className="gap-item px-margin pb-item">
            <Text accessibilityRole="header" style={{ fontFamily: display, fontSize: 34, lineHeight: 40, color: c.foreground }}>
              Търсене
            </Text>
            <Input
              value={query}
              onChangeText={setQuery}
              placeholder="Име, празник или дата"
              accessibilityLabel="Търси име, празник или дата"
              autoCorrect={false}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
          </View>
        }
        ListEmptyComponent={
          <Text className="px-margin pt-stack text-[15px] text-muted-foreground">
            {asked ? "Няма намерен празник. Опитай с друго изписване или с дата като 24.05." : "Напиши име, за да видиш кога е именният ден, например Никола, или дата като 6.05."}
          </Text>
        }
        ItemSeparatorComponent={() => <View style={{ marginLeft: 88, backgroundColor: c.border }} className="h-hairline" />}
        renderItem={({ item }) => (
          <DayRow
            dayKey={item.key}
            holidays={[item.holiday]}
            showMonth
            detail={`${parseKey(item.key).getFullYear()} г.${item.names.length ? `, ${item.names.slice(0, 4).join(", ")}` : ""}`}
          />
        )}
      />
    </KeyboardAvoidingView>
  );
}
