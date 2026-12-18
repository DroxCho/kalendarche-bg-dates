import type { Holiday } from '@/data/bulgarianHolidays';
import { ExternalLink } from 'lucide-react';

export function NamedayDetails({ holiday, language }: { holiday: Holiday; language: string }) {
  if (!holiday.sourceUrl) return null;
  const english = language.startsWith('en');

  return (
    <div className="mt-3 space-y-2 text-sm">
      {holiday.namedayNames && holiday.namedayNames.length > 0 && (
        <p className={holiday.type === 'nameday' ? "text-[hsl(var(--holiday-nameday))] break-words leading-relaxed" : "text-foreground break-words leading-relaxed"}>
          <span className="font-medium">{english ? 'Name day celebrants: ' : 'Имен ден празнуват: '}</span>
          {holiday.namedayNames.join(', ')}
        </p>
      )}
      {holiday.description && (
        <p className={holiday.type === 'nameday' ? "text-[hsl(var(--holiday-nameday))] leading-relaxed whitespace-pre-line break-words" : "text-muted-foreground leading-relaxed whitespace-pre-line break-words"} lang="bg">
          {holiday.description}
        </p>
      )}
      <a href={holiday.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline underline-offset-4">
        {english ? 'Source and details (Bulgarian): imenidni.eu' : 'Източник и подробности: imenidni.eu'}
        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
      </a>
    </div>
  );
}