import { isDailySeed } from './daily';
import { BADGES, MAX_DEEDS, type DeedId } from '@hp/content';
import { landAt } from './mapgen';
import type { GameState, LogEntry, PlayerState } from './state';
import { isWater } from './terrain';
import { gainXp } from './progress';

/**
 * Hero badges (Jacob, 2026-11-28): cosmetic rewards for deeds, earned by surprise. The hero keeps each game's
 * count of deeds and the badges earned, so counts carry over between games; a game starts from the hero's totals.
 */

export type Deeds = Partial<Record<DeedId, number>>;

/** What the hero has seen across all games: kinds of foe met and kinds of terrain entered (Jacob, 2026-12-09, journal tab "Odkryte"). */
export interface Seen {
  foes: string[];
  terrains: string[];
  /** The latest event cards drawn, oldest first: the next games draw them less often (Jacob, 2026-12-09). */
  events?: number[];
  /** Relics the hero has found, so no vault gives the same one twice. */
  uniques?: string[];
}

/** How many of the hero's latest event cards are remembered. */
export const RECENT_EVENTS = 12;

/** Two lists of recent cards joined, a repeated card moving to its newest place. */
function joinRecent(a: number[] = [], b: number[] = []): number[] {
  const out: number[] = [];
  for (const id of [...a, ...b]) {
    const at = out.indexOf(id);
    if (at >= 0) out.splice(at, 1);
    out.push(id);
  }
  return out.slice(-RECENT_EVENTS);
}

/** Two lists of seen things joined, without repeats. */
export function mergeSeen(a: Seen | undefined, b: Seen | undefined): Seen {
  const events = joinRecent(a?.events, b?.events);
  const uniques = [...new Set([...(a?.uniques ?? []), ...(b?.uniques ?? [])])];
  return { ...(uniques.length ? { uniques } : {}), foes: [...new Set([...(a?.foes ?? []), ...(b?.foes ?? [])])], terrains: [...new Set([...(a?.terrains ?? []), ...(b?.terrains ?? [])])], ...(events.length ? { events } : {}) };
}

/** A badge on the hero: when and in which game it was earned. Kept by id so other players can be shown it later. */
export interface EarnedBadge {
  at: string;
  game?: string;
}

/** What the hero keeps: badges earned, and each game's latest count of deeds. */
export interface HeroBadges {
  earned: Record<string, EarnedBadge>;
  games: Record<string, Deeds>;
  /** Deeds from games that dropped off `games`. */
  past?: Deeds;
  /** Foes met and terrains entered, from every game. */
  seen?: Seen;
}

/** The badges while a game runs. */
export interface GameBadges {
  /** The hero's totals from other games when this one started. */
  base: Deeds;
  /** Badges the hero had when this game started. */
  had: string[];
  /** Deeds done in this game. */
  deeds: Deeds;
  /** Badges earned in this game, in order. */
  got: string[];
  /** What the hero has seen: from earlier games, and this one as it goes. */
  seen?: Seen;
}

/** One game's share written to the hero. */
export interface BadgeShare {
  deeds: Deeds;
  got: string[];
  seen?: Seen;
}

/** How many games the hero's deed counts are kept by game; older ones fold into `past`. */
export const BADGE_GAMES = 200;

function addDeeds(into: Deeds, from: Deeds) {
  for (const [k, v] of Object.entries(from) as [DeedId, number][]) {
    if (!v) continue;
    into[k] = MAX_DEEDS.has(k) ? Math.max(into[k] ?? 0, v) : (into[k] ?? 0) + v;
  }
  return into;
}

/** The hero's deeds over all its games, leaving one game out (the one starting or being replaced). */
export function deedTotals(badges: HeroBadges | undefined, except?: string): Deeds {
  const total: Deeds = { ...(badges?.past ?? {}) };
  for (const [game, deeds] of Object.entries(badges?.games ?? {})) if (game !== except) addDeeds(total, deeds);
  return total;
}

/** Badges a count of deeds has reached. */
export function badgesReached(deeds: Deeds): string[] {
  return BADGES.filter((b) => (deeds[b.deed] ?? 0) >= b.at).map((b) => b.id);
}

/** The badges a hero brings into a new game. */
export function startBadges(badges: HeroBadges | undefined, game?: string): GameBadges {
  return { base: deedTotals(badges, game), had: Object.keys(badges?.earned ?? {}), deeds: {}, got: [], seen: mergeSeen(badges?.seen, undefined) };
}

function badgesOf(player: PlayerState): GameBadges {
  if (!player.badges) player.badges = { base: {}, had: [], deeds: {}, got: [] };
  return player.badges;
}

const isTest = (e: LogEntry): e is Extract<LogEntry, { type: 'test' | 'check' }> => e.type === 'test' || e.type === 'check';

