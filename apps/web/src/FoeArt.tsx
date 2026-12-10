import type { ReactNode } from 'react';
import { ENEMIES, type EnemyKind } from '@hp/content';
import { GOLD, INK, WOOD } from './art';

/**
 * A portrait of every foe (Jacob, 2026-11-30: "when I fight a witch I want to see a witch, an old
 * woman with a hood and a wooden staff"). Static vector drawings on a 48×48 grid, light enough for
 * phones: no filters, no animation.
 *
 * The drawings keep to the body plan of the hit-location figure (ArmouredFigure.tsx), so the
 * armour values pinned beside the body still point at the right part:
 * - upright foes: head in the top 20 units, torso and arms from 20 to 36, legs below;
 * - four-legged beasts: head on the left (0–16 × 4–20), body to the right (16–48 × 12–32),
 *   front legs 4–20 and hind legs 28–44 from 32 down.
 * A foe with no portrait of its own falls back to the drawing of its kind.
 */

const METAL = '#c4c9d4';
const LEATHER = '#9a6234';
const LEATHER_D = '#5e3a1c';
const LINEN = '#e6dcc6';
const VOID_GLOW = '#d6b0ff';

const S = { stroke: INK, strokeWidth: 1.3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const T = { ...S, strokeWidth: 0.9 };
const ln = (d: string, w = 1, c = INK, o?: number) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
const MIRROR = 'translate(48 0) scale(-1 1)';
/** A part on the viewer's left, then the same part mirrored on the right. */
const both = (part: ReactNode) => <>{part}<g transform={MIRROR}>{part}</g></>;
/** A small string hash, so equal shapes share a clip id. */
const hash = (d: string) => { let h = 0; for (let i = 0; i < d.length; i++) h = (h * 31 + d.charCodeAt(i)) | 0; return Math.abs(h).toString(36); };
/**
 * A part lit from the top left: its light colour with a darker crescent on the lower right, then
 * the outline. Flat shapes only, no gradients or filters (docs/styl-grafiki.md), so it stays cheap on phones.
 */
const lit = (d: string, fill: string, dark: string, dx = -1.4, dy = -1, stroke: typeof S = S) => {
  const id = `fl-${hash(d)}`;
  return (
    <>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={dark} />
      <g clipPath={`url(#${id})`}><path d={d} fill={fill} transform={`translate(${dx} ${dy})`} /></g>
      <path d={d} fill="none" {...stroke} />
    </>
  );
};
const darker = (hex: string, by = 0.3) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * (1 - by)).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
};
const dot = (x: number, y: number, r: number, fill: string) => <circle cx={x} cy={y} r={r} fill={fill} />;

/** Two plain legs with boots, for upright foes. */
const legs = (cloth: string, boot: string) => (
  <>
    {lit('M16,36 L23,36 L22.5,44 L15.5,44 Z', cloth, darker(cloth), -1.1, -0.4)}{lit('M25,36 L32,36 L32.5,44 L25.5,44 Z', cloth, darker(cloth), -1.1, -0.4)}
    {lit('M15.3,42.5 L22.7,42.5 L22.7,47.5 L13,47.5 Q13,44.5 15.3,42.5 Z', boot, darker(boot), -1, -0.5)}{lit('M25.3,42.5 L32.7,42.5 Q35,44.5 35,47.5 L25.3,47.5 Z', boot, darker(boot), -1, -0.5)}
  </>
);
/** Two hanging arms with hands at the ends, for upright foes. */
const arms = (cloth: string, skin: string) => (
  <>
    {both(<path d="M13,21.5 L8,33 L12.5,34.5 L15.5,26 Z" fill={cloth} {...S} />)}
    {both(<circle cx="10.2" cy="34.6" r="2.5" fill={skin} {...S} strokeWidth={1.1} />)}
  </>
);

/* ------------------------------------------------------------------------------------------ */
/* People                                                                                       */
/* ------------------------------------------------------------------------------------------ */

const babaJaga = () => {
  const skin = '#c9c7a2';
  const robe = '#4a3d5e';
  return (
    <>
      {/* Gnarled wooden staff, crackling with her lightning. */}
      {ln('M41,47.5 L41.6,32 Q40,22 42,12 Q43,7.5 41,5', 2.6, WOOD)}
      <path d="M39.4,3.4 Q41.5,1 43.6,3.2 Q44,6 41.6,6.8 Q39,6.3 39.4,3.4 Z" fill={WOOD} {...T} />
      {ln('M44,1.2 L46.6,3.6 L44.8,4.6 L47.4,7.6', 0.9, '#ffe066')}
      {/* A tiny skull and two crow feathers dangle from the staff's loop. */}
      {ln('M40,6.8 L39.2,12 M42.6,6.2 L43.6,11', 0.6, '#3a2a1a')}
      <path d="M37.8,12 Q37.8,10.4 39.4,10.4 Q41,10.4 41,12 Q41,13.6 39.4,14 Q37.8,13.6 37.8,12 Z" fill="#e6dcc6" {...T} strokeWidth={0.6} />
      {dot(38.7, 12, 0.4, INK)}{dot(40.1, 12, 0.4, INK)}
      <path d="M43.6,11 Q45.2,13.2 44.2,15.8 Q43,14 43.6,11 Z" fill="#1a1626" {...T} strokeWidth={0.5} />
      {/* Moss and a split in the wood. */}
      {ln('M41.4,26 Q42.6,25 42.8,26.4 M40.8,19 Q42,18 42.2,19.4', 0.8, '#6b9a4a')}
      {/* Long ragged robe down to the ground. */}
      {lit('M15,20 Q24,17 33,20 L36.5,44 L33.5,46.8 L30.5,44.8 L27.3,47.2 L24,45 L20.7,47.2 L17.5,44.8 L14.5,46.8 L11.5,44 Z', robe, darker(robe, 0.35), -2.2, -0.8)}
      {/* Patches, mud on the hem and charms of bone and herbs hanging from the belt. */}
      <path d="M26,35.5 L30.6,35 L30.2,39.6 L26.4,39.2 Z" fill="#6a4a3e" {...T} strokeWidth={0.7} />
      {ln('M26.8,36.2 L29.8,36.6 M26.8,38.2 L29.6,38.6', 0.4, '#d8c8a8')}
      {ln('M18.4,43.6 Q20,45 21.6,43.6 M28,44 Q29.5,45.2 31,43.8', 0.6, '#2c2238', 0.8)}
      {ln('M17.5,31.4 L17,35', 0.7, '#b08a4a')}
      <path d="M16,35 Q17,34.2 18,35 L17.8,37.4 L16.2,37.4 Z" fill="#e6dcc6" {...T} strokeWidth={0.6} />
      {ln('M32.4,31 L33,34.6 M33,34.6 l-1.2,1.6 M33,34.6 l1.2,1.8 M33,34.6 l0,2', 0.6, '#6b9a4a')}
      {ln('M15.6,30.5 Q24,32.6 32.4,30.5', 1.2, '#b08a4a')}
      {ln('M20,33 L19,36.5 M21.4,33.2 L21.6,37', 0.9, '#b08a4a')}
      {/* Bony arms: one hanging, one gripping the staff. */}
      <path d="M15,21 Q9.5,26 8.5,33 L12.5,34 Q13.2,28.5 16.6,25.4 Z" fill={robe} {...S} />
      <circle cx="10.5" cy="34.4" r="2.2" fill={skin} {...S} strokeWidth={1} />
      {ln('M9,36 L8.4,37.6 M10.6,36.6 L10.5,38.2', 0.8)}
      <path d="M33,21 Q38.5,23 40.5,28 L37.2,30.6 Q35.2,27 32,25.6 Z" fill={robe} {...S} />
      <circle cx="41.2" cy="28.6" r="2.3" fill={skin} {...S} strokeWidth={1} />
      {/* Deep hood with its tip flopping back. */}
      <path d="M19,4 Q14,1.6 9,4 Q13.5,4.6 15.6,8 Z" fill="#3c3150" {...S} />
      <path d="M13,19.5 Q12,8 19,3.6 Q24,0.8 30,3 Q36,6 36,14 Q36.4,19 34,21 Q24,23.6 13,19.5 Z" fill="#3c3150" {...S} />
      <path d="M17.4,19.6 Q17,9 24.5,8 Q31.6,8.6 31,19 Q24,21.6 17.4,19.6 Z" fill="#1c1626" />
      {ln('M18,11.5 Q16.4,16 17.4,20.5 M30.6,11.5 Q32.6,16 31.4,20.5', 1.3, '#d0d0c6')}
      {/* An old, wrinkled face with a hooked nose and one bright eye. */}
      <path d="M19.2,17.8 Q18.6,10.6 24.6,10.1 Q30,10.6 29.6,17.4 Q27.4,21.2 24.2,21.2 Q20.6,21 19.2,17.8 Z" fill={skin} {...S} strokeWidth={1} />
      <circle cx="22" cy="13.8" r="2.4" fill="#ffe066" opacity="0.28" />
      {dot(22, 13.8, 1.05, '#ffe066')}{dot(21.7, 13.5, 0.3, '#fff')}
      {dot(21.4, 18.4, 0.45, '#8a7a5a')}
      {ln('M25.6,13.6 L28,13.1', 0.9)}
      {ln('M20.2,12.3 L23.3,12.9', 0.7)}
      <path d="M24.6,13.4 Q27.4,16 27.4,17.8 Q25.8,18 24.7,16.6" fill={skin} stroke={INK} strokeWidth={0.8} strokeLinejoin="round" />
      {dot(27, 16.4, 0.55, '#6b7a4a')}
      {ln('M20.4,16.4 Q21.2,17.6 22.4,17.3 M22.6,19.4 Q24.4,18.6 26,19.5', 0.6)}
    </>
  );
};

