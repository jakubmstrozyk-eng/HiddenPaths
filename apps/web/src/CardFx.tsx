import { motion } from 'motion/react';
import type { ReactNode } from 'react';

/**
 * The burst a card plays when it is used (Jacob, 2026-12-08): each card belongs to a family, and the family decides
 * the particles, their motion and colours. One short animation (about 1.1 s), plain SVG, nothing runs afterwards.
 * Used by the cast show over the screen (map and fight) and, in a fight, once more over the hero or the foe it lands on.
 */
export type Family =
  | 'heal' | 'ward' | 'strike' | 'shot' | 'poison' | 'fire' | 'trap' | 'beast' | 'stealth'
  | 'vision' | 'boost' | 'rune' | 'food' | 'travel' | 'mind' | 'water' | 'nature' | 'flash' | 'quake' | 'craft';

type Shape = 'cross' | 'dot' | 'leaf' | 'chevron' | 'spark' | 'paw' | 'ring' | 'line' | 'drop' | 'glyph';
type Move = 'rise' | 'radiate' | 'converge' | 'fall' | 'swirl' | 'stamp' | 'sweep' | 'pop';
interface Look { shape: Shape; move: Move; colors: string[]; count: number; glow: string; size?: number; extra?: 'dome' | 'ring' | 'cross-slash' | 'rays' | 'ripples' | 'flash' }

export const LOOK: Record<Family, Look> = {
  heal: { shape: 'cross', move: 'rise', colors: ['#7ae05a', '#c6ff9a', '#fff6c0'], count: 10, glow: '#7ae05a', extra: 'ring' },
  ward: { shape: 'spark', move: 'converge', colors: ['#9fd3ff', '#e8f4ff'], count: 8, glow: '#8fb8ff', extra: 'dome' },
  strike: { shape: 'line', move: 'radiate', colors: ['#fff', '#ffd34d', '#ff8a5a'], count: 9, glow: '#ffd34d', extra: 'cross-slash' },
  shot: { shape: 'line', move: 'sweep', colors: ['#ffe066', '#fff'], count: 7, glow: '#ffe066' },
  poison: { shape: 'drop', move: 'rise', colors: ['#7ae05a', '#4a9a3a', '#b6ff6a'], count: 10, glow: '#7ae05a' },
  fire: { shape: 'spark', move: 'radiate', colors: ['#ffb347', '#ff6a3a', '#ffe066'], count: 14, glow: '#ff8a3a', extra: 'flash' },
  trap: { shape: 'spark', move: 'converge', colors: ['#dfe3ec', '#c0c8d4', '#ffd34d'], count: 8, glow: '#c0c8d4', extra: 'ring' },
  beast: { shape: 'paw', move: 'stamp', colors: ['#e8c88a', '#c8a060', '#fff1b0'], count: 5, glow: '#e8c88a' },
  stealth: { shape: 'dot', move: 'swirl', colors: ['#8a8fa0', '#5a5f70', '#c0c4d4'], count: 12, glow: '#8a8fa0', size: 9 },
  vision: { shape: 'spark', move: 'pop', colors: ['#fff1b0', '#ffe066', '#fff'], count: 9, glow: '#fff1b0', extra: 'rays' },
  boost: { shape: 'chevron', move: 'rise', colors: ['#ffd34d', '#fff1b0', '#ffb347'], count: 8, glow: '#ffd34d' },
  rune: { shape: 'glyph', move: 'swirl', colors: ['#c9b8ff', '#8f7bff', '#fff'], count: 7, glow: '#a58bff', extra: 'ring' },
  food: { shape: 'dot', move: 'rise', colors: ['#fff1b0', '#ffd0a0', '#fff'], count: 9, glow: '#ffd0a0', size: 7 },
  travel: { shape: 'line', move: 'sweep', colors: ['#7fd3ff', '#fff', '#c9e8ff'], count: 8, glow: '#7fd3ff' },
  mind: { shape: 'ring', move: 'pop', colors: ['#c9b8ff', '#e6dcff', '#8f7bff'], count: 5, glow: '#b79bff', extra: 'ripples' },
  water: { shape: 'drop', move: 'fall', colors: ['#7fd3ff', '#4ab0f0', '#dff4ff'], count: 10, glow: '#4ab0f0', extra: 'ripples' },
  nature: { shape: 'leaf', move: 'swirl', colors: ['#7ae05a', '#4a9a3a', '#b6ff6a'], count: 10, glow: '#7ae05a' },
  flash: { shape: 'spark', move: 'radiate', colors: ['#fff', '#fff6c0', '#bfe9ff'], count: 12, glow: '#fff', extra: 'flash' },
  quake: { shape: 'dot', move: 'radiate', colors: ['#a08060', '#6a5a4a', '#d4b890'], count: 12, glow: '#a08060', size: 8, extra: 'ring' },
  craft: { shape: 'spark', move: 'pop', colors: ['#ffd34d', '#ffb347', '#fff'], count: 7, glow: '#ffb347', extra: 'ring' },
};

