import { ExternalLink } from 'lucide-react';
import { getFolkHolidayDetails } from '@/data/folkHolidayDetails';
import { cn } from '@/lib/utils';

export function FolkHolidayDetails({ name, language, textClassName = 'text-muted-foreground' }: { name: string; language: string; textClassName?: string }) {
  const details = getFolkHolidayDetails(name);
  if (!details) return null;
  const english = language.startsWith('en');

  return (
    <div className="mt-3 space-y-2 text-sm">
      <p className={cn(textClassName, "leading-relaxed whitespace-pre-line break-words")} lang={english ? 'en' : 'bg'}>
        {english ? details.descriptionEn : details.description}
      </p>
      <a href={details.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline underline-offset-4">
        {english ? 'Source: Bulgarian Ethnography (IEFEM–BAS)' : 'Източник: Българска етнография (ИЕФЕМ–БАН)'}
        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
      </a>
    </div>
  );
}