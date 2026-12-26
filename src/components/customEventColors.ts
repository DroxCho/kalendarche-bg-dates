import type { CustomEventColor, LeaveType } from '@/hooks/useCustomEvents';

export const CUSTOM_EVENT_COLORS: Record<CustomEventColor, { bar: string; chip: string }> = {
  blue: { bar: 'bg-blue-500', chip: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200' },
  green: { bar: 'bg-green-500', chip: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200' },
  purple: { bar: 'bg-purple-500', chip: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200' },
  orange: { bar: 'bg-orange-500', chip: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200' },
  red: { bar: 'bg-red-500', chip: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200' },
};

/** Lower stripe on a saved-leave bar naming its type; paid annual leave keeps the plain bar. Drawn inside the bar, so its height is unchanged. */
export const LEAVE_TYPE_STRIPE: Record<LeaveType, string> = {
  paid: '',
  sick: 'shadow-[inset_0_-5px_0_0_var(--color-purple-600)]',
  unpaid: 'shadow-[inset_0_-5px_0_0_var(--color-red-600)]',
};

/** Lower stripe naming a shorter alternative inside a long leave suggestion: first yellow, second turquoise, then colours the calendar uses nowhere else. The long break keeps the plain bar. */
const SUGGESTION_VARIANT_STRIPES = [
  { full: 'shadow-[inset_0_-5px_0_0_var(--color-yellow-400)]', compact: 'shadow-[inset_0_-3px_0_0_var(--color-yellow-400)]' },
  { full: 'shadow-[inset_0_-5px_0_0_var(--color-cyan-300)]', compact: 'shadow-[inset_0_-3px_0_0_var(--color-cyan-300)]' },
  { full: 'shadow-[inset_0_-5px_0_0_var(--color-pink-400)]', compact: 'shadow-[inset_0_-3px_0_0_var(--color-pink-400)]' },
  { full: 'shadow-[inset_0_-5px_0_0_var(--color-lime-300)]', compact: 'shadow-[inset_0_-3px_0_0_var(--color-lime-300)]' },
  { full: 'shadow-[inset_0_-5px_0_0_var(--color-indigo-300)]', compact: 'shadow-[inset_0_-3px_0_0_var(--color-indigo-300)]' },
] as const;

export function suggestionVariantStripe(variant: number | undefined, compact = false): string {
  if (!variant) return '';
  const stripe = SUGGESTION_VARIANT_STRIPES[(variant - 1) % SUGGESTION_VARIANT_STRIPES.length];
  return stripe ? stripe[compact ? 'compact' : 'full'] : '';
}

/** The same variant colours as a lower border, for suggestion cards outside the calendar grid. */
const SUGGESTION_VARIANT_BORDERS = ['border-b-yellow-400', 'border-b-cyan-300', 'border-b-pink-400', 'border-b-lime-300', 'border-b-indigo-300'] as const;

export function suggestionVariantBorder(variant: number | undefined): string {
  // The long (or only) break always carries the dark green stripe.
  if (!variant) return 'border-b-4 border-b-[hsl(var(--leave-plan))]';
  const border = SUGGESTION_VARIANT_BORDERS[(variant - 1) % SUGGESTION_VARIANT_BORDERS.length];
  return border ? `border-b-4 ${border}` : '';
}

/** Lower border of the saved-leave section in the colour of its leave type, as the stripe on the calendar bars; paid leave has none. */
export const LEAVE_TYPE_SECTION_BORDER: Record<LeaveType, string> = {
  paid: '',
  sick: 'border-b-4 border-b-purple-600',
  unpaid: 'border-b-4 border-b-red-600',
};
