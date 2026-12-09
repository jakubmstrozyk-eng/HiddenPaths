import { describe, expect, it } from 'vitest';
import * as content from '@hp/content';

/** Every `{ pl, en }` text in the game content must have both languages filled in (Jacob, 2026-12-09). */
function walk(value: unknown, path: string, bad: string[], seen = new Set<unknown>()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  const o = value as Record<string, unknown>;
  const keys = Object.keys(o);
  if ((keys.includes('pl') || keys.includes('en')) && keys.every((k) => k === 'pl' || k === 'en' || typeof o[k] !== 'string')) {
    for (const lang of ['pl', 'en']) {
      const text = o[lang];
      if (typeof text !== 'string' || text.trim() === '') bad.push(`${path}.${lang}`);
    }
  }
  for (const k of keys) walk(o[k], `${path}.${k}`, bad, seen);
}

/**
 * Known, accepted gaps: the card flavour stories exist in Polish only, and the Quiet card shows a picture
 * instead of text. Anything else without both languages fails the test.
 */
const ACCEPTED = [/\.cards\.\d+\.story\.en$/, /^content\.EVENT_BY_ID\.800\.text\./];

describe('content texts', () => {
  it('have both Polish and English', () => {
    const bad: string[] = [];
    walk(content, 'content', bad);
    expect(bad.filter((b) => !ACCEPTED.some((re) => re.test(b)))).toEqual([]);
  });
});