/** What one log entry adds to a player's deeds. */
function deedsOf(state: GameState, player: PlayerState, entry: LogEntry): Deeds {
  const d: Deeds = {};
  const add = (k: DeedId, n = 1) => (d[k] = (d[k] ?? 0) + n);
  if (isTest(entry)) {
    if (entry.result.roll === 1) add('crits');
    else if (entry.result.roll === 100) add('fumbles');
  }
  switch (entry.type) {
    case 'combatStarted': add('fights'); break;
    case 'combat': if (entry.event.type === 'foeDown') add('foes'); break;
    case 'test':
      if (!entry.result.success) break;
      if (entry.action === 'hunt') add(isWater(landAt(state.map, player.position)) ? 'fish' : 'hunts');
      else if (entry.action === 'herbalism') add('herbs');
      else if (entry.action === 'gather') add('forage');
      else if (entry.action === 'mine') add('ores');
      break;
    case 'check': if (entry.attribute === 'cha' && entry.result.success) add('talks'); break;
    case 'revealed': if (entry.xp > 0) add('fragments'); break;
    case 'died': add('deaths'); break;
    case 'hungry': add('hungry'); break;
    case 'roomCleared': add('rooms'); if (entry.vault) add('vaults'); break;
    case 'quest': if (entry.what === 'done') add('quests'); break;
    case 'camped': add('camps'); break;
    case 'journal': if (entry.what === 'entry') add('entries'); break;
    case 'puzzle': if (entry.won) add('puzzles'); break;
    case 'traded': add('trades'); break;
    case 'companion': if (entry.tame && !entry.left && entry.bond > 0) add('tamed'); break;
    case 'mission': add('missions'); break;
    case 'won':
      add('wins');
      if (entry.mode === 'stone') add('stone');
      if (isDailySeed(state.seed)) add('dailies');
      break;
    default: break;
  }
  return d;
}

export const FIRST_MET_XP = 1;

/** Foes met and terrain entered, as the log shows them. */
function noteSeen(state: GameState, b: GameBadges, entry: LogEntry, player: PlayerState, logIt: (entry: LogEntry) => void) {
  const seen = (b.seen ??= { foes: [], terrains: [] });
  if (entry.type === 'combatStarted') {
    for (const f of entry.foes) {
      if (seen.foes.includes(f)) continue;
      seen.foes.push(f);
      // The very first meeting with a kind of foe pays a little, once per hero for good.
      gainXp(state, player, FIRST_MET_XP);
      logIt({ type: 'firstMet', player: player.id, foe: f, xp: FIRST_MET_XP });
    }
  }
  if (entry.type === 'eventDrawn') seen.events = joinRecent(seen.events, [entry.card]);
  if (entry.type === 'revealed') {
    const terrain = state.map.cells[entry.cell]?.terrain;
    if (terrain && !seen.terrains.includes(terrain)) seen.terrains.push(terrain);
  }
}

/** Called for every log entry: counts deeds and hands out any badge just reached, with a log entry for its reveal. */
export function trackBadges(state: GameState, entry: LogEntry, logIt: (entry: LogEntry) => void) {
  if (entry.type === 'badge') return;
  // Finishing a game counts for every hero in it, whoever won.
  const players = entry.type === 'won' ? state.players : state.players.filter((p) => 'player' in entry && p.id === entry.player);
  for (const player of players) {
    const b = badgesOf(player);
    const deeds = player.id === ('player' in entry ? entry.player : '') ? deedsOf(state, player, entry) : {};
    if (entry.type === 'won') deeds.games = 1;
    if (player.id === ('player' in entry ? entry.player : '')) noteSeen(state, b, entry, player, logIt);
    addDeeds(b.deeds, deeds);
    // The hero's best level and fullest purse are read as they stand.
    addDeeds(b.deeds, { level: player.character.level, gold: player.character.gold });
    const total = addDeeds({ ...b.base }, b.deeds);
    for (const id of badgesReached(total)) {
      if (b.had.includes(id) || b.got.includes(id)) continue;
      b.got.push(id);
      logIt({ type: 'badge', player: player.id, badge: id });
    }
  }
}

/** This game's share of the hero's badges, or null when there is nothing to write. */
export function badgeShare(player: PlayerState): BadgeShare | null {
  const b = player.badges;
  if (!b) return null;
  return { deeds: b.deeds, got: b.got, ...(b.seen ? { seen: b.seen } : {}) };
}

/**
 * A game's share written into the hero's badges. Badges any total has reached are earned too, so deeds split over
 * games played at the same time still count.
 */
export function withBadges(kept: HeroBadges | undefined, game: string, share: BadgeShare, now: string): HeroBadges {
  const earned = { ...(kept?.earned ?? {}) };
  const games = { ...(kept?.games ?? {}), [game]: share.deeds };
  let past = kept?.past ? { ...kept.past } : undefined;
  const keys = Object.keys(games);
  for (const k of keys.slice(0, Math.max(0, keys.length - BADGE_GAMES))) {
    past = addDeeds(past ?? {}, games[k]!);
    delete games[k];
  }
  const seen = share.seen || kept?.seen ? mergeSeen(kept?.seen, share.seen) : undefined;
  const next: HeroBadges = { earned, games, ...(past ? { past } : {}), ...(seen ? { seen } : {}) };
  for (const id of [...share.got, ...badgesReached(deedTotals(next))]) if (!earned[id]) earned[id] = { at: now, game };
  return next;
}

/** The badges a hero shows, oldest first: what another player would see. */
export function heroBadgeList(badges: HeroBadges | undefined): { id: string; at: string }[] {
  return Object.entries(badges?.earned ?? {})
    .map(([id, e]) => ({ id, at: e.at }))
    .sort((a, b) => a.at.localeCompare(b.at));
}
