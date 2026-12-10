import { B, type Landmark, type Motif } from './backdrop';
import { Crack, Dust, Figure, Fire, Glow, Grass, HORIZON, Hero, INK, Lantern, Pine, Rock, Smoke, edge, mix, thin } from './kit';

/* ------------------------------------------------------------------------------------------ */
/* Parts of the steppe                                                                          */
/* ------------------------------------------------------------------------------------------ */

/** A felt yurt: lattice wall, conical roof, a lit doorway; light from the left. */
function Yurt({ x, y, s = 1, felt = '#d9c49a', band = '#8a3a2a', door = true }: { x: number; y: number; s?: number; felt?: string; band?: string; door?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={1} cy={0.3} rx={12} ry={1.4} fill="#000" opacity={0.25} />
      <path d="M-10 0 L-10 -6 Q0 -7.2 10 -6 L10 0 Q0 0.8 -10 0 Z" fill={felt} {...edge} />
      <path d="M-10 -4.6 Q0 -5.8 10 -4.6 L10 -3.4 Q0 -4.6 -10 -3.4 Z" fill={band} />
      <path d="M-11 -6 Q-6 -12.6 0 -14 Q6 -12.6 11 -6 Q0 -7.6 -11 -6 Z" fill={mix(felt, '#ffffff', 0.12)} {...edge} />
      <path d="M0 -14 Q6 -12.6 11 -6 Q6 -7 2 -7.2 Q2.4 -11 0 -14 Z M2 -7.2 Q6 -7 10 -6 L10 0 Q6 0.6 2 0.7 Z" fill="#000" opacity={0.2} />
      <path d="M-8 -6.6 Q-5 -11 -1.6 -13 M-4 -7 Q-2 -11 -0.6 -13.4" stroke="#fff" strokeWidth={0.35} opacity={0.4} fill="none" />
      <rect x={-1.4} y={-15.4} width={2.8} height={1.6} rx={0.4} fill={mix(felt, '#000000', 0.35)} {...thin} />
      {door && (
        <>
          <Glow x={-2.6} y={-2} r={7} c="#ffb04a" />
          <path d="M-4.4 0.2 L-4.4 -4.4 Q-2.6 -5.4 -0.8 -4.4 L-0.8 0.3 Z" fill="#ffc46a" {...thin} />
          <path d="M-4.4 0.2 L-4.4 -4.4 Q-3.6 -4.9 -2.8 -4.9 L-2.8 0.3 Z" fill="#c0501e" opacity={0.65} />
        </>
      )}
    </g>
  );
}

