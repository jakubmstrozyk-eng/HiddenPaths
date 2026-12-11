import type { ReactNode } from 'react';

/**
 * Shared parts of the fixed-world pictures (Jacob 2026-12-10: still minimal, but more like an art print). The look:
 * layered silhouettes that fade into haze with distance, one warm light from the upper left, thin ink edges only on
 * things close to the viewer, dark figures with a rim of light. Everything is still SVG: no filters, no animation.
 *
 * Picture units: 160 x 64, the horizon at y 46. Landmarks keep mostly left of x 115; a scene's drawing stands in
 * x 104-160, y 20-64 (the part a scene thumbnail shows).
 */

export const W = 160;
export const H = 64;
export const HORIZON = 46;
export const INK = '#1a1424';

/** A thin ink edge for near things. Far things carry no edge: haze is their outline. */
export const edge = { stroke: INK, strokeWidth: 0.45, strokeOpacity: 0.85, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
export const thin = { ...edge, strokeWidth: 0.3 };

/** Mixes two #rrggbb colours: t = 0 gives a, 1 gives b. */
export function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i]! - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** A small seeded random, so every picture is drawn the same each time. */
export function rng(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number from a key, so each place keeps the same sky and skyline. */
export const seedOf = (key: string) => [...key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 99991, 7);

export type Pt = [number, number];
export const pts = (a: Pt[]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/* ------------------------------------------------------------------------------------------ */
/* Light                                                                                        */
/* ------------------------------------------------------------------------------------------ */

/** A soft glow from stacked discs (no blur filter, cheap on a phone). */
export const Glow = ({ x, y, r = 8, c = '#ffcf6a', o = 1 }: { x: number; y: number; r?: number; c?: string; o?: number }) => (
  <g pointerEvents="none">
    <circle cx={x} cy={y} r={r} fill={c} opacity={0.08 * o} />
    <circle cx={x} cy={y} r={r * 0.62} fill={c} opacity={0.12 * o} />
    <circle cx={x} cy={y} r={r * 0.34} fill={c} opacity={0.2 * o} />
  </g>
);

/** Grey dust hanging in the air: the world's slow crumbling, a motif of every land. */
export const Dust = ({ seed = 1, n = 8, box = [104, 22, 56, 36], o = 0.55, c = '#c8c4cc' }: { seed?: number; n?: number; box?: [number, number, number, number]; o?: number; c?: string }) => {
  const r = rng(seed);
  return (
    <g pointerEvents="none">
      {Array.from({ length: n }, (_, i) => <circle key={i} cx={box[0] + r() * box[2]} cy={box[1] + r() * box[3]} r={0.3 + r() * 0.6} fill={c} opacity={o * (0.4 + r() * 0.6)} />)}
    </g>
  );
};

/** Wisps of smoke or mist rising: thin, fading strokes. */
export const Smoke = ({ x, y, h = 14, c = '#d8d4dc', o = 0.5, lean = 3 }: { x: number; y: number; h?: number; c?: string; o?: number; lean?: number }) => (
  <g pointerEvents="none" fill="none" strokeLinecap="round">
    <path d={`M${x} ${y} q${-lean} ${-h * 0.3} 0 ${-h * 0.55} t${lean * 1.4} ${-h * 0.45}`} stroke={c} strokeWidth={1.4} opacity={o * 0.6} />
    <path d={`M${x} ${y} q${-lean} ${-h * 0.3} 0 ${-h * 0.55}`} stroke={c} strokeWidth={0.8} opacity={o} />
  </g>
);

/** Small birds far off: two strokes each. */
export const Birds = ({ list, c = '#2a2430', o = 0.7 }: { list: [number, number, number?][]; c?: string; o?: number }) => (
  <g fill="none" stroke={c} strokeWidth={0.45} strokeLinecap="round" opacity={o}>
    {list.map(([x, y, s = 1], i) => <path key={i} d={`M${x - 1.6 * s} ${y - 0.4 * s} q${0.8 * s} ${-0.7 * s} ${1.6 * s} ${0.4 * s} q${0.8 * s} ${-1.1 * s} ${1.6 * s} ${-0.4 * s}`} />)}
  </g>
);

/** A star with a faint cross of light. */
export const Star = ({ x, y, r = 1, c = '#f4f2ff' }: { x: number; y: number; r?: number; c?: string }) => (
  <g opacity={0.9}>
    <path d={`M${x - r * 2.4} ${y} L${x + r * 2.4} ${y} M${x} ${y - r * 2.4} L${x} ${y + r * 2.4}`} stroke={c} strokeWidth={0.18} opacity={0.6} />
    <circle cx={x} cy={y} r={r * 0.45} fill={c} />
  </g>
);

/* ------------------------------------------------------------------------------------------ */
/* People: dark figures with a rim of light. No faces, so any race and either sex fits.          */
/* ------------------------------------------------------------------------------------------ */

export type Pose = 'stand' | 'point' | 'reach' | 'kneel' | 'staff' | 'arms' | 'bow' | 'sit';

/**
 * A cloaked figure, feet at (x, y), about 17 units tall at s = 1. `accent` colours a scarf or sash, `lamp` hangs a
 * lantern from the right hand (the hero carries one in every scene), `rim` is the light on its upper-left edge.
 */
export function Figure({ x, y, s = 1, c = '#2c2636', accent, flip = false, pose = 'stand', lamp = false, rim = '#ffe2b0', hood = true, look }: {
  x: number; y: number; s?: number; c?: string; accent?: string; flip?: boolean; pose?: Pose; lamp?: boolean; rim?: string; hood?: boolean;
  /** The silhouette of the head and shoulders. Without one it comes from the cloak colour, so each person in a crowd differs. */
  look?: 'hood' | 'hat' | 'long' | 'bald' | 'cap' | 'cape';
}) {
  const kind = look ?? (hood ? (['hood', 'hat', 'long', 'bald', 'cap', 'cape'] as const)[seedOf(c + (accent ?? '')) % 6]! : 'bald');
  const warm = mix(rim, '#7a5a4a', 0.35);
  const lightC = mix(c, rim, 0.16);
  const k = pose === 'kneel' || pose === 'sit' ? 0.68 : 1;
  const arm = (d: string) => <path d={d} stroke={c} strokeWidth={1.5} strokeLinecap="round" fill="none" />;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0.8} cy={0.3} rx={5.4} ry={1} fill="#000" opacity={0.28} />
      <g transform={`scale(1 ${k})`}>
        {kind === 'cape' && <path d="M-5.6 0 Q-6.4 -6 -3.4 -10.8 L3.4 -10.8 Q6.4 -6 5.6 0 Z" fill={mix(c, '#000000', 0.25)} />}
        <path d="M-4.4 0 Q-4.8 -6 -2.8 -10.6 Q0 -12.6 2.8 -10.6 Q4.8 -6 4.4 0 Q0 0.9 -4.4 0 Z" fill={c} />
        <path d="M-4.4 0 Q-4.8 -6 -2.8 -10.6 Q-1 -11.6 0.4 -11.6 Q-0.6 -6 -1 0 Q-3 0.5 -4.4 0 Z" fill={lightC} opacity={0.7} />
        <path d="M-4 -3.6 Q0 -2.6 4 -3.6" stroke="#000" strokeWidth={0.35} strokeOpacity={0.35} fill="none" />
        <path d="M0.6 -11.8 Q2.6 -11.2 3 -10.4 Q4.8 -6 4.4 0 Q2.4 0.5 1 0.4 Q2.4 -5 0.6 -11.8 Z" fill="#000" opacity={0.22} />
        {accent && <path d="M-2.9 -10.4 Q0 -8.9 2.9 -10.4 L2.7 -8.9 Q0 -7.4 -2.7 -8.9 Z" fill={accent} />}
      </g>
      <g transform={`translate(0 ${(1 - k) * 11})`}>
        {kind === 'long' && <path d="M-3 -14 Q-4.4 -9.6 -3.4 -7.6 L-1.6 -10.6 L1.6 -10.6 L3.4 -7.6 Q4.4 -9.6 3 -14 Z" fill={mix(c, '#000000', 0.2)} />}
        <circle cx={0} cy={-13.4} r={2.7} fill={c} />
        {(kind === 'hood' || kind === 'cape') && <path d="M-2.7 -13 Q-1.6 -17.8 1.6 -16.6 Q3.2 -15.4 2.7 -13 Z" fill={c} />}
        {kind === 'hat' && <><path d="M-4.6 -15.2 L4.6 -15.2" stroke={c} strokeWidth={0.9} strokeLinecap="round" /><path d="M-2.2 -15.2 Q-1.8 -18.6 0 -18.6 Q1.8 -18.6 2.2 -15.2 Z" fill={c} /></>}
        {kind === 'cap' && <path d="M-2.7 -14 Q-2.6 -16.8 0.2 -16.8 Q2.9 -16.6 2.7 -14 Q0 -15 -2.7 -14 Z" fill={mix(c, rim, 0.12)} />}
        <ellipse cx={0.8} cy={-13} rx={1.1} ry={1.5} fill={warm} opacity={0.75} />
        <circle cx={0.5} cy={-13.4} r={0.22} fill={INK} /><circle cx={1.4} cy={-13.4} r={0.22} fill={INK} />
        <path d="M-1.9 -15.9 Q-3.1 -14 -2.6 -11.6 M-3 -10.2 Q-4.6 -6 -4.2 -0.8" stroke={rim} strokeWidth={0.45} fill="none" strokeLinecap="round" opacity={0.85} />
        {pose === 'point' && arm('M1.6 -9.6 L7.4 -12.2')}
        {pose === 'reach' && arm('M1.6 -9.4 Q5 -8 7.2 -5.4')}
        {pose === 'arms' && <>{arm('M-1.8 -9.4 L-6.6 -13.6')}{arm('M1.8 -9.4 L6.6 -13.6')}</>}
        {pose === 'staff' && <path d="M4.6 1 L4.6 -18" stroke="#4a3626" strokeWidth={0.8} strokeLinecap="round" />}
        {pose === 'bow' && <><path d="M5 -17 Q10 -9 5 -1" stroke="#5a3a22" strokeWidth={0.8} fill="none" strokeLinecap="round" /><path d="M5 -17 L5 -1" stroke="#e8e0d0" strokeWidth={0.2} />{arm('M1.6 -9.8 L5 -9')}</>}
      </g>
      {lamp && (
        <g transform={`translate(0 ${(1 - k) * 8})`}>
          {arm('M1.6 -9.2 Q4.2 -7.6 5.2 -5.6')}
          <Glow x={5.6} y={-3.6} r={9} c="#ffcf6a" />
          <path d="M5.6 -5.6 L5.6 -5" stroke={INK} strokeWidth={0.3} />
          <rect x={4.4} y={-5} width={2.4} height={3} rx={0.5} fill="#ffd77a" stroke={INK} strokeWidth={0.3} />
        </g>
      )}
    </g>
  );
}

