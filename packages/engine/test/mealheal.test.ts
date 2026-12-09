import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, type CharacterInput, type GameConfig } from '../src';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

describe('a meal heals 1 Vitality (Jacob, 2026-12-09)', () => {
  it('eating restores 1 Vitality and logs it', () => {
    const g = onMap(createGame('meal-heal', solo, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(g);
    p.character.food = 3;
    p.character.vitality = p.character.maxVitality - 3;
    const before = p.character.vitality;
    const after = applyAction(g, 'p1', { type: 'eat' });
    expect(currentPlayer(after).character.vitality).toBe(before + 1);
    expect(after.log.some((e) => e.type === 'ate' && e.healed === 1)).toBe(true);
  });
  it('never goes above the maximum', () => {
    const g = onMap(createGame('meal-heal2', solo, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(g);
    p.character.food = 3;
    p.character.vitality = p.character.maxVitality;
    const after = applyAction(g, 'p1', { type: 'eat' });
    expect(currentPlayer(after).character.vitality).toBe(p.character.maxVitality);
    expect(after.log.some((e) => e.type === 'ate' && e.healed === 0)).toBe(true);
  });
});
