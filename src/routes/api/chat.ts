import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

const jsonHeaders = { "Content-Type": "application/json" };

const MAX_MESSAGES = 50;
const MAX_CONTENT_LENGTH = 4000;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const isChatMessage = (value: unknown): value is ChatMessage => {
  if (!value || typeof value !== "object") return false;
  const maybeMessage = value as Record<string, unknown>;
  return (maybeMessage["role"] === "user" || maybeMessage["role"] === "assistant") && typeof maybeMessage["content"] === "string";
};

async function handleChat(request: Request): Promise<Response> {
  try {
    // Require authenticated user
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: jsonHeaders,
      });
    }
    const supabaseUrl = process.env["SUPABASE_URL"] ?? import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey =
      process.env["SUPABASE_PUBLISHABLE_KEY"] ??
      process.env["SUPABASE_ANON_KEY"] ??
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !supabaseKey) throw new Error("Backend is not configured");
    const supabase = createClient(
      supabaseUrl,
      supabaseKey,
    );
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: jsonHeaders,
      });
    }

    const body = await request.json();
    const rawMessages = body?.messages;
    if (!Array.isArray(rawMessages) || rawMessages.length === 0 || rawMessages.length > MAX_MESSAGES) {
      return new Response(JSON.stringify({ error: "Invalid messages payload" }), {
        status: 400,
        headers: jsonHeaders,
      });
    }
    const messages: ChatMessage[] = rawMessages
      .filter(isChatMessage)
      .map((m) => ({ role: m.role, content: String(m.content).slice(0, MAX_CONTENT_LENGTH) }));
    if (messages.length === 0) {
      return new Response(JSON.stringify({ error: "Invalid messages payload" }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    const LOVABLE_API_KEY = process.env["LOVABLE_API_KEY"];
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");


    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Sofia",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const systemPrompt = `Ти си полезен AI асистент за Български календар — приложение за българските празници, именни дни, православни празници и неработни дни.

Можеш да помогнеш с:
- Информация за български празници и традиции
- Православни празници и постни дни
- Именни дни и рождени дни
- Календарни въпроси
- Помощ за използване на приложението

Днешната дата в България е ${today}.

Когато потребителят поиска да добави, запише, насрочи или създаде събитие и са ясни заглавието и началната дата, завърши отговора си с точно един скрит маркер на отделен ред в следния формат:
<!--CALENDAR_EVENT:{"title":"Заглавие","startDate":"YYYY-MM-DD","startTime":"HH:MM или null","color":"blue|green|purple|orange|red"}-->
Използвай само валиден JSON на един ред. Разрешавай относителни дати спрямо днешната дата. Ако няма посочен час, използвай null. Ако няма посочен цвят, използвай blue. Не добавяй маркер, когато липсват заглавие или дата; вместо това поискай липсващата информация. Не казвай на потребителя да копира маркера.

Отговаряй кратко и полезно. Ако потребителят пише на български — отговаряй на български. Ако пише на английски — отговаряй на английски. Използвай markdown форматиране когато е подходящо.`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Твърде много заявки. Моля, опитайте отново след малко." }),
          { status: 429, headers: jsonHeaders }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Кредитите за AI са изчерпани." }),
          { status: 402, headers: jsonHeaders }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(
        JSON.stringify({ error: "Грешка при AI услугата" }),
        { status: 500, headers: jsonHeaders }
      );
    }

    return new Response(response.body, {
      headers: { "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Неизвестна грешка" }),
      { status: 500, headers: jsonHeaders }
    );
  }
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: ({ request }) => handleChat(request),
    },
  },
});
