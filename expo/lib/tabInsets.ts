import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

import { space } from "./theme";

/** Padding for a tab screen's scroll content: iOS tabs inset it themselves; Android and Quick view need the top, Quick view also the bar. */
export function useTabInsets() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
    paddingBottom: clearance + space.group + (Platform.OS === "android" ? 72 : 0),
  };
}
