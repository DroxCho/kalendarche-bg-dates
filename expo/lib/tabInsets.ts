import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

import { useIsTablet } from "./layout";
import { space } from "./theme";

/** Padding for a tab screen's scroll content: iOS tabs inset it themselves; Android and Quick view need the top, Quick view also the bar. */
export function useTabInsets() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  // The iPhone's system tabs inset the content themselves; everywhere else the screen pads for the status bar.
  const tablet = useIsTablet();
  return {
    paddingTop: (Platform.OS === "ios" && !tablet ? 0 : insets.top) + space.inset,
    paddingBottom: clearance + space.group,
  };
}
