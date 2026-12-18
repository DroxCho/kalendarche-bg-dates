import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Idea: every day is a calendar leaf, red when you rest. Motion: a leaf turning, pages slide sideways.
// Numerals and dates are set in the display serif; text in the system face.
export const display = "CormorantGaramond_700Bold";
export const displaySoft = "CormorantGaramond_600SemiBold";

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f9f7f3",
    foreground: "#2e1f1f",
    card: "#ffffff",
    cardForeground: "#2e1f1f",
    primary: "#981b34",
    primaryForeground: "#ffffff",
    secondary: "#ebe8e4",
    secondaryForeground: "#2e1f1f",
    muted: "#ebe8e4",
    mutedForeground: "#6b5c5c",
    destructive: "#c01818",
    destructiveForeground: "#ffffff",
    border: "#e3dfdc",
    input: "#ebe8e4",
  },
  dark: {
    background: "#1d1616",
    foreground: "#f5f3ef",
    card: "#2a2020",
    cardForeground: "#f5f3ef",
    primary: "#e4566f",
    primaryForeground: "#1b1212",
    secondary: "#2f2626",
    secondaryForeground: "#f5f3ef",
    muted: "#2f2626",
    mutedForeground: "#b3a6a4",
    destructive: "#ff6b61",
    destructiveForeground: "#1b1212",
    border: "#3b3030",
    input: "#2f2626",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

/** What floats or holds the main thing: a faint ring of the ink with a low shadow; a ring of white and no shadow in the dark. */
export function useDepth() {
  const scheme = useAppColorScheme();
  return scheme === "dark"
    ? { borderWidth: hairline, borderColor: "rgba(255,255,255,0.1)" }
    : {
        borderWidth: hairline,
        borderColor: "rgba(46,31,31,0.08)",
        shadowColor: "#2e1f1f",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      };
}
