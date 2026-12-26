import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DateField } from './DateField';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Cross, Palmtree, Plus, Trash2, Edit2, Check, X, Clock } from 'lucide-react';
import { CustomEvent, CustomEventInput, DEFAULT_LEAVE_TYPE, LEAVE_TYPES, LeaveType, normalizeLeaveType } from '@/hooks/useCustomEvents';
import { CUSTOM_EVENT_COLORS, LEAVE_TYPE_SECTION_BORDER } from './customEventColors';
import { cn } from '@/lib/utils';

interface CustomEventEditorProps {
  compact?: boolean;
  date: string; // YYYY-MM-DD
  events: CustomEvent[];
  onAdd: (input: CustomEventInput) => void;
  onUpdate: (id: string, input: CustomEventInput) => void;
  onDelete: (id: string) => void;
}

// `save` and `toggle` colour the form's save button and "all day" switch to match the chosen type.
const LEAVE_TYPE_STYLES: Record<LeaveType, { label: string; radio: string; chip: string; save: string; toggle: string; bar: string }> = {
  paid: { label: 'text-green-600', radio: 'border-green-600 text-green-600', chip: 'bg-green-500/20 text-green-600', save: 'bg-green-600 hover:bg-green-600/90', toggle: 'data-[state=checked]:bg-green-600', bar: '' },
  sick: { label: 'text-purple-600', radio: 'border-purple-600 text-purple-600', chip: 'bg-purple-500/20 text-purple-600', save: 'bg-purple-600 hover:bg-purple-600/90', toggle: 'data-[state=checked]:bg-purple-600', bar: 'bg-purple-600' },
  unpaid: { label: 'text-red-600', radio: 'border-red-600 text-red-600', chip: 'bg-red-500/20 text-red-600', save: 'bg-red-600 hover:bg-red-600/90', toggle: 'data-[state=checked]:bg-red-600', bar: 'bg-red-600' },
};

const emptyForm = (date: string): CustomEventInput => ({
  title: '',
  description: '',
  startDate: date,
  endDate: date,
  allDay: true,
  startTime: '09:00',
  endTime: '10:00',
  color: 'green',
  leaveType: DEFAULT_LEAVE_TYPE,
});

