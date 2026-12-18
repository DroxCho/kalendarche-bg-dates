import { createServerFn } from "@tanstack/react-start";
import { parseWish } from "./parseWish";

// Public read-only content: no user data, credentials, or caller-controlled URLs.
const sourceUrl = "https://imenidni.eu/";
let cached: { text: string; date: string; expires: number } | undefined;

export const getDailyWish = createServerFn({ method: "GET" }).handler(async () => {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Sofia",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  if (!cached || cached.date !== date || cached.expires <= Date.now()) {
    let text: string | null = null;
    try {
      const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(8000) });
      if (response.ok) text = parseWish(await response.text());
    } catch {
      text = null;
    }
    if (!text) throw new Error("Daily wish temporarily unavailable");
    cached = { text, date, expires: Date.now() + 15 * 60 * 1000 };
  }

  return { text: cached.text, date: cached.date, sourceUrl };
});