/** Explicit family for the cards where the name alone would mislead. Everything else follows the id words below. */
const OVERRIDE: Record<string, Family> = {
  'warrior-rations': 'food', 'wraith-leaves': 'nature', 'wraith-haste': 'travel', 'wraith-untouchable': 'stealth', 'wraith-mist': 'stealth',
  'trapper-dog': 'beast', 'trapper-trap': 'trap', 'trapper-tannery': 'craft', 'trapper-leatherwork': 'craft', 'trapper-camp': 'food',
  'elder-nature': 'nature', 'elder-herb': 'heal', 'elder-power-potion': 'boost', 'elder-life-potion': 'heal', 'elder-mistral': 'travel',
  'elder-beast-form': 'beast', 'elder-beast-master': 'beast', 'elder-fill': 'food', 'elder-spirit': 'mind', 'elder-vision': 'vision',
  'explorer-bandages': 'heal', 'explorer-bait': 'trap', 'explorer-disarm': 'strike', 'explorer-smoke': 'stealth', 'explorer-flashbang': 'flash',
  'explorer-shrapnel': 'fire', 'explorer-teleport': 'mind', 'explorer-spyglass': 'vision', 'explorer-luck': 'vision',
  'diver-blowpipe': 'shot', 'diver-camouflage': 'stealth', 'diver-fillet': 'strike', 'diver-toxin': 'poison', 'diver-sleep': 'mind',
  'diver-water-bolt': 'water', 'diver-waterborn': 'water', 'diver-flow': 'water', 'diver-bloodlust': 'boost', 'diver-agility': 'travel',
  'gourmet-stew': 'food', 'gourmet-spice': 'fire', 'gourmet-venom-bone': 'poison', 'gourmet-groundwater': 'water', 'gourmet-recipe': 'food', 'gourmet-healthy': 'heal',
  'mystic-barrier': 'ward', 'mystic-vines': 'nature', 'mystic-healing': 'heal', 'mystic-illusion': 'mind', 'mystic-double': 'mind', 'mystic-chasm': 'quake',
  'mystic-void-bolt': 'rune', 'mystic-voidling': 'mind', 'mystic-levitate': 'travel',
  'guardian-stance': 'ward', 'guardian-field': 'ward', 'guardian-shield-wall': 'ward', 'guardian-sign': 'rune', 'guardian-claw': 'strike', 'guardian-spear': 'shot',
  'warrior-heavy-swing': 'quake', 'warrior-wide-swing': 'strike', 'warrior-behead': 'strike', 'warrior-intimidate': 'boost', 'warrior-banner': 'boost', 'warrior-strategist': 'vision', 'warrior-whetstone': 'craft',
  'druid-companion': 'beast', 'druid-fangs': 'beast', 'druid-totem': 'nature', 'druid-raven': 'travel', 'druid-nature-force': 'nature', 'druid-forest-lord': 'nature',
  'druid-shapeshift': 'beast', 'druid-pack': 'beast',
  'runemaster-empower': 'rune', 'runemaster-honour': 'rune', 'runemaster-reflex': 'rune', 'runemaster-hammer': 'quake', 'runemaster-rend': 'strike', 'runemaster-safety-rune': 'ward',
  'cavedelver-whirling-axe': 'strike', 'cavedelver-dynamite': 'fire', 'cavedelver-flamethrower': 'fire', 'cavedelver-blind': 'flash',
  'cavedelver-helping-hand': 'boost', 'cavedelver-shadow': 'stealth', 'cavedelver-stone-skin': 'ward',
  'trapper-poison-arrow': 'poison', 'trapper-piercing-arrow': 'shot', 'trapper-volley': 'shot', 'wraith-pierce': 'shot', 'wraith-aim': 'vision', 'wraith-triple-shot': 'shot', 'wraith-headshot': 'shot',
  'wraith-lookout': 'vision',
  // Gifts.
  'gift-breath': 'heal', 'gift-path': 'travel', 'gift-plenty': 'food', 'gift-stone-eye': 'vision', 'gift-whisper': 'mind', 'gift-blessing': 'boost', 'gift-storm': 'flash', 'gift-shield': 'ward', 'gift-echo': 'mind', 'gift-star': 'beast',
};

