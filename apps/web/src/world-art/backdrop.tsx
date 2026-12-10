import type { ReactNode } from 'react';
import { Birds, Crack, Grass, H, HORIZON, INK, Star, W, mix, rng, type Pt } from './kit';

/**
 * Backdrops of the fixed world, drawn like a layered art print: a graded sky with its light, four ridges that fade
 * into haze with distance (a skyline of their own for every place, from its seed), mist between them, then graded
 * ground or water. Over everything: the Rift's hairline crack in the sky, hanging dust, a fine grain and darker
 * corners. Gradients and one small pattern only: no filters, no animation.
 */

export type Relief = 'flat' | 'hills' | 'peaks' | 'dunes' | 'none';

export type Back = {
  /** Sky from the top, through the middle, to the horizon haze. */
  sky: [string, string, string];
  /** Ground at the horizon and at the front. */
  ground: [string, string];
  /** The colour of the far lands before haze. */
  far: string;
  relief: Relief;
  /** Where the light is, its colour and whether a sun or moon disc shows. */
  light?: Pt;
  glow?: string;
  disc?: 'sun' | 'moon';
  night?: boolean;
  water?: boolean;
  under?: boolean;
  indoor?: boolean;
  /** Snow on the far peaks. */
  snow?: boolean;
  clouds?: number;
  /** How thick the mist between the ridges lies, 0-1. */
  mist?: number;
  birds?: boolean;
};

