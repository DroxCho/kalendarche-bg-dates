import { View, type ColorValue, type ViewProps } from "react-native";

export type GlassProps = ViewProps & {
  /** Color the glass takes; clear when unset. */
  tint?: ColorValue | undefined;
  /** The glass reacts to touch, as the system's own buttons do. */
  interactive?: boolean;
};

/** Whether this device draws Liquid Glass (iOS and iPadOS 26 and newer); callers keep their own look when it does not. */
export const hasLiquidGlass = () => false;

// Web and Android: a plain view, so callers keep their own surface.
// Glass.ios.tsx draws Liquid Glass where the system has it.
export function Glass({ tint: _tint, interactive: _interactive, ...props }: GlassProps) {
  return <View {...props} />;
}
