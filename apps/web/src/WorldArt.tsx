import { useId, type ReactNode } from 'react';
import { WORLD_LOCATIONS, WORLD_SCENES, type SceneArt } from '@hp/content';
import { Atmosphere as Air, Backdrop as Sky, type Landmark as Land, type Motif } from './world-art/backdrop';
import { HORIZON as H2, seedOf as seedKey } from './world-art/kit';
import { LANDMARKS as NOMAD_LANDMARKS, MOTIFS as NOMAD_MOTIFS } from './world-art/nomads';
import { LANDMARKS as MYRMID_LANDMARKS, MOTIFS as MYRMID_MOTIFS } from './world-art/myrmids';
import { LANDMARKS as HUMAN_LANDMARKS, MOTIFS as HUMAN_MOTIFS } from './world-art/humans';
import { LANDMARKS as SUNBORN_LANDMARKS, MOTIFS as SUNBORN_MOTIFS } from './world-art/sunborn';
import { LANDMARKS as KEEPER_LANDMARKS, MOTIFS as KEEPER_MOTIFS } from './world-art/keepers';
import { LANDMARKS as FLINT_LANDMARKS, MOTIFS as FLINT_MOTIFS } from './world-art/flintborn';

/** Places and scenes already drawn in the art-print style (Jacob 2026-12-10), land by land. */
const NEW_LANDMARKS: Record<string, Land> = { ...NOMAD_LANDMARKS, ...MYRMID_LANDMARKS, ...HUMAN_LANDMARKS, ...SUNBORN_LANDMARKS, ...KEEPER_LANDMARKS, ...FLINT_LANDMARKS };
const NEW_MOTIFS: Record<string, Motif> = { ...NOMAD_MOTIFS, ...MYRMID_MOTIFS, ...HUMAN_MOTIFS, ...SUNBORN_MOTIFS, ...KEEPER_MOTIFS, ...FLINT_MOTIFS };

/**
 * Pictures of the fixed world (Jacob, 2026-11-29): a simple flat picture above each location's scenes and one for
 * each scene. Still SVG with a few gradients for light and distance (Jacob 2026-11-29: less plain, prettier), no
 * filters and no animation, light enough for a phone.
 *
 * To change a picture: a location names its backdrop and landmark by `art` (its own key by default) and a scene
 * names the figure drawn in front by `art` (its kind: talk, search, trial…). Both live in content/world.ts, so a
 * rewritten story only picks a key; a new drawing is one more entry in LANDMARK or FIGURE below.
 */

const INK = '#1a1424';
/** Point lists typed as pairs. */
const P = (a: [number, number][]) => a;
const line = { stroke: INK, strokeWidth: 0.7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/* ------------------------------------------------------------------------------------------ */
/* Backdrops: a graded sky with its light, clouds or stars, two ridges fading into the distance, */
/* and graded ground. Gradients are cheap still fills, so a phone draws them once like any other. */
/* ------------------------------------------------------------------------------------------ */

type Back = {
  sky: [string, string];
  ground: string;
  far?: string;
  night?: boolean;
  water?: boolean;
  under?: boolean;
  /** Indoors: the sky is a wall, so no clouds, light or ridges. */
  indoor?: boolean;
  /** Where the light comes from (sun, moon or lamp), in picture units; none for an even sky. */
  light?: [number, number];
  /** The light's colour. */
  glow?: string;
  /** Soft clouds in a day sky. */
  clouds?: boolean;
};

const B = {
  steppe: { sky: ['#7fb4d4', '#e4ecd4'], ground: '#a8a44e', far: '#8e9a4a', light: [130, 14], clouds: true },
  snow: { sky: ['#9bb2c6', '#eef2f4'], ground: '#eef2f6', far: '#c7d3de', clouds: true },
  aurora: { sky: ['#0c1a2e', '#2a5a72'], ground: '#dfe7ee', far: '#9fb4c6', night: true, light: [120, 10], glow: '#9ef0c8' },
  meadow: { sky: ['#7fb6d8', '#e6eedc'], ground: '#6f8f42', far: '#5d7c3a', light: [24, 12], clouds: true },
  pine: { sky: ['#7aa8bc', '#dce8dc'], ground: '#4d6a3a', far: '#3f5a34', light: [140, 10], clouds: true },
  rock: { sky: ['#7e8aa0', '#d2d4d8'], ground: '#6a6460', far: '#58524f', clouds: true },
  sea: { sky: ['#6cb2d6', '#e4f2f2'], ground: '#2f7aa6', far: '#4a95bb', water: true, light: [138, 12], clouds: true },
  deep: { sky: ['#0e3450', '#2f86a8'], ground: '#c8b27a', under: true, light: [80, -6], glow: '#bfefff' },
  dusk: { sky: ['#2c2c5a', '#f0a868'], ground: '#2f6a90', far: '#4a86a6', water: true, light: [128, 40], glow: '#ffc890' },
  city: { sky: ['#86b2d0', '#f0ead8'], ground: '#8c846a', far: '#78705a', light: [132, 12], clouds: true },
  gold: { sky: ['#82bada', '#f8e6b0'], ground: '#c9b04e', far: '#b39c42', light: [22, 14], glow: '#fff0b0' },
  desert: { sky: ['#e0b070', '#fbecc4'], ground: '#dcb46a', far: '#c99c52', light: [60, 10], glow: '#fff4c8' },
  river: { sky: ['#8cc2d4', '#f0e6c4'], ground: '#c2a25e', far: '#a88a4e', light: [130, 12], clouds: true },
  canyon: { sky: ['#d89060', '#f8dcb4'], ground: '#b8643a', far: '#9c5232', light: [134, 30], glow: '#ffd8a0' },
  jungle: { sky: ['#7cb894', '#e0ecc8'], ground: '#2f6a32', far: '#285a2c', light: [140, 8], glow: '#f4ffc8' },
  night: { sky: ['#0c0e26', '#34346a'], ground: '#4a4458', far: '#3a3448', night: true, light: [128, 14], glow: '#f4f2d8' },
  forest: { sky: ['#8ebca4', '#e6eed4'], ground: '#3e6a36', far: '#335a30', light: [30, 8], glow: '#fff6c8', clouds: true },
  grove: { sky: ['#0e1a26', '#30525c'], ground: '#2c4a3a', far: '#243c30', night: true, light: [130, 12], glow: '#c8fff0' },
  mountain: { sky: ['#7890aa', '#dfe4ea'], ground: '#5e6470', far: '#4e5462', light: [140, 12], clouds: true },
  hall: { sky: ['#1e140f', '#4e3626'], ground: '#5a4232', far: '#4a3628', indoor: true, light: [56, 44], glow: '#ffb860' },
  cave: { sky: ['#141016', '#3a3036'], ground: '#4a4246', far: '#3a3438', indoor: true, light: [40, 40], glow: '#ff9a50' },
} satisfies Record<string, Back>;

const HORIZON = 46;

/** Mixes two #rrggbb colours: t = 0 gives a, 1 gives b. */
function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i]! - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

const STARS: [number, number, number][] = [[14, 8, 0.7], [36, 14, 0.5], [58, 6, 0.8], [88, 11, 0.5], [104, 4, 0.6], [118, 7, 0.9], [146, 15, 0.6], [130, 24, 0.4], [24, 24, 0.5], [70, 20, 0.4], [152, 4, 0.5], [6, 16, 0.4], [96, 26, 0.4], [46, 28, 0.35]];

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.85}>
      <ellipse cx={0} cy={1.4} rx={13} ry={2.6} fill="#ffffff" opacity={0.55} />
      <ellipse cx={-5} cy={-0.4} rx={6} ry={3.6} fill="#ffffff" opacity={0.8} />
      <ellipse cx={2} cy={-1.8} rx={6.5} ry={4.4} fill="#ffffff" opacity={0.85} />
      <ellipse cx={8} cy={0} rx={4.6} ry={3} fill="#ffffff" opacity={0.75} />
    </g>
  );
}

