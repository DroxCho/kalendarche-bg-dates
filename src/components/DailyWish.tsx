import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useCurrentDate } from '@/hooks/useCurrentDate';

export function DailyWish({ language }: { language: string }) {
  const today = useCurrentDate();
  const english = language.startsWith('en');
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['daily-wish', today.getFullYear(), today.getMonth(), today.getDate()],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('daily-wish');
      if (error || typeof data?.text !== 'string' || !data.text.trim()) throw new Error('Wish unavailable');
      return data as { text: string; date: string };
    },
    staleTime: 15 * 60 * 1000,
    retry: 1,
  });

  return (
    <section aria-label={english ? 'WISH OF THE DAY' : 'ПОЖЕЛАНИЕ ЗА ДЕНЯ'} className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2">
      <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-primary">
        <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
        {english ? 'WISH OF THE DAY' : 'ПОЖЕЛАНИЕ ЗА ДЕНЯ'}
      </h2>
      {isPending && <p role="status" className="text-sm text-muted-foreground">{english ? 'Loading today’s wish…' : 'Зареждане на днешното пожелание…'}</p>}
      {data && <blockquote lang="bg" className="text-sm leading-relaxed text-foreground break-words">{data.text}</blockquote>}
      {isError && <div className="text-sm text-muted-foreground">
        <p>{english ? 'Today’s wish is temporarily unavailable.' : 'Днешното пожелание временно не е достъпно.'}</p>
        <button type="button" onClick={() => refetch()} className="text-primary underline underline-offset-4">{english ? 'Try again' : 'Опитай отново'}</button>
      </div>}
      <a href="https://imenidni.eu/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary underline underline-offset-4">
        {english ? 'Today on imenidni.eu (Bulgarian)' : 'Днес в imenidni.eu'}
        <ExternalLink className="h-3 w-3" aria-hidden="true" />
      </a>
    </section>
  );
}