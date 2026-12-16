import type { ReactNode } from 'react';
import { ENEMIES, type Locale } from '@hp/content';
import { FIGHT_ILLS, hasIll, MIST, SCAR_BONUS, WOUND_DEATH, type BodySpot, type Scars, type CombatState, type Foe, type FoeIll, type GameState, type PlayerState } from '@hp/engine';
import { FOE_ILL_GLYPH, heroIllGlyph, IllIcon, type IllGlyph } from './ills';
import { afflictionsOf } from './Afflictions';
import { cardName } from './logText';
import { fourLegged } from './FoeArt';
import { heroBuffs } from './heroBuffs';
import { useT } from './i18n';
import './combatStatus.css';

/**
 * Every buff and debuff in a fight, on the hero and on each foe, shown twice (Jacob, 2026-11-27):
 * as a picture on the armoured figure (a barrier bubble, a trap at the feet, mist, small badges)
 * and in words: the name, what it does and how long it lasts. All of it is still; a status only
 * fades in once when it appears, so phones are not kept busy.
 */

export type StatusMark = 'barrier' | 'trap' | 'mist' | 'vines' | 'fire' | 'blind' | 'stun' | 'focus';

export interface Status {
  key: string;
  icon: string;
  name: string;
  /** What it does, in a few words, always on the chip: "+5 do Walki i Siły". */
  short?: string;
  /** What it does, in words. */
  effect: string;
  /** How long it lasts. */
  duration: string;
  /** Good or bad for the one who bears it. */
  tone: 'buff' | 'debuff';
  /** A picture drawn on the figure itself, besides the badge. */
  mark?: StatusMark;
  /** Poison, bleeding or fire: drawn as a green drop, a red drop or a flame instead of the `icon` letter. */
  glyph?: IllGlyph;
}

/** The status's sign: the ill's picture, or its letter. */
export function StatusIcon({ status, size }: { status: Status; size?: number }) {
  return status.glyph ? <IllIcon glyph={status.glyph} size={size} /> : <>{status.icon}</>;
}

/** The hero-wide states, as they stand at this point of the playback. */
export interface LiveFlags {
  barrier: boolean;
  trap: boolean;
  focus: boolean;
  mist: boolean;
  /** The combat turn the statuses describe: the coming one, or the one being played back. */
  turn: number;
  /** Hits on each spot of the hero (HERO) or a foe at this point of the playback. */
  scars?: (uid: string) => Scars;
  /** Whether a foe bears an ill at this point of the playback (it shows from the blow that gave it). */
  ill?: (uid: string, ill: FoeIll) => boolean;
  /** Whether the hero bears a condition (poison, rot) at this point of the playback. */
  heroIll?: (cond: string) => boolean;
}

const PARTS: Record<BodySpot, { pl: string; en: string }> = {
  head: { pl: 'głowa', en: 'head' }, torso: { pl: 'korpus', en: 'torso' },
  armL: { pl: 'lewa ręka', en: 'left arm' }, armR: { pl: 'prawa ręka', en: 'right arm' },
  legL: { pl: 'lewa noga', en: 'left leg' }, legR: { pl: 'prawa noga', en: 'right leg' },
};

/**
 * Wounds: the spots already hit in this fight (Jacob, 2026-11-30). The 2nd hit on a spot deals +2 damage,
 * the 3rd and every later one double. The same picture is drawn on the figure (ArmouredFigure `scars`).
 */
const PAWS: Partial<Record<BodySpot, { pl: string; en: string }>> = {
  armL: { pl: 'lewa przednia łapa', en: 'left front leg' }, armR: { pl: 'prawa przednia łapa', en: 'right front leg' },
  legL: { pl: 'lewa tylna łapa', en: 'left hind leg' }, legR: { pl: 'prawa tylna łapa', en: 'right hind leg' },
};

export function woundStatus(scars: Scars | undefined, onHero: boolean, locale: Locale, beast = false): Status | null {
  const pl = locale === 'pl';
  const hit = (['head', 'torso', 'armL', 'armR', 'legL', 'legR'] as BodySpot[]).filter((s) => (scars?.[s] ?? 0) > 0);
  if (!hit.length) return null;
  const list = hit.map((s) => `${((beast ? PAWS[s] : undefined) ?? PARTS[s])[pl ? 'pl' : 'en']} ${scars![s]}×`).join(', ');
  const next = hit.map((s) => `${((beast ? PAWS[s] : undefined) ?? PARTS[s])[pl ? 'pl' : 'en']}: ${scars![s]! >= 2 ? (pl ? 'podwójne obrażenia' : 'double damage') : `+${SCAR_BONUS}`}`).join(', ');
  return {
    key: 'wounds', icon: '✗', tone: 'debuff',
    name: pl ? 'Rany' : 'Wounds',
    short: list,
    effect: pl
      ? `Trafione miejsca: ${list}. Kolejne trafienie w to samo miejsce boli bardziej: drugie zadaje +${SCAR_BONUS} obrażenia, trzecie i każde następne podwójne. Następny cios tam: ${next}.`
      : `Where ${onHero ? 'you were' : 'it was'} hit already: ${list}. Another hit on the same spot hurts more: the 2nd deals +${SCAR_BONUS} damage, the 3rd and every later one double. Next blow there: ${next}.`,
    duration: pl ? 'do końca walki' : 'until the fight ends',
  };
}