/** The sky, its light, the distance and the ground; everything behind the landmark. */
function Backdrop({ b, id }: { b: Back; id: string }) {
  const haze = b.sky[1];
  const ridge1 = b.far ? mix(b.far, haze, 0.62) : undefined;
  const ridge2 = b.far ? mix(b.far, haze, 0.3) : undefined;
  const glow = b.glow ?? '#fff8dc';
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.sky[0]} />
          <stop offset={b.indoor ? '1' : '0.72'} stopColor={b.sky[1]} />
        </linearGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(b.ground, haze, b.indoor ? 0.08 : 0.22)} />
          <stop offset="1" stopColor={mix(b.ground, '#000000', 0.28)} />
        </linearGradient>
        {b.light && (
          <radialGradient id={`${id}-light`} cx={b.light[0]} cy={b.light[1]} r={b.indoor ? 60 : 70} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={glow} stopOpacity={b.night ? 0.5 : 0.75} />
            <stop offset="0.35" stopColor={glow} stopOpacity={b.night ? 0.16 : 0.28} />
            <stop offset="1" stopColor={glow} stopOpacity={0} />
          </radialGradient>
        )}
        <radialGradient id={`${id}-vig`} cx="80" cy="34" r="98" gradientUnits="userSpaceOnUse">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={b.night || b.indoor ? 0.55 : 0.32} />
        </radialGradient>
      </defs>
      <rect width={160} height={64} fill={`url(#${id}-sky)`} />
      {b.light && <rect width={160} height={64} fill={`url(#${id}-light)`} />}
      {b.night && STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#f4f2ff" opacity={0.6 + r * 0.4} />)}
      {b.clouds && <><Cloud x={34} y={12} s={1.1} /><Cloud x={96} y={7} s={0.75} /><Cloud x={146} y={22} s={0.6} /></>}
      {b.under ? (
        <>
          {/* Light falling through the water. */}
          {([[56, 10], [80, 14], [104, 9]] as [number, number][]).map(([x, w]) => <path key={x} d={`M${x - w / 2} -2 L${x + w / 2} -2 L${x + w * 1.6} 64 L${x - w * 0.4} 64 Z`} fill="#d8f6ff" opacity={0.09} />)}
          <path d="M0 6 Q20 2 40 6 T80 6 T120 6 T160 6" stroke="#bfefff" strokeWidth={0.8} fill="none" opacity={0.6} />
          {([[20, 30, 1], [126, 18, 0.8], [140, 40, 1.2], [36, 44, 0.7]] as [number, number, number][]).map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="none" stroke="#dff6ff" strokeWidth={0.4} opacity={0.6} />)}
          <path d="M0 54 Q30 48 60 53 T120 52 T160 50 L160 64 L0 64 Z" fill={`url(#${id}-ground)`} {...line} />
          <path d="M0 58 Q24 55 50 58 T110 57 T160 56" stroke={mix(b.ground, '#ffffff', 0.3)} strokeWidth={0.6} fill="none" opacity={0.7} />
        </>
      ) : b.indoor ? (
        <>
          {/* Stone or timber courses on the wall. */}
          {[12, 24, 36].map((y) => <path key={y} d={`M0 ${y} L160 ${y}`} stroke="#000" strokeOpacity={0.18} strokeWidth={0.5} />)}
          {([[20, 6], [60, 18], [100, 6], [140, 18], [40, 30], [120, 30]] as [number, number][]).map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y} L${x} ${y + 6}`} stroke="#000" strokeOpacity={0.15} strokeWidth={0.5} />)}
          <rect y={HORIZON} width={160} height={64 - HORIZON} fill={`url(#${id}-ground)`} />
          <path d={`M0 ${HORIZON} L160 ${HORIZON}`} {...line} />
          {[52, 58].map((y) => <path key={y} d={`M0 ${y} L160 ${y}`} stroke="#000" strokeOpacity={0.15} strokeWidth={0.5} />)}
        </>
      ) : (
        <>
          {ridge1 && <path d={`M0 ${HORIZON - 9} Q14 ${HORIZON - 16} 30 ${HORIZON - 11} T64 ${HORIZON - 13} T100 ${HORIZON - 9} T134 ${HORIZON - 15} T160 ${HORIZON - 10} L160 ${HORIZON + 2} L0 ${HORIZON + 2} Z`} fill={ridge1} />}
          {ridge2 && <path d={`M0 ${HORIZON - 3} Q24 ${HORIZON - 9} 48 ${HORIZON - 4} T96 ${HORIZON - 6} T144 ${HORIZON - 3} T160 ${HORIZON - 4} L160 ${HORIZON + 2} L0 ${HORIZON + 2} Z`} fill={ridge2} />}
          <rect y={HORIZON} width={160} height={64 - HORIZON} fill={`url(#${id}-ground)`} />
          <path d={`M0 ${HORIZON} L160 ${HORIZON}`} stroke={INK} strokeWidth={0.6} opacity={0.7} />
          {b.water ? (
            <>
              {b.light && <path d={`M${b.light[0] - 6} ${HORIZON + 1} L${b.light[0] + 6} ${HORIZON + 1} L${b.light[0] + 12} 64 L${b.light[0] - 12} 64 Z`} fill={glow} opacity={0.18} />}
              <path d={`M10 ${HORIZON + 6} q4 -1.6 8 0 M60 ${HORIZON + 10} q4 -1.6 8 0 M120 ${HORIZON + 5} q4 -1.6 8 0 M90 ${HORIZON + 14} q4 -1.6 8 0 M30 ${HORIZON + 13} q3 -1.2 6 0 M140 ${HORIZON + 12} q3 -1.2 6 0`} stroke="#e8f8ff" strokeWidth={0.7} fill="none" strokeLinecap="round" opacity={0.85} />
            </>
          ) : (
            /* A few strokes of texture on the ground, darker towards the front. */
            <path d={`M12 ${HORIZON + 5} l3 0 M40 ${HORIZON + 3} l4 0 M96 ${HORIZON + 4} l3 0 M128 ${HORIZON + 6} l4 0 M24 ${HORIZON + 11} l5 0 M70 ${HORIZON + 13} l5 0 M112 ${HORIZON + 12} l5 0 M146 ${HORIZON + 15} l5 0`} stroke="#000" strokeOpacity={0.14} strokeWidth={0.7} strokeLinecap="round" />
          )}
        </>
      )}
    </>
  );
}

/**
 * The mark of the world falling apart (Jacob 2026-12-10, mystery tone): a hairline fissure in the sky and a few
 * grey flecks of dust hanging in the air. Still shapes, placed by the location's seed so no two skies are alike.
 */
