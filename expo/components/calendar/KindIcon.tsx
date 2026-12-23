import { type AndroidSymbol, type SFSymbol, SymbolView } from "expo-symbols";
import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";

import type { HolidayType } from "@/data/bulgarianHolidays";
import { kinds, useKindColor } from "@/lib/kinds";
import { symbolProps } from "@/lib/symbols";

/** The website's palm tree for leave; neither SF Symbols nor Material Symbols has one. */
export type AppSymbol = SFSymbol | "palm";

function Palm({ color, size }: { color: ColorValue; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4" />
      <Path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3" />
      <Path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35" />
      <Path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14" />
    </Svg>
  );
}

export function Icon({ sf, android, color, size = 18 }: { sf: AppSymbol; android?: AndroidSymbol; color: ColorValue; size?: number }) {
  if (sf === "palm") return <Palm color={color} size={size} />;
  return <SymbolView {...symbolProps(sf, android ? { android } : {})} size={size} tintColor={color} />;
}

/** The holiday's kind as its symbol in its own hue, the same everywhere a holiday is named. */
export function KindIcon({ type, size = 18 }: { type: HolidayType; size?: number }) {
  const color = useKindColor();
  return <Icon sf={kinds[type].sf} android={kinds[type].android} color={color(type)} size={size} />;
}