export function CustomEventEditor({ date, events, onAdd, onUpdate, onDelete, compact = false }: CustomEventEditorProps) {
  const { t } = useTranslation();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CustomEventInput>(() => emptyForm(date));

  const set = <K extends keyof CustomEventInput>(key: K, value: CustomEventInput[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const closeForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setForm(emptyForm(date));
  };

  const startAdd = () => {
    setEditingId(null);
    setForm(emptyForm(date));
    setIsAdding(true);
  };

  const startEdit = (event: CustomEvent) => {
    setIsAdding(false);
    setEditingId(event.id);
    setForm({
      title: event.title,
      description: event.description || '',
      startDate: event.startDate,
      endDate: event.endDate,
      allDay: event.allDay,
      startTime: event.startTime || '09:00',
      endTime: event.endTime || '10:00',
      color: event.color,
      leaveType: normalizeLeaveType(event.leaveType),
    });
  };

  const handleSave = () => {
    const normalized: CustomEventInput = {
      ...form,
      title: form.title.trim() || t('customEvents.title'),
      endDate: form.endDate < form.startDate ? form.startDate : form.endDate,
    };
    if (editingId) onUpdate(editingId, normalized);
    else onAdd(normalized);
    closeForm();
  };

  const renderForm = () => (
    <div className="space-y-3 rounded-lg border border-green-500/30 bg-background/60 p-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('customEvents.startDate')}</Label>
          <DateField label={t('customEvents.startDate')} value={form.startDate} onChange={value => set('startDate', value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('customEvents.endDate')}</Label>
          <DateField label={t('customEvents.endDate')} value={form.endDate} min={form.startDate} onChange={value => set('endDate', value)} />
        </div>
      </div>

      <RadioGroup
        aria-label={t('customEvents.leaveType')}
        value={normalizeLeaveType(form.leaveType)}
        onValueChange={value => set('leaveType', normalizeLeaveType(value))}
        className="flex flex-wrap gap-x-4 gap-y-2"
      >
        {LEAVE_TYPES.map(type => (
          <Label key={type} className={cn('flex cursor-pointer items-center gap-2 text-sm font-normal', LEAVE_TYPE_STYLES[type].label)}>
            <RadioGroupItem value={type} className={LEAVE_TYPE_STYLES[type].radio} />
            {t(`customEvents.leaveTypes.${type}`)}
          </Label>
        ))}
      </RadioGroup>

      <div className="flex items-center justify-between">
        <Label className="text-sm">{t('customEvents.allDay')}</Label>
        <Switch checked={form.allDay} onCheckedChange={v => set('allDay', v)} className={LEAVE_TYPE_STYLES[normalizeLeaveType(form.leaveType)].toggle} />
      </div>

      {!form.allDay && (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">{t('customEvents.startTime')}</Label>
            <Input type="time" value={form.startTime || ''} onChange={e => set('startTime', e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">{t('customEvents.endTime')}</Label>
            <Input type="time" value={form.endTime || ''} onChange={e => set('endTime', e.target.value)} className="h-8 text-sm" />
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <Button size="sm" data-testid="leave-save" className={cn('h-8 text-white', LEAVE_TYPE_STYLES[normalizeLeaveType(form.leaveType)].save)} onClick={handleSave} aria-label={t('common.save')}>
          <Check className="h-3.5 w-3.5" />
        </Button>
        <Button size="sm" variant="ghost" className="h-8" onClick={closeForm} aria-label={t('common.cancel')}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );

  // The section takes the saved-leave green while it holds leave or its form is open.
  const highlighted = events.length > 0 || isAdding || editingId !== null;
  // Unpaid or sick leave marks the section with its colour; the first such entry decides on a day with several.
  const sectionType = events.map(event => normalizeLeaveType(event.leaveType)).find(type => type !== 'paid') ?? 'paid';

  return (
    <div data-testid="leave-section" data-leave-type={sectionType} className={compact ? cn("min-w-0 rounded-lg border p-3", highlighted ? "border-green-500/30 bg-green-500/10" : "border-border bg-muted/20", (events.length > 0 || isAdding || editingId) && "col-span-full", LEAVE_TYPE_SECTION_BORDER[sectionType]) : cn("border-t pt-4 mt-4", highlighted && "rounded-lg border border-green-500/30 bg-green-500/10 p-3", LEAVE_TYPE_SECTION_BORDER[sectionType])}>
      <div className={cn("flex gap-2 mb-3", compact && events.length === 0 && !isAdding ? "flex-col items-start" : "items-center justify-between flex-wrap")}>
        <div className="min-w-0">
          <h4 className="date-dialog-heading text-sm font-medium flex items-center gap-2 text-green-600">
            {sectionType === 'sick'
              ? <Cross data-testid="leave-section-icon" data-icon="cross" className="h-4 w-4 text-purple-600" />
              : <Palmtree data-testid="leave-section-icon" data-icon="palm" className={cn('h-4 w-4', sectionType === 'unpaid' && 'text-red-600')} />}
            {t('customEvents.title')}
          </h4>
        </div>
        {!isAdding && !editingId && (
          <Button
            variant="ghost"
            size="sm"
            onClick={startAdd}
            className="gap-1 text-[hsl(var(--holiday-vacation))] hover:text-[hsl(var(--holiday-vacation))] hover:bg-[hsl(var(--holiday-vacation))]/10"
          >
            <Plus className="h-3 w-3" />
            {t('customEvents.add')}
          </Button>
        )}
      </div>

      {events.length > 0 && (
        <div className="space-y-2 mb-3">
          {events.map(event =>
            editingId === event.id ? (
              <div key={event.id}>{renderForm()}</div>
            ) : (
              <div key={event.id} data-testid="saved-leave-row" className="flex items-start gap-2 rounded-lg border border-green-500/30 p-2">
                <span data-testid="saved-leave-bar" className={cn('relative mt-1 h-full min-h-[28px] w-1 overflow-hidden rounded-full', CUSTOM_EVENT_COLORS[event.color].bar)}>
                  {/* The lower half names the leave type, like the stripe on the calendar bars. */}
                  {LEAVE_TYPE_STYLES[normalizeLeaveType(event.leaveType)].bar && (
                    <span data-testid="saved-leave-bar-type" className={cn('absolute inset-x-0 bottom-0 h-1/2', LEAVE_TYPE_STYLES[normalizeLeaveType(event.leaveType)].bar)} />
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="date-dialog-heading text-sm font-medium truncate text-[hsl(var(--holiday-vacation))]">{event.title}</p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                    <span className={cn('text-[11px] px-1.5 py-0.5 rounded', CUSTOM_EVENT_COLORS[event.color].chip)}>
                      {event.startDate === event.endDate
                        ? event.startDate
                        : `${event.startDate} → ${event.endDate}`}
                    </span>
                    <span data-testid="saved-leave-badge" className="rounded-full bg-green-500/20 px-2 py-0.5 text-[11px] text-green-600">
                      {t('customEvents.savedBadge')}
                    </span>
                    <span data-testid="saved-leave-type" className={cn('text-[11px] px-1.5 py-0.5 rounded', LEAVE_TYPE_STYLES[normalizeLeaveType(event.leaveType)].chip)}>
                      {t(`customEvents.leaveTypes.${normalizeLeaveType(event.leaveType)}`)}
                    </span>
                    {!event.allDay && event.startTime && (
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {event.startTime}{event.endTime ? ` – ${event.endTime}` : ''}
                      </span>
                    )}
                    {event.allDay && (
                      <span className="text-[11px] text-muted-foreground">{t('customEvents.allDay')}</span>
                    )}
                  </div>
                  {event.description && (
                    <p className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap">{event.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => startEdit(event)}>
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => onDelete(event.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {isAdding && renderForm()}

      {!isAdding && !editingId && events.length === 0 && (
        <p className={compact ? "text-xs leading-relaxed text-muted-foreground" : "text-sm text-muted-foreground"}>{t('customEvents.noEvents')}</p>
      )}
    </div>
  );
}