const bandit = () => {
  const skin = '#d8a878';
  return (
    <>
      {legs('#4a3a2e', '#2e2219')}
      {/* Sword raised in the right hand. */}
      <path d="M37.4,33.6 L43.8,12.6 L45.8,12.8 L45.4,14.8 L39.6,34.6 Z" fill={METAL} {...T} />
      {ln('M43.9,13.6 L39.3,32.6', 0.6, '#ffffff', 0.7)}
      {lit('M13,21 Q24,18 35,21 L34,37 L14,37 Z', '#6b4a2e', '#3f2a18', -2, -1)}
      {ln('M15,23 Q14.4,29 15.6,34', 0.7, '#8a6240', 0.8)}
      {/* A knife and a coin purse on the belt. */}
      <path d="M16.4,33.4 L18.4,33.4 L17.9,38.6 L17,38.6 Z" fill={METAL} {...T} strokeWidth={0.7} />
      <rect x="16" y="32.4" width="3" height="1.8" rx="0.6" fill="#2e2219" {...T} strokeWidth={0.6} />
      <path d="M28.4,35 Q31.6,34 32.4,37.6 Q30.2,39.6 28,37.6 Z" fill="#8a6a3a" {...T} strokeWidth={0.7} />
      {ln('M29,35.2 L31.8,35.4', 0.6, '#2e2219')}
      {ln('M24,21.5 L24,32 M22.6,23.5 L25.4,24.4 M22.6,26.5 L25.4,27.4 M22.6,29.5 L25.4,30.4', 0.7)}
      {ln('M14.3,33.4 L33.7,33.4', 2.4, '#2e2219')}
      <rect x="22.3" y="32" width="3.4" height="2.8" fill={GOLD} {...T} />
      {arms('#7a5a3a', skin)}
      {ln('M35.4,33 L41.6,35.6', 2, '#3a2a20')}
      {/* Dark cowl, red cloth over the mouth and a scowl. */}
      {lit('M13.6,15 Q13.4,2.4 24,2.2 Q34.6,2.4 34.4,15 L35.4,22.4 Q24,24.4 12.6,22.4 Z', '#4a4d42', '#2a2c26', -2, -1)}
      {ln('M14.6,16 Q14.4,6 21,3.6', 0.8, '#6a6e5e', 0.8)}
      {lit('M17.6,13 a6.4,6.4 0 1,0 12.8,0 a6.4,6.4 0 1,0 -12.8,0', skin, darker(skin, 0.3), -1.3, -0.8, { ...S, strokeWidth: 1.1 })}
      {ln('M18.2,14.4 L19.6,14.9 M29.8,14.4 L28.4,14.9 M19.2,15.8 l1,0.4 M28.8,15.8 l-1,0.4', 0.5, darker(skin, 0.5), 0.9)}
      <path d="M17.4,13.8 L30.6,13.8 Q30.4,19.6 24,21 Q17.6,19.6 17.4,13.8 Z" fill="#9a2a22" {...S} strokeWidth={1.1} />
      {ln('M20,16.4 Q24,17.8 28,16.4', 0.6, '#5e1610')}
      <path d="M28,20 L32,24 L29,23.6 Z" fill="#9a2a22" {...T} />
      {dot(21.6, 11.6, 0.95, INK)}
      {dot(26.4, 11.6, 0.95, INK)}
      {ln('M19.8,9.8 L23,10.6 M28.2,9.8 L25,10.6', 0.9)}
      {ln('M27.4,8.2 L29.8,12', 0.8, '#9a4a3a')}{ln('M27.9,9.2 l1.2,-0.5 M28.6,10.4 l1.2,-0.5', 0.5, '#9a4a3a')}
      {dot(21.2, 11.3, 0.3, '#fff')}{dot(26, 11.3, 0.3, '#fff')}
    </>
  );
};

/** The young Sunborn of the "helping hand" event (Jacob, 2026-12-04: she fights beside the hero). */
const sunbornHeroine = () => {
  const skin = '#f0c898';
  return (
    <>
      {legs('#e8d8a8', '#8a6a2a')}
      {/* A radiant spear held upright, its head shining. */}
      {ln('M41,47 L41,8', 2.2, WOOD)}
      <path d="M41,1.4 L43.4,7.6 L41,9.6 L38.6,7.6 Z" fill="#fff2b0" {...T} />
      {ln('M41,0 L41,-1.6 M37.2,2.2 L35.8,1.2 M44.8,2.2 L46.2,1.2', 0.9, GOLD)}
      {/* A white tunic with a golden sun on the chest and a light shoulder plate. */}
      <path d="M13,21 Q24,18 35,21 L35.6,38 L12.4,38 Z" fill="#f4eedc" {...S} />
      <circle cx="24" cy="27.6" r="3" fill={GOLD} {...T} />
      {ln('M24,22.8 L24,23.8 M24,31.4 L24,32.4 M19.2,27.6 L20.2,27.6 M27.8,27.6 L28.8,27.6 M20.6,24.2 L21.3,24.9 M27.4,24.2 L26.7,24.9 M20.6,31 L21.3,30.3 M27.4,31 L26.7,30.3', 0.8, GOLD)}
      {ln('M13.4,34.6 L34.6,34.6', 2.2, GOLD)}
      {both(<path d="M13,21.5 L8.6,30 L12.8,31.6 L15.8,25.4 Z" fill="#f4eedc" {...S} />)}
      <path d="M12,20.4 Q15.4,18.6 18.4,20.6 L16.4,24.4 L11.2,23.4 Z" fill={METAL} {...T} />
      <circle cx="10.6" cy="31.6" r="2.4" fill={skin} {...S} strokeWidth={1.1} />
      <circle cx="40" cy="27.6" r="2.4" fill={skin} {...S} strokeWidth={1.1} />
      {ln('M35,22 L39.4,26.6', 2.2, '#f4eedc')}
      {/* Long golden hair, a bright face and a thin circlet. */}
      <path d="M15.6,15 Q15,3.4 24,3.2 Q33,3.4 32.4,15 L33.6,24 L29.6,22 L29.6,15 L18.4,15 L18.4,22 L14.4,24 Z" fill="#f0c040" {...S} />
      <circle cx="24" cy="13.6" r="6" fill={skin} {...S} strokeWidth={1.1} />
      {ln('M18.2,9.6 Q24,7.2 29.8,9.6', 1, GOLD)}
      {dot(24, 8.4, 0.9, '#fff2b0')}
      {dot(21.8, 13.4, 0.85, INK)}
      {dot(26.2, 13.4, 0.85, INK)}
      {ln('M22.4,16.8 Q24,17.8 25.6,16.8', 0.7, '#b05a3a')}
    </>
  );
};

/** A caravan guard: a stout man in a padded coat and an iron cap, with a hand axe. */
const caravanGuard = () => {
  const skin = '#d8a070';
  return (
    <>
      {legs('#5a4a36', '#3a2414')}
      {/* Hand axe raised in the right hand. */}
      {ln('M38,34 L43,14', 2.2, WOOD)}
      <path d="M41.4,12 Q47.6,11.4 47,18.4 L42.6,17 Z" fill={METAL} {...T} />
      {/* Padded coat with a belt and a round shield on the left arm. */}
      <path d="M13,21 Q24,18 35,21 L35,37 L13,37 Z" fill="#8a6a3a" {...S} />
      {ln('M16,24 L32,24 M15.6,27.4 L32.4,27.4 M15.4,30.8 L32.6,30.8', 0.7, '#5e4422')}
      {ln('M13.4,33.6 L34.6,33.6', 2.4, '#3a2414')}
      <rect x="22.4" y="32.2" width="3.2" height="2.8" fill={METAL} {...T} />
      {arms('#8a6a3a', skin)}
      <circle cx="9" cy="30" r="6.4" fill="#7a4a24" {...S} />
      <circle cx="9" cy="30" r="1.8" fill={METAL} {...T} />
      {ln('M9,23.8 L9,36.2 M2.8,30 L15.2,30', 0.6, '#4a2a14')}
      {/* Iron cap, a short beard, a steady look. */}
      <circle cx="24" cy="14" r="6.2" fill={skin} {...S} strokeWidth={1.1} />
      <path d="M18,13.2 Q24,17.4 30,13.2 L29.6,18 Q24,23 18.4,18 Z" fill="#4a3018" {...T} />
      {dot(21.6, 13, 0.9, INK)}
      {dot(26.4, 13, 0.9, INK)}
      {ln('M19.8,11 L23,11.6 M28.2,11 L25,11.6', 0.9)}
      <path d="M16.8,11 Q17,3 24,3 Q31,3 31.2,11 Z" fill={METAL} {...S} />
      {ln('M16.4,11 L31.6,11', 1.6, '#8a909c')}
      {ln('M24,3.4 L24,10.6', 0.6, '#ffffff', 0.6)}
    </>
  );
};

const nomad = () => {
  const skin = '#b07a4a';
  return (
    <>
      {/* Quiver on the back and a tall longbow. */}
      <path d="M32,13 L37.6,11 L41,28 L35.6,30 Z" fill={LEATHER} {...S} />
      {ln('M34,12 L32.8,7.6 M36,11.4 L35.6,6.8', 1.2, LINEN)}
      {ln('M8.6,6 Q0.6,26 8.6,46', 2.2, WOOD)}
      {ln('M8.6,6 L8.6,46', 0.6, LINEN)}
      {/* Loose trousers with wrapped shins. */}
      <path d="M15.4,36 L23.4,36 L22.6,45 L15.6,45 Z M24.6,36 L32.6,36 L32.4,45 L25.4,45 Z" fill="#c8a870" {...S} />
      {ln('M16,40 L22.6,41 M16,42.6 L22.6,43.4 M25.4,41 L32.2,40 M25.4,43.4 L32.2,42.6', 0.7, '#7a5a30')}
      <path d="M15,44.4 L23,44.4 L23,47.5 L13.6,47.5 Z M25,44.4 L33,44.4 L34.4,47.5 L25,47.5 Z" fill="#5a3a20" {...S} />
      {/* Long desert robe with a red sash. */}
      <path d="M13,21 Q24,18 35,21 L35.6,38 L12.4,38 Z" fill="#d8c090" {...S} />
      {ln('M13.4,30.6 L34.6,30.6', 2.6, '#8a2a2a')}
      {ln('M30,31 L32,36.6 M31.4,31 L34,35.4', 1, '#8a2a2a')}
      {ln('M24,22 L24,30', 0.7, '#9a7a4a')}
      {both(<path d="M13,21.5 L8.6,26 L10.6,30 L15.5,26 Z" fill="#d8c090" {...S} />)}
      <circle cx="9.4" cy="27.6" r="2.4" fill={skin} {...S} strokeWidth={1.1} />
      <circle cx="38.6" cy="27.6" r="2.4" fill={skin} {...S} strokeWidth={1.1} />
      {/* Head wrap and an indigo veil: only the eyes show. */}
      <path d="M15,15 Q14,3 24,3 Q34,3 33,15 L33,21 L15,21 Z" fill={LINEN} {...S} />
      {ln('M15.6,7.6 Q24,4.6 32.4,7.6 M15.2,10.4 Q24,8 32.8,10.4', 0.7, '#a89a78')}
      <path d="M17.6,11 L30.4,11 L30.4,14.6 L17.6,14.6 Z" fill={skin} {...S} strokeWidth={1} />
      {dot(21.4, 12.8, 0.95, INK)}
      {dot(26.6, 12.8, 0.95, INK)}
      <path d="M16.4,14.4 L31.6,14.4 L33,21.6 Q24,23 15,21.6 Z" fill="#33437a" {...S} strokeWidth={1.1} />
      {ln('M19,17 L18.4,21 M24,16.6 L24,21.6 M29,17 L29.6,21', 0.6, '#1e2850')}
    </>
  );
};

