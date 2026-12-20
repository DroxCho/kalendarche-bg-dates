import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import type { Holiday } from '@/data/bulgarianHolidays';
import { getSuggestedLeaveInputs } from '@/data/suggestedLeave';
import { useCustomEventsContext } from '@/hooks/useCustomEventsContext';

export function SuggestedLeaveButton({ holiday, className }: { holiday: Holiday; className?: string }) {
  const context = useCustomEventsContext();
  const { t, i18n } = useTranslation();
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false);
  if (!context) return null;
  const inputs = getSuggestedLeaveInputs(holiday, context.customEvents, t('customEvents.title'), i18n.language === 'en' ? holiday.descriptionEn : holiday.description);
  const added = inputs.length === 0;

  const save = async () => {
    if (inFlight.current || context.loading || added) return;
    inFlight.current = true;
    setSaving(true);
    try {
      const success = await context.addCustomEvents(inputs);
      if (success) toast.success(t('holidays.leaveSaved', { count: inputs.length }));
      else toast.error(t('holidays.leaveSaveError'));
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  };

  return (
    <Button size="sm" variant="outline" className={cn("mt-3 h-auto min-h-9 max-w-full gap-2 whitespace-normal text-left text-[hsl(var(--holiday-vacation))] hover:bg-[hsl(var(--holiday-vacation))]/10 hover:text-[hsl(var(--holiday-vacation))]", className)} onClick={save} disabled={context.loading || saving || added}>
      {saving ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : added ? <Check className="h-4 w-4 shrink-0" /> : <Plus className="h-4 w-4 shrink-0" />}
      {saving ? t('holidays.leaveSaving') : added ? t('holidays.leaveAlreadyAdded') : t('holidays.addSuggestedLeave', { count: inputs.length })}
    </Button>
  );
}