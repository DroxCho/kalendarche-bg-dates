import { describe, expect, it } from 'bun:test';
import { parseWish } from '../../supabase/functions/daily-wish/parseWish';

describe('imenidni.eu daily wish', () => {
  it('extracts the wish rather than unrelated blockquotes', () => {
    expect(parseWish('<blockquote>Other</blockquote><blockquote id="wish-text">Нека денят ти носи радост!</blockquote>')).toBe('Нека денят ти носи радост!');
  });
  it('returns plain text and decodes source entities', () => {
    expect(parseWish("<blockquote class='wish' id='wish-text'><b>Здраве</b> &amp; радост&#33; &nbsp; </blockquote>")).toBe('Здраве & радост!');
  });
  it('rejects missing or empty source wishes', () => {
    expect(parseWish('<blockquote>Not the daily wish</blockquote>')).toBeNull();
    expect(parseWish('<blockquote id="wish-text"> </blockquote>')).toBeNull();
  });
  it('rejects unexpectedly oversized content', () => {
    expect(parseWish(`<blockquote id="wish-text">${'a'.repeat(2001)}</blockquote>`)).toBeNull();
  });
});