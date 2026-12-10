import { CardArt, castCard } from './CardArt';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { cardInfo, GIFT_CARDS, PROFESSIONS, type ActionCard, type ProfessionId } from '@hp/content';
import { CARDS_PER_GAME, isSpent, MAX_CARDS, onCooldown, spentInFight, usesLeft, type ActorState, type CombatState } from '@hp/engine';
import { useT, type UiKey } from './i18n';
import { Icon } from './Icons';

/** Cards the player plays on the map and in a fight. Every other card works on its own. */
const MAP_PLAY = [
  'wraith-haste', 'warrior-rations', 'wraith-leaves', 'trapper-trap', 'elder-nature', 'elder-herb', 'explorer-bandages', 'runemaster-empower', 'gourmet-stew',
  'trapper-tannery', 'elder-power-potion', 'mystic-levitate', 'wraith-lookout', 'runemaster-safety-rune',
  // Levels 5 to 9.
  'trapper-dog', 'trapper-leatherwork', 'elder-vision', 'elder-beast-form', 'elder-fill', 'elder-spirit', 'elder-life-potion',
  'gourmet-groundwater', 'gourmet-recipe', 'gourmet-healthy', 'explorer-spyglass', 'explorer-bait', 'explorer-teleport', 'warrior-whetstone',
  'mystic-illusion', 'mystic-healing', 'mystic-voidling', 'guardian-sign', 'guardian-field', 'wraith-untouchable', 'druid-totem', 'druid-raven',
  'druid-nature-force', 'druid-shapeshift', 'druid-pack', 'runemaster-honour', 'runemaster-reflex', 'cavedelver-helping-hand', 'cavedelver-shadow', 'cavedelver-stone-skin',
  // Gifts (Jacob, 2026-12-10).
  'gift-breath', 'gift-path', 'gift-plenty', 'gift-stone-eye', 'gift-blessing',
];
const FIGHT_PLAY = [
  'trapper-trap', 'warrior-heavy-swing', 'diver-blowpipe', 'cavedelver-whirling-axe', 'mystic-barrier', 'warrior-rations', 'wraith-leaves',
  'explorer-disarm', 'guardian-stance', 'druid-companion', 'elder-herb', 'explorer-bandages', 'runemaster-empower',
  'trapper-poison-arrow', 'elder-beast-master', 'diver-camouflage', 'diver-fillet', 'explorer-smoke', 'warrior-strategist', 'mystic-vines', 'wraith-mist', 'druid-fangs', 'cavedelver-blind',
  // Levels 5 to 9.
  'trapper-dog', 'trapper-piercing-arrow', 'trapper-volley', 'elder-mistral', 'elder-beast-form', 'diver-toxin', 'diver-sleep', 'diver-water-bolt',
  'gourmet-spice', 'gourmet-venom-bone', 'explorer-flashbang', 'explorer-shrapnel', 'warrior-wide-swing', 'warrior-intimidate', 'warrior-banner', 'warrior-behead',
  'mystic-void-bolt', 'mystic-illusion', 'mystic-healing', 'mystic-double', 'mystic-chasm', 'guardian-sign', 'guardian-field', 'guardian-claw', 'guardian-shield-wall', 'guardian-spear',
  'wraith-pierce', 'wraith-aim', 'wraith-untouchable', 'wraith-triple-shot', 'wraith-headshot', 'druid-totem', 'druid-raven', 'druid-nature-force', 'druid-forest-lord', 'druid-shapeshift',
  'runemaster-honour', 'runemaster-hammer', 'runemaster-rend', 'cavedelver-dynamite', 'cavedelver-flamethrower', 'cavedelver-stone-skin',
  // Gifts (Jacob, 2026-12-10).
  'gift-storm', 'gift-shield', 'gift-echo', 'gift-star',
];
/** Cards used through another button: at camp, when preparing food, in a city, or not yet in the game. */
const ELSEWHERE: Record<string, 'later' | 'camp' | 'cook' | 'city' | 'town'> = {
  'cavedelver-craftsman': 'later', 'mystic-researcher': 'camp', 'warrior-way': 'camp', 'druid-teacher': 'camp', 'gourmet-seasoning': 'cook', 'runemaster-smelt': 'city', 'runemaster-reinforce': 'town',
  'cavedelver-stew': 'camp', 'gourmet-better-food': 'cook',
};

