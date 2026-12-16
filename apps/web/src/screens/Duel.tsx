import { storage } from '../storage';
import { useEffect, useMemo, useState } from 'react';
import { heroGear } from '../heroGear';
import { AnimatePresence, motion } from 'motion/react';
import { ENEMIES, ITEMS, type ArmourSlot, type DiceLook } from '@hp/content';
import {
  applyAction, attacksPerTurn, isPvpEnemy, pvpEnemyId, registerPvp, currentPlayer, JOINT_MOVE_HOURS, canBoost, canDisarm, canMaster, canRule, canTame, combatMoves, hasIll, MASTER_STEPS, SCAR_BONUS, strikeSpot, type BodySpot, type Scars, fightOdds, magicBonus, foeDamage, heroArmour, heroWeapon, strengthStep, successChance, testModifier, worldView,
  newEntries, type Action, type CombatMove, type GameState, type LogEntry, type PlayerState, type TestResult,
} from '@hp/engine';
import { useT, type UiKey } from '../i18n';
import { Icon } from '../Icons';
import { diceStyle, diceVars, DieFace } from '../DiceFace';
import { spotName } from '../ArmourBody';
import { FoeFigure, HeroFigure } from '../ArmouredFigure';
import { buzz, clack, ShakeToThrow, Verdict } from '../Throw';
import { HitFx, hitKind } from '../HitFx';
import { hurtSound } from '../Feedback';
import { FoeArt, fourLegged } from '../FoeArt';
import { cardName, combatLine, foeName, itemName, statusWords } from '../logText';
import { SkillHand } from '../SkillCards';
import { FxBurst, familyOf, type Family } from '../CardFx';
import { LAND_EVENT } from '../CardArt';
import { foeStatuses, heroStatuses, StatusChips, StatusDetail, StatusFigure, type LiveFlags } from '../CombatStatus';
import { FOE_ILL_GLYPH, illLoss, illWords } from '../ills';

/**
 * A fight shown one throw at a time. The player picks a move; an attack or a flight first shows
 * the test and the number to beat, and the dice roll only when the player taps the die. The engine
 * settles the whole round at once, then every throw of it is played back in order: the hero on the
 * left, the foes on the right, each roll and each blow on its own.
 */

/** A hero-wide state a step turns on or off (`off` counts from the step after), for the statuses during playback. */
type Fx = { on?: string; off?: string };

type Step = (
  | { kind: 'roll'; who: string; test: UiKey; result: TestResult; vs?: string; card?: string }
  /** `repeat`: which hit on that spot it is this fight; `plain`: the damage before a repeated hit made it worse. */
  | { kind: 'hit'; who: string; target: string; damage: number; location?: ArmourSlot; roll?: number; damageRoll?: number; armour?: number; card?: string; repeat?: number; plain?: number; spot?: BodySpot }
  /** Where a blow lands: the k6 for the spot, or the striker's own pick after a hit by 20 or more. */
  | { kind: 'spot'; who: string; target: string; slot: ArmourSlot; roll?: number; margin: number; repeat?: number; side?: number }
  /** The k6 for extra damage, thrown after every hit: strength + k6 − armour on the spot. */
  | { kind: 'dmg'; who: string; target: string; roll: number; strength: number; armour: number; damage: number; halved?: boolean; repeat?: number; plain?: number }
  | { kind: 'note'; who: string; text: string }
) & {
  fx?: Fx;
  /** Whose move this step belongs to (a foe's attack includes the hero's parry); the step's own `who` when unset. */
  by?: string;
  /** Whom that move is aimed at, for the "who attacks whom" banner. */
  on?: string;
  /** Thrown by the game with no tap: everything inside the foes' moves (Jacob, 2026-11-29). */
  auto?: boolean;
  /** Vitality the hero gains at this step (a herb, a potion, a scroll): it counts the moment the step plays (Jacob, 2026-12-15). */
  heal?: number;
  /** The hero's own card, potion or scroll took effect at this step: its buffs show from here on. */
  cast?: boolean;
};

const HERO = 'hero';
const TEST_OF: Record<string, UiKey> = { str: 'testOfStr', dex: 'testOfDex', int: 'testOfInt', wil: 'testOfWil', cha: 'testOfCha', com: 'testOfCom' };
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
/** Cards that act at once in a fight, with no throw for the player to make. */
const INSTANT = [
  'warrior-rations', 'wraith-leaves', 'trapper-trap', 'guardian-stance', 'elder-herb', 'explorer-bandages', 'runemaster-empower', 'warrior-strategist', 'wraith-mist', 'cavedelver-blind',
  // Levels 5 to 9: calls, buffs and moves where only the foes throw.
  'trapper-dog', 'elder-mistral', 'elder-beast-form', 'diver-toxin', 'explorer-flashbang', 'warrior-banner', 'guardian-sign', 'guardian-field', 'guardian-shield-wall',
  'druid-totem', 'druid-raven', 'druid-nature-force', 'druid-shapeshift', 'runemaster-honour', 'cavedelver-stone-skin', 'wraith-untouchable',
  // Gifts: no throw of the hero's own (the Storm and the Echo go at the chosen foe).
  'gift-storm', 'gift-shield', 'gift-echo', 'gift-star',
];
/** Combat penalty (or bonus) of the attacking cards, shown on the shield before the throw. */
const CARD_HIT: Record<string, number> = {
  'warrior-heavy-swing': -10, 'diver-fillet': -10, 'druid-fangs': -20,
  'trapper-volley': -10, 'diver-water-bolt': 10, 'warrior-behead': -20, 'guardian-claw': -10, 'guardian-spear': -20, 'wraith-triple-shot': -20,
  'wraith-headshot': -20, 'runemaster-hammer': -10, 'explorer-shrapnel': -10, 'cavedelver-flamethrower': -10,
};
const ROLL_MS = 1100;
const PAUSE_MS = 650;
/** How long each step of the foes' moves stays on screen, at normal pace; "faster" shortens it. */
const FOE_PAUSE_MS = 1500;
const PACE_KEY = 'hidden-paths.fightPace';
function readPace(): 'normal' | 'fast' {
  try {
    return storage.getItem(PACE_KEY) === 'fast' ? 'fast' : 'normal';
  } catch {
    return 'normal';
  }
}

