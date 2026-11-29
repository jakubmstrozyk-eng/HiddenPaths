import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, legalActions, neighbours, type CharacterInput, type GameConfig } from '../src';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'medium', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

describe('stepping in all 4 directions (Jacob, 2026-11-29)', () => {
  it('with 1 Speed left the hero can still step onto hard ground, the Stone or a town, in every direction', () => {
    for (let i = 0; i < 10; i++) {
      const state = onMap(createGame(`four-${i}`, solo, [{ id: 'p1', character: hero }]));
      const p = currentPlayer(state);
      for (const cell of state.map.cells) {
        if (cell.terrain === 'void' || cell.terrain === 'river') continue;
        p.position = cell.index; p.cameFrom = null; p.speedLeft = 1; p.staminaLeft = 3;
        const moves = legalActions(state, 'p1').filter((a) => a.type === 'move').map((a) => (a as { to: number }).to);
        expect(moves.sort()).toEqual(neighbours(state.map, cell.index).sort());
      }
    }
  });

  it('hard ground still costs 2 Speed when there is enough, and the last point when not', () => {
    const state = onMap(createGame('four-cost', solo, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(state);
    const to = state.map.cells.find((c) => c.terrain === 'core')!.index;
    const from = neighbours(state.map, to)[0]!;
    p.position = from; p.cameFrom = null; p.speedLeft = 3; p.staminaLeft = 3;
    let s = applyAction(state, 'p1', { type: 'move', to });
    expect(currentPlayer(s).speedLeft).toBe(1);
    s = applyAction(s, 'p1', { type: 'move', to: from });
    expect(currentPlayer(s).speedLeft).toBe(0);
    expect(legalActions(s, 'p1').some((a) => a.type === 'move')).toBe(false);
  });
});
