import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";

import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Glass, hasLiquidGlass } from "./Glass";
import { Text } from "./Text";

interface ButtonProps extends Omit<PressableProps, "style"> {
  // Never a function: NativeWind drops one on the phone.
  style?: StyleProp<ViewStyle>;
  // Use tinted for secondary actions, not outline.
  variant?: "default" | "tinted" | "ghost";
  /** The section's own color in place of the app's wine red, as the website colors each section's buttons. */
  tint?: string;
  children: string;
}

const baseStyles = "min-h-[44px] items-center justify-center rounded-control px-4 py-3";

// Tinted pressed state stops at 18% in dark mode: the label falls under 4.5:1 on a card beyond that.
const variantStyles = {
  default: "bg-primary active:bg-primary/90",
  tinted: "bg-primary/15 active:bg-primary/20 dark:active:bg-primary/[0.18]",
  ghost: "active:bg-secondary",
};

const textVariantStyles = {
  default: "font-semibold text-primary-foreground",
  tinted: "font-semibold text-primary",
  ghost: "text-primary",
};

// A 6-digit hex at 15%, the same wash the tinted variant uses elsewhere; other color formats stay clear glass.
const toned = (color: string) => (/^#[0-9a-f]{6}$/i.test(color) ? `${color}26` : undefined);

export function Button({ variant = "default", tint, children, className, style, ...props }: ButtonProps) {
  // 8-digit hex: the tint at 15% behind a tinted label, solid behind a default one.
  const fill = tint && variant !== "ghost" ? { backgroundColor: variant === "tinted" ? `${tint}26` : tint } : undefined;
  const colors = useThemeColors();
  // iOS and iPadOS 26: the system's Liquid Glass capsule, filled with the color for a main action and lightly toned for a
  // secondary one. The press feedback is the glass's own; opacity on the button would make the glass disappear.
  if (hasLiquidGlass() && variant !== "ghost") {
    const accent = tint ?? colors.primary;
    return (
      <Pressable accessibilityRole="button" className={cn("min-h-[44px]", className)} style={style} {...props}>
        <Glass
          interactive={!props.disabled}
          tint={variant === "default" ? accent : toned(accent)}
          style={{ flexGrow: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, paddingHorizontal: 16, paddingVertical: 12 }}
        >
          <Text className={textVariantStyles[variant]} style={tint && variant !== "default" ? { color: tint } : undefined}>
            {children}
          </Text>
        </Glass>
      </Pressable>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      className={cn(baseStyles, variantStyles[variant], tint && "active:opacity-70", className)}
      style={[fill, style]}
      {...props}
    >
      <Text className={textVariantStyles[variant]} style={tint && variant !== "default" ? { color: tint } : undefined}>
        {children}
      </Text>
    </Pressable>
  );
}
