import { B, type Landmark, type Motif } from './backdrop';
import { Birds, Crack, Dust, Figure, Fire, Glow, Hero, Lantern, Rock, Smoke, edge, mix, thin, type Pose } from './kit';

/* ------------------------------------------------------------------------------------------ */
/* Parts of the stone halls                                                                     */
/* ------------------------------------------------------------------------------------------ */

/** A Flintborn: a short broad figure with a pale stone beard. */
const Flint = (p: { x: number; y: number; s?: number; flip?: boolean; accent?: string; pose?: Pose; lamp?: boolean; beard?: string }) => {
  const s = p.s ?? 1;
  const low = p.pose === 'kneel' || p.pose === 'sit';
  const chin = low ? -9.4 : -12.6;
  return (
    <g>
      <g transform={`translate(${p.x} ${p.y}) scale(1.18 0.86) translate(${-p.x} ${-p.y})`}>
        <Figure {...p} c="#2e2a2c" accent={p.accent ?? '#a8683a'} rim="#ffd0a0" hood={false} />
      </g>
      <g transform={`translate(${p.x} ${p.y}) scale(${p.flip ? -s : s} ${s})`}>
        <path d={`M-1.6 ${chin * 0.86} Q0 ${chin * 0.86 + 6} 2.4 ${chin * 0.86} Q1 ${chin * 0.86 + 1.4} -1.6 ${chin * 0.86} Z`} fill={p.beard ?? '#b8b0a8'} stroke="#3a3436" strokeWidth={0.25} />
      </g>
    </g>
  );
};

