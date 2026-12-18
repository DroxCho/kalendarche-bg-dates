import { type AndroidSymbol, type SFSymbol, SymbolView } from "expo-symbols";
import type { ColorValue } from "react-native";

import type { HolidayType } from "@/data/bulgarianHolidays";
import { kinds, useKindColor } from "@/lib/kinds";
import { symbolProps } from "@/lib/symbols";

export function Icon({ sf, android, color, size = 18 }: { sf: SFSymbol; android?: AndroidSymbol; color: ColorValue; size?: number }) {
  return <SymbolView {...symbolProps(sf, android ? { android } : {})} size={size} tintColor={color} />;
}

/** The holiday's kind as its symbol in its own hue, the same everywhere a holiday is named. */
export function KindIcon({ type, size = 18 }: { type: HolidayType; size?: number }) {
  const color = useKindColor();
  return <Icon sf={kinds[type].sf} android={kinds[type].android} color={color(type)} size={size} />;
}
