import { B, type Landmark, type Motif } from './backdrop';
import { Birds, Crack, Dust, Figure, Glow, Hero, INK, Lantern, Rock, edge, mix, thin } from './kit';

/* ------------------------------------------------------------------------------------------ */
/* Parts of the sea                                                                             */
/* ------------------------------------------------------------------------------------------ */

/** A house on stilts: posts into the water with faint reflections, timber walls, a thatched roof lit on the left. */
function StiltHouse({ x, y, w = 18, h = 9, roof = '#3f8a86', wall = '#b88a5a', water = 52 }: { x: number; y: number; w?: number; h?: number; roof?: string; wall?: string; water?: number }) {
  const posts = [x + 1.5, x + w / 2, x + w - 1.5];
  return (
    <g>
      {posts.map((px) => (
        <g key={px}>
          <path d={`M${px} ${y} L${px} ${water}`} stroke="#3a2618" strokeWidth={1.1} />
          <path d={`M${px} ${water + 1} L${px} ${water + 6}`} stroke="#3a2618" strokeWidth={0.9} opacity={0.25} strokeDasharray="1.4 1" />
        </g>
      ))}
      <path d={`M${x - 2} ${y} L${x + w + 2} ${y} L${x + w + 2} ${y + 1.4} L${x - 2} ${y + 1.4} Z`} fill="#5a3a22" {...thin} />
      <rect x={x} y={y - h} width={w} height={h} fill={wall} {...edge} />
      {[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M${x} ${y - h * f} L${x + w} ${y - h * f}`} stroke="#000" strokeOpacity={0.15} strokeWidth={0.3} />)}
      <rect x={x + w * 0.62} y={y - h} width={w * 0.38} height={h} fill="#000" opacity={0.2} />
      <rect x={x + 2} y={y - h + 2.4} width={3} height={3} fill="#ffcf6a" {...thin} />
      <rect x={x + w / 2 - 1.4} y={y - 4.6} width={2.8} height={4.6} fill="#2a1a10" />
      <path d={`M${x - 2.4} ${y - h} L${x + w / 2} ${y - h - w * 0.42} L${x + w + 2.4} ${y - h} Z`} fill={roof} {...edge} />
      <path d={`M${x + w / 2} ${y - h - w * 0.42} L${x + w + 2.4} ${y - h} L${x + w / 2 + 2} ${y - h} Z`} fill="#000" opacity={0.22} />
      {[0.3, 0.6].map((f) => <path key={f} d={`M${x + w / 2 - (w / 2 + 2.4) * f} ${y - h - w * 0.42 * (1 - f)} l-1 2`} stroke="#fff" strokeWidth={0.3} opacity={0.35} />)}
    </g>
  );
}

/** A plank deck over water, from x1 to x2, its top at y. */
const Deck = ({ x1, x2, y }: { x1: number; x2: number; y: number }) => (
  <g>
    {Array.from({ length: Math.floor((x2 - x1) / 9) + 1 }, (_, i) => <path key={i} d={`M${x1 + 2 + i * 9} ${y} L${x1 + 2 + i * 9} 66`} stroke="#2e1e12" strokeWidth={1} />)}
    <path d={`M${x1} ${y} L${x2} ${y} L${x2} ${y + 2.2} L${x1} ${y + 2.2} Z`} fill="#6a4a2e" {...edge} />
    {Array.from({ length: Math.floor((x2 - x1) / 4) }, (_, i) => <path key={i} d={`M${x1 + 4 + i * 4} ${y} l0 2.2`} stroke="#2e1e12" strokeWidth={0.25} />)}
    <path d={`M${x1} ${y + 0.3} L${x2} ${y + 0.3}`} stroke="#c8a070" strokeWidth={0.35} opacity={0.6} />
  </g>
);

/** Sand at the front, for scenes on the shore. */
const Shore = ({ y = 55 }: { y?: number }) => (
  <g>
    <path d={`M100 ${y + 2} Q120 ${y - 1} 140 ${y} T164 ${y - 1} L164 66 L100 66 Z`} fill="#c8aa74" {...thin} />
    <path d={`M100 ${y + 2} Q120 ${y - 1} 140 ${y} T164 ${y - 1}`} stroke="#f4f0e0" strokeWidth={0.6} fill="none" opacity={0.8} />
    <path d={`M100 ${y + 6} Q130 ${y + 4} 164 ${y + 6} L164 66 L100 66 Z`} fill="#8a6a40" opacity={0.35} />
  </g>
);

/** A small boat, with a sail if asked. */
function Boat({ x, y, s = 1, c = '#6a4226', sail, flip = false }: { x: number; y: number; s?: number; c?: string; sail?: string; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-8 -2 L8 -2 L6 1 L-6 1 Z" fill={c} {...edge} />
      <path d="M-8 -2 L8 -2" stroke="#c89a6a" strokeWidth={0.4} />
      <path d="M-6.4 1.6 L6.4 1.6" stroke="#000" strokeWidth={0.6} opacity={0.25} />
      {sail && (
        <>
          <path d="M0 -2 L0 -16" stroke="#3a2618" strokeWidth={0.6} />
          <path d="M0.4 -15.6 Q6 -10 6.4 -3 L0.4 -3 Z" fill={sail} {...thin} />
          <path d="M0.4 -15.6 Q3 -10 3.4 -3 L0.4 -3 Z" fill="#fff" opacity={0.25} />
        </>
      )}
    </g>
  );
}

/** A swimmer, the hero under water: lying in the water with a red scarf trailing, a small lamp ahead. */
function Swimmer({ x, y, s = 1, rot = 0, lamp = true }: { x: number; y: number; s?: number; rot?: number; lamp?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {lamp && <Glow x={10} y={0} r={9} c="#ffe6a0" />}
      <path d="M-9 -1 Q-4 -3 2 -2.4 Q6 -2 7 -0.4 Q6 1.4 2 1.4 Q-4 1.8 -9 1 Z" fill="#231e2c" />
      <circle cx={8.6} cy={-0.8} r={2.2} fill="#231e2c" />
      <path d="M-9 -1 L-13 -3 M-9 1 L-13 2.4" stroke="#231e2c" strokeWidth={1.1} strokeLinecap="round" />
      <path d="M4 -2 L10 -3.6" stroke="#231e2c" strokeWidth={1.1} strokeLinecap="round" />
      <path d="M5 -1.8 Q0 -4 -4 -3.4" stroke="#b8332a" strokeWidth={0.9} fill="none" strokeLinecap="round" />
      <path d="M-4 -2.8 Q2 -3.2 7 -1.6" stroke="#bfefff" strokeWidth={0.35} fill="none" opacity={0.7} />
      {lamp && <rect x={9.6} y={-4.6} width={2} height={2.4} rx={0.4} fill="#ffe6a0" stroke={INK} strokeWidth={0.25} />}
      {[[12, -6, 0.6], [13, -9, 0.4], [11.4, -11, 0.5]].map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r} fill="none" stroke="#e8fbff" strokeWidth={0.25} />)}
    </g>
  );
}

/** A small fish, lit on its back. */
const Fish = ({ x, y, s = 1, c = '#c8d8e0', flip = false }: { x: number; y: number; s?: number; c?: string; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-3 0 Q0 -2 3 0 Q0 2 -3 0 Z M-3 0 L-5 -1.4 L-5 1.4 Z" fill={c} />
    <path d="M-2.4 -0.4 Q0 -1.8 2.6 -0.3" stroke="#fff" strokeWidth={0.25} fill="none" opacity={0.7} />
    <circle cx={1.8} cy={-0.2} r={0.3} fill={INK} />
  </g>
);

/** A branching coral, lit on the left. */
function Coral({ x, y, s = 1, c = '#e06a7a' }: { x: number; y: number; s?: number; c?: string }) {
  const d = 'M0 0 L0 -7 M0 -4 L-4 -9 L-5 -13 M-4 -9 L-1.6 -12 M0 -7 L3 -11 L2.4 -15 M3 -11 L6 -13';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
      <path d={d} stroke={mix(c, '#000000', 0.25)} strokeWidth={2.2} />
      <path d={d} stroke={c} strokeWidth={1.4} />
      <path d="M-0.4 -1 L-0.4 -6.4 M-4.4 -9.4 L-5.2 -12.4 M2.6 -11.4 L2.2 -14.4" stroke={mix(c, '#ffffff', 0.45)} strokeWidth={0.5} />
    </g>
  );
}

/** A fan coral: a lattice in a half disc. */
const Fan = ({ x, y, s = 1, c = '#c86ad0' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 L-7 -9 Q0 -14 7 -9 Z" fill={c} opacity={0.55} />
    <path d="M0 0 L-7 -9 M0 0 L-3.6 -11.6 M0 0 L0 -12.4 M0 0 L3.6 -11.6 M0 0 L7 -9 M-5 -6.4 Q0 -9.2 5 -6.4 M-6 -9 Q0 -12.6 6 -9" stroke={mix(c, '#ffffff', 0.3)} strokeWidth={0.35} fill="none" />
    <path d="M0 0 L0 1.6" stroke={mix(c, '#000000', 0.4)} strokeWidth={0.8} />
  </g>
);

/** Kelp strands rising and swaying. */
const Kelp = ({ x, y, h = 20, c = '#3a7a4a' }: { x: number; y: number; h?: number; c?: string }) => (
  <g fill="none" strokeLinecap="round">
    <path d={`M${x} ${y} q-3 ${-h * 0.25} 0 ${-h * 0.5} t0 ${-h * 0.5}`} stroke={c} strokeWidth={1.3} />
    <path d={`M${x + 2} ${y} q3 ${-h * 0.2} 0 ${-h * 0.4} t0 ${-h * 0.4}`} stroke={mix(c, '#000000', 0.2)} strokeWidth={1.1} />
  </g>
);

/** A Myrmid: a figure with a fin crest on its head. */
const Myrmid = (p: { x: number; y: number; s?: number; flip?: boolean; accent?: string; pose?: 'stand' | 'staff' | 'kneel' | 'reach' | 'point' | 'arms'; c?: string }) => (
  <g>
    <Figure {...p} c={p.c ?? '#1e3036'} hood={false} rim="#bfefff" />
    <g transform={`translate(${p.x} ${p.y}) scale(${p.flip ? -(p.s ?? 1) : (p.s ?? 1)} ${p.s ?? 1})`}>
      <path d={`M-1.6 ${p.pose === 'kneel' ? -12.6 : -16} L-0.6 ${p.pose === 'kneel' ? -15.6 : -19} L0.6 ${p.pose === 'kneel' ? -13 : -16.4} L1.8 ${p.pose === 'kneel' ? -14.6 : -18}`} stroke="#3a8a86" strokeWidth={0.8} fill="none" strokeLinejoin="round" />
    </g>
  </g>
);

/* ------------------------------------------------------------------------------------------ */
/* Locations                                                                                    */
/* ------------------------------------------------------------------------------------------ */

export const LANDMARKS: Record<string, Landmark> = {
  stilts: { back: B.sea, draw: () => (<>
    {[[96, 42], [104, 42.6], [111, 42.2]].map(([x, y]) => <g key={x} opacity={0.5}><path d={`M${x} ${y} l0 4 M${x! + 4} ${y} l0 4`} stroke="#7a8a94" strokeWidth={0.4} /><path d={`M${x! - 1} ${y} L${x! + 2} ${y! - 2.4} L${x! + 5} ${y} Z`} fill="#8aa0a8" /></g>)}
    <path d="M32 33 Q38 37 44 30 M66 30 Q72 35 78 34" stroke="#3a2618" strokeWidth={0.8} fill="none" />
    <path d="M32 31 Q38 35 44 28 M66 28 Q72 33 78 32" stroke="#3a2618" strokeWidth={0.3} fill="none" />
    <StiltHouse x={12} y={36} w={18} h={9} roof="#3f8a86" wall="#b88a5a" />
    <StiltHouse x={46} y={32} w={20} h={10} roof="#2f6a7a" wall="#c49a64" water={53} />
    <StiltHouse x={80} y={37} w={16} h={8} roof="#4a9a8a" wall="#a87a4e" />
    <Lantern x={39} y={38} s={0.6} r={6} /><Lantern x={72} y={36} s={0.6} r={6} />
    <Boat x={40} y={56} s={0.9} c="#5a3a22" />
    <Figure x={40} y={53.6} s={0.45} c="#1e3036" hood={false} />
  </>) },
  market: { back: B.seaDusk, draw: () => (<>
    <path d="M0 26 Q30 34 60 28 T116 30" stroke="#2a1a10" strokeWidth={0.3} fill="none" />
    {[6, 16, 28, 40, 52, 64, 76, 88, 100].map((x, i) => <g key={x}><path d={`M${x} ${27.4 + Math.sin(i) * 1.6} l0 1.4`} stroke={INK} strokeWidth={0.25} /><circle cx={x} cy={29.4 + Math.sin(i) * 1.6} r={0.9} fill={['#ffcf6a', '#ff9a5a', '#ffe08a'][i % 3]} /><circle cx={x} cy={29.4 + Math.sin(i) * 1.6} r={2.4} fill="#ffcf6a" opacity={0.15} /></g>)}
    {[['#c0503a', 10, 50, 1], ['#d8a43a', 44, 52, 1.1], ['#3a8a86', 80, 50, 0.95]].map(([c, x, y, s]) => (
      <g key={x as number} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-2 4 L26 4 L23 7 L1 7 Z" fill="#4a3020" {...edge} />
        <path d="M2 4 L2 -6 M22 4 L22 -6" stroke="#2a1a10" strokeWidth={0.7} />
        <path d="M-1 -6 L25 -6 L22 -10 L2 -10 Z" fill={c as string} {...edge} />
        {[4, 8, 12, 16, 20].map((sx) => <path key={sx} d={`M${sx} -10 L${sx - 0.6} -6`} stroke="#fff" strokeWidth={0.9} opacity={0.35} />)}
        <path d="M13 -10 L22 -10 L25 -6 L16 -6 Z" fill="#000" opacity={0.18} />
        {[5, 9, 13, 17].map((gx, i) => <circle key={gx} cx={gx} cy={2.6} r={1.5} fill={['#f4c040', '#e8e0d0', '#e07a5a', '#9ad0c0'][i]} {...thin} />)}
        <Lantern x={19} y={-3} s={0.5} r={5} />
      </g>
    ))}
    <Boat x={70} y={60} s={0.8} c="#5a3a22" flip />
  </>) },
  reef: { back: B.deep, wide: true, draw: () => (<>
    <Kelp x={8} y={60} h={30} /><Kelp x={100} y={58} h={24} c="#2f6a4a" /><Kelp x={150} y={60} h={34} />
    <g opacity={0.55}><Coral x={30} y={52} s={0.8} c="#9a7a9a" /><Fan x={70} y={51} s={0.9} c="#7a8aa0" /><Coral x={112} y={52} s={0.7} c="#8a7a8a" /></g>
    <Coral x={18} y={58} s={1.2} c="#e06a7a" /><Fan x={42} y={57} s={1.2} c="#c86ad0" /><Coral x={86} y={58} s={1.1} c="#f09a4a" /><Coral x={128} y={59} s={1.3} c="#e06a7a" /><Fan x={142} y={58} s={0.9} c="#f0c04a" />
    <g transform="translate(62 58)">
      <Glow x={0} y={-3} r={12} c="#fff4d8" />
      <path d="M-7 0 Q-7 -3 0 -3.6 Q7 -3 7 0 Q0 1.4 -7 0 Z" fill="#d8c8b8" {...edge} />
      <path d="M-7 -2 Q-6 -10 0 -10 Q6 -10 7 -2 Q0 -4.6 -7 -2 Z" fill="#e8dccc" {...edge} />
      {[-4, -1.4, 1.4, 4].map((x) => <path key={x} d={`M${x} -3.6 L${x * 1.3} -9.4`} stroke="#a8988a" strokeWidth={0.3} />)}
      <circle cx={0} cy={-2.2} r={1.8} fill="#f4f0ec" {...thin} /><circle cx={-0.6} cy={-2.8} r={0.5} fill="#fff" />
    </g>
    {[[30, 20], [38, 24], [34, 28], [96, 14], [104, 18], [100, 22], [108, 20]].map(([x, y], i) => <Fish key={i} x={x!} y={y!} s={0.8} c={i < 3 ? '#f4d04a' : '#c8e0e8'} />)}
  </>) },
  temple: { back: B.deep, draw: () => (<>
    <path d="M6 54 L104 54 L100 50 L10 50 Z" fill="#7a9690" {...edge} />
    <path d="M10 50 L100 50 L96 46.6 L14 46.6 Z" fill="#8aa8a0" {...edge} />
    {[20, 36, 52, 68, 86].map((x, i) => (
      i === 3 ? <g key={x}><rect x={x - 3} y={38} width={6} height={8.6} fill="#a8c0b8" {...edge} /><path d={`M${x - 3} 38 L${x - 1} 36 L${x + 1} 38.6 L${x + 3} 37 L${x + 3} 38`} fill="#a8c0b8" {...thin} /></g>
        : <g key={x}><rect x={x - 3} y={22} width={6} height={24.6} fill="#a8c0b8" {...edge} /><rect x={x + 0.6} y={22} width={2.4} height={24.6} fill="#000" opacity={0.18} />{[26, 32, 38, 44].map((y) => <path key={y} d={`M${x - 3} ${y} l6 0`} stroke="#000" strokeOpacity={0.12} strokeWidth={0.3} />)}<rect x={x - 4} y={20} width={8} height={2.4} fill="#b8ccc4" {...thin} /></g>
    ))}
    <g transform="rotate(-7 56 20)"><path d="M12 20 L56 9 L100 20 Z" fill="#9ab4ac" {...edge} /><path d="M56 9 L100 20 L74 20 Z" fill="#000" opacity={0.15} /><circle cx={56} cy={16} r={2.4} fill="none" stroke="#5a7a72" strokeWidth={0.5} /></g>
    <path d="M44 46.6 L44 34 Q52 28 60 34 L60 46.6 Z" fill="#06141c" />
    <Glow x={52} y={40} r={9} c="#7af0e0" o={0.8} />
    <g transform="translate(96 54)"><path d="M-6 0 Q-7 -6 -3 -8 Q2 -9 4 -5 Q5 -2 4 0 Z" fill="#8aa8a0" {...edge} /><path d="M-3.4 -4.6 L-1.4 -4.6 M0.4 -4.6 L2.4 -4.6 M-1.6 -2 Q-0.4 -1.4 1 -2" stroke="#4a6a62" strokeWidth={0.4} /></g>
    <Kelp x={8} y={56} h={22} /><Kelp x={106} y={56} h={18} c="#2f6a4a" />
    <Crack d="M74 50 L77 48 L76 46" c="#bff8ff" w={0.4} />
  </>) },
  lighthouse: { back: B.seaDusk, draw: (id) => (<>
    <defs>
      <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff2c0" stopOpacity={0.55} />
        <stop offset="1" stopColor="#fff2c0" stopOpacity={0} />
      </linearGradient>
    </defs>
    <path d="M56 15 L132 4 L132 26 Z" fill={`url(#${id}-beam)`} />
    <path d="M56 15 L-10 6 L-10 22 Z" fill={`url(#${id}-beam)`} transform="scale(-1 1) translate(-112 0)" opacity={0.5} />
    <path d="M12 50 Q20 42 34 41 Q50 38 70 41 Q90 42 100 50 Z" fill="#4a4248" {...edge} />
    <path d="M60 39.6 Q90 42 100 50 L76 50 Q72 44 60 39.6 Z" fill="#000" opacity={0.25} />
    <Rock x={22} y={50} w={10} h={5} c="#5a5258" /><Rock x={90} y={50.4} w={9} h={4} c="#5a5258" />
    <path d="M10 50 q3 -1.4 6 0 t6 0 M86 51 q3 -1.4 6 0 t6 0" stroke="#ffffff" strokeWidth={0.6} fill="none" opacity={0.8} />
    <g transform="translate(72 41)"><rect x={-4} y={-6} width={9} height={6} fill="#b8a888" {...edge} /><path d="M-5 -6 L0.5 -9.6 L6 -6 Z" fill="#6a3a2a" {...edge} /><rect x={-2.4} y={-4.4} width={2} height={2} fill="#ffcf6a" /></g>
    <path d="M50 40 L52.4 17 L59.6 17 L62 40 Z" fill="#e8e0d0" {...edge} />
    <path d="M56 17 L59.6 17 L62 40 L57 40 Z" fill="#000" opacity={0.15} />
    <path d="M50.8 33 L61.2 33 L61.6 36.6 L50.4 36.6 Z M51.7 24.6 L60.3 24.6 L60.7 28 L51.3 28 Z" fill="#b03a2e" />
    <rect x={51.6} y={15.6} width={8.8} height={1.6} fill="#3a3440" {...thin} />
    <Glow x={56} y={13} r={12} c="#fff2c0" />
    <rect x={53.2} y={10.4} width={5.6} height={5.2} fill="#ffe8a0" {...edge} />
    <path d="M52.4 10.4 L56 7 L59.6 10.4 Z" fill="#3a3440" {...edge} />
  </>) },
  bay: { back: B.sea, draw: () => (<>
    <Boat x={100} y={44.8} s={0.4} sail="#e8e0d0" />
    <path d="M-4 64 L-4 50 Q20 48 46 53 Q70 58 110 64 Z" fill="#cdb07a" {...edge} />
    <path d="M-4 50 Q20 48 46 53 Q70 58 110 64" stroke="#f8f4e6" strokeWidth={0.8} fill="none" opacity={0.85} />
    <path d="M-4 56 Q30 56 60 61 L64 64 L-4 64 Z" fill="#8a6a40" opacity={0.3} />
    {[[30, 40], [44, 40]].map(([x, y]) => <path key={x} d={`M${x} ${y} L${x} ${y! + 13}`} stroke="#3a2618" strokeWidth={0.8} />)}
    <path d="M30 41 Q37 46 44 41 L44 49 Q37 52 30 49 Z" fill="none" stroke="#5a4a3a" strokeWidth={0.4} />
    {[32, 35, 38, 41].map((x) => <path key={x} d={`M${x} 42 L${x} 50.4`} stroke="#5a4a3a" strokeWidth={0.25} />)}
    {[44, 46.6, 49].map((y) => <path key={y} d={`M30 ${y} Q37 ${y + 2.6} 44 ${y}`} stroke="#5a4a3a" strokeWidth={0.25} fill="none" />)}
    <g transform="translate(10 49)"><rect x={0} y={-8} width={12} height={8} fill="#a8865a" {...edge} /><path d="M-1.6 -8 L6 -13 L13.6 -8 Z" fill="#7a6a4a" {...edge} /><path d="M6 -13 L13.6 -8 L8 -8 Z" fill="#000" opacity={0.2} /><rect x={4.6} y={-4.4} width={2.8} height={4.4} fill="#2a1a10" /></g>
    <g transform="rotate(-8 66 58)"><Boat x={66} y={58} s={1.1} c="#6a4226" /></g>
    <Boat x={88} y={51} s={0.8} c="#5a3a22" sail="#d8cfba" />
  </>) },
};

/* ------------------------------------------------------------------------------------------ */
/* Scenes                                                                                       */
/* ------------------------------------------------------------------------------------------ */

export const MOTIFS: Record<string, Motif> = {
  family: () => (<>
    <Deck x1={100} x2={164} y={58} />
    <Lantern x={130} y={34} s={0.9} r={14} /><path d="M130 20 L130 29.6" stroke={INK} strokeWidth={0.3} />
    <path d="M110 52 L152 52 L152 53.4 L110 53.4 Z M113 53.4 L113 58 M149 53.4 L149 58" fill="#6a4a2e" stroke="#3a2618" strokeWidth={0.6} />
    {[116, 124, 132, 140, 148].map((x, i) => <ellipse key={x} cx={x} cy={51.6} rx={2} ry={0.6} fill={i === 4 ? '#e8e0d0' : '#c8b89a'} {...thin} />)}
    <Myrmid x={116} y={58} s={0.85} accent="#c9a44a" />
    <Myrmid x={124} y={58} s={0.6} accent="#3a8a86" />
    <Myrmid x={138} y={58} s={0.95} pose="staff" accent="#7a3a5a" flip />
    <g opacity={0.3}><path d="M146 58 L146 50 M150 58 L150 50 M145 50 L151 50" stroke="#e8e4f4" strokeWidth={0.8} /></g>
    <Hero x={157} y={58.4} s={0.85} flip />
  </>),
  walkways: () => (<>
    <path d="M100 48 Q130 54 164 47" stroke="#3a2618" strokeWidth={1.6} fill="none" />
    <path d="M100 41 Q130 47 164 40" stroke="#3a2618" strokeWidth={0.4} fill="none" />
    {[108, 116, 124, 132, 140, 148, 156].map((x) => { const y = 48 + 6 * (1 - ((x - 132) / 32) ** 2) - (x - 100) * 0.03; return <path key={x} d={`M${x} ${y} L${x} ${y - 7}`} stroke="#3a2618" strokeWidth={0.3} />; })}
    <g opacity={0.3} transform="translate(0 112) scale(1 -1)"><path d="M100 48 Q130 54 164 47" stroke="#3a2618" strokeWidth={1.6} fill="none" /><Glow x={134} y={48} r={8} /></g>
    <Hero x={130} y={53} s={0.9} />
  </>),
  pile: () => (<>
    <g transform="rotate(6 140 56)"><path d="M140 22 L140 60" stroke="#3a2618" strokeWidth={2.2} /></g>
    <path d="M128 22 L164 22 L164 30 L128 30 Z" fill="#b88a5a" {...edge} />
    <path d="M126 22 L164 16" stroke="#3f8a86" strokeWidth={3} />
    <path d="M132 56 q6 -3 12 0 t12 0 M130 60 q8 -3 16 0" stroke="#e8fbff" strokeWidth={0.6} fill="none" opacity={0.8} />
    <Dust seed={41} n={9} box={[136, 30, 10, 26]} o={0.8} />
    <Hero x={126} y={60} pose="arms" />
    <Figure x={154} y={58} s={0.7} c="#1e3036" hood={false} flip pose="point" />
  </>),
  haggle: () => (<>
    <Deck x1={100} x2={164} y={58} />
    <path d="M136 58 L136 40 M160 58 L160 40" stroke="#2a1a10" strokeWidth={0.7} />
    <path d="M134 40 L162 40 L159 36 L137 36 Z" fill="#c0503a" {...edge} />
    <path d="M134 52 L162 52 L162 54 L134 54 Z" fill="#6a4a2e" {...edge} />
    {[139, 144, 149, 154].map((x, i) => <path key={x} d={`M${x - 1.8} 52 Q${x} 48.6 ${x + 1.8} 52 Z`} fill={i === 2 ? '#c8c0d8' : '#e8d8c0'} {...thin} />)}
    <Glow x={149} y={50} r={6} c="#d8d0ff" />
    <path d="M151 47 q2 -2 4 0 M152 44 q3 -3 6 0" stroke="#e8e4ff" strokeWidth={0.4} fill="none" opacity={0.8} />
    <Myrmid x={156} y={58} s={0.85} accent="#d8a43a" flip />
    <Hero x={120} y={58.4} />
  </>),
  pickpocket: () => (<>
    <Deck x1={100} x2={164} y={58} />
    <Hero x={116} y={58.4} pose="reach" />
    <g transform="translate(140 58)"><Figure x={0} y={0} s={0.55} c="#1e3036" hood={false} /><path d="M-1 -10 l-0.4 1.4 M1 -10.4 l0.2 1.6" stroke="#bfefff" strokeWidth={0.4} /></g>
    {[[148, 57], [152, 56], [156, 57.4]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={1.2} ry={0.4} fill="#bfefff" opacity={0.6} />)}
    <path d="M126 50 q2 -1 4 0" stroke="#8a8a92" strokeWidth={0.8} fill="none" />
  </>),
  boatsong: () => (<>
    {[[150, 54], [148, 60], [128, 61], [142, 63]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={2.4} fill="#ffe6a0" opacity={0.15} /><circle cx={x} cy={y} r={0.6} fill="#ffe6a0" opacity={0.8} /></g>)}
    <Boat x={120} y={50} s={1.1} c="#5a3a22" />
    <Myrmid x={116} y={48.2} s={0.55} /><Myrmid x={122} y={48.2} s={0.5} accent="#3a8a86" />
    <Boat x={146} y={48} s={0.8} c="#4a3020" flip />
    <Myrmid x={146} y={46.4} s={0.42} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${112 + i * 6} ${36 - i * 3} q2 -2 4 0`} stroke="#fff4e0" strokeWidth={0.45} fill="none" opacity={0.7 - i * 0.15} />)}
  </>),
  dive: () => (<>
    <g transform="translate(140 60)" opacity={0.55}>
      <path d="M-6 0 Q-6 -10 0 -11 Q6 -10 6 0 Z" fill="#6a7a7a" />
      <circle cx={0} cy={-0.6} r={1.2} fill="#4a5a5a" />
      {[8, 12, 16].map((r) => <path key={r} d={`M${-r} -6 A${r} ${r * 0.6} 0 0 1 ${r} -6`} stroke="#bfefff" strokeWidth={0.4} fill="none" opacity={0.7} />)}
    </g>
    <Swimmer x={124} y={32} rot={58} />
    {[[132, 54], [118, 56], [150, 52]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={0.9} fill="#f4f0ec" opacity={0.7} />)}
  </>),
  shoal: () => (<>
    <ellipse cx={134} cy={60} rx={14} ry={2.2} fill="none" stroke="#8a9a9a" strokeWidth={0.4} />
    {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => <ellipse key={a} cx={134 + 14 * Math.cos((a * Math.PI) / 180)} cy={60 + 2.2 * Math.sin((a * Math.PI) / 180)} rx={1.4} ry={0.8} fill="#9aaaa8" {...thin} />)}
    {Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      return <Fish key={i} x={134 + 20 * Math.cos(a)} y={38 + 11 * Math.sin(a)} s={0.7} c="#d8e8ee" flip={Math.sin(a) > 0} />;
    })}
    <Swimmer x={132} y={38} s={0.8} />
  </>),
  pearl: () => (<>
    <Coral x={152} y={62} s={1} c="#e06a7a" />
    <g transform="translate(134 60)">
      <Glow x={0} y={-4} r={12} c="#d8d4dc" />
      <path d="M-10 0 Q-10 -4 0 -5 Q10 -4 10 0 Q0 2 -10 0 Z" fill="#c8b8a8" {...edge} />
      <path d="M-10 -3 Q-8 -15 0 -15 Q8 -15 10 -3 Q0 -6 -10 -3 Z" fill="#dccdbd" {...edge} />
      {[-6, -2, 2, 6].map((x) => <path key={x} d={`M${x} -5 L${x * 1.3} -14`} stroke="#a8988a" strokeWidth={0.3} />)}
      <circle cx={0} cy={-3} r={2.6} fill="#8a868e" {...thin} /><circle cx={-0.8} cy={-3.8} r={0.6} fill="#d8d4dc" />
    </g>
    <Swimmer x={118} y={40} s={0.8} rot={20} />
  </>),
  mosaic: () => (<>
    <path d="M104 24 L164 24 L164 60 L104 60 Z" fill="#6a8a84" {...edge} />
    <g transform="translate(134 40)">
      <circle r={13} fill="#4a6a64" />
      {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return <g key={i} transform={`translate(${9 * Math.cos(a)} ${9 * Math.sin(a)})`}><circle cy={-1.6} r={1.2} fill={['#d8a43a', '#3a8a86', '#c0503a', '#e8d8a0', '#5a8a4a', '#8a8a94'][i]} /><path d="M-1.4 1.4 L0 -0.6 L1.4 1.4 Z" fill={['#d8a43a', '#3a8a86', '#c0503a', '#e8d8a0', '#5a8a4a', '#8a8a94'][i]} /></g>; })}
      <rect x={-2.4} y={-2.4} width={4.8} height={4.8} fill="#0a141a" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-13 + ((i * 7) % 26)} y={-13 + ((i * 11) % 26)} width={1} height={1} fill="#8ab0a8" opacity={0.3} />)}
    </g>
    <g transform="translate(150 59)"><Glow x={0} y={-1} r={6} c="#ffd060" /><ellipse cx={0} cy={0} rx={2.2} ry={1.4} fill="#e8b830" {...thin} /><path d="M0 -1.4 L0 1.4 M-2.2 0 L-3 -0.8 M2.2 0 L3 -0.8" stroke={INK} strokeWidth={0.25} /></g>
    <Swimmer x={118} y={52} s={0.7} rot={-10} />
  </>),
  current: () => (<>
    <rect x={146} y={20} width={8} height={44} fill="#a8c0b8" {...edge} />
    <rect x={150.4} y={20} width={3.6} height={44} fill="#000" opacity={0.18} />
    <Crack d="M160 24 L158 34 L161 44 L159 56" c="#bff8ff" w={0.5} />
    {[30, 38, 46, 54].map((y, i) => <path key={y} d={`M104 ${y} q10 -3 20 0 t20 0`} stroke="#d8f8ff" strokeWidth={0.5} fill="none" opacity={0.5 - i * 0.06} />)}
    <Swimmer x={136} y={42} s={0.8} rot={-6} />
  </>),
  priest: () => (<>
    <path d="M136 60 L156 60 L154 54 L138 54 Z" fill="#8aa8a0" {...edge} />
    <g transform="translate(146 52)"><path d="M-4 0 L4 0 L3 -2 L-3 -2 Z" fill="#e8e0d0" {...thin} /><path d="M0 -2 L0 0" stroke={INK} strokeWidth={0.2} /><path d="M-3 -1.2 L-0.6 -1.2 M0.6 -1.2 L3 -1.2" stroke="#6a6a72" strokeWidth={0.2} /></g>
    <Myrmid x={128} y={61} s={0.95} pose="kneel" accent="#3a8a86" />
    {[[140, 40], [146, 34], [152, 28]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.8 - i * 0.15} fill="none" stroke="#e8fbff" strokeWidth={0.3} />)}
    <Swimmer x={118} y={34} s={0.7} rot={10} />
  </>),
  stairs: () => (<>
    <path d="M142 64 L144 20 L164 20 L164 64 Z" fill="#e8e0d0" {...edge} />
    <path d="M144 40 L164 40 L164 46 L143.6 46 Z" fill="#b03a2e" />
    {[60, 54, 48, 42, 36, 30].map((y, i) => <path key={y} d={`M${130 + i * 2} ${y} L${142 - i * 0.2} ${y - 1} L${142 - i * 0.2} ${y + 0.8} L${130 + i * 2} ${y + 1.6} Z`} fill="#8a8a94" {...thin} />)}
    <g transform="translate(134 55)"><Figure x={0} y={0} c="#231e2c" accent="#b8332a" pose="reach" /><g transform="translate(6 -7)"><rect x={-2} y={-2.6} width={4} height={5} rx={1} fill="#6a4a2e" {...thin} /><path d="M-2 -1 L2 -1 M-2 1 L2 1" stroke="#3a2618" strokeWidth={0.3} /></g></g>
    <Lantern x={112} y={44} s={0.5} r={6} />
    <path d="M108 44 L116 44" stroke="#fff2c0" strokeWidth={0.3} opacity={0.6} />
  </>),
  keeperL: () => (<>
    <path d="M104 20 L164 20 L164 64 L104 64 Z" fill="#3a2e28" />
    <path d="M104 50 L164 50 L164 64 L104 64 Z" fill="#5a4232" />
    <g transform="translate(118 34)"><rect x={-7} y={-8} width={14} height={14} fill="#c87a50" /><path d="M-7 0 L7 0 M0 -8 L0 6" stroke="#3a2618" strokeWidth={0.8} /><rect x={-7} y={-8} width={14} height={14} fill="none" stroke="#3a2618" strokeWidth={1} /><circle cx={3} cy={-4} r={1.4} fill="#ffe0a0" /></g>
    <Lantern x={134} y={38} s={0.8} r={16} />
    <path d="M124 52 L152 52 L152 53.4 L124 53.4 Z M127 53.4 L127 62 M149 53.4 L149 62" fill="#6a4a2e" stroke="#2a1a10" strokeWidth={0.6} />
    {[131, 145].map((x) => <path key={x} d={`M${x - 1.4} 52 L${x - 1.2} 49 L${x + 1.2} 49 L${x + 1.4} 52 Z`} fill="#d8d0c0" {...thin} />)}
    <Figure x={156} y={62} s={0.95} c="#2e2a36" accent="#6a6074" pose="sit" flip />
    <Hero x={116} y={62} pose="sit" />
  </>),
  ships: () => (<>
    {[[110, 45.4, 0.35], [122, 45, 0.45], [134, 45.6, 0.3], [146, 45.2, 0.4], [156, 45.6, 0.3]].map(([x, y, s], i) => <g key={i} opacity={0.75}><Boat x={x!} y={y!} s={s} c="#3a3440" sail="#d8d0d8" /></g>)}
    <Rock x={140} y={64} w={30} h={10} c="#4a4248" />
    <Hero x={140} y={56} pose="sit" />
    <Birds list={[[126, 34], [132, 30, 0.8], [150, 32, 0.9]]} />
  </>),
  net: () => (<>
    <Shore y={56} />
    <g opacity={0.4}><ellipse cx={136} cy={50} rx={14} ry={3} fill="#0a1a26" /></g>
    <path d="M124 50 Q136 46 150 50 L148 54 Q136 52 126 54 Z" fill="none" stroke="#5a4a3a" strokeWidth={0.4} />
    {[128, 132, 136, 140, 144].map((x) => <path key={x} d={`M${x} 48 L${x} 53.6`} stroke="#5a4a3a" strokeWidth={0.25} />)}
    <path d="M150 50 L160 56" stroke="#8a6a40" strokeWidth={0.6} />
    <Figure x={158} y={60} s={0.85} c="#1e3036" accent="#3a8a86" pose="reach" flip />
    <Hero x={148} y={61} pose="arms" />
    <Dust seed={55} n={8} box={[126, 50, 18, 6]} o={0.9} c="#a8a4ac" />
  </>),
  quarrel: () => (<>
    <Shore y={57} />
    <path d="M118 48 Q134 46 150 48 Q134 51 118 48 Z" fill="#0a1a26" opacity={0.5} />
    <Birds list={[[128, 36], [136, 32, 0.9], [144, 37], [134, 40, 0.8]]} c="#e8e8f0" o={0.85} />
    <Myrmid x={112} y={62} s={0.9} accent="#c0503a" /><Myrmid x={118} y={62} s={0.7} accent="#c0503a" pose="point" />
    <Myrmid x={156} y={62} s={0.9} accent="#3a6a8a" flip /><Myrmid x={150} y={62} s={0.75} accent="#3a6a8a" flip pose="point" />
    <Hero x={134} y={63} />
  </>),
  wreck: () => (<>
    <Shore y={55} />
    <g transform="translate(140 59) rotate(-6)">
      <path d="M-14 -4 L14 -4 L10 2 L-10 2 Z" fill="#9a8a72" {...edge} />
      <path d="M-14 -4 L14 -4" stroke="#e8dcc0" strokeWidth={0.4} />
      <path d="M-6 -4 L-6 1 M2 -4 L2 1" stroke="#5a4a3a" strokeWidth={0.6} />
      <path d="M-11 -2 l1.4 0 M-8.6 -2 l1 0.4 M-4 -2 l1.6 -0.4 M-1.4 -2 l1 0 M4 -2 l1.4 0 M7 -2 l0.6 0" stroke="#3a2a1e" strokeWidth={0.35} />
    </g>
    <Hero x={116} y={62} pose="kneel" />
  </>),
};

export { Rock };
