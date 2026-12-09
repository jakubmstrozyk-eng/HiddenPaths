import { useState } from 'react';
import { ITEMS, PROFESSIONS, type Locale, type Text } from '@hp/content';
import { FOREVER, fatigueActions, fatiguePenalty, modifierParts, successChance, testModifier, worldView, type Condition, type GameState, type PlayerState } from '@hp/engine';
import { attrName, outcomeText } from './outcomeText';
import { useT } from './i18n';
import { bonusText, heroBuffs, sourceName } from './heroBuffs';
import { heroIllGlyph, IllIcon } from './ills';

/**
 * Lasting harm on the hero, always in sight: each condition (poison, a nightmare, the witch's spell...)
 * and each negative effect says what it does to the hero now and what ends it.
 */

/** A picture and a short note on what each known condition is. */
const KNOWN: Record<string, { icon: string; what: Text }> = {
  poison: { icon: '☠', what: { pl: 'Jad krąży we krwi.', en: 'Venom runs in your blood.' } },
  burn: { icon: '♨', what: { pl: 'Płoniesz.', en: 'You are on fire.' } },
  rot: { icon: '✷', what: { pl: 'Rana gnije.', en: 'A wound is festering.' } },
  plague: { icon: '☣', what: { pl: 'Trawi cię zaraza.', en: 'The plague is eating at you.' } },
  nightmare: { icon: '☾', what: { pl: 'Koszmary nie dają ci spokoju.', en: 'Nightmares give you no rest.' } },
  enthralled: { icon: '◎', what: { pl: 'Wiedźma trzyma cię w swojej mocy.', en: 'The witch holds you in her power.' } },
  bleed: { icon: '♦', what: { pl: 'Krwawisz.', en: 'You are bleeding.' } },
  bleeding: { icon: '♦', what: { pl: 'Krwawisz.', en: 'You are bleeding.' } },
};

/** What ends a condition besides the test at the start of each turn: potions, cards and scrolls. */
function curesFor(id: string): { kind: 'item' | 'card'; id: string }[] {
  const out: { kind: 'item' | 'card'; id: string }[] = [];
  if (id === 'poison' || id === 'rot' || id === 'foulAir') {
    for (const item of Object.values(ITEMS)) if (item.kind === 'potion' && item.heal) out.push({ kind: 'item', id: item.id });
  }
  if (id === 'poison' || id === 'rot' || id === 'bleed' || id === 'bleeding') out.push({ kind: 'card', id: 'elder-herb' });
  if (id === 'bleed' || id === 'bleeding') out.push({ kind: 'card', id: 'explorer-bandages' });
  out.push({ kind: 'item', id: 'scrollRenewal' }, { kind: 'card', id: 'wraith-leaves' });
  return out;
}

/** "1 runda", "2 rundy", "5 rund": how long an effect still lasts, on its chip. */
const roundsLeft = (n: number, pl: boolean) => (pl ? `${n} ${n === 1 ? 'runda' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'rundy' : 'rund'}` : `${n} ${n === 1 ? 'round' : 'rounds'}`);

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

const cardTitle = (id: string, locale: Locale) => {
  for (const p of Object.values(PROFESSIONS)) {
    const c = p.cards.find((x) => x.id === id);
    if (c) return c.name[locale];
  }
  return id;
};

/** Poison and bleeding as their pictures (a green or a red drop), the rest as their letter. */
function affIcon(a: Affliction) {
  const glyph = a.cond ? heroIllGlyph(a.cond) : undefined;
  return glyph ? <IllIcon glyph={glyph} size={13} /> : a.icon;
}

export interface Affliction {
  key: string;
  /** The hero's condition behind it (poison, rot...), for a condition. */
  cond?: string;
  icon: string;
  name: string;
  /** What it does, in a few words, always on the chip. */
  short?: string;
  /** What it does to the hero, in words. */
  effect: string;
  /** How to be rid of it. */
  cure: string[];
  /** A potion, card or scroll the hero has right now that ends it. */
  ready: string[];
  chance?: number;
}

