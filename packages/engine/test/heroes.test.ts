import { describe, expect, it } from 'vitest';
import { createGame, heroCharacter, heroFits, heroGamesInPlay, HERO_GAMES, validateHero, type NewHero } from '../src/index';

const hero: NewHero = {
  mode: 'solo', name: ' Ara ', race: 'keepers', profession: 'wraith', bonus: { dex: 10 },
  look: { head: 2, torso: 1, legs: 0 }, dice: { d6: 'ruby', d10: 'gold', d100: 'void' },
};

describe('heroes', () => {
  it('a hero is checked like a character and trimmed', () => {
    expect(validateHero(hero).name).toBe('Ara');
    expect(() => validateHero({ ...hero, profession: 'warrior' })).toThrow();
    expect(() => validateHero({ ...hero, look: { head: 7, torso: 0, legs: 0 } })).toThrow();
    expect(() => validateHero({ ...hero, look: { head: 0, torso: 0, legs: 0, skin: 'red' } })).toThrow();
    expect(validateHero({ ...hero, look: { head: 4, torso: 3, legs: 4, hair: '#ab12cd', junk: 1 } as never }).look).toEqual({ head: 4, torso: 3, legs: 4, hair: '#ab12cd' });
    expect(() => validateHero({ ...hero, dice: { d6: 'plaid', d10: 'gold', d100: 'void' } })).toThrow();
    expect(() => validateHero({ ...hero, mode: 'both' as never })).toThrow();
  });

  it('a heroine keeps her sex into the game; heroes without one stay men', () => {
    const her = validateHero({ ...hero, look: { head: 3, torso: 0, legs: 0, sex: 'f' } });
    expect(her.look.sex).toBe('f');
    expect(validateHero({ ...hero, look: { head: 0, torso: 0, legs: 0, sex: 'm' } }).look.sex).toBeUndefined();
    expect(validateHero(hero).look.sex).toBeUndefined();
    expect(validateHero({ ...hero, look: { head: 0, torso: 0, legs: 0, sex: 'x' as never } }).look.sex).toBeUndefined();
    const g = createGame('h', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
      [{ id: 'p', character: heroCharacter(her, ['hunter']) }]);
    expect(g.players[0]!.character.look?.sex).toBe('f');
  });

  it('dice keep their finish, engraving and box, and odd ones are refused', () => {
    const dice = { d6: 'ruby', d10: 'gold', d100: 'void', finish: 'pearl', engrave: 'runes', box: 'leather' } as const;
    expect(validateHero({ ...hero, dice: { ...dice, junk: 1 } as never }).dice).toEqual(dice);
    expect(() => validateHero({ ...hero, dice: { ...dice, finish: 'chrome' as never } })).toThrow();
    expect(() => validateHero({ ...hero, dice: { ...dice, engrave: 'neon' as never } })).toThrow();
    expect(() => validateHero({ ...hero, dice: { ...dice, box: 'cardboard' } })).toThrow();
  });

  it('single-player heroes play solo games only, multiplayer heroes multiplayer only', () => {
    expect(heroFits({ mode: 'solo' }, false)).toBe(true);
    expect(heroFits({ mode: 'solo' }, true)).toBe(false);
    expect(heroFits({ mode: 'multi' }, true)).toBe(true);
    expect(heroFits({ mode: 'multi' }, false)).toBe(false);
  });

  it('brings its look and dice into a game, with the missions chosen for that game', () => {
    const g = createGame('h', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
      [{ id: 'p', character: heroCharacter(validateHero(hero), ['hunter']) }]);
    const c = g.players[0]!.character;
    expect(c.look).toEqual({ head: 2, torso: 1, legs: 0 });
    expect(c.dice?.d100).toBe('void');
    expect(c.missions).toEqual(['hunter']);
  });
});

describe('a hero stays pickable whatever saves exist', () => {
  const game = (seed: string, heroId: string, winner: string | null = null) => ({ seed, winner, players: [{ character: { heroId } }] });
  it('counts distinct unfinished games, once however many saves hold them', () => {
    expect(heroGamesInPlay('h1', [game('a', 'h1'), game('a', 'h1'), game('b', 'h1'), game('c', 'h1', 'you'), game('d', 'h2')])).toBe(2);
  });
  it('never makes the hero unfit for a game, even at the limit', () => {
    const full = [game('a', 'h1'), game('b', 'h1'), game('c', 'h1')];
    expect(heroGamesInPlay('h1', full)).toBe(HERO_GAMES);
    expect(heroFits({ mode: 'solo' }, false)).toBe(true);
  });
});
