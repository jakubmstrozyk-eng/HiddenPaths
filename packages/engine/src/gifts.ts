import { GIFT_BY_ID, VAULT_RELICS } from '@hp/content';
import { cardPool, MAX_CARDS } from './character';
import { isDailySeed } from './daily';
import { reveal } from './progress';
import { spyTargets } from './cardsHigh';
import type { GameState, LogEntry, PlayerState } from './state';

/**
 * Gifts ("Dary", Jacob 2026-12-10): universal skill cards earned for rare deeds, once per hero for good.
 * They join the hero's cards like any other and count toward the 5 a game. Only the Gifts listed here can be
 * earned yet: a Gift is added to this list once its effect is built, so no hero ever holds a card that does nothing.
 */
export const GIFTS_BUILT = ['gift-breath', 'gift-path', 'gift-plenty', 'gift-stone-eye', 'gift-whisper', 'gift-blessing', 'gift-storm', 'gift-shield', 'gift-echo', 'gift-star'];

/** Rounds of one game without going hungry that earn the Gift of Plenty. */
export const PLENTY_ROUNDS = 20;
/** Daily Games finished that earn the Shadow of the Path. */
export const PATH_DAILIES = 7;
/** Foes defeated in one game that earn the Wrath of the Storm. */
export const STORM_FOES = 25;
/** Notice-board quests done in a won game (with no flight from a fight) that earn the Echo of the Master. */
export const ECHO_QUESTS = 3;
/** Beasts tamed over the hero's games that earn the Call of the Wild Star. */
export const STAR_TAMED = 5;
/** The Shield of Memories: Vitality must never fall below this share of the maximum in the game. */
export const SHIELD_LOW = 0.3;
/** Map sizes that count as a large map for the Breath of the World. */
const LARGE: string[] = ['long', 'epic'];

/** Every relic the dungeon vaults hold. */
const VAULT_ALL = [...new Set(Object.values(VAULT_RELICS).flat())];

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
    // A Stone game won without dying once.
    if (entry.mode === 'stone' && !player.counters.deaths) out.push('gift-stone-eye');
    // A game won with Vitality never under 30% (and never dead).
    if (!player.counters.lowLife && !player.counters.deaths) out.push('gift-shield');
    // A game won with 3 notice-board quests done and no flight from any fight.
    if ((b?.deeds.quests ?? 0) >= ECHO_QUESTS && !player.counters.fledFight) out.push('gift-echo');
  }
  if ((b?.deeds.foes ?? 0) >= STORM_FOES) out.push('gift-storm');
  if ((b?.base.tamed ?? 0) + (b?.deeds.tamed ?? 0) >= STAR_TAMED) out.push('gift-star');
  // Every relic of the dungeon vaults found (the Blessing of the Day is given by the Daily Game's reward itself).
  if (entry.type === 'change' && entry.player === player.id && entry.change.what === 'item' && entry.change.amount > 0 && VAULT_ALL.every((id) => b?.seen?.uniques?.includes(id))) {
    out.push('gift-whisper');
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
  // What the Shield of Memories and the Echo of the Master look back on, noted as the game goes.
  const c = player.character;
  if (c.vitality < c.maxVitality * SHIELD_LOW) player.counters.lowLife = 1;
  if (entry.type === 'combatEnded' && entry.result === 'fled') player.counters.fledFight = 1;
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
export const GIFT_MAP_CARDS = ['gift-breath', 'gift-path', 'gift-plenty', 'gift-stone-eye', 'gift-blessing'];
/** Fragments the Eye of the Stone reveals. */
export const STONE_EYE_CELLS = 3;
/** Blessing of the Day: +10 to every test for 6 rounds, once a game. */
export const BLESSING_BONUS = 10;
export const BLESSING_ROUNDS = 6;
/** Whisper of the Old Ones: once a game a failed attribute test counts as passed (not a critical). */
export const WHISPER = 'gift-whisper';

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
  if (ready(player, 'gift-stone-eye') && spyTargets(state, player).length) out.push('gift-stone-eye');
  if (c.cards.includes('gift-blessing') && !player.counters['spent:gift-blessing']) out.push('gift-blessing');
  return out;
}

/** Plays a Gift on the map. The caller has checked it is playable. */
export function playGift(state: GameState, player: PlayerState, card: string, logIt: (e: LogEntry) => void): void {
  // Most Gifts rest until camp; the Blessing is spent for the whole game.
  if (card === 'gift-blessing') player.counters['spent:gift-blessing'] = 1;
  else player.counters[`used:${card}`] = 1;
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
    case 'gift-stone-eye': {
      // Like a peek: the fragments draw no events and pay their XP only when the hero steps there.
      let seen = 0;
      for (const cell of spyTargets(state, player).slice(0, STONE_EYE_CELLS)) if (reveal(state, player, cell, undefined, { peek: true })) seen++;
      logIt({ type: 'card', player: player.id, card, ok: true, amount: seen });
      break;
    }
    case 'gift-blessing':
      player.effects.push({ id: 'blessing', attribute: 'all', amount: BLESSING_BONUS, untilRound: state.round + BLESSING_ROUNDS });
      logIt({ type: 'card', player: player.id, card, ok: true, amount: BLESSING_BONUS });
      break;
  }
}