/** Every condition and negative effect on the hero, in words. */
export function afflictionsOf(game: GameState, me: PlayerState, locale: Locale): Affliction[] {
  const pl = locale === 'pl';
  const out: Affliction[] = [];
  const world = worldView(game);
  const has = (cure: { kind: 'item' | 'card'; id: string }) => (cure.kind === 'item'
    ? me.inventory.items.includes(cure.id)
    : me.character.cards.includes(cure.id) && !me.counters[`used:${cure.id}`] && (cure.id !== 'wraith-leaves' || (me.counters['spent:wraith-leaves'] ?? 0) < 3));
  const name = (cure: { kind: 'item' | 'card'; id: string }) => (cure.kind === 'item' ? ITEMS[cure.id]?.name[locale] ?? cure.id : cardTitle(cure.id, locale));

  for (const cond of me.conditions as Condition[]) {
    const known = KNOWN[cond.id];
    const chance = Math.round(successChance(me.character.attributes[cond.test], testModifier(world, me, cond.test, cond.modifier)) * 100);
    const each = outcomeText(cond.each, locale);
    const cures = curesFor(cond.id);
    const mod = cond.modifier ? ` ${cond.modifier > 0 ? '+' : '−'}${Math.abs(cond.modifier)}` : '';
    out.push({
      key: `c-${cond.id}`,
      cond: cond.id,
      icon: known?.icon ?? '⚠',
      name: cond.name[locale],
      short: `${pl ? 'co turę' : 'each turn'}: ${each.replace(/\.$/, '')}`,
      effect: `${known ? `${known.what[locale]} ` : ''}${pl ? 'Na początku każdej twojej tury' : 'At the start of each of your turns'}: ${each}${each.endsWith('.') ? '' : '.'}`,
      cure: [
        `${pl ? 'Udany test' : 'Pass a test of'} ${attrName(cond.test, locale)}${mod} ${pl ? 'na początku tury' : 'at the start of a turn'} (${chance}%)${cond.worsen ? (pl ? `; każda porażka utrudnia go o ${Math.abs(cond.worsen)}` : `; each failure makes it ${Math.abs(cond.worsen)} harder`) : ''}`,
        `${pl ? 'albo' : 'or'}: ${[...new Set(cures.map(name))].join(', ')}`,
      ],
      ready: [...new Set(cures.filter(has).map(name))],
      chance,
    });
  }

  // Penalties on every test that are no card's effect (Jacob, 2026-12-04): fatigue, the danger zone, the game's difficulty.
  const fatigueN = fatiguePenalty(fatigueActions(me));
  if (fatigueN < 0) {
    const fatigue = `−${Math.abs(fatigueN)}`;
    const fa = fatigueActions(me);
    const worse = fa < 12 ? 12 - fa : 0;
    out.push({
      key: 'fatigue', icon: '☁', name: pl ? 'Zmęczenie' : 'Fatigue',
      short: pl ? `${fatigue} do testów, do obozu` : `${fatigue} to tests until you camp`,
      effect: pl
        ? `${fatigueActions(me)} akcji od ostatniego obozu: ${fatigue} do wszystkich testów cech.${worse ? ` Po kolejnych ${worse} akcjach −20.` : ''}`
        : `${fatigueActions(me)} actions since your last camp: ${fatigue} to every attribute test.${worse ? ` After ${worse} more actions −20.` : ''}`,
      cure: [pl ? 'Rozbij obóz (minie od razu)' : 'Make camp (ends at once)'],
      ready: [],
    });
  }
  for (const part of modifierParts(world, me, 'dex')) {
    if (part.amount >= 0 || (part.kind !== 'danger' && part.kind !== 'difficulty')) continue;
    const danger = part.kind === 'danger';
    const amount = `−${Math.abs(part.amount)}`;
    out.push({
      key: part.kind, icon: danger ? '⚠' : '⚖',
      name: danger ? (pl ? 'Strefa zagrożenia' : 'Danger zone') : (pl ? 'Poziom trudności' : 'Difficulty'),
      short: pl ? `${amount} do testów` : `${amount} to tests`,
      effect: danger
        ? (pl ? `Blisko środka świata jest groźniej: ${amount} do wszystkich testów cech, póki tu jesteś (za to więcej PD).` : `Near the centre of the world it is more dangerous: ${amount} to every attribute test while you are here (more XP too).`)
        : (pl ? `Poziom trudności tej gry: ${amount} do wszystkich testów cech przez całą grę.` : `This game's difficulty: ${amount} to every attribute test for the whole game.`),
      cure: [danger ? (pl ? 'Odejdź dalej od środka mapy' : 'Move away from the centre') : (pl ? 'Nie mija: tak ustawiono grę' : 'It stays: the game was set up so')],
      ready: [],
    });
  }

  // Negative effects from cards and events: they wear off by themselves at the end of a round.
  const seen = new Set<string>();
  for (const e of me.effects) {
    if (e.amount >= 0 || e.untilRound < game.round) continue;
    const key = `${e.id}-${e.attribute}-${e.amount}-${e.untilRound}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const forever = e.untilRound >= FOREVER;
    const until = forever
      ? (pl ? 'do końca gry' : 'for the rest of the game')
      : e.untilRound === game.round ? (pl ? 'do końca tej rundy' : 'until the end of this round') : (pl ? `do końca rundy ${e.untilRound}` : `until the end of round ${e.untilRound}`);
    const renew = ITEMS.scrollRenewal?.name[locale] ?? 'Renewal';
    if (e.id === 'stuck') {
      out.push({
        key, icon: '⛓', name: pl ? 'Utknięcie' : 'Stuck', short: pl ? 'nie możesz się ruszać' : 'you cannot move',
        effect: pl ? `Nie możesz się ruszać ${until}.` : `You cannot move ${until}.`,
        cure: [pl ? 'Minie samo po tej rundzie' : 'Wears off after that round'],
        ready: [],
      });
      continue;
    }
    out.push({
      key, icon: '▼', name: sourceName(e.id, locale), short: `${bonusText([e], locale)} · ${forever ? (pl ? 'do końca gry' : 'rest of game') : roundsLeft(e.untilRound - game.round + 1, pl)}`,
      effect: pl ? `${cap(attrName(e.attribute, locale))} ${e.attribute === 'all' ? 'niższe' : 'niższa'} o ${Math.abs(e.amount)} ${until}.` : `${cap(attrName(e.attribute, locale))} lowered by ${Math.abs(e.amount)} ${until}.`,
      cure: [forever ? (pl ? `Nie minie samo; zdejmie go ${renew}` : `It will not wear off; ${renew} removes it`) : (pl ? `Minie samo · wcześniej zdejmie go ${renew}` : `Wears off by itself · ${renew} ends it sooner`)],
      ready: [],
    });
  }
  return out;
}

/**
 * The strip of what is on the hero under the hero's bar: harm (red) and buffs (light), each chip saying
 * what it does at once ("Racje Bojowe: +5 do Walki i Siły", Jacob 2026-11-28). A tap opens the rest.
 */
export function Afflictions({ game, me, compact = false, className = '' }: { game: GameState; me: PlayerState; compact?: boolean; className?: string }) {
  const { tx, locale } = useT();
  const list = afflictionsOf(game, me, locale);
  const buffs = heroBuffs(game, me, locale);
  const [open, setOpen] = useState<string | null>(null);
  if (!list.length && !buffs.length) return null;
  const label = tx({ pl: 'Stany, wzmocnienia i osłabienia', en: 'Conditions, buffs and weaknesses' });
  const line = (name: string, short?: string) => <span className="aff-line"><b>{name}</b>{short && <>: <span className="aff-fx">{short}</span></>}</span>;
  if (compact) {
    // On a card: small chips, the effect in a few words on each; a tap opens all of it.
    const shown = list.find((a) => a.key === open);
    const buff = buffs.find((b) => b.key === open);
    return (
      <section className={`afflictions compact ${className}`} aria-label={label}>
        <div className="aff-chips">
          {className.includes('top') && <span className="afflictions-head">{tx({ pl: 'Na tobie', en: 'On you' })}</span>}
          {buffs.map((b) => (
            <button type="button" key={b.key} className={`aff-chip buff ${open === b.key ? 'open' : ''}`} onClick={() => setOpen(open === b.key ? null : b.key)} aria-expanded={open === b.key} title={`${b.effect} (${b.duration})`}>
              <i aria-hidden="true">{b.icon}</i>{line(b.name, b.short)}
            </button>
          ))}
          {list.map((a) => (
            <button type="button" key={a.key} className={`aff-chip ${open === a.key ? 'open' : ''}`} onClick={() => setOpen(open === a.key ? null : a.key)} aria-expanded={open === a.key} title={a.effect}>
              <i aria-hidden="true">{affIcon(a)}</i>{line(a.name, a.short)}
            </button>
          ))}
        </div>
        {shown && (
          <div className="aff-detail">
            <span className="aff-effect">{shown.effect}</span>
            <span className="aff-cure"><em>{tx({ pl: 'Jak się pozbyć', en: 'How to be rid of it' })}:</em> {shown.cure.join(' · ')}</span>
            {shown.ready.length > 0 && <span className="aff-ready">✓ {tx({ pl: 'Masz pod ręką', en: 'You have' })}: {shown.ready.join(', ')}</span>}
          </div>
        )}
        {buff && (
          <div className="aff-detail buff">
            <span className="aff-effect"><b>{buff.name}</b>: {buff.effect}</span>
            <span className="aff-cure"><em>{tx({ pl: 'Czas trwania', en: 'Lasts' })}:</em> {buff.duration}</span>
          </div>
        )}
      </section>
    );
  }
  return (
    <section className={`afflictions ${className}`} aria-label={label}>
      {list.length > 0 && <span className="afflictions-head">{tx({ pl: 'Dotyka cię', en: 'Affecting you' })}</span>}
      {list.map((a) => (
        <button
          type="button"
          key={a.key}
          className={`affliction ${open === a.key ? 'open' : ''}`}
          onClick={() => setOpen(open === a.key ? null : a.key)}
          aria-expanded={open === a.key}
        >
          <span className="aff-title"><i aria-hidden="true">{affIcon(a)}</i><b>{a.name}</b>{a.chance !== undefined && <small className="aff-odds" title={tx({ pl: 'Szansa, że minie na początku następnej tury', en: 'Chance it ends at the start of your next turn' })}>{a.chance}%</small>}</span>
          <span className="aff-effect">{a.effect}</span>
          <span className="aff-cure">
            <em>{tx({ pl: 'Jak się pozbyć', en: 'How to be rid of it' })}:</em> {a.cure.join(' · ')}
          </span>
          <small className="aff-more">▾ {tx({ pl: 'jak się tego pozbyć?', en: 'how to end it?' })}</small>
          {a.ready.length > 0 && <span className="aff-ready">✓ {tx({ pl: 'Masz pod ręką', en: 'You have' })}: {a.ready.join(', ')}</span>}
        </button>
      ))}
      {buffs.length > 0 && <span className="afflictions-head buff">{tx({ pl: 'Wzmacnia cię', en: 'Helping you' })}</span>}
      {buffs.map((b) => (
        <div key={b.key} className="affliction buff">
          <span className="aff-title"><i aria-hidden="true">{b.icon}</i><b>{b.name}</b></span>
          <span className="aff-effect">{b.short}</span>
          <small className="aff-buff-time">{b.duration}</small>
        </div>
      ))}
    </section>
  );
}