/** A card that is never played: it works by itself whenever its moment comes. */
export const isPassive = (card: string) => !MAP_PLAY.includes(card) && !FIGHT_PLAY.includes(card) && !ELSEWHERE[card];

/**
 * How a card looks in the hand (Jacob, 2026-11-28): a passive card has a plain grey frame and stands
 * upright on the left of the fan, a card played only in a fight has a red frame, every other card keeps the
 * profession's colour (a card for both the map and a fight keeps its amber frame).
 */
type Kind = 'passive' | 'fight' | 'both' | 'map';
const kindOf = (card: ActionCard): Kind =>
  isPassive(card.id) ? 'passive'
    : FIGHT_PLAY.includes(card.id) && !MAP_PLAY.includes(card.id) && !ELSEWHERE[card.id] ? 'fight'
      : card.combat ? 'both' : 'map';

/** Left to right in the hand. */
const ORDER: Record<Kind, number> = { passive: 0, fight: 1, both: 2, map: 3 };

type Status = 'play' | 'usedUp' | 'spent' | 'fightSpent' | 'resting' | 'later' | 'camp' | 'cook' | 'city' | 'town' | 'map' | 'fight' | 'notNow' | 'passive';
const NOTE: Record<Exclude<Status, 'play'>, UiKey> = {
  usedUp: 'cardUsedUp', spent: 'cardSpent', fightSpent: 'cardFightSpent', resting: 'cardResting', later: 'cardLater', camp: 'cardAtCamp', cook: 'cardAtCook', city: 'cardInCity', town: 'cardInTown',
  map: 'cardOnMap', fight: 'cardInFight', notNow: 'cardNotNow', passive: 'cardPassive',
};

function statusOf(card: string, actor: Pick<ActorState, 'counters'>, playable: string[], inFight: boolean, combat?: CombatState, round?: number): Status {
  if (playable.includes(card)) return 'play';
  if (usesLeft(actor, card) === 0) return 'usedUp';
  if (isSpent(actor, card)) return 'spent';
  if (combat && spentInFight(combat, card)) return 'fightSpent';
  if (round !== undefined && onCooldown(round, actor, card)) return 'resting';
  if (ELSEWHERE[card]) return ELSEWHERE[card];
  if (inFight && MAP_PLAY.includes(card) && !FIGHT_PLAY.includes(card)) return 'map';
  if (!inFight && FIGHT_PLAY.includes(card) && !MAP_PLAY.includes(card)) return 'fight';
  if (MAP_PLAY.includes(card) || FIGHT_PLAY.includes(card)) return 'notNow';
  return 'passive';
}

/**
 * The hero's skill cards, held like a hand of real cards. Tap one to look at it closely; a card
 * that can be played right now glows and its close-up has a button to play it.
 *
 * Docked, the hand is pinned to the bottom of the screen with the cards peeking up from below
 * (Jacob, 2026-11-27, like a hand in a card game on a phone). With a mouse the hand rises while the
 * pointer is over it; on a touch screen the first tap raises it and the next tap on a card opens it.
 * Only a CSS transform moves, and nothing animates while the hand is still.
 */
