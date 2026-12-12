import { EngineError } from './errors';
import { OUTSIDE, type GameState, type PlayerState } from './state';

/**
 * Meetings between heroes in a multiplayer game (Jacob, 2026-12-11):
 * - Other heroes are hidden on the map unless they stand on the same fragment now or are the player's
 *   Nakama (Jacob, 2026-12-11); a Nakama's route (`trail`) shows too. `met` records who has met.
 * - Heroes on one fragment may offer each other a trade. The other player sees the offer at once,
 *   but accepts or declines it only in their own turn, and only while both still stand there.
 *   An offer lapses as soon as either of them leaves the fragment.
 */

/** What changes hands in a trade. Items are carried ones (not worn); materials and herbs by id. */
export interface Goods {
  gold?: number;
  food?: number;
  items?: string[];
  materials?: Record<string, number>;
  herbs?: Record<string, number>;
}

export interface Offer {
  id: number;
  from: string;
  to: string;
  cell: number;
  give: Goods;
  want: Goods;
}

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** On the same map fragment (not outside the map, not down in the dungeon). */
export function together(a: PlayerState, b: PlayerState): boolean {
  return a.id !== b.id && a.position !== OUTSIDE && a.position === b.position && !a.delve && !b.delve;
}

/** The heroes standing with this one now. */
export function companionsHere(state: GameState, playerId: string): PlayerState[] {
  const me = state.players.find((p) => p.id === playerId);
  return me ? state.players.filter((p) => together(me, p)) : [];
}

/** Whether the player sees another hero on the map: on the same fragment now, or one of their Nakama. */
export function visibleTo(state: GameState, meId: string, otherId: string, nakama: readonly string[] = []): boolean {
  if (meId === otherId || nakama.includes(otherId)) return true;
  const me = state.players.find((p) => p.id === meId);
  const other = state.players.find((p) => p.id === otherId);
  return !!me && !!other && together(me, other);
}

/** Whether two heroes have ever stood on one fragment in this game. */
export function haveMet(state: GameState, a: string, b: string): boolean {
  return a === b || !!state.met?.includes(pairKey(a, b));
}

/** How many fragments of a hero's route are kept for a Nakama to see. */
export const TRAIL_LENGTH = 12;

/** After every step: extend routes, note new meetings, and let offers lapse between heroes who parted. */
export function noteMeetings(state: GameState) {
  if (state.config.multiplayer) {
    for (const p of state.players) {
      if (p.position === OUTSIDE) continue;
      const trail = (p.trail ??= []);
      if (trail[trail.length - 1] !== p.position) trail.push(p.position);
      if (trail.length > TRAIL_LENGTH) trail.splice(0, trail.length - TRAIL_LENGTH);
    }
  }
  for (const a of state.players) {
    for (const b of state.players) {
      if (a.id >= b.id || !together(a, b)) continue;
      const key = pairKey(a.id, b.id);
      if (!state.met?.includes(key)) (state.met ??= []).push(key);
    }
  }
  if (state.offers?.length) {
    state.offers = state.offers.filter((o) => {
      const from = state.players.find((p) => p.id === o.from);
      const to = state.players.find((p) => p.id === o.to);
      return !!from && !!to && together(from, to) && from.position === o.cell;
    });
  }
}

/** Offers waiting for this player's answer. */
export function offersFor(state: GameState, playerId: string): Offer[] {
  return (state.offers ?? []).filter((o) => o.to === playerId);
}

function count(list: string[], id: string) {
  return list.filter((x) => x === id).length;
}

function cleanGoods(g: unknown): Goods {
  const src = (g ?? {}) as Goods;
  const n = (v: unknown) => {
    if (v === undefined) return 0;
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 9999) throw new EngineError('trade.goods', 'A trade needs whole, non-negative amounts.');
    return v;
  };
  const map = (m: unknown) => {
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries((m ?? {}) as Record<string, unknown>)) if (n(v) > 0) out[k] = n(v);
    return out;
  };
  const items = Array.isArray(src.items) ? src.items.map(String) : [];
  if (items.length > 50) throw new EngineError('trade.goods', 'Too many items in one trade.');
  const out: Goods = {};
  if (n(src.gold)) out.gold = n(src.gold);
  if (n(src.food)) out.food = n(src.food);
  if (items.length) out.items = items;
  const materials = map(src.materials);
  if (Object.keys(materials).length) out.materials = materials;
  const herbs = map(src.herbs);
  if (Object.keys(herbs).length) out.herbs = herbs;
  return out;
}

