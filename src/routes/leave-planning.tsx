import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Palmtree } from "lucide-react";
import { BulgarianCalendar } from "@/components/BulgarianCalendar";
import { parseViewMode, type CalendarViewMode } from "@/components/ViewModeButtons";

export const Route = createFileRoute("/leave-planning")({
  validateSearch: (search: Record<string, unknown>): { year?: number; view?: CalendarViewMode } => {
    const year = Number(search["year"]);
    const view = parseViewMode(search["view"]);
    return { ...(Number.isInteger(year) ? { year } : {}), ...(view ? { view } : {}) };
  },
  head: () => ({
    meta: [
      { title: "Планиране на отпуска — Български календар" },
      {
        name: "description",
        content: "Годишен календар с предложения за отпуска около официалните празници в България.",
      },
      { property: "og:title", content: "Планиране на отпуска — Български календар" },
      {
        property: "og:description",
        content: "Годишен календар с предложения за отпуска около официалните празници в България.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LeavePlanning,
});

function LeavePlanning() {
  const { t } = useTranslation();
  const { year, view } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <div className="min-h-screen bg-background px-3 py-4 sm:px-4 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm text-foreground transition-colors hover:bg-secondary"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("nav.backToCalendar")}
        </Link>

        <header className="my-6 text-center">
          <h1 className="flex items-center justify-center gap-2 font-display text-3xl font-bold text-[hsl(var(--holiday-vacation))] sm:text-4xl">
            <Palmtree className="h-7 w-7 shrink-0" />
            {t("holidays.leavePlanning")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("holidays.leavePlanningHint")}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t("holidays.vacationHint")}</p>
        </header>

        <main>
          <BulgarianCalendar
            planning
            initialYear={year}
            viewMode={view ?? "year"}
            setViewMode={(mode) => void navigate({ to: ".", search: (prev) => ({ ...prev, view: mode }), replace: true })}
          />
        </main>
      </div>
    </div>
  );
}
