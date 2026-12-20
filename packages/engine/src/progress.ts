import { ENEMIES } from '@hp/content';
import { levelForXp, levelUp } from './character';
import { DIFFICULTIES, dangerLevel } from './config';
import { insideMap, landAt, neighbours } from './mapgen';
import { trackMissions } from './missions';
import { trackBadges } from './badges';
import type { Rng } from './rng';
import { OUTSIDE, type GameState, type LogEntry, type PlayerState } from './state';
import { effectBonus, type WorldView } from './terrain';
import { startSpeed } from './cardsHigh';
import { trackGifts } from './gifts';
import { depletedUntil, markVisit } from './tiles';

export function log(state: GameState, entry: LogEntry) {
  state.log.push(entry);
  state.logSeq++;
  trackMissions(state, entry);
  trackBadges(state, entry, (e) => log(state, e));
  trackGifts(state, entry, (e) => log(state, e));
}

export function worldView(state: GameState): WorldView {
  return {
    round: state.round,
    difficulty: state.config.difficulty,
    // A hero not yet on the map (position -1) stands on no terrain: '' gives no terrain bonus (a diver, druid or cave delver crashed the host's first screen).
    terrainAt: (cell) => (cell < 0 ? '' : landAt(state.map, cell)),
    // A hero not yet on the map (position -1) stands on the outermost ring: no danger (it used to crash the screen).
    ringAt: (cell) => state.map.cells[cell]?.ring ?? state.map.maxRing,
    maxRing: state.map.maxRing,
    near: (cell) => (cell < 0 ? [] : neighbours(state.map, cell)),
    depleted: (cell, action) => depletedUntil(state, cell, action) !== null,
  };
}

/** Adds XP and applies every level reached on the way. */
export function gainXp(state: GameState, player: PlayerState, xp: number) {
  const c = player.character;
  c.xp += xp;
  const target = levelForXp(c.xp);
  while (c.level < target) {
    const cards = levelUp(c, c.level + 1);
    log(state, { type: 'levelUp', player: player.id, level: c.level, ...(cards.length ? { cards } : {}) });
  }
}

/** Notes a fragment as seen for good: it counts for exploring the map even after the dark matter takes it back. */
export function markSeen(player: PlayerState, cell: number) {
  const seen = (player.seen ??= [...player.revealed]);
  if (!seen.includes(cell)) seen.push(cell);
}

/** Fragments of this map the player has ever seen (stepped on or peeked) this game. */
export function seenFragments(state: GameState, player: PlayerState): Set<number> {
  const out = new Set<number>(player.seen ?? []);
  for (const cell of player.revealed) out.add(cell);
  for (const cell of out) if (!state.map.cells[cell] || !insideMap(state.map.cells[cell]!)) out.delete(cell);
  return out;
}

/** The "reveal every fragment" goal: how many fragments of the map have been seen, out of all of them. */
export function explorationProgress(state: GameState, player: PlayerState): { count: number; target: number } {
  return { count: seenFragments(state, player).size, target: state.map.cells.filter(insideMap).length };
}

/**
 * Reveals a fragment for one player: +1 XP, more in the danger rings. Returns true if it was new.
 * Drawing the event is up to the caller, since being pushed by an event does not draw another.
 */
export function reveal(state: GameState, player: PlayerState, cell: number, rng?: Rng, opts: { peek?: boolean } = {}): boolean {
  const settings = DIFFICULTIES[state.config.difficulty];
  const xp = settings.xp * (1 + dangerLevel(state.map.cells[cell]!.ring, state.map.maxRing, settings));
  // A fragment only seen from afar (Lookout) gives its XP when the hero first steps on it (Jacob, 2026-11-26).
  const peeked = `peeked:${cell}`;
  if (player.revealed.includes(cell)) {
    if (!opts.peek && player.counters[peeked]) {
      delete player.counters[peeked];
      gainXp(state, player, xp);
      log(state, { type: 'revealed', player: player.id, cell, xp });
    }
    return false;
  }
  player.revealed.push(cell);
  markSeen(player, cell);
  markVisit(state, cell);
  if (opts.peek) {
    player.counters[peeked] = 1;
    log(state, { type: 'revealed', player: player.id, cell, xp: 0 });
    return true;
  }
  gainXp(state, player, xp);
  log(state, { type: 'revealed', player: player.id, cell, xp });
  // Seer: a 1 on a d6 when a new fragment opens foresees what comes, +10 to all base attributes for the round.
  if (rng && player.character.cards.includes('mystic-seer')) {
    const die = rng.die(6);
    if (die === 1) player.effects.push({ id: 'seer', attribute: 'all', amount: 10, untilRound: state.round });
    log(state, { type: 'card', player: player.id, card: 'mystic-seer', ok: die === 1, roll: die });
  }
  return true;
}

