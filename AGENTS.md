# Architecture rules
- Keep sourced name day supplements in a separate static data module with individual source URLs; this preserves offline calendar access and attribution without requiring live scraping.
- Resolve sourced movable name days against each year's Orthodox Easter, never by reusing the source year's fixed date.
- Fetch the current public daily wish through the read-only getDailyWish server function with a fixed source URL and short cache; do not expose source HTML or pretend it belongs to the selected calendar date.
- The web app runs on TanStack Start (file routes in `src/routes/`, root shell in `src/routes/__root.tsx`, styles in `src/styles.css` with Tailwind v4); pages render in the browser inside `ClientOnly` because the calendar depends on the visitor's clock, language and saved settings.
- Server logic used only by the app lives in the app (`src/lib/*.functions.ts`, `src/routes/api/*`); only scheduled jobs such as `send-birthday-reminders` stay as Cloud functions, because the database calls their fixed URL.
- The phone app lives in `expo/` (Expo Router, NativeWind); its holiday data in `expo/data/` is a copy of the same-named files in `src/data/`, because Metro cannot import outside `expo/` — change both together.
- Phone-only logic that needs tests stays in `expo/lib/*.ts` without `react-native` imports and is tested with `bun test` from `expo/`.
- The phone keeps personal entries on the device (`expo/lib/personal.ts`) until its account sign-in and shared-data operations exist; add those through the generated phone client, never direct table calls from phone code.
- The phone app's tabs render through `NativeTabs` on phones and through the shared `AppJsTabs` (JS `Tabs` with the app's floating bar) in Quick view and on tablet-width windows, because the iPad system tab bar has a fixed width and cannot show six tabs at once.
