/** Game setup choices: how long and how hard a game is. */
import type { TerrainId } from '@hp/content';

export type SizePreset = 'short' | 'medium' | 'long' | 'epic';
export type Difficulty = 'easy' | 'normal' | 'hard' | 'nightmare';
/** The ways a game can be won (Jacob, 2026-12-04: six new modes beside the Stone and Exploration). */
export const WIN_MODES = ['stone', 'exploration', 'beast', 'caravan', 'shards', 'escape', 'contracts', 'dungeon'] as const;
/**
 * Modes only for games of several heroes (Jacob, 2026-12-12): 'keys' is the co-op hunt for the Keys
 * (the team wins together), 'keyHunt' the rivalry (the hero with most Keys wins). Kept apart from
 * WIN_MODES, so the Daily Game's choice of mode stays as it was.
 */
export const MULTI_ONLY_MODES = ['keys', 'keyHunt'] as const;
export type WinMode = (typeof WIN_MODES)[number] | (typeof MULTI_ONLY_MODES)[number];
/**
 * Exploration does not fit a game of several heroes (Jacob, 2026-12-12), nor does the caravan escort
 * (Jacob, 2026-12-21: no driver to share). 'keyHunt' stays valid, but the setup screen offers it as a
 * variant of 'keys' (together or a race), not as a mode of its own.
 */
export const MULTI_MODES: readonly WinMode[] = ['keys', 'keyHunt', 'stone', 'escape', 'beast', 'shards', 'contracts', 'dungeon'];
/** Can this mode be played alone, or with others? */
export const modeAllowed = (mode: string, multiplayer: boolean): mode is WinMode =>
  multiplayer ? (MULTI_MODES as readonly string[]).includes(mode) : (WIN_MODES as readonly string[]).includes(mode);
/** Modes where the heroes win (or lose) together. */
export const isTeamMode = (mode: string) => mode === 'keys';

/** Square maps. On even sides the Stone of Beginnings sits on one of the 4 middle fragments. */
export const SIZE_PRESETS: Record<SizePreset, { width: number; height: number }> = {
  short: { width: 5, height: 5 }, // 25
  medium: { width: 6, height: 6 }, // 36
  long: { width: 7, height: 7 }, // 49
  epic: { width: 8, height: 8 }, // 64
};

export interface DifficultySettings {
  testModifier: number;
  /** "Harder towards the centre": -10 to tests per danger level, more XP. */
  dangerRings: boolean;
  enemyVitality: number;
  startFood: number;
  /** Weight of hostile event cards compared with the deck as written. */
  hostileEvents: number;
  xp: number;
}

export const DIFFICULTIES: Record<Difficulty, DifficultySettings> = {
  easy: { testModifier: 10, dangerRings: false, enemyVitality: 0.8, startFood: 7, hostileEvents: 0.7, xp: 0.75 },
  normal: { testModifier: 0, dangerRings: false, enemyVitality: 1, startFood: 5, hostileEvents: 1, xp: 1 },
  hard: { testModifier: 0, dangerRings: true, enemyVitality: 1.2, startFood: 4, hostileEvents: 1.3, xp: 1.5 },
  nightmare: { testModifier: -10, dangerRings: true, enemyVitality: 1.4, startFood: 3, hostileEvents: 1.6, xp: 2 },
};

/** Outlines a map can take. Each grows evenly from the middle, so no shape ends up as a thin strip. */
export type MapShape = 'square' | 'rectangle' | 'rhombus' | 'circle' | 'pentagon' | 'hexagon';
export const MAP_SHAPES: MapShape[] = ['square', 'rectangle', 'rhombus', 'circle', 'pentagon', 'hexagon'];

/** Jacob (2026-11-25): any number of fragments, but no fewer than 25. */
export const MIN_TILES = 25;
export const MAX_TILES = 144;

/** The player's own map: how many fragments, in what outline, and how many of each terrain (the Stone's fragment not counted). */
export interface MapSetup {
  tiles: number;
  shape: MapShape;
  /** Left out: the game's recommended mix for this many fragments. */
  terrain?: Partial<Record<TerrainId, number>>;
}

/** The size band a number of fragments falls in; missions scale their targets by it. */
export function sizeForTiles(tiles: number): SizePreset {
  if (tiles <= 30) return 'short';
  if (tiles <= 42) return 'medium';
  if (tiles <= 56) return 'long';
  return 'epic';
}

export interface GameConfig {
  size: SizePreset;
  /** A custom map. Without it the map is the square of the size preset. */
  map?: MapSetup;
  difficulty: Difficulty;
  winMode: WinMode;
  multiplayer: boolean;
  /** A shared journey (Jacob, 2026-12-21): the heroes start as one party; only the host's Nakama may join. */
  journey?: boolean;
}

/** Danger level of a fragment: +1 for every 2 rings closer to the centre than the outer edge. */
export function dangerLevel(ring: number, maxRing: number, settings: DifficultySettings): number {
  if (!settings.dangerRings) return 0;
  return Math.floor((maxRing - ring) / 2);
}
