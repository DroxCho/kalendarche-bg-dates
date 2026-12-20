import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, Palmtree } from "lucide-react";
import { ViewModeButtons } from "@/components/ViewModeButtons";
import { YearView } from "@/components/YearView";
import { getMonthRange } from "@/data/bulgarianHolidays";

const linkButton =
  "inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm text-foreground transition-colors hover:bg-secondary";

export const Route = createFileRoute("/leave-planning")({
  validateSearch: (search: Record<string, unknown>): { year?: number } => {
    const year = Number(search["year"]);
    return Number.isInteger(year) ? { year } : {};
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
  const { year: requested } = Route.useSearch();
  const years = [...new Set(getMonthRange().map((m) => m.year))].sort();
  const first = years[0] ?? new Date().getFullYear();
  const last = years.at(-1) ?? first;
  const year = Math.min(last, Math.max(first, requested ?? new Date().getFullYear()));

  // The year's calendar is drawn one step after the page or a new year opens, so the
  // loading animation is on screen while the twelve months are being prepared.
  const [readyYear, setReadyYear] = useState<number | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setReadyYear(year), 350);
    return () => window.clearTimeout(timer);
  }, [year]);
  const loading = readyYear !== year;

  return (
    <div className="min-h-screen bg-background px-3 py-4 sm:px-4 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <Link to="/" className={linkButton}>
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

        <div className="mb-4 flex items-center justify-center gap-3">
          <Link
            to="/leave-planning"
            search={{ year: year - 1 }}
            disabled={year <= first}
            aria-label={String(year - 1)}
            className={`${linkButton} aria-disabled:pointer-events-none aria-disabled:opacity-40`}
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <span className="min-w-16 text-center font-display text-2xl font-semibold text-foreground" data-testid="leave-planning-year">
            {year}
          </span>
          <Link
            to="/leave-planning"
            search={{ year: year + 1 }}
            disabled={year >= last}
            aria-label={String(year + 1)}
            className={`${linkButton} aria-disabled:pointer-events-none aria-disabled:opacity-40`}
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          <ViewModeButtons active="leave-planning" planningYear={year} />
        </div>

        <main aria-busy={loading}>
          {loading ? (
            <div role="status" data-testid="leave-planning-loading">
              <div className="mb-3 flex items-center justify-center gap-2 text-sm text-[hsl(var(--holiday-vacation))]">
                <Loader2 className="h-5 w-5 animate-spin" />
                {t("app.loading")}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 12 }, (_, month) => (
                  <div key={month} className="h-[246px] animate-pulse rounded-lg border border-border bg-muted" />
                ))}
              </div>
            </div>
          ) : (
            <YearView year={year} activeFilters={["vacation"]} suggestionsOnly />
          )}
        </main>
      </div>
    </div>
  );
}
