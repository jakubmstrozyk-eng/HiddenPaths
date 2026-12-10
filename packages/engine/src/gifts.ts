import { GIFT_BY_ID } from '@hp/content';
import { cardPool, MAX_CARDS } from './character';
import { isDailySeed } from './daily';
import type { GameState, LogEntry, PlayerState } from './state';

/**
 * Gifts ("Dary", Jacob 2026-12-10): universal skill cards earned for rare deeds, once per hero for good.
 * They join the hero's cards like any other and count toward the 5 a game. Only the Gifts listed here can be
 * earned yet: a Gift is added to this list once its effect is built, so no hero ever holds a card that does nothing.
 */
export const GIFTS_BUILT = ['gift-breath', 'gift-path', 'gift-plenty'];

/** Rounds of one game without going hungry that earn the Gift of Plenty. */
export const PLENTY_ROUNDS = 20;
/** Daily Games finished that earn the Shadow of the Path. */
export const PATH_DAILIES = 7;
/** Map sizes that count as a large map for the Breath of the World. */
const LARGE: string[] = ['long', 'epic'];

const owns = (player: PlayerState, id: string) => cardPool(player.character).includes(id);

/** Gives a Gift to the hero: straight into the hand while it has room, else to choose among the cards like a new level's. */
export function grantGift(state: GameState, player: PlayerState, id: string, logIt: (e: LogEntry) => void): void {
  if (!GIFT_BY_ID[id] || owns(player, id)) return;
  const c = player.character;
  if (!c.newCards?.length && c.cards.length < MAX_CARDS) c.cards.push(id);
  else c.newCards = [...(c.newCards ?? []), id];
  logIt({ type: 'gift', player: player.id, card: id });
}

/** The Gifts one log entry earns for a player. Called after the badges, so this game's deeds are already counted. */
function earned(state: GameState, player: PlayerState, entry: LogEntry): string[] {
  const out: string[] = [];
  const b = player.badges;
  if (entry.type === 'won' && entry.player === player.id) {
    if (LARGE.includes(state.config.size)) out.push('gift-breath');
    if (isDailySeed(state.seed) && (b?.base.dailies ?? 0) + (b?.deeds.dailies ?? 0) >= PATH_DAILIES) out.push('gift-path');
  }
  if (entry.type === 'turnEnded' && entry.player === player.id && state.round > PLENTY_ROUNDS && !b?.deeds.hungry) {
    out.push('gift-plenty');
  }
  return out.filter((id) => GIFTS_BUILT.includes(id) && !owns(player, id));
}

/** Called for every log entry: hands out any Gift just earned, with a log entry for its reveal. */
export function trackGifts(state: GameState, entry: LogEntry, logIt: (e: LogEntry) => void): void {
  if (entry.type === 'gift' || entry.type === 'badge' || !('player' in entry)) return;
  const player = state.players.find((p) => p.id === entry.player);
  if (!player) return;
  for (const id of earned(state, player, entry)) grantGift(state, player, id, logIt);
}

/* ------------------------------------------------------------------------------------------ */
/* Playing the Gifts on the map                                                                */
/* ------------------------------------------------------------------------------------------ */

/** Life the Breath of the World gives back. */
export const BREATH_HEAL = 4;
/** Rations the Gift of Plenty makes out of one. */
export const PLENTY_FROM_ONE = 3;

/** Gifts played on the map, renewed at camp (they lie sideways once used). */
export const GIFT_MAP_CARDS = ['gift-breath', 'gift-path', 'gift-plenty'];

const ready = (player: PlayerState, id: string) => player.character.cards.includes(id) && !player.counters[`used:${id}`];

/** A lasting ill the Breath of the World can lift: the longest bad effect, or else a condition such as poison. */
function worstIll(state: GameState, player: PlayerState): { effect?: number; condition?: number } | null {
  let best = -1;
  player.effects.forEach((e, i) => {
    if (e.amount < 0 && e.untilRound >= state.round && (best < 0 || e.untilRound > player.effects[best]!.untilRound)) best = i;
  });
  if (best >= 0) return { effect: best };
  return player.conditions.length ? { condition: 0 } : null;
}

/** Gifts the hero can play on the map right now. */
export function giftMapCards(state: GameState, player: PlayerState): string[] {
  const out: string[] = [];
  const c = player.character;
  if (ready(player, 'gift-breath') && (c.vitality < c.maxVitality || worstIll(state, player))) out.push('gift-breath');
  if (ready(player, 'gift-path') && !player.counters.freeStep) out.push('gift-path');
  if (ready(player, 'gift-plenty') && c.food >= 1) out.push('gift-plenty');
  return out;
}

/** Plays a Gift on the map. The caller has checked it is playable. */
export function playGift(state: GameState, player: PlayerState, card: string, logIt: (e: LogEntry) => void): void {
  player.counters[`used:${card}`] = 1;
  const c = player.character;
  switch (card) {
    case 'gift-breath': {
      const healed = Math.min(BREATH_HEAL, c.maxVitality - c.vitality);
      c.vitality += healed;
      const ill = worstIll(state, player);
      if (ill?.effect !== undefined) player.effects.splice(ill.effect, 1);
      else if (ill?.condition !== undefined) player.conditions.splice(ill.condition, 1);
      logIt({ type: 'card', player: player.id, card, ok: true, amount: healed });
      break;
    }
    case 'gift-path':
      player.counters.freeStep = 1;
      logIt({ type: 'card', player: player.id, card, ok: true });
      break;
    case 'gift-plenty':
      c.food += PLENTY_FROM_ONE - 1;
      logIt({ type: 'card', player: player.id, card, ok: true, amount: PLENTY_FROM_ONE - 1 });
      break;
  }
}