const caravanDriver = () => {
  const skin = '#e0b088';
  return (
    <>
      {legs('#4a3a2e', '#3a2414')}
      {/* Shirt and a green waistcoat. */}
      <path d="M13,21 Q24,18 35,21 L34,37 L14,37 Z" fill={LINEN} {...S} />
      <path d="M14,21 Q19,19.6 22,20.4 L22.6,37 L14,37 Z M34,21 Q29,19.6 26,20.4 L25.4,37 L34,37 Z" fill="#4f6a3a" {...S} strokeWidth={1.1} />
      {dot(21, 25, 0.6, GOLD)}{dot(21, 29, 0.6, GOLD)}{dot(21, 33, 0.6, GOLD)}
      {both(<path d="M13,21.5 L9.4,27.4 L14.4,31.4 L16.6,25.6 Z" fill={LINEN} {...S} />)}
      {/* A crossbow held level, pointing at the hero. */}
      {ln('M8,29 L38,30.6', 2.6, WOOD)}
      {ln('M11,21.6 Q7,29 11,36.6', 2, '#5a4630')}
      {ln('M11,21.6 L17,29.4 L11,36.6', 0.6, LINEN)}
      <circle cx="16" cy="30" r="2.4" fill={skin} {...S} strokeWidth={1.1} />
      <circle cx="33.6" cy="31" r="2.4" fill={skin} {...S} strokeWidth={1.1} />
      {/* Weathered face, big moustache and a wide hat. */}
      <path d="M20.6,19 L27.4,19 L27,22.4 Q24,23.6 21,22.4 Z" fill="#b84a2a" {...T} />
      <circle cx="24" cy="14.4" r="6.2" fill={skin} {...S} strokeWidth={1.1} />
      {dot(21.7, 13.6, 0.9, INK)}
      {dot(26.3, 13.6, 0.9, INK)}
      <path d="M18.2,17.2 Q21,15.4 24,16.8 Q27,15.4 29.8,17.2 Q28.4,19.8 24,18.4 Q19.6,19.8 18.2,17.2 Z" fill="#5a3a1a" {...T} />
      <ellipse cx="24" cy="8.6" rx="14.6" ry="3" fill="#6b4a2a" {...S} />
      <path d="M17,8.6 Q16.8,1.2 24,1.2 Q31.2,1.2 31,8.6 Z" fill="#6b4a2a" {...S} />
      {ln('M17.2,6.6 Q24,8 30.8,6.6', 1.4, '#3a2414')}
    </>
  );
};

/* ------------------------------------------------------------------------------------------ */
/* Creatures of the void                                                                        */
/* ------------------------------------------------------------------------------------------ */

const biesiatko = () => {
  const skin = '#6a4f9a';
  const dark = '#45306e';
  return (
    <>
      {ln('M31,38 Q40,44 43.6,38 Q45,34.4 42.6,33', 1.4, INK)}
      <path d="M42.6,33 L41,30.4 L44.6,31.4 Z" fill={dark} {...T} />
      {/* Goat legs and black hooves. */}
      <path d="M16.6,36 L22.6,36 Q24,40.6 21,42.4 L21.6,45 L17.4,45 L17.8,42 Q15,39.6 16.6,36 Z M25.4,36 L31.4,36 Q33,39.6 30.2,42 L30.6,45 L26.4,45 L27,42.4 Q24,40.6 25.4,36 Z" fill={dark} {...S} />
      <path d="M16.6,44.6 L22,44.6 L22.2,47.5 L16,47.5 Z M26,44.6 L31.4,44.6 L32,47.5 L25.8,47.5 Z" fill={INK} />
      {/* Short sword. */}
      <path d="M36.4,33.4 L41.6,17.4 L43.4,17.6 L38.6,34.4 Z" fill={METAL} {...T} />
      {ln('M34.6,32.8 L40,35', 1.8, '#3a2a20')}
      {/* Lean body in a leather harness, bracers on the arms. */}
      <path d="M14.6,21 Q24,18.6 33.4,21 L32,37 L16,37 Z" fill={skin} {...S} />
      <path d="M16.6,22.6 L31.4,22.6 L30.6,31 Q24,33 17.4,31 Z" fill={LEATHER} {...S} strokeWidth={1.1} />
      {ln('M17.4,26.6 L30.6,26.6', 0.7, LEATHER_D)}
      {ln('M19,24.4 L20,28.6 M24,24.4 L24,30 M29,24.4 L28,28.6', 0.6, VOID_GLOW, 0.8)}
      {both(<path d="M14.6,21.5 L9.6,32 L13.6,33.6 L16.6,26 Z" fill={skin} {...S} />)}
      {both(<path d="M10.6,28 L15.2,29.6 L14,32.8 L9.4,31.2 Z" fill={LEATHER} {...T} />)}
      {both(<path d="M9.6,32.6 L8,36.4 M11,33.4 L10.4,37 M12.6,33.6 L12.8,37" fill="none" stroke={INK} strokeWidth={1} strokeLinecap="round" />)}
      {/* Head with stubby horns, glowing eyes and a fanged grin. */}
      {both(<path d="M18.6,6 Q15.4,2.4 13.6,3.4 Q15.4,4.4 17,8.6 Z" fill="#e8d8b8" {...T} />)}
      <path d="M16.4,11 Q16.4,4 24,4 Q31.6,4 31.6,11 L30.6,17.6 Q24,21.4 17.4,17.6 Z" fill={skin} {...S} />
      <path d="M19.2,11 L22.8,12.2 L19.6,13.2 Z M28.8,11 L25.2,12.2 L28.4,13.2 Z" fill={VOID_GLOW} />
      <path d="M20.4,15.8 Q24,17.8 27.6,15.8 L26.6,17.4 L25.6,16.6 L24.6,17.8 L23.4,16.6 L22.4,17.8 L21.4,16.6 Z" fill={INK} />
      {dot(6, 12, 0.7, VOID_GLOW)}{dot(41, 8, 0.6, VOID_GLOW)}{dot(4, 40, 0.6, VOID_GLOW)}
    </>
  );
};

const licho = () => {
  const skin = '#5a3f8a';
  const dark = '#3a2760';
  return (
    <>
      {/* Great double axe held across the body. */}
      {ln('M6,44 L42,6', 2.4, WOOD)}
      <path d="M37,5.6 Q41.6,0 47,2.6 Q44.6,7 46.4,11.6 Q41,12.4 38.6,8.4 Z" fill={METAL} {...S} strokeWidth={1.1} />
      <path d="M38.4,9.6 Q35,13 36.8,17.4 Q41.6,15.8 42.4,12.4 Z" fill={METAL} {...T} />
      {/* Leg plates and hooves. */}
      <path d="M15.6,36 L23,36 L22.4,45 L15.4,45 Z M25,36 L32.4,36 L32.6,45 L25.6,45 Z" fill={dark} {...S} />
      <path d="M15.8,38 L22.8,38 L22.4,42.6 L15.6,42.6 Z M25.2,38 L32.2,38 L32.4,42.6 L25.6,42.6 Z" fill={LEATHER} {...T} />
      <path d="M15,44.6 L23,44.6 L23,47.6 L14,47.6 Z M25,44.6 L33,44.6 L34,47.6 L25,47.6 Z" fill={INK} />
      {/* Broad chest under a strapped plate, heavy pauldrons. */}
      <path d="M11.6,21 Q24,17.6 36.4,21 L34,37 L14,37 Z" fill={skin} {...S} />
      <path d="M15,22.4 L33,22.4 L32,32 Q24,34.4 16,32 Z" fill={LEATHER} {...S} strokeWidth={1.1} />
      {ln('M16,27 L32,27 M24,22.6 L24,33', 0.7, LEATHER_D)}
      {ln('M14.4,34.4 L33.6,34.4', 2.4, LEATHER_D)}
      {both(<path d="M11.6,21.6 L6.6,33 L11.6,34.6 L15,26 Z" fill={skin} {...S} />)}
      {both(<path d="M9.6,19.6 Q14,17.6 17,21 L15,25.4 Q11,25.6 8.6,23.4 Z" fill={LEATHER} {...S} strokeWidth={1.1} />)}
      {/* The hands on the axe haft. */}
      <circle cx="13.6" cy="35.4" r="2.6" fill={skin} {...S} strokeWidth={1.1} />
      <circle cx="31" cy="16.8" r="2.6" fill={skin} {...S} strokeWidth={1.1} />
      {/* Long curled horns and a heavy brow. One eye only: Licho. */}
      {both(<path d="M18,7 Q11,6.6 9.6,1.4 Q8.6,7 13,9.6 Q15.4,10.6 17.6,10.4 Z" fill="#e8d8b8" {...S} strokeWidth={1.1} />)}
      <path d="M16.4,10 Q16.4,3 24,3 Q31.6,3 31.6,10 L31,18 Q24,22 17,18 Z" fill={skin} {...S} />
      {ln('M18.4,10 L23,11.4 M29.6,10 L25,11.4', 1.4)}
      {/* One great eye in the middle of the brow. */}
      <ellipse cx="24" cy="11.8" rx="4.4" ry="3" fill="#f4f0e0" {...S} strokeWidth={1.1} />
      <circle cx="24" cy="11.8" r="2" fill="#e0a020" />
      <ellipse cx="24" cy="11.8" rx="0.7" ry="1.8" fill={INK} />
      <path d="M20.6,16.2 L27.4,16.2 L26.6,18.2 L21.4,18.2 Z" fill={INK} />
      <path d="M21.6,16.2 L22.2,17.6 L22.8,16.2 M25.2,16.2 L25.8,17.6 L26.4,16.2" fill="#fff" />
    </>
  );
};

