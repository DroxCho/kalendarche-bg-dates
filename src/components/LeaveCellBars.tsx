import { CalendarRange } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { translateHolidayName } from '@/data/holidayTranslations';
import type { LeaveCellSegment } from '@/data/leaveDisplayRanges';
import { CUSTOM_EVENT_COLORS } from './customEventColors';

export function LeaveCellBars({ segments, date, compact = false }: { segments: (LeaveCellSegment | null)[]; date: string; compact?: boolean }) {
  const { i18n } = useTranslation();
  return <div className={cn('relative z-10 flex flex-col gap-0.5', !compact && '-mx-[13px]')}>
    {segments.map((segment, lane) => {
      if (!segment) return <div key={lane} className={compact ? 'h-2.5' : 'h-5'} />;
      const { event, isStart, isEnd } = segment;
      const suggestion = event.id.startsWith('suggestion:');
      const title = suggestion ? translateHolidayName(event.title, i18n.language) : event.title;
      return <div key={event.id}
        className={cn('flex items-center gap-1 text-white leading-none overflow-hidden', compact ? 'h-2.5 px-0.5 text-[6px]' : 'h-5 px-1 text-[10px]',
          suggestion ? 'holiday-vacation' : (CUSTOM_EVENT_COLORS[event.color] ?? CUSTOM_EVENT_COLORS.blue).bar,
          isStart && 'rounded-l-sm', isEnd && 'rounded-r-sm')}
        title={title} data-testid={suggestion ? 'suggested-leave-bar' : 'saved-leave-bar'} data-date={date} data-range-id={event.id}>
        {isStart && <><CalendarRange className={cn('shrink-0', compact ? 'h-2 w-2' : 'h-2.5 w-2.5')} /><span className="truncate">{title}{!event.allDay && event.startTime ? ` ${event.startTime}` : ''}</span></>}
      </div>;
    })}
  </div>;
}