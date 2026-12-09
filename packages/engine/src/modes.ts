/**
 * Game modes beyond the Stone and Exploration (Jacob, 2026-12-04): the Beast hunt, the caravan escort,
 * the three Shards, the escape from the Dark, contract work and the dungeon slayer.
 * Each mode keeps its own small state in `state.mode`; the win check is `modeWon`.
 */
import { ENEMIES, QUIET_CARD, isBountyCard, isDungeonCard } from '@hp/content';
import { insideMap, landAt, neighbours } from './mapgen';
import { log } from './progress';
import { Rng, seedFromString } from './rng';
import type { GameState, LogEntry, PlayerState, Service } from './state';
import type { Difficulty, WinMode } from './config';

/** The beast of the Beast hunt on the hard levels: the Zmij, the strongest foe the game has. */
export const BEAST_ENEMY = 'zmij';
/** The lesser beast on easy and normal: the Zmij is too strong even for a level 3 hero (Jacob, 2026-12-09). */
export const LESSER_BEAST_ENEMY = 'leszy';
/** Which foe the Beast hunt calls out at this difficulty; the difficulty's own multipliers still apply on top. */
export const beastEnemyFor = (difficulty: Difficulty): string => (difficulty === 'hard' || difficulty === 'nightmare' ? BEAST_ENEMY : LESSER_BEAST_ENEMY);
/** A Trace is 6 points: 1 for each new fragment, 2 for each finished event card. 3 Traces call the Beast out. */
export const TRAIL_POINTS = 6;
export const TRACES_NEEDED = 3;
export const SHARDS_NEEDED = 3;
export const CONTRACTS_NEEDED = 3;
/** The Dark closes in from round 6 on, every 3rd round, one ring of fragments at a time. */
export const DARK_FIRST = 6;
export const DARK_EVERY = 3;
const DARK_DAMAGE = 3;
export const MERCHANT_UID = 'pet-caravanDriver-merchant';

export interface ModeState {
  shards?: { cells: number[]; taken: Record<string, string> };
  beast?: { trail: number; cell: number | null; slain: string | null };
  caravan?: { owner: string | null; from: number | null };
  escape?: { portal: number; dark: number[]; waves: number };
}

export type ModeEvent = 'portalReached' | 'shard' | 'trace' | 'beastAppeared' | 'beastSlain' | 'caravanJoined' | 'caravanHurt' | 'darkness' | 'darkTouched' | 'portal' | 'caravanArrived' | 'caravanDone';

/** Fragments an item or a lair can be put on: land that is not the Stone, a town or an inn. */
const wild = (c: { terrain: string }) => c.terrain !== 'void' && c.terrain !== 'core' && !['city', 'village', 'inn'].includes(c.terrain);

/** Sets up the mode's own state when the game begins. It has its own rng, so other seeded games play as before. */
export function initMode(state: GameState) {
  const mode = state.config.winMode;
  const rng = new Rng(seedFromString(`${state.seed}:mode`));
  const cells = state.map.cells;
  if (mode === 'shards') {
    const wanted = cells.filter((c) => wild(c) && (c.terrain === 'cave' || c.terrain === 'monument'));
    const rest = cells.filter((c) => wild(c) && c.terrain !== 'cave' && c.terrain !== 'monument' && c.ring < state.map.maxRing);
    const picked = [...rng.shuffle(wanted), ...rng.shuffle(rest)].slice(0, SHARDS_NEEDED).map((c) => c.index);
    state.mode = { shards: { cells: picked, taken: {} } };
  } else if (mode === 'beast') {
    state.mode = { beast: { trail: 0, cell: null, slain: null } };
  } else if (mode === 'caravan') {
    state.mode = { caravan: { owner: null, from: null } };
  } else if (mode === 'escape') {
    // The Portal waits in a middle ring that the Dark never reaches.
    const ring = Math.max(1, Math.floor(state.map.maxRing / 2));
    const spots = cells.filter((c) => wild(c) && c.ring === ring);
    const pool = spots.length ? spots : cells.filter((c) => wild(c) && c.ring > 0 && c.ring < state.map.maxRing);
    state.mode = { escape: { portal: pool[rng.int(pool.length)]!.index, dark: [], waves: 0 } };
  }
}