const czernobog = () => {
  const steel = '#4e4e66';
  const steelL = '#6e6e8a';
  return (
    <>
      {/* Tattered cloak behind. */}
      <path d="M13,21 L9,44 L13,42 L16,46 L20,42.6 L24,46.4 L28,42.6 L32,46 L35,42 L39,44 L35,21 Z" fill="#26203a" {...S} opacity="0.85" />
      {/* Legs fading into the rift (ethereal). */}
      <g opacity="0.6">
        <path d="M16,36 L23,36 L22.6,46 L15.6,46 Z M25,36 L32,36 L32.4,46 L25.4,46 Z" fill={steel} {...S} />
        {ln('M16,41 L22.8,41 M25.2,41 L32.2,41', 0.8, VOID_GLOW)}
      </g>
      {/* Glowing blade of the void. */}
      <path d="M37.2,33.4 L44.6,8.6 L46.8,6.6 L46.6,9.6 L39.6,34.4 Z" fill="#b98af0" {...T} />
      {ln('M45.2,9 L38.6,32.6', 0.8, '#f2e4ff')}
      {ln('M35.4,32.6 L42,35.4', 2, '#2a2438')}
      {/* Plate armour cracked with violet light. */}
      <path d="M13,21 Q24,18 35,21 L34,37 L14,37 Z" fill={steel} {...S} />
      {ln('M24,21 L24,36 M15,28.6 Q24,31 33,28.6', 0.8, steelL)}
      {ln('M18,23 L20.4,27 L18.8,30 L21,34 M30,23.6 L28,27.6 L30.4,31.4', 0.9, VOID_GLOW)}
      {both(<path d="M13,21.5 L8,33 L12.5,34.5 L15.5,26 Z" fill={steel} {...S} />)}
      {both(<path d="M9.6,19.6 Q14,17.4 17,21 L15.4,25.6 Q11,25.6 8.6,23 Z" fill={steelL} {...S} strokeWidth={1.1} />)}
      {both(<circle cx="10.2" cy="34.6" r="2.5" fill={steelL} {...S} strokeWidth={1.1} />)}
      {/* Closed helm with a burning slit and a crest. */}
      <path d="M22.6,3 Q24,-0.4 25.4,3 L25.4,6 L22.6,6 Z" fill="#7a3ac0" {...T} />
      <path d="M15.6,13 Q15.4,3 24,3 Q32.6,3 32.4,13 L32,20 Q24,22.4 16,20 Z" fill={steel} {...S} />
      <path d="M17.6,10.6 L30.4,10.6 L30.4,12.8 L17.6,12.8 Z" fill="#120e1a" />
      <path d="M19,11.2 L22.6,11.2 L22.6,12.2 L19,12.2 Z M25.4,11.2 L29,11.2 L29,12.2 L25.4,12.2 Z" fill={VOID_GLOW} />
      {ln('M24,12.8 L24,19.6', 1, '#120e1a')}
      {dot(4, 14, 0.7, VOID_GLOW)}{dot(43, 40, 0.7, VOID_GLOW)}{dot(7, 6, 0.5, VOID_GLOW)}
    </>
  );
};

const voidling = () => {
  const skin = '#5e4890';
  return (
    <>
      {/* Hunched shadow on bent legs with long clawed arms. */}
      <path d="M17,34 Q14,40 16,45 L13.6,47.6 L20.6,47.6 L20.4,44 Q21,40 23,36 Z M31,34 Q34,40 32,45 L34.4,47.6 L27.4,47.6 L27.6,44 Q27,40 25,36 Z" fill={skin} {...S} />
      <path d="M12,22 Q24,14 36,22 Q38,32 32,37 Q24,40 16,37 Q10,32 12,22 Z" fill={skin} {...S} />
      {ln('M17,27 Q24,31 31,27 M18,32 Q24,35 30,32', 0.8, '#3a2860')}
      {both(<path d="M12.6,22.6 Q5,26 4.6,34 L8.4,34.6 Q9.4,29 14.6,27 Z" fill={skin} {...S} />)}
      {both(<path d="M4.6,34 L2.4,39.6 M6.2,34.6 L5.4,40.6 M8,34.6 L8.6,40" fill="none" stroke="#e8d8b8" strokeWidth={1.3} strokeLinecap="round" />)}
      {/* A low head with one great eye. */}
      <path d="M15,16 Q15,6 24,6 Q33,6 33,16 Q33,22 24,23 Q15,22 15,16 Z" fill={skin} {...S} />
      <ellipse cx="24" cy="14" rx="5" ry="4" fill="#f2e4ff" {...T} />
      <ellipse cx="24" cy="14" rx="1.6" ry="3.2" fill={INK} />
      <path d="M19.4,19 L28.6,19 L27.6,21 L20.4,21 Z" fill={INK} />
      {dot(6, 10, 0.7, VOID_GLOW)}{dot(42, 14, 0.6, VOID_GLOW)}
    </>
  );
};

const skrzat = () => {
  const skin = '#d8a878';
  const coat = '#8a5a30';
  const cap = '#c8382a';
  return (
    <>
      {/* Thin legs in cloth wrappings and bast shoes. */}
      <path d="M19,35 L22.4,35 L21.6,45 L18.6,45 Z M25.6,35 L29,35 L29.4,45 L26.4,45 Z" fill="#6a4a2a" {...S} />
      <path d="M16.4,47.6 L18.4,44.6 L22,44.6 L22.6,47.6 Z M25.4,47.6 L26,44.6 L29.6,44.6 L31.6,47.6 Z" fill={LEATHER_D} {...S} strokeWidth={1} />
      {/* Small dagger. */}
      <path d="M35.6,30.6 L40.4,22 L41.8,22.6 L37.4,31.4 Z" fill={METAL} {...T} />
      {/* A round little body in a patched coat, thin arms. */}
      <path d="M17,22 Q24,20 31,22 Q33,30 30,35.6 L18,35.6 Q15,30 17,22 Z" fill={coat} {...S} />
      {ln('M24,22.6 L24,35 M19,27 L21,27 M27,29 L29,29', 0.7, LEATHER_D)}
      <path d="M26,24 L29,24 L29,27 L26,27 Z" fill="#b8884a" {...T} />
      {both(<path d="M17,22.6 L12,29.6 L14.6,31.4 L18.4,26 Z" fill={coat} {...S} />)}
      {both(<circle cx="13.2" cy="30.8" r="1.9" fill={skin} {...S} strokeWidth={1} />)}
      {/* A big head: a long grey beard, big ears and a tall red cap. */}
      {both(<path d="M15,11 L8,9 Q9,14 15.4,16 Z" fill={skin} {...S} strokeWidth={1.1} />)}
      <circle cx="24" cy="12.4" r="8.6" fill={skin} {...S} />
      <path d="M14,6 Q16,3 24,3 Q32,3 34,6 L30,-0.4 Q24,-1.6 18,-0.4 Z" fill={cap} {...S} />
      <path d="M15.6,15 Q24,28 32.4,15 Q32,24 24,28.6 Q16,24 15.6,15 Z" fill="#d8d8d0" {...S} strokeWidth={1.1} />
      {ln('M20,20 L20.6,24 M24,21 L24,26 M28,20 L27.4,24', 0.6, '#9a9a90')}
      <ellipse cx="20.4" cy="11" rx="1.8" ry="1.6" fill="#fff" {...T} />
      <ellipse cx="27.6" cy="11" rx="1.8" ry="1.6" fill="#fff" {...T} />
      {dot(20.8, 11.2, 0.8, INK)}{dot(27.2, 11.2, 0.8, INK)}
      <path d="M22.6,13.4 Q24,15.4 25.4,13.4 Z" fill="#c8805a" {...T} />
    </>
  );
};

const stoneWarden = () => {
  const stone = '#8a8f98';
  const stoneD = '#5e636c';
  const rune = '#7af0ff';
  return (
    <>
      {/* Pillar legs. */}
      <path d="M14.6,36 L23,36 L23,47.6 L13.6,47.6 Z M25,36 L33.4,36 L34.4,47.6 L25,47.6 Z" fill={stoneD} {...S} />
      {ln('M15,41 L22.6,40.4 M25.4,40.4 L33.4,41.4', 0.8, INK, 0.6)}
      {/* A huge slab of a body, with a glowing rune. */}
      <path d="M10.6,20 L37.4,20 L36,37.6 L12,37.6 Z" fill={stone} {...S} />
      {ln('M12,28 L20,29 M30,24 L36.6,23.4 M14,33.6 L18,32.4', 0.8, INK, 0.5)}
      <path d="M21,23 L27,23 L24,26.6 Z M24,26.6 L24,33 M20.6,30 L27.4,30" fill="none" stroke={rune} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30,33 Q33,31.6 35.6,33.4 L35.4,36 L30.6,36 Z" fill="#5a8a4a" {...T} />
      {/* Boulder arms and great stone fists. */}
      {both(<path d="M10.6,20.4 L4,24 L4.6,32 L11.4,31 Z" fill={stoneD} {...S} />)}
      {both(<path d="M2,31 Q2,28.6 5,28.6 L11,28.6 Q13.6,28.6 13.6,31.4 L13,36.6 Q12.6,38.6 10,38.6 L4.6,38.6 Q2,38.6 2,36 Z" fill={stone} {...S} />)}
      {both(ln('M5,32.4 L10.6,32.4 M5,35.2 L10.6,35.2', 0.7, INK, 0.6))}
      {/* A small square head with glowing eyes. */}
      <path d="M16.6,5 L31.4,5 L32.4,20 L15.6,20 Z" fill={stone} {...S} />
      <path d="M17.6,5.4 L30.4,5.4 L29.6,8 L18.4,8 Z" fill="#5a8a4a" {...T} />
      <path d="M18.6,11 L22.6,11 L22.6,13.2 L18.6,13.2 Z M25.4,11 L29.4,11 L29.4,13.2 L25.4,13.2 Z" fill={rune} />
      {ln('M20,16.6 L28,16.6', 1.2)}
      {ln('M31,9 L29.4,13', 0.7, INK, 0.6)}
    </>
  );
};

