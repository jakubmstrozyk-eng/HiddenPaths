import { describe, expect, it } from 'vitest';
import { HERBS } from '@hp/content';
import { createGame, currentPlayer, Rng, type CharacterInput, type GameConfig } from '../src';
import { runOutcomes } from '../src/events';
import { rewardsOf } from '../../../apps/web/src/itemInfo';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

describe('what an event card gives shows on its summary (Jacob, 2026-11-30)', () => {
  it('herbs from a card are named one by one, like items and gold', () => {
    const state = onMap(createGame('herbs', solo, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(state);
    const from = state.log.length;
    runOutcomes(state, p, new Rng(7), [{ do: 'herbs', amount: 3 }, { do: 'gold', amount: 2 }, { do: 'randomItem' }], 601);
    const gains = rewardsOf(state.log.slice(from), 'p1');
    const herbs = gains.filter((g) => g.kind === 'item' && g.id in HERBS).reduce((n, g) => n + (g.kind === 'item' ? g.n : 0), 0);
    expect(herbs).toBe(3);
    expect(gains.some((g) => g.kind === 'gold' && g.amount === 2)).toBe(true);
    expect(gains.some((g) => g.kind === 'item' && !(g.id in HERBS))).toBe(true);
  });
});
