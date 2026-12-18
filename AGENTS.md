# Architecture rules
- Keep sourced name day supplements in a separate static data module with individual source URLs; this preserves offline calendar access and attribution without requiring live scraping.
- Resolve sourced movable name days against each year's Orthodox Easter, never by reusing the source year's fixed date.
- Fetch the current public daily wish through the read-only getDailyWish server function with a fixed source URL and short cache; do not expose source HTML or pretend it belongs to the selected calendar date.
- The web app runs on TanStack Start (file routes in `src/routes/`, root shell in `src/routes/__root.tsx`, styles in `src/styles.css` with Tailwind v4); pages render in the browser inside `ClientOnly` because the calendar depends on the visitor's clock, language and saved settings.
- Server logic used only by the app lives in the app (`src/lib/*.functions.ts`, `src/routes/api/*`); only scheduled jobs such as `send-birthday-reminders` stay as Cloud functions, because the database calls their fixed URL.
