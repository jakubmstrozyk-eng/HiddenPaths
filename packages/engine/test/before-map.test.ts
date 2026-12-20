import { describe, expect, it } from 'vitest';
import { OUTSIDE, cardBonus, createGame, worldView } from '../src/index';
import { RACE_IDS, PROFESSIONS } from '@hp/content';

// A hero still outside the map (position -1) must not crash any terrain-based bonus: it blanked the host's first screen.
describe('hero before the first step', () => {
  it('card bonuses and terrain lookups work at position -1 for every race and profession', () => {
    let tried = 0;
    for (const race of RACE_IDS) for (const p of Object.values(PROFESSIONS)) {
      let game;
      try {
        game = createGame('before-map', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
          [{ id: 'p', character: { name: 'A', race, profession: p.id, bonus: { com: 10 }, missions: ['hunter'] } }]);
      } catch { continue; }
      const me = game.players[0]!;
      expect(me.position).toBe(OUTSIDE);
      const world = worldView(game);
      expect(world.near(OUTSIDE)).toEqual([]);
      for (const a of ['str', 'dex', 'com', 'int'] as const) expect(() => cardBonus(world, me, a)).not.toThrow();
      tried++;
    }
    expect(tried).toBeGreaterThan(10);
  });
});