/** Hunger rounds a hero who starved to death wakes with: both penalties paid, 3 rounds before starving again. */
const STARVED_WAKE = 6;

/** Places a hero can wake in after death: an inn, a village or a city (Jacob, 2026-11-30). */
export const SAFE_TERRAINS = ['inn', 'village', 'city'] as const;

/**
 * Where a hero who dies at `from` wakes: the nearest safe place they have found on the map (fewest steps,
 * a city before a village before an inn on a tie), or OUTSIDE when none is found yet (the hero chooses a side to step in from again).
 */
export function respawnCell(state: GameState, player: PlayerState, from: number): number {
  const { width } = state.map;
  let best = OUTSIDE;
  let bestScore = Infinity;
  if (from >= 0) {
    for (const cell of player.revealed) {
      const terrain = state.map.cells[cell]?.terrain;
      const rank = (SAFE_TERRAINS as readonly string[]).indexOf(terrain ?? '');
      if (rank < 0) continue;
      const steps = Math.abs((cell % width) - (from % width)) + Math.abs(Math.floor(cell / width) - Math.floor(from / width));
      const score = steps * 10 + (SAFE_TERRAINS.length - 1 - rank);
      if (score < bestScore) { bestScore = score; best = cell; }
    }
  }
  return best;
}

/**
 * Death: the hero wakes with half Vitality at the nearest safe place found on the map (inn, village, city),
 * or where they stepped in if they have found none yet (Jacob, 2026-11-30).
 * Food and hunger stay as they were at death (Jacob, 2026-11-27); a thinking foe that killed the hero takes their gold.
 */
export function respawn(state: GameState, player: PlayerState) {
  const c = player.character;
  log(state, { type: 'died', player: player.id });
  const robber = player.combat?.foes.find((f) => !f.tamed && f.vitality > 0 && ENEMIES[f.enemy]?.sentient)
    ?? player.combat?.foes.find((f) => !f.tamed && ENEMIES[f.enemy]?.sentient);
  if (robber && c.gold > 0) {
    log(state, { type: 'robbed', player: player.id, enemy: robber.enemy, gold: c.gold });
    c.gold = 0;
  }
  const wake = respawnCell(state, player, player.position);
  // No safe place found: back outside the map to choose one of the 4 sides and discover a new fragment (Jacob, 2026-12-05).
  if (wake === OUTSIDE) player.counters.rebirth = 1;
  player.position = wake;
  player.cameFrom = null;
  player.combat = null;
  player.pendingEvent = null;
  player.delve = null;
  player.conditions = [];
  player.hasStone = false;
  player.effects = player.effects.filter((e) => e.untilRound > 100_000);
  c.vitality = Math.ceil(c.maxVitality / 2);
  // Starving to death does not start the hunger over; otherwise the hero is as hungry as before.
  if (player.roundsWithoutFood >= 9) player.roundsWithoutFood = STARVED_WAKE;
  // The hero wakes as at the start of a new round: Speed and Stamina renewed (Jacob, 2026-12-07), so stepping in works at once.
  player.speedLeft = startSpeed(state, player);
  player.staminaLeft = Math.max(0, c.stamina + effectBonus(player, state.round, 'stamina'));
  log(state, { type: 'respawned', player: player.id, cell: wake, place: wake === OUTSIDE ? undefined : state.map.cells[wake]?.terrain });
}
