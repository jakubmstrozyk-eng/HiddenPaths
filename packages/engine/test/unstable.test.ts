import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, legalActions, type CharacterInput, type GameConfig } from '../src';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

describe('Unstable ground: "Trzymam się!" (Jacob, 2026-12-05)', () => {
  it('the option is offered and plays, closing the card', () => {
    for (let i = 0; i < 20; i++) {
      let g = onMap(createGame(`unstable-${i}`, solo, [{ id: 'p1', character: hero }]));
      const p = currentPlayer(g);
      p.pendingEvent = { card: 44, step: 'start' };
      const opts = legalActions(g, 'p1').filter((a) => a.type === 'event');
      expect(opts.length).toBeGreaterThan(0);
      g = applyAction(g, 'p1', opts[0]!);
      expect(currentPlayer(g).pendingEvent).toBeNull();
      expect(g.log.some((e) => e.type === 'roll')).toBe(true);
    }
  });
});

describe('Unstable ground carries the hero away from any fragment (Jacob, 2026-12-05)', () => {
  it('never throws and always closes the card, wherever the hero stands', () => {
    const base = createGame('unstable-all', solo, [{ id: 'p1', character: hero }]);
    const n = base.map.width * base.map.height;
    for (let cell = 0; cell < n; cell++) {
      for (const from of [cell + 1, cell - 1, cell + base.map.width, cell - base.map.width]) {
        if (from < 0 || from >= n) continue;
        const g = structuredClone(base);
        const p = currentPlayer(g);
        p.position = cell; p.cameFrom = from; p.revealed = [cell];
        p.pendingEvent = { card: 44, step: 'start' };
        const after = applyAction(g, 'p1', { type: 'event', option: 0 });
        expect(currentPlayer(after).pendingEvent).toBeNull();
      }
    }
  });
});
