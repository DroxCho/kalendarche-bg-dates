import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { View } from "react-native";

import { useAppColorScheme } from "@/lib/theme";

import type { GlassProps } from "./Glass";

export const hasLiquidGlass = () => isLiquidGlassAvailable();

// Follows the app's own appearance, not only the system's. Never put it under an ancestor with opacity below 1: the glass disappears.
export function Glass({ tint, interactive, ...props }: GlassProps) {
  const scheme = useAppColorScheme();
  if (!isLiquidGlassAvailable()) return <View {...props} />;
  return <GlassView colorScheme={scheme} isInteractive={interactive ?? false} {...(tint ? { tintColor: tint } : null)} {...props} />;
}