export function familyOf(card: string): Family {
  if (OVERRIDE[card]) return OVERRIDE[card]!;
  if (/shot|arrow|bolt/.test(card)) return 'shot';
  if (/swing|axe|blade|hammer/.test(card)) return 'strike';
  if (/stew|food|fish|cook|ration/.test(card)) return 'food';
  if (/herb|heal|bandage|potion/.test(card)) return 'heal';
  return 'boost';
}

const rnd = (i: number, k: number) => { const x = Math.sin(i * 91.7 + k * 13.3) * 10000; return x - Math.floor(x); };

function Piece({ shape, color, size }: { shape: Shape; color: string; size: number }): ReactNode {
  const s = size;
  switch (shape) {
    case 'cross': return <path d={`M${-s / 3} 0H${s / 3}M0 ${-s / 3}V${s / 3}`} stroke={color} strokeWidth={s / 4} strokeLinecap="round" />;
    case 'dot': return <circle r={s / 2.2} fill={color} />;
    case 'drop': return <path d={`M0 ${-s / 1.6} Q${s / 2} 0 0 ${s / 2} Q${-s / 2} 0 0 ${-s / 1.6}Z`} fill={color} />;
    case 'leaf': return <path d={`M0 ${-s / 1.4} Q${s / 1.5} 0 0 ${s / 1.4} Q${-s / 1.5} 0 0 ${-s / 1.4}Z`} fill={color} />;
    case 'chevron': return <path d={`M${-s / 2} ${s / 4} L0 ${-s / 4} L${s / 2} ${s / 4}`} stroke={color} strokeWidth={s / 4} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
    case 'spark': return <path d={`M0 ${-s / 1.3} L${s / 6} ${-s / 6} L${s / 1.3} 0 L${s / 6} ${s / 6} L0 ${s / 1.3} L${-s / 6} ${s / 6} L${-s / 1.3} 0 L${-s / 6} ${-s / 6}Z`} fill={color} />;
    case 'line': return <path d={`M${-s} 0H${s}`} stroke={color} strokeWidth={s / 4} strokeLinecap="round" />;
    case 'ring': return <circle r={s * 1.1} fill="none" stroke={color} strokeWidth={s / 6} />;
    case 'glyph': return <path d={`M0 ${-s / 1.2} L${s / 1.4} ${s / 2} L${-s / 1.4} ${s / 2}Z M0 ${s / 1.2} L${s / 1.4} ${-s / 2} L${-s / 1.4} ${-s / 2}Z`} stroke={color} strokeWidth={s / 6} fill="none" strokeLinejoin="round" />;
    case 'paw': return (
      <g fill={color}>
        <ellipse cx={0} cy={s / 4} rx={s / 2.2} ry={s / 2.6} />
        {[-s / 2.4, -s / 7, s / 7, s / 2.4].map((x, i) => <ellipse key={i} cx={x} cy={-s / 3 - (i % 3 === 0 ? 0 : s / 8)} rx={s / 7} ry={s / 5} />)}
      </g>
    );
  }
}

