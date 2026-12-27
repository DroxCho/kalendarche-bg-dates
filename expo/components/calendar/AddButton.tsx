import { router } from "expo-router";
import { Pressable, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useIsTablet } from "@/lib/layout";
import { usePersonal } from "@/lib/personal";
import { tabAction } from "@/lib/tabs";
import { space, useThemeColors } from "@/lib/theme";

import { Glass, hasLiquidGlass } from "@/components/ui/Glass";

import { Icon } from "./KindIcon";

// iOS and iPadOS 26 draw the round buttons as Liquid Glass; everywhere else they keep the app's soft fill.
const round = "h-[44px] w-[44px] items-center justify-center rounded-full";
const circle = { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" } as const;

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
  const glass = hasLiquidGlass();
  const icon = <Icon sf="plus" android="add" color={c.primary} size={22} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tabAction.title}
      onPress={() => {
        onOpen?.();
        router.push(tabAction.href);
      }}
      style={{ position: "absolute", top: insets.top + space.inset + offset, right: space.margin, borderColor: c.border }}
      className={glass ? round : `${round} border-hairline bg-secondary active:opacity-60`}
    >
      {glass ? (
        <Glass interactive style={circle}>
          {icon}
        </Glass>
      ) : (
        icon
      )}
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
  const glass = hasLiquidGlass();
  const icon = <Icon sf={account ? "person.fill" : "person"} android="person" color={c.primary} size={22} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={account ? "Профил" : "Вход"}
      onPress={() => {
        onOpen?.();
        router.push("/account");
      }}
      style={[{ borderColor: c.border }, style]}
      className={glass ? round : `${round} border-hairline bg-secondary active:opacity-60`}
    >
      {glass ? (
        <Glass interactive style={circle}>
          {icon}
        </Glass>
      ) : (
        icon
      )}
    </Pressable>
  );
}
