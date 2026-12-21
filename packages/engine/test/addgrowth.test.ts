import { describe, expect, it } from 'vitest';
import { addGameGrowth, newWorld, createGame, growthOf, heroCharacter, type HeroGrowth } from '../src/index';

const base = (): HeroGrowth => ({
  level: 2, xp: 120, attributes: { str: 50, dex: 50, con: 50, int: 50, wis: 50, cha: 50 } as never, maxVitality: 30, stamina: 5, unspentPoints: 0,
  skills: { hunting: 1 } as never, cards: ['a', 'b'], gold: 10, inventory: { materials: { iron: 1 } as never, herbs: {}, items: ['potion'] },
});

describe('adding what a game earned to the hero', () => {
  it('sums two games played at once, each counting from its own start', () => {
    const start = base();
    const a = { ...base(), xp: 170, gold: 25, cards: ['a', 'b', 'c'], inventory: { materials: { iron: 3 } as never, herbs: {}, items: ['potion', 'sword'] } };
    const b = { ...base(), xp: 150, gold: 4, inventory: { materials: { iron: 1 } as never, herbs: {}, items: [] } };
    const afterA = addGameGrowth(start, start, a);
    const both = addGameGrowth(afterA, start, b);
    expect(both.xp).toBe(120 + 50 + 30);
    expect(both.gold).toBe(10 + 15 - 6);
    expect(both.cards).toEqual(['a', 'b', 'c']);
    expect(both.inventory!.materials).toEqual({ iron: 3 });
    expect(both.inventory!.items).toEqual(['sword']);
  });

  it('gives the points of a level only the sum reaches, and levels follow the XP', () => {
    const start = base();
    const a = { ...base(), xp: 200 };
    const b = { ...base(), xp: 200 };
    const both = addGameGrowth(addGameGrowth(start, start, a), start, b);
    expect(both.xp).toBe(280);
    expect(both.level).toBe(3);
    expect(addGameGrowth(undefined, start, a)).toBe(a);
  });

  it('records the start of a game before the world purse is paid', () => {
    const hero = { name: 'H', race: 'humans' as const, profession: 'warrior' as const, bonus: {}, look: { head: 0, torso: 0, legs: 0 }, dice: { d6: 'ruby', d10: 'gold', d100: 'void' } as never, id: 'h1', world: { ...newWorld('humans', 'h1'), purse: { xp: 30, gold: 8 } } };
    const g = createGame('s', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false }, [{ id: 'a', character: heroCharacter(hero, ['hunter']) }]);
    const p = g.players[0]!;
    expect(p.startGrowth!.gold).toBe(p.character.gold - 8);
    expect(p.startGrowth!.xp).toBe(p.character.xp - 30);
    expect(growthOf(p.character, p.inventory).gold).toBe(p.character.gold);
  });
});