/** Where a piece starts, where it ends and how it turns, from its move and its place in the crowd. */
function path(move: Move, i: number, n: number, r: number) {
  const a = (i / n) * Math.PI * 2 + rnd(i, 1);
  const d = 50 + rnd(i, 2) * 40;
  const spread = (rnd(i, 3) - 0.5) * 120;
  switch (move) {
    case 'rise': return { x: [spread * 0.5, spread], y: [30 + rnd(i, 4) * 30, -(60 + rnd(i, 5) * 50)], rotate: [0, 0], scale: [0.3, 1, 0.6] };
    case 'fall': return { x: [spread, spread * 0.8], y: [-70, 40 + rnd(i, 4) * 40], rotate: [0, 0], scale: [0.6, 1, 0.5] };
    case 'radiate': return { x: [0, Math.cos(a) * d * r], y: [0, Math.sin(a) * d * r], rotate: [(a * 180) / Math.PI, (a * 180) / Math.PI], scale: [0.4, 1, 0.3] };
    case 'converge': return { x: [Math.cos(a) * 95, 0], y: [Math.sin(a) * 95, 0], rotate: [0, 0], scale: [0.5, 1, 0.4] };
    case 'swirl': return { x: [Math.cos(a) * 20, Math.cos(a + 2) * d], y: [Math.sin(a) * 20, Math.sin(a + 2) * d], rotate: [0, 200], scale: [0.4, 1, 0.3] };
    case 'stamp': return { x: [(i % 2 ? 1 : -1) * 28 + (i - n / 2) * 6, (i % 2 ? 1 : -1) * 28 + (i - n / 2) * 6], y: [60 - i * 28, 56 - i * 28], rotate: [i % 2 ? 12 : -12, i % 2 ? 12 : -12], scale: [1.8, 1, 1] };
    case 'sweep': return { x: [-100, 100], y: [(i - n / 2) * 12, (i - n / 2) * 12], rotate: [0, 0], scale: [1, 1, 0.8] };
    case 'pop': return { x: [0, Math.cos(a) * d * 0.9], y: [0, Math.sin(a) * d * 0.9], rotate: [0, 45], scale: [0.2, 1.2, 0.4] };
  }
}

/** A burst of particles for one family, drawn on a 200×200 square centred on the middle. */
export function FxBurst({ family, size = 220, className = '' }: { family: Family; size?: number; className?: string }) {
  const look = LOOK[family];
  const n = look.count;
  const piece = look.size ? look.size * 1.4 : 20;
  return (
    <svg className={`fx-burst ${className}`} width={size} height={size} viewBox="-100 -100 200 200" aria-hidden="true">
      {look.extra === 'dome' && (
        <motion.path d="M-60 40 A60 60 0 0 1 60 40 Z" fill={look.glow} fillOpacity={0.25} stroke={look.glow} strokeWidth={3}
          initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: [0.3, 1.1, 1], opacity: [0, 1, 0] }} transition={{ duration: 1.1 }} style={{ transformOrigin: '0px 40px' }} />
      )}
      {look.extra === 'ring' && (
        <motion.circle r={50} fill="none" stroke={look.glow} strokeWidth={4} initial={{ scale: 0.2, opacity: 1 }} animate={{ scale: 1.8, opacity: 0 }} transition={{ duration: 0.9 }} />
      )}
      {look.extra === 'ripples' && [0, 1, 2].map((k) => (
        <motion.ellipse key={k} rx={50} ry={20} cy={30} fill="none" stroke={look.glow} strokeWidth={3} initial={{ scale: 0.2, opacity: 0.9 }} animate={{ scale: 1.5, opacity: 0 }} transition={{ duration: 0.9, delay: k * 0.2 }} />
      ))}
      {look.extra === 'cross-slash' && ['M-70 70 L70 -70', 'M-70 -50 L70 60'].map((d, k) => (
        <motion.path key={d} d={d} stroke={k ? '#ffd34d' : '#fff'} strokeWidth={8} strokeLinecap="round" initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }} transition={{ duration: 0.45, delay: k * 0.12 }} />
      ))}
      {look.extra === 'rays' && (
        <motion.g initial={{ scale: 0.3, opacity: 1, rotate: 0 }} animate={{ scale: 1.3, opacity: 0, rotate: 30 }} transition={{ duration: 1 }}>
          {Array.from({ length: 12 }, (_, k) => <path key={k} d="M0 -30 L0 -85" stroke={look.glow} strokeWidth={4} strokeLinecap="round" transform={`rotate(${k * 30})`} />)}
        </motion.g>
      )}
      {look.extra === 'flash' && <motion.circle r={70} fill={look.glow} initial={{ scale: 0.2, opacity: 0.8 }} animate={{ scale: 1.2, opacity: 0 }} transition={{ duration: 0.5 }} />}
      {Array.from({ length: n }, (_, i) => {
        const p = path(look.move, i, n, 1);
        return (
          <motion.g key={i} initial={{ x: p.x[0], y: p.y[0], rotate: p.rotate[0], scale: 0, opacity: 0 }}
            animate={{ x: p.x, y: p.y, rotate: p.rotate, scale: p.scale, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.9, delay: 0.05 + (i / n) * 0.35, ease: 'easeOut' }}>
            <Piece shape={look.shape} color={look.colors[i % look.colors.length]!} size={piece} />
          </motion.g>
        );
      })}
    </svg>
  );
}
