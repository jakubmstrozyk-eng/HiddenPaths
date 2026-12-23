/**
 * Game modes beyond the Stone and Exploration (Jacob, 2026-12-04): the Beast hunt, the caravan escort,
 * the three Shards, the escape from the Dark, contract work and the dungeon slayer.
 * Each mode keeps its own small state in `state.mode`; the win check is `modeWon`.
 */
import { ENEMIES, KEYS, QUIET_CARD, isBountyCard, isDungeonCard, isKeyCard } from '@hp/content';
import { insideMap, landAt, neighbours } from './mapgen';
import { log } from './progress';
import { Rng, seedFromString } from './rng';
import type { GameState, LogEntry, PlayerState, Service } from './state';
import type { Difficulty, SizePreset, WinMode } from './config';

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

export type DarkSide = 'n' | 'e' | 's' | 'w';

export interface ModeState {
  shards?: { cells: number[]; taken: Record<string, string> };
  beast?: { trail: number; cell: number | null; slain: string | null };
  caravan?: { owner: string | null; from: number | null };
  escape?: { portal: number; dark: number[]; waves: number; /** The sides the Dark comes from (never all four): 'n' | 'e' | 's' | 'w'. */ sides?: DarkSide[] };
  /**
   * The Keys of a keys game: the card waiting on each fragment, who took it, in what order, and whose card is
   * being played now. A Key is never named before it is won (Jacob, 2026-12-12): its card looks like any event.
   */
  keys?: { cells: Record<string, number>; taken: Record<string, string>; order: number[]; open?: Record<string, string>; lost?: Record<string, string> };
}

/** How many Keys lie on a map (Jacob, 2026-12-12: the count follows the size of the map). */
export const KEYS_BY_SIZE: Record<SizePreset, number> = { short: 2, medium: 3, long: 4, epic: 5 };
export const isKeysMode = (mode: string) => mode === 'keys' || mode === 'keyHunt';


export type ModeEvent = 'portalReached' | 'shard' | 'trace' | 'beastAppeared' | 'beastSlain' | 'caravanJoined' | 'caravanHurt' | 'darkness' | 'darkTouched' | 'portal' | 'caravanArrived' | 'caravanDone' | 'key';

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
    // The Portal hides at a random spot, but not in the heart of the map (it would look like the Stone's start);
    // the Dark comes from one to three random sides, never all four. All of it comes from this mode's own rng.
    const core = cells.filter((c) => c.terrain === 'core').map((c) => c.index);
    const minRing = Math.max(2, Math.ceil(state.map.maxRing / 2));
    let pool = cells.filter((c) => wild(c) && c.ring >= minRing && c.ring < state.map.maxRing);
    if (!pool.length) pool = cells.filter((c) => wild(c) && c.ring > 0);
    const portal = pool[rng.int(pool.length)]!.index;
    const all: DarkSide[] = ['n', 'e', 's', 'w'];
    const reach = (side: DarkSide) => Math.min(...[portal, ...core].map((i) => sideDistance(state.map, i, side)));
    let ok = all.filter((side) => reach(side) >= 2);
    if (!ok.length) ok = [all.reduce((a, b) => (reach(b) > reach(a) ? b : a))];
    const sides = rng.shuffle(ok).slice(0, 1 + rng.int(Math.min(3, ok.length)));
    state.mode = { escape: { portal, dark: [], waves: 0, sides } };
  } else if (isKeysMode(mode)) {
    // Keys lie out in the wild, away from the start and the centre, spread over the map.
    const want = KEYS_BY_SIZE[state.config.size] ?? 3;
    const pool = rng.shuffle(cells.filter((c) => wild(c) && c.ring > 0 && c.ring < state.map.maxRing));
    const picked: number[] = [];
    const { width } = state.map;
    const far = (a: number, b: number) => Math.abs((a % width) - (b % width)) + Math.abs(Math.floor(a / width) - Math.floor(b / width)) >= 2;
    for (const c of pool) if (picked.length < want && picked.every((p) => far(p, c.index))) picked.push(c.index);
    for (const c of pool) if (picked.length < want && !picked.includes(c.index)) picked.push(c.index);
    const cards = rng.shuffle(KEYS.map((k) => k.card));
    state.mode = { keys: { cells: Object.fromEntries(picked.map((cell, i) => [String(cell), cards[i]!])), taken: {}, order: [] } };
  }
}

