import { describe, expect, it } from 'vitest';
import { OUTSIDE, applyAction, createGame, currentPlayer, landAt, legalActions, moveCost, neighbours, type CharacterInput, type GameConfig } from '../src';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'medium', difficulty: 'normal', winMode: 'exploration', multiplayer: false };
const moves = (s: ReturnType<typeof createGame>) => legalActions(s, 'p1').filter((a) => a.type === 'move').map((a) => (a as { to: number }).to).sort();

describe('a step costs what the fragment the hero leaves costs (Jacob, 2026-11-29)', () => {
  it('the same in every direction: either all neighbours or none', () => {
    for (let i = 0; i < 10; i++) {
      const state = onMap(createGame(`four-${i}`, solo, [{ id: 'p1', character: hero }]));
      const p = currentPlayer(state);
      for (const cell of state.map.cells) {
        if (cell.terrain === 'void' || cell.terrain === 'river') continue;
        for (const speed of [1, 2]) {
          p.position = cell.index; p.cameFrom = null; p.speedLeft = speed; p.staminaLeft = 3;
          const got = moves(state);
          expect(got).toEqual(moveCost(state, cell.index, p) <= speed ? neighbours(state.map, cell.index).sort() : []);
        }
      }
    }
  });

  it('forest costs 1 to leave, mountains 2, and stepping in from outside 1', () => {
    const state = createGame('four-cost', { ...solo, winMode: 'stone' }, [{ id: 'p1', character: hero }]);
    const p = currentPlayer(state);
    expect(moveCost(state, OUTSIDE, p)).toBe(1);
    // Leaving the Stone of Beginnings costs 1 (Jacob, 2026-11-30).
    expect(moveCost(state, state.map.cells.find((c) => c.terrain === 'core')!.index, p)).toBe(1);
    const mountain = state.map.cells.find((c) => c.terrain === 'mountains')!.index;
    const next = neighbours(state.map, mountain).find((n) => landAt(state.map, n) === 'forest' || landAt(state.map, n) === 'fields');
    if (next === undefined) return;
    (state.map.cells[next] as { terrain: string }).terrain = 'forest';
    p.position = mountain; p.cameFrom = null; p.speedLeft = 1; p.staminaLeft = 3;
    expect(moves(state)).toEqual([]);
    p.speedLeft = 2;
    const s = applyAction(state, 'p1', { type: 'move', to: next });
    expect(currentPlayer(s).speedLeft).toBe(0);
    // Into the mountains from the forest takes only 1.
    p.position = next; p.speedLeft = 1;
    expect(moves(state)).toContain(mountain);
  });
});
