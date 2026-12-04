import { describe, expect, it } from 'vitest';
import { spentInFight } from '../src';

describe('cards spent for the rest of a fight', () => {
  it('a once-a-fight card lies sideways once played, others stay up', () => {
    expect(spentInFight({ once: ['warrior-behead'] }, 'warrior-behead')).toBe(true);
    expect(spentInFight({ once: ['warrior-behead'] }, 'warrior-intimidate')).toBe(false);
  });
  it('cards tracked by their own flags', () => {
    expect(spentInFight({ stanceUsed: true }, 'guardian-stance')).toBe(false);
    expect(spentInFight({ stances: 2 }, 'guardian-stance')).toBe(false);
    expect(spentInFight({ stances: 3 }, 'guardian-stance')).toBe(true);
    expect(spentInFight({ studied: true }, 'warrior-strategist')).toBe(true);
    expect(spentInFight({ blindUsed: true }, 'cavedelver-blind')).toBe(true);
    expect(spentInFight({ arrows: 1 }, 'trapper-poison-arrow')).toBe(false);
    expect(spentInFight({ arrows: 2 }, 'trapper-poison-arrow')).toBe(true);
    expect(spentInFight({}, 'guardian-stance')).toBe(false);
  });
});

describe('cards that come back after a few rounds', () => {
  it('lie sideways until their rounds have passed', async () => {
    const { onCooldown, RECIPE_EVERY } = await import('../src/cardsHigh');
    const a = { counters: { recipeRound: 4 } as Record<string, number> };
    expect(onCooldown(4, a, 'gourmet-recipe')).toBe(true);
    expect(onCooldown(4 + RECIPE_EVERY, a, 'gourmet-recipe')).toBe(false);
    expect(onCooldown(4, { counters: {} }, 'gourmet-recipe')).toBe(false);
  });
});