/** Is this fragment eaten by the Dark? */
export const isDark = (state: Pick<GameState, 'mode'>, cell: number) => !!state.mode?.escape?.dark.includes(cell);

/** The ring the Dark has reached, or null when it has not come yet. */
export function darkRing(state: GameState): number | null {
  const e = state.mode?.escape;
  return e && e.waves > 0 ? state.map.maxRing - e.waves + 1 : null;
}

/** The round of the Dark's next wave, or null when it can come no closer. */
export function nextDark(state: GameState): number | null {
  const e = state.mode?.escape;
  if (!e) return null;
  const last = state.map.cells[e.portal]!.ring + 1;
  if (state.map.maxRing - e.waves < last) return null;
  return DARK_FIRST + e.waves * DARK_EVERY;
}

/** Called when a round turns: the Dark swallows the next ring, and heroes caught in it are thrown inwards. */
export function darkWave(state: GameState) {
  const e = state.mode?.escape;
  if (!e) return;
  const due = nextDark(state);
  if (due === null || state.round < due) return;
  const ring = state.map.maxRing - e.waves;
  e.waves++;
  for (const c of state.map.cells) if (insideMap(c) && c.ring === ring && !e.dark.includes(c.index)) e.dark.push(c.index);
  const first = state.players[0]!;
  log(state, { type: 'mode', player: first.id, what: 'darkness', n: ring });
  for (const p of state.players) evictDark(state, p);
}

/** A hero standing in the Dark is thrown to the nearest fragment that is still light, and hurt by it. */
export function evictDark(state: GameState, player: PlayerState) {
  if (!state.mode?.escape || player.position < 0 || !isDark(state, player.position)) return;
  const { width } = state.map;
  const from = player.position;
  let best: number | null = null;
  let bestScore = Infinity;
  for (const c of state.map.cells) {
    if (!insideMap(c) || isDark(state, c.index) || c.terrain === 'core') continue;
    const d = Math.abs(c.x - (from % width)) + Math.abs(c.y - Math.floor(from / width));
    if (d < bestScore) { best = c.index; bestScore = d; }
  }
  if (best === null) return;
  log(state, { type: 'moved', player: player.id, from, to: best, cost: 0, pushed: true });
  player.position = best;
  player.cameFrom = null;
  player.delve = null;
  const hurt = Math.max(0, Math.min(DARK_DAMAGE, player.character.vitality - 1));
  player.character.vitality -= hurt;
  log(state, { type: 'mode', player: player.id, what: 'darkTouched', n: hurt });
}

/** Moves the Beast hunt and the Dark on from what an action wrote to the log. */
export function trackMode(state: GameState, entries: LogEntry[]) {
  const beast = state.mode?.beast;
  if (!beast || beast.cell !== null) return;
  for (const e of entries) {
    const add = e.type === 'revealed' ? (e.xp > 0 ? 1 : 0)
      : e.type === 'eventEnded' && e.card !== QUIET_CARD && !isDungeonCard(e.card) && !isBountyCard(e.card) && e.card < 800 ? 2 : 0;
    if (!add || !('player' in e)) continue;
    const before = Math.floor(beast.trail / TRAIL_POINTS);
    beast.trail += add;
    const after = Math.floor(beast.trail / TRAIL_POINTS);
    if (after > before) log(state, { type: 'mode', player: e.player, what: 'trace', n: Math.min(after, TRACES_NEEDED) });
    if (after >= TRACES_NEEDED) {
      spawnBeast(state, e.player);
      return;
    }
  }
}