/** The hero of every scene: a dark figure with a red scarf and a lit lantern. */
export const Hero = (p: { x: number; y: number; s?: number; flip?: boolean; pose?: Pose }) => <Figure {...p} look="hood" c="#231e2c" accent="#b8332a" lamp={p.pose === undefined || p.pose === 'stand' || p.pose === 'kneel'} />;

/* ------------------------------------------------------------------------------------------ */
/* Nature                                                                                       */
/* ------------------------------------------------------------------------------------------ */

/** A pine in three tiers, lit on the left. */
export function Pine({ x, y, s = 1, c = '#1f4a32', lit = '#4f7a52' }: { x: number; y: number; s?: number; c?: string; lit?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-0.5} y={-2} width={1} height={2.6} fill="#3a2618" />
      {([[-14, 3.2], [-10, 4.4], [-6, 5.6]] as [number, number][]).map(([top, w], i) => (
        <g key={i}>
          <path d={`M0 ${top} L${w} ${top + 6.2 + i * 0.4} Q0 ${top + 5.2 + i * 0.4} ${-w} ${top + 6.2 + i * 0.4} Z`} fill={c} />
          <path d={`M0 ${top} L${-w} ${top + 6.2 + i * 0.4} Q${-w * 0.5} ${top + 5.6 + i * 0.4} -0.3 ${top + 5.4 + i * 0.4} Z`} fill={lit} opacity={0.55} />
        </g>
      ))}
    </g>
  );
}

