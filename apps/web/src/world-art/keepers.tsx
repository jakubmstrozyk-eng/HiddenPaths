import { B, type Landmark, type Motif } from './backdrop';
import { Birds, Crack, Dust, Figure, Glow, Grass, Hero, Lantern, Rock, Star, Tree, edge, mix, thin, type Pose } from './kit';

/* ------------------------------------------------------------------------------------------ */
/* Parts of the Keepers' forest                                                                 */
/* ------------------------------------------------------------------------------------------ */

/** A Keeper: a hooded figure with two small antler twigs over the hood. */
const Keeper = (p: { x: number; y: number; s?: number; flip?: boolean; accent?: string; pose?: Pose; lamp?: boolean }) => {
  const s = p.s ?? 1;
  const low = p.pose === 'kneel' || p.pose === 'sit';
  const top = low ? -11.4 : -15;
  return (
    <g>
      <Figure {...p} c="#26302a" accent={p.accent ?? '#7aa05a'} rim="#e0f0c0" />
      <g transform={`translate(${p.x} ${p.y}) scale(${p.flip ? -s : s} ${s})`} stroke="#3a2a1c" strokeWidth={0.5} strokeLinecap="round" fill="none">
        <path d={`M-1 ${top} L-2.6 ${top - 3} M-2 ${top - 1.6} L-3.4 ${top - 2}`} />
        <path d={`M1 ${top} L2.4 ${top - 3.2} M1.8 ${top - 1.8} L3.4 ${top - 2.2}`} />
      </g>
    </g>
  );
};

/** A tall old trunk with roots, for the front of a forest picture. */
const Trunk = ({ x, w = 6, top = -4, c = '#2a2018', lit = '#5a4a32' }: { x: number; w?: number; top?: number; c?: string; lit?: string }) => (
  <g>
    <path d={`M${x - w / 2} 64 Q${x - w * 0.4} 40 ${x - w * 0.36} ${top} L${x + w * 0.36} ${top} Q${x + w * 0.4} 40 ${x + w / 2} 64 Z`} fill={c} />
    <path d={`M${x - w * 1.4} 64 Q${x - w * 0.7} 60 ${x - w * 0.5} 54 M${x + w * 1.4} 64 Q${x + w * 0.7} 60 ${x + w * 0.5} 54`} stroke={c} strokeWidth={w * 0.3} fill="none" strokeLinecap="round" />
    <path d={`M${x - w * 0.34} 62 Q${x - w * 0.3} 40 ${x - w * 0.26} ${top + 2}`} stroke={lit} strokeWidth={w * 0.14} fill="none" opacity={0.6} />
  </g>
);