/** A horse as a dark shape with a lit back, facing right. */
const Horse = ({ x, y, s = 1, c = '#2e2420', flip = false }: { x: number; y: number; s?: number; c?: string; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={0.4} rx={10} ry={1.1} fill="#000" opacity={0.22} />
    <path d="M-9 -6.4 Q-9.6 -9.6 -5 -10 L4 -10 Q6 -10.6 8 -14.6 L10.4 -16 L11.6 -15 L12.4 -12.6 L11 -12.2 L9.2 -9.4 L8 -6.6 L7.6 0 L6.4 0 L5.8 -5.6 L-4.4 -5.6 L-5.4 0 L-6.6 0 L-7.4 -5.4 Q-9.4 -5 -9 -6.4 Z" fill={c} />
    <path d="M-9 -9.4 Q-11.4 -8 -11.2 -3.6" stroke={c} strokeWidth={1.2} strokeLinecap="round" fill="none" />
    <path d="M-5 -10 L4 -10 Q6 -10.6 8 -14.6" stroke="#ffe2b0" strokeWidth={0.4} fill="none" opacity={0.6} />
    <path d="M7.4 -14 L4.8 -10.6 M8.6 -14.8 L6 -11" stroke={mix(c, '#000000', 0.4)} strokeWidth={0.8} />
  </g>
);

/** A steppe dog as a dark shape; `up` raises the head toward the wind. */
const Dog = ({ x, y, s = 1, c = '#3a2e26', up = true }: { x: number; y: number; s?: number; c?: string; up?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0.3} rx={6} ry={0.9} fill="#000" opacity={0.25} />
    <path d={up
      ? 'M-6 -3.4 Q-6 -6.4 -2 -6.4 L3 -6.4 L4.6 -9.6 L6 -11.8 L7 -10.6 L8.6 -10 L7.4 -8.6 L6.4 -5.6 L5.6 0 L4.4 0 L3.6 -3.4 L-3 -3.4 L-3.8 0 L-5 0 Z'
      : 'M-6 -3.4 Q-6 -6 -2 -6 L4 -6 L7.4 -6.6 L8.6 -5.4 L6.4 -4.4 L5.6 0 L4.4 0 L3.6 -3.4 L-3 -3.4 L-3.8 0 L-5 0 Z'} fill={c} />
    <path d="M-6 -5 Q-9 -7.4 -10 -4.4" stroke={c} strokeWidth={0.9} strokeLinecap="round" fill="none" />
    <path d={up ? 'M-2 -6.4 L3 -6.4 L4.6 -9.6' : 'M-2 -6 L4 -6'} stroke="#ffe2b0" strokeWidth={0.35} fill="none" opacity={0.6} />
  </g>
);

/** A long wind stroke over grass. */
const Wind = ({ d, o = 0.5 }: { d: string; o?: number }) => <path d={d} stroke="#fff6d8" strokeWidth={0.5} fill="none" strokeLinecap="round" opacity={o} />;

/** A tall standing stone, lit on the left, carved or plain. */
const Menhir = ({ x, y, h = 12, w = 4, lean = 0, c = '#8a8a94' }: { x: number; y: number; h?: number; w?: number; lean?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${lean})`}>
    <path d={`M${-w / 2} 0 L${-w / 2 + 0.3} ${-h + 1.4} Q0 ${-h - 0.6} ${w / 2 - 0.3} ${-h + 1.2} L${w / 2} 0 Z`} fill={c} {...thin} />
    <path d={`M0.4 ${-h - 0.3} Q${w / 2 - 0.3} ${-h + 0.2} ${w / 2 - 0.3} ${-h + 1.2} L${w / 2} 0 L0.6 0 Z`} fill="#000" opacity={0.28} />
    <path d={`M${-w / 2 + 0.4} -1 L${-w / 2 + 0.6} ${-h + 1.6}`} stroke="#fff" strokeWidth={0.35} opacity={0.4} />
  </g>
);

/** A crow perched, a few strokes. */
const Crow = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-1.6 0 Q-1.8 -1.8 0 -2.4 L1.4 -2.8 L2.4 -2.4 L1.4 -2 Q1.4 -0.6 0.4 0 Z M-1.6 -0.4 L-3.2 0.4" fill={INK} stroke={INK} strokeWidth={0.3} />
  </g>
);

/* ------------------------------------------------------------------------------------------ */
/* Locations                                                                                    */
/* ------------------------------------------------------------------------------------------ */

export const LANDMARKS: Record<string, Landmark> = {
  camp: { back: B.dusk, draw: () => (<>
    {[[104, 44.4, 0.36], [112, 44.6, 0.3], [97, 44.6, 0.28]].map(([x, y, s]) => <Yurt key={x} x={x!} y={y!} s={s} felt="#b8a088" band="#7a5a52" door={false} />)}
    <path d="M38 47 L38 26 M74 47 L74 29" stroke="#3a2a1e" strokeWidth={0.7} />
    <path d="M38 26 L46 27.6 L38 30.2 Z" fill="#a8382a" {...thin} /><path d="M74 29 L80 30 L74 32 Z" fill="#d8a43a" {...thin} />
    <path d="M38 34 Q56 36 74 36" stroke="#3a2a1e" strokeWidth={0.25} fill="none" />
    {[44, 50, 56, 62, 68].map((x, i) => <path key={x} d={`M${x} ${35 + Math.sin(i) * 0.6} l0.8 2 l0.8 -2`} fill={['#a8382a', '#d8a43a', '#3a6a8a', '#e8dcc0', '#a8382a'][i]} stroke="none" />)}
    <Yurt x={22} y={50} s={1.1} felt="#dcc8a0" band="#8a3a2a" />
    <Yurt x={88} y={50.5} s={0.95} felt="#cdb894" band="#3a5a7a" />
    <Yurt x={56} y={52} s={1.3} felt="#e4d2aa" band="#9a2e22" />
    <Fire x={76} y={58} s={0.7} />
    <Horse x={102} y={57} s={0.62} c="#2a201c" />
    <Smoke x={56} y={32} h={16} o={0.35} lean={4} /><Smoke x={22} y={34} h={12} o={0.3} lean={3} />
  </>) },
  steppe: { back: B.steppe, draw: () => (<>
    <path d="M84 44.6 q6 -1.2 16 -0.6" stroke="#e8d8a8" strokeWidth={1.6} opacity={0.35} fill="none" strokeLinecap="round" />
    <Horse x={100} y={44.4} s={0.3} c="#3a3026" />
    <path d="M99 41 L100.6 37.6 L101.4 41" fill="#3a3026" />
    <Wind d="M-4 52 Q20 49 44 52 T96 51" o={0.45} /><Wind d="M10 58 Q40 55 70 58 T130 57" o={0.35} /><Wind d="M40 48.6 Q60 47 84 48.4" o={0.4} />
    <g transform="translate(50 54)">
      <ellipse cx={1.5} cy={0.4} rx={9} ry={1.3} fill="#000" opacity={0.3} />
      <path d="M-5 0 L-5.4 -14 Q-5.6 -22 0 -22.6 Q5.6 -22 5.4 -14 L5 0 Z" fill="#9a958c" {...edge} />
      <path d="M0.8 -22.5 Q5.6 -22 5.4 -14 L5 0 L1.6 0 Q3 -12 0.8 -22.5 Z" fill="#000" opacity={0.25} />
      <path d="M-2.6 -17 L-1 -17 M1 -17 L2.6 -17 M0 -16 L0 -13.4 M-1.6 -11.6 Q0 -10.8 1.6 -11.6 M-4.4 -8 Q0 -6.4 4.4 -8 M-3 -7 L-3 -2 M3 -7 L3 -2" stroke="#4a4640" strokeWidth={0.45} fill="none" strokeLinecap="round" />
      <path d="M-4.6 -2 L-5 -15 Q-5 -20 -2 -21.6" stroke="#fff6dc" strokeWidth={0.45} fill="none" opacity={0.5} />
      <circle cx={-7.4} cy={-0.4} r={0.9} fill="#c0392b" /><circle cx={7.6} cy={-0.3} r={0.8} fill="#e8d8a8" {...thin} />
    </g>
    <Grass x={38} y={58} s={1.1} c="#5a5a26" /><Grass x={64} y={59} s={1.2} c="#5a5a26" /><Grass x={22} y={53} s={0.8} c="#6a6a30" /><Grass x={80} y={55} s={0.9} c="#6a6a30" />
  </>) },
  tundra: { back: B.aurora, draw: (id) => (<>
    <defs>
      <linearGradient id={`${id}-aur`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9ef0c8" stopOpacity={0} />
        <stop offset="0.55" stopColor="#6ee6a4" stopOpacity={0.55} />
        <stop offset="1" stopColor="#3ac0a0" stopOpacity={0} />
      </linearGradient>
    </defs>
    {Array.from({ length: 34 }, (_, i) => {
      const x = -8 + i * 5;
      const top = 4 + 6 * Math.sin(i * 0.45) + 3 * Math.sin(i * 1.3);
      return <rect key={i} x={x} y={top} width={4.2} height={16 + 4 * Math.cos(i * 0.7)} fill={`url(#${id}-aur)`} opacity={0.5 + 0.4 * Math.sin(i * 0.9) ** 2} />;
    })}
    <path d="M-6 22 Q30 6 70 16 T164 10" stroke="#c8ffe4" strokeWidth={0.4} fill="none" opacity={0.6} />
    <path d="M8 47 L22 30 L30 36 L40 24 L58 47 Z" fill="#b9cad8" {...thin} />
    <path d="M22 30 L26 47 L8 47 Z M40 24 L44 47 L30 36 Z" fill="#e8f0f6" opacity={0.85} />
    <path d="M40 24 L58 47 L44 47 Z M22 30 L30 36 L26 47 Z" fill="#7d93aa" opacity={0.6} />
    <path d="M62 47 L72 36 L84 47 Z" fill="#a8bccc" {...thin} /><path d="M72 36 L84 47 L76 47 Z" fill="#6a8098" opacity={0.6} />
    <g transform="translate(96 52)">
      <path d="M-8 0 L8 -1 L9 -2.4 M-8 0 L-9 -1.4" stroke="#4a3a2e" strokeWidth={0.6} fill="none" />
      <path d="M-6 -1 L6 -1.6 L5.6 -4 L-5.6 -3.4 Z" fill="#6a5040" {...thin} />
      <path d="M-5.6 -3.4 L5.6 -4 L5 -5 L-5 -4.6 Z" fill="#e8f0f6" />
    </g>
    {[[14, 52], [40, 56], [70, 53], [86, 60], [26, 60]].map(([x, y]) => <path key={x} d={`M${x! - 0.8} ${y} L${x! + 0.8} ${y} M${x} ${y! - 0.8} L${x} ${y! + 0.8}`} stroke="#ffffff" strokeWidth={0.3} opacity={0.8} />)}
  </>) },
  barrow: { back: B.barrow, draw: () => (<>
    <path d="M2 48 Q16 34 50 31 Q84 34 102 48 Z" fill="#5e6c38" {...edge} />
    <path d="M50 31 Q84 34 102 48 L70 48 Q66 38 50 31 Z" fill="#000" opacity={0.22} />
    <path d="M10 44 Q22 35 46 32.4" stroke="#d8e0a0" strokeWidth={0.6} fill="none" opacity={0.5} />
    <Menhir x={24} y={39} h={9} w={3} lean={-6} /><Menhir x={36} y={34.6} h={12} w={3.6} /><Menhir x={50} y={32.4} h={14} w={4.2} c="#9a9aa2" />
    <Menhir x={64} y={33.6} h={11} w={3.4} lean={4} /><Menhir x={78} y={38} h={8.6} w={3} lean={9} />
    <Crow x={36} y={22.4} s={0.9} /><Crow x={50.6} y={18.2} s={0.8} />
    <g transform="translate(50 48)">
      <path d="M-6 0 L-5 -7.4 L5 -7.4 L6 0 Z" fill="#8a8a92" {...edge} />
      <path d="M-4 0 L-3.4 -6 L3.4 -6 L4 0 Z" fill="#0e0c14" />
      <Glow x={0} y={-2} r={6} c="#9ac8ff" o={0.9} />
      <path d="M-7 -7.4 L7 -7.4 L7 -9 L-7 -9 Z" fill="#9a9aa2" {...edge} />
    </g>
    {[[48, 52], [46, 56], [49, 60.4]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={2.4 + i * 0.6} ry={0.8 + i * 0.2} fill="#8a8a8a" {...thin} />)}
  </>) },
  pines: { back: B.pine, draw: () => (<>
    {[4, 14, 26, 40, 54, 66, 80, 94, 106].map((x, i) => <Pine key={`b${x}`} x={x} y={43 + (i % 2)} s={1.1} c="#6f8a80" lit="#a8bcae" />)}
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${8 + i * 22} -2 L${18 + i * 22} -2 L${46 + i * 22} 64 L${30 + i * 22} 64 Z`} fill="#fff6d0" opacity={0.07} />)}
    {[10, 32, 76, 98].map((x, i) => <Pine key={`m${x}`} x={x} y={47 + (i % 2)} s={1.7} c="#34503e" lit="#6a8a62" />)}
    <path d="M50 64 Q58 56 54 50 Q50 47 56 45" stroke="#c8b888" strokeWidth={2.6} fill="none" opacity={0.6} strokeLinecap="round" />
    <g transform="translate(56 47)">
      <path d="M-6 0 L-6 -11 M6 0 L6 -11 M-7 -10 Q0 -13 7 -10" stroke="#4a3220" strokeWidth={1} fill="none" strokeLinecap="round" />
      <path d="M-7 -10 L-9 -13 M-8 -11.4 L-10 -11 M7 -10 L9 -13 M8 -11.4 L10 -11" stroke="#d8ccb0" strokeWidth={0.5} strokeLinecap="round" />
    </g>
    {[0, 22, 44, 70, 88, 110].map((x, i) => <Pine key={`f${x}`} x={x} y={56 + (i % 2) * 2} s={2.3} c="#1c3024" lit="#3e5a40" />)}
  </>) },
  mine: { back: B.rock, draw: () => (<>
    <path d="M-4 47 L10 24 L22 30 L36 12 L52 22 L66 16 L88 34 L112 47 Z" fill="#706a72" {...edge} />
    <path d="M36 12 L52 22 L46 47 L30 47 Z M66 16 L88 34 L112 47 L76 47 Z M10 24 L22 30 L18 47 L4 47 Z" fill="#000" opacity={0.22} />
    <path d="M36 12 L28 30 L10 24 Z M66 16 L58 30 L52 22 Z" fill="#fff" opacity={0.12} />
    {[[18, 36], [28, 26], [72, 30], [86, 40], [44, 30]].map(([x, y]) => <path key={x} d={`M${x! - 4} ${y} l8 -1.4`} stroke="#3a3440" strokeWidth={0.4} opacity={0.5} />)}
    {[[24, 33], [80, 36], [40, 22], [92, 42]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={1.4} fill="#9ee8ff" opacity={0.25} /><circle cx={x} cy={y} r={0.45} fill="#dff8ff" /></g>)}
    <g transform="translate(56 47)">
      <path d="M-8 0 L-8 -13 L8 -13 L8 0 Z" fill="#0c0a10" />
      <Glow x={0} y={-5} r={7} c="#7ad8ff" o={0.8} />
      <path d="M-9 0 L-9 -14 M9 0 L9 -14 M-11 -14 L11 -14" stroke="#6a4226" strokeWidth={1.8} strokeLinecap="square" />
      <path d="M-11 -14 L11 -14" stroke="#a87a4a" strokeWidth={0.5} />
      <Lantern x={-6} y={-10.6} s={0.7} r={7} />
    </g>
    <path d="M56 47 L60 64 M64 47 L76 64" stroke="#4a4048" strokeWidth={0.6} />
    {[50, 53, 56, 59, 62].map((y) => <path key={y} d={`M${56 + (y - 47) * 0.24} ${y} L${64 + (y - 47) * 0.7} ${y}`} stroke="#5a4232" strokeWidth={0.6} />)}
    <g transform="translate(72 57)">
      <path d="M-5 0 L-6 -5 L6 -5 L5 0 Z" fill="#6a4a30" {...edge} />
      <path d="M-5 -5 Q-2 -8 0 -6 Q3 -8.6 5 -5 Z" fill="#5a5660" {...thin} />
      <circle cx={-3} cy={0.6} r={1.2} fill="#2a2420" /><circle cx={3} cy={0.6} r={1.2} fill="#2a2420" />
    </g>
    <path d="M88 47 Q96 40 104 47 Z" fill="#8a8078" {...thin} />
  </>) },
};

/* ------------------------------------------------------------------------------------------ */
/* Scenes                                                                                       */
/* ------------------------------------------------------------------------------------------ */

export const MOTIFS: Record<string, Motif> = {
  council: () => (<>
    <Fire x={134} y={58} s={0.9} />
    <Figure x={112} y={60} c="#2c2430" accent="#c9a44a" pose="staff" />
    <Figure x={156} y={60} c="#30262c" accent="#7a3a5a" flip />
    <Hero x={122} y={61} pose="sit" />
    <g opacity={0.3}><Figure x={145} y={53} s={0.8} c="#dfe4f0" rim="#ffffff" /></g>
  </>),
  dogs: () => (<>
    <Hero x={110} y={61} pose="kneel" />
    <Dog x={126} y={60} s={1} c="#3a2e26" /><Dog x={140} y={57.6} s={0.85} c="#5a4a3a" /><Dog x={150} y={61} s={1.15} c="#26201c" up={false} />
    <Wind d="M128 30 q8 -3 14 1 t14 -1" o={0.5} /><Wind d="M134 36 q6 -2 12 1" o={0.4} />
  </>),
  archery: () => (<>
    <path d="M151 58 L151 37" stroke="#3a2a1e" strokeWidth={1.1} />
    <g transform="translate(151 33)">
      <circle r={7.4} fill="#e8dcc0" {...edge} /><circle r={5} fill="#a8382a" /><circle r={2.6} fill="#e8dcc0" /><circle r={0.9} fill="#a8382a" />
      <path d="M-7 -1 A7.4 7.4 0 0 1 -1 -7.2" stroke="#fff" strokeWidth={0.5} fill="none" opacity={0.5} />
    </g>
    <path d="M135 57.6 L139 56.2" stroke="#4a3220" strokeWidth={0.6} /><path d="M139 56.2 l1.6 -0.8 l-0.3 1.2 z" fill="#8a8a92" />
    <Dust seed={4} n={6} box={[136, 48, 10, 8]} o={0.7} />
    <Figure x={116} y={61} c="#2a3028" accent="#5a8a4a" pose="bow" />
    <Hero x={106} y={61} s={0.85} />
  </>),
  horses: () => (<>
    <Horse x={150} y={50} s={0.5} c="#4a4038" /><Horse x={136} y={53} s={0.65} c="#3a3028" /><Horse x={118} y={57} s={0.8} c="#2e2622" /><Horse x={146} y={61} s={0.95} c="#26201c" />
    <Dust seed={9} n={10} box={[110, 30, 46, 20]} o={0.6} />
  </>),
  grass: () => (<>
    {Array.from({ length: 16 }, (_, i) => {
      const x = 104 + i * 3.6;
      return <path key={i} d={`M${x} 64 Q${x + 1 + (i % 3)} ${52 - (i % 4) * 2} ${x + 5} ${40 - (i % 3) * 3}`} stroke={i % 2 ? '#6a6a2c' : '#8a8a3a'} strokeWidth={0.8} fill="none" strokeLinecap="round" />;
    })}
    <path d="M112 34 q5 -5 10 0 t10 0 M126 26 q4 -4 8 0 t8 0 M142 32 q4 -3 8 0" stroke="#fff8e0" strokeWidth={0.55} fill="none" opacity={0.75} strokeLinecap="round" />
    <path d="M118 22 l2.4 2.4 l-2.4 2.4 M131 19 l4 0 M140 22 l0 4 M149 21 l2.4 2.4" stroke="#fff8e0" strokeWidth={0.5} fill="none" opacity={0.65} strokeLinecap="round" />
    <Hero x={116} y={62} pose="kneel" />
  </>),
  caravan: () => (<>
    <ellipse cx={133} cy={57} rx={22} ry={4.4} fill="none" stroke="#5a4028" strokeWidth={0.5} strokeDasharray="1.6 1.2" opacity={0.7} />
    {([[115, 58, 1], [134, 53.6, 0.78], [151, 58, 1]] as [number, number, number][]).map(([x, y, k]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
        <ellipse cx={0} cy={1.4} rx={8} ry={1} fill="#000" opacity={0.25} />
        <path d="M-7 -2 L-7 -8 Q0 -14 7 -8 L7 -2 Z" fill="#e4d6b6" {...edge} />
        <path d="M0 -11 Q7 -10.6 7 -8 L7 -2 L2 -2 Q3 -7 0 -11 Z" fill="#000" opacity={0.18} />
        <path d="M-3.4 -11 L-3.4 -2 M2.4 -11.2 L2.4 -2" stroke="#8a7a5a" strokeWidth={0.3} />
        <rect x={-7.4} y={-2} width={14.8} height={2} fill="#6a4226" {...thin} />
        <circle cx={-4} cy={1} r={2.2} fill="none" stroke="#3a2a1e" strokeWidth={0.8} /><circle cx={4} cy={1} r={2.2} fill="none" stroke="#3a2a1e" strokeWidth={0.8} />
      </g>
    ))}
    <Figure x={127} y={61} c="#3a2e26" accent="#d8a43a" pose="point" s={0.9} />
    <Hero x={140} y={62} s={0.9} flip />
    <g transform="translate(134 40)"><circle r={3.4} fill="none" stroke="#f4f0e8" strokeWidth={0.4} strokeDasharray="0.6 0.6" opacity={0.8} />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={3.4 * Math.cos((a * Math.PI) / 180)} cy={3.4 * Math.sin((a * Math.PI) / 180)} r={0.6} fill="#f8f4ec" />)}</g>
  </>),
  blizzard: () => (<>
    {[[118, 30, 30, 12], [140, 44, 34, 14], [126, 56, 30, 9], [150, 26, 22, 10]].map(([x, y, rx, ry]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} fill="#eef3fa" opacity={0.18} />)}
    <g opacity={0.42}>
      <path d="M146 60 L147.6 36 Q150 30 152.4 36 L154 60 Z" fill="#e4eaf2" />
      <path d="M147.4 38 L140 47 M152.6 38 L160 47" stroke="#e4eaf2" strokeWidth={1.2} strokeLinecap="round" />
      <ellipse cx={150} cy={34} rx={0.9} ry={1.5} fill={INK} />
    </g>
    <Hero x={118} y={61} />
    {Array.from({ length: 22 }, (_, i) => {
      const x = 104 + ((i * 37) % 60);
      const y = 20 + ((i * 23) % 44);
      return <path key={i} d={`M${x} ${y} l-6 3.4`} stroke="#ffffff" strokeWidth={0.5 + (i % 3) * 0.2} strokeLinecap="round" opacity={0.55 + (i % 3) * 0.15} />;
    })}
  </>),
  tracks: () => (<>
    {[[118, 61], [126, 58.6], [134, 60.4], [142, 57.6]].map(([x, y], i) => (
      <g key={x}>
        <ellipse cx={x} cy={y} rx={3.4 - i * 0.2} ry={1.2} fill="#5f6f86" />
        <path d={`M${x! - 3.2 + i * 0.2} ${y! - 0.2} A${3.4 - i * 0.2} 1.2 0 0 1 ${x! + 3.2 - i * 0.2} ${y! - 0.2}`} stroke="#ffffff" strokeWidth={0.4} fill="none" />
      </g>
    ))}
    <g transform="translate(152 52)">
      <Glow x={0} y={0} r={10} c="#cfe9ff" />
      <ellipse cx={0} cy={2} rx={3.6} ry={3} fill="#e8f4ff" {...thin} />
      {[[-3.4, -1.4, -5.4, -6.4], [-1.4, -2.6, -1.8, -8.4], [1.4, -2.6, 1.8, -8.4], [3.4, -1.4, 5.4, -6.4], [4.4, 2, 8, 0.4]].map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b} L${c} ${d}`} stroke="#e8f4ff" strokeWidth={1.5} strokeLinecap="round" />)}
    </g>
    <Hero x={108} y={62} pose="kneel" />
  </>),
  aurora: () => (<>
    <path d="M100 30 Q120 22 140 30 T164 26" stroke="#6ee6a4" strokeWidth={3.4} fill="none" opacity={0.4} />
    <path d="M100 37 Q122 29 142 37 T164 33" stroke="#9ef0c8" strokeWidth={2.4} fill="none" opacity={0.35} />
    <path d="M140 22 L152 28 L140 34" stroke="#e0fff2" strokeWidth={0.7} fill="none" opacity={0.8} strokeLinecap="round" />
    <g transform="translate(140 60)">
      <path d="M-10 0 L0 -15 L10 0 Z" fill="#b89a6a" {...edge} /><path d="M0 -15 L10 0 L3 0 Z" fill="#000" opacity={0.25} />
      <path d="M0 -15 L-1.6 -18 M0 -15 L1.6 -18.4" stroke="#3a2a1e" strokeWidth={0.5} />
      <path d="M-2.4 0 L0 -7 L2.4 0 Z" fill="#ffc46a" /><Glow x={0} y={-2} r={8} c="#ffb04a" />
    </g>
    <Hero x={118} y={61} pose="sit" />
  </>),
  barrowsong: () => (<>
    <Crack d="M110 62 L118 57 L124 60 L132 54 L140 58 L150 53 L158 56" c="#ffb060" w={0.7} />
    {[[128, 46, 3], [128, 46, 6], [128, 46, 9.5], [128, 46, 13]].map(([x, y, r], i) => <path key={i} d={`M${x! - r!} ${y} A${r} ${r! * 0.8} 0 0 1 ${x! + r!} ${y}`} stroke="#e8e0ff" strokeWidth={0.5} fill="none" opacity={0.7 - i * 0.14} />)}
    <g opacity={0.28}><Figure x={150} y={50} s={0.7} c="#e8e4f4" rim="#ffffff" /><Figure x={156} y={51} s={0.6} c="#e8e4f4" rim="#ffffff" /></g>
    <Hero x={116} y={61} />
  </>),
  runes: () => (<>
    <Rock x={116} y={61} w={7} h={9} c="#7a7a84" />
    <g transform="translate(142 61)">
      <ellipse cx={1} cy={0.3} rx={9} ry={1.2} fill="#000" opacity={0.3} />
      <path d="M-7 0 L-7 -24 Q0 -31 7 -24 L7 0 Z" fill="#8a8a94" {...edge} />
      <path d="M1 -28.6 Q7 -27 7 -24 L7 0 L2.6 0 Q4 -16 1 -28.6 Z" fill="#000" opacity={0.22} />
      {[-22, -16, -10].map((y, i) => <path key={y} d={`M-4 ${y} l3 -2 l1 3 l2 -1.6 M-3 ${y + 2.4} l4 0`} stroke="#3a3a44" strokeWidth={0.55} fill="none" opacity={0.75 - i * 0.12} strokeLinecap="round" />)}
      <Glow x={-1} y={-4.6} r={8} c="#ffb040" />
      <path d="M-4 -4 l3 -2 l1 3 l2 -1.6 M-3 -1.6 l4 0" stroke="#ffc060" strokeWidth={0.8} fill="none" strokeLinecap="round" />
    </g>
    <Hero x={124} y={62} pose="reach" />
  </>),
  keeper: () => (<>
    <Figure x={142} y={61} s={1.12} c="#2e2a36" accent="#6a5a7a" pose="staff" flip />
    <Lantern x={133} y={46} s={1} r={11} />
    <path d="M137 37 L133 41.6" stroke="#4a3626" strokeWidth={0.6} />
    <g opacity={0.22}><path d="M108 58 Q110 48 114 50 M104 60 Q106 52 110 54" stroke="#e8e8f4" strokeWidth={1.2} fill="none" strokeLinecap="round" /></g>
    <Hero x={118} y={61} />
  </>),
  fallenpine: () => (<>
    <path d="M104 57 L150 52.4 L152 58.6 L106 63 Z" fill="#5a3e26" {...edge} />
    <path d="M106 60 L151 55.6" stroke="#8a6a44" strokeWidth={0.6} opacity={0.7} />
    {[[112, 56], [124, 54.6], [136, 53.4]].map(([x, y]) => <path key={x} d={`M${x} ${y} l-3 -6 l5 3.6 z`} fill="#2a4a30" {...thin} />)}
    <g transform="translate(152 55.6)">
      <path d="M-1.6 -3.4 L1.6 -4.4 L0.4 -2 L3 -1.6 L0.6 0 L2.6 2 L-1 3 Z" fill="#a8906a" {...thin} />
      <ellipse cx={0.3} cy={-0.3} rx={1.4} ry={2.4} fill="#1a1210" />
    </g>
    <Dust seed={12} n={12} box={[144, 30, 16, 22]} o={0.75} />
    <Hero x={118} y={56} pose="reach" />
  </>),
  grouse: () => (<>
    <g transform="translate(104 64) rotate(12)"><Pine x={0} y={0} s={2.4} c="#1c3024" lit="#3e5a40" /></g>
    <g transform="translate(162 64) rotate(-12)"><Pine x={0} y={0} s={2.4} c="#1c3024" lit="#3e5a40" /></g>
    <ellipse cx={134} cy={59} rx={14} ry={2.4} fill="none" stroke="#f0e6c8" strokeWidth={0.5} strokeDasharray="1.2 1.2" opacity={0.7} />
    <g transform="translate(134 56)">
      <path d="M-5 0 Q-6 -8 0 -9 Q6 -8 5 0 Z" fill="#22222c" {...thin} />
      <path d="M-4.4 -7 Q-3 -8.6 0 -9" stroke="#3a6a5a" strokeWidth={0.8} fill="none" />
      <circle cx={0} cy={-11} r={2.4} fill="#22222c" /><path d="M2 -11 L4.6 -10.4 L2 -9.8 Z" fill="#d8c8a0" /><circle cx={0.6} cy={-12} r={0.6} fill="#d83a2a" />
      {[-60, -35, -12, 12, 35, 60].map((a) => <path key={a} d={`M0 -8 L${(14 * Math.sin((a * Math.PI) / 180)).toFixed(1)} ${(-8 - 13 * Math.cos((a * Math.PI) / 180)).toFixed(1)}`} stroke="#22222c" strokeWidth={1.8} strokeLinecap="round" />)}
      {[-60, -35, -12, 12, 35, 60].map((a) => <circle key={a} cx={14 * Math.sin((a * Math.PI) / 180)} cy={-8 - 13 * Math.cos((a * Math.PI) / 180)} r={0.8} fill="#ffffff" />)}
    </g>
    <path d="M152 40 q2 -2 3 -5" stroke="#ffffff" strokeWidth={0.7} fill="none" strokeLinecap="round" opacity={0.85} />
    <Hero x={118} y={62} pose="kneel" s={0.85} />
  </>),
  bowyer: () => (<>
    <path d="M146 64 L146 18" stroke="#3a2618" strokeWidth={4.4} /><path d="M144.6 64 L144.6 18" stroke="#6a4a30" strokeWidth={1} />
    {[26, 34, 42, 50].map((y) => <path key={y} d={`M144 ${y} l4 -1`} stroke="#1a120c" strokeWidth={0.4} />)}
    <g transform="translate(155 30)"><rect x={-3.6} y={-5} width={7.2} height={10} rx={0.6} fill="#6a4a30" {...edge} /><path d="M-1.4 -1 L3 -1" stroke={INK} strokeWidth={1} strokeLinecap="round" /><path d="M-2 3 l4 0" stroke="#fff" strokeWidth={0.3} opacity={0.4} /></g>
    <path d="M140 30 q-2 -2 -4 0 M139 26 q-3 -3 -6 0" stroke="#fff8e0" strokeWidth={0.45} fill="none" opacity={0.6} />
    <Figure x={136} y={62} c="#2e2a24" accent="#7a5a3a" pose="reach" />
    <Hero x={114} y={62} s={0.9} />
  </>),
  vein: () => (<>
    <path d="M116 64 L120 34 L138 24 L158 34 L160 64 Z" fill="#3e3a46" {...edge} />
    <path d="M138 24 L158 34 L160 64 L146 64 Z" fill="#000" opacity={0.25} />
    {[18, 12, 7].map((r, i) => <circle key={r} cx={138} cy={44} r={r} fill="none" stroke="#9ae8ff" strokeWidth={0.5} opacity={0.18 + i * 0.18} />)}
    <Glow x={138} y={44} r={14} c="#7ad8ff" />
    <path d="M138 32 L144 42 L140 55 L133 45 Z" fill="#aef0ff" {...edge} />
    <path d="M138 32 L140 55 L144 42 Z" fill="#5ac0e8" opacity={0.55} />
    <path d="M136 38 L135 44" stroke="#ffffff" strokeWidth={0.5} opacity={0.9} />
    <Hero x={112} y={62} pose="reach" />
  </>),
  cavein: () => (<>
    <path d="M104 64 L112 54 L124 52 L134 46 L146 52 L158 55 L160 64 Z" fill="#5a5660" {...edge} />
    <Rock x={116} y={60} w={7} h={5} c="#7a7680" /><Rock x={130} y={56} w={9} h={6} c="#6a6670" /><Rock x={146} y={60} w={8} h={5} c="#7a7680" />
    <path d="M122 36 L146 62" stroke="#5a3a22" strokeWidth={2.2} strokeLinecap="round" /><path d="M122 36 L146 62" stroke="#a07a4a" strokeWidth={0.5} />
    <path d="M136 54.4 Q138 50.6 140 52 L141.6 55.6 M139 52 L139 48.4 M140.8 53 L141.8 49.4" stroke="#d8b890" strokeWidth={1} fill="none" strokeLinecap="round" />
    <Dust seed={21} n={12} box={[108, 22, 50, 26]} o={0.7} />
    {[[118, 44], [128, 36], [150, 42]].map(([x, y]) => <path key={x} d={`M${x} ${y} l0 -4 M${x! - 1} ${y! - 3} l1 -1 l1 1`} stroke="#c8c4cc" strokeWidth={0.4} fill="none" opacity={0.7} />)}
    <Hero x={110} y={62} pose="arms" />
  </>),
  miners: () => (<>
    <Lantern x={134} y={34} s={1.1} r={14} />
    <path d="M134 20 L134 29.4" stroke={INK} strokeWidth={0.4} />
    <Figure x={116} y={61} c="#2a2e3a" accent="#6a7a9a" />
    <path d="M119 50 L127 43 M125 41 L129.6 45" stroke="#8a8a92" strokeWidth={1.1} strokeLinecap="round" />
    <Figure x={154} y={61} c="#3a2a26" accent="#a8503a" flip />
    <path d="M151 50 L143 43 M145 41 L140.4 45" stroke="#8a8a92" strokeWidth={1.1} strokeLinecap="round" />
    <Dust seed={33} n={8} box={[110, 48, 50, 12]} o={0.8} />
    <Hero x={134} y={62} s={0.8} />
  </>),
};

export { Grass };
