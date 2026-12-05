import { TERRAINS, TERRAIN_IDS, type TerrainAction, type TerrainId } from '@hp/content';
import { insideMap } from './mapgen';
import type { Rng } from './rng';
import type { GameState } from './state';

/**
 * Jacob's rules (2026-11-26): a successful hunt, gathering, herb picking or mining empties that
 * resource on the fragment for 3 rounds, for every hero. A fragment is covered by dark matter again
 * 5 rounds after it was discovered, and a new random fragment lies hidden beneath it (Jacob, 2026-11-28:
 * the count starts at discovery and walking over the fragment again does not restart it). A resource used up
 * there stays used up under the new fragment until its 3 rounds have passed.
 */
export const DEPLETION_ROUNDS = 3;
export const COVER_AFTER_ROUNDS = 5;

/** Terrain actions that use up the fragment's resource when they succeed. */
export const DEPLETING_ACTIONS: TerrainAction[] = ['hunt', 'gather', 'herbalism', 'mine'];

const key = (cell: number, action: TerrainAction) => `${cell}:${action}`;

/**
 * How many successes a resource gives before it is used up: fishing on a lake twice, everything else once
 * (Jacob, 2026-11-28: "na jeziorze można łowić 2 razy ... nad rzeką można łowić tylko 1").
 */
export function resourceUses(terrain: string, action: TerrainAction): number {
  return action === 'hunt' && terrain === 'lake' ? 2 : 1;
}

/** Successes still left on a fragment's resource before it is used up. */
export function resourceLeft(state: Pick<GameState, 'round' | 'depleted' | 'taken'>, cell: number, terrain: string, action: TerrainAction): number {
  if (depletedUntil(state, cell, action) !== null) return 0;
  return Math.max(0, resourceUses(terrain, action) - (state.taken?.[key(cell, action)] ?? 0));
}

/** The round from which the resource for `action` is back on `cell`, or null when it is there now. */
export function depletedUntil(state: Pick<GameState, 'round' | 'depleted'>, cell: number, action: TerrainAction): number | null {
  const until = state.depleted?.[key(cell, action)];
  return until !== undefined && until > state.round ? until : null;
}

/** The resources used up on a fragment right now, with the round each comes back. */
export function depletedActions(state: Pick<GameState, 'round' | 'depleted'>, cell: number): { action: TerrainAction; until: number }[] {
  return DEPLETING_ACTIONS.flatMap((action) => {
    const until = depletedUntil(state, cell, action);
    return until === null ? [] : [{ action, until }];
  });
}

/**
 * A successful action takes one use of the resource; the last use empties it until DEPLETION_ROUNDS rounds later.
 * Returns that round, or null while uses are left.
 */
export function deplete(state: GameState, cell: number, action: TerrainAction, terrain: string): number | null {
  const k = key(cell, action);
  const taken = (state.taken?.[k] ?? 0) + 1;
  if (taken < resourceUses(terrain, action)) {
    (state.taken ??= {})[k] = taken;
    return null;
  }
  if (state.taken) delete state.taken[k];
  const until = state.round + DEPLETION_ROUNDS;
  (state.depleted ??= {})[k] = until;
  return until;
}

/** A fragment is discovered (stepped on or seen from afar) this round: its 5 rounds start now. */
export function markVisit(state: GameState, cell: number) {
  if (cell < 0) return;
  (state.lastVisit ??= {})[cell] ??= state.round;
}

/**
 * Fragments the dark matter can take back: everything but the centre. Villages, inns and cities go dark like
 * any other fragment and come back as wild land (Jacob, 2026-12-04, overruling the 2026-11-28 rule).
 */
export function coverable(terrain: string): terrain is TerrainId {
  return terrain !== 'core' && terrain !== 'void' && terrain in TERRAINS;
}

/** In a Stone game the last city stays, or the Stone could never be handed over. */
function lastCity(state: GameState, cell: number): boolean {
  return state.config.winMode === 'stone' && state.map.cells[cell]?.terrain === 'city'
    && state.map.cells.filter((c) => c.terrain === 'city').length <= 1;
}

/** Natural terrain for a fragment that is hidden again, weighted by how common it is on this map. */
export function newTerrain(state: GameState, rng: Rng): TerrainId {
  const natural = TERRAIN_IDS.filter((id) => TERRAINS[id].drawsEvent);
  const counts = natural.map((id) => 1 + state.map.cells.filter((c) => c.terrain === id).length);
  return natural[rng.weighted(counts)]!;
}

/**
 * At the start of a round: every fragment discovered COVER_AFTER_ROUNDS rounds ago goes dark for
 * everyone and gets a new random terrain. A fragment a hero stands on waits until they leave it.
 * Returns the fragments covered.
 */
export function coverForgotten(state: GameState, rng: Rng): number[] {
  const seen = (state.lastVisit ??= {});
  // Games saved before the count existed (or fragments seen without it): the count starts now.
  for (const p of state.players) for (const cell of p.revealed) seen[cell] ??= state.round;
  const occupied = new Set(state.players.map((p) => p.position));
  const covered: number[] = [];
  // Resources whose round has come are back: their marks are no longer needed.
  for (const [k, until] of Object.entries(state.depleted ?? {})) if (until <= state.round) delete state.depleted![k];
  for (const [cellKey, round] of Object.entries(seen)) {
    const cell = Number(cellKey);
    if (occupied.has(cell) || state.round - round < COVER_AFTER_ROUNDS) continue;
    const c = state.map.cells[cell];
    delete seen[cell];
    // The centre and the dungeon's entrance stay where they are; so does the last city of a Stone game.
    if (!c || !insideMap(c) || !coverable(c.terrain) || state.dungeon?.cell === cell || lastCity(state, cell)) continue;
    c.terrain = newTerrain(state, rng);
    for (const p of state.players) {
      // Seen once, it still counts for exploring the map after the dark matter takes it (Jacob, 2026-12-04).
      if (p.revealed.includes(cell)) {
        const seen = (p.seen ??= [...p.revealed]);
        if (!seen.includes(cell)) seen.push(cell);
      }
      p.revealed = p.revealed.filter((x) => x !== cell);
      delete p.counters[`peeked:${cell}`];
    }
    // Used-up resources stay used up on the new fragment until their round comes (Jacob, 2026-11-28): a hunted
    // forest that went dark and came back as forest must not offer the hunt again the next move.
    for (const k of Object.keys(state.taken ?? {})) if (k.startsWith(`${cell}:`)) delete state.taken![k];
    covered.push(cell);
  }
  return covered;
}

/**
 * A hero who woke with no safe place found steps in again from one of the 4 sides and must find a NEW fragment
 * there (Jacob, 2026-12-05): a lit entry fragment goes dark under them and takes a fresh random terrain, so the
 * discovery reveal and its resources are shown in full. Unaffected: the centre, the dungeon entrance, towns.
 */
export function renewForRebirth(state: GameState, cell: number, rng: Rng) {
  const c = state.map.cells[cell];
  if (!c || !coverable(c.terrain) || state.dungeon?.cell === cell || !state.map.cells[cell]) return;
  if (!state.players.some((p) => p.revealed.includes(cell))) return;
  if (state.players.some((p) => p.position === cell)) return;
  c.terrain = newTerrain(state, rng);
  for (const p of state.players) {
    p.revealed = p.revealed.filter((x) => x !== cell);
    delete p.counters[`peeked:${cell}`];
  }
  if (state.lastVisit) delete state.lastVisit[cell];
  for (const k of Object.keys(state.taken ?? {})) if (k.startsWith(`${cell}:`)) delete state.taken![k];
}
