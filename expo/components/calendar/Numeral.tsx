import { Text, type TextProps } from "react-native";

import { isRestDay } from "@/lib/calendar";
import { display, useThemeColors } from "@/lib/theme";

/** The day's number as a wall calendar prints it: red when you rest, ink when you work. */
export function Numeral({ dayKey, size, style, ...rest }: { dayKey: string; size: number } & TextProps) {
  const c = useThemeColors();
  return (
    <Text
      {...rest}
      style={[
        { fontFamily: display, fontSize: size, lineHeight: Math.round(size * 1.16), color: isRestDay(dayKey) ? c.primary : c.foreground, fontVariant: ["lining-nums"] },
        style,
      ]}
    >
      {Number(dayKey.slice(8, 10))}
    </Text>
  );
}