/** The fragments that still hold a Key, for the map. */
export function keyCells(state: Pick<GameState, 'mode'>): number[] {
  const k = state.mode?.keys;
  return k ? Object.keys(k.cells).filter((c) => !k.taken[c] && !k.lost?.[c]).map(Number) : [];
}

/** Keys on the map in all, how many are taken, and how many moments passed unwon (lost for good). */
export function keyCount(state: Pick<GameState, 'mode'>): { taken: number; lost: number; total: number; settled: boolean } {
  const k = state.mode?.keys;
  const taken = k ? Object.keys(k.taken).length : 0;
  const lost = k ? Object.keys(k.lost ?? {}).length : 0;
  const total = k ? Object.keys(k.cells).length : 0;
  return { taken, lost, total, settled: total > 0 && taken + lost >= total };
}

/**
 * The heroes who play Keys together with this one: their Nakama in the game (Jacob, 2026-12-23). Strangers are
 * rivals and never share Keys with them. Without `state.teams` (older games, solo) every hero is one team.
 */
export function teamOf(state: Pick<GameState, 'teams' | 'players'>, id: string): string[] {
  const own = state.teams?.find((t) => t.includes(id));
  return own ?? (state.teams ? [id] : state.players.map((p) => p.id));
}

/** Every team of the game, each as a list of hero ids. */
export function teamsOf(state: Pick<GameState, 'teams' | 'players'>): string[][] {
  return state.teams ? state.players.map((p) => teamOf(state, p.id)).filter((t, i, all) => all.findIndex((u) => u[0] === t[0]) === i) : [state.players.map((p) => p.id)];
}

/** Keys the given heroes hold together. */
export function keysOfTeam(state: Pick<GameState, 'mode'>, ids: string[]): number {
  const k = state.mode?.keys;
  return k ? Object.values(k.taken).filter((id) => ids.includes(id)).length : 0;
}

/** Keys the team needs for a win in the co-op game: at least half of them, rounded up. */
export const keysNeeded = (total: number) => Math.ceil(total / 2);

/** The hero wins the Key of a key card they are playing (its fight or test went well). */
export function takeKey(state: GameState, player: PlayerState, card: number | undefined) {
  const k = state.mode?.keys;
  if (!k || card === undefined || !isKeyCard(card)) return;
  const cell = Object.keys(k.cells).find((c) => k.cells[c] === card && !k.taken[c]);
  if (cell === undefined) return;
  k.taken[cell] = player.id;
  k.order.push(Number(cell));
  player.counters.keys = (player.counters.keys ?? 0) + 1;
  log(state, { type: 'mode', player: player.id, what: 'key', n: player.counters.keys, cell: Number(cell), card });
}

/** The card of a Key still waiting on this fragment, or null. */
export function keyCardAt(state: Pick<GameState, 'mode'>, cell: number): number | null {
  const k = state.mode?.keys;
  const card = k?.cells[cell];
  return k && card !== undefined && !k.taken[cell] && !k.lost?.[cell] ? card : null;
}

/** The hero starts playing the card of the Key on their fragment (it looks like any other event). */
export function openKey(state: GameState, player: PlayerState, cell: number) {
  (state.mode!.keys!.open ??= {})[cell] = player.id;
}

/**
 * Once the hero is done with a Key's card: if the Key was not won (a failed test, a lost fight, walking away),
 * the moment is gone for good (Jacob, 2026-12-14): a Key is a one-off moment, it never comes back or moves on.
 */
function settleKeys(state: GameState, player: PlayerState) {
  const k = state.mode?.keys;
  if (!k?.open || player.pendingEvent || player.combat) return;
  for (const cell of Object.keys(k.open)) {
    if (k.open[cell] !== player.id) continue;
    delete k.open[cell];
    if (!k.taken[cell]) (k.lost ??= {})[cell] = player.id;
  }
}