/** A fern frond, bent outwards. */
const Fern = ({ x, y, s = 1, a = 0, c = '#1f3a24', lit = '#3f6a3a' }: { x: number; y: number; s?: number; a?: number; c?: string; lit?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path d="M0 0 Q-3 -8 2 -16 Q7 -9 0 0 Z" fill={c} />
    <path d="M0 0 Q0.4 -8 2 -15" stroke={lit} strokeWidth={0.4} fill="none" />
    {[-4, -7, -10, -13].map((y, i) => <path key={y} d={`M${0.6 + i * 0.3} ${y} l${-2 + i * 0.2} -1.4 M${0.8 + i * 0.3} ${y} l${2.4 - i * 0.3} -1.6`} stroke={lit} strokeWidth={0.3} />)}
  </g>
);

/** A firefly: a tiny glowing dot. */
const Fly = ({ x, y, c = '#d8ff8a' }: { x: number; y: number; c?: string }) => (
  <g><circle cx={x} cy={y} r={1.8} fill={c} opacity={0.18} /><circle cx={x} cy={y} r={0.45} fill={c} /></g>
);

/** A pale forest spirit: a soft glowing shape with no face. */
const Spirit = ({ x, y, s = 1, o = 0.8 }: { x: number; y: number; s?: number; o?: number }) => (
  <g opacity={o}>
    <Glow x={x} y={y - 7 * s} r={9 * s} c="#c8fff0" o={0.8} />
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-3 0 Q-4 -6 -2.4 -10 Q0 -14 2.4 -10 Q4 -6 3 0 Q1.5 -1.6 0 0 Q-1.5 -1.6 -3 0 Z" fill="#e8fff8" opacity={0.75} />
      <circle cx={0} cy={-12} r={2.2} fill="#f4fffc" opacity={0.85} />
    </g>
  </g>
);

/** A deer: body, neck and a crown of antlers. */
const Deer = ({ x, y, s = 1, flip = false, c = '#5a4232', grey = false }: { x: number; y: number; s?: number; flip?: boolean; c?: string; grey?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-6 -6 Q-7 -9 -3 -9.6 L4 -9.4 Q7 -9 6.6 -6 Q4 -5 -4 -5.4 Z" fill={c} {...thin} />
    <path d="M-5 -6 L-5.6 0 M-3.6 -5.6 L-3.4 0 M4 -5.6 L4.6 0 M5.6 -6 L6.2 0" stroke={c} strokeWidth={0.9} strokeLinecap="round" />
    <path d="M4.6 -9 L7 -14 L9.6 -13.4 L7.6 -12.6 L6 -8.6 Z" fill={c} {...thin} />
    <path d="M7.4 -14 L6.4 -19 M6.8 -16.4 L5 -17.6 M7.4 -14 L9.4 -18.6 M8.6 -16.8 L10.6 -17" stroke="#3a2a1c" strokeWidth={0.5} strokeLinecap="round" fill="none" />
    <path d="M-4 -9.4 Q0 -10 4 -9.4" stroke="#fff" strokeWidth={0.3} opacity={0.35} fill="none" />
    {grey && <path d="M-1 -9 Q1 -7.4 -0.4 -5.8 Q-2 -7 -1 -9 Z" fill="#c8c4cc" stroke="#8a8690" strokeWidth={0.3} />}
  </g>
);

/** A wolf, low and long. */
const Wolf = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-7 -4 Q-6 -7 -1 -7 L4 -7 L7 -9 L8.6 -8.4 L10 -6.6 L7 -5.6 Q5 -3.6 -5 -3.8 Z" fill="#4a4a52" {...thin} />
    <path d="M7 -9 L7.6 -11 L8.2 -9" fill="#4a4a52" />
    <path d="M-7 -4.6 Q-10 -4.4 -11 -2.4" stroke="#4a4a52" strokeWidth={1.2} strokeLinecap="round" fill="none" />
    <path d="M-5 -4 L-5.4 0 M-3 -4 L-3 0 M3 -4 L3.4 0 M5 -4.4 L5.6 0" stroke="#4a4a52" strokeWidth={0.8} strokeLinecap="round" />
  </g>
);

/** Reeds by the water. */
const Reeds = ({ x, y, s = 1, c = '#3a4a26' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={0.5} strokeLinecap="round" fill="none">
    {[-3, -1.6, -0.4, 1, 2.4, 3.6].map((dx, i) => <path key={i} d={`M${dx} 0 q${dx * 0.2} -6 ${dx * 0.5 + (i % 2 ? 0.8 : -0.6)} ${-9 - (i % 3) * 2}`} />)}
    <path d="M-0.6 -9 l0 -3" stroke="#5a3a22" strokeWidth={1.1} /><path d="M2.4 -8 l0.2 -2.6" stroke="#5a3a22" strokeWidth={1} />
  </g>
);

/** Still water with soft light lines. */
const Pool = ({ x, y, rx, ry, c = '#3a6a7a', seed = 1 }: { x: number; y: number; rx: number; ry: number; c?: string; seed?: number }) => (
  <g>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={c} {...thin} />
    <ellipse cx={x - rx * 0.1} cy={y - ry * 0.25} rx={rx * 0.8} ry={ry * 0.5} fill="#fff" opacity={0.08} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${x - rx * 0.6 + ((i * 7 + seed) % 9)} ${y - ry * 0.3 + i * ry * 0.3} l${rx * 0.3} 0`} stroke="#e8f8ff" strokeWidth={0.35} opacity={0.6} />)}
  </g>
);

/** A curl of steam over hot water or a cup. */
const Steam = ({ x, y, h = 8, o = 0.5 }: { x: number; y: number; h?: number; o?: number }) => (
  <path d={`M${x} ${y} q-1.6 ${-h * 0.25} 0 ${-h * 0.5} t0 ${-h * 0.5}`} stroke="#f4f4f0" strokeWidth={0.6} fill="none" opacity={o} strokeLinecap="round" />
);

/** The glyph carved in the springs' stone, also seen in the fireflies. */
const GLYPH = 'M-3 3 L0 -3 L3 3 M-2 1 L2 1 M0 -3 L0 -5';

/* ------------------------------------------------------------------------------------------ */
/* Locations                                                                                    */
/* ------------------------------------------------------------------------------------------ */

export const LANDMARKS: Record<string, Landmark> = {
  /* The Sacred Tree: an enormous trunk with platforms, lanterns, and a crown full of light. */
  tree: { back: B.forest, draw: () => (<>
    <Glow x={58} y={14} r={40} c="#f4ffc8" o={0.7} />
    {[[58, 10, 30], [34, 18, 18], [84, 18, 20], [44, 6, 16], [74, 6, 18], [20, 28, 12], [98, 28, 13]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={['#2f5a30', '#38683a', '#2a5030'][i % 3]} />
    ))}
    {[[50, 4, 12], [32, 14, 8], [80, 12, 9], [22, 24, 5], [66, -2, 9]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#8ab86a" opacity={0.4} />)}
    <path d="M50 62 Q52 44 50 30 Q44 24 32 22 Q46 22 52 26 Q54 18 50 10 Q58 18 58 26 Q66 20 82 22 Q68 26 64 32 Q62 46 66 62 Z" fill="#4a3826" {...edge} />
    <path d="M60 62 Q58 46 60 34 Q62 30 64 32 Q62 46 66 62 Z" fill="#000" opacity={0.25} />
    <path d="M52 60 Q53 46 52 34" stroke="#8a7050" strokeWidth={0.8} fill="none" opacity={0.6} />
    <path d="M40 64 Q46 60 50 56 M76 64 Q70 60 66 56 M30 64 Q40 62 48 60 M86 64 Q76 62 68 60" stroke="#4a3826" strokeWidth={2} fill="none" strokeLinecap="round" />
    {[[36, 40, 16], [62, 30, 18]].map(([x, y, w], i) => (
      <g key={i}><path d={`M${x} ${y} L${x! + w!} ${y}`} stroke="#6a5030" strokeWidth={1.6} /><path d={`M${x! + 1} ${y! + 0.8} L${x! + 3} ${y! + 5} M${x! + w! - 1} ${y! + 0.8} L${x! + w! - 3} ${y! + 5}`} stroke="#4a3826" strokeWidth={0.6} /><path d={`M${x} ${y! - 2.6} L${x! + w!} ${y! - 2.6}`} stroke="#6a5030" strokeWidth={0.4} /></g>
    ))}
    <path d="M44 40 L44 56" stroke="#8a6a3a" strokeWidth={0.4} />{[42, 45, 48, 51, 54].map((y) => <path key={y} d={`M43 ${y} L45 ${y}`} stroke="#8a6a3a" strokeWidth={0.4} />)}
    {[[30, 28], [42, 36], [72, 26], [86, 30], [58, 20]].map(([x, y]) => <Lantern key={x} x={x!} y={y!} s={0.6} r={6} />)}
    {[[24, 16], [40, 4], [70, 8], [94, 20], [62, -2], [48, 18]].map(([x, y], i) => <Fly key={i} x={x!} y={y!} c="#f4ffb0" />)}
    <Keeper x={40} y={40} s={0.5} /><Keeper x={70} y={30} s={0.5} flip />
    <Dust seed={83} n={8} box={[10, 4, 96, 30]} o={0.45} c="#f4ffc8" />
  </>) },
  /* The lake of reflections: mirror water, a willow island, a lone boat. */
  lake: { back: B.lake, wide: true, draw: () => (<>
    <path d="M-4 47 L164 47 L164 64 L-4 64 Z" fill="#4f7a88" opacity={0.25} />
    <g transform="translate(96 48)">
      <path d="M-18 0 Q-10 -4 0 -4 Q12 -4 18 0 Z" fill="#3a5a32" {...thin} />
      <path d="M0 -4 Q-1 -12 1 -18" stroke="#3a2a1c" strokeWidth={1.2} fill="none" />
      <path d="M1 -18 Q-10 -20 -14 -4 M1 -18 Q-4 -22 -8 -3 M1 -18 Q4 -22 8 -3 M1 -18 Q12 -20 15 -4 M1 -18 Q0 -22 -2 -4 M1 -18 Q8 -24 3 -3" stroke="#4a7a3a" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <path d="M1 -18 Q-8 -22 -11 -8 M1 -18 Q10 -22 12 -8" stroke="#8ab86a" strokeWidth={0.6} fill="none" opacity={0.7} />
      <g opacity={0.3} transform="scale(1 -0.7)"><path d="M1 -18 Q-10 -20 -14 -4 M1 -18 Q12 -20 15 -4 M1 -18 Q0 -22 -2 -4" stroke="#2a4a2a" strokeWidth={1.4} fill="none" /></g>
    </g>
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${(i * 23) % 160} ${50 + (i % 5) * 2.6} l${4 + (i % 3) * 3} 0`} stroke="#f4f8f0" strokeWidth={0.35} opacity={0.5} />)}
    <g transform="translate(46 54)">
      <path d="M-7 0 Q0 2.4 7 0 L6 -1.4 L-6 -1.4 Z" fill="#5a4030" {...edge} />
      <path d="M-7 0 Q0 2.4 7 0" stroke="#000" strokeWidth={0.4} opacity={0.3} transform="translate(0 1.6) scale(1 -1) translate(0 -1.6)" />
      <path d="M2 -1.4 L-4 4" stroke="#3a2a1c" strokeWidth={0.5} />
    </g>
    <path d="M30 56 Q46 58 62 56" stroke="#e8f8ff" strokeWidth={0.4} fill="none" opacity={0.5} />
    <rect x={-4} y={44} width={168} height={6} fill="#f4f4ec" opacity={0.25} />
    <Reeds x={4} y={64} s={1.3} /><Reeds x={14} y={64} s={1} /><Reeds x={150} y={64} s={1.2} /><Reeds x={140} y={64} s={0.9} />
    <Birds list={[[120, 20], [128, 18, 0.7]]} />
  </>) },
  /* The wild forest: huge dark trunks, light shafts, eyes in the dark. */
  wilds: { back: B.forest, wide: true, draw: () => (<>
    <path d="M-4 28 Q10 18 24 24 Q40 14 56 22 Q72 12 88 22 Q104 14 120 22 Q136 16 150 24 Q158 20 164 24 L164 50 L-4 50 Z" fill={mix('#1e3a26', '#bcd0b8', 0.45)} />
    {[[20, 3], [48, 2.4], [96, 2.6], [130, 3]].map(([x, w], i) => <rect key={i} x={x! - w! / 2} y={10} width={w} height={44} fill={mix('#2a2a20', '#bcd0b8', 0.55)} />)}
    <path d="M60 0 L76 0 L96 64 L70 64 Z" fill="#fff8d0" opacity={0.12} />
    <path d="M100 0 L108 0 L124 64 L110 64 Z" fill="#fff8d0" opacity={0.08} />
    <path d="M-4 50 Q40 46 80 50 T164 50 L164 64 L-4 64 Z" fill="#1e2e1a" />
    <Trunk x={8} w={9} top={-4} /><Trunk x={38} w={6} top={-4} /><Trunk x={118} w={7} top={-4} /><Trunk x={152} w={10} top={-4} />
    <path d="M-4 -20 L164 -20 L164 6 Q158 12 150 8 Q144 14 136 9 Q128 13 120 7 Q112 4 104 8 L96 2 Q84 -4 70 -2 L60 0 Q50 6 42 8 Q34 13 26 9 Q18 14 10 9 Q4 12 -4 8 Z" fill="#14241a" />
    {[[14, 10], [30, 10], [130, 9], [146, 10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4} fill="#2a4a2e" opacity={0.6} />)}
    {[[58, 54], [66, 55], [88, 52], [94, 52.6]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={1.6} fill="#e8d84a" opacity={0.15} /><circle cx={x} cy={y} r={0.5} fill="#f4e86a" /></g>)}
    <Fern x={24} y={66} s={1.1} a={-30} /><Fern x={28} y={66} s={0.9} a={10} /><Fern x={136} y={66} s={1.1} a={30} /><Fern x={130} y={66} s={0.8} a={-10} />
    <Dust seed={91} n={10} box={[56, 6, 50, 44]} o={0.5} c="#fff8d0" />
  </>) },
  /* The herb glade: a sunny clearing, a moss-roofed hut, drying racks. */
  glade: { back: B.meadow, draw: () => (<>
    <Tree x={6} y={50} s={1.6} c="#2a5030" /><Tree x={110} y={50} s={1.5} c="#2a5030" /><Tree x={98} y={48} s={1.1} />
    <g transform="translate(64 50)">
      <path d="M-14 0 L-14 -10 L14 -10 L14 0 Z" fill="#8a6a4a" {...edge} />
      {[-12, -8, -4, 0, 4, 8, 12].map((x) => <path key={x} d={`M${x} 0 L${x} -10`} stroke="#5a4030" strokeWidth={0.3} />)}
      <path d="M-18 -9 Q-8 -24 0 -24 Q8 -24 18 -9 Z" fill="#4a6a32" {...edge} />
      <path d="M0 -24 Q8 -24 18 -9 L6 -9 Z" fill="#000" opacity={0.15} />
      {[-12, -6, 0, 6].map((x, i) => <circle key={x} cx={x} cy={-16 + (i % 2) * 2} r={2} fill="#6a9a4a" opacity={0.7} />)}
      <rect x={-3} y={-7} width={6} height={7} fill="#2a1a10" />
      <rect x={6} y={-8} width={4} height={3} fill="#ffcf6a" {...thin} /><Glow x={8} y={-6.4} r={4} />
      <Steam x={-8} y={-22} h={10} o={0.4} />
    </g>
    {[[24, 48], [92, 48]].map(([x, y]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <path d="M-7 0 L-6 -10 M7 0 L6 -10 M-7 -10 L7 -10" stroke="#5a4030" strokeWidth={0.7} />
        {[-5, -2.4, 0.2, 2.8, 5].map((dx, i) => <path key={dx} d={`M${dx} -10 l0 ${3 + (i % 2)}`} stroke={['#7aa05a', '#b08ac0', '#c8a040'][i % 3]} strokeWidth={1.4} strokeLinecap="round" />)}
      </g>
    ))}
    {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={10 + ((i * 37) % 100)} cy={54 + ((i * 13) % 9)} r={0.7} fill={['#f4e070', '#e8a0c0', '#fff'][i % 3]} />)}
    <Keeper x={40} y={56} s={0.7} pose="kneel" accent="#c8a040" />
    <Grass x={6} y={64} s={1.2} /><Grass x={112} y={64} s={1.1} />
  </>) },
  /* The springs: mossy rocks, a small waterfall into a pool, steam over the water. */
  springs: { back: B.forest, draw: () => (<>
    <path d="M14 50 Q14 28 30 22 Q46 16 58 22 Q70 18 82 24 Q96 30 98 50 Z" fill="#5a5a5e" {...edge} />
    <path d="M58 22 Q70 18 82 24 Q96 30 98 50 L70 50 Z" fill="#000" opacity={0.22} />
    {[[24, 30, 14, 5], [40, 22, 18, 5], [70, 22, 16, 5], [86, 32, 10, 5]].map(([x, y, w, h], i) => <ellipse key={i} cx={x! + w! / 2} cy={y} rx={w! / 2} ry={h! / 2} fill="#4a7a3a" opacity={0.85} />)}
    <path d="M52 24 Q50 34 52 46 L60 46 Q62 34 60 24 Z" fill="#cfe8f0" opacity={0.85} />
    {[53.4, 55.6, 57.8].map((x) => <path key={x} d={`M${x} 26 L${x - 0.4} 44`} stroke="#fff" strokeWidth={0.4} opacity={0.7} />)}
    <Pool x={56} y={54} rx={30} ry={6} c="#3f7a84" seed={3} />
    <Steam x={40} y={52} h={10} o={0.35} /><Steam x={70} y={51} h={12} o={0.35} /><Steam x={56} y={48} h={8} o={0.3} />
    <Rock x={22} y={57} w={12} h={6} c="#5a5a5e" /><Rock x={92} y={58} w={14} h={7} c="#5a5a5e" />
    <path d="M18 54 Q22 50 28 51 M86 53 Q92 49 98 52" stroke="#4a7a3a" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    <Fern x={8} y={64} s={1.1} a={-20} /><Fern x={104} y={64} s={1.2} a={20} />
    <Pine_ x={110} />
  </>) },
  /* The silent grove: pale birches at night, spirit lights among them. */
  grove: { back: B.grove, wide: true, draw: () => (<>
    {[[14, 1.4, 0.4], [34, 1.2, 0.35], [70, 1, 0.3], [104, 1.2, 0.35], [130, 1.4, 0.4], [150, 1.1, 0.3]].map(([x, w, o], i) => (
      <rect key={i} x={x! - w!} y={14 + (i % 3) * 3} width={w! * 2} height={36} fill="#c8d8d0" opacity={o} />
    ))}
    {[[6, 2.6], [26, 2.2], [52, 2.8], [92, 2.4], [122, 2.8], [146, 2.2], [160, 2.6]].map(([x, w], i) => (
      <g key={i}>
        <path d={`M${x! - w!} 64 L${x! - w! * 0.7} 0 L${x! + w! * 0.7} 0 L${x! + w!} 64 Z`} fill="#e8ece4" {...thin} />
        <path d={`M${x! + w! * 0.1} 64 L${x! + w! * 0.2} 0 L${x! + w! * 0.7} 0 L${x! + w!} 64 Z`} fill="#000" opacity={0.25} />
        {[10, 22, 30, 41, 52].map((y, j) => <path key={y} d={`M${x! - w! * 0.7} ${y + ((i + j) % 3) * 2} l${w! * (0.6 + (j % 2) * 0.5)} 0.2`} stroke="#2a2a30" strokeWidth={0.6} />)}
      </g>
    ))}
    <path d="M-4 56 Q40 52 80 55 T164 54 L164 64 L-4 64 Z" fill="#14241e" />
    <rect x={-4} y={48} width={168} height={10} fill="#c8fff0" opacity={0.1} />
    <Spirit x={70} y={54} s={0.8} o={0.7} /><Spirit x={108} y={52} s={0.6} o={0.5} /><Spirit x={38} y={53} s={0.5} o={0.4} />
    <Dust seed={97} n={12} box={[0, 20, 160, 34]} o={0.5} c="#c8fff0" />
  </>) },
};

