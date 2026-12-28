import { Icon, LeaveIcon } from "@/components/calendar/KindIcon";
import { type Holiday, leaveIdeaSpan, leaveIdeasOn } from "@/lib/calendar";
import { leaveColor, leaveTypes, onKind, suggestionStripe, useKindColor } from "@/lib/kinds";
import { leaveTypeOn } from "@/lib/leave";
import { usePersonal } from "@/lib/personal";
import { useAppColorScheme } from "@/lib/theme";

import type { GridBar } from "./WeekGrid";

/** One bar per leave idea, over its whole break; the shorter variants of a long break get their own stripe, as on the website. */
export function useSuggestionBars() {
  const scheme = useAppColorScheme();
  const color = useKindColor();
  return (idea: Holiday): GridBar => {
    const { id, variant } = leaveIdeaSpan(idea);
    return {
      id: `idea-${id}`,
      color: color("vacation"),
      label: variant ? "Вариант" : "Предложение",
      stripe: suggestionStripe(variant, scheme),
      icon: <Icon sf="palm" color={onKind} size={14} />,
      testID: variant ? "suggested-variant-bar" : "suggested-bar",
    };
  };
}

/** The leave bars of a day in the wide weekly and monthly calendars: saved leave, then every suggestion covering the day. */
export function useLeaveBars(suggestions = true) {
  const scheme = useAppColorScheme();
  const personal = usePersonal();
  const ideaBar = useSuggestionBars();
  return (key: string): GridBar[] => {
    const bars: GridBar[] = [];
    const leaveType = leaveTypeOn(key, personal.leave);
    if (leaveType) {
      const other = leaveType !== "paid";
      bars.push({
        id: `saved-${leaveType}`,
        color: leaveColor[scheme],
        label: other ? leaveTypes[leaveType].label : "Отпуска",
        stripe: other ? leaveTypes[leaveType].light : undefined,
        icon: other ? <LeaveIcon type={leaveType} color={leaveTypes[leaveType].light} outline={onKind} size={14} /> : <Icon sf="palm" color={onKind} size={14} />,
        testID: `leave-bar-${leaveType}`,
      });
    }
    if (suggestions) bars.push(...leaveIdeasOn(key).map(ideaBar));
    return bars;
  };
}
