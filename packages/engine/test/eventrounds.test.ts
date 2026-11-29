import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, Rng, type CharacterInput, type GameConfig } from '../src';
import { effectBonus } from '../src/terrain';
import { runOutcomes } from '../src/events';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

// Jacob, 2026-11-29: "trwa jedną rundę" = until the end of the NEXT round, one full round.
describe('timed event effects last full rounds', () => {
  it('a 1-round penalty (the Tempest) lasts through the whole next round, then ends', () => {
    let g = onMap(createGame('r', solo, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(g);
    const round = g.round;
    const stamina = p.character.stamina;
    runOutcomes(g, p, new Rng(1), [{ do: 'effect', target: 'all', amount: -10, rounds: 1 }, { do: 'effect', target: 'stamina', amount: -1, rounds: 1 }], 10);
    expect(effectBonus(p, round, 'str')).toBe(-10);
    g = applyAction(g, 'p1', { type: 'endTurn' });
    expect(g.round).toBe(round + 1);
    const next = currentPlayer(g);
    expect(effectBonus(next, g.round, 'str')).toBe(-10);
    expect(next.staminaLeft).toBe(Math.max(0, stamina - 1));
    g = applyAction(g, 'p1', { type: 'endTurn' });
    expect(effectBonus(currentPlayer(g), g.round, 'str')).toBe(0);
  });

  it('N rounds means N full rounds after the one it happens in', () => {
    const g = onMap(createGame('r', solo, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(g);
    runOutcomes(g, p, new Rng(1), [{ do: 'effect', target: 'dex', amount: 10, rounds: 3 }]);
    expect(p.effects.at(-1)!.untilRound).toBe(g.round + 3);
  });
});
