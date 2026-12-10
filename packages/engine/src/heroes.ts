import { DEFAULT_DICE, DEFAULT_LOOK, type Attributes, type DiceLook, type HeroLook, type ProfessionId, type RaceId } from '@hp/content';
import { cleanDice, cleanLook, MISSIONS_KEPT, validateCharacter, type CharacterInput, type HeroGrowth } from './character';
import { EngineError } from './errors';
import { careerProgress, type GameCareer } from './missions';
import type { HeroJournal } from './journal';
import type { HeroBadges } from './badges';
import type { HeroWorld } from './world';

/**
 * A hero is made once and kept apart from games: the same hero can play several games at
 * once. A hero is made either for single player or for multiplayer, never both. Missions
 * are drawn for each game, so they are chosen when a game starts, not here.
 */
export interface Hero {
  id: string;
  mode: 'solo' | 'multi';
  name: string;
  race: RaceId;
  profession: ProfessionId;
  bonus: Partial<Attributes>;
  look: HeroLook;
  dice: DiceLook;
  createdAt: string;
  /** Each game's share of the career goals, by game: kept on the hero, never sent when making one. */
  career?: Record<string, GameCareer>;
  /** What the hero has grown into over its games (Jacob, 2026-11-26): the furthest any game took it. */
  growth?: HeroGrowth;
  /** The hero journal: entries from every game, Inspiration and the current vow (Jacob, 2026-11-27). */
  journal?: HeroJournal;
  /** Badges earned and deeds counted in every game (Jacob, 2026-11-28); purely for show. */
  badges?: HeroBadges;
  /** The hero's progress in the fixed world between games (Jacob, 2026-11-28). */
  world?: HeroWorld;
  /** The career title the player chose to wear (a career mission id); '' for none, unset for the newest one earned. */
  title?: string;
}

export type NewHero = Omit<Hero, 'id' | 'createdAt' | 'career' | 'growth' | 'journal' | 'badges' | 'world' | 'title'>;

/**
 * Keeps the hero's furthest development: a game's latest state replaces the kept one when it has at least as
 * much XP. A hero can play several games at once; the one that took it furthest is the one it carries on with.
 */
export function withGrowth(kept: HeroGrowth | undefined, game: HeroGrowth): HeroGrowth {
  return !kept || game.xp >= kept.xp ? game : kept;
}

/** How many games a hero's career remembers; the oldest drop off past this. */
export const CAREER_GAMES = 200;

/** The hero's career with one game's latest share written in. */
export function withCareer(career: Hero['career'], game: string, share: GameCareer): Record<string, GameCareer> {
  const next = { ...(career ?? {}), [game]: share };
  const keys = Object.keys(next);
  for (const k of keys.slice(0, Math.max(0, keys.length - CAREER_GAMES))) delete next[k];
  return next;
}

const PLACEHOLDER_MISSIONS = ['hunter'];

/** Checks a hero the same way a character is checked, without missions. Returns a clean copy. */
export function validateHero(input: NewHero): NewHero {
  if (input?.mode !== 'solo' && input?.mode !== 'multi') throw new EngineError('hero.mode', 'A hero is for single player or for multiplayer.');
  const hero: NewHero = {
    mode: input.mode,
    name: String(input.name ?? '').trim().slice(0, 24),
    race: input.race,
    profession: input.profession,
    bonus: { ...input.bonus },
    look: cleanLook({ ...DEFAULT_LOOK, ...input.look }),
    dice: cleanDice({ ...DEFAULT_DICE, ...input.dice }),
  };
  validateCharacter({ ...heroCharacter(hero as Hero, PLACEHOLDER_MISSIONS) });
  return hero;
}

/** The character a hero brings into a new game, with the missions chosen for it. */
export function heroCharacter(hero: Pick<Hero, 'name' | 'race' | 'profession' | 'bonus' | 'look' | 'dice' | 'growth' | 'journal' | 'badges' | 'world'> & Partial<Pick<Hero, 'career'>> & { id?: string }, missions: string[]): CharacterInput {
  const dailyDays = [...new Set(Object.values(hero.career ?? {}).map((c) => c.daily).filter((d): d is number => typeof d === 'number'))].sort((a, b) => a - b).slice(-14);
  if (missions.length !== MISSIONS_KEPT) throw new EngineError('character.missions', `Keep exactly ${MISSIONS_KEPT} missions.`);
  return {
    name: hero.name, race: hero.race, profession: hero.profession, bonus: { ...hero.bonus }, missions: [...missions], look: { ...hero.look }, dice: { ...hero.dice },
    ...(hero.id ? { heroId: hero.id } : {}),
    ...(hero.growth ? { growth: structuredClone(hero.growth) } : {}),
    ...(hero.journal ? { journal: structuredClone(hero.journal) } : {}),
    ...(hero.badges ? { badges: structuredClone(hero.badges) } : {}),
    ...(hero.world?.purse && (hero.world.purse.xp || hero.world.purse.gold) ? { purse: { ...hero.world.purse } } : {}),
    ...(dailyDays.length ? { dailyDays } : {}),
  };
}

/** Whether a hero may play a game: single-player heroes only solo games, multiplayer heroes only multiplayer ones. */
export function heroFits(hero: Pick<Hero, 'mode'>, multiplayer: boolean): boolean {
  return hero.mode === (multiplayer ? 'multi' : 'solo');
}

/** A hero plays at most this many games at once (Jacob, 2026-11-26). */
export const HERO_GAMES = 3;

/**
 * Distinct unfinished games a hero is in, counted once each however many saves hold them. This is the only thing
 * that limits a hero: it never hides the hero from the pick list (Jacob, 2026-12-05).
 */
export function heroGamesInPlay(heroId: string, games: { seed: string; winner: string | null; players: { character: { heroId?: string } }[] }[]): number {
  const seeds = new Set<string>();
  for (const g of games) if (!g.winner && g.players.some((p) => p.character.heroId === heroId)) seeds.add(g.seed);
  return seeds.size;
}


/** Career titles a hero has earned, in the order of the career goals. */
export function earnedTitles(hero: Pick<Hero, 'career'>): string[] {
  return careerProgress(Object.values(hero.career ?? {})).filter((p) => p.done).map((p) => p.id);
}

/** The title the hero wears: the chosen one, none when switched off, else the newest earned (Jacob, 2026-12-09). */
export function wornTitle(hero: Pick<Hero, 'career' | 'title'>): string | null {
  const earned = earnedTitles(hero);
  if (hero.title === '') return null;
  if (hero.title && earned.includes(hero.title)) return hero.title;
  return earned[earned.length - 1] ?? null;
}

/** A title choice, checked: only earned titles can be worn; null takes the title off. */
export function chooseTitle(hero: Pick<Hero, 'career'>, id: string | null): string {
  if (id === null) return '';
  if (!earnedTitles(hero).includes(id)) throw new EngineError('hero.title', 'That title has not been earned.');
  return id;
}