export const B = {
  steppe: { sky: ['#6f93b0', '#c9d3c4', '#ecdcae'], ground: ['#b7a862', '#6e6430'], far: '#8a8a5a', relief: 'flat', light: [128, 22], glow: '#ffe2a0', disc: 'sun', clouds: 3, mist: 0.5, birds: true },
  dusk: { sky: ['#3a3d66', '#b98a86', '#f2c58a'], ground: ['#9a8250', '#4a3a26'], far: '#6a5a62', relief: 'hills', light: [126, 34], glow: '#ffc080', disc: 'sun', clouds: 3, mist: 0.55, birds: true },
  aurora: { sky: ['#071425', '#163a4e', '#3d6f7a'], ground: ['#c9d8e2', '#7d91a6'], far: '#5c7890', relief: 'peaks', snow: true, light: [120, 12], glow: '#9ef0c8', night: true, disc: 'moon', mist: 0.35 },
  snow: { sky: ['#7f97ae', '#c9d6de', '#eef1f2'], ground: ['#eef2f5', '#a9b8c8'], far: '#97a8bc', relief: 'peaks', snow: true, light: [36, 16], glow: '#fff6e0', clouds: 2, mist: 0.6 },
  barrow: { sky: ['#4b5a78', '#a8a4a4', '#e4c896'], ground: ['#7c8a4a', '#33391e'], far: '#5e6a58', relief: 'hills', light: [132, 30], glow: '#ffd29a', disc: 'sun', clouds: 2, mist: 0.6, birds: true },
  pine: { sky: ['#5d7f92', '#b3c6c0', '#e2e2c8'], ground: ['#5a7040', '#23301c'], far: '#3f5a48', relief: 'hills', light: [30, 14], glow: '#fff0c0', clouds: 2, mist: 0.7 },
  rock: { sky: ['#5a6680', '#a9adb8', '#dcd6cc'], ground: ['#7a7068', '#3a3430'], far: '#5e5a62', relief: 'peaks', light: [138, 18], glow: '#ffe2b8', clouds: 2, mist: 0.5 },
  sea: { sky: ['#5c8aae', '#bcd2d8', '#eee6cc'], ground: ['#4f8aa8', '#1d4660'], far: '#5a7a8a', relief: 'hills', light: [130, 22], glow: '#fff0c8', disc: 'sun', water: true, clouds: 3, mist: 0.5, birds: true },
  seaDusk: { sky: ['#2c2f5c', '#a87a8a', '#f4b880'], ground: ['#4a6a8a', '#1a2a44'], far: '#4a4a66', relief: 'hills', light: [126, 36], glow: '#ffc890', disc: 'sun', water: true, clouds: 3, mist: 0.45, birds: true },
  deep: { sky: ['#06223a', '#0f4f6e', '#2f8aa4'], ground: ['#b8a274', '#4a4030'], far: '#1c5a70', relief: 'hills', light: [80, -6], glow: '#bfefff', under: true, mist: 0.6 },
  city: { sky: ['#6b88a6', '#c4c8c4', '#eadcbc'], ground: ['#958a70', '#4a4234'], far: '#707080', relief: 'hills', light: [132, 18], glow: '#ffe8c0', disc: 'sun', clouds: 3, mist: 0.55, birds: true },
  fields: { sky: ['#7194b2', '#d6d6bc', '#f6e2a8'], ground: ['#d0b45a', '#6a5426'], far: '#9a9460', relief: 'hills', light: [24, 20], glow: '#fff0b8', disc: 'sun', clouds: 3, mist: 0.45, birds: true },
  meadow: { sky: ['#6a8cae', '#c4d2cc', '#ece4c0'], ground: ['#7d9448', '#2f3c1c'], far: '#5c7a52', relief: 'hills', light: [26, 16], glow: '#fff4cc', disc: 'sun', clouds: 3, mist: 0.5, birds: true },
  desert: { sky: ['#b27a52', '#e8c08a', '#fbe8c0'], ground: ['#dcb46a', '#8a5a2a'], far: '#c08a5a', relief: 'dunes', light: [60, 14], glow: '#fff4c8', disc: 'sun', mist: 0.45 },
  river: { sky: ['#6d98ae', '#cdd8c8', '#f2e2b8'], ground: ['#c2a25e', '#5a4426'], far: '#7a8a5a', relief: 'hills', light: [130, 18], glow: '#fff0c8', disc: 'sun', clouds: 2, mist: 0.5, birds: true },
  canyon: { sky: ['#7a4a52', '#d88a62', '#f8d6a8'], ground: ['#b8643a', '#5a2a18'], far: '#9c5232', relief: 'peaks', light: [134, 30], glow: '#ffd8a0', disc: 'sun', mist: 0.5, birds: true },
  jungle: { sky: ['#4a7a6a', '#a8c8a0', '#e4ecc0'], ground: ['#2f6a32', '#10261a'], far: '#2a5a3c', relief: 'hills', light: [140, 10], glow: '#f4ffc8', mist: 0.8 },
  night: { sky: ['#080a20', '#22244e', '#4a4a7a'], ground: ['#4a4458', '#1a1622'], far: '#2a2a4a', relief: 'hills', light: [128, 14], glow: '#f4f2d8', night: true, disc: 'moon', mist: 0.4 },
  forest: { sky: ['#5f8a80', '#bcd0b8', '#e8e6c6'], ground: ['#456a36', '#16261a'], far: '#2f5236', relief: 'hills', light: [30, 10], glow: '#fff6c8', clouds: 2, mist: 0.75 },
  grove: { sky: ['#08141e', '#1e3a44', '#3e6a6a'], ground: ['#2c4a3a', '#0c1810'], far: '#1e3a34', relief: 'hills', light: [130, 12], glow: '#c8fff0', night: true, disc: 'moon', mist: 0.7 },
  lake: { sky: ['#4f6e8e', '#b8c4c8', '#ece0c0'], ground: ['#4a7a8a', '#173040'], far: '#3a5a4a', relief: 'hills', light: [40, 18], glow: '#fff2d0', disc: 'sun', water: true, clouds: 2, mist: 0.7 },
  mountain: { sky: ['#5f7896', '#b4bfcc', '#e8e6e2'], ground: ['#6e7480', '#2e3038'], far: '#4e5872', relief: 'peaks', snow: true, light: [140, 14], glow: '#fff0d8', clouds: 3, mist: 0.6, birds: true },
  hall: { sky: ['#1e140f', '#3e2a1e', '#5e4430'], ground: ['#5a4232', '#20160e'], far: '#4a3628', relief: 'none', indoor: true, light: [56, 30], glow: '#ffb860' },
  cave: { sky: ['#0e0b10', '#221c22', '#3a3036'], ground: ['#4a4246', '#141012'], far: '#3a3438', relief: 'none', indoor: true, light: [40, 34], glow: '#ff9a50' },
} satisfies Record<string, Back>;