function Omen({ seed, night }: { seed: number; night: boolean }) {
  const r = (n: number) => ((seed * 9301 + n * 49297) % 233280) / 233280;
  const x = 18 + r(1) * 124;
  const len = 9 + r(2) * 9;
  const j = (k: number) => (r(k) - 0.5) * 7;
  const c = night ? '#e8e6ff' : '#fbf8ff';
  const d = `M${x} -1 L${x + j(3)} ${len * 0.35} L${x + j(4)} ${len * 0.6} L${x + j(5)} ${len}`;
  return (
    <g pointerEvents="none">
      <rect width={160} height={64} fill="#1c1a30" opacity={night ? 0.06 : 0.12} />
      <path d={d} stroke={c} strokeWidth={0.9} fill="none" strokeLinejoin="round" opacity={0.75} />
      <path d={d} stroke="#000" strokeWidth={0.25} fill="none" opacity={0.5} transform="translate(0.5 0)" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={6 + r(10 + i) * 148} cy={10 + r(20 + i) * 50} r={0.5 + r(30 + i) * 0.7} fill="#c8c4cc" opacity={0.28 + r(40 + i) * 0.3} />)}
    </g>
  );
}

/** Drawn over everything: a soft light from the light source and darker corners, so the picture has depth. */
function Atmosphere({ b, id, seed = 0 }: { b: Back; id: string; seed?: number }) {
  return (
    <>
      <Omen seed={seed} night={!!(b.night || b.indoor || b.under)} />
      {!b.under && !b.indoor && !b.water && (
        <path d="M1 64 Q2 58 0 53 M4 64 Q5 57 7 52 M7 64 Q9 59 12 56 M11 64 Q12 60 16 58 M159 64 Q158 58 160 53 M156 64 Q155 57 152 52 M152 64 Q150 59 147 56 M148 64 Q147 61 143 59" stroke={mix(b.ground, '#000000', 0.42)} strokeWidth={1.2} strokeLinecap="round" fill="none" opacity={0.55} />
      )}
      <rect width={160} height={64} fill={`url(#${id}-vig)`} pointerEvents="none" />
    </>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Small parts                                                                                  */
/* ------------------------------------------------------------------------------------------ */

const Pine = ({ x, y, s = 1, c = '#1f5a32' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-0.9} y={0} width={1.8} height={3} fill="#5a3a22" />
    <path d="M0 -13 L6 -3 L3.5 -3 L7 1.5 L-7 1.5 L-3.5 -3 L-6 -3 Z" fill={c} {...line} />
    <path d="M0 -13 L6 -3 L3.5 -3 L7 1.5 L0.5 1.5 Z" fill="#000" opacity={0.2} />
    <path d="M-1 -10 L-3.6 -4.2 M-2 -2 L-5 1" stroke="#ffffff" strokeWidth={0.5} opacity={0.25} strokeLinecap="round" />
  </g>
);

const Leafy = ({ x, y, s = 1, c = '#3f7a3a' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-1} y={-4} width={2} height={6} fill="#5a3a22" {...line} />
    <circle cx={0} cy={-8} r={6} fill={c} {...line} />
    <path d="M1.5 -13.8 A6 6 0 0 1 1.5 -2.2 A4.6 4.6 0 0 0 1.5 -13.8 Z" fill="#000" opacity={0.2} />
    <circle cx={-2.2} cy={-10.2} r={1.8} fill="#ffffff" opacity={0.18} />
  </g>
);

const Sun = ({ x, y, r = 5, c = '#ffe08a' }: { x: number; y: number; r?: number; c?: string }) => <circle cx={x} cy={y} r={r} fill={c} {...line} />;

const House = ({ x, y, w = 12, h = 9, wall = '#e2d4ae', roof = '#a04632' }: { x: number; y: number; w?: number; h?: number; wall?: string; roof?: string }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={wall} {...line} />
    <path d={`M${x - 1.5} ${y - h} L${x + w / 2} ${y - h - w * 0.5} L${x + w + 1.5} ${y - h} Z`} fill={roof} {...line} />
    <rect x={x + w * 0.62} y={y - h} width={w * 0.38} height={h} fill="#000" opacity={0.14} />
    <rect x={x + w / 2 - 1.3} y={y - 4} width={2.6} height={4} fill="#4a2e1a" />
    {w >= 14 && <rect x={x + 2} y={y - h + 2.4} width={2.4} height={2.4} fill="#ffd98a" stroke={INK} strokeWidth={0.4} />}
  </g>
);

/**
 * A small person with a character of their own: the head style (hair, bun, hat, hood, bald and
 * bearded) comes from the colour of the coat, so each figure in a scene looks different while the
 * same scene always draws the same people. Lit from the left, with arms, eyes and a belt.
 */
const Person = ({ x, y, c = '#7a4a8a', s = 1, flip = false }: { x: number; y: number; c?: string; s?: number; flip?: boolean }) => {
  let h = 0;
  for (let i = 0; i < c.length; i++) h = (h * 31 + c.charCodeAt(i)) | 0;
  const style = Math.abs(h) % 5;
  const hair = ['#4a3426', '#2a2018', '#a8782e', '#8a8a92', '#6a2a1a'][Math.abs(h >> 3) % 5]!;
  const skin = ['#e8c8a0', '#d8a878', '#b8825a', '#f0d4b4'][Math.abs(h >> 5) % 4]!;
  const dark = mix(c, '#000000', 0.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0.5} cy={0.4} rx={5.5} ry={1.2} fill="#000" opacity={0.25} />
      <path d="M-4 0 L-3 -9 Q0 -11 3 -9 L4 0 Z" fill={dark} {...line} />
      <path d="M-4 0 L-3 -9 Q-0.6 -10.6 1.2 -10.2 L0.2 0 Z" fill={c} />
      <path d="M-3.4 -4 L3.6 -4" stroke="#000" strokeOpacity={0.3} strokeWidth={0.8} />
      <rect x={-0.8} y={-4.6} width={1.6} height={1.2} fill="#e2b23a" opacity={0.9} />
      <path d="M-3 -9 L-5 -4.5 M3 -9 L5 -4.5" stroke={dark} strokeWidth={1.7} strokeLinecap="round" />
      <circle cx={-5} cy={-4} r={0.9} fill={skin} />
      <circle cx={5} cy={-4} r={0.9} fill={skin} />
      {style === 4 && <path d="M-3.4 -13 Q-4 -9 -2 -8 L2 -8 Q4 -9 3.4 -13 Z" fill={hair} {...line} strokeWidth={0.8} />}
      <circle cx={0} cy={-13} r={3.2} fill={skin} {...line} />
      <path d="M1.6 -15.6 Q3.4 -14.4 3 -11.6 Q2.6 -13.4 1.6 -15.6 Z" fill="#000" opacity={0.16} />
      <circle cx={-1.2} cy={-13} r={0.4} fill={INK} /><circle cx={1.2} cy={-13} r={0.4} fill={INK} />
      {style === 0 && <path d="M-3.2 -13.4 Q-3 -16.6 0 -16.4 Q3.2 -16.4 3.2 -13 Q1.6 -14.8 -3.2 -13.4 Z" fill={hair} />}
      {style === 1 && <><circle cx={0} cy={-17.2} r={1.5} fill={hair} {...line} strokeWidth={0.7} /><path d="M-3.2 -13.4 Q-3 -16.6 0 -16.4 Q3.2 -16.4 3.2 -13 Q1.6 -14.8 -3.2 -13.4 Z" fill={hair} /></>}
      {style === 2 && <><path d="M-5 -14.4 L5 -14.4" stroke={INK} strokeWidth={1.1} strokeLinecap="round" /><path d="M-3 -14.6 Q-2.6 -18.6 0 -18.6 Q2.6 -18.6 3 -14.6 Z" fill={mix(c, '#8a6a3a', 0.5)} {...line} strokeWidth={0.8} /></>}
      {style === 3 && <path d="M-3.8 -10.6 Q-4.4 -17.6 0 -17.8 Q4.4 -17.6 3.8 -10.6 L2 -12.4 Q0 -15.6 -2 -12.4 Z" fill={dark} {...line} strokeWidth={0.8} />}
      {style === 4 && <path d="M-3 -12 Q0 -9.2 3 -12 Q2 -10 0 -9.6 Q-2 -10 -3 -12 Z" fill={hair} />}
    </g>
  );
};

const Glint = ({ x, y, r = 3, c = '#fff6c8' }: { x: number; y: number; r?: number; c?: string }) => (
  <path d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill={c} stroke={INK} strokeWidth={0.5} />
);

/* ------------------------------------------------------------------------------------------ */
/* Landmarks: one per location key, kept mostly left of x 115 so a scene figure fits on the right */
/* ------------------------------------------------------------------------------------------ */

/** `wide`: the drawing spans the whole picture (a river, dunes, a wall), so it is not moved to the middle when alone. */
type Landmark = { back: Back; draw: () => ReactNode; wide?: boolean };

const LANDMARK: Record<string, Landmark> = {
  /* Nomads */
  camp: { back: B.steppe, draw: () => (<>
    {[[22, '#c9a46a'], [52, '#b8865a'], [84, '#c9a46a']].map(([x, c]) => (
      <g key={x}>
        <path d={`M${x as number - 13} 50 Q${x as number - 12} 36 ${x} 34 Q${x as number + 12} 36 ${x as number + 13} 50 Z`} fill={c as string} {...line} />
        <path d={`M${x as number - 3} 50 L${x as number - 3} 44 Q${x} 42 ${x as number + 3} 44 L${x as number + 3} 50`} fill="#4a2e1a" />
        <path d={`M${x as number - 12} 42 L${x as number + 12} 42`} stroke="#7a4a2a" strokeWidth={1.2} />
      </g>
    ))}
    <path d="M66 54 L70 48 L74 54 Z" fill="#ff9a3a" {...line} />
  </>) },
  steppe: { back: B.steppe, draw: () => (<>
    <Sun x={130} y={14} />
    {[10, 26, 44, 64, 86, 104].map((x, i) => <path key={x} d={`M${x} ${52 + (i % 2) * 4} l-2 -6 M${x} ${52 + (i % 2) * 4} l0 -7 M${x} ${52 + (i % 2) * 4} l2 -6`} stroke="#6e7430" strokeWidth={1} />)}
    <g transform="translate(52 44)">
      <path d="M-10 0 Q-8 -6 0 -6 L6 -6 L10 -11 L12 -10 L10 -4 L8 0 L8 5 M-8 0 L-8 5 M-4 0 L-4 5 M4 0 L4 5" fill="#6a4226" {...line} />
      <path d="M-10 -2 L-13 3" {...line} fill="none" />
    </g>
  </>) },
  tundra: { back: B.aurora, draw: () => (<>
    <path d="M0 18 Q40 8 80 16 T160 12" stroke="#6ee6a4" strokeWidth={3} fill="none" opacity={0.7} />
    <path d="M10 46 L28 28 L44 46 Z M40 46 L62 22 L86 46 Z" fill="#c7d6e4" {...line} />
    <path d="M62 22 L68 30 L64 29 L60 31 L56 29 Z" fill="#fff" />
    {[[96, 54], [20, 56], [70, 58]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={6} ry={1.4} fill="#c7d3de" />)}
  </>) },
  barrow: { back: B.meadow, draw: () => (<>
    <path d="M10 47 Q50 18 96 47 Z" fill="#5f8a3a" {...line} />
    {P([[30, 36], [48, 30], [68, 32], [84, 40]]).map(([x, y]) => <rect key={x} x={x - 2} y={y - 8} width={4} height={10} rx={1} fill="#9a9aa4" {...line} />)}
    <path d="M48 46 L48 40 Q52 37 56 40 L56 46" fill="#2a2420" {...line} />
  </>) },
  pines: { back: B.pine, draw: () => (<>
    {[8, 22, 36, 52, 68, 84, 100].map((x, i) => <Pine key={x} x={x} y={44 + (i % 3) * 3} s={1.5 + (i % 2) * 0.4} />)}
    <path d="M60 54 L66 52 M62 52 L64 58" stroke="#8a5a2a" strokeWidth={1.4} strokeLinecap="round" />
  </>) },
  mine: { back: B.rock, draw: () => (<>
    <path d="M0 46 L30 14 L58 30 L80 10 L112 46 Z" fill="#7d8496" {...line} />
    <path d="M44 46 L44 32 L64 32 L64 46" fill="#1e1a22" {...line} />
    <path d="M42 32 L66 32 M44 32 L44 46 M64 32 L64 46" stroke="#7a4a2a" strokeWidth={2} />
    <Glint x={54} y={39} r={3} c="#9ee8ff" />
    <path d="M70 52 L82 52 L80 47 L72 47 Z" fill="#6a4226" {...line} />
  </>) },

  /* Myrmids */
  stilts: { back: B.sea, draw: () => (<>
    {P([[14, 30], [44, 26], [76, 32]]).map(([x, y]) => (
      <g key={x}>
        {[2, 10, 18].map((d) => <path key={d} d={`M${x + d} ${y} L${x + d} 54`} stroke="#5a3a22" strokeWidth={1.4} />)}
        <House x={x} y={y} w={20} h={10} wall="#c9a46a" roof="#3a8a8a" />
      </g>
    ))}
    <path d="M34 30 L44 28 M64 28 L76 32" stroke="#7a4a2a" strokeWidth={1} />
  </>) },
  market: { back: B.sea, draw: () => (<>
    {[[14, '#e06a4a'], [48, '#e0b24a'], [82, '#4ab0a0']].map(([x, c]) => (
      <g key={x}>
        <path d={`M${x} 50 L${x as number + 28} 50 L${x as number + 24} 56 L${x as number + 4} 56 Z`} fill="#8a5a2a" {...line} />
        <path d={`M${x as number + 6} 50 L${x as number + 6} 40 M${x as number + 22} 50 L${x as number + 22} 40`} stroke={INK} strokeWidth={0.9} />
        <path d={`M${x as number + 3} 40 L${x as number + 25} 40 L${x as number + 22} 36 L${x as number + 6} 36 Z`} fill={c as string} {...line} />
        <circle cx={x as number + 11} cy={48} r={1.8} fill="#f4c040" /><circle cx={x as number + 16} cy={48} r={1.8} fill="#e8e0d0" />
      </g>
    ))}
  </>) },
  reef: { back: B.deep, draw: () => (<>
    {[[16, '#e86a7a'], [40, '#f09a4a'], [70, '#c86ad0'], [96, '#e86a7a']].map(([x, c], i) => (
      <path key={x} d={`M${x} 56 L${x} 44 M${x} 48 L${x as number - 5} 40 M${x} 46 L${x as number + 5} 38 M${x as number - 5} 40 L${x as number - 6} 36`} stroke={c as string} strokeWidth={2.4 - (i % 2) * 0.4} strokeLinecap="round" fill="none" />
    ))}
    <path d="M52 56 Q56 48 62 56 Z" fill="#e8d8c8" {...line} />
    <circle cx={57} cy={53} r={1.6} fill="#fff" />
    {[[30, 20], [80, 14], [104, 26]].map(([x, y]) => <path key={x} d={`M${x} ${y} q4 -3 8 0 q-4 3 -8 0 l-3 -2 l0 4 z`} fill="#f4d04a" stroke={INK} strokeWidth={0.5} />)}
  </>) },
  temple: { back: B.deep, draw: () => (<>
    <path d="M14 30 L60 22 L106 30 Z" fill="#9ab0a8" {...line} transform="rotate(-6 60 30)" />
    {[22, 40, 58, 76, 94].map((x, i) => <rect key={x} x={x - 3} y={30 + (i === 3 ? 10 : 0)} width={6} height={i === 3 ? 14 : 24} fill="#b8c8c0" {...line} />)}
    <path d="M70 52 L84 50 L82 56 Z" fill="#9ab0a8" {...line} />
    {[30, 50, 66].map((x) => <circle key={x} cx={x} cy={14 + (x % 7)} r={1.4} fill="none" stroke="#cdeeff" strokeWidth={0.6} />)}
  </>) },
  lighthouse: { back: B.dusk, draw: () => (<>
    <path d="M16 50 Q50 36 90 50 Z" fill="#6a6460" {...line} />
    <path d="M46 42 L50 14 L58 14 L62 42 Z" fill="#e8e0d0" {...line} />
    <path d="M47.5 32 L60.5 32 L61 36 L47 36 Z M48.6 22 L59.4 22 L59.8 26 L48.2 26 Z" fill="#c04a3a" />
    <rect x={48} y={8} width={12} height={6} fill="#ffe08a" {...line} />
    <path d="M47 8 L54 3 L61 8 Z" fill="#3a3a4a" {...line} />
    <path d="M60 10 L112 0 L112 20 Z" fill="#ffe08a" opacity={0.35} />
  </>) },
  bay: { back: B.sea, wide: true, draw: () => (<>
    <path d="M0 46 Q30 40 50 50 Q60 58 0 60 Z" fill="#dcc48a" {...line} />
    <path d="M60 50 L96 50 L90 56 L66 56 Z" fill="#8a5a2a" {...line} />
    <path d="M78 50 L78 28 L94 46 Z" fill="#f0e8d8" {...line} />
    <path d="M10 48 L30 48 M12 44 L28 52 M20 44 L20 54" stroke="#6a5a4a" strokeWidth={0.7} />
  </>) },

  /* Humans */
  capital: { back: B.city, draw: () => (<>
    <rect x={8} y={30} width={100} height={16} fill="#b8ae94" {...line} />
    {[8, 30, 52, 74, 96].map((x) => <rect key={x} x={x} y={26} width={12} height={20} fill="#c8bea4" {...line} />)}
    <path d="M44 30 Q58 6 72 30 Z" fill="#6a8ab0" {...line} />
    <path d="M58 12 L58 4 L64 6 L58 8" fill="#c04a3a" {...line} />
    <path d="M52 46 L52 38 Q58 33 64 38 L64 46" fill="#4a2e1a" {...line} />
  </>) },
  quarter: { back: B.city, draw: () => (<>
    <House x={14} y={46} w={36} h={18} wall="#c8a88a" roof="#5a5a6a" />
    <rect x={40} y={14} width={6} height={16} fill="#6a5a5a" {...line} />
    {[[46, 10, 4], [52, 5, 3]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#c8c8d0" opacity={0.8} />)}
    <g transform="translate(82 32)">
      <circle r={10} fill="#c8a040" {...line} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-2} y={-13} width={4} height={4} fill="#c8a040" {...line} transform={`rotate(${i * 45})`} />)}
      <circle r={3.4} fill="#6a5a4a" {...line} />
    </g>
  </>) },
  fields: { back: B.gold, wide: true, draw: () => (<>
    <Sun x={22} y={14} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${48 + i * 4} L160 ${47 + i * 4}`} stroke="#a8903a" strokeWidth={0.8} />)}
    <rect x={70} y={22} width={10} height={24} fill="#e2d4ae" {...line} />
    <path d="M68 22 L75 14 L82 22 Z" fill="#a04632" {...line} />
    <g transform="translate(75 18)" stroke={INK} strokeWidth={0.9}>
      {[0, 90, 180, 270].map((a) => <rect key={a} x={-1.5} y={-16} width={3} height={14} fill="#f0e8d8" transform={`rotate(${a + 20})`} />)}
    </g>
  </>) },
  sawmill: { back: B.forest, wide: true, draw: () => (<>
    <Pine x={10} y={44} s={1.6} /><Pine x={100} y={44} s={1.4} />
    <path d="M0 52 Q40 48 80 54 T160 52 L160 58 Q80 60 0 58 Z" fill="#3f8cc4" />
    <House x={30} y={46} w={30} h={14} wall="#a06a3a" roof="#5a3a22" />
    <circle cx={66} cy={44} r={9} fill="none" stroke="#6a4226" strokeWidth={2} />
    <path d="M57 44 L75 44 M66 35 L66 53 M60 38 L72 50 M72 38 L60 50" stroke="#6a4226" strokeWidth={1.2} />
    {[0, 4].map((d) => <rect key={d} x={78} y={40 + d} width={18} height={4} rx={2} fill="#b8864a" {...line} />)}
  </>) },
  tower: { back: B.meadow, draw: () => (<g transform="translate(0 46) scale(0.8) translate(0 -46)">
    <path d="M44 46 L50 10 L64 10 L70 46 Z" fill="#a8a098" {...line} />
    <rect x={47} y={4} width={20} height={6} fill="#8a8078" {...line} />
    <circle cx={57} cy={0} r={4} fill="#ffd070" {...line} />
    <path d="M64 4 L64 -6 L76 -2 L64 2" fill="#3a6ab0" {...line} />
    <rect x={54} y={20} width={6} height={6} fill="#2a2420" />
    <path d="M70 6 Q86 10 100 6 M70 2 Q90 -4 108 2" stroke="#ffd070" strokeWidth={0.8} fill="none" />
  </g>) },
  barracks: { back: B.meadow, draw: () => (<>
    <rect x={10} y={30} width={70} height={16} fill="#b89a7a" {...line} />
    <path d="M6 30 L84 30 L76 22 L14 22 Z" fill="#6a4a3a" {...line} />
    {[18, 32, 46, 60].map((x) => <rect key={x} x={x} y={34} width={6} height={5} fill="#ffd070" {...line} />)}
    <path d="M94 46 L94 14" stroke={INK} strokeWidth={1.2} />
    <path d="M94 14 L110 18 L94 24 Z" fill="#3a6ab0" {...line} />
    <path d="M100 18 l3 3 l-3 3 l-3 -3 z" fill="#ffe08a" transform="translate(-1 -3)" />
  </>) },

  /* Sunborn */
  sun: { back: B.desert, draw: () => (<>
    <Sun x={60} y={10} r={7} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={24 + i * 8} y={22 + i * 6} width={72 - i * 16} height={6} fill={i % 2 ? '#d8b878' : '#e8c890'} {...line} transform={`translate(0 ${-i * 12 + 18})`} />)}
    <rect x={56} y={38} width={8} height={8} fill="#4a2e1a" />
  </>) },
  dunes: { back: B.desert, wide: true, draw: () => (<>
    <Sun x={124} y={14} r={6} />
    <path d="M0 40 Q30 28 60 40 T120 38 L160 42 L160 64 L0 64 Z" fill="#e8c27a" {...line} />
    <path d="M0 52 Q40 44 80 52 T160 50 L160 64 L0 64 Z" fill="#dcb46a" {...line} />
    <g transform="translate(70 36)"><path d="M-6 0 Q-4 -5 0 -4 Q3 -9 6 -4 L8 -5 L8 0 M-4 0 L-4 4 M5 0 L5 4" fill="#b88a4a" {...line} /></g>
  </>) },
  fords: { back: B.river, wide: true, draw: () => (<>
    <path d="M0 50 Q40 44 80 52 T160 48 L160 58 Q80 62 0 60 Z" fill="#3f8cc4" {...line} />
    {[[20, 54], [36, 53], [52, 55], [68, 54], [84, 56]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={4} ry={1.8} fill="#9a9aa4" {...line} />)}
    <Leafy x={104} y={46} s={1.4} c="#5a8a3a" />
    {[6, 9, 12].map((x) => <path key={x} d={`M${x} 50 L${x} 40`} stroke="#4a6a2a" strokeWidth={1} />)}
  </>) },
  canyons: { back: B.canyon, draw: () => (<>
    <path d="M0 46 L0 18 L18 18 L22 26 L34 26 L34 46 Z" fill="#c8704a" {...line} />
    <path d="M50 46 L54 12 L82 12 L86 46 Z" fill="#b8643a" {...line} />
    <path d="M96 46 L98 28 L116 28 L118 46 Z" fill="#c8704a" {...line} />
    {[20, 32].map((y) => <path key={y} d={`M54 ${y} L84 ${y}`} stroke="#8a4a2a" strokeWidth={0.8} />)}
    <path d="M30 8 q4 -3 8 0 M40 6 q3 -2 6 0" stroke={INK} strokeWidth={0.8} fill="none" />
  </>) },
  jungle: { back: B.jungle, draw: () => (<>
    {[10, 34, 60, 88].map((x, i) => (
      <g key={x}>
        <path d={`M${x} 48 Q${x + 2} 30 ${x} 16`} stroke="#6a4a2a" strokeWidth={2} fill="none" />
        {[-50, -15, 20, 60].map((a) => <ellipse key={a} cx={x} cy={16} rx={10} ry={3} fill={i % 2 ? '#3a8a3a' : '#2f7a32'} {...line} transform={`rotate(${a} ${x} 16) translate(9 0)`} />)}
      </g>
    ))}
    {[[24, 50], [76, 52]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={10} ry={4} fill="#2a6a2a" {...line} />)}
  </>) },
  observatory: { back: B.night, draw: () => (<>
    <circle cx={128} cy={14} r={5} fill="#f4f2d8" {...line} />
    <rect x={30} y={30} width={44} height={16} fill="#d8c8a0" {...line} />
    <path d="M30 30 Q52 6 74 30 Z" fill="#c8b890" {...line} />
    <path d="M56 20 L80 6 L82 9 L58 23 Z" fill="#8a8a9a" {...line} />
    <path d="M48 46 L48 38 L56 38 L56 46" fill="#2a2420" />
    <path d="M86 4 L96 2 M90 0 L92 6" stroke="#c9a7ff" strokeWidth={0.8} />
  </>) },

  /* Keepers */
  tree: { back: B.forest, draw: () => (<>
    <path d="M52 46 Q54 34 50 26 L62 26 Q58 34 62 46 Z" fill="#6a4a2a" {...line} />
    <path d="M44 48 Q50 44 52 46 M62 46 Q66 44 72 48" stroke="#6a4a2a" strokeWidth={1.6} fill="none" />
    <circle cx={56} cy={14} r={16} fill="#3f7a3a" {...line} />
    <circle cx={40} cy={22} r={10} fill="#4a8a42" {...line} />
    <circle cx={72} cy={22} r={10} fill="#4a8a42" {...line} />
    {[[50, 10], [62, 18], [42, 22], [70, 24]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.4} fill="#e8ffb0" />)}
  </>) },
  lake: { back: B.forest, draw: () => (<>
    <Pine x={8} y={46} s={1.3} /><Pine x={20} y={46} s={1.1} /><Leafy x={110} y={46} s={1.3} />
    <ellipse cx={60} cy={54} rx={46} ry={7} fill="#3f8cc4" {...line} />
    <ellipse cx={72} cy={52} rx={8} ry={2.4} fill="#4e7a3a" {...line} />
    <Pine x={72} y={51} s={0.7} />
    <path d="M30 40 Q60 36 90 40" stroke="#ffffff" strokeWidth={2} opacity={0.5} fill="none" />
    <path d="M40 56 q4 -1.5 8 0 M86 58 q3 -1 6 0" stroke="#d8f0ff" strokeWidth={0.8} fill="none" />
  </>) },
  wilds: { back: B.forest, draw: () => (<>
    {[6, 18, 30, 44, 58, 72, 86, 100].map((x, i) => (i % 2
      ? <Leafy key={x} x={x} y={46 + (i % 3) * 3} s={1.5} c={i % 4 === 1 ? '#2f5a2c' : '#355f30'} />
      : <Pine key={x} x={x} y={46 + (i % 3) * 3} s={1.6} c="#1f4a2a" />))}
    <circle cx={52} cy={30} r={1.2} fill="#ffe08a" /><circle cx={55} cy={30} r={1.2} fill="#ffe08a" />
  </>) },
  glade: { back: B.meadow, draw: () => (<>
    <Leafy x={8} y={46} s={1.5} /><Leafy x={106} y={46} s={1.3} />
    {[[24, 52, '#e86a8a'], [36, 56, '#f4d04a'], [48, 51, '#c86ad0'], [62, 57, '#e86a8a'], [74, 52, '#ffffff'], [88, 56, '#f4d04a']].map(([x, y, c]) => (
      <g key={`${x}`}>
        <path d={`M${x} ${y} L${x} ${(y as number) - 5}`} stroke="#2f5a22" strokeWidth={0.8} />
        <circle cx={x as number} cy={(y as number) - 6} r={1.8} fill={c as string} stroke={INK} strokeWidth={0.4} />
      </g>
    ))}
    <path d="M52 46 L52 34 M48 38 L56 38" stroke="#7a5a3a" strokeWidth={1} />
    <path d="M46 34 L58 34 L58 30 L46 30 Z" fill="#a8d080" {...line} />
  </>) },
  springs: { back: B.forest, draw: () => (<>
    <path d="M20 46 Q24 26 44 28 Q60 24 66 46 Z" fill="#6a7066" {...line} />
    <path d="M24 34 Q34 28 44 30 Q56 28 62 36" stroke="#6aa04a" strokeWidth={3} fill="none" />
    <path d="M44 34 Q46 44 48 52" stroke="#9ed4ff" strokeWidth={2.4} fill="none" />
    <ellipse cx={52} cy={54} rx={22} ry={4} fill="#3f8cc4" {...line} />
    <Leafy x={92} y={46} s={1.4} c="#4a8a42" />
  </>) },
  grove: { back: B.grove, draw: () => (<>
    {[14, 36, 62, 88].map((x, i) => (
      <g key={x}>
        <path d={`M${x} 48 L${x} 18 M${x} 28 L${x - 7} 20 M${x} 24 L${x + 6} 16`} stroke="#d8d8cc" strokeWidth={2.2 - (i % 2) * 0.4} strokeLinecap="round" fill="none" />
      </g>
    ))}
    {[[26, 30], [50, 22], [74, 34], [100, 26]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.2} fill="#b8f0e0" opacity={0.85} />)}
  </>) },

  /* Flintborn */
  citadel: { back: B.mountain, draw: () => (<>
    <path d="M0 46 L26 10 L52 30 L72 6 L112 46 Z" fill="#7d8496" {...line} />
    <rect x={36} y={26} width={40} height={20} fill="#9aa0ac" {...line} />
    {[36, 46, 56, 66].map((x) => <rect key={x} x={x} y={22} width={6} height={4} fill="#9aa0ac" {...line} />)}
    <path d="M50 46 L50 36 Q56 31 62 36 L62 46" fill="#2a2420" {...line} />
    {[40, 70].map((x) => <rect key={x} x={x} y={30} width={3} height={4} fill="#ffd070" />)}
  </>) },
  tunnels: { back: B.cave, wide: true, draw: () => (<>
    <path d="M0 46 L0 10 L112 10 L112 46 Z" fill="#5a5258" {...line} />
    <path d="M28 46 L28 28 Q56 6 84 28 L84 46 Z" fill="#141018" {...line} />
    <path d="M28 28 Q56 6 84 28" stroke="#8a8088" strokeWidth={3} fill="none" />
    {P([[22, 30], [90, 30]]).map(([x, y]) => <g key={x}><rect x={x - 2} y={y} width={4} height={5} fill="#ffd070" {...line} /><circle cx={x} cy={y + 2.5} r={6} fill="#ffd070" opacity={0.2} /></g>)}
    <path d="M40 46 L48 36 L64 36 L72 46" stroke="#7a5a3a" strokeWidth={1} fill="none" />
  </>) },
  forge: { back: B.cave, draw: () => (<>
    <path d="M16 46 L16 22 Q40 4 64 22 L64 46 Z" fill="#6a5a52" {...line} />
    <path d="M28 46 L28 32 Q40 22 52 32 L52 46 Z" fill="#ff8a3a" {...line} />
    <path d="M34 44 Q36 34 40 38 Q42 30 46 44 Z" fill="#ffe08a" />
    <path d="M78 46 L82 40 L76 38 L76 34 L100 34 Q100 38 94 40 L98 46 Z" fill="#4a4a52" {...line} />
    <path d="M90 26 L100 34" stroke="#8a5a2a" strokeWidth={2} /><rect x={86} y={22} width={8} height={5} fill="#6a6a72" {...line} transform="rotate(35 90 24)" />
  </>) },
  feast: { back: B.hall, draw: () => (<>
    {[10, 50, 90].map((x) => <rect key={x} x={x} y={4} width={8} height={42} fill="#6a5040" {...line} />)}
    <path d="M24 14 L40 14 L40 26 L32 22 L24 26 Z M64 14 L80 14 L80 26 L72 22 L64 26 Z" fill="#a03a3a" {...line} />
    <rect x={8} y={44} width={100} height={4} fill="#8a5a2a" {...line} />
    {[20, 40, 60, 80].map((x) => <g key={x}><rect x={x} y={38} width={5} height={6} fill="#9a9aa4" {...line} /><path d={`M${x + 5} 40 q3 1 0 3`} fill="none" {...line} /></g>)}
    <path d="M50 40 Q54 34 58 40 Z" fill="#c88a4a" {...line} />
  </>) },
  peak: { back: B.mountain, draw: () => (<>
    <path d="M10 46 L56 2 L104 46 Z" fill="#7d8496" {...line} />
    <path d="M56 2 L104 46 L72 46 Z" fill="#5e6576" />
    <path d="M56 2 L66 12 L60 11 L56 15 L52 11 L46 12 Z" fill="#f2f5fa" {...line} />
    <path d="M0 46 L20 30 L40 46 Z" fill="#8c93a4" {...line} />
    <path d="M30 24 Q50 22 70 26 M50 34 Q70 30 92 34" stroke="#ffffff" strokeWidth={2} opacity={0.55} fill="none" />
  </>) },
  grudges: { back: B.hall, draw: () => (<>
    {[14, 94].map((x) => <rect key={x} x={x} y={4} width={8} height={42} fill="#6a5040" {...line} />)}
    {[[34, '#4a5a8a'], [56, '#8a3a3a'], [78, '#4a5a8a']].map(([x, c]) => <path key={x} d={`M${x} 6 L${x as number + 10} 6 L${x as number + 10} 24 L${x as number + 5} 20 L${x} 24 Z`} fill={c as string} {...line} />)}
    <path d="M40 40 L58 36 L76 40 L76 46 L58 42 L40 46 Z" fill="#e8dcc0" {...line} />
    <path d="M58 36 L58 42" {...line} />
    <path d="M44 41 L54 39 M62 39 L72 41" stroke="#6a5a4a" strokeWidth={0.6} />
  </>) },
};

const FALLBACK: Landmark = { back: B.meadow, draw: () => <Leafy x={56} y={46} s={1.6} /> };

/* ------------------------------------------------------------------------------------------ */
/* Scene figures: drawn on the right, in front of the location's landmark                      */
/* ------------------------------------------------------------------------------------------ */

const FIGURE: Record<SceneArt, () => ReactNode> = {
  talk: () => (<>
    <Person x={124} y={58} c="#3a6ab0" />
    <Person x={144} y={58} c="#a04a4a" flip />
    <path d="M128 26 h14 a3 3 0 0 1 3 3 v5 a3 3 0 0 1 -3 3 h-8 l-4 3 v-3 h-2 a3 3 0 0 1 -3 -3 v-5 a3 3 0 0 1 3 -3 z" fill="#ffffff" {...line} />
    {[131, 135, 139].map((x) => <circle key={x} cx={x} cy={32} r={0.9} fill={INK} />)}
  </>),
  search: () => (<>
    <Glint x={128} y={52} r={4} />
    <circle cx={138} cy={36} r={9} fill="#cdeeff" fillOpacity={0.55} stroke={INK} strokeWidth={1.6} />
    <path d="M144 43 L152 52" stroke="#6a4226" strokeWidth={3.4} strokeLinecap="round" />
    <path d="M133 32 q3 -3 7 -2" stroke="#ffffff" strokeWidth={1.2} fill="none" strokeLinecap="round" />
  </>),
  trial: () => (<>
    <path d="M128 58 Q124 40 138 36 Q154 36 154 58 Z" fill="#8a8a92" {...line} />
    <path d="M136 42 L140 48 L138 54" stroke={INK} strokeWidth={0.8} fill="none" />
    <g transform="translate(120 58) rotate(18)"><path d="M-4 0 L-3 -9 Q0 -11 3 -9 L4 0 Z" fill="#7a4a8a" {...line} /><circle cx={0} cy={-13} r={3.2} fill="#e8c8a0" {...line} /><path d="M3 -8 L9 -10" {...line} /></g>
  </>),
  sneak: () => (<>
    {[[116, 60], [124, 56], [132, 59], [140, 55], [148, 58]].map(([x, y], i) => (
      <ellipse key={x} cx={x} cy={y} rx={2.2} ry={1.3} fill={INK} opacity={0.35 + i * 0.12} />
    ))}
    <g transform="translate(140 52) scale(0.95)"><path d="M-6 0 Q-5 -8 1 -8 L5 -5 L4 0 Z" fill="#3a3a4a" {...line} /><circle cx={4} cy={-10} r={3} fill="#3a3a4a" {...line} /></g>
  </>),
  vigil: () => (<>
    <circle cx={138} cy={40} r={13} fill="#ffd070" opacity={0.25} />
    <rect x={133} y={42} width={10} height={14} fill="#e8e0d0" {...line} />
    <path d="M138 42 L138 38" {...line} />
    <path d="M138 38 Q134 33 138 26 Q142 33 138 38 Z" fill="#ffb03a" {...line} />
    <rect x={130} y={56} width={16} height={3} fill="#8a6a4a" {...line} />
  </>),
  rest: () => (<>
    <path d="M126 60 L150 56 M126 56 L150 60" stroke="#6a4226" strokeWidth={2.6} strokeLinecap="round" />
    <path d="M132 56 Q130 46 138 40 Q136 48 142 46 Q146 50 144 56 Z" fill="#ff8a3a" {...line} />
    <path d="M136 55 Q136 50 139 48 Q140 52 141 55 Z" fill="#ffe08a" />
    <path d="M140 36 q-4 -5 0 -10 q4 -5 0 -10" stroke="#c8c8d0" strokeWidth={1.4} fill="none" opacity={0.7} />
  </>),
  quest: () => (<>
    <Person x={126} y={58} c="#8a6a3a" />
    <g transform="translate(144 40)">
      <rect x={-6} y={-8} width={12} height={16} fill="#f0e2b8" {...line} />
      <rect x={-8} y={-10} width={16} height={3} rx={1.5} fill="#d8c08a" {...line} />
      <rect x={-8} y={7} width={16} height={3} rx={1.5} fill="#d8c08a" {...line} />
      <path d="M-3 -3 L3 -3 M-3 0 L3 0 M-3 3 L1 3" stroke="#6a5a4a" strokeWidth={0.7} />
      <circle cx={4} cy={9} r={2.4} fill="#c03a3a" {...line} />
    </g>
  </>),
  item: () => (<>
    <circle cx={138} cy={44} r={14} fill="#fff6c8" opacity={0.3} />
    <path d="M128 58 L128 48 L148 48 L148 58 Z" fill="#8a5a2a" {...line} />
    <path d="M128 48 Q138 40 148 48 Z" fill="#a06a3a" {...line} />
    <rect x={136} y={47} width={4} height={5} fill="#f4c040" {...line} />
    <Glint x={130} y={36} r={3} /><Glint x={148} y={34} r={2.4} />
  </>),
};

/* ------------------------------------------------------------------------------------------ */
/* Scene drawings made for one scene (`pic`): drawn in the right part, in front of the landmark */
/* ------------------------------------------------------------------------------------------ */

const Dog = ({ x, y, s = 1, c = '#a8794a' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0.4} rx={6} ry={1.1} fill="#000" opacity={0.22} />
    <path d="M-6 -3 Q-6 -7 -1 -7 L3 -7 L5 -10 L8 -12 L9 -9 L7 -6 L6 0 L4 0 L3 -3 L-3 -3 L-4 0 L-6 0 Z" fill={c} {...line} />
    <path d="M-6 -6 Q-9 -8 -10 -5" fill="none" {...line} />
    <path d="M7 -12 L8.4 -15 L9.6 -11.6" fill={c} {...line} />
  </g>
);

const Horse = ({ x, y, s = 1, c = '#6a4226' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0.5} rx={11} ry={1.3} fill="#000" opacity={0.2} />
    <path d="M-10 -2 Q-8 -8 0 -8 L6 -8 L10 -13 L12 -12 L10 -6 L8 -2 L8 0 L6 0 L5 -3 L-3 -3 L-4 0 L-6 0 L-7 -3 L-9 1 Z" fill={c} {...line} />
    <path d="M7 -12 L9 -9" stroke="#2a1a10" strokeWidth={1.2} strokeLinecap="round" />
  </g>
);

const Dust = ({ pts, o = 0.5 }: { pts: [number, number, number][]; o?: number }) => (
  <>{pts.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#b4b0b8" opacity={o} />)}</>
);

const Hood = ({ x, y, c = '#5a5a6e', s = 1 }: { x: number; y: number; c?: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0.5} cy={0.4} rx={5.5} ry={1.2} fill="#000" opacity={0.25} />
    <path d="M-5 0 L-3 -10 Q0 -13 3 -10 L5 0 Z" fill={c} {...line} />
    <path d="M-3 -10 Q0 -17 3 -10 Q0 -8 -3 -10 Z" fill={mix(c, '#000000', 0.25)} {...line} />
  </g>
);

const MOTIF: Record<string, () => ReactNode> = {};

/* ------------------------------------------------------------------------------------------ */
/* Pictures                                                                                     */
/* ------------------------------------------------------------------------------------------ */

/** A number from an id, so each place keeps the same sky. */
const seedOf = (key: string) => [...key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7);

const landmarkOf = (locationId: string): Landmark => {
  const loc = WORLD_LOCATIONS[locationId];
  return (loc && LANDMARK[loc.art]) || FALLBACK;
};

/** The picture above a location's scenes. */
export function LocationArt({ location, className = '' }: { location: string; className?: string }) {
  const id = useId().replace(/:/g, '');
  const n = NEW_LANDMARKS[WORLD_LOCATIONS[location]?.art ?? ''];
  if (n) {
    const seed = seedKey(location);
    return (
      <svg className={`world-art ${className}`} viewBox="0 0 160 64" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <Sky b={n.back} id={id} seed={seed} />
        <g transform={n.wide ? undefined : 'translate(22 0)'}>{n.draw(id)}</g>
        <Air b={n.back} id={id} seed={seed} />
      </svg>
    );
  }
  const l = landmarkOf(location);
  return (
    <svg className={`world-art ${className}`} viewBox="0 0 160 64" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <Backdrop b={l.back} id={id} />
      {/* Landmarks leave room on the right for a scene's figure; alone, they stand in the middle. */}
      <g transform={l.wide ? undefined : 'translate(22 0)'}>
        {!l.back.under && <ellipse cx={58} cy={HORIZON + 1.5} rx={50} ry={3.2} fill="#000" opacity={0.16} />}
        {l.draw()}
      </g>
      <Atmosphere b={l.back} id={id} seed={seedOf(location)} />
    </svg>
  );
}

/** Each of a location's scenes sees its landmark from a little further or closer, so the three differ. */
const VIEW = ['', `translate(-14 ${HORIZON}) scale(1.3) translate(0 ${-HORIZON})`, `translate(6 ${HORIZON}) scale(0.72) translate(0 ${-HORIZON})`];
const VIEW2 = ['', `translate(-18 ${H2}) scale(1.3) translate(0 ${-H2})`, `translate(4 ${H2}) scale(0.78) translate(0 ${-H2})`];

/** A scene's picture: its location's backdrop and landmark, with the scene's own drawing in front. */
export function SceneArtPicture({ scene, thumb = false, className = '' }: { scene: string; thumb?: boolean; className?: string }) {
  const s = WORLD_SCENES[scene];
  const locId = scene.replace(/-\d+$/, '');
  const id = useId().replace(/:/g, '');
  const view = Number(scene.match(/(\d+)$/)?.[1] ?? 0);
  const n = NEW_LANDMARKS[WORLD_LOCATIONS[locId]?.art ?? ''];
  const box = thumb ? '104 20 56 44' : '0 0 160 64';
  if (n) {
    const seed = seedKey(locId);
    const m = s?.pic ? NEW_MOTIFS[s.pic] : undefined;
    return (
      <svg className={`world-art ${className}`} viewBox={box} preserveAspectRatio="xMidYMid slice" aria-hidden>
        <Sky b={n.back} id={id} seed={seed} />
        <g transform={VIEW2[view % VIEW2.length]}>{n.draw(id)}</g>
        {m ? m(id) : s && FIGURE[s.art]?.()}
        <Air b={n.back} id={id} seed={seed} />
      </svg>
    );
  }
  const l = landmarkOf(locId);
  return (
    <svg className={`world-art ${className}`} viewBox={box} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <Backdrop b={l.back} id={id} />
      <g opacity={0.8} transform={VIEW[view % VIEW.length]}>{l.draw()}</g>
      {s && (s.pic && MOTIF[s.pic] ? MOTIF[s.pic]!() : FIGURE[s.art]?.())}
      <Atmosphere b={l.back} id={id} seed={seedOf(locId)} />
    </svg>
  );
}
