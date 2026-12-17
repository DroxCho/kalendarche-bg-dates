import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { parseWish } from './parseWish.ts';

// Public read-only content: no user data, credentials, or caller-controlled URLs.
const sourceUrl = 'https://imenidni.eu/';
let cached: { text: string; date: string; expires: number } | undefined;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const headers = { ...corsHeaders, 'Content-Type': 'application/json' };
  if (!['GET', 'POST'].includes(req.method)) {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
  }
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Sofia', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  try {
    if (!cached || cached.date !== date || cached.expires <= Date.now()) {
      const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error('Source unavailable');
      const text = parseWish(await response.text());
      if (!text) throw new Error('Wish missing');
      cached = { text, date, expires: Date.now() + 15 * 60 * 1000 };
    }
    return new Response(JSON.stringify({ text: cached.text, date: cached.date, sourceUrl }), { headers });
  } catch {
    return new Response(JSON.stringify({ error: 'Daily wish temporarily unavailable' }), { status: 502, headers });
  }
});