/** Veil of Mist in words, from the engine's own numbers. */
const MIST_TEXT = {
  hero: { pl: `Wrogowie gorzej cię widzą; ty też: ${MIST.own} do twojej Walki.`, en: `Foes can hardly see you, and you them: ${MIST.own} to your Combat.` },
  foeFirst: { pl: `${MIST.first} do Walki i ${MIST.dex} do Zręczności.`, en: `${MIST.first} Combat and ${MIST.dex} Dexterity.` },
  foeSecond: { pl: `${MIST.second} do Walki i ${MIST.dex} do Zręczności.`, en: `${MIST.second} Combat and ${MIST.dex} Dexterity.` },
};

const signed = (n: number) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;

/** Buffs and debuffs on the hero. */
export function heroStatuses(game: GameState, me: PlayerState, combat: CombatState, live: LiveFlags, locale: Locale, buffsFrom?: { game: GameState; me: PlayerState }): Status[] {
  const pl = locale === 'pl';
  const out: Status[] = [];
  const thisFight = pl ? 'do końca walki' : 'until the fight ends';
  if (live.barrier) {
    out.push({
      key: 'barrier', icon: '⬡', tone: 'buff', mark: 'barrier',
      name: cardName('mystic-barrier', locale),
      short: pl ? 'zatrzyma 1. celny cios' : 'stops the first blow',
      effect: pl
        ? 'Pierwszy celny cios wroga musi przebić barierę testem Siły. Nie przebije: cios zatrzymany. Przebije: zadaje tylko połowę obrażeń.'
        : 'The first foe blow that lands must break through on a Strength test. If it fails, the blow is stopped; if it breaks through, it deals half damage.',
      duration: pl ? 'do pierwszego celnego ciosu wroga' : 'until a foe\'s blow lands',
    });
  }
  if (live.focus) {
    out.push({
      key: 'focus', icon: '✧', tone: 'buff', mark: 'focus',
      name: pl ? 'Skupienie' : 'Focus',
      short: pl ? '+10 do każdego testu' : '+10 to every test',
      effect: pl ? '+10 do każdego twojego testu.' : '+10 to every test you make.',
      duration: pl ? 'ta runda walki' : 'this combat round',
    });
  }
  if (live.mist && combat.mist !== undefined) {
    const second = live.turn - combat.mist >= 1;
    out.push({
      key: 'mist', icon: '≋', tone: 'buff', mark: 'mist',
      name: cardName('wraith-mist', locale),
      short: pl ? `${signed(MIST.own)} do twojej Walki` : `${signed(MIST.own)} to your Combat`,
      effect: MIST_TEXT.hero[locale],
      duration: second ? (pl ? 'ostatnia runda' : 'last round') : (pl ? 'ta i następna runda' : 'this round and the next'),
    });
  }
  if (combat.heroStunned) {
    out.push({
      key: 'stunned', icon: '✶', tone: 'debuff', mark: 'stun',
      name: pl ? 'Ogłuszenie' : 'Stunned',
      short: pl ? 'tracisz następny ruch' : 'you lose your next move',
      effect: pl ? 'Tracisz swój następny ruch.' : 'You lose your next move.',
      duration: pl ? 'następna runda' : 'next round',
    });
  }
  if (combat.reloading) {
    out.push({
      key: 'reload', icon: '⟳', tone: 'debuff',
      name: pl ? 'Przeładowanie' : 'Reloading',
      short: pl ? 'następny ruch bez strzału' : 'no shot next move',
      effect: pl ? 'Kusza musi zostać naładowana: w następnym ruchu nie strzelisz.' : 'The crossbow must be reloaded: your next move cannot be a shot.',
      duration: pl ? 'następna runda' : 'next round',
    });
  }
  // Level 5 to 9 cards.
  if (combat.bloodlust) {
    out.push({ key: 'bloodlust', icon: '♥', tone: 'buff', name: cardName('diver-bloodlust', locale), short: pl ? '+10 do Siły, Zręcz. i Walki, +2 Obr.' : '+10 Str, Dex and Combat, +2 dmg', effect: pl ? '+10 do Siły, Zręczności i Walki, +2 Obr.' : '+10 Strength, Dexterity and Combat, +2 damage.', duration: thisFight });
  }
  if (combat.toxin !== undefined && combat.toxin >= live.turn) {
    out.push({ key: 'toxin', icon: '☠', tone: 'buff', name: cardName('diver-toxin', locale), short: pl ? 'twoje trafienia zatruwają' : 'your hits poison', effect: pl ? 'Każde twoje trafienie zatruwa wroga (trucizna się sumuje); wróg, który cię uderzy, też się truje.' : 'Every hit of yours poisons the foe (it adds up); a foe that strikes you is poisoned too.', duration: pl ? `do rundy ${combat.toxin}` : `until round ${combat.toxin}` });
  }
  if (combat.double !== undefined && combat.double >= live.turn) {
    out.push({ key: 'double', icon: '⧉', tone: 'buff', name: cardName('mystic-double', locale), short: pl ? 'atakuje z tobą, przyjmie cios' : 'attacks with you, takes a blow', effect: pl ? 'Sobowtór atakuje razem z tobą; wróg może uderzyć w niego zamiast w ciebie.' : 'Your double attacks with you; a foe may strike it instead of you.', duration: pl ? 'do pierwszego trafienia, max 3 rundy' : 'until it is hit, 3 rounds at most' });
  }
  if (combat.wall) {
    out.push({ key: 'wall', icon: '▥', tone: 'buff', mark: 'barrier', name: cardName('guardian-shield-wall', locale), short: pl ? `zatrzyma jeszcze ${combat.wall} ciosy` : `stops ${combat.wall} more blows`, effect: pl ? `Tarcze zatrzymają jeszcze ${combat.wall} celne ciosy.` : `The shields will stop ${combat.wall} more blows.`, duration: pl ? 'aż zatrzymają 3 ciosy' : 'until they stop 3 blows' });
  }
  if (combat.memoryShield) {
    out.push({ key: 'memory', icon: '◈', tone: 'buff', mark: 'barrier', name: cardName('gift-shield', locale), short: pl ? `pochłonie jeszcze ${combat.memoryShield} obr.` : `takes ${combat.memoryShield} more damage`, effect: pl ? `Tarcza pochłonie jeszcze ${combat.memoryShield} obrażeń.` : `The shield will take ${combat.memoryShield} more damage.`, duration: pl ? 'aż pochłonie 6 obrażeń' : 'until it has taken 6 damage' });
  }
  if (combat.starShade) {
    out.push({ key: 'star', icon: '✶', tone: 'buff', name: cardName('gift-star', locale), short: pl ? '3 obr. wrogowi co rundę' : '3 damage to a foe each round', effect: pl ? 'Cień zwierzęcia co rundę gryzie wroga za 3 obrażenia, zawsze trafia.' : 'The beast\'s shade bites a foe for 3 damage every round, never missing.', duration: thisFight });
  }
  if (combat.unarmed) {
    out.push({ key: 'unarmed', icon: '⚔', tone: 'debuff', name: pl ? 'Bez włóczni' : 'No spear', short: pl ? 'następny atak: podniesienie' : 'next attack picks it up', effect: pl ? 'Włócznia tkwi we wrogu: następny atak to podniesienie jej.' : 'The spear is in the foe: your next attack picks it up.', duration: pl ? 'następny atak' : 'your next attack' });
  }
  if (me.effects.some((e) => e.id === 'ally:honour')) {
    out.push({ key: 'honour', icon: 'ᚱ', tone: 'buff', name: cardName('runemaster-honour', locale), short: pl ? 'przerzut nieudanej Walki' : 'reroll a failed Combat test', effect: pl ? 'Nieudany test Walki rzucasz drugi raz (ty i towarzysze).' : 'A failed Combat test is thrown again (you and your companions).', duration: pl ? '2 rundy' : '2 rounds' });
  }
  const j = combat.journal;
  if (j && !j.used && j.careful) {
    const sum = j.careful;
    out.push({
      key: 'journal', icon: '✎', tone: sum >= 0 ? 'buff' : 'debuff',
      name: pl ? 'Dziennik' : 'Journal',
      short: pl ? `${signed(sum)} do 1. testu` : `${signed(sum)} on the first test`,
      effect: [
        j.careful ? (pl ? `Ostrożny charakter: ${signed(j.careful)} do pierwszego ataku.` : `Careful nature: ${signed(j.careful)} on the first attack.`) : '',
      ].filter(Boolean).join(' '),
      duration: pl ? 'pierwszy test w walce' : 'the first test of the fight',
    });
  }
  // Timed bonuses from cards, potions and meals, and cards waiting for their moment: the same list as on the map.
  const wounds = woundStatus(live.scars?.('hero') ?? combat.scars, true, locale);
  if (wounds) out.push(wounds);
  for (const b of heroBuffs(buffsFrom?.game ?? game, buffsFrom?.me ?? me, locale, true)) out.push({ ...b, tone: 'buff' });
  // Poison, nightmares and negative effects: the same list the hero sees outside the fight.
  for (const a of afflictionsOf(game, me, locale)) {
    if (a.cond && live.heroIll && !live.heroIll(a.cond)) continue;
    const odds = a.chance !== undefined ? ` (${a.chance}%)` : '';
    const glyph = a.cond ? heroIllGlyph(a.cond) : undefined;
    // Poison and rot from a foe's blow bite every fight round, then the hero tests to be rid of them.
    const fight = !!a.cond && FIGHT_ILLS.includes(a.cond);
    const cond = a.cond ? me.conditions.find((x) => x.id === a.cond) : undefined;
    const loss = cond?.each.find((o) => o.do === 'vitality');
    const per = loss?.do === 'vitality' ? Math.abs(loss.amount) : 1;
    out.push({
      key: a.key, icon: a.icon, tone: 'debuff', name: a.name, ...(glyph ? { glyph } : {}),
      short: fight ? (pl ? `−${per} Żyw. co rundę` : `−${per} Vitality a round`) : a.short,
      effect: fight
        ? (pl
          ? `Na koniec każdej rundy walki tracisz ${per} Żyw., potem rzucasz test${odds}: udany kończy ${a.name.toLowerCase()}. Po walce trwa dalej, aż przejdziesz test na początku tury. Jak się pozbyć: ${a.cure.join(' · ')}.${a.ready.length ? ` Masz pod ręką: ${a.ready.join(', ')}.` : ''}`
          : `At the end of each fight round you lose ${per} Vitality, then test${odds}: a pass ends it. After the fight it stays until you pass the test at the start of a turn. How to be rid of it: ${a.cure.join(' · ')}.${a.ready.length ? ` You have: ${a.ready.join(', ')}.` : ''}`)
        : `${a.effect} ${pl ? 'Jak się pozbyć' : 'How to be rid of it'}: ${a.cure.join(' · ')}.${a.ready.length ? ` ${pl ? 'Masz pod ręką' : 'You have'}: ${a.ready.join(', ')}.` : ''}`,
      duration: fight
        ? (pl ? `aż przejdziesz test${odds} · rzut co rundę` : `until you pass the test${odds} · thrown each round`)
        : a.chance !== undefined ? (pl ? `aż przejdziesz test${odds}` : `until you pass the test${odds}`) : (a.cure[0] ?? ''),
    });
  }
  // Poison or rot taken in the round now playing back: the hero did not bear it yet when the round began.
  for (const id of FIGHT_ILLS) {
    if (!live.heroIll?.(id) || me.conditions.some((x) => x.id === id)) continue;
    if (id === 'burn') {
      out.push({
        key: `c-${id}`, icon: '♨', glyph: 'flame', tone: 'debuff',
        name: pl ? 'Podpalenie' : 'Ablaze',
        short: pl ? '−2 Żyw. co rundę' : '−2 Vitality a round',
        effect: pl
          ? 'Na koniec każdej rundy walki tracisz 2 Żyw., potem rzucasz test Zręczności: udany gasi ogień. Po walce trwa dalej, aż przejdziesz test na początku tury.'
          : 'At the end of each fight round you lose 2 Vitality, then test Dexterity: a pass puts the fire out. After the fight it stays until you pass the test at the start of a turn.',
        duration: pl ? 'aż przejdziesz test Zręczności · rzut co rundę' : 'until you pass a Dexterity test · thrown each round',
      });
      continue;
    }
    const rot = id === 'rot';
    out.push({
      key: `c-${id}`, icon: '☠', glyph: 'venom', tone: 'debuff',
      name: rot ? (pl ? 'Zgnilizna' : 'Rot') : (pl ? 'Zatrucie' : 'Poisoned'),
      short: pl ? `−${rot ? 2 : 1} Żyw. co rundę` : `−${rot ? 2 : 1} Vitality a round`,
      effect: pl
        ? `Na koniec każdej rundy walki tracisz ${rot ? 2 : 1} Żyw., potem rzucasz test ${rot ? 'Zręczności' : 'Siły'}: udany kończy ${rot ? 'zgniliznę' : 'zatrucie'}. Po walce trwa dalej, aż przejdziesz test na początku tury.`
        : `At the end of each fight round you lose ${rot ? 2 : 1} Vitality, then test ${rot ? 'Dexterity' : 'Strength'}: a pass ends it. After the fight it stays until you pass the test at the start of a turn.`,
      duration: pl ? `aż przejdziesz test ${rot ? 'Zręczności' : 'Siły'} · rzut co rundę` : `until you pass a ${rot ? 'Dexterity' : 'Strength'} test · thrown each round`,
    });
  }
  return out;
}