/** A round leafy tree, lit on the left. */
export function Tree({ x, y, s = 1, c = '#2f5a30', lit = '#6a9a4a' }: { x: number; y: number; s?: number; c?: string; lit?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-0.7 0 L-0.5 -6 L0.5 -6 L0.8 0 Z" fill="#3a2618" />
      <path d="M0 -6 L-2.4 -8.4 M0 -7 L2 -9" stroke="#3a2618" strokeWidth={0.5} />
      <circle cx={0} cy={-10.5} r={5.2} fill={c} />
      <circle cx={-3.6} cy={-8.4} r={3} fill={c} />
      <circle cx={3.4} cy={-8.2} r={3.2} fill={c} />
      <circle cx={-1.8} cy={-12} r={3} fill={lit} opacity={0.55} />
      <circle cx={-4.2} cy={-9} r={1.6} fill={lit} opacity={0.45} />
    </g>
  );
}

/** A clump of grass blades, dark, for the front of a picture. */
export const Grass = ({ x, y, s = 1, c = '#1e2418', n = 7 }: { x: number; y: number; s?: number; c?: string; n?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={0.6} strokeLinecap="round" fill="none">
    {Array.from({ length: n }, (_, i) => {
      const dx = (i - (n - 1) / 2) * 0.9;
      const h = 4 + ((i * 7) % 5);
      return <path key={i} d={`M${dx} 0 q${dx * 0.4} ${-h * 0.6} ${dx * 1.3 + (i % 2 ? 1 : -1)} ${-h}`} />;
    })}
  </g>
);

/** A rock lit from the upper left. */
export const Rock = ({ x, y, w = 8, h = 5, c = '#6e6a72' }: { x: number; y: number; w?: number; h?: number; c?: string }) => (
  <g>
    <path d={`M${x - w / 2} ${y} Q${x - w / 2} ${y - h * 0.8} ${x - w * 0.1} ${y - h} Q${x + w * 0.45} ${y - h * 0.9} ${x + w / 2} ${y} Z`} fill={c} {...thin} />
    <path d={`M${x - w * 0.05} ${y - h} Q${x + w * 0.45} ${y - h * 0.9} ${x + w / 2} ${y} L${x + w * 0.1} ${y} Q${x + w * 0.15} ${y - h * 0.5} ${x - w * 0.05} ${y - h} Z`} fill="#000" opacity={0.25} />
    <path d={`M${x - w * 0.4} ${y - h * 0.5} Q${x - w * 0.35} ${y - h * 0.9} ${x - w * 0.1} ${y - h * 0.95}`} stroke="#fff" strokeWidth={0.35} opacity={0.35} fill="none" />
  </g>
);

/* ------------------------------------------------------------------------------------------ */
/* Things                                                                                       */
/* ------------------------------------------------------------------------------------------ */

/** A hanging or standing lantern with its glow. */
export const Lantern = ({ x, y, s = 1, r = 10 }: { x: number; y: number; s?: number; r?: number }) => (
  <g>
    <Glow x={x} y={y} r={r} />
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-1.6 -2.4 L1.6 -2.4 L1.2 -3.4 L-1.2 -3.4 Z" fill={INK} />
      <rect x={-1.5} y={-2.4} width={3} height={4} rx={0.6} fill="#ffd77a" stroke={INK} strokeWidth={0.35} />
      <path d="M0 -3.4 L0 -4.6" stroke={INK} strokeWidth={0.35} />
    </g>
  </g>
);

/** A small fire with embers and smoke. */
export const Fire = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g>
    <Glow x={x} y={y - 3 * s} r={16 * s} c="#ff9a3a" />
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-5 0.6 L5 -1 M-5 -1 L5 0.6" stroke="#3a2416" strokeWidth={1.4} strokeLinecap="round" />
      <path d="M-3.4 -0.4 Q-4.2 -5 -0.6 -9 Q-0.4 -5.4 1.6 -6.4 Q3.6 -3.6 2.8 -0.4 Z" fill="#f07a2a" />
      <path d="M-1.6 -0.4 Q-2 -3.4 0 -5.2 Q0.4 -3 1.8 -3.2 Q2 -1.4 1.4 -0.4 Z" fill="#ffd36a" />
      <circle cx={-2.6} cy={-11} r={0.35} fill="#ffb04a" /><circle cx={1.8} cy={-13} r={0.3} fill="#ffb04a" />
    </g>
    <Smoke x={x + 0.5} y={y - 9 * s} h={16 * s} o={0.35} />
  </g>
);

/** A thin crack of pale light: the Rift showing through the world. */
export const Crack = ({ d, c = '#f4f0ff', w = 0.8 }: { d: string; c?: string; w?: number }) => (
  <g pointerEvents="none" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d={d} stroke={c} strokeWidth={w * 2.6} opacity={0.14} />
    <path d={d} stroke={c} strokeWidth={w} opacity={0.85} />
  </g>
);

export type Draw = () => ReactNode;
