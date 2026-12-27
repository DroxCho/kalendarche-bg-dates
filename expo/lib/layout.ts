import { useWindowDimensions, type ViewStyle } from "react-native";

import { space } from "./theme";

/** The widest a column of text and controls reads well, in points. */
export const READABLE_WIDTH = 640;

/**
 * Keeps a screen's content in one readable, centred column on tablets, foldables and landscape phones. Spread it
 * into a scroll view's `contentContainerStyle` (or a screen's content view); grounds, scenes and full-bleed art stay
 * outside it and run edge to edge.
 */
export const readable: ViewStyle = { width: "100%", maxWidth: READABLE_WIDTH, alignSelf: "center" };

/** Tablet-size windows: there the "+" for a new entry is a tab beside Search, not a button in the title row. */
export const TABLET_WIDTH = 600;
export const useIsTablet = () => useWindowDimensions().width >= TABLET_WIDTH;

/**
 * How many columns of at least `minWidth` fit the window, for grids that should grow on wide screens
 * (`numColumns={columns}`, `key={columns}` on a FlatList). `width` is each column's width inside the page margins.
 */
export function useColumns(minWidth: number, gap: number = space.item, margin: number = space.margin) {
  const { width } = useWindowDimensions();
  const inner = width - margin * 2;
  const columns = Math.max(1, Math.floor((inner + gap) / (minWidth + gap)));
  return { columns, width: (inner - gap * (columns - 1)) / columns };
}

/** Landscape tablets and wider: there a week is seven columns side by side, as on the website. */
export const WIDE_WIDTH = 900;
export const useIsWide = () => useWindowDimensions().width >= WIDE_WIDTH;
