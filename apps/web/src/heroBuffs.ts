import { EVENT_BY_ID, type Locale } from '@hp/content';
import { FOREVER, NATURE_BONUS, type GameState, type PlayerState } from '@hp/engine';
import { attrName } from './outcomeText';
import { cardName, itemName } from './logText';

/**
 * The hero's buffs, said at a glance (Jacob, 2026-11-28): "Racje Bojowe: +5 do Walki i Siły".
 * Shared by the fight (CombatStatus) and the map and event cards (Afflictions), so a card
 * played on an event shows what it gives the same way it does in a fight.
 */
export interface Buff {
  key: string;
  icon: string;
  /** Where it comes from: the card, potion or meal. */
  name: string;
  /** What it gives, short enough for a chip: "+5 do Walki i Siły". */
  short: string;
  /** The same in a full sentence, for the opened chip. */
  effect: string;
  duration: string;
}

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const signed = (n: number) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;

/** Polish "+5 do ..." needs the genitive. */
const GEN_PL: Record<string, string> = {
  com: 'Walki', str: 'Siły', dex: 'Zręczności', cha: 'Charyzmy', wil: 'Siły Woli', int: 'Inteligencji', all: 'wszystkich cech',
  speed: 'Szybkości', stamina: 'Wytrzymałości', damage: 'obrażeń', maxVitality: 'maks. Żywotności',
};

/** Timed effects named after the card that gave them. */
const EFFECT_CARD: Record<string, string> = {
  beastForm: 'elder-beast-form', wolfForm: 'druid-shapeshift', sign: 'guardian-sign', field: 'guardian-field', stoneSkin: 'cavedelver-stone-skin',
  'ally:totem': 'druid-totem', 'ally:nature': 'druid-nature-force', 'ally:honour': 'runemaster-honour', 'ally:banner': 'warrior-banner',
  flow: 'diver-flow', illusion: 'mystic-illusion', mountainStew: 'cavedelver-stew', empower: 'runemaster-empower', rations: 'warrior-rations',
};

/** Where a timed bonus comes from: a card, a potion, a meal. */
export function sourceName(id: string, locale: Locale): string {
  const pl = locale === 'pl';
  if (EFFECT_CARD[id]) return cardName(EFFECT_CARD[id]!, locale);
  if (id === 'meal') return pl ? 'Posiłek' : 'Meal';
  if (id === 'spice') return pl ? 'Przyprawa' : 'Seasoning';
  if (id === 'monument') return pl ? 'Pomnik' : 'Monument';
  if (id === 'seer') return pl ? 'Wróżba' : 'Fortune';
  // An event card's own effect: named after the card ("card412").
  const ev = /^card(\d+)$/.exec(id);
  if (ev) return EVENT_BY_ID[Number(ev[1])]?.title[locale] ?? (pl ? 'Wydarzenie' : 'Event');
  if (id === 'card') return pl ? 'Wydarzenie' : 'Event';
  const item = itemName(id, locale);
  if (item !== id) return item;
  const card = cardName(id, locale);
  return card !== id ? card : cap(id);
}

/** "+5 do Walki i Siły", "+2 do obrażeń, +1 do Szybkości". */
export function bonusText(parts: { attribute: string; amount: number }[], locale: Locale): string {
  const pl = locale === 'pl';
  const byAmount = new Map<number, string[]>();
  for (const p of parts) {
    const list = byAmount.get(p.amount) ?? [];
    if (!list.includes(p.attribute)) list.push(p.attribute);
    byAmount.set(p.amount, list);
  }
  const and = pl ? ' i ' : ' and ';
  return [...byAmount].map(([amount, attrs]) => {
    const names = attrs.map((a) => (pl ? GEN_PL[a] ?? attrName(a, locale) : attrName(a, locale)));
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')}${and}${names[names.length - 1]}` : names[0];
    return pl ? `${signed(amount)} do ${list}` : `${signed(amount)} ${list}`;
  }).join(', ');
}