/* ------------------------------------------------------------------------------------------ */
/* The dead                                                                                      */
/* ------------------------------------------------------------------------------------------ */

const kikimora = () => {
  const skin = '#9fb8a0';
  const moss = '#4a6a3c';
  const mossD = '#33502c';
  const hair = '#2f4a3a';
  return (
    <g opacity="0.96">
      {/* Long swamp-green hair hanging in wet strands. */}
      <path d="M15,7 Q6,10 5,24 Q4,34 8,42 Q10,34 12,30 Q11,38 14,44 Q16,34 16.6,24 Z M33,7 Q42,10 43,24 Q44,34 40,42 Q38,34 36,30 Q37,38 34,44 Q32,34 31.4,24 Z" fill={hair} {...S} strokeWidth={1.1} />
      {/* A gown of rotting rushes and moss, ragged at the hem, barefoot in the mire. */}
      <path d="M14,21 Q24,17.6 34,21 L37,40 L34,38 L32,45 L28.6,40.6 L26,46.6 L23,41 L20,46 L18,40 L14.6,44 L11,39 Z" fill={moss} {...S} />
      {ln('M18,25 L16.6,40 M24,23 L24,42 M30,25 L31.4,40', 0.8, mossD)}
      {ln('M13,41 Q16,44 19,41 M30,42 Q33,45 36,41', 0.8, '#6a8a56')}
      {/* Thin, bent arms with long claws, one holding a distaff. */}
      {both(<path d="M14,22 Q8,26 6.6,32 L9,33.4 Q11,28 15.4,26.6 Z" fill={skin} {...S} />)}
      {both(<path d="M6.6,32 L4.4,36 M7.8,33 L6.4,37.4 M9,33.4 L8.6,37.6" fill="none" stroke={INK} strokeWidth={0.9} strokeLinecap="round" />)}
      {ln('M41,46 L41,16', 1.6, WOOD)}
      <path d="M39,16 Q41,11 43,16 Z" fill="#c8c0a0" {...T} />
      {/* A pale, sunken face with glowing eyes and a hooked nose. */}
      <path d="M16.6,10 Q16.6,3 24,3 Q31.4,3 31.4,10 Q31.4,17.4 24,21 Q16.6,17.4 16.6,10 Z" fill={skin} {...S} />
      <path d="M16.4,9 Q18,3.4 24,3.4 Q30,3.4 31.6,9 Q28,6 24,6.4 Q20,6 16.4,9 Z" fill={hair} {...T} />
      <ellipse cx="20.8" cy="10.8" rx="1.8" ry="1.4" fill="#1e2a1c" />
      <ellipse cx="27.2" cy="10.8" rx="1.8" ry="1.4" fill="#1e2a1c" />
      {dot(20.8, 10.8, 0.7, '#e8ff70')}{dot(27.2, 10.8, 0.7, '#e8ff70')}
      {ln('M24,11.6 Q22.6,14.6 24.6,15', 0.8)}
      {ln('M20.6,17.4 Q24,19.4 27.4,17.4', 0.8)}
      {/* Drops of swamp water. */}
      {dot(9, 46, 0.8, '#7ab0c0')}{dot(37, 47, 0.8, '#7ab0c0')}
    </g>
  );
};

const mummyBody = (wrap: string, line: string) => (
  <>
    <path d="M16,36 L23,36 L22.6,47.6 L15.6,47.6 Z M25,36 L32,36 L32.4,47.6 L25.4,47.6 Z" fill={wrap} {...S} />
    {ln('M16,39.6 L22.8,41 M15.8,43.6 L22.6,44.6 M25.2,41 L32.2,39.6 M25.4,44.6 L32.4,43.6', 0.7, line)}
    <path d="M13,21 Q24,18 35,21 L34,37 L14,37 Z" fill={wrap} {...S} />
    {ln('M13.6,24.6 L34.4,26.4 M13.8,28.6 L34.2,27.4 M14,32 L34,33.6', 0.7, line)}
    {/* Arms reaching out. */}
    {both(<path d="M13,21.6 L3.6,25.6 L5.4,30.4 L14.6,27.4 Z" fill={wrap} {...S} />)}
    {both(ln('M6.6,24.8 L8.4,29.2 M10,23.4 L11.4,28.2', 0.7, line))}
    {both(<path d="M3.6,25.6 L0.8,24.4 M4,27.6 L0.6,27.6 M4.6,29.6 L1.4,30.8" fill="none" stroke={INK} strokeWidth={0.9} strokeLinecap="round" />)}
  </>
);

const strzyga = () => {
  const shroud = '#8a8a9a';
  const line = '#55556a';
  const skin = '#d8d0d4';
  return (
    <>
      {mummyBody(shroud, line)}
      {/* Long black hair, wild. */}
      <path d="M14,7 Q4,12 5,30 Q8,26 9,30 Q10,20 15,16 Z M34,7 Q44,12 43,30 Q40,26 39,30 Q38,20 33,16 Z" fill="#16121c" {...S} strokeWidth={1.1} />
      <path d="M16,12 Q16,3 24,3 Q32,3 32,12 Q32,18.6 24,21.4 Q16,18.6 16,12 Z" fill={skin} {...S} />
      <path d="M15.6,10 Q16.6,2.6 24,2.6 Q31.4,2.6 32.4,10 Q28,6 24,7 Q20,6 15.6,10 Z" fill="#16121c" {...T} />
      {dot(20.6, 11.4, 1.3, '#ff3a3a')}{dot(27.4, 11.4, 1.3, '#ff3a3a')}
      <path d="M19.6,16 Q24,19.6 28.4,16 L27,17.6 L25.8,16.6 L24,18.4 L22.2,16.6 L21,17.6 Z" fill={INK} />
      <path d="M21.2,16.4 L21.8,18.6 L22.4,16.6 M25.6,16.6 L26.2,18.6 L26.8,16.4" fill="#fff" />
      {/* Blood on the shroud. */}
      <path d="M21,28 Q22,31 21,34 M27,27 Q26,30 27.4,33" fill="none" stroke="#a02020" strokeWidth={1} strokeLinecap="round" />
    </>
  );
};

const koscej = () => {
  const bone = '#e4dccc';
  const boneD = '#a89c88';
  const robe = '#3a2a4a';
  return (
    <>
      {/* Sceptre topped with a black needle (his death hides in an egg, in a needle). */}
      {ln('M41,46 L41,8', 1.8, '#6a6a7a')}
      <path d="M41,2 L43,9 L39,9 Z" fill="#1a1a22" {...T} />
      {/* Bony legs under a ragged robe. */}
      <path d="M16,36 L23,36 L22.6,47.6 L15.6,47.6 Z M25,36 L32,36 L32.4,47.6 L25.4,47.6 Z" fill={bone} {...S} />
      {ln('M16.6,41 L22.4,41 M25.6,41 L31.4,41', 0.8, boneD)}
      {/* A torn cape that trails behind him in the draught of the crypt. */}
      <path d="M12,21 Q8,32 6.4,44 L10,42 L11.4,46.4 L14.6,40 Z" fill="#2a1c38" {...S} strokeWidth={1.1} />
      {lit('M12,21 Q24,17.6 36,21 L38,38 L33,36 L31,41 L27,36 L24,40 L21,36 L17,41 L15,36 L10,38 Z', robe, darker(robe, 0.4), -2.2, -0.8)}
      {ln('M12.6,24 Q11.6,31 11,36', 0.7, '#6a4a8a', 0.8)}
      {/* A plate of black iron on the chest (torso 2). */}
      <path d="M15,22.4 L33,22.4 L32,32 Q24,34.4 16,32 Z" fill="#4a4a5c" {...S} strokeWidth={1.1} />
      {ln('M24,22.6 L24,33 M16,27 Q24,29.6 32,27', 0.7, '#2a2a36')}
      {both(<path d="M12.6,21.6 L7.6,33 L11,34 L15,26 Z" fill={bone} {...S} />)}
      {both(<path d="M7.6,33.4 L5.6,37.4 M9,34 L8,38 M10.4,34.2 L10.4,38" fill="none" stroke={INK} strokeWidth={1} strokeLinecap="round" />)}
      <circle cx="41" cy="30" r="2.4" fill={bone} {...S} strokeWidth={1} />
      {/* A skull face with burning eyes under a spiked iron crown (head 2). */}
      {lit('M16.6,11 Q16.6,4 24,4 Q31.4,4 31.4,11 Q31.4,17.4 24,20.6 Q16.6,17.4 16.6,11 Z', bone, boneD, -1.6, -1)}
      {ln('M28.6,6 L27,9.4 L28.4,11.6', 0.6, boneD)}
      <circle cx="20.8" cy="11.6" r="2.7" fill="#7af0ff" opacity="0.22" /><circle cx="27.2" cy="11.6" r="2.7" fill="#7af0ff" opacity="0.22" />
      <path d="M19,10 L22.6,10 L22.4,13 L19.2,13 Z M25.4,10 L29,10 L28.8,13 L25.6,13 Z" fill="#1a1a22" />
      {dot(20.8, 11.6, 0.9, '#7af0ff')}{dot(27.2, 11.6, 0.9, '#7af0ff')}
      <path d="M23,14.4 L24,16 L25,14.4 Z" fill={INK} />
      {ln('M20.4,17.6 L27.6,17.6 M21.6,17 L21.6,19.2 M24,17 L24,19.6 M26.4,17 L26.4,19.2', 0.7, INK)}
      <path d="M15.6,8 L16.4,1 L19.6,5 L22,0 L24,4.6 L26,0 L28.4,5 L31.6,1 L32.4,8 Z" fill="#4a4a5c" {...S} strokeWidth={1.1} />
      {ln('M16,6.6 L32,6.6', 1.2, GOLD)}
      <path d="M23,6 L24,4.6 L25,6 L24,7.4 Z" fill="#c0392b" stroke={INK} strokeWidth="0.5" />
      {/* Cold soul-fire licking up from the sceptre. */}
      <path d="M41,8.4 Q39.2,6.4 40.6,4 Q41,5.6 42.4,4.2 Q43.4,6.4 41,8.4 Z" fill="#7af0ff" opacity="0.55" />
    </>
  );
};