const STARS: Pt[] = [[14, 8], [36, 14], [58, 5], [88, 11], [104, 4], [118, 7], [146, 15], [130, 24], [24, 24], [70, 20], [152, 4], [6, 16], [96, 26], [46, 28], [80, 3], [140, 30]];

/** One ridge of land: a closed path and its top line, from a seed. */
function ridge(seed: number, k: number, relief: Relief) {
  const r = rng(seed * 7 + k * 131);
  const base = HORIZON - 15 + k * 4;
  const amp = { flat: [3, 2.6, 2.2, 1.4], hills: [8, 7, 5.6, 4], peaks: [17, 13, 9, 6], dunes: [5, 5, 4.4, 3.4], none: [0, 0, 0, 0] }[relief][k]!;
  const step = relief === 'peaks' ? 10 + r() * 8 : 18 + r() * 14;
  const p: Pt[] = [];
  for (let x = -12, i = 0; x < W + 24; x += step * (0.7 + r() * 0.6), i++) {
    const high = relief === 'peaks' ? i % 2 === 0 : true;
    p.push([x, base - amp * (high ? 0.35 + r() * 0.65 : r() * 0.3)]);
  }
  let top: string;
  if (relief === 'peaks') top = `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;
  else {
    top = `M${p[0]![0]} ${p[0]![1].toFixed(1)}`;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1]!;
      const [x1, y1] = p[i]!;
      top += ` Q${x0.toFixed(1)} ${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`;
    }
  }
  return { top, fill: `${top} L${W + 30} ${HORIZON + 1} L-14 ${HORIZON + 1} Z`, p, base, amp };
}

/** Everything behind the landmark: sky, light, far lands, mist and ground or water. */
export function Backdrop({ b, id, seed }: { b: Back; id: string; seed: number }) {
  const haze = b.sky[2];
  const glow = b.glow ?? '#fff8dc';
  const r = rng(seed);
  const cloudC = b.night ? mix(b.sky[0], b.sky[1], 0.6) : mix(b.sky[1], '#ffffff', 0.55);
  const cloudS = b.night ? mix(b.sky[0], '#000000', 0.2) : mix(b.sky[1], b.sky[0], 0.35);
  if (b.indoor) return <Indoor b={b} id={id} />;
  if (b.under) return <Under b={b} id={id} seed={seed} />;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.sky[0]} />
          <stop offset="0.5" stopColor={b.sky[1]} />
          <stop offset="0.75" stopColor={b.sky[2]} />
        </linearGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(b.ground[0], haze, 0.3)} />
          <stop offset="1" stopColor={b.ground[1]} />
        </linearGradient>
        <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={haze} stopOpacity={0} />
          <stop offset="1" stopColor={haze} stopOpacity={0.75} />
        </linearGradient>
        {b.light && (
          <radialGradient id={`${id}-light`} cx={b.light[0]} cy={b.light[1]} r={78} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={glow} stopOpacity={b.night ? 0.45 : 0.85} />
            <stop offset="0.25" stopColor={glow} stopOpacity={b.night ? 0.14 : 0.32} />
            <stop offset="1" stopColor={glow} stopOpacity={0} />
          </radialGradient>
        )}
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {b.light && <rect width={W} height={HORIZON + 2} fill={`url(#${id}-light)`} />}
      {b.night && STARS.map(([x, y], i) => (i % 4 === 0 ? <Star key={i} x={x} y={y} r={0.9} /> : <circle key={i} cx={x} cy={y} r={0.3 + (i % 3) * 0.15} fill="#f4f2ff" opacity={0.55 + (i % 3) * 0.15} />))}
      {b.light && b.disc === 'sun' && (
        <>
          <circle cx={b.light[0]} cy={b.light[1]} r={7.5} fill={glow} opacity={0.25} />
          <circle cx={b.light[0]} cy={b.light[1]} r={4.4} fill={mix(glow, '#ffffff', 0.55)} />
        </>
      )}
      {b.light && b.disc === 'moon' && (
        <>
          <circle cx={b.light[0]} cy={b.light[1]} r={6.5} fill={glow} opacity={0.12} />
          <path d={`M${b.light[0]} ${b.light[1] - 3.6} A3.6 3.6 0 1 0 ${b.light[0]} ${b.light[1] + 3.6} A2.7 3.6 0 1 1 ${b.light[0]} ${b.light[1] - 3.6} Z`} fill="#f2eedc" />
        </>
      )}
      {Array.from({ length: b.clouds ?? 0 }, (_, i) => {
        const x = 14 + r() * 132;
        const y = 7 + i * 6 + r() * 5;
        const w = 12 + r() * 14;
        const h = 2 + r() * 2.4;
        return (
          <g key={i} opacity={0.85 - i * 0.12}>
            <path d={`M${x - w} ${y} Q${x - w * 0.5} ${y - h} ${x - w * 0.1} ${y - h * 0.7} Q${x + w * 0.3} ${y - h * 1.35} ${x + w * 0.62} ${y - h * 0.5} Q${x + w} ${y - h * 0.3} ${x + w} ${y} Z`} fill={cloudC} />
            <path d={`M${x - w * 0.85} ${y + 0.1} L${x + w * 0.95} ${y + 0.1}`} stroke={cloudS} strokeWidth={0.7} strokeLinecap="round" opacity={0.6} />
          </g>
        );
      })}
      {b.birds && <Birds list={[[30 + r() * 60, 12 + r() * 8, 0.8], [36 + r() * 60, 16 + r() * 6, 0.6], [44 + r() * 60, 10 + r() * 6, 0.7]]} c={mix(b.sky[0], '#000000', 0.5)} o={0.55} />}
      {b.relief !== 'none' && [0, 1, 2, 3].map((k) => {
        const g = ridge(seed, k, b.relief);
        const c = mix(b.far, haze, [0.78, 0.6, 0.4, 0.2][k]!);
        return (
          <g key={k}>
            <path d={g.fill} fill={c} />
            {(b.relief === 'peaks' || b.relief === 'dunes') && g.p.map(([x, y], i) => {
              const n = g.p[i + 1];
              if (!n || n[1] < y) return null;
              const foot = b.relief === 'dunes' ? HORIZON + 1 : y + (HORIZON + 1 - y) * 0.9;
              return <path key={i} d={`M${x.toFixed(1)} ${y.toFixed(1)} L${n[0].toFixed(1)} ${n[1].toFixed(1)} L${n[0].toFixed(1)} ${HORIZON + 1} L${(x + (n[0] - x) * 0.25).toFixed(1)} ${foot.toFixed(1)} Z`} fill="#000" opacity={0.1 + k * 0.03} />;
            })}
            {b.snow && k < 2 && g.p.map(([x, y], i) => {
              const n = g.p[i + 1];
              const pv = g.p[i - 1];
              if (!n || !pv || y > n[1] || y > pv[1] || g.base - y < g.amp * 0.55) return null;
              const d = 3.4 - k;
              return <path key={`s${i}`} d={`M${x} ${y} L${x + (n[0] - x) * (d / 10)} ${y + (n[1] - y) * (d / 10)} L${x + 0.6} ${y + d * 0.7} L${x - 0.8} ${y + d * 0.9} L${x + (pv[0] - x) * (d / 10)} ${y + (pv[1] - y) * (d / 10)} Z`} fill={mix('#ffffff', haze, 0.25 + k * 0.15)} />;
            })}
            <path d={g.top} fill="none" stroke={mix(c, '#ffffff', 0.4)} strokeWidth={0.35} opacity={0.55} />
            <rect x={0} y={g.base - g.amp * 0.4} width={W} height={HORIZON + 1 - (g.base - g.amp * 0.4)} fill={`url(#${id}-mist)`} opacity={(b.mist ?? 0.5) * (k === 3 ? 0.6 : 1)} />
          </g>
        );
      })}
      {b.water ? <Water b={b} id={id} seed={seed} /> : (
        <>
          <rect y={HORIZON} width={W} height={H - HORIZON} fill={`url(#${id}-ground)`} />
          <path d={`M0 ${HORIZON + 4.5} Q40 ${HORIZON + 2.6} 80 ${HORIZON + 4.2} T160 ${HORIZON + 3.6} L160 64 L0 64 Z`} fill={mix(b.ground[0], b.ground[1], 0.35)} opacity={0.55} />
          <path d={`M0 ${HORIZON + 10} Q36 ${HORIZON + 7.4} 76 ${HORIZON + 9.6} T160 ${HORIZON + 8.4} L160 64 L0 64 Z`} fill={mix(b.ground[0], b.ground[1], 0.7)} opacity={0.5} />
          <path d={`M0 ${HORIZON} L${W} ${HORIZON}`} stroke={mix(b.ground[0], '#ffffff', 0.35)} strokeWidth={0.3} opacity={0.5} />
          {Array.from({ length: 14 }, (_, i) => {
            const x = r() * W;
            const y = HORIZON + 3 + r() * 16;
            const l = 1 + (y - HORIZON) * 0.18;
            return <path key={i} d={`M${x.toFixed(1)} ${y.toFixed(1)} l${l.toFixed(1)} 0`} stroke={i % 3 ? '#000' : '#fff'} strokeOpacity={i % 3 ? 0.14 : 0.18} strokeWidth={0.5} strokeLinecap="round" />;
          })}
        </>
      )}
    </>
  );
}

/** Open water from the horizon: graded, with a path of light and broken wave lines. */
function Water({ b, id, seed }: { b: Back; id: string; seed: number }) {
  const r = rng(seed + 3);
  const glow = b.glow ?? '#fff8dc';
  const lx = b.light?.[0] ?? 80;
  return (
    <>
      <rect y={HORIZON} width={W} height={H - HORIZON} fill={`url(#${id}-ground)`} />
      <path d={`M${lx - 7} ${HORIZON} L${lx + 7} ${HORIZON} L${lx + 20} 64 L${lx - 20} 64 Z`} fill={glow} opacity={0.14} />
      {Array.from({ length: 7 }, (_, i) => {
        const y = HORIZON + 1 + i * i * 0.3 + i * 0.9;
        const spread = 2 + i * 1.6;
        const x = lx + (r() - 0.5) * spread * 2;
        const w = 1 + i * 0.5 + r() * 1.5;
        return <path key={i} d={`M${(x - w / 2).toFixed(1)} ${y.toFixed(1)} l${w.toFixed(1)} 0`} stroke={mix(glow, '#ffffff', 0.4)} strokeWidth={0.35 + i * 0.05} strokeLinecap="round" opacity={0.7 - i * 0.07} />;
      })}
      {Array.from({ length: 16 }, (_, i) => {
        const y = HORIZON + 2 + r() * 16;
        const x = r() * W;
        const w = 1.5 + (y - HORIZON) * 0.35;
        return <path key={`w${i}`} d={`M${x.toFixed(1)} ${y.toFixed(1)} q${(w / 2).toFixed(1)} -0.8 ${w.toFixed(1)} 0`} stroke={i % 2 ? mix(b.ground[0], '#ffffff', 0.45) : mix(b.ground[1], '#000000', 0.2)} strokeWidth={0.4} fill="none" strokeLinecap="round" opacity={0.6} />;
      })}
      <path d={`M0 ${HORIZON} L${W} ${HORIZON}`} stroke={mix(b.sky[2], '#ffffff', 0.4)} strokeWidth={0.4} opacity={0.6} />
    </>
  );
}

/** Under the sea: light falling through water, drifting motes and a sandy floor with far rocks in the haze. */
function Under({ b, id, seed }: { b: Back; id: string; seed: number }) {
  const r = rng(seed + 5);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.sky[2]} />
          <stop offset="0.45" stopColor={b.sky[1]} />
          <stop offset="1" stopColor={b.sky[0]} />
        </linearGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(b.ground[0], b.sky[1], 0.35)} />
          <stop offset="1" stopColor={b.ground[1]} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      <path d="M0 4 Q10 2 20 4 T40 4 T60 4 T80 4 T100 4 T120 4 T140 4 T160 4" stroke="#dff8ff" strokeWidth={0.5} fill="none" opacity={0.45} />
      {[[44, 9], [70, 14], [98, 8], [124, 11]].map(([x, w]) => <path key={x} d={`M${x! - w! / 2} -2 L${x! + w! / 2} -2 L${x! + w! * 1.8} 64 L${x! - w! * 0.4} 64 Z`} fill="#d8f6ff" opacity={0.07} />)}
      {[0, 1].map((k) => {
        const g = ridge(seed, k + 1, 'hills');
        return <path key={k} d={`${g.top} L${W + 30} 64 L-14 64 Z`} transform={`translate(0 ${10 + k * 6})`} fill={mix(b.far, b.sky[1], 0.55 - k * 0.2)} />;
      })}
      <path d="M0 53 Q30 48 60 52 T120 51 T160 49 L160 64 L0 64 Z" fill={`url(#${id}-ground)`} />
      {[55, 58, 61].map((y, i) => <path key={y} d={`M${-4 + i * 7} ${y} q8 -1.4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0`} stroke="#fff4dc" strokeWidth={0.3} fill="none" opacity={0.35} />)}
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={r() * W} cy={r() * 48} r={0.25 + r() * 0.5} fill="#e8fbff" opacity={0.25 + r() * 0.4} />)}
      {[[22, 30], [128, 20], [140, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1} fill="none" stroke="#e8fbff" strokeWidth={0.3} opacity={0.6} />)}
    </>
  );
}

