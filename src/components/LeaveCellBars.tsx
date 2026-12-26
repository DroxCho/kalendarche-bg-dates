import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { translateHolidayName } from '@/data/holidayTranslations';
import type { LeaveCellSegment } from '@/data/leaveDisplayRanges';
import { LeaveTypeIcon } from './LeaveTypeIcon';
import { CUSTOM_EVENT_COLORS, LEAVE_TYPE_STRIPE, suggestionVariantStripe } from './customEventColors';

export function LeaveCellBars({ segments, date, compact = false, onSuggestionClick }: {
  segments: (LeaveCellSegment | null)[];
  date: string;
  compact?: boolean;
  /** Makes leave-suggestion bars clickable; the click does not reach the day cell. */
  onSuggestionClick?: ((date: string) => void) | undefined;
}) {
  const { i18n } = useTranslation();
  return <div className={cn('relative z-10 flex flex-col gap-0.5', !compact && '-mx-[13px]')}>
    {segments.map((segment, lane) => {
      if (!segment) return <div key={lane} className={compact ? 'h-2.5' : 'h-5'} />;
      const { event, isStart, isEnd, afterOther } = segment;
      const suggestion = event.id.startsWith('suggestion:');
      const title = suggestion ? translateHolidayName(event.title, i18n.language) : event.title;
      const open = suggestion && onSuggestionClick ? (e: { stopPropagation: () => void }) => {
        e.stopPropagation();
        // A bar also covers the days off beside the suggestion; open its suggested day nearest to the click.
        const suggested = event.id.slice('suggestion:'.length).split(',');
        const distance = (other: string) => Math.abs(Date.parse(other) - Date.parse(date));
        const nearest = suggested.reduce((best, other) => distance(other) < distance(best) ? other : best, suggested[0] ?? date);
        onSuggestionClick(nearest);
      } : undefined;
      return <div key={event.id}
        className={cn('flex items-center gap-1 text-white leading-none overflow-hidden', compact ? 'h-2.5 px-0.5 text-[6px]' : 'h-5 px-1 text-[10px]',
          suggestion ? 'holiday-vacation' : (CUSTOM_EVENT_COLORS[event.color] ?? CUSTOM_EVENT_COLORS.blue).bar,
          !suggestion && !compact && LEAVE_TYPE_STRIPE[event.leaveType ?? 'paid'],
          suggestion && suggestionVariantStripe(event.suggestionVariant, compact),
          isStart && 'rounded-l-sm', isEnd && 'rounded-r-sm', afterOther && 'border-l-2 border-card',
          open && 'cursor-pointer hover:brightness-110 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring')}
        {...(open ? {
          role: 'button',
          tabIndex: isStart ? 0 : -1,
          'aria-label': title,
          onClick: open,
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              open(e);
            }
          },
        } : {})}
        title={title} data-testid={suggestion ? 'suggested-leave-bar' : 'saved-leave-bar'} data-date={date} data-range-id={event.id} data-variant={suggestion ? event.suggestionVariant ?? 0 : undefined} data-leave-type={suggestion ? undefined : event.leaveType ?? 'paid'}>
        {isStart && <><LeaveTypeIcon type={suggestion ? 'paid' : event.leaveType} className={compact ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} /><span className="truncate">{title}{!event.allDay && event.startTime ? ` ${event.startTime}` : ''}</span></>}
      </div>;
    })}
  </div>;
}