/** The Beast shows itself on a fragment well away from every hero. */
function spawnBeast(state: GameState, by: string) {
  const beast = state.mode!.beast!;
  const { width } = state.map;
  const rng = new Rng(seedFromString(`${state.seed}:beast`));
  const here = state.players.filter((p) => p.position >= 0).map((p) => p.position);
  const dist = (a: number, b: number) => Math.abs((a % width) - (b % width)) + Math.abs(Math.floor(a / width) - Math.floor(b / width));
  const lairs = state.map.cells.filter((c) => wild(c) && c.terrain !== 'cave');
  const far = lairs.filter((c) => here.every((h) => dist(c.index, h) >= 3));
  const pool = far.length ? far : lairs;
  beast.cell = pool[rng.int(pool.length)]!.index;
  log(state, { type: 'mode', player: by, what: 'beastAppeared', n: beast.cell });
}

/** Does this fight take place against the Beast of the hunt? */
export const fightsBeast = (state: GameState, player: PlayerState) =>
  !!state.mode?.beast && state.mode.beast.cell === player.position && !state.mode.beast.slain && !!player.combat?.foes.some((f) => f.enemy === beastEnemyFor(state.config.difficulty));

/** The Beast is down. */
export function slayBeast(state: GameState, player: PlayerState) {
  state.mode!.beast!.slain = player.id;
  player.counters.beastSlain = 1;
  log(state, { type: 'mode', player: player.id, what: 'beastSlain' });
}

/** The fragment of the Beast, when the hunt is on and it has shown itself. */
export const beastLair = (state: GameState): number | null => {
  const b = state.mode?.beast;
  return b && !b.slain ? b.cell : null;
};

/** The merchant of the escort: a companion that fights beside the hero and is never lost for good. */
function merchantOf(player: PlayerState) {
  return (player.companions ?? []).find((p) => p.uid === MERCHANT_UID);
}

function addMerchant(player: PlayerState, vitality?: number) {
  const max = ENEMIES.caravanDriver!.vitality;
  (player.companions ??= []).push({ uid: MERCHANT_UID, enemy: 'caravanDriver', vitality: vitality ?? max, maxVitality: max, bond: 3, tame: true, summoned: true });
}

/** The merchant's state for the app: not met, travelling (with his Vitality) or knocked down and recovering. */
export function merchantStatus(state: GameState, player: PlayerState): { met: boolean; vitality: number; max: number } | null {
  const c = state.mode?.caravan;
  if (!c) return null;
  const m = c.owner === player.id ? merchantOf(player) : undefined;
  return { met: c.owner !== null, vitality: m?.vitality ?? 0, max: ENEMIES.caravanDriver!.vitality };
}

/**
 * After every action: Shards are picked up where the hero stands, the merchant joins at the first village or inn,
 * and a merchant who fell in a fight wakes again at 2 Vitality (Jacob: he must not be lost for good).
 */
export function modeAfter(state: GameState, player: PlayerState) {
  const mode = state.mode;
  if (!mode || player.position < 0 || player.delve) return;
  const here = player.position;
  const shards = mode.shards;
  if (shards && shards.cells.includes(here) && !shards.taken[here]) {
    shards.taken[here] = player.id;
    player.counters.shards = (player.counters.shards ?? 0) + 1;
    log(state, { type: 'mode', player: player.id, what: 'shard', n: player.counters.shards, cell: here });
  }
  const caravan = mode.caravan;
  if (caravan) {
    const terrain = landAt(state.map, here);
    const hosted = state.map.cells.some((c) => c.terrain === 'village' || c.terrain === 'inn');
    if (caravan.owner === null && (terrain === 'village' || terrain === 'inn' || !hosted)) {
      caravan.owner = player.id;
      caravan.from = here;
      addMerchant(player);
      log(state, { type: 'mode', player: player.id, what: 'caravanJoined', cell: here });
    } else if (caravan.owner === player.id && !merchantOf(player) && !player.combat) {
      addMerchant(player, 2);
      log(state, { type: 'mode', player: player.id, what: 'caravanHurt' });
    }
  }
}