/** A dark pine at the edge, kept local so springs can sit in a forest. */
function Pine_({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 52) scale(1.6)`}>
      <rect x={-0.5} y={-2} width={1} height={2.6} fill="#3a2618" />
      {[[-14, 3.2], [-10, 4.4], [-6, 5.6]].map(([top, w], i) => <path key={i} d={`M0 ${top} L${w} ${top! + 6.2} Q0 ${top! + 5.2} ${-w!} ${top! + 6.2} Z`} fill="#1f3a28" />)}
    </g>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Scenes                                                                                       */
/* ------------------------------------------------------------------------------------------ */

export const MOTIFS: Record<string, Motif> = {
  /* The crown breathes, each breath a little later: a Keeper counts on fingers. */
  crown: () => (<>
    <Glow x={134} y={22} r={22} c="#f4ffc8" o={0.6} />
    {[[134, 20, 14], [120, 26, 9], [148, 26, 10]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={['#2f5a30', '#38683a', '#2a5030'][i]} />)}
    {[[130, 16, 6], [118, 24, 3]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#8ab86a" opacity={0.45} />)}
    {[0, 1, 2].map((i) => <path key={i} d={`M${120 - i * 3} ${30 + i * 2} q14 ${-6 - i * 2} 28 0`} stroke="#f4ffc8" strokeWidth={0.4} fill="none" opacity={0.55 - i * 0.15} />)}
    <path d="M132 64 Q134 46 133 34 L137 34 Q136 46 140 64 Z" fill="#4a3826" {...thin} />
    <Keeper x={116} y={62} s={0.9} pose="point" />
    <Hero x={152} y={62} flip />
  </>),
  /* The seed warden by the empty branch, counting fallen leaves. */
  seedwarden: () => (<>
    <path d="M100 30 Q130 26 164 32" stroke="#4a3826" strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M140 30 Q144 34 142 38" stroke="#4a3826" strokeWidth={1} fill="none" />
    <g transform="translate(142 40)"><circle r={2.6} fill="none" stroke="#e8f4c0" strokeWidth={0.5} strokeDasharray="1 0.8" /><Glow x={0} y={0} r={5} c="#f4ffc8" o={0.35} /></g>
    {[[110, 26], [120, 24], [154, 28]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={4} ry={2} fill="#3f6a3a" />)}
    {[[116, 60], [124, 62], [130, 58], [150, 61], [138, 63]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q1.6 -1.6 3.2 0 q-1.6 1 -3.2 0 Z`} fill={i % 2 ? '#a8803a' : '#7a7a3a'} />)}
    <Keeper x={126} y={62} s={1} pose="kneel" accent="#c8a040" />
    <Hero x={156} y={62} flip />
  </>),
  /* Fireflies around the trunk, shaped like letters nobody can read. */
  fireflies: () => (<>
    <path d="M140 64 Q142 40 140 20 L156 20 Q154 40 158 64 Z" fill="#4a3826" {...edge} />
    <path d="M150 64 Q150 40 152 20 L156 20 Q154 40 158 64 Z" fill="#000" opacity={0.25} />
    <g transform="translate(126 32)">
      {[[-3, 3], [-1.5, 0], [0, -3], [1.5, 0], [3, 3], [-2, 1], [2, 1], [0, -5]].map(([x, y], i) => <Fly key={i} x={x! * 1.8} y={y! * 1.8} />)}
    </g>
    {[[112, 24], [118, 44], [132, 48], [108, 38], [136, 22]].map(([x, y], i) => <Fly key={i} x={x!} y={y!} />)}
    <Hero x={114} y={62} />
  </>),
  /* The lake shows an older you with a scar. */
  reflection: () => (<>
    <path d="M100 50 L164 50 L164 64 L100 64 Z" fill="#4a7a8a" />
    <path d="M100 50 L164 50" stroke="#e8f8ff" strokeWidth={0.4} opacity={0.6} />
    <Hero x={132} y={50} pose="kneel" />
    <g transform="translate(132 50) scale(1 -1)" opacity={0.55}>
      <Figure x={0} y={0} s={1} c="#1a2a3a" accent="#8a3a3a" pose="kneel" rim="#c8e8ff" />
    </g>
    <path d="M131 58.6 l2.2 0.8" stroke="#f4e0e0" strokeWidth={0.4} opacity={0.8} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${108 + i * 18} ${56 + i * 2} l6 0`} stroke="#e8f8ff" strokeWidth={0.35} opacity={0.5} />)}
    <Reeds x={156} y={52} s={0.9} /><Reeds x={106} y={52} s={0.7} />
  </>),
  /* A boat drifts away from shore on a lake with no waves. */
  driftboat: () => (<>
    <path d="M100 46 L164 46 L164 64 L100 64 Z" fill="#4a7a8a" />
    <rect x={100} y={44} width={64} height={6} fill="#f4f4ec" opacity={0.3} />
    <g transform="translate(142 50)">
      <path d="M-8 0 Q0 2.6 8 0 L7 -1.6 L-7 -1.6 Z" fill="#5a4030" {...edge} />
      <Figure x={-2} y={-1.4} s={0.55} c="#2c3638" pose="reach" hood />
    </g>
    <path d="M128 51 q-3 0 -6 0.6 M126 53 q-3 0 -6 0.6" stroke="#e8f8ff" strokeWidth={0.35} fill="none" opacity={0.5} />
    <path d="M100 58 Q112 56 120 60 L120 64 L100 64 Z" fill="#3a4a26" />
    <Hero x={112} y={60} pose="point" />
    <Reeds x={104} y={64} s={0.9} />
  </>),
  /* A figure of reeds rises out of the water. */
  lady: () => (<>
    <path d="M100 52 L164 52 L164 64 L100 64 Z" fill="#3f6a7a" />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={140} cy={53} rx={6 + i * 5} ry={1 + i * 0.6} fill="none" stroke="#e8f8ff" strokeWidth={0.4} opacity={0.6 - i * 0.18} />)}
    <Glow x={140} y={34} r={14} c="#c8f0e0" o={0.6} />
    <g transform="translate(140 53)">
      <path d="M-5 0 Q-6 -10 -3 -18 Q0 -24 3 -18 Q6 -10 5 0 Z" fill="#4a6a3a" {...thin} />
      {[-3.6, -1.8, 0, 1.8, 3.6].map((dx) => <path key={dx} d={`M${dx} 0 Q${dx * 0.8} -10 ${dx * 0.5} -18`} stroke="#7a9a5a" strokeWidth={0.4} fill="none" />)}
      <circle cx={0} cy={-21} r={3} fill="#5a7a4a" {...thin} />
      <path d="M-3 -22 Q-6 -26 -4 -30 M3 -22 Q6 -26 4 -30 M0 -24 L0 -29" stroke="#3a4a26" strokeWidth={0.6} fill="none" />
      <path d="M-1.2 -21 l0.8 0 M0.6 -21 l0.8 0" stroke="#e8fff0" strokeWidth={0.4} />
    </g>
    <path d="M100 56 Q110 54 118 58 L118 64 L100 64 Z" fill="#3a4a26" />
    <Hero x={110} y={60} />
  </>),
  /* Deer and wolves walk west side by side. */
  animals: () => (<>
    <Trunk x={106} w={5} top={10} />
    <Deer x={150} y={60} s={0.75} flip /><Wolf x={136} y={61} s={0.7} flip /><Deer x={126} y={58} s={0.55} flip /><Wolf x={156} y={57} s={0.5} flip />
    {[[118, 60], [124, 61], [146, 62]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l-1.4 0.4`} stroke="#3a2a1c" strokeWidth={0.6} opacity={0.5} />)}
    <Hero x={114} y={62} pose="stand" />
    <Birds list={[[150, 24], [140, 22, 0.8], [130, 26, 0.7]]} />
  </>),
  /* The clockwork bird tangled high in the branches, head turned west. */
  birdtree: () => (<>
    <path d="M100 28 Q130 22 164 30 M120 25 Q128 18 140 16" stroke="#3a2a1c" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    {[[108, 24], [150, 26], [134, 16]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#2a5030" opacity={0.9} />)}
    <g transform="translate(130 25)">
      <Glow x={0} y={0} r={6} c="#fff0c0" o={0.5} />
      <path d="M-3 0 Q-2 -3 1 -3 L3 -4 L4.4 -3.4 L3 -2.4 Q3 0.6 -3 0 Z" fill="#c8a050" {...thin} />
      <path d="M-3 -0.6 L-6 -0.2 L-3 0.6 Z" fill="#a8803a" {...thin} />
      <circle cx={-0.4} cy={-1.2} r={0.9} fill="none" stroke="#6a4a2a" strokeWidth={0.3} />
      <path d="M-2 0 L-2 3 M-2 1 L0 2.4" stroke="#8a8a8a" strokeWidth={0.3} />
    </g>
    <Hero x={134} y={62} pose="reach" />
  </>),
  /* The forest whispers your name from every side. */
  whispers: () => (<>
    <Trunk x={106} w={6} top={0} /><Trunk x={158} w={7} top={0} />
    {[[118, 34, 1], [150, 38, -1], [126, 24, 1], [144, 22, -1]].map(([x, y, d], i) => (
      <g key={i} opacity={0.65}>{[3, 6].map((r) => <path key={r} d={`M${x} ${y! - r} Q${x! + r * d! * 0.9} ${y} ${x} ${y! + r}`} stroke="#d8f0d0" strokeWidth={0.4} fill="none" />)}</g>
    ))}
    <Hero x={134} y={62} />
    <Fern x={118} y={66} s={0.8} a={-20} /><Fern x={150} y={66} s={0.8} a={20} />
  </>),
  /* The herbwife shows herbs that grew where the ground cracked. */
  herbs: () => (<>
    <path d="M104 58 L126 56 L134 60 L150 57 L164 59" stroke="#1a1424" strokeWidth={0.8} fill="none" />
    <Crack d="M104 58 L126 56 L134 60 L150 57 L164 59" c="#c9b8ff" w={0.35} />
    {[[122, 56], [136, 59], [148, 57]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}><path d="M0 0 Q-1 -4 0 -7 M0 -3 Q2 -5 3 -4 M0 -5 Q-2 -7 -3 -6" stroke="#5a8a6a" strokeWidth={0.6} fill="none" /><circle cx={0} cy={-7.6} r={1} fill="#c8b8f0" /><Glow x={0} y={-7.6} r={3} c="#c9b8ff" o={0.4} /></g>
    ))}
    <Keeper x={112} y={62} s={0.9} pose="point" accent="#b08ac0" />
    <Hero x={156} y={62} flip />
  </>),
  /* A wounded stag whose wound greys at the edges like paper near a flame. */
  stag: () => (<>
    <Deer x={140} y={60} s={1.2} c="#6a4a32" grey />
    <Keeper x={114} y={62} s={0.9} pose="kneel" />
    <Hero x={158} y={62} flip />
    <Dust seed={77} n={6} box={[134, 44, 10, 10]} o={0.6} />
  </>),
  /* Herbalists in a circle with hot cups; nobody looks at the sky. */
  tea: () => (<>
    <Steam x={124} y={52} h={10} /><Steam x={144} y={52} h={10} />
    <Lantern x={134} y={44} s={0.7} r={14} />
    <Keeper x={112} y={62} s={0.8} pose="sit" /><Keeper x={156} y={62} s={0.8} pose="sit" flip accent="#c8a040" />
    <Hero x={134} y={62} pose="sit" />
    {[[124, 56], [144, 56]].map(([x, y]) => <path key={x} d={`M${x! - 1.4} ${y} L${x! - 1} ${y! + 2.4} L${x! + 1} ${y! + 2.4} L${x! + 1.4} ${y} Z`} fill="#8a6a4a" {...thin} />)}
  </>),
  /* The spring that cannot decide: half the pool steams, half is rimmed with ice. */
  spring: () => (<>
    <Rock x={150} y={54} w={22} h={14} c="#5a5a5e" />
    <path d="M144 42 Q143 48 144 54" stroke="#cfe8f0" strokeWidth={2} fill="none" />
    <Pool x={134} y={58} rx={22} ry={4.6} c="#3f7a84" seed={5} />
    <path d="M112 58 Q122 54 134 54" stroke="#e8f8ff" strokeWidth={1} fill="none" opacity={0.7} />
    {[116, 120, 124].map((x) => <path key={x} d={`M${x} 56 l1 -1 l1 1`} stroke="#fff" strokeWidth={0.3} fill="none" />)}
    <Steam x={140} y={56} h={10} /><Steam x={146} y={57} h={8} />
    <Hero x={114} y={62} pose="kneel" />
  </>),
  /* An otter runs off with something that rings like a bell. */
  otter: () => (<>
    <Pool x={134} y={60} rx={30} ry={4} c="#3f7a84" seed={7} />
    <g transform="translate(146 56)">
      <path d="M-6 0 Q-4 -3 1 -3 Q4 -3 5 -1 L5.6 0 Q2 1 -6 0 Z" fill="#5a3a26" {...thin} />
      <path d="M-6 0 Q-9 0.4 -11 1.4" stroke="#5a3a26" strokeWidth={1} strokeLinecap="round" fill="none" />
      <circle cx={6.6} cy={-0.8} r={1} fill="#e8c850" {...thin} /><Glow x={6.6} y={-0.8} r={3.6} c="#fff0a0" o={0.6} />
      {[0, 1].map((i) => <path key={i} d={`M${8.4 + i * 1.4} ${-2.6 - i} q0.8 0.6 0 1.4`} stroke="#fff0a0" strokeWidth={0.3} fill="none" />)}
    </g>
    <Hero x={116} y={62} pose="reach" />
    <Reeds x={160} y={62} s={0.8} />
  </>),
  /* A sign under the moss: the moss grows around it, never on it. */
  moss: () => (<>
    <path d="M114 62 Q114 42 134 40 Q156 42 158 62 Z" fill="#5a5a5e" {...edge} />
    <path d="M134 40 Q156 42 158 62 L140 62 Z" fill="#000" opacity={0.2} />
    <path d="M114 62 Q114 42 134 40 Q156 42 158 62 L150 62 Q148 56 136 56 Q124 56 122 62 Z" fill="#4a7a3a" opacity={0.85} />
    <ellipse cx={136} cy={51} rx={8} ry={5} fill="#6a6a6e" />
    <g transform="translate(136 51)"><path d={GLYPH} stroke="#e8f4c0" strokeWidth={0.6} fill="none" /><Glow x={0} y={0} r={5} c="#e8f4c0" o={0.35} /></g>
    <Hero x={110} y={62} pose="kneel" />
  </>),
  /* Pale spirits walk away from the Sacred Tree tonight. */
  spirits: () => (<>
    <Star x={150} y={8} r={0.7} />
    {[[104, 1.6], [162, 2]].map(([x, w]) => <path key={x} d={`M${x! - w!} 64 L${x! - w! * 0.7} 0 L${x! + w! * 0.7} 0 L${x! + w!} 64 Z`} fill="#d8dcd4" opacity={0.8} />)}
    <Spirit x={150} y={56} s={0.7} /><Spirit x={138} y={54} s={0.6} o={0.6} /><Spirit x={126} y={52} s={0.5} o={0.45} />
    <path d="M118 50 l-5 0 m2 -1.4 l-2 1.4 l2 1.4" stroke="#c8fff0" strokeWidth={0.4} fill="none" opacity={0.6} />
    <Hero x={112} y={62} />
  </>),
  /* A small spirit asks every passer-by for its own name. */
  lostspirit: () => (<>
    <Spirit x={142} y={58} s={0.55} />
    <path d="M146 46 q2 -3 0 -5 q-2 -1 -3 1 M146 48.4 l0 0.2" stroke="#e8fff8" strokeWidth={0.5} fill="none" opacity={0.8} />
    <Hero x={124} y={62} pose="kneel" />
    <Dust seed={67} n={6} box={[132, 40, 20, 20]} o={0.5} c="#c8fff0" />
  </>),
  /* The silent grove, where even the wind stops. */
  silence: () => (<>
    {[[110, 2.2], [126, 1.6], [146, 2.4], [158, 1.8]].map(([x, w], i) => (
      <g key={x}><path d={`M${x! - w!} 64 L${x! - w! * 0.7} 0 L${x! + w! * 0.7} 0 L${x! + w!} 64 Z`} fill="#e8ece4" opacity={0.85} />{[14, 30, 46].map((y) => <path key={y} d={`M${x! - w! * 0.7} ${y + i * 2} l${w!} 0.2`} stroke="#2a2a30" strokeWidth={0.5} />)}</g>
    ))}
    <Glow x={136} y={40} r={18} c="#c8fff0" o={0.25} />
    <Hero x={136} y={62} />
    <path d="M104 60 L164 60" stroke="#c8fff0" strokeWidth={4} opacity={0.08} />
  </>),
};

export { Rock, Grass, Crack, edge };