const thisFightFoe = (pl: boolean) => (pl ? 'do końca walki' : 'until the fight ends');

/** Buffs and debuffs on one foe. */
export function foeStatuses(combat: CombatState, foe: Foe, live: LiveFlags, locale: Locale): Status[] {
  const pl = locale === 'pl';
  const out: Status[] = [];
  if (foe.vitality <= 0 || foe.tamed) return out;
  const enemy = ENEMIES[foe.enemy];
  if (live.trap) {
    out.push({
      key: 'trap', icon: '⩘', tone: 'debuff', mark: 'trap',
      name: pl ? 'Pułapka' : 'Trap',
      short: pl ? 'porażka w Zręcz.: −4 Żyw.' : 'fails Dex: −4 Vitality',
      effect: pl
        ? 'Zastawiona pod nogami. Wróg testuje Zręczność; porażka = −4 Żyw. i traci następny atak.'
        : 'Set at its feet. The foe tests Dexterity; on a failure it loses 4 Vitality and its next attack.',
      duration: pl ? 'zadziała w następnej rundzie' : 'springs next round',
    });
  }
  if (foe.stunned) {
    out.push({
      key: 'stunned', icon: '✶', tone: 'debuff', mark: 'stun',
      name: pl ? 'Unieruchomiony' : 'Held fast',
      short: pl ? 'traci następny atak' : 'loses its next attack',
      effect: pl ? 'Traci swój następny atak.' : 'It loses its next attack.',
      duration: pl ? 'następny atak' : 'its next attack',
    });
  }
  if (foe.disarmed) {
    out.push({
      key: 'disarmed', icon: '⚔', tone: 'debuff',
      name: pl ? 'Bez broni' : 'Unarmed',
      short: pl ? 'nie atakuje' : 'does not attack',
      effect: pl ? 'Nie atakuje: w swoim ruchu próbuje podnieść broń (test Zręczności przeciw tobie).' : 'It does not attack: it spends its move trying to pick its weapon up (Dexterity against yours).',
      duration: pl ? 'aż odzyska broń' : 'until it gets it back',
    });
  }
  if (live.mist) {
    const second = combat.mist !== undefined && live.turn - combat.mist >= 1;
    out.push({
      key: 'mist', icon: '≋', tone: 'debuff', mark: 'mist',
      name: cardName('wraith-mist', locale),
      short: pl ? `${signed(second ? MIST.second : MIST.first)} do Walki, ${signed(MIST.dex)} do Zręcz.` : `${signed(second ? MIST.second : MIST.first)} Combat, ${signed(MIST.dex)} Dex`,
      effect: second ? MIST_TEXT.foeSecond[locale] : MIST_TEXT.foeFirst[locale],
      duration: second ? (pl ? 'ostatnia runda' : 'last round') : (pl ? 'ta i następna runda' : 'this round and the next'),
    });
  }
  if (foe.blindUntil !== undefined && foe.blindUntil >= live.turn) {
    out.push({
      key: 'blind', icon: '◌', tone: 'debuff', mark: 'blind',
      name: pl ? 'Oślepiony' : 'Blinded',
      short: pl ? '−30 do Walki i Zręcz.' : '−30 Combat and Dex',
      effect: pl ? '−30 do Walki i Zręczności.' : '−30 Combat and Dexterity.',
      duration: pl ? 'do swojego następnego ciosu' : 'until its next blow',
    });
  }
  if (foe.vined) {
    out.push({
      key: 'vined', icon: '§', tone: 'debuff', mark: 'vines',
      name: cardName('mystic-vines', locale),
      short: pl ? 'nie walczy wręcz' : 'cannot fight hand to hand',
      effect: pl ? 'Związany: co rundę testuje Siłę, by się wyrwać. Dopóki związany, nie walczy wręcz.' : 'Bound: each round it tests Strength to tear free. While bound it cannot fight hand to hand.',
      duration: pl ? 'aż się wyrwie' : 'until it tears free',
    });
  }
  // Poison, bleeding and fire: shown from the blow that gave them (Jacob, 2026-12-04), with what they cost a round,
  // the foe's chance to be rid of them and how long they can last at most.
  const has = (ill: FoeIll) => (live.ill ? live.ill(foe.uid, ill) : hasIll(foe, ill));
  const str = enemy?.str ?? 0;
  const glyph = (ill: FoeIll) => FOE_ILL_GLYPH[ill];
  if (has('burning')) {
    const n = foe.burning ?? 0;
    out.push({
      key: 'fire', icon: '♨', glyph: glyph('burning'), tone: 'debuff', mark: 'fire',
      name: pl ? 'Płonie' : 'Burning',
      short: pl ? '−1 Żyw. co rundę' : '−1 Vitality a round',
      effect: pl
        ? `Na koniec każdej rundy traci 1 Żyw. i próbuje ugasić ogień testem Siły (${str}%). Trzecia nieudana próba zabija.`
        : `At the end of each round it loses 1 Vitality and tries to put the fire out on a Strength test (${str}%). The third failure kills it.`,
      duration: pl ? `aż ugasi (${str}%) · porażki ${n}/3` : `until put out (${str}%) · failures ${n}/3`,
    });
  }
  if (has('wound')) {
    const n = foe.wound ?? 0;
    out.push({
      key: 'wound', icon: '♦', glyph: glyph('wound'), tone: 'debuff',
      name: pl ? 'Głęboka rana' : 'Deep wound',
      short: pl ? '−1 Żyw. co rundę' : '−1 Vitality a round',
      effect: pl
        ? `Na koniec każdej rundy −1 Żyw. W swoim ruchu zamiast ataku próbuje zatamować ranę (test Zręczności, ${enemy?.dex ?? 0}%). Trzecia runda krwawienia zabija.`
        : `−1 Vitality at the end of each round. Instead of attacking it tries to staunch the wound (Dexterity, ${enemy?.dex ?? 0}%). The third round of bleeding kills it.`,
      duration: pl ? `najwyżej ${Math.max(1, WOUND_DEATH - n)} ${WOUND_DEATH - n === 1 ? 'runda' : 'rundy'} · ${n}/${WOUND_DEATH}` : `${Math.max(1, WOUND_DEATH - n)} rounds at most · ${n}/${WOUND_DEATH}`,
    });
  }
  if (has('bleed')) {
    const n = foe.bleed ?? 0;
    out.push({
      key: 'bleed', icon: '♦', glyph: glyph('bleed'), tone: 'debuff',
      name: pl ? 'Krwawienie' : 'Bleeding',
      short: pl ? '−1 Żyw. co rundę' : '−1 Vitality a round',
      effect: pl
        ? `Na koniec każdej rundy −1 Żyw., potem test Siły (${str}%): udany tamuje krew. Trzecia runda krwawienia zabija.`
        : `−1 Vitality at the end of each round, then a Strength test (${str}%): a pass stops the blood. The third round of bleeding kills it.`,
      duration: pl ? `najwyżej ${Math.max(1, WOUND_DEATH - n)} ${WOUND_DEATH - n === 1 ? 'runda' : 'rundy'} · ${n}/${WOUND_DEATH}` : `${Math.max(1, WOUND_DEATH - n)} rounds at most · ${n}/${WOUND_DEATH}`,
    });
  }
  if (has('poisoned')) {
    out.push({
      key: 'poison', icon: '☠', glyph: glyph('poisoned'), tone: 'debuff',
      name: pl ? 'Zatruty' : 'Poisoned',
      short: pl ? '−1 Żyw. co rundę' : '−1 Vitality a round',
      effect: pl
        ? `Na koniec każdej rundy −1 Żyw., potem test Siły (${str}%): udany kończy zatrucie.`
        : `−1 Vitality at the end of each round, then a Strength test (${str}%): a pass ends the poison.`,
      duration: pl ? `aż przejdzie test Siły (${str}% co rundę)` : `until it passes a Strength test (${str}% a round)`,
    });
  }
  if (foe.controlled) {
    out.push({
      key: 'mastered', icon: '⛓', tone: 'debuff',
      name: pl ? `Ujarzmiony ${foe.controlled}/3` : `Mastered ${foe.controlled}/3`,
      short: foe.held ? (pl ? 'uderzy innego wroga' : 'strikes another foe') : (pl ? `jeszcze ${3 - foe.controlled}× test Charyzmy` : `${3 - foe.controlled} more Charisma tests`),
      effect: pl
        ? `${foe.held ? 'W swoim następnym ruchu uderzy innego wroga zamiast ciebie. ' : ''}Trzy udane testy Charyzmy z rzędu i zostanie twoim towarzyszem.`
        : `${foe.held ? 'On its next move it strikes another foe instead of you. ' : ''}Three Charisma tests in a row and it becomes your companion.`,
      duration: pl ? 'trzeba go podtrzymać co rundę' : 'must be renewed every round',
    });
  }
  // Level 5 to 9 cards.
  const left = (until: number) => (pl ? `do rundy ${until}` : `until round ${until}`);
  if (foe.asleep) out.push({ key: 'asleep', icon: 'z', tone: 'debuff', mark: 'stun', name: pl ? 'Śpi' : 'Asleep', short: pl ? 'nie atakuje, cios trafi sam' : 'no attacks, your blow lands', effect: pl ? 'Nie atakuje. Twój cios trafi sam (+2 Obr.), ale go obudzi.' : 'It does not attack. Your blow lands for sure (+2 damage) but wakes it.', duration: pl ? 'do pierwszego ciosu' : 'until struck' });
  if (foe.dazed !== undefined && live.turn - foe.dazed <= 2) {
    const n = [20, 10, 5][Math.max(0, live.turn - foe.dazed)] ?? 5;
    out.push({ key: 'dazed', icon: '✺', tone: 'debuff', name: pl ? 'Otępiały' : 'Dazed', short: pl ? `−${n} do testów` : `−${n} to tests`, effect: pl ? `−${n} do wszystkich testów (potem mniej).` : `−${n} to every test (less after).`, duration: left(foe.dazed + 2) });
  }
  if (foe.spiced !== undefined && foe.spiced >= live.turn) out.push({ key: 'spiced', icon: '◌', tone: 'debuff', mark: 'blind', name: cardName('gourmet-spice', locale), short: pl ? '−20 do Walki i Zręcz.' : '−20 Combat and Dex', effect: pl ? '−20 do Walki i Zręczności.' : '−20 Combat and Dexterity.', duration: left(foe.spiced!) });
  if (has('venom') && foe.venom) out.push({ key: 'venom', icon: '☠', glyph: 'venom', tone: 'debuff', name: cardName('diver-toxin', locale), short: pl ? `−${foe.venom} Żyw. co rundę` : `−${foe.venom} Vitality a round`, effect: pl ? `−${foe.venom} Żyw. co rundę.` : `−${foe.venom} Vitality a round.`, duration: thisFightFoe(pl) });
  if (has('rising')) out.push({ key: 'rising', icon: '☠', glyph: 'venom', tone: 'debuff', name: cardName('gourmet-venom-bone', locale), short: pl ? `−${(foe.rising ?? 0) + 1} Żyw. w tej rundzie` : `−${(foe.rising ?? 0) + 1} Vitality this round`, effect: pl ? `Na koniec rundy −${(foe.rising ?? 0) + 1} Żyw., potem co rundę o 1 więcej.` : `At the end of the round −${(foe.rising ?? 0) + 1} Vitality, then 1 more each round.`, duration: thisFightFoe(pl) });
  if (has('gash')) out.push({ key: 'gash', icon: '♦', glyph: 'blood', tone: 'debuff', name: cardName('wraith-pierce', locale), short: pl ? '−1 Żyw./rundę, −10 do Walki' : '−1 Vit./round, −10 Combat', effect: pl ? '−1 Żyw. co rundę i −10 do Walki.' : '−1 Vitality a round and −10 Combat.', duration: thisFightFoe(pl) });
  const wounds = woundStatus(live.scars?.(foe.uid) ?? foe.scars, false, locale, !!enemy && fourLegged(foe.enemy, enemy.kind));
  if (wounds) out.push(wounds);
  if (foe.shattered?.length) out.push({ key: 'shattered', icon: '✕', tone: 'debuff', name: pl ? 'Rozbity pancerz' : 'Smashed armour', short: pl ? 'pancerz tam nie chroni' : 'armour there stops nothing', effect: pl ? 'Pancerz w rozbitym miejscu nie chroni.' : 'Its armour where it was smashed stops nothing.', duration: thisFightFoe(pl) });
  if (has('inferno')) out.push({ key: 'inferno', icon: '♨', glyph: 'flame', tone: 'debuff', mark: 'fire', name: pl ? 'Podpalony' : 'Ablaze', short: pl ? 'straci połowę Żyw.' : 'loses half its Vitality', effect: pl ? 'W następnej rundzie traci połowę Żyw. i testuje Int.; porażka = śmierć.' : 'Next round it loses half its Vitality and tests Int; a failure kills it.', duration: pl ? 'następna runda' : 'next round' });
  if (combat.studiedKind === foe.enemy) {
    out.push({
      key: 'studied', icon: '⌕', tone: 'debuff',
      name: pl ? 'Przeanalizowany' : 'Studied',
      short: pl ? '+10 do twojej Walki' : '+10 to your Combat',
      effect: pl ? `Znasz jego styl: +10 do twojej Walki przeciw każdemu: ${enemy?.name.pl ?? foe.enemy}.` : `You know its ways: +10 to your Combat against every ${enemy?.name.en ?? foe.enemy}.`,
      duration: pl ? 'do końca walki' : 'until the fight ends',
    });
  }
  return out;
}