/** On every step onto a fragment: arriving in a city with the merchant, or reaching the Portal. */
export function modeArrive(state: GameState, player: PlayerState) {
  const mode = state.mode;
  if (!mode || player.position < 0) return;
  if (mode.caravan?.owner === player.id && merchantOf(player) && landAt(state.map, player.position) === 'city' && player.position !== mode.caravan.from) {
    // Reaching the city does not end the escort: the hero says goodbye to the driver with the 'farewell' service,
    // so the town can still be used first (Jacob, 2026-12-06).
    if (!player.counters.caravanArrived) log(state, { type: 'mode', player: player.id, what: 'caravanArrived', cell: player.position });
    player.counters.caravanArrived = 1;
  }
  // Likewise the Portal waits to be stepped through with the 'portalStep' action (Jacob, 2026-12-06).
  if (mode.escape && player.position === mode.escape.portal) log(state, { type: 'mode', player: player.id, what: 'portalReached', cell: player.position });
}

/** The special action that ends the hero's mode game where they stand: through the Portal, or a farewell to the driver. */
export function modeService(state: GameState, player: PlayerState): Service | null {
  const mode = state.mode;
  if (!mode || player.position < 0 || player.delve || player.combat || state.winner) return null;
  if (mode.escape && player.position === mode.escape.portal && !player.counters.escaped) return 'portalStep';
  if (mode.caravan?.owner === player.id && player.counters.caravanArrived && !player.counters.caravanDone && merchantOf(player)
    && landAt(state.map, player.position) === 'city' && player.position !== mode.caravan.from) return 'farewell';
  return null;
}

/** The hero uses the special action: the mode's goal is reached and the game can end. */
export function finishMode(state: GameState, player: PlayerState, service: 'portalStep' | 'farewell') {
  if (service === 'portalStep') {
    player.counters.escaped = 1;
    log(state, { type: 'mode', player: player.id, what: 'portal', cell: player.position });
  } else {
    player.counters.caravanDone = 1;
    log(state, { type: 'mode', player: player.id, what: 'caravanDone', cell: player.position });
  }
  log(state, { type: 'service', player: player.id, service, cost: 0 });
}

/** The mode's own win condition (the Stone and Exploration are checked in the game itself). */
export function modeWon(state: GameState, player: PlayerState): boolean {
  switch (state.config.winMode as WinMode) {
    case 'beast': return !!player.counters.beastSlain;
    case 'caravan': return !!player.counters.caravanDone;
    case 'shards': return (player.counters.shards ?? 0) >= SHARDS_NEEDED;
    case 'escape': return !!player.counters.escaped;
    case 'contracts': return (player.counters['quests:done'] ?? 0) >= CONTRACTS_NEEDED;
    case 'dungeon': return !!player.counters.vaultOpened;
    default: return false;
  }
}

/** How far the hero is in the mode, for the app: a count out of a target, plus a few facts. */
export function modeProgress(state: GameState, player: PlayerState): { count: number; target: number; lair?: number | null; dark?: number | null; next?: number | null } | null {
  switch (state.config.winMode as WinMode) {
    case 'beast': {
      const b = state.mode?.beast;
      if (!b) return null;
      return { count: b.slain ? TRACES_NEEDED : Math.min(TRACES_NEEDED, Math.floor(b.trail / TRAIL_POINTS)), target: TRACES_NEEDED, lair: beastLair(state) };
    }
    case 'shards': return { count: Math.min(SHARDS_NEEDED, player.counters.shards ?? 0), target: SHARDS_NEEDED };
    case 'contracts': return { count: Math.min(CONTRACTS_NEEDED, player.counters['quests:done'] ?? 0), target: CONTRACTS_NEEDED };
    case 'dungeon': return { count: player.counters.vaultOpened ? 1 : 0, target: 1 };
    case 'caravan': return { count: player.counters.caravanDone ? 1 : 0, target: 1 };
    case 'escape': return { count: player.counters.escaped ? 1 : 0, target: 1, dark: darkRing(state), next: nextDark(state) };
    default: return null;
  }
}

/** Steps a hero may take: the Dark's fragments are closed. */
export const openNeighbours = (state: GameState, from: number) => neighbours(state.map, from).filter((n) => !isDark(state, n));
