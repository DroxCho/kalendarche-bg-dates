/** Extract only the public daily wish; never return source HTML. */
export function parseWish(html: string): string | null {
  const match = html.match(/<blockquote\b[^>]*\bid=["']wish-text["'][^>]*>([\s\S]*?)<\/blockquote>/i);
  if (!match) return null;
  const entities: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
  const text = (match[1] ?? '').replace(/<[^>]*>/g, '').replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (entity, key: string) => {
    if (!key.startsWith('#')) return entities[key.toLowerCase()] ?? entity;
    const code = key[1]?.toLowerCase() === 'x' ? parseInt(key.slice(2), 16) : parseInt(key.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
  }).replace(/\s+/g, ' ').trim();
  return text.length > 0 && text.length <= 2000 ? text : null;
}