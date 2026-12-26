import { type AndroidSymbol, type SFSymbol, SymbolView } from "expo-symbols";
import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";

import type { HolidayType } from "@/data/bulgarianHolidays";
import { kinds, useKindColor } from "@/lib/kinds";
import type { LeaveType } from "@/lib/leave";
import { symbolProps } from "@/lib/symbols";

/** The website's palm tree for leave; neither SF Symbols nor Material Symbols has one. */
export type AppSymbol = SFSymbol | "palm";

const PALM = [
  "M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4",
  "M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3",
  "M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35",
  "M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14",
];
/** The website's hospital cross for sick leave. */
const CROSS = ["M4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4a1 1 0 0 1 1-1h4a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-4a1 1 0 0 1-1-1V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4a1 1 0 0 1-1 1z"];

/** A line icon; `outline` traces it with a wider stroke underneath so a colored icon stays readable on a colored bar. */
function Lines({ paths, color, size, outline }: { paths: string[]; color: ColorValue; size: number; outline?: ColorValue | undefined }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {outline ? paths.map((d) => <Path key={`o${d}`} d={d} stroke={outline} strokeWidth={5} />) : null}
      {paths.map((d) => (
        <Path key={d} d={d} stroke={color} strokeWidth={2} />
      ))}
    </Svg>
  );
}

function Palm({ color, size }: { color: ColorValue; size: number }) {
  return <Lines paths={PALM} color={color} size={size} />;
}

/** Icon of saved leave by its kind, as on the website: a cross for sick leave, the palm otherwise. */
export function LeaveIcon({ type, color, size = 18, outline }: { type: LeaveType; color: ColorValue; size?: number; outline?: ColorValue }) {
  return <Lines paths={type === "sick" ? CROSS : PALM} color={color} size={size} outline={outline} />;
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