function stepsOf(entries: LogEntry[], T: ReturnType<typeof useT>): Step[] {
  const { t, locale } = T;
  const pl = locale === 'pl';
  const out: Step[] = [];
  /** The last foe's test against a sprung trap: the trap is gone after it. */
  let lastTrap = -1;
  for (const e of entries) {
    if (e.type !== 'combat') continue;
    const ev = e.event;
    const from = out.length;
    /** The move these steps belong to: set below for the events that run inside someone else's move. */
    let by: string | undefined;
    let on: string | undefined;
    switch (ev.type) {
      case 'strike': {
        // The Guardian's riposte answers a foe's blow: it belongs to that foe's move and plays by itself.
        by = ev.card === 'guardian-riposte' ? ev.target : ev.by;
        on = ev.card === 'guardian-riposte' ? HERO : ev.target;
        const test: UiKey = ev.by.startsWith('ally-') ? 'allyAttack' : ev.by.startsWith('pet-') ? 'companionAttack' : ev.by !== HERO ? 'foeAttack' : ev.card === 'guardian-riposte' ? 'testRiposte' : ev.scroll ? 'testScroll' : 'testCombat';
        out.push({ kind: 'roll', who: ev.by, test, result: ev.result, vs: ev.target, card: ev.by === HERO ? ev.card ?? ev.scroll : undefined });
        if (ev.parry) out.push({ kind: 'roll', who: HERO, test: 'parry', result: ev.parry, vs: ev.by });
        if (ev.dodge) out.push({ kind: 'roll', who: ev.target, test: 'foeDodge', result: ev.dodge });
        if (ev.barrier) out.push({ kind: 'roll', who: ev.by, test: 'foeBreak', result: ev.barrier, fx: { off: 'barrier' } });
        if (ev.parried) out.push({ kind: 'note', who: HERO, text: t('parried') });
        else if (ev.dodged) out.push({ kind: 'note', who: ev.target, text: pl ? 'Unik!' : 'Dodged!' });
        else if (ev.blocked && ev.card === 'guardian-stance') out.push({ kind: 'note', who: HERO, text: pl ? 'Tarcza blokuje cios!' : 'The shield blocks the blow!' });
        else if (ev.blocked) out.push({ kind: 'note', who: HERO, text: pl ? 'Bariera zatrzymuje cios!' : 'The barrier stops the blow!' });
        else if (ev.result.success && ev.damage !== undefined) {
          const scar = { ...(ev.repeat ? { repeat: ev.repeat } : {}), ...(ev.plain !== undefined ? { plain: ev.plain } : {}) };
          // An aimed blow at an arm or a leg names its side as the die would: 2 and 5 left, 3 and 6 right.
          const side = ev.side && ev.location ? (ev.location === 'arms' ? 2 : 5) + (ev.side === 'right' ? 1 : 0) : undefined;
          if (ev.location) out.push({ kind: 'spot', who: ev.by, target: ev.target, slot: ev.location, roll: ev.locationRoll, margin: ev.result.margin, ...(ev.repeat ? { repeat: ev.repeat } : {}), ...(side ? { side } : {}) });
          if (ev.damageRoll !== undefined && ev.strength !== undefined) {
            out.push({ kind: 'dmg', who: ev.by, target: ev.target, roll: ev.damageRoll, strength: ev.strength, armour: ev.armour ?? 0, damage: ev.damage, ...(ev.halved ? { halved: true } : {}), ...scar });
          }
          out.push({ kind: 'hit', who: ev.by, target: ev.target, damage: ev.damage, location: ev.location, roll: ev.locationRoll ?? side, ...(ev.location ? { spot: strikeSpot({ location: ev.location, locationRoll: ev.locationRoll, side: ev.side }) } : {}), damageRoll: ev.damageRoll, armour: ev.armour, card: ev.card ?? ev.scroll, ...scar });
        }
        break;
      }
      case 'flee':
        by = HERO;
        out.push({ kind: 'roll', who: HERO, test: 'testFlee', result: ev.hero, card: ev.card });
        if (ev.foe) out.push({ kind: 'roll', who: 'foe', test: 'foeChase', result: ev.foe });
        out.push({ kind: 'note', who: HERO, text: ev.success ? t('fled') : `${t('flee')}: ${t('failure')}` });
        break;
      case 'focus': out.push({ kind: 'note', who: HERO, text: `${t('focus')}: +10`, fx: { on: 'focus' } }); break;
      case 'stunned': out.push({ kind: 'note', who: ev.who, text: pl ? 'Ogłuszony!' : 'Stunned!' }); break;
      case 'drink': out.push({ kind: 'note', who: HERO, text: ev.amount ? `${itemName(ev.item, locale)}: +${ev.amount} ${pl ? 'Żyw.' : 'Vit'}` : itemName(ev.item, locale), ...(ev.amount ? { heal: ev.amount } : {}), cast: true }); break;
      case 'reload': out.push({ kind: 'note', who: HERO, text: pl ? 'Ładujesz kuszę' : 'Reloading' }); break;
      case 'foeDown':
        // Falling is part of the move that struck the blow.
        by = out[from - 1]?.by;
        on = out[from - 1]?.on;
        out.push({ kind: 'note', who: ev.uid, text: pl ? 'Pokonany!' : 'Down!' }); break;
      case 'breath':
        out.push({ kind: 'note', who: ev.uid, text: pl ? 'Zieje ogniem!' : 'Breathes fire!' });
        break;
      case 'poisoned':
        // Inside the foe's blow that poisoned the hero: the green drop shows from here on.
        by = out[from - 1]?.by;
        on = out[from - 1]?.on;
        out.push({ kind: 'note', who: ev.who, text: ev.condition === 'rot' ? (pl ? 'Rana gnije!' : 'The wound festers!') : ev.condition === 'burn' ? (pl ? 'Płoniesz!' : 'You are ablaze!') : (pl ? 'Zatruty!' : 'Poisoned!'), fx: { on: `ail:${ev.condition ?? 'poison'}@${ev.who}` } });
        break;
      case 'bleed': {
        // An ill's loss at the end of the round, then the foe's Strength test to be rid of it.
        const src = ev.ill && FOE_ILL_GLYPH[ev.ill] === 'flame' ? 'fire' : 'venom';
        by = src;
        out.push({ kind: 'note', who: ev.uid, text: `${illLoss(ev.ill, locale)}: ${foeName(ev.uid, locale)}` });
        out.push({ kind: 'hit', who: src, target: ev.uid, damage: ev.damage });
        if (ev.dead) out.push({ kind: 'note', who: ev.uid, text: pl ? 'Wykrwawia się!' : 'Bleeds out!' });
        if (ev.result) {
          out.push({ kind: 'roll', who: ev.uid, test: 'foeShakeIll', result: ev.result });
          if (!ev.cured) out.push({ kind: 'note', who: ev.uid, text: pl ? 'Nie udaje się, trwa dalej' : 'It fails; the ill goes on' });
        }
        break;
      }
      case 'afflict':
        // A blow left poison, bleeding or fire on the foe (or the ill left it): shown from this step on.
        by = ev.on ? out[from - 1]?.by : out[from - 1]?.by ?? 'venom';
        on = ev.on ? out[from - 1]?.on : undefined;
        out.push({ kind: 'note', who: ev.uid, text: cap(illWords(ev.ill, ev.on, locale)), fx: ev.on ? { on: `${ev.ill}@${ev.uid}` } : { off: `${ev.ill}@${ev.uid}` } });
        break;
      case 'ail':
        // Poison or rot on the hero at the end of a fight round: the loss, then the test to be rid of it.
        by = 'venom';
        out.push({ kind: 'note', who: HERO, text: `${ev.condition === 'rot' ? (pl ? 'Zgnilizna' : 'Rot') : ev.condition === 'burn' ? (pl ? 'Ogień' : 'Fire') : (pl ? 'Trucizna' : 'Poison')}: ${pl ? 'tracisz' : 'you lose'} ${ev.damage} ${pl ? 'Żyw.' : 'Vit'}` });
        out.push({ kind: 'hit', who: 'venom', target: HERO, damage: ev.damage });
        if (ev.result) {
          out.push({ kind: 'roll', who: HERO, test: ev.condition === 'rot' ? 'heroShakeRot' : ev.condition === 'burn' ? 'heroShakeBurn' : 'heroShakePoison', result: ev.result });
          out.push({ kind: 'note', who: HERO, text: ev.condition === 'burn' ? (ev.cured ? (pl ? 'Ogień zgaszony!' : 'The fire is out!') : (pl ? 'Wciąż płoniesz' : 'Still burning')) : ev.condition === 'rot' ? (ev.cured ? (pl ? 'Zgnilizna mija!' : 'The rot is gone!') : (pl ? 'Rana wciąż gnije' : 'The wound still festers')) : ev.cured ? (pl ? 'Trucizna mija!' : 'The poison wears off!') : (pl ? 'Trucizna wciąż działa' : 'The poison still works'), ...(ev.cured ? { fx: { off: `ail:${ev.condition}@${HERO}` } } : {}) });
        }
        break;
      case 'trap':
        by = 'trap';
        out.push({ kind: 'roll', who: ev.uid, test: 'foeTrap', result: ev.result });
        if (ev.damage) out.push({ kind: 'hit', who: 'trap', target: ev.uid, damage: ev.damage });
        if (!ev.result.success) out.push({ kind: 'note', who: ev.uid, text: pl ? 'Unieruchomiony na rundę!' : 'Held fast for a round!' });
        lastTrap = out.length - 1;
        break;
      case 'barrier':
        out.push({ kind: 'roll', who: HERO, test: 'testIntBarrier', result: ev.result, card: 'mystic-barrier' });
        out.push({ kind: 'note', who: HERO, text: ev.result.success ? (pl ? 'Bariera stoi!' : 'The barrier stands!') : (pl ? 'Bariera się rozpada' : 'The barrier fails'), ...(ev.result.success ? { fx: { on: 'barrier' } } : {}) });
        break;
      case 'card': {
        const on = ev.card === 'trapper-trap' ? 'trap' : ev.card === 'wraith-mist' ? 'mist' : undefined;
        out.push({ kind: 'note', who: HERO, text: combatLine(e, T) ?? cardName(ev.card, locale), ...(on ? { fx: { on } } : {}), ...(ev.amount ? { heal: ev.amount } : {}), cast: true });
        break;
      }
      case 'stance': out.push({ kind: 'note', who: HERO, text: pl ? 'Postawa obronna: blokujesz ciosy tej rundy' : 'Defensive stance: you block this round\'s blows' }); break;
      case 'disarm':
        by = HERO;
        out.push({ kind: 'roll', who: ev.uid, test: 'foeKeepWeapon', result: ev.result });
        out.push({ kind: 'note', who: ev.uid, text: ev.kept ? (pl ? 'Utrzymuje broń' : 'Keeps its weapon') : (pl ? 'Traci broń!' : 'Loses its weapon!') });
        break;
      case 'rearm':
        by = ev.uid;
        on = HERO;
        out.push({ kind: 'roll', who: ev.uid, test: 'foeRearm', result: ev.foe });
        out.push({ kind: 'roll', who: HERO, test: 'heroHoldWeapon', result: ev.hero });
        out.push({ kind: 'note', who: ev.uid, text: ev.success ? (pl ? 'Odzyskuje broń!' : 'Gets its weapon back!') : (pl ? 'Wciąż bez broni' : 'Still unarmed') });
        break;
      case 'tame':
        by = HERO;
        out.push({ kind: 'roll', who: HERO, test: 'testChaTame', result: ev.result, card: 'druid-companion' });
        out.push({ kind: 'note', who: ev.uid, text: ev.result.success ? (pl ? 'Oswojony! Walczy po Twojej stronie' : 'Tamed! It fights on your side') : (pl ? 'Nie daje się oswoić' : 'Will not be tamed') });
        break;
      case 'scroll': out.push({ kind: 'note', who: HERO, text: combatLine(e, T) ?? itemName(ev.item, locale), ...(ev.amount > 0 ? { heal: ev.amount } : {}), cast: true }); break;
      case 'burn':
        by = 'fire';
        out.push({ kind: 'roll', who: ev.uid, test: 'foeBurn', result: ev.result });
        out.push({ kind: 'hit', who: 'fire', target: ev.uid, damage: ev.damage });
        out.push({ kind: 'note', who: ev.uid, text: ev.dead ? (pl ? 'Spłonął!' : 'Burnt to death!') : ev.out ? (pl ? 'Gasi ogień' : 'Puts the fire out') : (pl ? 'Płonie!' : 'Burning!') });
        break;
      case 'shock':
        by = HERO;
        out.push({ kind: 'roll', who: ev.uid, test: 'foeShock', result: ev.result });
        out.push({ kind: 'note', who: ev.uid, text: ev.stunned ? (pl ? 'Ogłuszony!' : 'Stunned!') : (pl ? 'Otrząsa się' : 'Shrugs it off') });
        break;
      case 'wound':
        if (!ev.result) by = 'venom';
        if (ev.result) {
          out.push({ kind: 'roll', who: ev.uid, test: 'foeStaunch', result: ev.result });
          out.push({ kind: 'note', who: ev.uid, text: ev.staunched ? (pl ? 'Tamuje ranę' : 'Staunches the wound') : (pl ? 'Krew wciąż płynie' : 'Still bleeding') });
        } else {
          out.push({ kind: 'hit', who: 'venom', target: ev.uid, damage: ev.damage ?? 1 });
          if (ev.dead) out.push({ kind: 'note', who: ev.uid, text: pl ? 'Wykrwawia się!' : 'Bleeds out!' });
        }
        break;
      case 'vines':
        if (ev.by === 'hero') by = HERO;
        if (ev.by === 'hero') out.push({ kind: 'roll', who: HERO, test: 'testIntVines', result: ev.result, card: 'mystic-vines' });
        else out.push({ kind: 'roll', who: ev.uid, test: 'foeTearFree', result: ev.result });
        out.push({ kind: 'note', who: ev.uid, text: ev.bound ? (pl ? 'Oplątany pnączami!' : 'Bound by vines!') : ev.by === 'hero' ? (pl ? 'Pnącza nie chwytają' : 'The vines miss') : (pl ? 'Zrywa pnącza' : 'Tears free') });
        break;
      case 'master':
        by = HERO;
        out.push({ kind: 'roll', who: HERO, test: 'testChaMaster', result: ev.result, card: 'elder-beast-master' });
        out.push({ kind: 'note', who: ev.uid, text: ev.companion ? (pl ? 'Bestia zostaje z tobą na zawsze!' : 'The beast stays with you for good!') : ev.result.success ? (pl ? `Bestia słucha (${ev.step}/3)` : `The beast obeys (${ev.step}/3)`) : (pl ? 'Bestia się wyrywa' : 'The beast breaks free') });
        break;
      case 'hide':
        by = HERO;
        out.push({ kind: 'roll', who: HERO, test: 'testDexHide', result: ev.hero, card: 'diver-camouflage' });
        for (const f of ev.foes) out.push({ kind: 'roll', who: f.uid, test: 'foeSpot', result: f.result });
        out.push({ kind: 'note', who: HERO, text: ev.hidden ? t('hidden') : (pl ? 'Zauważony!' : 'Spotted!') });
        break;
      case 'blind':
        by = HERO;
        for (const f of ev.foes) {
          out.push({ kind: 'roll', who: f.uid, test: 'foeBlind', result: f.result });
          if (!f.result.success) out.push({ kind: 'note', who: f.uid, text: pl ? 'Oślepiony! −30' : 'Blinded! −30' });
        }
        break;
      case 'tear':
        by = HERO;
        out.push({ kind: 'roll', who: HERO, test: 'testStrTear', result: ev.hero, card: 'druid-fangs' });
        out.push({ kind: 'roll', who: ev.uid, test: 'foeStrTear', result: ev.foe });
        if (ev.torn) out.push({ kind: 'note', who: ev.uid, text: pl ? 'Rozdarcie! +4' : 'Torn open! +4' });
        break;
      case 'held': out.push({ kind: 'note', who: ev.uid, text: pl ? 'Walczy po twojej stronie!' : 'Fights on your side!' }); break;
      case 'drain': out.push({ kind: 'note', who: HERO, text: pl ? `Czar wysysa 1 Wt · zostało ${ev.left}/${ev.of}` : `The spell drains 1 Sta · ${ev.left}/${ev.of} left` }); break;
      case 'companionDown':
        by = out[from - 1]?.by;
        on = out[from - 1]?.on;
        out.push({ kind: 'note', who: ev.uid, text: ev.uid.startsWith('ally-') ? (pl ? 'Sojusznik pada!' : 'Your ally falls!') : (pl ? 'Towarzysz pada!' : 'Your companion falls!') }); break;
      // Level 5 to 9 cards.
      case 'cardTest':
        // Untouchable: the Wraith's dodge is thrown inside the foe's attack that follows.
        if (ev.card === 'wraith-untouchable') by = 'next';
        out.push({ kind: 'roll', who: HERO, test: TEST_OF[ev.attribute] ?? 'testOfCom', result: ev.result, card: ev.card });
        if (!ev.result.success) out.push({ kind: 'note', who: HERO, text: `${cardName(ev.card, locale)}: ${t('failure')}` });
        break;
      case 'save':
        by = ev.card === 'cavedelver-flamethrower' ? 'fire' : HERO;
        out.push({ kind: 'roll', who: ev.uid, test: TEST_OF[ev.attribute] ?? 'testOfCom', result: ev.result, card: ev.card });
        if (ev.result.success) out.push({ kind: 'note', who: ev.uid, text: pl ? 'Opiera się!' : 'Resists!' });
        break;
      case 'status': out.push({ kind: 'note', who: ev.uid, text: cap(statusWords(ev.what, ev.amount, locale)), ...(ev.uid === HERO ? { cast: true } : {}), ...(ev.what === 'healed' && ev.uid === HERO && ev.amount ? { heal: ev.amount } : {}) }); break;
      case 'decoy':
        by = ev.uid;
        on = HERO;
        out.push({ kind: 'roll', who: ev.uid, test: 'foeAttack', result: ev.result, vs: HERO });
        out.push({ kind: 'note', who: ev.uid, text: ev.gone ? (pl ? 'Trafia sobowtóra, który znika!' : 'It hits the double, which vanishes!') : (pl ? 'Pudłuje w sobowtóra' : 'It misses the double') });
        break;
    }
    for (let i = from; i < out.length; i++) {
      const owner = by ?? out[i]!.who;
      out[i] = { ...out[i]!, by: owner, ...(on ? { on } : {}), ...(owner !== HERO ? { auto: true } : {}) };
    }
  }
  // A step thrown inside the move that follows takes that move's owner.
  for (let i = out.length - 1; i >= 0; i--) {
    if (out[i]!.by !== 'next') continue;
    const next = out[i + 1];
    out[i] = { ...out[i]!, by: next?.by ?? 'foe', on: next?.on ?? HERO, auto: true };
  }
  // The hero fell: the fight stops at once and the hero wakes at the last safe place (Jacob, 2026-11-29).
  if (entries.some((e) => e.type === 'combatEnded' && e.result === 'lost')) {
    out.push({ kind: 'note', who: HERO, by: 'end', auto: true, text: pl ? 'Padasz! Walka się kończy. Budzisz się w ostatnim bezpiecznym miejscu.' : 'You fall! The fight ends. You wake at the last safe place.' });
  }
  if (lastTrap >= 0) out[lastTrap] = { ...out[lastTrap]!, fx: { ...out[lastTrap]!.fx, off: 'trap' } };
  return out;
}