const utopiec = () => {
  const skin = '#8fb0a0';
  const weed = '#3a6a3a';
  return (
    <>
      {/* Bloated body in sodden rags, sinking into dark water. */}
      <path d="M12,21 Q24,17 36,21 Q39,30 36,40 L12,40 Q9,30 12,21 Z" fill="#6a7a6a" {...S} />
      {ln('M17,24 L16,38 M24,22 L24,39 M31,24 L32,38', 0.7, '#44543f')}
      <path d="M8,40 Q12,37.6 16,40 Q20,42.4 24,40 Q28,37.6 32,40 Q36,42.4 40,40 L40,47.6 L8,47.6 Z" fill="#1f3e4e" {...S} />
      {ln('M11,43.6 Q14,42 17,43.6 M27,45 Q30,43.4 33,45', 0.8, '#6aa0b0')}
      {/* Long arms hanging, webbed and dripping, trailing weed. */}
      {both(<path d="M12,22 L6,33 L10.4,35 L15,27 Z" fill={skin} {...S} />)}
      {both(<path d="M6,33.4 L4.4,37.6 M7.8,34.4 L7,38.6 M9.6,35 L9.6,38.8" fill="none" stroke={INK} strokeWidth={1} strokeLinecap="round" />)}
      {both(<path d="M13,28 Q9,32 11,38 M15,30 Q13,34 15,38" fill="none" stroke={weed} strokeWidth={1.2} strokeLinecap="round" />)}
      {dot(10.6, 40, 0.7, '#7ac0d8')}{dot(37.2, 39, 0.7, '#7ac0d8')}
      {/* A bald, swollen head with a reed beard and white, dead eyes. */}
      <path d="M15.6,11 Q15.6,3 24,3 Q32.4,3 32.4,11 Q32.4,18 24,20.6 Q15.6,18 15.6,11 Z" fill={skin} {...S} />
      <path d="M18,3.6 Q20,0 22,3.2 M26,3 Q28,0.4 30,3.6" fill="none" stroke={weed} strokeWidth={1.2} strokeLinecap="round" />
      <path d="M17.4,15 Q24,26 30.6,15 Q30,22 24,25.4 Q18,22 17.4,15 Z" fill={weed} {...T} />
      {ln('M20,19 L19.6,23 M24,20 L24,25 M28,19 L28.4,23', 0.6, '#244a26')}
      <ellipse cx="20.4" cy="11.6" rx="1.8" ry="1.3" fill="#f4fbff" {...T} />
      <ellipse cx="27.6" cy="11.6" rx="1.8" ry="1.3" fill="#f4fbff" {...T} />
      {ln('M21.6,15.4 Q24,14.6 26.4,15.4', 0.8)}
    </>
  );
};

/* ------------------------------------------------------------------------------------------ */
/* Beast-folk                                                                                    */
/* ------------------------------------------------------------------------------------------ */

const leszy = () => {
  const bark = '#5a4630';
  const barkD = '#3a2c1c';
  const moss = '#4f7a3a';
  return (
    <>
      {/* A gnarled club of root. */}
      {ln('M40.6,46 L40.6,10', 3, barkD)}
      <path d="M36.6,12 Q36,5 40.6,4.6 Q45.6,5 45,12 Q44,17 40.6,17 Q37,17 36.6,12 Z" fill={bark} {...S} />
      {ln('M38,9 L43,9 M38.6,13 L42.6,13', 0.7, barkD)}
      {/* Root-like legs wrapped in moss. */}
      <path d="M15.6,36 L23,36 L22,44 L16,44 Z M25,36 L32.4,36 L32,44 L26,44 Z" fill={bark} {...S} />
      <path d="M15.6,43.6 L22.4,43.6 L24,47.6 L13,47.6 Z M25.6,43.6 L32.4,43.6 L35,47.6 L24,47.6 Z" fill={barkD} {...S} strokeWidth={1} />
      {ln('M16,38 Q19,40 22,38 M26,38 Q29,40 32,38', 0.9, moss)}
      {/* A huge chest of bark plates (torso 3). */}
      <path d="M10.6,21 Q24,17 37.4,21 L34.6,37 L13.4,37 Z" fill={bark} {...S} />
      <path d="M14,22.4 L34,22.4 L32.6,33 Q24,35.6 15.4,33 Z" fill="#7a6040" {...S} strokeWidth={1.1} />
      {ln('M24,22.6 L24,34 M15,27.6 Q24,30 33,27.6', 0.8, barkD)}
      {ln('M13.6,35 L34.4,35', 2.4, moss)}
      {both(<path d="M10.6,21.6 L5.6,33 L11,34.6 L14.4,26 Z" fill={bark} {...S} />)}
      {both(<circle cx="8.2" cy="34.4" r="2.8" fill={barkD} {...S} strokeWidth={1.1} />)}
      <circle cx="40.6" cy="30" r="2.8" fill={barkD} {...S} strokeWidth={1.1} />
      {/* Wide antlers, a crown of leaves (head 2) and a moss beard. */}
      {both(<path d="M17,8 Q9,9 7,1 M12.6,6.4 Q8,6 6,10 M10.6,4.6 Q8,2 8.6,-0.4" fill="none" stroke="#c8b890" strokeWidth={1.8} strokeLinecap="round" />)}
      <path d="M16.4,9 Q16.4,3 24,3 Q31.6,3 31.6,9 L30.6,15 L17.4,15 Z" fill={bark} {...S} />
      <path d="M16.6,6.6 Q24,2.6 31.4,6.6 L31.2,9.4 Q24,6 16.8,9.4 Z" fill={moss} {...S} strokeWidth={1} />
      {ln('M19,6 L18,3.6 M24,5 L24,2.4 M29,6 L30,3.6', 1.2, '#7ab048')}
      <path d="M17.6,14 L30.4,14 Q31,22 24,25 Q17,22 17.6,14 Z" fill={moss} {...S} />
      {ln('M21,17 L20.6,21 M24,18 L24,23 M27,17 L27.4,21', 0.6, '#3a5a2a')}
      {dot(21.4, 11.4, 1.1, '#9aff5a')}{dot(26.6, 11.4, 1.1, '#9aff5a')}
    </>
  );
};

const wilkolak = () => {
  const fur = '#8a6a4a';
  const furD = '#5a4430';
  return (
    <>
      {/* Notched, rusty sword. */}
      <path d="M37.4,33.6 L43,13.6 L45.2,13.8 L39.6,34.6 Z" fill="#a8a092" {...T} />
      <path d="M42,19 L43.6,19.6 L42.6,21 Z" fill={INK} />
      {ln('M35.6,32.8 L41.6,35.4', 2, '#3a2a20')}
      {/* Goat legs with hooves, wrapped in leather (all 1). */}
      <path d="M16.6,36 L22.6,36 Q24,40.6 21,42.4 L21.6,45 L17.4,45 L17.8,42 Q15,39.6 16.6,36 Z M25.4,36 L31.4,36 Q33,39.6 30.2,42 L30.6,45 L26.4,45 L27,42.4 Q24,40.6 25.4,36 Z" fill={furD} {...S} />
      <path d="M16.2,37 L23,37 L22.6,39.6 L16,39.6 Z M25,37 L31.8,37 L32,39.6 L25.4,39.6 Z" fill={LEATHER} {...T} />
      <path d="M16.6,44.6 L22,44.6 L22.2,47.6 L16,47.6 Z M26,44.6 L31.4,44.6 L32,47.6 L25.8,47.6 Z" fill={INK} />
      {/* Shaggy body with a leather strap and bracers. */}
      <path d="M12.6,21 Q24,17.6 35.4,21 L34,37 L14,37 Z" fill={fur} {...S} />
      {ln('M16,25 L17,27.6 M21,24 L21.6,26.6 M29,25 L28.4,27.6 M18,31 L19,33.4 M27,31 L26.6,33.6', 0.7, furD)}
      {ln('M14,22 L34,34', 3, LEATHER)}
      {both(<path d="M12.6,21.5 L7.6,33 L12.2,34.6 L15.2,26 Z" fill={fur} {...S} />)}
      {both(<path d="M8.8,28.2 L13.6,29.8 L12.4,33 L7.6,31.4 Z" fill={LEATHER} {...T} />)}
      {both(<circle cx="9.8" cy="34.6" r="2.4" fill={furD} {...S} strokeWidth={1.1} />)}
      {/* Wolf head: pointed ears, a long snout, fangs and glowing eyes. */}
      {both(<path d="M17.8,8 L14.4,0.6 L22,5 Z" fill={furD} {...S} strokeWidth={1.1} />)}
      <path d="M17.4,9 Q17.4,3.4 24,3.4 Q30.6,3.4 30.6,9 L29.6,15 Q28,19 24,19.6 Q20,19 18.4,15 Z" fill={fur} {...S} />
      <path d="M20,14 L28,14 L26.6,23 Q24,25 21.4,23 Z" fill="#b8a080" {...S} strokeWidth={1.1} />
      <path d="M22.2,22.8 L23,26 L23.8,23.2 M24.4,23.2 L25.2,26 L25.8,22.8" fill="#fff" {...T} />
      <ellipse cx="24" cy="15.2" rx="1.4" ry="1" fill={INK} />
      <path d="M19.4,9.8 L22.8,11.2 L19.8,12.4 Z M28.6,9.8 L25.2,11.2 L28.2,12.4 Z" fill="#ffd040" {...T} />
    </>
  );
};

/* ------------------------------------------------------------------------------------------ */
/* Beasts (head on the left, body to the right)                                                  */
/* ------------------------------------------------------------------------------------------ */

/** Four slim legs under a beast's body. */
const fourLegs = (fill: string, paw = fill) => (
  <>
    {[[7, 30], [14, 30.6], [31, 30.6], [38, 30]].map(([x, y], i) => (
      <path key={i} d={`M${x},${y} L${x! + 4.6},${y} L${x! + 4},${y! + 12} L${x! + 0.6},${y! + 12} Z`} fill={fill} {...S} />
    ))}
    {[[6.6, 42], [13.6, 42.6], [30.6, 42.6], [37.6, 42]].map(([x, y], i) => (
      <path key={i} d={`M${x},${y} L${x! + 5.6},${y} L${x! + 6},${y! + 2.4} L${x! - 0.6},${y! + 2.4} Z`} fill={paw} {...S} strokeWidth={1} />
    ))}
  </>
);

