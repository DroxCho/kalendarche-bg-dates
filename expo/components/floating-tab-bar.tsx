import { useIsTablet } from "@/lib/layout";

import { useFloatingTabBarClearance } from "./floating-tab-bar-view";

export { FloatingTabBar } from "./floating-tab-bar-view";

/** Bottom space a tab screen's scroll content needs to clear the tab bar: phones use the system bar, which insets content itself; tablets use the app's own floating bar. */
export function useTabBarClearance(): number {
  const floating = useFloatingTabBarClearance();
  return useIsTablet() ? floating : 0;
}