/** Indoors: a back wall of stone or timber with arches, a lamp's pool of light, a floor running to the eye. */
function Indoor({ b, id }: { b: Back; id: string }) {
  const glow = b.glow ?? '#ffb860';
  const [lx, ly] = b.light ?? [56, 30];
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.sky[0]} />
          <stop offset="1" stopColor={b.sky[2]} />
        </linearGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.ground[0]} />
          <stop offset="1" stopColor={b.ground[1]} />
        </linearGradient>
        <radialGradient id={`${id}-light`} cx={lx} cy={ly} r={70} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={glow} stopOpacity={0.55} />
          <stop offset="0.35" stopColor={glow} stopOpacity={0.16} />
          <stop offset="1" stopColor={glow} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {[10, 20, 30, 40].map((y, i) => <path key={y} d={`M0 ${y} L${W} ${y}`} stroke="#000" strokeOpacity={0.2} strokeWidth={0.4} />)}
      {[0, 1, 2, 3].map((row) => Array.from({ length: 9 }, (_, i) => <path key={`${row}-${i}`} d={`M${i * 20 + (row % 2) * 10} ${row * 10} l0 10`} stroke="#000" strokeOpacity={0.16} strokeWidth={0.4} />))}
      {[24, 136].map((x) => (
        <g key={x}>
          <path d={`M${x - 9} ${HORIZON} L${x - 9} 20 Q${x} 10 ${x + 9} 20 L${x + 9} ${HORIZON} Z`} fill="#000" opacity={0.35} />
          <path d={`M${x - 9} 20 Q${x} 10 ${x + 9} 20`} stroke={mix(b.sky[2], '#ffffff', 0.2)} strokeWidth={0.4} fill="none" opacity={0.4} />
        </g>
      ))}
      <rect y={HORIZON} width={W} height={H - HORIZON} fill={`url(#${id}-ground)`} />
      {[-90, -50, -20, 20, 50, 90].map((d) => <path key={d} d={`M80 ${HORIZON} L${80 + d * 1.8} 64`} stroke="#000" strokeOpacity={0.18} strokeWidth={0.4} />)}
      {[50, 56].map((y) => <path key={y} d={`M0 ${y} L${W} ${y}`} stroke="#000" strokeOpacity={0.16} strokeWidth={0.4} />)}
      <path d={`M0 ${HORIZON} L${W} ${HORIZON}`} stroke={INK} strokeWidth={0.4} opacity={0.6} />
      <rect width={W} height={H} fill={`url(#${id}-light)`} />
    </>
  );
}