const wolf = () => {
  const fur = '#7d8088';
  const light = '#b8bcc4';
  return (
    <>
      {/* Bushy tail. */}
      <path d="M43,15 Q49,18 47.4,28 Q46,31 44.6,27 Q44.6,21 40.6,18 Z" fill={fur} {...S} />
      {fourLegs(fur, '#5a5e66')}
      {/* Raised hackles along the spine. */}
      <path d="M13,16 L15,11 L17,14.4 L19.6,9.6 L21.8,13 L24.6,8.8 L27,12.4 L30,8.6 L32,12 L35,9.6 L36.6,12.6 L40,11.4 Q44,12.4 45,18 Z" fill={darker(fur, 0.15)} {...S} />
      {lit('M12,16 Q22,10 36,12 Q45,13 45,20 Q45,28 38,31 L16,32 Q10,30 10,23 Z', fur, darker(fur, 0.32), -2.6, -1.4)}
      {ln('M13.4,15.6 Q22,10.6 35,12.6', 0.9, light, 0.8)}
      <path d="M16,28 Q26,33 36,29 L36,31.4 L16.6,32 Z" fill={light} />
      {ln('M20,22 L23,24 M26,21 L29,23.4 M32,22 L35,24.6 M38,19 L41,21.4 M16,24 L18.6,26', 0.7, '#5a5e66', 0.9)}
      {ln('M44.6,13 Q46.4,16 44.4,20', 0.6, '#5a5e66', 0.7)}
      {ln('M18,15 L20,18 M24,13 L25.6,16.4 M30,13 L31,16.6', 0.8, '#5a5e66')}
      {/* Head with pricked ears, a yellow eye and bared fangs. */}
      <path d="M8,6 L9.6,0.6 L12.6,6 Z M12.6,6 L15,1 L16.4,7.4 Z" fill={fur} {...S} strokeWidth={1.1} />
      <path d="M17,10 Q16,4 10,5 Q6,6 5,10 L0.6,13.4 Q0.4,16.4 3,17 L7,18.4 Q12,20.6 16.6,17.6 Z" fill={fur} {...S} />
      <path d="M1,15.4 L7,16.4 L6,18.2 L2.4,17.4 Z" fill={light} />
      <path d="M0.6,13.4 L2.6,12.6 L2.8,14.4 Z" fill={INK} />
      <path d="M2.4,16 L3,17.6 L3.6,16.2 M5,16.4 L5.6,18 L6.2,16.6" fill="#fff" stroke={INK} strokeWidth={0.4} />
      <circle cx="9" cy="10.4" r="2.4" fill="#ffd040" opacity="0.14" />
      <path d="M7.4,9.8 L10.6,9.4 L9.4,11.2 Z" fill="#ffd040" {...T} />
      {ln('M2.8,17.6 Q2.6,20 3.4,21', 0.6, '#9ad0e8', 0.9)}
      {ln('M9,6.4 L12,5.2 M12,13 L14.4,14.6 M11,15 L13.6,15.8', 0.7, '#5a5e66', 0.9)}
    </>
  );
};

const steppeDog = () => {
  const fur = '#c89a5a';
  const light = '#ecd2a2';
  return (
    <>
      {/* Tail curled up over the back. */}
      {ln('M42,16 Q47,10 44,6 Q41,5 41,8', 2.6, fur)}
      {fourLegs(fur, '#8a6438')}
      <path d="M12,17 Q22,12 36,14 Q44,15 44,21 Q44,28 37,31 L16,32 Q10,30 10.4,24 Z" fill={fur} {...S} />
      <path d="M26,15 Q30,18 34,15.4 M30,23 Q34,24 36,21" fill="none" stroke="#8a6438" strokeWidth={0.9} strokeLinecap="round" />
      <ellipse cx="33" cy="20" rx="3" ry="2.2" fill="#8a6438" />
      {/* Red collar, floppy ear, tongue out. */}
      <path d="M12.4,15 L16.6,15.6 L16.4,23 L12,22.6 Z" fill="#b83a2a" {...T} />
      {dot(14.4, 23.4, 0.9, GOLD)}
      <path d="M15,11 Q14,5 9,5.6 Q5,6.4 4.6,10.6 L1,12.6 Q0.6,15.6 3,16.2 L7,17.6 Q12,19 15,16 Z" fill={fur} {...S} />
      <path d="M1.4,14.6 L7.4,15.4 L6.6,17.2 L2.6,16.6 Z" fill={light} />
      <path d="M10,6.6 Q14,6 13.4,13 Q11,12.4 10.4,9 Z" fill="#8a6438" {...S} strokeWidth={1} />
      <path d="M1,12.6 L2.8,12 L2.8,13.6 Z" fill={INK} />
      <path d="M3.6,16.6 Q3.6,20.6 5.6,20 Q6.4,18.6 5.8,16.8 Z" fill="#e8607a" {...T} />
      {dot(7.6, 10, 1, INK)}
    </>
  );
};

const bear = () => {
  const fur = '#5e3c24';
  const light = '#a8784a';
  return (
    <>
      {/* Thick legs with pale claws. */}
      {[[5, 29], [13, 30], [30, 30], [38, 29]].map(([x, y], i) => (
        <path key={i} d={`M${x},${y} L${x! + 7},${y} L${x! + 6.6},${y! + 13.6} L${x! + 0.2},${y! + 13.6} Z`} fill={fur} {...S} />
      ))}
      {[5, 13, 30, 38].map((x, i) => <path key={i} d={`M${x + 1},${43.4 + (i % 3 ? -1 : 0)} l-0.6,1.8 M${x + 3.4},${43.4 + (i % 3 ? -1 : 0)} l-0.4,1.8 M${x + 5.8},${43.4 + (i % 3 ? -1 : 0)} l-0.2,1.8`} fill="none" stroke="#e8d8b8" strokeWidth={1} strokeLinecap="round" />)}
      {/* Heavy body with a shoulder hump. */}
      <path d="M10,18 Q14,8 26,9 Q36,10 44,14 Q48,20 46,27 Q44,32 38,32.6 L12,32.6 Q6,30 8,22 Z" fill={fur} {...S} />
      {ln('M20,13 Q24,11.6 28,12.4 M33,16 Q37,16 40,18', 0.8, '#3a2414')}
      {/* Round ears, a pale snout. */}
      <circle cx="12.4" cy="5.6" r="2.4" fill={fur} {...S} strokeWidth={1.1} />
      <circle cx="5.4" cy="6" r="2.2" fill={fur} {...S} strokeWidth={1.1} />
      <path d="M16,10 Q14,4 8.6,4.6 Q3.6,5.4 3.4,10 L0.6,13 Q0.6,17.6 4,18.6 Q10,20.6 15.6,17 Z" fill={fur} {...S} />
      <path d="M0.8,13 Q1,17.4 4.4,18 Q7.4,17.6 7.4,14 Q6.6,11.6 3.4,11.4 Z" fill={light} {...T} />
      <ellipse cx="1.8" cy="12.8" rx="1.4" ry="1" fill={INK} />
      {dot(7.4, 9.6, 1, INK)}
      {ln('M3,16.4 Q5,17 6.4,15.8', 0.7)}
    </>
  );
};

const bies = () => {
  const fur = '#3a2e2a';
  const furL = '#5a4a40';
  const horn = '#e8d8b8';
  return (
    <>
      {/* Goat legs ending in cloven hooves. */}
      <path d="M15.6,36 L23,36 L21.4,42 L18,42 Z M25,36 L32.4,36 L30,42 L26.6,42 Z" fill={fur} {...S} />
      <path d="M18,41.6 L21.6,41.6 L23,47.6 L19.6,47.6 L17.6,47.6 Z M26.4,41.6 L30,41.6 L30.6,47.6 L27,47.6 L25.4,47.6 Z" fill={INK} />
      {ln('M19.8,42 L19.8,47.4 M28.2,42 L28.2,47.4', 0.6, '#6a5a4a')}
      {/* Shaggy, broad body with a thin tail. */}
      <path d="M11,22 Q24,17 37,22 L35,37 L13,37 Z" fill={fur} {...S} />
      {ln('M14,26 L12.6,30 M18,24 L17,30 M24,23 L24,31 M30,24 L31,30 M34,26 L35.4,30', 0.8, furL)}
      {ln('M34,36 Q40,38 41.6,44', 1, fur)}
      {/* Long arms with black claws. */}
      {both(<path d="M11,22.6 L5.6,34 L10,36 L14.4,27 Z" fill={fur} {...S} />)}
      {both(<path d="M5.6,34 L3.4,37.4 M7.4,35 L6,38.6 M9,35.6 L8.6,39" fill="none" stroke={INK} strokeWidth={1} strokeLinecap="round" />)}
      {/* Horned head with pointed ears, a goat beard and burning eyes. */}
      {both(<path d="M17,9 Q10,8 7,1 Q5.6,9 10.6,12.4 Q14,13.6 17,13 Z" fill={horn} {...S} strokeWidth={1.1} />)}
      {both(<path d="M17,12 L11.4,13.6 L16.4,16 Z" fill={fur} {...S} strokeWidth={1} />)}
      <path d="M16.6,9 Q16.6,3 24,3 Q31.4,3 31.4,9 L30.4,16 L17.6,16 Z" fill={fur} {...S} />
      <path d="M18.4,15 L29.6,15 Q31,20 24,22.6 Q17,20 18.4,15 Z" fill={furL} {...S} />
      {ln('M20,10 L22.6,11.4 M28,10 L25.4,11.4', 0.8)}
      {dot(21.4, 12, 1, '#ff6a2a')}{dot(26.6, 12, 1, '#ff6a2a')}
      {dot(22.6, 17, 0.7, INK)}{dot(25.4, 17, 0.7, INK)}
      {ln('M20.6,20 Q24,23.4 27.4,20', 0.8)}
    </>
  );
};

/** Eight bent spider legs: the front four under the head end, the back four under the abdomen. */
const spiderLegs = (fill: string) => (
  <>
    {['M10,22 Q4,24 3,32 L4.6,44', 'M13,24 Q9,28 9.6,34 L11,44', 'M17,24 Q16,30 17.6,36 L18.4,44', 'M20,22 Q22,28 25,32 L27.6,40',
      'M22,22 Q30,26 31,34 L30.4,44', 'M25,21 Q36,24 37,34 L38,44', 'M26,19 Q42,18 44,30 L45.6,40', 'M24,18 Q40,10 46,20 L47.4,28'].map((d, i) => (
      <path key={i} d={d} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    ))}
    {['M10,22 Q4,24 3,32 L4.6,44', 'M13,24 Q9,28 9.6,34 L11,44', 'M17,24 Q16,30 17.6,36 L18.4,44', 'M20,22 Q22,28 25,32 L27.6,40',
      'M22,22 Q30,26 31,34 L30.4,44', 'M25,21 Q36,24 37,34 L38,44', 'M26,19 Q42,18 44,30 L45.6,40', 'M24,18 Q40,10 46,20 L47.4,28'].map((d, i) => (
      <path key={i} d={d} fill="none" stroke={fill} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    ))}
  </>
);

