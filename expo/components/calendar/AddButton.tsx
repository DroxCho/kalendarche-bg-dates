import { router } from "expo-router";
import { Pressable, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useIsTablet } from "@/lib/layout";
import { usePersonal } from "@/lib/personal";
import { tabAction } from "@/lib/tabs";
import { space, useThemeColors } from "@/lib/theme";

import { Icon } from "./KindIcon";

/** Room in a tab's title row for the "+" that {@link FloatingAddButton} pins over it, so the title never runs under the button. */
export function AddButton() {
  if (useIsTablet()) return null;
  return <View className="h-[44px] w-[44px]" />;
}

/**
 * The "+" that opens a new entry on phones: pinned to the screen's top right corner, above the scrolling content.
 * Render it last in the screen's root view; `offset` lines it up with that screen's title row.
 */
export function FloatingAddButton({ offset = 0, onOpen }: { offset?: number; onOpen?: () => void }) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  // On tablets the same action is a tab beside Search.
  if (useIsTablet()) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tabAction.title}
      onPress={() => {
        onOpen?.();
        router.push(tabAction.href);
      }}
      style={{ position: "absolute", top: insets.top + space.inset + offset, right: space.margin, borderColor: c.border }}
      className="h-[44px] w-[44px] items-center justify-center rounded-full border-hairline bg-secondary active:opacity-60"
    >
      <Icon sf="plus" android="add" color={c.primary} size={22} />
    </Pressable>
  );
}

/**
 * Sign-in (or the profile, once signed in) on phones: sits at the left of a tab's title row, mirroring the "+",
 * and scrolls away with the title instead of staying pinned.
 */
export function AccountButton({ onOpen, style }: { onOpen?: () => void; style?: ViewStyle }) {
  const c = useThemeColors();
  const { account } = usePersonal();
  // On tablets sign-in stays in the row under the "Моите записи" title.
  if (useIsTablet()) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={account ? "Профил" : "Вход"}
      onPress={() => {
        onOpen?.();
        router.push("/account");
      }}
      style={[{ borderColor: c.border }, style]}
      className="h-[44px] w-[44px] items-center justify-center rounded-full border-hairline bg-secondary active:opacity-60"
    >
      <Icon sf={account ? "person.fill" : "person"} android="person" color={c.primary} size={22} />
    </Pressable>
  );
}