export function SkillHand({ profession, owned, actor, playable = [], onPlay, inFight = false, combat, round, compact = false, dock = false }: {
  profession: ProfessionId;
  owned: string[];
  actor: Pick<ActorState, 'counters'>;
  playable?: string[];
  onPlay?: (card: string) => void;
  inFight?: boolean;
  /** The fight under way: a card played once a fight lies sideways until it ends. */
  combat?: CombatState;
  /** The game round, for cards that come back after a few rounds. */
  round?: number;
  compact?: boolean;
  /** Pinned to the bottom of the screen, peeking up. */
  dock?: boolean;
}) {
  const { t, tx } = useT();
  // The hand in order (Jacob, 2026-11-29): passive cards upright on the left, then the fight cards,
  // then the cards for both, and the cards for the map on the far right. In a fight the hand holds
  // only what matters there: the cards played in a fight and the passive ones that work in it.
  // The profession's cards and any Gift earned (a Gift is just one more card in the hand).
  const all = [...PROFESSIONS[profession].cards.filter((card) => owned.includes(card.id)), ...GIFT_CARDS.filter((card) => owned.includes(card.id))];
  const cards = all
    .filter((c) => !inFight || FIGHT_PLAY.includes(c.id) || (isPassive(c.id) && !!c.combat))
    .sort((a, b) => ORDER[kindOf(a)] - ORDER[kindOf(b)]);
  const upright = cards.filter((c) => isPassive(c.id)).length;
  const fanned = cards.length - upright;
  const [open, setOpen] = useState<ActionCard | null>(null);
  // Raised by a tap on a touch screen; a mouse raises it by hovering, with no state at all.
  const [up, setUp] = useState(false);
  const pointer = useRef('mouse');

  if (!cards.length) return null;
  const mid = (fanned - 1) / 2;
  const status = (card: string) => statusOf(card, actor, onPlay ? playable : [], inFight, combat, round);
  const uses = (card: string) => (CARDS_PER_GAME[card] ? `${usesLeft(actor, card)}/${CARDS_PER_GAME[card]}` : null);
  const openStatus = open ? status(open.id) : null;
  const playableNow = cards.filter((card) => status(card.id) === 'play').length;
  const hand = (
    <div
      className={`hand ${compact ? 'compact' : ''}`}
      aria-label={t('skillCards')}
      onPointerDownCapture={(e) => { pointer.current = e.pointerType; }}
      onClickCapture={(e) => {
        // On a touch screen the first tap only draws the hand up from the bottom of the screen.
        if (dock && !up && pointer.current !== 'mouse') { e.stopPropagation(); e.preventDefault(); setUp(true); }
      }}
    >
      {cards.map((card, i) => (
        <HandCard
          key={card.id} card={card} status={status(card.id)} uses={uses(card.id)}
          tilt={i >= upright ? (i - upright - mid) * (dock ? 6 : 7) : 0} lift={i >= upright ? Math.abs(i - upright - mid) * (dock ? 5 : 6) : 0}
          idle={kindOf(card) === 'fight' && !inFight && status(card.id) !== 'play'} onOpen={() => setOpen(card)}
        />
      ))}
    </div>
  );
  return (
    <>
      {dock
        ? createPortal(
          <div className={`hand-dock ${up && !open ? 'up' : ''} ${open ? 'zooming' : ''} ${inFight ? 'fight' : ''}`}>
            {up && <div className="hand-dock-shade" onClick={() => setUp(false)} />}
            {!up && playableNow > 0 && <span className="hand-dock-badge" aria-hidden="true">{playableNow}</span>}
            {hand}
          </div>,
          document.body,
        )
        : hand}
      {dock && inFight && <div className="hand-dock-spacer" />}
      <AnimatePresence>
        {open && (
          <motion.div className="overlay card-zoom" key="zoom" onClick={() => setOpen(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              initial={{ rotateY: 180, scale: 0.4, y: 120 }}
              animate={{ rotateY: 0, scale: 1, y: 0 }}
              exit={{ rotateY: -90, scale: 0.6, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              style={{ transformPerspective: 900 }}
              onClick={(e) => e.stopPropagation()}
            >
              <CardFace card={open} profession={profession} uses={uses(open.id)} large />
              {openStatus === 'play' ? (
                <div className="card-zoom-actions">
                  <button className="primary with-icon" onClick={() => { const id = open.id; castCard(id, tx(open.name)); setOpen(null); setUp(false); onPlay!(id); }}>
                    <Icon name={open.combat ? 'sword' : 'cards'} />{t('playCard')}
                  </button>
                  <button className="ghost" onClick={() => setOpen(null)}>{t('close')}</button>
                </div>
              ) : (
                <>
                  <p className="card-zoom-note">{t(NOTE[openStatus!])}</p>
                  <button className="primary" onClick={() => setOpen(null)}>{t('close')}</button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function HandCard({ card, status, uses, tilt, lift, idle, onOpen }: { card: ActionCard; status: Status; uses: string | null; tilt: number; lift: number; idle: boolean; onOpen: () => void }) {
  const { tx } = useT();
  // The card leans toward the pointer while it hovers, like one picked up from the table.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-16, 16]), { stiffness: 300, damping: 20 });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [14, -14]), { stiffness: 300, damping: 20 });
  // A card used until the next camp, or until the fight ends, lies turned sideways, as on the table; a used-up one is greyed.
  const sideways = status === 'spent' || status === 'fightSpent' || status === 'resting';
  const rest = tilt + (sideways ? 90 : 0);
  return (
    <motion.button
      className={`hand-card ${kindOf(card)} ${status === 'play' ? 'playable' : ''} ${status === 'usedUp' || sideways ? 'spent' : ''} ${idle ? 'idle' : ''}`}
      style={{ rotateX, rotateY, transformPerspective: 600 }}
      initial={{ y: 80, opacity: 0, rotate: rest }}
      animate={{ y: lift + (status === 'play' ? -8 : 0), opacity: 1, rotate: rest }}
      whileHover={{ y: -18, rotate: 0, scale: 1.12, zIndex: 3 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => { px.set(0); py.set(0); }}
      onClick={onOpen}
      aria-label={tx(card.name)}
    >
      <CardFace card={card} uses={uses} />
    </motion.button>
  );
}

/** The length of the longest word in a card's name. */
const longWord = (name: string) => Math.max(...name.split(/\s+/).map((w) => w.length));

function CardFace({ card, profession, uses, large = false }: { card: ActionCard; profession?: ProfessionId; uses?: string | null; large?: boolean }) {
  const { t, tx } = useT();
  return (
    <div className={`card-face ${kindOf(card)} ${card.gift ? 'gift' : ''} ${large ? 'large' : ''}`}>
      {!card.gift && <span className="card-level" title={`${t('level')} ${card.level}`}>{card.level}</span>}
      {/* In the hand the frame's colour tells the kind; the words are on the close-up only. */}
      {large && <span className="card-tags">
        {card.combat && <span className="card-tag">{t(MAP_PLAY.includes(card.id) ? 'combatAndMapCard' : 'combatCard')}</span>}
        {isPassive(card.id) && <span className="card-tag passive">{t('passiveCard')}</span>}
      </span>}
      <span className="card-art"><CardArt card={card.id} size={large ? 96 : 34} /></span>
      {/* A long word gets a smaller font (--len), so the name fits the card and is never cut. */}
      <b className="card-name" style={{ '--len': longWord(tx(card.name)) } as React.CSSProperties}>{tx(card.name)}</b>
      {uses && <span className="card-uses">{uses}</span>}
      {large && profession && !card.gift && <small className="card-prof">{tx(PROFESSIONS[profession].name)} · {t('level')} {card.level}</small>}
      {large && card.gift && <small className="card-prof">{tx({ pl: 'Dar', en: 'Gift' })}{card.why ? ` · ${tx(card.why)}` : ''}</small>}
      {large && <p className="card-text-face"><CardText card={card} /></p>}
    </div>
  );
}

/** Story line in italics, a small gap, then the effect with its numbers in bold. */
function CardText({ card }: { card: ActionCard }) {
  const { tx } = useT();
  const story = card.story ? tx(card.story) : '';
  const parts = tx(card.summary).split(/([+−-]?\d+\+?(?:\s(?:Żyw\.|Wt\.|obrażeń|damage|Vitality|Stamina))?)/);
  return (
    <>
      {story && <em className="card-story">{story}</em>}
      <span className="card-effect">{parts.map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))}</span>
    </>
  );
}

/**
 * A new level brought more cards than the hand of 5 holds: the player taps the 5 to play with.
 * The others wait on the bench and can be picked again at the next choice (Jacob, 2026-11-26).
 */
export function KeepCards({ profession, held, fresh, start = false, onKeep }: { profession: ProfessionId; held: string[]; fresh: string[]; /** Before the game: the hero brings more than 5 cards from earlier games. */ start?: boolean; onKeep: (cards: string[]) => void }) {
  const { tx } = useT();
  const pool = [...held, ...fresh];
  const want = Math.min(MAX_CARDS, pool.length);
  const [keep, setKeep] = useState<string[]>(held.slice(0, want));
  const cards = pool.map((id) => cardInfo(id)).filter((c): c is ActionCard => !!c);
  const toggle = (id: string) => setKeep((k) => (k.includes(id) ? k.filter((x) => x !== id) : k.length < want ? [...k, id] : k));
  return (
    <div className="overlay keep-cards">
      <motion.article className="card keep-card" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <header className="card-head">
          <small>{start ? tx({ pl: 'Przed wyprawą', en: 'Before the journey' }) : tx({ pl: 'Nowy poziom', en: 'New level' })}</small>
          <h2>{tx({ pl: 'Wybierz karty', en: 'Choose your cards' })}</h2>
        </header>
        <p className="card-text">
          {tx({ pl: `W ręce możesz mieć najwyżej ${MAX_CARDS} kart. Wybierz, którymi grasz. Pozostałe czekają i wybierzesz je znowu przy następnym wyborze.`, en: `You can hold at most ${MAX_CARDS} cards. Pick the ones you play with. The others wait for the next choice.` })}
        </p>
        <div className="keep-grid">
          {cards.map((card) => (
            <button key={card.id} className={`keep-pick ${keep.includes(card.id) ? 'on' : ''} ${fresh.includes(card.id) ? 'fresh' : ''}`} onClick={() => toggle(card.id)} aria-pressed={keep.includes(card.id)}>
              <CardFace card={card} />
              <small><CardText card={card} /></small>
              {fresh.includes(card.id) && <span className="keep-new">{tx({ pl: 'Nowa', en: 'New' })}</span>}
            </button>
          ))}
        </div>
        <button className="primary" disabled={keep.length !== want} onClick={() => onKeep(keep)}>
          {tx({ pl: 'Zatrzymaj', en: 'Keep' })} {keep.length}/{want}
        </button>
      </motion.article>
    </div>
  );
}

/** A Gift just earned (Jacob, 2026-12-10): a surprise, like a badge, with the card itself and what it was for. */
export function GiftReveal({ id, onDone }: { id: string; onDone: () => void }) {
  const { tx } = useT();
  const card = cardInfo(id);
  if (!card) return null;
  return (
    <motion.div className="badge-reveal gift-reveal" role="dialog" aria-live="polite" onClick={onDone}
      initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
      <small>{tx({ pl: 'Nowy Dar! Uczysz się nowej mocy', en: 'A new Gift! You learn a new power' })}</small>
      <motion.span initial={{ scale: 0.4, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 240, damping: 15 }}>
        <CardFace card={card} large />
      </motion.span>
      {card.why && <p>{tx(card.why)}</p>}
      <button className="primary small" onClick={(e) => { e.stopPropagation(); onDone(); }}>OK</button>
    </motion.div>
  );
}
