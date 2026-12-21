import { describe, expect, it } from 'vitest';
import { linesFor, type HeardLine } from '../src/FloatingChat';

const line = (id: string, from: string, to: string[], cell = 3): HeardLine => ({ id, from, to, cell, body: id, at: id });

describe('linesFor', () => {
  const chat = [line('a', 'x', ['me', 'y']), line('b', 'x', ['me']), line('c', 'me', ['x']), line('d', 'y', ['me']), line('e', 'x', ['me'], 9)];
  it('keeps the open talk apart from private lines', () => {
    expect(linesFor(chat, 3, 'me', 'all', 2).map((m) => m.id)).toEqual(['a']);
    expect(linesFor(chat, 3, 'me', 'x', 2).map((m) => m.id)).toEqual(['b', 'c']);
    expect(linesFor(chat, 3, 'me', 'y', 2).map((m) => m.id)).toEqual(['d']);
  });
  it('with one hero here everything is one talk, on this fragment only', () => {
    expect(linesFor(chat, 3, 'me', 'all', 1).map((m) => m.id)).toEqual(['a', 'b', 'c', 'd']);
  });
});
