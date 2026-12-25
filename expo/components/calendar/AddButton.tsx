import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useIsTablet } from "@/lib/layout";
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