/**
 * The pictures on the figure: a barrier bubble around it, a trap at its feet, a mist haze,
 * and a column of small badges, one per status. Wraps the figure itself.
 */
export function StatusFigure({ list, children }: { list: Status[]; children: ReactNode }) {
  const marks = new Set(list.map((s) => s.mark).filter(Boolean));
  return (
    <span className={`status-fig ${[...marks].map((m) => `has-${m}`).join(' ')}`}>
      {marks.has('barrier') && <span className="fx-barrier" aria-hidden="true" />}
      {marks.has('mist') && <span className="fx-mist" aria-hidden="true" />}
      {children}
      {marks.has('vines') && (
        <svg className="fx-vines" viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M4 40 C10 30 2 26 10 20 S8 8 14 4" />
          <path d="M36 40 C30 31 38 27 30 21 S32 10 26 5" />
          <path d="M8 34 C16 30 24 36 32 31" />
        </svg>
      )}
      {marks.has('fire') && <span className="fx-fire" aria-hidden="true" />}
      {marks.has('trap') && (
        <svg className="fx-trap" viewBox="0 0 40 14" aria-hidden="true">
          <path d="M3 11 H37" />
          <path d="M6 11 L9 4 L12 11 L15 4 L18 11 L21 4 L24 11 L27 4 L30 11 L33 4 L35 11" />
          <circle cx="20" cy="11" r="2" />
        </svg>
      )}
      {list.length > 0 && (
        <span className="status-badges" aria-hidden="true">
          {list.slice(0, 5).map((s) => (
            <i key={s.key} className={`status-badge ${s.tone} ${s.glyph ? 'glyph' : ''}`}><StatusIcon status={s} size={12} /></i>
          ))}
          {list.length > 5 && <i className="status-badge more">+{list.length - 5}</i>}
        </span>
      )}
    </span>
  );
}