/** The leader of a rivalry for the Keys: most Keys, and on a tie the one who reached that count first. */
export function keyLeader(state: GameState): string | null {
  const k = state.mode?.keys;
  if (!k || !k.order.length) return null;
  const count: Record<string, number> = {};
  let best: string | null = null;
  for (const cell of k.order) {
    const id = k.taken[cell]!;
    count[id] = (count[id] ?? 0) + 1;
    if (best === null || count[id]! > count[best]!) best = id;
  }
  return best;
}

/** Is this fragment eaten by the Dark? */
export const isDark = (state: Pick<GameState, 'mode'>, cell: number) => !!state.mode?.escape?.dark.includes(cell);

/** How many fragments lie between this one and the map's edge on the given side (0 = on the edge). */
export function sideDistance(map: Pick<GameState['map'], 'width' | 'height'>, index: number, side: DarkSide): number {
  const x = index % map.width;
  const y = Math.floor(index / map.width);
  return side === 'n' ? y : side === 's' ? map.height - 1 - y : side === 'w' ? x : map.width - 1 - x;
}

/** How many layers deep the Dark has come from its sides, or null when it has not come yet. */
export function darkRing(state: GameState): number | null {
  const e = state.mode?.escape;
  return e && e.waves > 0 ? e.waves : null;
}

/** How many layers the Dark may take at most: never the Portal and never the Stone's start. */
function darkLimit(state: GameState): number {
  const e = state.mode!.escape!;
  const keep = [e.portal, ...state.map.cells.filter((c) => c.terrain === 'core').map((c) => c.index)];
  return Math.min(...(e.sides ?? []).flatMap((side) => keep.map((i) => sideDistance(state.map, i, side))));
}

/** The round of the Dark's next wave, or null when it can come no closer. */
export function nextDark(state: GameState): number | null {
  const e = state.mode?.escape;
  if (!e) return null;
  if (e.waves >= darkLimit(state)) return null;
  return DARK_FIRST + e.waves * DARK_EVERY;
}

/** Called when a round turns: the Dark swallows one more layer from its sides, and heroes caught in it are thrown inwards. */
export function darkWave(state: GameState) {
  const e = state.mode?.escape;
  if (!e) return;
  const due = nextDark(state);
  if (due === null || state.round < due) return;
  const depth = e.waves;
  e.waves++;
  for (const c of state.map.cells) {
    if (!insideMap(c) || e.dark.includes(c.index) || c.index === e.portal || c.terrain === 'core') continue;
    if ((e.sides ?? []).some((side) => sideDistance(state.map, c.index, side) === depth)) e.dark.push(c.index);
  }
  const first = state.players[0]!;
  log(state, { type: 'mode', player: first.id, what: 'darkness', n: e.waves });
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
  settleKeys(state, player);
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
    case 'keys': {
      // Each team of Nakama gathers its own Keys; strangers are rivals (Jacob, 2026-12-23). The team with most Keys, at least half, wins.
      const k = keyCount(state);
      const mine = keysOfTeam(state, teamOf(state, player.id));
      return k.settled && mine >= keysNeeded(k.total) && teamsOf(state).every((t) => keysOfTeam(state, t) <= mine);
    }
    case 'keyHunt': { const k = keyCount(state); return k.settled && keyLeader(state) === player.id; }
    default: return false;
  }
}

/** How far the hero is in the mode, for the app: a count out of a target, plus a few facts. */
export function modeProgress(state: GameState, player: PlayerState): { count: number; target: number; lair?: number | null; dark?: number | null; next?: number | null; mine?: number; lost?: number; needed?: number } | null {
  switch (state.config.winMode as WinMode) {
    case 'keys': { const k = keyCount(state); return { count: keysOfTeam(state, teamOf(state, player.id)), target: k.total, mine: player.counters.keys ?? 0, lost: k.lost, needed: keysNeeded(k.total) }; }
    case 'keyHunt': { const k = keyCount(state); return { count: k.taken, target: k.total, mine: player.counters.keys ?? 0, lost: k.lost }; }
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
