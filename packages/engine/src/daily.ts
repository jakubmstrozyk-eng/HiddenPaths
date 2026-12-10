import { VAULT_RELICS } from '@hp/content';
import { WIN_MODES, type GameConfig } from './config';
import { seedFromString } from './rng';
import { giveRelic } from './gear';
import { gainXp, log } from './progress';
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

/** Gold, XP and (while any is left to find) a relic for the first finish of a day's game. */
/** Gold scales with the hero's level: 10 at level 1, 2 more per level (Jacob, 2026-12-10: 60 was far too much). */
export const dailyGold = (level: number): number => 8 + 2 * Math.max(1, level);
export const DAILY_XP = 60;
/** What a hero gets instead of a relic once it has found them all. */
export const dailyGoldNoRelic = (level: number): number => 2 * dailyGold(level);

/** Medium map, hard difficulty (danger rings, 1.5x XP), a different way to win each day (all heroes get the same). */
export function dailyConfig(seed: string): GameConfig {
  const mode = WIN_MODES[seedFromString(seed) % WIN_MODES.length]!;
  return { size: 'medium', difficulty: 'hard', winMode: mode, multiplayer: false };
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
  gainXp(state, player, DAILY_XP);
  log(state, { type: 'change', player: player.id, change: { what: 'xp', amount: DAILY_XP } });
}
