import { router } from "expo-router";
import { Pressable } from "react-native";

import { useIsTablet } from "@/lib/layout";
import { tabAction } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

import { Icon } from "./KindIcon";

/** The "+" that opens a new entry, in the top right corner of a tab's title row on phones. */
export function AddButton() {
  const c = useThemeColors();
  // On tablets the same action is a tab beside Search.
  if (useIsTablet()) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tabAction.title}
      onPress={() => router.push(tabAction.href)}
      className="h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-60"
    >
      <Icon sf="plus" android="add" color={c.primary} size={22} />
    </Pressable>
  );
}