/** The world falling apart (Jacob 2026-12-10): a hairline crack of pale light in the sky, placed by the seed. */
function Rift({ seed, night }: { seed: number; night: boolean }) {
  const r = rng(seed * 3 + 11);
  const x = 20 + r() * 120;
  const len = 8 + r() * 8;
  const p: Pt[] = [[x, -1]];
  for (let i = 1; i <= 4; i++) p.push([x + (r() - 0.5) * 5, (len * i) / 4]);
  const d = `M${p.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L')}`;
  const [bx, by] = p[2]!;
  const [cx, cy] = p[3]!;
  const side = r() > 0.5 ? 1 : -1;
  const branch = `M${bx.toFixed(1)} ${by.toFixed(1)} l${(side * 3).toFixed(1)} 1.6 l${(side * 1.4).toFixed(1)} 2 M${cx.toFixed(1)} ${cy.toFixed(1)} l${(-side * 2.2).toFixed(1)} 1.4`;
  const c = night ? '#e8e6ff' : '#fdfbff';
  return (
    <g opacity={0.75}>
      <Crack d={d} c={c} w={0.5} />
      <path d={branch} stroke={c} strokeWidth={0.3} fill="none" opacity={0.7} strokeLinecap="round" />
    </g>
  );
}

/** Drawn over everything: the Rift, dust, grain, a grade that darkens the foot, darker corners and dark grass. */
export function Atmosphere({ b, id, seed }: { b: Back; id: string; seed: number }) {
  const r = rng(seed + 17);
  const deep = b.night || b.indoor || b.under;
  const blade = mix(b.ground[1], '#000000', 0.5);
  return (
    <>
      <defs>
        <pattern id={`${id}-grain`} width={9} height={9} patternUnits="userSpaceOnUse">
          {[[1, 2, 0], [4, 7, 1], [7, 1, 0], [6, 5, 1], [2, 6, 0], [8, 8, 1], [3, 4, 0]].map(([x, y, w], i) => <circle key={i} cx={x} cy={y} r={0.22} fill={w ? '#ffffff' : '#000000'} opacity={w ? 0.09 : 0.12} />)}
        </pattern>
        <linearGradient id={`${id}-grade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c1a30" stopOpacity={deep ? 0.05 : 0.1} />
          <stop offset="0.6" stopColor="#1c1a30" stopOpacity={0} />
          <stop offset="1" stopColor="#0c0a12" stopOpacity={0.32} />
        </linearGradient>
        <radialGradient id={`${id}-vig`} cx="80" cy="30" r="96" gradientUnits="userSpaceOnUse">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={deep ? 0.6 : 0.4} />
        </radialGradient>
      </defs>
      <g pointerEvents="none">
        {!b.indoor && !b.under && <Rift seed={seed} night={!!b.night} />}
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={4 + r() * 152} cy={8 + r() * 52} r={0.3 + r() * 0.55} fill="#cdc8d2" opacity={0.25 + r() * 0.3} />)}
        {!b.water && !b.under && !b.indoor && (
          <>
            <Grass x={3} y={64.5} s={1.1} c={blade} n={8} />
            <Grass x={10} y={65} s={0.8} c={blade} n={5} />
            <Grass x={156} y={65} s={0.9} c={blade} n={6} />
          </>
        )}
        <rect width={W} height={H} fill={`url(#${id}-grade)`} />
        <rect width={W} height={H} fill={`url(#${id}-grain)`} />
        <rect width={W} height={H} fill={`url(#${id}-vig)`} />
      </g>
    </>
  );
}

/** A location's picture: its backdrop and what stands in it. `draw` gets the picture's id for its own gradients. */
export type Landmark = { back: Back; draw: (id: string) => ReactNode; wide?: boolean };
/** A scene's own drawing, in the right part of the picture. */
export type Motif = (id: string) => ReactNode;