const isEmpty = (g: Goods) => !g.gold && !g.food && !g.items?.length && !g.materials && !g.herbs;

/** Whether the hero has all these goods to hand over. */
export function hasGoods(p: PlayerState, g: Goods): boolean {
  const c = p.character;
  if ((g.gold ?? 0) > c.gold || (g.food ?? 0) > c.food) return false;
  for (const id of new Set(g.items ?? [])) if (count(p.inventory.items, id) < count(g.items!, id)) return false;
  for (const [id, v] of Object.entries(g.materials ?? {})) if ((p.inventory.materials[id as never] ?? 0) < v) return false;
  for (const [id, v] of Object.entries(g.herbs ?? {})) if ((p.inventory.herbs[id as never] ?? 0) < v) return false;
  return true;
}

function hand(from: PlayerState, to: PlayerState, g: Goods) {
  from.character.gold -= g.gold ?? 0;
  to.character.gold += g.gold ?? 0;
  from.character.food -= g.food ?? 0;
  to.character.food += g.food ?? 0;
  for (const id of g.items ?? []) {
    from.inventory.items.splice(from.inventory.items.indexOf(id), 1);
    to.inventory.items.push(id);
  }
  const bags = (p: PlayerState) => p.inventory as unknown as Record<'materials' | 'herbs', Record<string, number>>;
  for (const kind of ['materials', 'herbs'] as const) {
    for (const [id, v] of Object.entries(g[kind] ?? {})) {
      const left = (bags(from)[kind][id] ?? 0) - v;
      if (left > 0) bags(from)[kind][id] = left;
      else delete bags(from)[kind][id];
      bags(to)[kind][id] = (bags(to)[kind][id] ?? 0) + v;
    }
  }
}

/** The current player offers a trade to a hero on the same fragment. A newer offer to the same hero replaces the older one. */
export function makeOffer(state: GameState, player: PlayerState, toId: string, giveIn: unknown, wantIn: unknown): Offer {
  const to = state.players.find((p) => p.id === toId);
  if (!to || !together(player, to)) throw new EngineError('trade.apart', 'You can trade only with a hero on your fragment.');
  const give = cleanGoods(giveIn);
  const want = cleanGoods(wantIn);
  if (isEmpty(give) && isEmpty(want)) throw new EngineError('trade.empty', 'Choose what to give or what to ask for.');
  if (!hasGoods(player, give)) throw new EngineError('trade.lacking', 'You do not have all of that.');
  state.offerSeq = (state.offerSeq ?? 0) + 1;
  const offer: Offer = { id: state.offerSeq, from: player.id, to: to.id, cell: player.position, give, want };
  state.offers = [...(state.offers ?? []).filter((o) => !(o.from === player.id && o.to === to.id)), offer];
  return offer;
}

/** The current player answers an offer made to them. On accepting, both sides must still have their goods. */
export function answerOffer(state: GameState, player: PlayerState, id: number, accept: boolean): Offer {
  const offer = (state.offers ?? []).find((o) => o.id === id && o.to === player.id);
  if (!offer) throw new EngineError('trade.none', 'That offer is gone.');
  const from = state.players.find((p) => p.id === offer.from)!;
  state.offers = state.offers!.filter((o) => o.id !== id);
  if (!accept) return offer;
  if (!together(player, from)) throw new EngineError('trade.apart', 'You can trade only with a hero on your fragment.');
  if (!hasGoods(from, offer.give)) throw new EngineError('trade.theyLack', 'They no longer have what they offered.');
  if (!hasGoods(player, offer.want)) throw new EngineError('trade.lacking', 'You do not have all of that.');
  hand(from, player, offer.give);
  hand(player, from, offer.want);
  return offer;
}