/** A stone pillar with a capital and a carved band. */
const Pillar = ({ x, top = 6, w = 6, c = '#6a6066' }: { x: number; top?: number; w?: number; c?: string }) => (
  <g>
    <rect x={x - w / 2} y={top} width={w} height={64 - top} fill={c} {...thin} />
    <rect x={x + w * 0.1} y={top} width={w * 0.4} height={64 - top} fill="#000" opacity={0.22} />
    <rect x={x - w * 0.75} y={top - 2} width={w * 1.5} height={3} fill={mix(c, '#ffffff', 0.12)} {...thin} />
    <path d={`M${x - w / 2} ${top + 12} L${x + w / 2} ${top + 12} M${x - w / 2} ${top + 14} L${x + w / 2} ${top + 14}`} stroke="#2a2428" strokeWidth={0.35} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${x - w * 0.3 + i * w * 0.3} ${top + 12.4} l0.6 1.2`} stroke="#c8a060" strokeWidth={0.3} />)}
  </g>
);

/** A wooden tankard with foam. */
const Tankard = ({ x, y, s = 1, foam = true }: { x: number; y: number; s?: number; foam?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-1.8 0 L-1.6 -4 L1.6 -4 L1.8 0 Z" fill="#7a5a3a" {...thin} />
    <path d="M1.7 -3.2 Q3.2 -3 3 -1.8 Q2.8 -0.8 1.8 -0.8" stroke="#5a3a22" strokeWidth={0.5} fill="none" />
    <path d="M-1.6 -2.6 L1.6 -2.6 M-1.6 -1 L1.7 -1" stroke="#3a2618" strokeWidth={0.3} />
    {foam && <path d="M-1.8 -4 Q-1 -5.4 0 -4.6 Q1 -5.6 1.8 -4 Z" fill="#f4ecd8" />}
  </g>
);

/** A long table seen from the front with a cloth edge. */
const Table = ({ x, y, w }: { x: number; y: number; w: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={2.2} fill="#7a5232" {...edge} />
    <path d={`M${x} ${y} L${x + w} ${y}`} stroke="#c8905a" strokeWidth={0.4} opacity={0.7} />
    {[x + 3, x + w - 3].map((lx) => <path key={lx} d={`M${lx} ${y + 2.2} L${lx} ${y + 7}`} stroke="#4a3220" strokeWidth={1.2} />)}
  </g>
);

/** Carved runes on stone. */
const Runes = ({ x, y, n = 4, c = '#c8a060', s = 1 }: { x: number; y: number; n?: number; c?: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={0.4} fill="none" strokeLinecap="round">
    {Array.from({ length: n }, (_, i) => <path key={i} d={['M0 0 L0 -3 L1.4 -1.6', 'M0 -3 L1.4 0 L0 0', 'M0 0 L0 -3 M0 -1.6 L1.4 -3', 'M0 -3 L1.4 -1.5 L0 0'][i % 4]} transform={`translate(${i * 2.6} 0)`} />)}
  </g>
);

/** A dark mountain mass with snow on its shoulders. */
const Massif = ({ d, snow, c = '#4a4650' }: { d: string; snow: string; c?: string }) => (
  <g><path d={d} fill={c} {...edge} /><path d={snow} fill="#eef2f5" opacity={0.9} /></g>
);

/* ------------------------------------------------------------------------------------------ */
/* Locations                                                                                    */
/* ------------------------------------------------------------------------------------------ */

export const LANDMARKS: Record<string, Landmark> = {
  /* The Citadel: a fortress cut into the mountain, towers and a great gate. */
  citadel: { back: B.mountain, draw: () => (<>
    <Massif d="M-4 50 L-4 26 L14 14 L30 4 L46 12 L60 2 L80 12 L96 6 L118 24 L118 50 Z" snow="M30 4 L24 10 L30 9 L34 12 L38 8 Z M60 2 L54 9 L60 7 L64 10 L68 7 Z M96 6 L92 11 L97 10 L101 12 Z" />
    <path d="M60 2 L80 12 L96 6 L118 24 L118 50 L70 50 Z" fill="#000" opacity={0.2} />
    {[[18, 24, 10, 26], [92, 24, 10, 26], [40, 18, 30, 32]].map(([x, y, w, h], i) => (
      <g key={i}>
        <rect x={x} y={y} width={w} height={h} fill={i === 2 ? '#7a7078' : '#6a6068'} {...edge} />
        <rect x={x! + w! * 0.6} y={y} width={w! * 0.4} height={h} fill="#000" opacity={0.2} />
        {Array.from({ length: Math.floor(w! / 3) }, (_, j) => <rect key={j} x={x! + j * 3} y={y! - 2} width={1.8} height={2} fill="#6a6068" {...thin} />)}
        {i < 2 && <rect x={x! + w! / 2 - 1} y={y! + 6} width={2} height={4} fill="#ffcf6a" {...thin} />}
      </g>
    ))}
    <path d="M47 50 L47 36 Q55 26 63 36 L63 50 Z" fill="#2a1a12" {...edge} />
    <path d="M47 36 Q55 26 63 36" stroke="#c8a060" strokeWidth={0.6} fill="none" />
    {[49, 52, 55, 58, 61].map((x) => <path key={x} d={`M${x} 34 L${x} 48`} stroke="#5a5058" strokeWidth={0.5} />)}
    <Runes x={44} y={24} n={8} s={0.9} />
    {[[23, 34], [97, 34], [51, 24], [59, 24]].map(([x, y], i) => <g key={i}><rect x={x! - 1} y={y} width={2} height={3} fill="#ffcf6a" {...thin} /><Glow x={x!} y={y! + 1.4} r={3.4} /></g>)}
    <path d="M38 50 L72 50 L76 58 L34 58 Z" fill="#5a5458" {...thin} />
    {[52, 54, 56].map((y) => <path key={y} d={`M${36 + (y - 50) * 0.2} ${y} L${74 - (y - 50) * 0.2} ${y}`} stroke="#2a2428" strokeWidth={0.3} />)}
    <path d="M60 2 L60 -6 L66 -4 L60 -2" fill="#a8332a" stroke="#2a1a12" strokeWidth={0.3} />
    <Birds list={[[100, 4], [106, 8, 0.7]]} />
  </>) },
  /* The tunnels: a mine gallery lit by lamps, timber props, a cart track. */
  tunnels: { back: B.cave, wide: true, draw: () => (<>
    <path d="M-4 -4 L164 -4 L164 64 L140 64 Q138 30 120 20 Q100 12 80 12 Q60 12 40 20 Q22 30 20 64 L-4 64 Z" fill="#241e22" />
    <path d="M40 20 Q60 12 80 12 Q100 12 120 20 Q100 24 80 24 Q60 24 40 20 Z" fill="#000" opacity={0.35} />
    {[[30, 28], [130, 28]].map(([x]) => <g key={x}><path d={`M${x! - 1} 64 L${x! - 1} 24 M${x! + 1} 64 L${x! + 1} 24`} stroke="#5a3a22" strokeWidth={1.6} /></g>)}
    <path d="M26 24 Q80 10 134 24" stroke="#5a3a22" strokeWidth={2} fill="none" />
    <path d="M56 52 L56 34 Q80 14 104 34 L104 52 Z" fill="#0c0a0c" />
    <path d="M64 50 L64 36 Q80 22 96 36 L96 50 Z" fill="#050405" />
    <path d="M56 34 Q80 14 104 34" stroke="#5a3a22" strokeWidth={1.6} fill="none" />
    <path d="M56 52 L56 34 M104 52 L104 34" stroke="#5a3a22" strokeWidth={1.6} />
    <path d="M60 64 L76 30 M100 64 L84 30" stroke="#6a6a72" strokeWidth={0.8} />
    {[34, 40, 46, 52, 58].map((y, i) => <path key={y} d={`M${76 - (y - 30) * 0.47 - 1} ${y} L${84 + (y - 30) * 0.47 + 1} ${y}`} stroke="#4a3226" strokeWidth={0.4 + i * 0.15} />)}
    <g transform="translate(80 32)"><circle r={6} fill="#ffcf6a" opacity={0.18} /><circle r={2.2} fill="#ffe0a0" opacity={0.7} /></g>
    {[[30, 30], [130, 30], [56, 22], [104, 22]].map(([x, y]) => <Lantern key={x} x={x!} y={y!} s={0.7} r={9} />)}
    <g transform="translate(104 58)"><path d="M-6 -6 L6 -6 L5 0 L-5 0 Z" fill="#5a4a3a" {...edge} /><circle cx={-3} cy={0.6} r={1.2} fill="#2a2428" /><circle cx={3} cy={0.6} r={1.2} fill="#2a2428" /><path d="M-5 -6 Q-2 -9 1 -7 Q3 -9 5 -6" fill="#6a6a72" {...thin} /></g>
    {[[8, 40], [152, 46], [16, 56]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={2.4} fill="#7ac0e8" opacity={0.15} /><path d={`M${x! - 1} ${y} L${x} ${y! - 2.4} L${x! + 1} ${y} Z`} fill="#9ad8ff" opacity={0.8} /></g>)}
    <Dust seed={53} n={8} box={[40, 20, 80, 30]} o={0.4} c="#d8c8b0" />
  </>) },
  /* The forge: a stone hearth with a glowing mouth, an anvil, hanging tools. */
  forge: { back: B.cave, draw: () => (<>
    <path d="M24 50 L24 22 L60 22 L60 50 Z" fill="#5a5056" {...edge} />
    <path d="M48 22 L60 22 L60 50 L48 50 Z" fill="#000" opacity={0.22} />
    {[28, 34, 40].map((y) => <path key={y} d={`M24 ${y} L60 ${y}`} stroke="#2a2428" strokeWidth={0.4} />)}
    <path d="M30 22 L34 0 L50 0 L54 22 Z" fill="#4a4248" {...edge} />
    <path d="M32 50 L32 38 Q42 30 52 38 L52 50 Z" fill="#2a1408" {...edge} />
    <Glow x={42} y={44} r={24} c="#ff8a3a" />
    <path d="M34 50 Q36 42 42 40 Q48 42 50 50 Z" fill="#ff8a3a" /><path d="M37 50 Q39 45 42 44 Q45 45 47 50 Z" fill="#ffd36a" />
    <Smoke x={42} y={0} h={10} o={0.3} />
    <g transform="translate(84 52)">
      <path d="M-8 -8 L10 -8 L12 -10 L-4 -10 Q-10 -10 -12 -8.4 Z" fill="#3a3a42" {...edge} />
      <path d="M-4 -8 L6 -8 L5 -4 L8 0 L-6 0 L-3 -4 Z" fill="#2e2e36" {...edge} />
      <path d="M-4 -10 L12 -10" stroke="#8a8a9a" strokeWidth={0.4} />
      <g transform="translate(4 -10)"><rect x={-1.4} y={-1.2} width={8} height={1.4} fill="#ff9a3a" /><Glow x={2} y={-0.6} r={5} c="#ff9a3a" o={0.8} /></g>
    </g>
    <path d="M66 18 L112 18" stroke="#3a2618" strokeWidth={0.8} />
    {[70, 78, 86, 94, 102].map((x, i) => <g key={x}><path d={`M${x} 18 L${x} 22`} stroke="#3a2618" strokeWidth={0.4} /><path d={['M-1 0 L1 0 L1 8 L-1 8 Z', 'M0 0 L0 9 M-2 9 L2 9', 'M-1 0 L1 0 L0.6 10 L-0.6 10 Z', 'M0 0 L0 8 M-2 8 L2 8 L2 10 L-2 10 Z', 'M-1.6 0 L1.6 0 L0 9 Z'][i]} transform={`translate(${x} 22)`} fill="#6a6a72" stroke="#2a2428" strokeWidth={0.4} /></g>)}
    <Flint x={70} y={52} s={0.9} pose="arms" accent="#c8683a" />
    <path d="M-4 52 L164 52" stroke="#000" strokeOpacity={0.15} />
    {[[50, 30], [56, 24], [60, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.4} fill="#ffb04a" />)}
  </>) },
  /* The feast hall: long tables, a roaring hearth, banners and shields. */
  feast: { back: B.hall, wide: true, draw: () => (<>
    {[[40, '#8a2a24'], [120, '#2a4a6a']].map(([x, c]) => <g key={x as number}><path d={`M${(x as number) - 5} 4 L${(x as number) + 5} 4 L${(x as number) + 5} 22 L${x} 18 L${(x as number) - 5} 22 Z`} fill={c as string} {...edge} /><Runes x={(x as number) - 3} y={12} n={3} s={0.8} c="#e8c870" /></g>)}
    {[60, 80, 100].map((x, i) => <g key={x}><circle cx={x} cy={14} r={4} fill={['#8a5a2a', '#6a6a72', '#8a5a2a'][i]} {...edge} /><circle cx={x} cy={14} r={1.2} fill="#c8a060" {...thin} /></g>)}
    <path d="M70 46 L70 32 Q80 24 90 32 L90 46 Z" fill="#2a1408" {...edge} />
    <Fire x={80} y={46} s={1.2} />
    <Pillar x={8} top={4} w={7} c="#6a5848" /><Pillar x={152} top={4} w={7} c="#6a5848" />
    <Table x={14} y={50} w={46} /><Table x={100} y={50} w={46} />
    {[20, 28, 36, 44, 52].map((x, i) => <Tankard key={x} x={x} y={50} s={0.8} foam={i % 2 === 0} />)}
    {[106, 114, 122, 130, 138].map((x, i) => <Tankard key={x} x={x} y={50} s={0.8} foam={i % 2 === 1} />)}
    <Flint x={24} y={60} s={0.8} pose="arms" /><Flint x={48} y={60} s={0.8} flip /><Flint x={112} y={60} s={0.8} accent="#2a4a6a" /><Flint x={136} y={60} s={0.8} flip pose="arms" accent="#2a4a6a" />
    <path d="M60 52 Q80 50 100 52 L104 64 L56 64 Z" fill="#000" opacity={0.15} />
  </>) },
  /* The peak: a lone summit above a sea of clouds, a cairn and a banner. */
  peak: { back: B.snow, wide: true, draw: () => (<>
    <path d="M-4 44 Q20 40 40 44 Q60 38 80 43 Q104 38 124 44 Q144 40 164 44 L164 52 L-4 52 Z" fill="#f4f6f8" opacity={0.9} />
    <path d="M-4 44 Q20 40 40 44 Q60 38 80 43 Q104 38 124 44 Q144 40 164 44" stroke="#c8d0dc" strokeWidth={0.5} fill="none" />
    <path d="M30 64 L62 14 L72 8 L82 16 L116 64 Z" fill="#5a5664" {...edge} />
    <path d="M72 8 L82 16 L116 64 L82 64 L76 30 Z" fill="#000" opacity={0.25} />
    <path d="M62 14 L72 8 L82 16 L78 20 L74 16 L70 20 L66 17 L58 22 Z" fill="#f4f6f8" {...thin} />
    <path d="M50 34 L56 30 L52 38 Z M90 38 L96 44 L88 42 Z" fill="#eef2f5" opacity={0.8} />
    <g transform="translate(72 8)">
      {[[0, 0, 5], [-1, -2.6, 4], [0.6, -4.8, 3], [0, -6.6, 2]].map(([x, y, w], i) => <ellipse key={i} cx={x} cy={y} rx={w! / 2} ry={1.3} fill={mix('#7a7680', '#a8a4ae', i / 3)} {...thin} />)}
      <path d="M2.6 0 L2.6 -12" stroke="#3a2618" strokeWidth={0.5} /><path d="M2.6 -12 L8 -10.6 L2.6 -9.2" fill="#a8332a" {...thin} />
    </g>
    <rect x={-4} y={50} width={168} height={14} fill="#f4f6f8" opacity={0.5} />
    <path d="M-4 56 Q30 52 60 56 T164 55 L164 64 L-4 64 Z" fill="#f4f6f8" opacity={0.8} />
    <Birds list={[[120, 20], [128, 24, 0.7], [40, 22, 0.6]]} c="#3a3648" />
  </>) },
  /* The hall of grudges: pillars, a lectern with the great book, carved names on the walls. */
  grudges: { back: B.hall, draw: () => (<>
    <rect x={30} y={4} width={50} height={36} fill="#4a3a30" {...edge} />
    {Array.from({ length: 10 }, (_, i) => <Runes key={i} x={34 + (i % 2) * 22} y={10 + Math.floor(i / 2) * 6.6} n={7} s={0.7} c="#a8804a" />)}
    <Pillar x={18} top={4} w={8} c="#5e5048" /><Pillar x={92} top={4} w={8} c="#5e5048" />
    <g transform="translate(55 54)">
      <path d="M-4 0 L-2 -12 L2 -12 L4 0 Z" fill="#4a3220" {...edge} />
      <path d="M-10 -12 L10 -12 L8 -16 L-8 -16 Z" fill="#5a3a22" {...edge} />
      <path d="M-9 -16 Q-4.5 -18 0 -16 Q4.5 -18 9 -16 L8 -14.4 Q4 -16 0 -14.6 Q-4 -16 -8 -14.4 Z" fill="#f0e4c4" {...thin} />
      {[-6, -4.4, -2.8, 2.8, 4.4, 6].map((x) => <path key={x} d={`M${x - 1} -15.6 l2 -0.3`} stroke="#3a2618" strokeWidth={0.25} />)}
      <path d="M-9 -16 L-9 -14.6 M9 -16 L9 -14.6" stroke="#8a2a24" strokeWidth={0.6} />
    </g>
    <Lantern x={44} y={34} s={0.7} r={12} /><Lantern x={66} y={34} s={0.7} r={12} />
    <Flint x={70} y={60} s={0.85} pose="staff" accent="#6a2a24" beard="#d8d0c8" />
  </>) },
};

/* ------------------------------------------------------------------------------------------ */
/* Scenes                                                                                       */
/* ------------------------------------------------------------------------------------------ */

export const MOTIFS: Record<string, Motif> = {
  /* Guards at the gate writing down the hour and the colour of your eyes. */
  gate: () => (<>
    <path d="M136 64 L136 30 Q148 18 160 30 L160 64 Z" fill="#2a1a12" {...edge} />
    {[140, 144, 148, 152, 156].map((x) => <path key={x} d={`M${x} 28 L${x} 64`} stroke="#5a5058" strokeWidth={0.6} />)}
    <Flint x={128} y={62} s={0.95} pose="staff" accent="#a8332a" />
    <g transform="translate(140 50)"><rect x={-3.6} y={-1} width={7.2} height={4.4} fill="#e8dcc0" {...thin} /><path d="M-2.6 0.4 l5 0 M-2.6 1.6 l4 0 M-2.6 2.8 l4.6 0" stroke="#3a2618" strokeWidth={0.25} /></g>
    <Hero x={112} y={62} />
  </>),
  /* Arm wrestling a guard with a grey patch on his forearm. */
  armwrestle: () => (<>
    <Table x={116} y={52} w={34} />
    <Flint x={146} y={58} s={1} pose="reach" flip accent="#a8332a" />
    <Hero x={120} y={58} pose="reach" />
    <g transform="translate(133 48)"><circle r={2.4} fill="#4a4248" {...thin} /><path d="M1 -1 q1.4 0.4 2.4 0" stroke="#9a96a0" strokeWidth={0.8} /></g>
    <Lantern x={133} y={30} s={0.7} r={12} />
    <Tankard x={146} y={52} s={0.8} />
  </>),
  /* From the walls, the horizon ends in grey where mountains should be. */
  walls: () => (<>
    <rect x={100} y={52} width={64} height={12} fill="#6a6068" {...edge} />
    {[104, 112, 120, 128, 136, 144, 152, 160].map((x) => <rect key={x} x={x - 2.4} y={48} width={4.8} height={4} fill="#6a6068" {...thin} />)}
    <path d="M136 46 L164 46 L164 20 Q150 26 136 46 Z" fill="#c8c8cc" opacity={0.7} />
    <Dust seed={47} n={10} box={[136, 22, 26, 22]} o={0.7} />
    <Hero x={122} y={52} pose="point" />
  </>),
  /* Three passages, the third grown smooth from within. */
  fork: () => (<>
    {[[114, 10], [134, 12], [154, 9]].map(([x, w], i) => (
      <g key={x}><path d={`M${x! - w! / 2} 54 L${x! - w! / 2} 34 Q${x} 26 ${x! + w! / 2} 34 L${x! + w! / 2} 54 Z`} fill="#0a080a" {...edge} />{i === 2 ? <path d={`M${x! - w! / 2} 34 Q${x} 26 ${x! + w! / 2} 34`} stroke="#c9b8ff" strokeWidth={0.5} fill="none" opacity={0.7} /> : <Runes x={x! - 3} y={30} n={2} s={0.8} />}</g>
    ))}
    <Hero x={130} y={62} />
  </>),
  /* A huge mole sleeping across the tunnel, a lamp beside it. */
  mole: () => (<>
    <g transform="translate(140 60)">
      <ellipse cx={0} cy={-6} rx={16} ry={7} fill="#3a3438" {...edge} />
      <path d="M-14 -8 Q-6 -14 6 -12" stroke="#6a646a" strokeWidth={0.5} fill="none" opacity={0.7} />
      <path d="M14 -6 Q20 -5 20 -3 Q18 -2 14 -2 Z" fill="#d8a0a0" {...thin} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${10 + i * 2} 0 l0.4 -2.4`} stroke="#e8e0d0" strokeWidth={0.5} />)}
      <path d="M17 -8 q2 -1 3 0" stroke="#e8e0d0" strokeWidth={0.4} fill="none" opacity={0.7} />
    </g>
    <path d="M164 46 q-2 -2 0 -4" stroke="#e8e0d0" strokeWidth={0.4} fill="none" opacity={0.6} />
    <Hero x={112} y={62} pose="kneel" />
  </>),
  /* The torch out, and hammering from beyond the rock. */
  dark: () => (<>
    <path d="M152 64 L152 10 L164 8 L164 64 Z" fill="#1a161a" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${150 - i * 3} ${30 - i * 4} q-2 4 0 8`} stroke="#d8c8b0" strokeWidth={0.5} fill="none" opacity={0.6 - i * 0.15} />)}
    <g transform="translate(124 62)"><Figure x={0} y={0} c="#141018" accent="#5a1a16" rim="#3a3440" /></g>
    <path d="M130 50 L132 44" stroke="#3a2618" strokeWidth={0.6} /><Smoke x={132} y={44} h={8} o={0.35} />
  </>),
  /* Keeping the forge fire alive at midnight; the flame leans toward the door. */
  bellows: () => (<>
    <path d="M140 64 L140 44 Q150 36 160 44 L160 64 Z" fill="#2a1408" {...edge} />
    <g transform="translate(150 62) skewX(-18)"><path d="M-6 0 Q-3 -10 0 -12 Q1 -6 4 -8 Q6 -3 5 0 Z" fill="#f07a2a" /><path d="M-3 0 Q-2 -6 0 -7 Q2 -3 2 0 Z" fill="#ffd36a" /></g>
    <Glow x={150} y={54} r={18} c="#ff8a3a" />
    <g transform="translate(128 56)"><path d="M-6 -3 L4 -5 L8 0 L4 5 L-6 3 Z" fill="#6a4a2e" {...edge} /><path d="M8 0 L14 0" stroke="#4a4a52" strokeWidth={1} /><path d="M-6 -3 L-10 -6 M-6 3 L-10 6" stroke="#4a3220" strokeWidth={0.8} /></g>
    <Hero x={116} y={62} pose="reach" />
  </>),
  /* A master's mark that grew in the steel like rings in wood. */
  mark: () => (<>
    <g transform="translate(134 46) rotate(-12)">
      <path d="M-22 -1.6 L18 -1.6 L24 0 L18 1.6 L-22 1.6 Z" fill="#b8bcc8" {...edge} />
      <path d="M-22 0 L22 0" stroke="#fff" strokeWidth={0.3} opacity={0.6} />
      <rect x={-28} y={-2.2} width={6} height={4.4} fill="#4a3220" {...thin} />
      <g transform="translate(2 0)"><circle r={1.2} fill="none" stroke="#c8a060" strokeWidth={0.3} /><circle r={0.5} fill="none" stroke="#c8a060" strokeWidth={0.25} /></g>
    </g>
    <g transform="translate(140 30)"><circle r={5} fill="#d8e8f0" opacity={0.25} stroke="#6a5a3a" strokeWidth={0.6} /><path d="M3.6 3.6 L7 7" stroke="#6a5a3a" strokeWidth={1} /></g>
    <Flint x={156} y={62} s={0.85} flip accent="#c8683a" />
    <Hero x={114} y={62} />
  </>),
  /* A drinking duel with a stranger whose tankard never empties. */
  duel: () => (<>
    <Table x={108} y={52} w={52} />
    <Tankard x={118} y={52} /><Tankard x={128} y={52} foam={false} /><Tankard x={152} y={52} />
    <g transform="translate(152 46)"><Glow x={0} y={0} r={5} c="#c9b8ff" o={0.4} /></g>
    <Figure x={154} y={60} s={0.9} flip c="#3a3640" rim="#c9b8ff" accent="#6a6a72" />
    <Hero x={112} y={60} pose="arms" />
    <Dust seed={41} n={5} box={[146, 40, 14, 18]} o={0.6} />
  </>),
  /* The hall sings; one name fewer each verse. */
  song: () => (<>
    <Fire x={134} y={58} s={0.9} />
    <Flint x={116} y={62} s={0.85} pose="arms" /><Flint x={152} y={62} s={0.85} pose="arms" flip accent="#2a4a6a" />
    <Hero x={134} y={64} s={0.8} pose="sit" />
    {[[120, 40], [128, 34], [144, 36], [150, 42]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l0 -3 l1.6 0.6`} stroke="#f4e0b0" strokeWidth={0.5} fill="none" opacity={0.7} />)}
  </>),
  /* The last ascent; the wind blows up from a black crack in the slope. */
  ascent: () => (<>
    <path d="M108 64 L140 14 L164 28 L164 64 Z" fill="#5a5664" {...edge} />
    <path d="M140 14 L164 28 L164 64 L150 64 Z" fill="#000" opacity={0.2} />
    <path d="M140 14 L134 22 L140 20 L146 22 Z" fill="#eef2f5" />
    <path d="M150 56 L156 44 L154 40" stroke="#0a080a" strokeWidth={1.6} fill="none" />
    <Crack d="M150 56 L156 44 L154 40" c="#c9b8ff" w={0.3} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${150 - i * 4} ${48 - i * 6} q-6 -2 -12 0`} stroke="#f4f6f8" strokeWidth={0.5} fill="none" opacity={0.7} />)}
    <Hero x={132} y={34} pose="arms" />
  </>),
  /* Above a sea of clouds turning slowly like a millwheel. */
  clouds: () => (<>
    <path d="M100 50 Q120 44 140 48 Q156 44 164 48 L164 64 L100 64 Z" fill="#f4f6f8" />
    {[4, 8, 12].map((r, i) => <ellipse key={r} cx={140} cy={54} rx={r * 1.8} ry={r * 0.4} fill="none" stroke="#a8b0c0" strokeWidth={0.5} opacity={0.8 - i * 0.2} />)}
    <path d="M104 50 L116 44 L126 48 L126 50 Z" fill="#5a5664" {...thin} />
    <Hero x={116} y={46} pose="sit" />
  </>),
  /* A cairn of carved names; the top stone still blank. */
  cairn: () => (<>
    <g transform="translate(140 62)">
      {[[0, 0, 16], [-1, -4, 13], [1, -7.6, 10], [0, -10.6, 7], [0.4, -13, 4.4]].map(([x, y, w], i) => (
        <g key={i}><ellipse cx={x} cy={y} rx={w! / 2} ry={2} fill={i === 4 ? '#c8c4cc' : mix('#6a6670', '#8a8690', i / 4)} {...thin} />{i < 4 && <Runes x={x! - w! / 4} y={y! + 0.6} n={2} s={0.5} c="#d8c8a0" />}</g>
      ))}
    </g>
    <Hero x={118} y={62} pose="kneel" />
    <Birds list={[[150, 20], [156, 24, 0.7]]} c="#3a3648" />
  </>),
  /* Two clan heads at one table, the same door drawn twice. */
  clans: () => (<>
    <Table x={116} y={52} w={34} />
    <g transform="translate(133 51)">{[-5, 5].map((dx) => <g key={dx} transform={`translate(${dx} 0)`}><rect x={-3} y={-3} width={6} height={3} fill="#e8dcc0" {...thin} /><path d="M-1 0 L-1 -2.2 Q0 -3 1 -2.2 L1 0" stroke="#3a2618" strokeWidth={0.3} fill="none" /></g>)}</g>
    <Flint x={112} y={60} s={0.95} accent="#8a2a24" /><Flint x={154} y={60} s={0.95} flip accent="#2a4a6a" />
    <Hero x={133} y={44} s={0.7} />
  </>),
  /* The book of grudges, its last pages in a hand no one knows. */
  book: () => (<>
    <g transform="translate(136 50)">
      <path d="M-14 0 L14 0 L12 -4 L-12 -4 Z" fill="#5a3a22" {...edge} />
      <path d="M-13 -4 Q-6.5 -7 0 -4 Q6.5 -7 13 -4 L12 -2 Q6 -5 0 -2.4 Q-6 -5 -12 -2 Z" fill="#f0e4c4" {...thin} />
      {[-10, -8, -6, -4].map((x) => <path key={x} d={`M${x} -4.4 l2.6 -0.4`} stroke="#3a2618" strokeWidth={0.25} />)}
      {[3, 5, 7, 9].map((x) => <path key={x} d={`M${x} -4.6 q0.6 -0.8 1.2 0 t1.2 0`} stroke="#6a3ac0" strokeWidth={0.25} fill="none" />)}
      <Glow x={6} y={-5} r={6} c="#c9b8ff" o={0.5} />
    </g>
    <Lantern x={118} y={36} s={0.7} r={12} />
    <Hero x={152} y={62} flip />
  </>),
  /* The oath stone, warm and trembling under your hand. */
  oath: () => (<>
    <g transform="translate(142 62)">
      <path d="M-8 0 L-7 -16 Q0 -20 7 -16 L8 0 Z" fill="#6a6470" {...edge} />
      <path d="M2 -18.6 Q5 -18 7 -16 L8 0 L3 0 Z" fill="#000" opacity={0.2} />
      <Runes x={-4.4} y={-10} n={4} s={0.8} c="#ffcf6a" />
      <Glow x={0} y={-10} r={8} c="#ffcf6a" o={0.5} />
      {[0, 1].map((i) => <path key={i} d={`M${-10 - i * 2} ${-8 - i} q-1 1 0 2 M${10 + i * 2} ${-8 - i} q1 1 0 2`} stroke="#f4e0b0" strokeWidth={0.4} fill="none" opacity={0.6} />)}
    </g>
    <Hero x={126} y={62} pose="reach" />
    <Flint x={160} y={62} s={0.8} flip pose="staff" beard="#e8e0d8" />
  </>),
  /* The smith's table of things that came to be mended on their own. */
  smith: () => (<>
    <Table x={112} y={52} w={46} />
    {[[118, 'M-2 0 L2 0 L1.6 -3 L-1.6 -3 Z'], [128, 'M-3 0 Q0 -4 3 0 Z'], [148, 'M-2 0 L-2 -2 L2 -2 L2 0 Z']].map(([x, d]) => <path key={x as number} d={d as string} transform={`translate(${x} 52)`} fill="#8a7a6a" {...thin} />)}
    <path d="M132 51 Q140 42 146 51" stroke="#8a5a2a" strokeWidth={0.8} fill="none" /><path d="M132 51 L146 51" stroke="#e8e0d0" strokeWidth={0.25} />
    <Flint x={156} y={62} s={0.9} flip accent="#c8683a" beard="#a89890" />
    <Hero x={110} y={62} pose="reach" />
  </>),
  /* The host at an empty table watching foam settle in a plain cup. */
  host: () => (<>
    <Table x={112} y={52} w={44} />
    <g transform="translate(128 52)"><path d="M-1.4 0 L-1.2 -3 L1.2 -3 L1.4 0 Z" fill="#a8a4ac" {...thin} /><path d="M-1.2 -3 Q0 -3.8 1.2 -3" fill="#f4ecd8" /></g>
    <path d="M140 52 l0 -0.1" stroke="#000" />
    <ellipse cx={142} cy={51.6} rx={2.2} ry={0.5} fill="#000" opacity={0.3} />
    <Flint x={134} y={60} s={1.05} pose="sit" accent="#8a2a24" />
    <Lantern x={134} y={34} s={0.7} r={12} />
    <Hero x={158} y={62} flip />
  </>),
};

export { Rock, edge };
