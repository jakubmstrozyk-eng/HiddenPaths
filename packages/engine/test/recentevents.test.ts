import { describe, expect, it } from 'vitest';
import { ALL_EVENT_IDS, drawEvent, mergeSeen, RECENT_EVENTS, Rng, type GameState } from '../src/index';
import { onMap } from './helpers';
import { createGame } from '../src/index';

const fresh = (recent?: number[]): GameState => {
  const g = onMap(createGame('recent', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false }, [{ id: 'p', character: { name: 'A', race: 'humans' as const, profession: 'warrior' as const, bonus: { com: 10 }, missions: ['hunter'] } }]));
  g.eventDeck = [...ALL_EVENT_IDS];
  if (recent) g.recentEvents = recent;
  return g;
};

describe('recent event cards', () => {
  it('weigh less in the next draws', () => {
    const rng = new Rng(7);
    const probe = fresh();
    const recent = ALL_EVENT_IDS.filter((id) => drawable(probe, id)).slice(0, 10);
    let hits = 0, plain = 0;
    for (let i = 0; i < 1500; i++) {
      const a = fresh(recent); const b = fresh();
      if (recent.includes(drawEvent(a, rng, 'forest')!)) hits++;
      if (recent.includes(drawEvent(b, rng, 'forest')!)) plain++;
    }
    expect(hits).toBeLessThan(plain * 0.6);
  });

  it('remembers only the latest cards, a repeat moving to the end', () => {
    const seen = mergeSeen({ foes: [], terrains: [], events: [1, 2, 3] }, { foes: [], terrains: [], events: [2, 9] });
    expect(seen.events).toEqual([1, 3, 2, 9]);
    const long = mergeSeen({ foes: [], terrains: [], events: Array.from({ length: 20 }, (_, i) => i) }, undefined);
    expect(long.events).toHaveLength(RECENT_EVENTS);
    expect(long.events!.at(-1)).toBe(19);
  });
});

function drawable(g: GameState, id: number): boolean {
  const copy = { ...g, eventDeck: [id] } as GameState;
  return drawEvent(copy, new Rng(1), 'forest') === id;
}