export function Duel({ game, me, after, entries, act, onReplayDone, onClose }: {
  game: GameState;
  me: PlayerState;
  /** The game once the round is settled: the buffs of a card just played show from its step. */
  after?: GameState;
  /** The throws of the round just played; null while the player chooses a move. */
  entries: LogEntry[] | null;
  act: (a: Action) => void;
  onReplayDone: () => void;
  /** The X in the top-right corner: the only way to put the fight window away before it ends. */
  onClose: () => void;
}) {
  const T = useT();
  const { t, locale, g } = T;
  const combat = me.combat!;
  const c = me.character;
  const world = worldView(game);
  // A joint fight (Jacob, 2026-12-12): each hero moves in turn, on their own device.
  // A duel's heroes are registered as foes for the fight code (cheap; also after a reload).
  registerPvp(game);
  const joint = game.joint && game.joint.heroes.includes(me.id) ? game.joint : null;
  // A duel with another hero ("Zaatakuj gracza"): the foe is drawn as that hero.
  const rival = (enemy: string) => (isPvpEnemy(enemy) ? game.players.find((p) => pvpEnemyId(p.id) === enemy) ?? null : null);
  const myMove = !joint || currentPlayer(game).id === me.id;
  const alive = combat.foes.filter((f) => f.vitality > 0);
  const [target, setTarget] = useState<string | null>(null);
  /**
   * The hit location is chosen after the Combat test (Jacob, 2026-11-28). The engine settles the round at once and is
   * deterministic, so the move is first played here without an aim: when the hero's blow passed by 20 or more, that
   * preview plays up to the blow and waits for the player to tap a spot; only then is the move made, with that aim.
   */
  const [preview, setPreview] = useState<{ entries: LogEntry[]; move: CombatMove; pickAt: number; turnAt?: number } | null>(null);
  /** The step the real round picks up from after the player chose the spot. */
  const [resumeAt, setResumeAt] = useState<number | null>(null);
  // With several foes the player picks whom to strike; a lone foe is the target by itself.
  const chosen = alive.find((f) => f.uid === target) ?? (alive.length === 1 ? alive[0] : undefined);
  const [pace, setPace] = useState(readPace);
  const togglePace = () => {
    const next = pace === 'fast' ? 'normal' : 'fast';
    setPace(next);
    try { storage.setItem(PACE_KEY, next); } catch { /* ignore */ }
  };
  /** The throw waiting for the player's tap: an attack, a flight, or a card that tests (Heavy Swing, Barrier...). */
  /** The buff or debuff opened in words, as "owner:key". */
  const [openFx, setOpenFx] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<'attack' | 'flee' | { card: string } | { scroll: string } | null>(null);
  /** Taking Aim added to the throw waiting in the prompt. */
  const [boostOn, setBoostOn] = useState(false);

  // Playback of the round: which step is showing and whether its die has landed.
  const shown = entries ?? preview?.entries ?? null;
  const steps = useMemo(() => (shown ? stepsOf(shown, T) : []), [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  const [at, setAt] = useState(0);
  const [rolled, setRolled] = useState(false);
  useEffect(() => {
    if (entries && resumeAt !== null) {
      // The round the engine settled with the chosen spot: the throws before it were the preview's, already seen.
      setAt(resumeAt);
      setRolled(true);
      setResumeAt(null);
      return;
    }
    setAt(0);
    setRolled(false);
  }, [entries]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Foes faster than the hero have struck; the round waits here for the hero's own turn: now the foe is picked and the die thrown (Jacob, 2026-12-05). */
  const holding = !entries && !!preview && preview.turnAt !== undefined && at === preview.turnAt;
  const step = shown && !holding ? steps[at] : undefined;
  /**
   * Faster foes strike first, before the hero decides anything (Jacob, 2026-12-08): at the start of the round the
   * engine is asked what happens with a plain attack; if foes move before the hero, their moves play by themselves
   * and the round holds at the hero's turn, where the card, the target and the die are chosen.
   */
  useEffect(() => {
    if (entries || preview || prompt || !alive.length) return;
    try {
      const next = applyAction(game, me.id, { type: 'combat', move: { move: 'attack', target: alive[0]!.uid } } as Action);
      const seen = newEntries(game, next);
      const turnAt = stepsOf(seen, T).findIndex((s) => (s.by ?? s.who) === HERO);
      if (turnAt > 0) setPreview({ entries: seen, move: { move: 'attack', target: alive[0]!.uid }, pickAt: -1, turnAt });
    } catch { /* the engine refuses it: the round starts plainly */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combat.turn, !!entries]);
  /** The preview stands at the hero's aimed blow: the player picks where it lands. */
  const picking = !entries && !!preview && at === preview.pickAt;
  // A blow on the hero is felt too: a thump, a shudder and a red flash at the edges.
  const heroHurt = step?.kind === 'hit' && step.target === HERO && step.damage > 0;
  useEffect(() => {
    if (heroHurt && step?.kind === 'hit') hurtSound(step.damage >= 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, heroHurt]);
  // The tap that chose the move throws the first die; every later throw of the hero waits for its own tap,
  // the k6 for the hit location and the k6 for damage too.
  const throwsDie = step?.kind === 'roll' || step?.kind === 'dmg' || (step?.kind === 'spot' && step.roll !== undefined);
  // The foes' moves play by themselves, the hero's parry or dodge inside them too: only the hero's own move waits for taps.
  const waitingForTap = !picking && throwsDie && step!.who === HERO && !step!.auto && (at > 0 || step!.kind !== 'roll') && !rolled;

  useEffect(() => {
    if (!shown || picking || holding) return;
    if (at >= steps.length) {
      const done = setTimeout(onReplayDone, 500);
      return () => clearTimeout(done);
    }
    if (waitingForTap) return;
    if (throwsDie && !rolled) {
      setRolled(true);
      return;
    }
    // The foes' moves play slowly enough to follow; the player can speed them up.
    const foeStep = !!step && (step.by ?? step.who) !== HERO;
    const base = step?.kind === 'roll' ? ROLL_MS + (foeStep ? FOE_PAUSE_MS : PAUSE_MS) : step?.kind === 'hit' ? (foeStep ? 1500 : 1300) : step?.kind === 'spot' || step?.kind === 'dmg' ? (foeStep ? 1500 : 1300) : (foeStep ? 1300 : 900);
    const wait = pace === 'fast' ? Math.round(base * 0.45) : base;
    const next = setTimeout(() => { setAt((i) => i + 1); setRolled(false); }, wait);
    return () => clearTimeout(next);
  }, [shown, picking, holding, at, steps.length, step, rolled, waitingForTap, onReplayDone, pace]);

  // Vitality as it stands at this point of the playback.
  const lost = (who: string) => steps.slice(0, shown ? at + (step?.kind === 'hit' ? 1 : 0) : 0)
    .reduce((sum, s) => sum + (s.kind === 'hit' && s.target === who ? s.damage : 0), 0);
  const healed = steps.slice(0, shown ? at + 1 : 0).reduce((sum, s) => sum + (s.heal ?? 0), 0);
  const heroVit = Math.min(c.maxVitality, Math.max(0, c.vitality - lost(HERO) + healed));
  /** Hits on each spot as they stand at this point of the playback (the 2nd there deals +2, the 3rd on x2). */
  const scarsOf = (who: string): Scars => {
    const out = { ...(who === HERO ? combat.scars : combat.foes.find((f) => f.uid === who)?.scars) };
    for (const s of steps.slice(0, shown ? at + (step?.kind === 'hit' ? 1 : 0) : 0)) {
      if (s.kind === 'hit' && s.target === who && s.spot && s.repeat) out[s.spot] = s.repeat;
    }
    return out;
  };

  const odds = useMemo(() => fightOdds(world, me, combat), [combat.turn, c.vitality, alive.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const oddsPct = Math.round(odds.win * 100);
  const focus = combat.focus ? 10 : 0;
  /** Strategist: +10 Combat against every foe of the kind studied, from the very next blow. */
  const studied = (enemy: string) => (combat.studiedKind === enemy ? 10 : 0);
  const hitTarget = chosen ? Math.max(1, Math.min(99, c.attributes.com + testModifier(world, me, 'com', focus + studied(chosen.enemy) + (c.equipment.rune === 'precise' ? 5 : 0), ENEMIES[chosen.enemy]!.kind))) : 0;
  const fleeTarget = Math.round(successChance(c.attributes.dex, testModifier(world, me, 'dex', focus)) * 100);
  const barrierTarget = Math.round(successChance(c.attributes.int, testModifier(world, me, 'int', focus)) * 100);
  const moves = combatMoves(me, combat);
  const cardMoves = moves.flatMap((m) => (m.move === 'card' ? [m.card] : []));
  // The card just played lands on the hero (a heal, a ward, a boost) or on the foe (a poison, a trap), once the show is over.
  const [land, setLand] = useState<{ family: Family; at: number } | null>(null);
  useEffect(() => {
    const on = (e: Event) => setLand({ family: familyOf((e as CustomEvent<{ card: string }>).detail.card), at: Date.now() });
    window.addEventListener(LAND_EVENT, on);
    return () => window.removeEventListener(LAND_EVENT, on);
  }, []);
  useEffect(() => {
    if (!land) return;
    const timer = setTimeout(() => setLand(null), 1200);
    return () => clearTimeout(timer);
  }, [land]);
  const onFoe = land && ['poison', 'trap', 'flash', 'mind', 'fire', 'quake'].includes(land.family);
  const playCard = (card: string) => {
    if (INSTANT.includes(card)) makeMove({ move: 'card', card, ...(['warrior-strategist', 'gift-storm', 'gift-echo'].includes(card) ? { target: (chosen ?? alive[0])?.uid } : {}) });
    else openPrompt({ card });
  };
  const promptCard = typeof prompt === 'object' && prompt && 'card' in prompt ? prompt.card : undefined;
  const promptScroll = typeof prompt === 'object' && prompt && 'scroll' in prompt ? prompt.scroll : undefined;
  const scrollMoves = moves.flatMap((m) => (m.move === 'scroll' ? [m] : []));
  // Disarm and Companion work only on some foes: the chosen one if it fits, otherwise the first that does.
  const fits = (card: string, f: (typeof alive)[number]) => (card === 'explorer-disarm' ? canDisarm(f) : card === 'druid-companion' ? canTame(me, f)
    : card === 'elder-beast-master' ? canMaster(me, f) : card === 'mystic-vines' ? !f.vined : card === 'druid-forest-lord' ? canRule(me, f)
    : card === 'warrior-behead' ? f.vitality <= 20 : true);
  const cardFoe = promptCard && chosen && fits(promptCard, chosen) ? chosen
    : promptCard ? alive.find((f) => f.uid === (moves.find((m) => m.move === 'card' && m.card === promptCard) as { target?: string } | undefined)?.target) ?? chosen
    : chosen;
  const hitOn = (f: typeof chosen) => (f ? Math.max(1, Math.min(99, c.attributes.com + testModifier(world, me, 'com', focus + studied(f.enemy) + (c.equipment.rune === 'precise' ? 5 : 0), ENEMIES[f.enemy]!.kind))) : 0);
  const tameTarget = Math.round(successChance(c.attributes.cha, testModifier(world, me, 'cha', focus)) * 100);
  const chance = (attr: 'dex' | 'int' | 'cha' | 'wil' | 'str', extra = 0) => Math.round(successChance(c.attributes[attr], testModifier(world, me, attr, focus + extra)) * 100);
  const guardian = c.cards.includes('guardian-vigilance') ? 10 : 0;
  /** The throw and the number to beat for each card that tests something other than a plain blow. */
  const CARD_TEST: Record<string, [UiKey, number]> = {
    'mystic-barrier': ['testIntBarrier', barrierTarget],
    'druid-companion': ['testChaTame', tameTarget],
    'elder-beast-master': ['testChaMaster', chance('cha', MASTER_STEPS[cardFoe?.controlled ?? 0] ?? 0)],
    'diver-camouflage': ['testDexHide', chance('dex')],
    'explorer-smoke': ['testFlee', chance('dex', guardian)],
    'mystic-vines': ['testIntVines', chance('int')],
    'mystic-void-bolt': ['testOfInt', chance('int', magicBonus(world, me))],
    'mystic-illusion': ['testOfInt', chance('int', magicBonus(world, me))],
    'mystic-healing': ['testOfInt', chance('int', magicBonus(world, me))],
    'mystic-double': ['testOfInt', chance('int', magicBonus(world, me))],
    'mystic-chasm': ['testOfInt', chance('int', magicBonus(world, me))],
    'warrior-intimidate': ['testOfCha', chance('cha')],
    'druid-forest-lord': ['testOfWil', chance('wil')],
    'runemaster-rend': ['testOfStr', chance('str', -20)],
  };
  const cardTest = promptCard ? CARD_TEST[promptCard] : undefined;
  const promptTest: UiKey = prompt === 'flee' ? 'testFlee' : promptScroll ? 'testScroll' : cardTest ? cardTest[0] : 'testCombat';
  // Taking Aim: +20 on a Combat test of the hero's own, added to the move without spending it.
  const boostable = canBoost(me, combat) && !!prompt && prompt !== 'flee' && !cardTest && !INSTANT.includes(promptCard ?? '');
  const promptTarget = (boostable && boostOn ? 20 : 0) + (prompt === 'flee' ? fleeTarget
    : promptScroll ? Math.max(1, Math.min(99, c.attributes.com + testModifier(world, me, 'com', focus + magicBonus(world, me), ENEMIES[(chosen ?? alive[0])?.enemy ?? 'wolf']!.kind)))
    : cardTest ? cardTest[1]
    : promptCard ? Math.max(1, hitOn(cardFoe) + (CARD_HIT[promptCard] ?? 0))
    : hitTarget);
  // The hero's beasts, and the people of the event fighting beside the hero (Jacob, 2026-12-04): all under the hero.
  const pets = [...(me.companions ?? []), ...(combat.allies ?? [])];
  const weapon = heroWeapon(me);
  const potions = [...new Set(me.inventory.items.filter((i) => ITEMS[i]?.kind === 'potion'))];
  const busy = !!shown;
  /** Whose move is playing: the attacker, also while the hero parries their blow. */
  const active = step ? (step.by ?? step.who) : undefined;
  const activeOn = step?.on ?? (step && (step.kind === 'hit' || step.kind === 'spot' || step.kind === 'dmg') ? step.target : step?.kind === 'roll' ? step.vs : undefined);
  const strike = weaponStrike(weapon.id, locale);
  // The hero's own blow: a lunge with a blade or axe, an arrow or bolt flying across with a bow.
  const heroBlow = step?.kind === 'hit' && step.who === HERO && !step.card?.startsWith('trapper-trap') ? (weapon.ranged || step.card?.startsWith('scroll') ? 'ranged' : 'melee') : null;
  const hitFx = step?.kind === 'hit'
    ? hitKind(step.who, combat.foes.find((f) => f.uid === step.who)?.enemy, { weaponId: weapon.id, weaponName: weapon.name.en, ranged: !!weapon.ranged }, step.card)
    : null;
  const petFx = step?.kind === 'hit' && (step.who.startsWith('pet-') || step.who.startsWith('ally-'))
    ? hitKind('pet', pets.find((p) => p.uid === step.who)?.enemy, { weaponId: weapon.id, weaponName: weapon.name.en, ranged: !!weapon.ranged })
    : null;

  const boosted = boostable && boostOn ? { boost: 'wraith-aim' as const } : {};
  /** A move whose blow may land where the hero chooses. */
  const aimable = (m: CombatMove) => m.move === 'attack' || (m.move === 'scroll' && !!m.target) || (m.move === 'card' && AIMED_CARDS.includes(m.card));
  const makeMove = (move: CombatMove) => {
    const turnAt = preview?.turnAt;
    if (turnAt !== undefined) {
      // The hero's turn has come: the steps before it were seen already, the blow starts from here.
      setRolled(true);
      setResumeAt(turnAt);
    }
    if (aimable(move)) {
      try {
        const next = applyAction(game, me.id, { type: 'combat', move });
        const seen = newEntries(game, next);
        const pickAt = stepsOf(seen, T).findIndex((s) => s.kind === 'spot' && s.who === HERO && s.roll === undefined);
        if (pickAt >= 0) {
          setPreview({ entries: seen, move, pickAt });
          return;
        }
      } catch { /* the engine refuses the move: let act report it */ }
    }
    setPreview(null);
    act({ type: 'combat', move });
  };
  /**
   * Opens the throw for a move that needs the hero's own die. When faster foes strike before the hero in this round,
   * their moves play first and the round waits at the hero's turn: the foe is picked and the die thrown only then.
   */
  const openPrompt = (p: NonNullable<typeof prompt>) => {
    const foe = chosen ?? alive[0];
    const move: CombatMove | null = p === 'attack' ? (foe ? { move: 'attack', target: foe.uid } : null) : p === 'flee' ? { move: 'flee' }
      : 'card' in p ? { move: 'card', card: p.card, ...(foe ? { target: foe.uid } : {}) } : foe ? { move: 'scroll', item: p.scroll, target: foe.uid } : null;
    if (move) {
      try {
        const next = applyAction(game, me.id, { type: 'combat', move } as Action);
        const turnAt = stepsOf(newEntries(game, next), T).findIndex((s) => (s.by ?? s.who) === HERO);
        if (turnAt > 0) setPreview({ entries: newEntries(game, next), move, pickAt: -1, turnAt });
      } catch { /* the engine refuses it: the plain prompt reports */ }
    }
    setPrompt(p);
  };
  /** The spot tapped after a hit by 20 or more: now the round is played for real, with that aim. */
  const pickSpot = (slot: ArmourSlot, roll?: number) => {
    if (!preview) return;
    setResumeAt(preview.pickAt);
    // The arm or leg tapped: left and right are separate spots for repeated hits (Jacob, 2026-11-30).
    const side = slot === 'arms' || slot === 'legs' ? (roll === 3 || roll === 6 ? 'right' : roll === 2 || roll === 5 ? 'left' : undefined) : undefined;
    const move = { ...preview.move, aim: slot, ...(side ? { side } : {}) } as CombatMove;
    setPreview(null);
    act({ type: 'combat', move });
  };
  const throwDie = () => {
    if (prompt === 'attack' && !chosen) return;
    if (prompt === 'attack' && chosen) makeMove({ move: 'attack', target: chosen.uid, ...boosted });
    if (prompt === 'flee') makeMove({ move: 'flee' });
    if (promptCard) makeMove({ move: 'card', card: promptCard, ...(cardFoe ? { target: cardFoe.uid } : {}), ...boosted });
    if (promptScroll) makeMove({ move: 'scroll', item: promptScroll, target: (chosen ?? alive[0])!.uid, ...boosted });
    setPrompt(null);
    setBoostOn(false);
  };
  const pickFoe = picking && step?.kind === 'spot' ? combat.foes.find((f) => f.uid === step.target) : undefined;
  /** A four-legged target: its front legs take the arm results of the hit-location die. */
  const isBeast = (uid: string) => {
    const f = combat.foes.find((x) => x.uid === uid) ?? pets.find((x) => x.uid === uid);
    return !!f && !!ENEMIES[f.enemy] && fourLegged(f.enemy, ENEMIES[f.enemy]!.kind);
  };
  /** The spot hit at this point of the playback, for the body maps. */
  const spotHit = (who: string) => (step && (step.kind === 'spot' || step.kind === 'hit') && step.target === who && (step.kind === 'spot' ? step.slot : step.location)
    ? { slot: (step.kind === 'spot' ? step.slot : step.location)!, roll: step.kind === 'spot' ? step.roll ?? step.side : step.roll }
    : null);

  // Buffs and debuffs as they stand at this point of the playback: a barrier shows from the throw
  // that raised it until the blow that broke it, a trap from the round it was set until it springs.
  const fxAt = (key: string, final: boolean) => {
    if (!busy) return final;
    for (let i = Math.min(at, steps.length - 1); i >= 0; i--) {
      const fx = steps[i]!.fx;
      if (fx?.on === key) return true;
      if (fx?.off === key) return i === at;
    }
    for (let i = at + 1; i < steps.length; i++) {
      const fx = steps[i]!.fx;
      if (fx?.on === key) return false;
      if (fx?.off === key) return true;
    }
    return final;
  };
  const turnNow = busy ? combat.turn - 1 : combat.turn;
  const mistNow = combat.mist !== undefined && turnNow - combat.mist >= 0 && turnNow - combat.mist <= 1;
  const live: LiveFlags = {
    barrier: fxAt('barrier', !!combat.barrier),
    trap: fxAt('trap', !!combat.trap),
    focus: fxAt('focus', combat.focus),
    mist: fxAt('mist', mistNow),
    turn: turnNow,
    scars: scarsOf,
    // Poison, bleeding and fire show from the blow that gave them until the test that ended them (Jacob, 2026-12-04).
    ill: (uid, ill) => {
      const f = combat.foes.find((x) => x.uid === uid);
      return fxAt(`${ill}@${uid}`, !!f && hasIll(f, ill));
    },
    heroIll: (cond) => fxAt(`ail:${cond}@${HERO}`, me.conditions.some((x) => x.id === cond)),
  };
  // A card, potion or scroll the hero played gives its buffs the moment its step plays, not after the round.
  const castAt = steps.findIndex((s) => s.cast);
  const castNow = busy && castAt >= 0 && at >= castAt && !!after;
  const heroFx = heroStatuses(game, me, combat, live, locale, castNow ? { game: after!, me: after!.players.find((p) => p.id === me.id)! } : undefined);
  const foeFx = Object.fromEntries(combat.foes.map((f) => [f.uid, foeStatuses(combat, f, live, locale)]));
  const openOwner = openFx?.split(':')[0];
  const openStatus = openOwner ? (openOwner === HERO ? heroFx : foeFx[openOwner] ?? []).find((s) => `${openOwner}:${s.key}` === openFx) : undefined;

  return (
    <div className="overlay combat">
      {heroHurt && (
        <motion.div key={`hurt-${at}`} className="hurt-vignette duel-hurt" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0] }} transition={{ duration: 0.9 }} aria-hidden="true" />
      )}
      <motion.section className="arena duel" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
        <header className="card-head duel-head">
          <div>
            <small>{t('round')} {combat.turn}</small>
            <h2>{t('fight')}</h2>
          </div>
          <button className={`ghost small pace ${pace === 'fast' ? 'on' : ''}`} onClick={togglePace} aria-pressed={pace === 'fast'}>
            {pace === 'fast' ? '▶▶' : '▶'} {pace === 'fast' ? (locale === 'pl' ? 'Szybko' : 'Fast') : (locale === 'pl' ? 'Przyspiesz' : 'Speed up')}
          </button>
          <button className="ghost small duel-close" onClick={onClose} aria-label={locale === 'pl' ? 'Zamknij okno walki' : 'Close the fight window'} title={locale === 'pl' ? 'Zamknij okno walki' : 'Close the fight window'}>✕</button>
        </header>

        {joint && !myMove && !busy
          ? <p className="turn-banner theirs"><b>{locale === 'pl' ? 'Ruch' : 'Move'}: {currentPlayer(game).character.name}</b></p>
          : <TurnBanner active={busy && !holding ? active : HERO} on={busy && !holding ? activeOn : undefined} heroName={c.name} choosing={!busy || holding} />}
        {joint && <JointStrip game={game} meId={me.id} />}

        <div className="duel-field">
          <AnimatePresence>
            {heroBlow === 'ranged' && (
              <motion.span key={`shot-${at}`} className="projectile" initial={{ left: '18%', opacity: 1 }} animate={{ left: '74%', opacity: [1, 1, 0] }} transition={{ duration: 0.35, ease: 'easeIn' }}>
                <svg viewBox="0 0 60 12" width={60} height={12}><path d="M2 6 L48 6" stroke="#e8d0a0" strokeWidth={3} /><path d="M46 1 L58 6 L46 11 Z" fill="#dfe6f0" /><path d="M2 1 L8 6 L2 11" stroke="#ff8a7a" strokeWidth={2} fill="none" /></svg>
              </motion.span>
            )}
          </AnimatePresence>
          <div className={`side hero-side ${active === HERO && busy ? 'active attacking' : ''} ${busy && active !== HERO && activeOn === HERO ? 'defending' : ''}`}>
            {busy && active === HERO && <span className="foe-flag hero-attack">{locale === 'pl' ? 'Twój ruch' : 'Your move'}</span>}
            {busy && active !== HERO && activeOn === HERO && active !== 'end' && <span className="foe-flag attack">{locale === 'pl' ? 'Broń się!' : 'Defend!'}</span>}
            <motion.div
              className="avatar"
              animate={step?.kind === 'hit' && step.target === HERO ? { x: [0, -10, 8, -4, 0] }
                : heroBlow === 'melee' ? { x: [0, 70, 0], rotate: [0, 8, 0] }
                : heroBlow === 'ranged' ? { x: [0, -8, 0] }
                : { x: 0 }}
              transition={{ duration: heroBlow ? 0.45 : 0.4 }}
            >
              <StatusFigure list={heroFx}>
                <HeroFigure
                  race={c.race} profession={c.profession} look={c.look} size={combat.foes.length > 1 ? 84 : 96}
                  gear={heroGear(me, weapon.id)}
                  armour={heroArmour(me)} hit={spotHit(HERO)} scars={scarsOf(HERO)} title={locale === 'pl' ? 'Twój pancerz' : 'Your armour'}
                />
              </StatusFigure>
            </motion.div>
            <b>{c.name}</b>
            <span className="bar hero-bar"><motion.span animate={{ width: `${(heroVit / c.maxVitality) * 100}%` }} /></span>
            <small><Icon name="vitality" size={12} /> {heroVit}/{c.maxVitality}</small>
            <small><Icon name="sword" size={12} /> {itemName(weapon.id, locale)} · {locale === 'pl' ? 'siła' : 'strength'} {strengthStep(c.attributes.str) + weapon.power}</small>
            <StatusChips list={heroFx} owner={HERO} open={openFx} onOpen={setOpenFx} />
            {land && !onFoe && <span className="fx-land"><FxBurst key={land.at} family={land.family} size={150} /></span>}
            {hitFx && step?.kind === 'hit' && step.target === HERO && <HitFx key={`fx-${at}`} kind={hitFx} />}
            <AnimatePresence>{step?.kind === 'hit' && step.target === HERO && <DamagePop key={at} step={step} />}</AnimatePresence>
            {pets.length > 0 && (
              <div className="pets">
                {pets.map((pet) => {
                  const vit = Math.max(0, pet.vitality - lost(pet.uid));
                  return (
                    <motion.div
                      key={pet.uid}
                      className={`pet ${pet.uid.startsWith('ally-') ? 'ally' : ''} ${active === pet.uid ? 'active' : ''} ${vit <= 0 ? 'down' : ''}`}
                      animate={step?.kind === 'hit' && step.target === pet.uid ? { x: [0, -8, 6, 0] } : step?.kind === 'hit' && step.who === pet.uid ? { x: [0, 30, 0] } : { x: 0 }}
                      title={foeName(pet.uid, locale)}
                    >
                      <FoeArt enemy={pet.enemy} size={pet.uid.startsWith('ally-') ? 42 : 34} />
                      {pet.uid.startsWith('ally-') && <small className="ally-name">{ENEMIES[pet.enemy]?.name[locale] ?? pet.enemy}</small>}
                      <span className="bar hero-bar"><motion.span animate={{ width: `${(vit / pet.maxVitality) * 100}%` }} /></span>
                      <small>{vit}/{pet.maxVitality}{pet.uid.startsWith('ally-') ? ` · ${locale === 'pl' ? 'sojusznik' : 'ally'}` : pet.tame ? '' : ` · ${locale === 'pl' ? 'więź' : 'bond'} ${pet.bond}/3`}</small>
                      {hitFx && step?.kind === 'hit' && step.target === pet.uid && <HitFx key={`pfx-${at}`} kind={hitFx} />}
                      <AnimatePresence>{step?.kind === 'hit' && step.target === pet.uid && <DamagePop key={`p${at}`} step={step} />}</AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          <div className={`duel-centre ${busy || prompt ? '' : 'empty'}`}>
            <AnimatePresence mode="wait">
              {step?.kind === 'roll' && (
                <motion.div key={`roll-${at}`} className={`throw ${step.who === HERO ? 'mine' : 'theirs'}`} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <TestTitle test={step.test} target={step.result.target} who={`${step.who === HERO ? c.name : step.who === 'foe' ? t('foe') : foeName(step.who, locale)}${step.card ? ` · ${step.card.startsWith('scroll') ? itemName(step.card, locale) : cardName(step.card, locale)}` : ''}`} />
                  <BigDie dice={c.dice} result={step.result} rolling={rolled} onTap={waitingForTap ? () => setRolled(true) : undefined} />
                </motion.div>
              )}
              {step?.kind === 'spot' && pickFoe && (
                <motion.div key={`pick-${at}`} className="spot-step aim-pick" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <small>{c.name} · {locale === 'pl' ? 'bardzo celny cios!' : 'a very good hit!'}</small>
                  <b>{locale === 'pl' ? 'Wybierz miejsce trafienia' : 'Pick where the blow lands'}</b>
                  <FoeFigure enemy={pickFoe.enemy} kind={ENEMIES[pickFoe.enemy]!.kind} armour={ENEMIES[pickFoe.enemy]!.armour} size={120} onPick={pickSpot} scars={scarsOf(pickFoe.uid)} title={foeName(pickFoe.uid, locale)} />
                  <small>{locale === 'pl' ? 'Dotknij części ciała. Liczba przy niej to pancerz: im mniejsza, tym mocniej zrani cios.' : 'Tap a body part. The number by it is armour: the lower it is, the harder the blow lands.'}</small>
                </motion.div>
              )}
              {step?.kind === 'spot' && !pickFoe && (
                <motion.div key={`spot-${at}`} className="spot-step" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <small>{step.who === HERO ? c.name : foeName(step.who, locale)} · {locale === 'pl' ? 'gdzie trafi cios?' : 'where does the blow land?'}</small>
                  {step.roll !== undefined
                    ? <D6Throw value={step.roll} rolled={rolled} onTap={waitingForTap ? () => setRolled(true) : undefined} dice={c.dice} />
                    : <span className="big-aim" aria-hidden="true">◎</span>}
                  <span className="spot-line">{step.roll === undefined
                    ? cap(spotLabel(step.slot, step.side, isBeast(step.target), locale))
                    : rolled
                      ? (locale === 'pl' ? `Wypadło ${step.roll}: ${spotLabel(step.slot, step.roll, isBeast(step.target), locale)}` : `It shows ${step.roll}: ${spotLabel(step.slot, step.roll, isBeast(step.target), locale)}`)
                      : (locale === 'pl' ? 'Rzut kością na miejsce trafienia' : 'A die decides where the blow lands')}</span>
                  {step.roll !== undefined && <SpotKey beast={isBeast(step.target)} roll={rolled ? step.roll : undefined} />}
                  {(rolled || step.roll === undefined) && step.repeat !== undefined && step.repeat >= 2 && (
                    <small className="scar-note">{repeatWords(step.repeat, step.target === HERO, locale)}</small>
                  )}
                  {step.roll === undefined && (
                    <small>{locale === 'pl'
                      ? (step.who === HERO ? g('Bardzo celny cios: sam wybrałeś miejsce.') : 'Bardzo celny cios: wróg sam wybrał słabe miejsce.')
                      : (step.who === HERO ? 'A very good hit: you picked the spot.' : 'A very good hit: the foe picked a weak spot.')}</small>
                  )}
                </motion.div>
              )}
              {step?.kind === 'dmg' && (
                <motion.div key={`dmg-${at}`} className="spot-step" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <small>{step.who === HERO ? c.name : step.who.startsWith('ally-') ? (locale === 'pl' ? 'Sojusznik' : 'Ally') : step.who.startsWith('pet-') ? (locale === 'pl' ? 'Towarzysz' : 'Companion') : foeName(step.who, locale)} · {locale === 'pl' ? 'jak mocny jest cios?' : 'how hard is the blow?'}</small>
                  <D6Throw value={step.roll} rolled={rolled} onTap={waitingForTap ? () => setRolled(true) : undefined} dice={c.dice} />
                  <span className="spot-line">{rolled
                    ? (locale === 'pl' ? `${step.damage} ${step.damage === 1 ? 'punkt' : step.damage >= 2 && step.damage <= 4 ? 'punkty' : 'punktów'} obrażeń` : `${step.damage} damage`)
                    : (locale === 'pl' ? 'Rzut kością na siłę ciosu' : 'A die for the strength of the blow')}</span>
                  {rolled && step.repeat !== undefined && step.repeat >= 2 && <small className="scar-note">{repeatSum(step, locale)}</small>}
                  <small className="dmg-parts">{rolled
                    ? damageParts(step, locale)
                    : (locale === 'pl' ? 'Im wyższy wynik, tym mocniej zrani.' : 'The higher the result, the harder it hurts.')}</small>
                </motion.div>
              )}
              {step?.kind === 'note' && (
                <motion.p key={`note-${at}`} className="duel-note" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{step.text}</motion.p>
              )}
              {(!busy || holding) && prompt && (
                <motion.div key="prompt" className="throw mine" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <TestTitle test={promptTest} target={promptTarget} who={`${c.name} · ${promptCard ? cardName(promptCard, locale) : promptScroll ? itemName(promptScroll, locale) : prompt === 'attack' ? strike : t('flee')}`} />
                  <BigDie dice={c.dice} onTap={prompt === 'attack' && !chosen ? undefined : throwDie} />
                  {prompt === 'attack' && !chosen && <small className="aim-after">{locale === 'pl' ? 'Wybierz przeciwnika, którego chcesz zaatakować.' : 'Pick the foe you want to strike.'}</small>}
                  {boostable && (
                    <button className={`ghost small ${boostOn ? 'on' : ''}`} aria-pressed={boostOn} onClick={() => setBoostOn(!boostOn)}>
                      {boostOn ? '✓ ' : ''}{t('aimBoost')}
                    </button>
                  )}
                  {prompt !== 'flee' && !cardTest && (
                    <small className="aim-after">{locale === 'pl'
                      ? 'Jeśli trafisz, kość wskaże miejsce trafienia. Gdy wyrzucisz o 20 lub więcej mniej, niż trzeba, sam wybierzesz miejsce.'
                      : 'If you hit, a die shows where. Roll 20 or more under what you need and you pick the spot yourself.'}</small>
                  )}
                  {!holding && <button className="ghost small" onClick={() => setPrompt(null)}>{t('back')}</button>}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="side foe-side">
            {combat.foes.map((f) => {
              const enemy = ENEMIES[f.enemy]!;
              const vit = Math.max(0, f.vitality - lost(f.uid));
              const down = vit <= 0;
              return (
                <motion.button
                  key={f.uid}
                  className={`foe-card ${chosen?.uid === f.uid ? 'chosen' : ''} ${active === f.uid ? 'active attacking' : ''} ${down ? 'down' : ''} ${!busy && !chosen && !down ? 'pickable' : ''}`}
                  disabled={down || (busy && !holding)}
                  onClick={() => setTarget(f.uid)}
                  animate={down ? { opacity: 0.3, scale: 0.9 } : step?.kind === 'hit' && step.target === f.uid ? { x: [0, 10, -8, 4, 0] } : { opacity: 1, scale: 1, x: 0 }}
                >
                  {active === f.uid && !down && <span className="foe-flag attack">{locale === 'pl' ? 'Atakuje!' : 'Attacking!'}</span>}
                  {chosen?.uid === f.uid && !down && active !== f.uid && alive.length > 1 && <span className="foe-flag target">◎ {locale === 'pl' ? 'Twój cel' : 'Your target'}</span>}
                  <StatusFigure list={foeFx[f.uid] ?? []}>
                    {rival(f.enemy)
                      ? <HeroFigure race={rival(f.enemy)!.character.race} profession={rival(f.enemy)!.character.profession} look={rival(f.enemy)!.character.look} size={80}
                          gear={heroGear(rival(f.enemy)!, heroWeapon(rival(f.enemy)!).id)} armour={enemy.armour as ReturnType<typeof heroArmour>} hit={spotHit(f.uid)} scars={scarsOf(f.uid)} title={foeName(f.uid, locale)} />
                      : <FoeFigure enemy={f.enemy} kind={enemy.kind} armour={enemy.armour} size={combat.foes.length > 1 ? 64 : 96} hit={spotHit(f.uid)} scars={scarsOf(f.uid)} title={foeName(f.uid, locale)} />}
                  </StatusFigure>
                  <b>{foeName(f.uid, locale)}</b>
                  <span className="bar"><motion.span animate={{ width: `${(vit / f.maxVitality) * 100}%` }} /></span>
                  <small><Icon name="vitality" size={12} /> {vit}/{f.maxVitality} · {t('com')} {enemy.com} · {t('foeHits')} {foeDamage(f.enemy).join('–')}</small>
                  {(petFx ?? hitFx) && step?.kind === 'hit' && step.target === f.uid && <HitFx key={`fx-${at}`} kind={(petFx ?? hitFx)!} />}
                  {land && onFoe && chosen?.uid === f.uid && <span className="fx-land"><FxBurst key={land.at} family={land.family} size={150} /></span>}
                  {f.tamed && <span className="foe-flag tamed">{locale === 'pl' ? 'Oswojony' : 'Tamed'}</span>}
                  {!down && <StatusChips list={foeFx[f.uid] ?? []} owner={f.uid} open={openFx} onOpen={setOpenFx} />}
                  <AnimatePresence>{step?.kind === 'hit' && step.target === f.uid && <DamagePop key={at} step={step} />}</AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </div>

        {openStatus && openOwner && (
          <StatusDetail status={openStatus} who={openOwner === HERO ? c.name : foeName(openOwner, locale)} onClose={() => setOpenFx(null)} />
        )}

        {joint && !myMove && !busy && (
          <p className="duel-hint joint-wait">{locale === 'pl'
            ? `Czekasz na ruch: ${currentPlayer(game).character.name}. Gdy przyjdzie Twoja kolej, masz ${JOINT_MOVE_HOURS} h na ruch, potem bohater broni się sam.`
            : `Waiting for ${currentPlayer(game).character.name} to move. When your move comes you have ${JOINT_MOVE_HOURS} h, then your hero defends themselves.`}</p>
        )}
        {(!busy || holding) && !prompt && myMove && (
          <>
            {!chosen && alive.length > 1 && <p className="duel-hint pick-hint">{locale === 'pl' ? 'Wybierz przeciwnika, którego chcesz zaatakować.' : 'Pick the foe you want to strike.'}</p>}
            <p className={`odds ${oddsPct < 50 ? 'grim' : ''}`}>
              {t('winOdds')} ~{oddsPct}%{oddsPct < 50 ? ` · ${t('fleeHint')}` : ''} · {attacksPerTurn(me)} {t('attacksPerTurn')}
            </p>
            <div className="combat-moves">
              <button className="primary with-icon" onClick={() => openPrompt('attack')}><Icon name={weapon.ranged ? 'hunt' : 'sword'} />{strike}</button>
              <button className="ghost with-icon" onClick={() => makeMove({ move: 'parry' })}><Icon name="shield" />{t('parry')}</button>
              <button className="ghost" onClick={() => makeMove({ move: 'focus' })}>{t('focus')}</button>
              <button className="ghost" onClick={() => openPrompt('flee')}>{t('flee')}</button>
              {potions.map((p) => (
                <button key={p} className="ghost small" onClick={() => makeMove({ move: 'potion', item: p })}>{itemName(p, locale)}</button>
              ))}
              {scrollMoves.map((m) => (
                <button
                  key={m.item}
                  className="ghost small scroll-btn"
                  onClick={() => (m.target ? openPrompt({ scroll: m.item }) : makeMove({ move: 'scroll', item: m.item }))}
                >
                  📜 {itemName(m.item, locale)}
                </button>
              ))}
            </div>
            <SkillHand profession={c.profession} owned={c.cards} actor={me} playable={cardMoves} onPlay={playCard} inFight combat={combat} compact dock />
          </>
        )}
        {busy && !holding && <p className="duel-hint">{picking ? (locale === 'pl' ? 'Dotknij miejsca na sylwetce przeciwnika.' : 'Tap a spot on the foe.') : waitingForTap ? t('tapDie') : ' '}</p>}
      </motion.section>
    </div>
  );
}

/** The attack button named for the weapon in hand. */
function weaponStrike(id: string, locale: string): string {
  const pl = locale === 'pl';
  if (id === 'dagger') return pl ? 'Pchnięcie sztyletem' : 'Dagger thrust';
  if (id === 'twinDaggers') return pl ? 'Cięcie sztyletami' : 'Twin-dagger slash';
  if (id === 'shortSword') return pl ? 'Cięcie krótkim mieczem' : 'Short-sword cut';
  if (id === 'staff') return pl ? 'Cios kosturem' : 'Staff blow';
  if (id === 'trident') return pl ? 'Pchnięcie trójzębem' : 'Trident thrust';
  if (id === 'spear') return pl ? 'Pchnięcie włócznią' : 'Spear thrust';
  if (id === 'warHammer') return pl ? 'Uderzenie młotem' : 'Hammer blow';
  if (id === 'handAxe') return pl ? 'Cios toporem' : 'Axe blow';
  if (id === 'twoHanded' || id === 'minotaurAxe') return pl ? 'Cios toporem' : 'Axe blow';
  if (id === 'bow' || id === 'longBow' || id === 'trapperLongBow') return pl ? 'Strzał z łuku' : 'Bow shot';
  if (id === 'crossbow') return pl ? 'Strzał z kuszy' : 'Crossbow shot';
  return pl ? 'Atak mieczem' : 'Sword strike';
}

/** Cards whose blow can be aimed like a plain attack. */
const AIMED_CARDS = [
  'warrior-heavy-swing', 'diver-blowpipe', 'explorer-disarm', 'trapper-poison-arrow',
  'trapper-piercing-arrow', 'diver-sleep', 'diver-water-bolt', 'gourmet-venom-bone', 'mystic-void-bolt', 'guardian-claw', 'guardian-spear', 'wraith-pierce', 'runemaster-hammer',
];

/**
 * Who moves now, in a line above the field: "Your move → Wolf" or "Wolf attacks you". Colour tells the side at a
 * glance (gold for the hero, red for the foes); no animation, so it stays light on a phone.
 */
function TurnBanner({ active, on, heroName, choosing }: { active?: string; on?: string; heroName: string; choosing: boolean }) {
  const { locale } = useT();
  const pl = locale === 'pl';
  if (!active) return <p className="turn-banner idle">{'\u00a0'}</p>;
  if (active === 'end') return <p className="turn-banner theirs">{pl ? 'Koniec walki' : 'The fight is over'}</p>;
  const name = (uid: string) => (uid === HERO ? heroName : foeName(uid, locale));
  if (active === HERO) {
    return (
      <p className="turn-banner mine">
        <b>{pl ? 'Twój ruch' : 'Your move'}</b>
        {choosing ? <span>{pl ? 'wybierz akcję' : 'pick an action'}</span> : on && on !== HERO ? <span>⚔ {name(on)}</span> : null}
      </p>
    );
  }
  if (active.startsWith('pet-') || active.startsWith('ally-')) {
    return <p className="turn-banner mine"><b>{name(active)}</b>{on && <span>⚔ {name(on)}</span>}</p>;
  }
  if (active === 'trap') return <p className="turn-banner theirs"><b>{pl ? 'Pułapka' : 'The trap'}</b></p>;
  if (active === 'venom' || active === 'fire') return <p className="turn-banner theirs"><b>{pl ? 'Skutki rundy' : 'End of the round'}</b></p>;
  return (
    <p className="turn-banner theirs">
      <b>{active === 'foe' ? (pl ? 'Przeciwnik' : 'The foe') : name(active)}</b>
      <span>{!on ? (pl ? 'ruch przeciwnika' : "the foe's move") : on === HERO ? (pl ? 'atakuje Ciebie' : 'attacks you') : `${pl ? 'atakuje' : 'attacks'} ${name(on)}`}</span>
      <small>{pl ? 'rzuca gra' : 'the game throws'}</small>
    </p>
  );
}

const signed = (n: number) => (n >= 0 ? `+${n}` : String(n));

/** "Combat test" with the number to roll at or under on a shield. */
function TestTitle({ test, target, who }: { test: UiKey; target: number; who: string }) {
  const { t } = useT();
  return (
    <div className="test-title">
      <small>{who}</small>
      <b>{t(test)}</b>
      <span className="target-shield" title={t('rollUnder')}>
        <svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 L37 8 V22 C37 34 29 41 20 44 C11 41 3 34 3 22 V8 Z" /></svg>
        <span>{target}</span>
      </span>
    </div>
  );
}

/** The k100 throw: a k100 die for the tens and a k10 for the units, in the hero's own dice colours.
 *  Before the throw the player can hold and shake them; then they tumble and land on the result. */
function BigDie({ result, rolling = false, onTap, dice }: { result?: TestResult; rolling?: boolean; onTap?: () => void; dice?: DiceLook }) {
  const { tx } = useT();
  const [face, setFace] = useState<number | null>(null);
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (!rolling || !result) {
      setFace(null);
      setLanded(false);
      return;
    }
    let alive = true;
    let wait = 35;
    let timer: ReturnType<typeof setTimeout>;
    const start = performance.now();
    const tick = () => {
      if (!alive) return;
      if (performance.now() - start > ROLL_MS - 100) {
        setFace(result.roll);
        setLanded(true);
        clack(0.35, 60);
        buzz(result.success ? [30, 40, 30] : 60);
        return;
      }
      setFace(1 + Math.floor(Math.random() * 100));
      if (wait > 60) clack(0.15, 25);
      wait *= 1.17;
      timer = setTimeout(tick, wait);
    };
    tick();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [rolling, result]);

  const spin = rolling && !landed;
  const pair = (shaking: boolean) => <DicePair face={face} spin={spin} shaking={shaking} dice={dice} />;
  return (
    <div className="big-die-wrap">
      {onTap ? (
        <ShakeToThrow onThrow={onTap} hint={tx({ pl: 'Przytrzymaj, potrząśnij i puść', en: 'Hold, shake and let go' })} className="big-die ready">
          {pair}
        </ShakeToThrow>
      ) : (
        <div className={`big-die ${landed ? (result!.success ? 'ok' : 'bad') : ''}`} aria-label={face === null ? 'k100' : String(face)}>
          {pair(false)}
        </div>
      )}
      <AnimatePresence>
        {landed && result && <Verdict success={result.success} />}
      </AnimatePresence>
    </div>
  );
}

/** The two dice of a k100 throw. Shaken, they spin and flicker; thrown, they tumble and settle. */
function DicePair({ face, spin, shaking, dice }: { face: number | null; spin: boolean; shaking: boolean; dice?: DiceLook }) {
  const [wobble, setWobble] = useState<number | null>(null);
  useEffect(() => {
    if (!shaking) return setWobble(null);
    const timer = setInterval(() => setWobble(1 + Math.floor(Math.random() * 100)), 90);
    return () => clearInterval(timer);
  }, [shaking]);
  const shown = shaking ? wobble : face;
  // 100 shows as "00" on the tens die and "0" on the units die.
  const tens = shown === null ? '?' : shown === 100 ? '00' : String(Math.floor(shown / 10) * 10).padStart(2, '0');
  const units = shown === null ? '?' : String(shown % 10);
  return (
    <span className="big-die-pair">
      {[{ text: tens, die: 'd100' as const, d: 0 }, { text: units, die: 'd10' as const, d: 0.08 }].map((x, i) => (
        <motion.span
          key={x.die}
          className={`die big ${x.die === 'd100' ? 'tens' : ''} ${shaking ? 'shaking' : ''}`}
          style={{ ...diceVars(dice, x.die), animationDelay: `${i * -0.11}s` }}
          animate={spin ? { rotate: [0, 260, 420, 380, 360], y: [0, -46, 0, -16, 0], x: [0, i ? 14 : -14, 0] } : { rotate: 0, y: 0, x: 0 }}
          transition={spin ? { duration: ROLL_MS / 1000, ease: 'easeOut', delay: x.d } : { duration: 0.2 }}
        >
          {x.text}
        </motion.span>
      ))}
    </span>
  );
}

/** A single k6 (hit location or extra damage). The hero holds and throws it; a foe's lands by itself. */
function D6Throw({ value, rolled, onTap, dice }: { value: number; rolled: boolean; onTap?: () => void; dice?: DiceLook }) {
  const { tx } = useT();
  const style = diceStyle(dice?.d6);
  const [face, setFace] = useState<number | null>(null);
  useEffect(() => {
    if (!rolled) return setFace(null);
    let n = 0;
    const timer = setInterval(() => {
      n++;
      if (n >= 6) {
        clearInterval(timer);
        setFace(value);
        clack(0.3, 50);
        return;
      }
      setFace(1 + Math.floor(Math.random() * 6));
    }, 70);
    return () => clearInterval(timer);
  }, [rolled, value]);
  if (onTap) {
    return (
      <ShakeToThrow onThrow={onTap} hint={tx({ pl: 'Rzuć kością', en: 'Throw the die' })} className="d6-throw">
        {(shaking) => <span className={`d6-wait ${shaking ? 'shaking' : ''}`}><DieFace kind="d6" value={6} style={style} size={46} /></span>}
      </ShakeToThrow>
    );
  }
  return (
    <motion.span initial={{ rotate: -200, y: -20 }} animate={{ rotate: 0, y: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }}>
      <DieFace kind="d6" value={face ?? 1} style={style} size={46} />
    </motion.span>
  );
}

function DamagePop({ step }: { step: Extract<Step, { kind: 'hit' }> }) {
  const { locale } = useT();
  const pl = locale === 'pl';
  return (
    <motion.span className="damage-pop" initial={{ y: 0, opacity: 0, scale: 0.6 }} animate={{ y: -34, opacity: 1, scale: 1.2 }} exit={{ opacity: 0, y: -50 }} transition={{ duration: 0.45 }}>
      <span>−{step.damage}{step.location ? <small> {spotName(step.location, step.roll, locale)}</small> : null}</span>
      {step.damageRoll !== undefined && (
        <small className="damage-sum">{pl ? 'kość' : 'die'} {step.damageRoll}{step.armour ? ` · ${pl ? 'pancerz' : 'armour'} −${step.armour}` : ''}</small>
      )}
      {step.repeat !== undefined && step.repeat >= 2 && (
        <small className="damage-sum scar-note">{step.repeat === 2 ? (pl ? `${step.repeat}. trafienie tu: +${SCAR_BONUS}` : `2nd hit here: +${SCAR_BONUS}`) : (pl ? `${step.repeat}. trafienie tu: x2` : `hit no. ${step.repeat} here: x2`)}</small>
      )}
    </motion.span>
  );
}

/** What each result of the hit-location die means, the rolled one lit up (Jacob, 2026-11-30: no "k6" talk). */
function SpotKey({ beast, roll }: { beast: boolean; roll?: number }) {
  const { locale } = useT();
  const pl = locale === 'pl';
  const rows: [number[], string][] = beast
    ? [[[1], spotName('head', 1, locale)], [[2, 3], pl ? 'przednie łapy' : 'front legs'], [[4], spotName('torso', 4, locale)], [[5, 6], pl ? 'tylne łapy' : 'hind legs']]
    : [[[1], spotName('head', 1, locale)], [[2], spotName('arms', 2, locale)], [[3], spotName('arms', 3, locale)], [[4], spotName('torso', 4, locale)], [[5], spotName('legs', 5, locale)], [[6], spotName('legs', 6, locale)]];
  return (
    <span className="spot-key" aria-label={pl ? 'Co oznacza wynik' : 'What the result means'}>
      {rows.map(([rolls, name]) => (
        <span key={rolls.join()} className={roll !== undefined && rolls.includes(roll) ? 'on' : roll !== undefined ? 'off' : ''}>
          <b>{rolls.join('–')}</b> {name}
        </span>
      ))}
    </span>
  );
}

/** A spot's name; on a four-legged foe the arm results are its front legs, the leg results its hind legs. */
function spotLabel(slot: ArmourSlot, roll: number | undefined, beast: boolean, locale: string): string {
  if (!beast || (slot !== 'arms' && slot !== 'legs')) return spotName(slot, roll, locale);
  const pl = locale === 'pl';
  const front = slot === 'arms';
  const side = roll === 2 || roll === 5 ? (pl ? 'lewa ' : 'left ') : roll === 3 || roll === 6 ? (pl ? 'prawa ' : 'right ') : '';
  return pl ? `${side}${front ? 'przednia' : 'tylna'} łapa` : `${side}${front ? 'front' : 'hind'} leg`;
}

/** Before the damage die: the spot was hit already this fight, so this blow hurts more (Jacob, 2026-11-30). */
function repeatWords(n: number, onHero: boolean, locale: string): string {
  if (locale !== 'pl') {
    const where = onHero ? 'You were already hit here' : 'This spot was already hit';
    return n === 2 ? `${where} once in this fight: this blow deals ${SCAR_BONUS} more damage.` : `${where} ${n - 1} times in this fight: this blow deals double damage.`;
  }
  if (n === 2) return `${onHero ? 'W to miejsce już raz cię trafiono' : 'To miejsce zostało już raz trafione'} w tej walce. Ten cios zada o ${SCAR_BONUS} obrażenia więcej.`;
  return `${onHero ? 'W to miejsce trafiono cię już' : 'To miejsce trafiono już'} ${n - 1} razy w tej walce. Ten cios zada podwójne obrażenia.`;
}

/** After the damage die: how the repeated hit changed the sum, in words. */
function repeatSum(step: Extract<Step, { kind: 'dmg' }>, locale: string): string {
  const pl = locale === 'pl';
  const n = step.repeat!;
  const plain = step.plain ?? step.damage;
  if (n === 2) return pl ? `${n}. trafienie w to samo miejsce: ${plain} + ${SCAR_BONUS} = ${step.damage}` : `2nd hit on the same spot: ${plain} + ${SCAR_BONUS} = ${step.damage}`;
  return pl ? `${n}. trafienie w to samo miejsce: ${plain} x 2 = ${step.damage}` : `hit no. ${n} on the same spot: ${plain} x 2 = ${step.damage}`;
}

/** The blow's damage in words: the die, the weapon, the armour. */
function damageParts(step: Extract<Step, { kind: 'dmg' }>, locale: string): string {
  const pl = locale === 'pl';
  const parts = [pl ? `kość ${step.roll}` : `die ${step.roll}`, pl ? `siła broni ${signed(step.strength)}` : `weapon strength ${signed(step.strength)}`];
  if (step.armour) parts.push(pl ? `pancerz −${step.armour}` : `armour −${step.armour}`);
  if (step.halved) parts.push(pl ? 'tylko połowa' : 'halved');
  return parts.join(' · ');
}

/** The heroes of a joint fight, in the order they move, with their Vitality and whose move it is now. */
function JointStrip({ game, meId }: { game: GameState; meId: string }) {
  const { locale } = useT();
  const j = game.joint!;
  return (
    <div className="joint-strip" aria-label={j.pvp ? (locale === 'pl' ? 'Pojedynek' : 'Duel') : locale === 'pl' ? 'Wspólna walka' : 'Joint fight'}>
      <small>{j.pvp ? (locale === 'pl' ? 'Pojedynek: zwycięzca bierze całe złoto, jedną rzecz i Klucz lub Kamień' : 'Duel: the winner takes all gold, one thing and a Key or the Stone') : locale === 'pl' ? 'Wspólna walka' : 'Joint fight'}</small>
      <ol>{j.heroes.map((id, i) => {
        const p = game.players.find((x) => x.id === id)!;
        return (
          <li key={id} className={`${i === j.next ? 'moving' : ''} ${id === meId ? 'me' : ''}`}>
            {i === j.next && <span aria-hidden="true">▶ </span>}<b>{p.character.name}</b> <small><Icon name="vitality" size={11} /> {p.character.vitality}/{p.character.maxVitality}</small>
          </li>
        );
      })}</ol>
    </div>
  );
}
