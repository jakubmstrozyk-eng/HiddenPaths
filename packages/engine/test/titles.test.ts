import { describe, expect, it } from 'vitest';
import { chooseTitle, earnedTitles, wornTitle, type GameCareer, type Hero } from '../src';

const game = (over: Partial<GameCareer>): GameCareer => ({ cards: 0, bestSkill: 0, bestAttribute: 0, rune: false, level: 1, ...over });
const hero = (career: Record<string, GameCareer>, title?: string) => ({ career, title }) as Pick<Hero, 'career' | 'title'>;

describe('career titles', () => {
  const earned = hero({ a: game({ bestAttribute: 70, level: 5 }) });

  it('lists the earned titles in career order', () => {
    expect(earnedTitles(earned)).toEqual(['expert', 'hero']);
    expect(earnedTitles(hero({ a: game({}) }))).toEqual([]);
  });

  it('wears the newest earned title unless the player chose another or none', () => {
    expect(wornTitle(earned)).toBe('hero');
    expect(wornTitle(hero(earned.career!, 'expert'))).toBe('expert');
    expect(wornTitle(hero(earned.career!, ''))).toBeNull();
    expect(wornTitle(hero(earned.career!, 'master'))).toBe('hero');
  });

  it('refuses a title that was not earned', () => {
    expect(chooseTitle(earned, 'expert')).toBe('expert');
    expect(chooseTitle(earned, null)).toBe('');
    expect(() => chooseTitle(earned, 'master')).toThrow();
  });
});