/**
 * The statuses in words under a figure: a chip with the name, what it does in a few words
 * ("Racje Bojowe: +5 do Walki i Siły") and how long it lasts; a tap opens it in full. `open`/`onOpen` live in the fight so only one shows at a time.
 */
export function StatusChips({ list, owner, open, onOpen }: { list: Status[]; owner: string; open: string | null; onOpen: (key: string | null) => void }) {
  const { tx } = useT();
  if (!list.length) return null;
  return (
    <span className="status-chips" aria-label={tx({ pl: 'Efekty', en: 'Effects' })}>
      {list.map((s) => {
        const id = `${owner}:${s.key}`;
        const toggle = (e: { stopPropagation: () => void }) => { e.stopPropagation(); onOpen(open === id ? null : id); };
        return (
          <span
            key={s.key}
            role="button"
            tabIndex={0}
            className={`status-chip ${s.tone} ${open === id ? 'open' : ''}`}
            onClick={toggle}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); } }}
            aria-expanded={open === id}
            title={`${s.name}: ${s.effect} (${s.duration})`}
          >
            <i aria-hidden="true"><StatusIcon status={s} size={13} /></i>
            <span className="status-chip-line"><b>{s.name}</b>{s.short && <>: <span className="status-chip-fx">{s.short}</span></>}</span>
            <small>{s.duration}</small>
          </span>
        );
      })}
    </span>
  );
}

/** What the opened status does, in full, under the field. */
export function StatusDetail({ status, who, onClose }: { status: Status; who: string; onClose: () => void }) {
  const { tx } = useT();
  return (
    <div className={`status-detail ${status.tone}`} role="status">
      <span className="status-detail-head">
        <i aria-hidden="true"><StatusIcon status={status} size={16} /></i>
        <b>{status.name}</b>
        <small>{who} · {status.tone === 'buff' ? tx({ pl: 'wzmocnienie', en: 'buff' }) : tx({ pl: 'osłabienie', en: 'debuff' })}</small>
        <button type="button" className="ghost small" onClick={onClose} aria-label={tx({ pl: 'Zamknij', en: 'Close' })}>×</button>
      </span>
      <span>{status.effect}</span>
      <span className="status-detail-time"><em>{tx({ pl: 'Czas trwania', en: 'Lasts' })}:</em> {status.duration}</span>
    </div>
  );
}