const giantSpider = () => {
  const body = '#4a3a30';
  return (
    <>
      {spiderLegs('#6a5444')}
      {/* Big hairy abdomen. */}
      <ellipse cx="33" cy="20" rx="13.4" ry="10.6" fill={body} {...S} />
      {ln('M24,14 L22.6,12.6 M30,10.6 L29.4,8.8 M37,10.6 L37.6,8.8 M44,15 L45.6,13.6 M45.6,22 L47.4,22.4 M42,28.6 L43.4,30', 1, INK)}
      <path d="M28,14 L33,17 L38,14 M28,20 L33,23 L38,20" fill="none" stroke="#8a6a50" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
      {/* Head with a cluster of red eyes and fangs. */}
      <ellipse cx="16" cy="19.6" rx="6" ry="5" fill={body} {...S} />
      <circle cx="7.6" cy="15.6" r="6.6" fill={body} {...S} />
      {dot(4.6, 13.4, 1.3, '#ff3a3a')}{dot(8, 12, 1.3, '#ff3a3a')}{dot(3.4, 16.4, 0.8, '#ff3a3a')}{dot(6.4, 15.8, 0.8, '#ff3a3a')}{dot(9.6, 15, 0.8, '#ff3a3a')}
      <path d="M3.4,20 Q2.4,23.6 4.4,24.4 L5,21 Z M7.6,21 Q7.6,24.6 9.6,24.6 L9,21 Z" fill="#e8d8b8" {...T} />
    </>
  );
};

const spiderQueen = () => {
  const body = '#3a2048';
  return (
    <>
      {spiderLegs('#5a3470')}
      {/* Abdomen with a red hourglass and a stinger. */}
      <path d="M44.6,25 L48,31.6 L42.6,28.6 Z" fill="#e8d8b8" {...S} strokeWidth={1} />
      <ellipse cx="33" cy="20" rx="13.4" ry="10.6" fill={body} {...S} />
      <path d="M30,13 L36,13 L33,19 L36,25 L30,25 L33,19 Z" fill="#d82a3a" {...T} />
      {ln('M22,15 Q24,10 30,9', 0.8, '#8a5aa8')}
      {/* Crowned head with violet eyes. */}
      <ellipse cx="16" cy="19.6" rx="6" ry="5" fill={body} {...S} />
      <circle cx="7.6" cy="15.6" r="6.6" fill={body} {...S} />
      <path d="M2.4,10.6 L2,4.6 L4.6,7.6 L7.4,3.2 L9.4,7.4 L12.4,4.8 L12.4,10.6 Q7.4,8.6 2.4,10.6 Z" fill={GOLD} {...S} strokeWidth={1} />
      {dot(7.4, 6.6, 0.8, '#d82a3a')}
      {dot(4.6, 14, 1.3, '#d6a0ff')}{dot(8.2, 13.2, 1.3, '#d6a0ff')}{dot(3.4, 17, 0.8, '#d6a0ff')}{dot(6.6, 16.6, 0.8, '#d6a0ff')}{dot(9.8, 16, 0.8, '#d6a0ff')}
      <path d="M3.4,20 Q2.4,23.6 4.4,24.4 L5,21 Z M7.6,21 Q7.6,24.6 9.6,24.6 L9,21 Z" fill="#e8d8b8" {...T} />
    </>
  );
};

const raven = () => {
  const black = '#363644';
  const sheen = '#7a8ac0';
  return (
    <>
      {/* Thin legs with talons. */}
      {ln('M14,28 L12,40 M12,40 L8.6,43.6 M12,40 L12,44 M12,40 L15,43.4', 1.3)}
      {ln('M34,28 L36,40 M36,40 L32.6,43.4 M36,40 L36,44 M36,40 L39.4,43.6', 1.3)}
      {/* Tail feathers. */}
      <path d="M38,22 L48,26 L47,29 L48,32 L38,28 Z" fill={black} {...S} />
      {/* Body and a wing raised to strike. */}
      <path d="M12,18 Q20,12 32,14 Q42,17 42,24 Q40,30 30,30.6 L18,30 Q10,28 10,23 Z" fill={black} {...S} />
      <path d="M20,18 Q24,4 34,0.8 Q46,1 47.4,6 Q42,6 43.4,10 Q38,9.4 39.6,14 Q34,13 34,18 Q26,22 20,18 Z" fill={black} {...S} />
      {ln('M24,16 Q28,8 36,4 M29,17 Q33,11 40,8', 0.8, sheen)}
      {ln('M16,22 Q24,26 34,24', 0.8, sheen)}
      {/* Head and heavy beak. */}
      <circle cx="11" cy="14" r="6" fill={black} {...S} />
      <path d="M6,12 L-0.4,15.6 L6,17.4 Q7.6,15 6,12 Z" fill="#3a3a44" {...S} strokeWidth={1.1} />
      {ln('M0.6,15.6 L6.4,15', 0.6, '#888')}
      <circle cx="10.4" cy="12.6" r="1.3" fill="#ffd040" />
      {dot(10.6, 12.6, 0.6, INK)}
    </>
  );
};

const zmij = () => {
  const scale = '#4a7a3a';
  const scaleD = '#2e5226';
  const belly = '#c8b068';
  return (
    <>
      {/* A long spiked tail curling up behind. */}
      <path d="M44,24 Q52,22 49,12 Q47,8 42,10" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
      <path d="M44,24 Q52,22 49,12 Q47,8 42,10" fill="none" stroke={scale} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M41,10 L39,6.6 L44,8.6 Z" fill={scaleD} {...T} />
      {fourLegs(scale, scaleD)}
      {/* Scaled body, a pale belly, a leathery wing and a spiny ridge. */}
      <path d="M12,17 Q24,12 38,14 Q45,16 45,22 Q44,29 37,31 L16,31.6 Q10,30 10,24 Z" fill={scale} {...S} />
      <path d="M14,26 Q26,31 40,27 Q38,31.4 34,31.4 L16,31.6 Q12,30 14,26 Z" fill={belly} {...T} />
      {ln('M20,18 L19,14.6 M26,16 L25.6,12.6 M32,16 L32.4,12.6 M38,18 L39.4,15', 1.6, scaleD)}
      <path d="M20,16 Q20,4 31,1.6 Q31,6 35,6.6 Q33,10 37,11.4 Q34,14.6 36,17 Q28,20 20,16 Z" fill="#7a3a2a" {...S} strokeWidth={1.1} />
      {ln('M21,15 L30,3 M23,16 L34,7 M27,17.6 L36,12', 0.7, '#4a1a12')}
      {/* A horned dragon head, jaws open, breathing fire to the left. */}
      <path d="M17.6,14 Q18,6 10.6,6 Q4,6.6 2.6,12 Q2,18 8,19.6 Q17,20.6 17.6,14 Z" fill={scale} {...S} />
      <path d="M15,7 L16.4,1.6 L18.6,7.4 Z M11,6.4 L10.6,1.4 L14,5.6 Z" fill="#e8d8b8" {...T} />
      <path d="M2.6,14.6 L0.4,16 L2.8,17.6 Z" fill="#c8b068" {...T} />
      <path d="M0.4,16 Q-3,14 0,11.6 Q-2.4,17 0.6,21 Q-0.4,18.6 2.6,17.6 Z" fill="#ff9a2a" {...T} />
      {dot(9, 11, 1.4, '#ffe040')}{dot(9, 11, 0.5, INK)}
      {ln('M4,16.4 L9,17.4', 0.7, INK)}
      <path d="M4.4,16.8 L5,18.2 L5.8,17 M7,17.4 L7.6,18.8 L8.4,17.6" fill="#fff" {...T} />
    </>
  );
};

/** The drawing of each foe, by enemy id. */
const PORTRAIT: Record<string, () => ReactNode> = {
  babaJaga, bandit, nomadWarrior: nomad, caravanDriver, sunbornHeroine, caravanGuard,
  biesiatko, licho, czernobog, voidling, skrzat, stoneWarden,
  kikimora, strzyga, koscej, utopiec,
  leszy, wilkolak,
  wolf, steppeDog, bear, bies, giantSpider, spiderQueen, raven, zmij,
};

/** Foes of the beast kind that stand upright like people, so their figure uses the biped body. */
const UPRIGHT = new Set(['leszy', 'wilkolak', 'bies']);

/** Whether the foe's figure has four legs (front legs take the arm rolls). */
export const fourLegged = (enemy: string | undefined, kind: EnemyKind) => kind === 'beast' && !UPRIGHT.has(enemy ?? '');

export const hasPortrait = (enemy: string) => enemy in PORTRAIT;

/* ------------------------------------------------------------------------------------------ */
/* Fallback: one drawing per kind, for a foe with no portrait of its own                         */
/* ------------------------------------------------------------------------------------------ */

const KIND_ART: Record<EnemyKind, () => ReactNode> = {
  beast: wolf,
  demon: biesiatko,
  thug: bandit,
  wraith: strzyga,
  human: caravanDriver,
};

export function FoeArt({ enemy, kind, size = 48 }: { enemy?: string; kind?: EnemyKind; size?: number }) {
  const draw = (enemy && PORTRAIT[enemy]) || KIND_ART[kind ?? (enemy ? ENEMIES[enemy]?.kind : undefined) ?? 'thug'];
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="foe-art" overflow="visible">
      <ellipse cx="24" cy={fourLegged(enemy, kind ?? (enemy ? ENEMIES[enemy]?.kind : undefined) ?? 'thug') ? 45 : 47.2} rx={fourLegged(enemy, kind ?? (enemy ? ENEMIES[enemy]?.kind : undefined) ?? 'thug') ? 21 : 14} ry="2" fill={INK} opacity="0.24" />
      {draw()}
    </svg>
  );
}