/** Every buff on the hero right now. `inFight` leaves out what only works outside a fight. */
export function heroBuffs(game: GameState, me: PlayerState, locale: Locale, inFight = false): Buff[] {
  const pl = locale === 'pl';
  const out: Buff[] = [];
  // Timed bonuses from cards, potions and meals: one chip per source, its attributes together.
  const groups = new Map<string, { id: string; untilRound: number; vs?: string; parts: { attribute: string; amount: number }[] }>();
  for (const e of me.effects) {
    if (e.amount <= 0 || e.untilRound < game.round || e.id === 'stuck') continue;
    const key = `e-${e.id}-${e.untilRound}-${e.vs ?? ''}`;
    const g = groups.get(key) ?? { id: e.id, untilRound: e.untilRound, vs: e.vs, parts: [] };
    if (!g.parts.some((p) => p.attribute === e.attribute && p.amount === e.amount)) g.parts.push({ attribute: e.attribute, amount: e.amount });
    groups.set(key, g);
  }
  for (const [key, g] of groups) {
    const short = bonusText(g.parts, locale) + (g.vs ? (pl ? ` (przeciw: ${g.vs})` : ` (against: ${g.vs})`) : '');
    out.push({
      key, icon: '▲', name: sourceName(g.id, locale), short,
      effect: `${cap(short)}.`,
      duration: g.untilRound >= FOREVER ? (pl ? 'do końca gry' : 'for the rest of the game')
        : g.untilRound === game.round ? (inFight ? (pl ? 'do końca walki' : 'until the fight ends') : (pl ? 'do końca tej rundy' : 'until the end of this round'))
        : pl ? `do końca rundy ${g.untilRound}` : `until the end of round ${g.untilRound}`,
    });
  }
  const insp = me.effects.find((e) => e.id === 'inspired' && e.untilRound >= game.round);
  if (insp) {
    out.push({
      key: 'inspired', icon: '✦', name: pl ? 'Natchnienie' : 'Inspiration',
      short: pl ? 'nieudany test: drugi rzut' : 'failed test: second throw',
      effect: pl ? 'Za spełnione postanowienie: każdy nieudany test rzucasz ponownie za darmo.' : 'For a kept vow: every failed test is thrown again for free.',
      duration: insp.untilRound === game.round ? (pl ? 'do końca tej rundy' : 'until the end of this round') : (pl ? `do końca rundy ${insp.untilRound}` : `until the end of round ${insp.untilRound}`),
    });
  }
  if (me.counters.nature) {
    out.push({
      key: 'nature', icon: '❦', name: cardName('elder-nature', locale),
      short: pl ? `+${NATURE_BONUS} do następnego testu` : `+${NATURE_BONUS} to the next test`,
      effect: pl ? `+${NATURE_BONUS} do następnego testu cechy, jakikolwiek będzie.` : `+${NATURE_BONUS} to your next attribute test, whichever it is.`,
      duration: pl ? 'do następnego testu' : 'until your next test',
    });
  }
  if (me.counters.whetted) {
    out.push({
      key: 'whet', icon: '◇', name: cardName('warrior-whetstone', locale),
      short: pl ? '+2 Obr. bronią białą' : '+2 damage, hand weapon',
      effect: pl ? '+2 Obr. bronią białą.' : '+2 damage with a hand weapon.',
      duration: inFight ? (pl ? 'do końca walki' : 'until the fight ends') : (pl ? 'do końca następnej walki' : 'until the end of your next fight'),
    });
  }
  if (me.counters.bait && !inFight) {
    out.push({
      key: 'bait', icon: '⚲', name: cardName('explorer-bait', locale),
      short: pl ? '+20 do następnego polowania' : '+20 to the next hunt',
      effect: pl ? '+20 do testu przy następnym polowaniu.' : '+20 to the test on your next hunt.',
      duration: pl ? 'do następnego polowania' : 'until your next hunt',
    });
  }
  return out;
}
