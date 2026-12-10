import { VAULT_RELICS } from '@hp/content';
import { DIFFICULTIES, WIN_MODES, type Difficulty, type GameConfig, type SizePreset } from './config';
import { seedFromString } from './rng';
import { giveRelic } from './gear';
import { gainXp, log } from './progress';
import { GIFTS_BUILT, grantGift } from './gifts';
import type { GameState, PlayerState } from './state';

/**
 * The Daily Game (Jacob, 2026-12-10): one map for everyone each day, with its own menu entry and rewards
 * no other game pays. Each hero may finish a given day's game once; the first finish pays, later ones never.
 */
export const DAILY_PREFIX = 'daily-';

export const isDailySeed = (seed: string): boolean => seed.startsWith(DAILY_PREFIX);

/** The day of a daily seed as a number such as 20261210, kept on the hero's career to remember it was finished. */
export const dailyDay = (seed: string): number => Number(seed.slice(DAILY_PREFIX.length).replace(/-/g, '')) || 0;

/** Whether a hero's career already holds a finished Daily Game for this seed. */
export const dailyDone = (career: Record<string, { daily?: number }> | undefined, seed: string): boolean =>
  Object.values(career ?? {}).some((c) => c.daily === dailyDay(seed));

/** A YYYYMMDD day as a count of days, to tell whether two days follow each other. */
const dayNumber = (day: number): number => Date.UTC(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100) / 86_400_000;

/** How many Daily Games in a row the hero finished on the days right before `day` (0 when not yesterday). */
export function dailyRunBefore(days: number[] | undefined, day: number): number {
  const set = new Set((days ?? []).filter((d) => Number.isInteger(d)).map(dayNumber));
  let n = 0;
  for (let d = dayNumber(day) - 1; set.has(d); d--) n++;
  return n;
}

/** Daily Games finished day after day that earn the Blessing of the Day (a Gift). */
export const BLESSING_STREAK = 7;

/** Gold, XP and (while any is left to find) a relic for the first finish of a day's game. */
/** Gold scales with the hero's level: 10 at level 1, 2 more per level (Jacob, 2026-12-10: 60 was far too much). */
export const dailyGold = (level: number): number => 8 + 2 * Math.max(1, level);
/** The XP of a normal, medium day; see `dailyXp`. */
export const DAILY_XP = 60;
/** What a hero gets instead of a relic once it has found them all. */
export const dailyGoldNoRelic = (level: number): number => 2 * dailyGold(level);

const DAILY_DIFFICULTIES: Difficulty[] = ['normal', 'hard', 'hard', 'nightmare'];
const DAILY_SIZES: SizePreset[] = ['medium', 'medium', 'long'];
/** What a bigger map adds to the XP reward (medium is the reference). */
const SIZE_XP: Record<SizePreset, number> = { short: 0.8, medium: 1, long: 1.25, epic: 1.5 };

/** The day's setup: size, difficulty (never below normal) and way to win differ from day to day, the same for every hero. */
export function dailyConfig(seed: string): GameConfig {
  const n = seedFromString(seed);
  return {
    size: DAILY_SIZES[Math.floor(n / 8) % DAILY_SIZES.length]!,
    difficulty: DAILY_DIFFICULTIES[Math.floor(n / 24) % DAILY_DIFFICULTIES.length]!,
    winMode: WIN_MODES[n % WIN_MODES.length]!,
    multiplayer: false,
  };
}

/** XP for finishing a day's game: 60 at the reference (normal, medium), more for a harder or bigger day. */
export function dailyXp(config: GameConfig): number {
  return Math.round(DAILY_XP * DIFFICULTIES[config.difficulty].xp * SIZE_XP[config.size]);
}

/** Relics that can come from a Daily Game: every unique one, starting from a different one each day. */
export function dailyRelicPool(seed: string): string[] {
  const all = [...new Set(Object.values(VAULT_RELICS).flat())];
  const at = seedFromString(seed) % all.length;
  return [...all.slice(at), ...all.slice(0, at)];
}

/** Pays the winner of a Daily Game. The caller makes sure the hero has not finished this day's game before. */
export function payDaily(state: GameState, player: PlayerState): void {
  if (player.counters.dailyWon) return;
  player.counters.dailyWon = dailyDay(state.seed);
  const relic = giveRelic(state, player, dailyRelicPool(state.seed));
  const level = player.character.level;
  const gold = relic ? dailyGold(level) : dailyGoldNoRelic(level);
  player.character.gold += gold;
  log(state, { type: 'change', player: player.id, change: { what: 'gold', amount: gold } });
  const xp = dailyXp(state.config);
  gainXp(state, player, xp);
  log(state, { type: 'change', player: player.id, change: { what: 'xp', amount: xp } });
  // Seven days in a row: the Blessing of the Day.
  if ((player.counters.dailyRun ?? 0) + 1 >= BLESSING_STREAK && GIFTS_BUILT.includes('gift-blessing')) grantGift(state, player, 'gift-blessing', (e) => log(state, e));
}
