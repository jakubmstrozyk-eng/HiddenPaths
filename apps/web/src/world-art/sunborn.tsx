import { B, type Landmark, type Motif } from './backdrop';
import { Birds, Crack, Dust, Figure, Fire, Glow, Hero, INK, Lantern, Rock, Star, edge, mix, thin, type Pose } from './kit';

/* ------------------------------------------------------------------------------------------ */
/* Parts of the sun lands                                                                       */
/* ------------------------------------------------------------------------------------------ */

/** A Sunborn: a lizardfolk figure with a snout and a tail. */
const Lizard = (p: { x: number; y: number; s?: number; flip?: boolean; accent?: string; pose?: Pose; c?: string }) => {
  const s = p.s ?? 1;
  const c = p.c ?? '#2e3226';
  const low = p.pose === 'kneel' || p.pose === 'sit';
  return (
    <g>
      <g transform={`translate(${p.x} ${p.y}) scale(${p.flip ? -s : s} ${s})`}>
        <path d="M-3.6 -1 Q-9 -0.4 -11 1.4" stroke={c} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        <path d={`M1.6 ${low ? -10.2 : -13.6} L4.6 ${low ? -9.6 : -13} L1.8 ${low ? -8.4 : -11.8} Z`} fill={c} />
      </g>
      <Figure {...p} c={c} hood={false} rim="#ffd8a0" />
    </g>
  );
};

/** A jackal warrior: a figure with two tall ears and a spear. */
const Jackal = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => (
  <g>
    <Figure x={x} y={y} s={s} c="#2a2420" flip={flip} hood={false} rim="#e8d8a0" />
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-2 -15.4 L-1.6 -19.4 L-0.4 -15.8 M0.8 -15.8 L1.8 -19.6 L2.4 -15.2" fill="#2a2420" stroke="#2a2420" strokeWidth={0.6} strokeLinejoin="round" />
      <path d="M1.4 -13.6 L4.4 -12.6 L1.6 -12 Z" fill="#2a2420" />
      <path d="M4 0 L5.6 -22" stroke="#4a3626" strokeWidth={0.6} /><path d="M5.6 -22 L5 -24.6 L6.4 -22.4 Z" fill="#c8c4cc" />
    </g>
  </g>
);

/** A palm tree. */
function Palm({ x, y, s = 1, lean = 6 }: { x: number; y: number; s?: number; lean?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M0 0 Q${lean * 0.3} -8 ${lean} -16`} stroke="#6a4a2e" strokeWidth={1.4} fill="none" />
      {[-150, -110, -60, -20, 20].map((a, i) => (
        <path key={a} d={`M${lean} -16 q${6 * Math.cos((a * Math.PI) / 180)} ${6 * Math.sin((a * Math.PI) / 180) - 2} ${9 * Math.cos((a * Math.PI) / 180)} ${9 * Math.sin((a * Math.PI) / 180) + 3}`} stroke={i % 2 ? '#2f5a2a' : '#3f7a32'} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
}

/** A crocodile lying flat. */
const Croc = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10 0 Q-6 -2 0 -2 L8 -1.4 L11 -0.6 L8 0 Q0 0.8 -10 0 Z" fill="#4a5a3a" {...thin} />
    {[-6, -3, 0, 3].map((dx) => <path key={dx} d={`M${dx} -2 l0.8 -0.8 l0.8 0.8`} fill="#3a4a2e" stroke="none" />)}
    <path d="M-10 0 L-14 0.6" stroke="#4a5a3a" strokeWidth={0.8} strokeLinecap="round" />
    <circle cx={6} cy={-1.8} r={0.4} fill="#e8d870" />
  </g>
);

/** A drum. */
const Drum = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-3 0 L-3.6 -7 L3.6 -7 L3 0 Z" fill="#8a5a2e" {...thin} />
    <ellipse cx={0} cy={-7} rx={3.6} ry={1} fill="#d8c8a0" {...thin} />
    <path d="M-3.4 -5 L3.4 -2 M3.4 -5 L-3.4 -2" stroke="#3a2618" strokeWidth={0.3} />
  </g>
);

/* ------------------------------------------------------------------------------------------ */
/* Locations                                                                                    */
/* ------------------------------------------------------------------------------------------ */

export const LANDMARKS: Record<string, Landmark> = {
  sun: { back: B.desert, draw: () => (<>
    <Palm x={6} y={48} s={1.2} lean={4} /><Palm x={104} y={48} s={1} lean={-5} />
    {[[14, 48, 84], [20, 42, 72], [26, 36, 60], [32, 30, 48]].map(([x, y, w], i) => (
      <g key={i}><rect x={x} y={y} width={w} height={6} fill={mix('#d8b070', '#e8c890', i / 4)} {...edge} /><rect x={x! + w! * 0.62} y={y} width={w! * 0.38} height={6} fill="#000" opacity={0.18} /><path d={`M${x} ${y} L${x! + w!} ${y}`} stroke="#fff4d8" strokeWidth={0.4} opacity={0.6} /></g>
    ))}
    {[40, 47, 54, 61, 68, 75].map((x) => <rect key={x} x={x - 1} y={18} width={2} height={12} fill="#e8cc98" {...thin} />)}
    <path d="M36 18 L84 18 L82 15 L38 15 Z" fill="#d8b070" {...edge} />
    <path d="M48 48 L72 48 L64 30 L56 30 Z" fill="#c8a060" {...thin} />
    {[33, 36, 39, 42, 45].map((y) => <path key={y} d={`M${52 + (y - 30) * 0.2} ${y} L${68 - (y - 30) * 0.2} ${y}`} stroke="#000" strokeOpacity={0.15} strokeWidth={0.4} />)}
    <Glow x={60} y={8} r={14} c="#fff0a0" />
    <circle cx={60} cy={9} r={5} fill="#f4c040" {...edge} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -6.4 L0 -8.4" stroke="#f4c040" strokeWidth={0.8} transform={`translate(60 9) rotate(${i * 30})`} />)}
    {[[8, 48], [112, 48]].map(([x, y]) => <g key={x}><path d={`M${x! - 2} ${y} L${x! - 1} ${y! - 18} L${x} ${y! - 20} L${x! + 1} ${y! - 18} L${x! + 2} ${y} Z`} fill="#c8a060" {...thin} /><path d={`M${x} ${y! - 20} L${x! + 1} ${y! - 18} L${x! + 2} ${y} L${x} ${y} Z`} fill="#000" opacity={0.2} /></g>)}
    <path d="M14 52 L-4 60 M106 52 L124 60" stroke="#000" strokeOpacity={0.12} strokeWidth={3} />
  </>) },
  dunes: { back: B.desert, wide: true, draw: () => (<>
    <path d="M-4 52 Q30 40 64 50 T130 48 T164 52 L164 64 L-4 64 Z" fill="#e0b870" {...thin} />
    <path d="M30 44 Q46 46 64 50 T96 51 L64 64 L20 64 Z" fill="#000" opacity={0.12} />
    <path d="M-4 52 Q30 40 64 50 T130 48 T164 52" stroke="#fff4d8" strokeWidth={0.6} fill="none" opacity={0.7} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${10 + i * 18} ${56 + (i % 3)} q4 -1 8 0`} stroke="#a87a3a" strokeWidth={0.4} fill="none" opacity={0.6} />)}
    <g transform="translate(70 48)">
      <path d="M-5 0 L-4 -10 L4 -10 L5 0 Z" fill="#c8a070" {...edge} />
      <path d="M-5 -10 L0 -16 L5 -10 Z" fill="#a87a4a" {...edge} />
      <rect x={-1.2} y={-8} width={2.4} height={3} fill="#ffcf6a" {...thin} />
      <Glow x={0} y={-6.6} r={5} />
    </g>
    <path d="M60 48 Q70 46 80 48" stroke="#e0b870" strokeWidth={2} fill="none" />
    <Dust seed={61} n={10} box={[20, 20, 120, 24]} o={0.5} c="#f4e0b0" />
  </>) },
  fords: { back: B.river, wide: true, draw: () => (<>
    <path d="M-4 50 Q40 46 80 49 T164 48 L164 60 Q120 58 80 60 T-4 61 Z" fill="#5a9ab0" />
    <path d="M-4 50 Q40 46 80 49 T164 48" stroke="#e8f8ff" strokeWidth={0.6} fill="none" opacity={0.8} />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${8 + i * 16} ${52 + (i % 3) * 2} q3 -1 6 0`} stroke="#e8f8ff" strokeWidth={0.4} fill="none" opacity={0.7} />)}
    {[30, 40, 50, 60, 70].map((x, i) => <ellipse key={x} cx={x} cy={54 + (i % 2)} rx={2.6} ry={1} fill="#8a8070" {...thin} />)}
    <path d="M-4 47 L60 47 M60 47 L60 40" stroke="#3a2618" strokeWidth={0.4} />
    <g transform="translate(100 51)"><path d="M-9 0 L9 0 L8 2 L-8 2 Z" fill="#7a5a3a" {...edge} /><path d="M-6 0 L-6 -14" stroke="#4a3626" strokeWidth={0.6} /><Figure x={-2} y={0} s={0.55} c="#2e3226" hood={false} /></g>
    <path d="M100 37 L164 34" stroke="#3a2618" strokeWidth={0.3} />
    <g transform="translate(18 47)"><path d="M0 0 L0 -12" stroke="#4a3626" strokeWidth={1.2} /><path d="M-10 -12 Q0 -18 10 -12 Q0 -14 -10 -12 Z" fill="#3a6a2e" {...thin} /><path d="M-6 -11.6 Q0 -16 6 -13" stroke="#6a9a4a" strokeWidth={0.5} fill="none" /></g>
    {[6, 80, 130].map((x) => <path key={x} d={`M${x} 61 l-1 -5 M${x + 1} 61 l0 -6 M${x + 2} 61 l1 -5`} stroke="#4a6a2e" strokeWidth={0.6} />)}
  </>) },
  canyons: { back: B.canyon, wide: true, draw: () => (<>
    <path d="M-4 64 L-4 4 L12 6 L20 18 L28 22 L34 40 L40 64 Z" fill="#a8583a" {...edge} />
    <path d="M20 18 L28 22 L34 40 L40 64 L26 64 Z" fill="#000" opacity={0.25} />
    {[12, 20, 28, 36, 44, 52].map((y) => <path key={y} d={`M-4 ${y} L${Math.min(34, 10 + y * 0.45)} ${y + 1}`} stroke="#6a2a18" strokeWidth={0.4} opacity={0.5} />)}
    <path d="M164 64 L164 8 L148 10 L140 24 L130 28 L124 46 L118 64 Z" fill="#b8643a" {...edge} />
    <path d="M148 10 L140 24 L130 28 L136 64 L164 64 L164 8 Z" fill="#fff" opacity={0.08} />
    {[16, 24, 32, 40, 48, 56].map((y) => <path key={y} d={`M164 ${y} L${Math.max(124, 150 - y * 0.45)} ${y + 1}`} stroke="#6a2a18" strokeWidth={0.4} opacity={0.5} />)}
    <path d="M56 34 Q80 14 104 34 L100 36 Q80 20 60 36 Z" fill="#9a4a2e" {...edge} />
    <path d="M40 64 Q80 56 118 64 Z" fill="#c8805a" opacity={0.6} />
    <Birds list={[[78, 10], [88, 14, 0.8], [70, 16, 0.7]]} />
  </>) },
  jungle: { back: B.jungle, wide: true, draw: () => (<>
    <path d="M-4 40 Q6 26 16 32 Q24 20 36 30 Q46 22 56 30 Q66 18 78 28 Q90 22 98 30 Q110 20 122 30 Q134 22 144 30 Q154 24 164 32 L164 48 L-4 48 Z" fill={mix('#2a5a3c', '#a8c8a0', 0.45)} />
    {[[10, 34], [40, 30], [72, 32], [104, 30], [136, 33], [158, 31]].map(([x, h], i) => (
      <g key={x}>
        <path d={`M${x! - 1.4} 64 Q${x! - 0.6} 50 ${x! - 0.4} ${64 - h!} L${x! + 0.6} ${64 - h!} Q${x! + 0.8} 50 ${x! + 1.6} 64 Z`} fill="#2a2018" />
        <path d={`M${x! - 4} 64 Q${x! - 1.6} 61 ${x! - 1.2} 58 M${x! + 4} 64 Q${x! + 1.6} 61 ${x! + 1.2} 58`} stroke="#2a2018" strokeWidth={1} fill="none" />
        {[[-6, 0, 7], [5, 1, 6.4], [-1, -4, 7.4], [-9, 4, 4.6], [9, 4, 4.4]].map(([dx, dy, r], j) => <circle key={j} cx={x! + dx!} cy={64 - h! + dy!} r={r} fill={['#1f4a2c', '#285a32', '#2f6a38'][(i + j) % 3]} />)}
        <circle cx={x! - 3} cy={64 - h! - 3} r={3.6} fill="#5a9a52" opacity={0.45} />
      </g>
    ))}
    {[[20, 4, 34], [56, 2, 30], [88, 6, 28], [120, 3, 36], [148, 5, 26]].map(([x, y, h]) => <path key={x} d={`M${x} ${y} q3 ${h! * 0.4} -1 ${h! * 0.7} t1 ${h! * 0.3}`} stroke="#1f3a22" strokeWidth={0.6} fill="none" />)}
    <g transform="translate(60 56)">
      <path d="M-5 0 L-4 -18 L4 -18 L5 0 Z" fill="#7a7a6a" {...edge} />
      <path d="M-4 -18 L-4 -24 L-2 -20 L2 -20 L4 -24 L4 -18 Z" fill="#7a7a6a" {...edge} />
      <path d="M-2 -15 L-1 -15 M1 -15 L2 -15" stroke="#3a3a2e" strokeWidth={0.5} /><path d="M-1 -12 L1 -12 L0 -10 Z" fill="#3a3a2e" />
      <path d="M1 -18 L4 -18 L5 0 L1 0 Z" fill="#000" opacity={0.2} />
      <path d="M-3 -6 q3 -2 6 0 M-4 -3 q2 2 4 0" stroke="#4a8a4a" strokeWidth={0.7} fill="none" />
    </g>
    <rect x={-4} y={50} width={168} height={14} fill="#c8e8c0" opacity={0.12} />
    {[[0, 66, 30], [14, 67, 12], [150, 66, -30], [162, 66, -12], [96, 67, 20]].map(([x, y, a], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d="M0 0 Q-6 -10 0 -20 Q6 -10 0 0 Z" fill="#12301a" />
        <path d="M0 0 L0 -19 M0 -6 L-3 -9 M0 -10 L3 -13 M0 -14 L-2.4 -16" stroke="#2a5a32" strokeWidth={0.4} />
      </g>
    ))}
  </>) },
  observatory: { back: B.night, draw: () => (<>
    <g transform="translate(116 14)">
      <circle r={12} fill="#050308" />
      <circle r={12} fill="none" stroke="#b080ff" strokeWidth={0.6} opacity={0.6} />
      <circle r={14} fill="none" stroke="#7a4ad0" strokeWidth={1.4} opacity={0.18} />
      <Crack d="M-12 4 L-18 7 L-22 6" c="#c9b8ff" w={0.4} />
    </g>
    <Star x={20} y={10} /><Star x={84} y={6} r={0.8} />
    <path d="M10 48 Q40 40 70 40 Q100 42 110 48 Z" fill="#3a3448" {...edge} />
    <rect x={32} y={30} width={36} height={12} fill="#c8b8a0" {...edge} />
    <rect x={54} y={30} width={14} height={12} fill="#000" opacity={0.2} />
    <path d="M30 30 Q50 12 70 30 Z" fill="#b8a890" {...edge} />
    <path d="M50 30 Q60 21 70 30 Z" fill="#000" opacity={0.2} />
    <path d="M47 16 L53 16 L53 30 L47 30 Z" fill="#1a1424" />
    <g transform="translate(50 22) rotate(-30)"><rect x={0} y={-2} width={22} height={4} rx={1} fill="#8a7a5a" {...edge} /><rect x={20} y={-2.6} width={3} height={5.2} fill="#6a5a3a" {...thin} /></g>
    {[38, 44, 58, 64].map((x) => <rect key={x} x={x} y={34} width={2.4} height={4} fill="#ffcf6a" {...thin} />)}
    <rect x={47} y={36} width={6} height={6} fill="#2a1a10" />
  </>) },
};

/* ------------------------------------------------------------------------------------------ */
/* Scenes                                                                                       */
/* ------------------------------------------------------------------------------------------ */

export const MOTIFS: Record<string, Motif> = {
  noon: () => (<>
    <Glow x={134} y={12} r={18} c="#fff8c0" />
    <circle cx={134} cy={12} r={4} fill="#fff4c0" />
    {[[110, 58], [120, 58], [148, 58], [158, 58]].map(([x, y], i) => <Lizard key={i} x={x!} y={y!} s={0.75} pose="arms" accent="#e8c040" flip={i > 1} />)}
    <Hero x={134} y={60} />
    <path d="M134 60 L120 62 L122 63 Z" fill="#000" opacity={0.35} />
  </>),
  scrolls: () => (<>
    <rect x={100} y={0} width={64} height={64} fill="#5a4230" />
    <rect x={100} y={50} width={64} height={14} fill="#6a5038" />
    {[14, 28, 42].map((y) => <g key={y}><path d={`M104 ${y} L164 ${y}`} stroke="#3a2618" strokeWidth={1.2} />{[108, 114, 120, 126, 132, 140, 146, 152, 158].map((x, i) => <g key={x}><circle cx={x} cy={y - 2.6} r={2.4} fill={i % 3 ? '#e8d8a0' : '#d8b860'} {...thin} /><circle cx={x} cy={y - 2.6} r={0.6} fill="#8a6a3a" /></g>)}</g>)}
    <g transform="translate(140 50)"><Glow x={0} y={-2} r={8} /><rect x={-7} y={-4} width={14} height={4} fill="#f4ecd0" {...thin} /><path d="M-5 -2 l2 0" stroke="#8a6a3a" strokeWidth={0.4} /></g>
    <Lizard x={158} y={62} s={0.9} accent="#d8a43a" flip />
    <Hero x={118} y={62} />
  </>),
  priestess: () => (<>
    <path d="M128 62 L152 62 L150 52 L130 52 Z" fill="#d8b070" {...edge} />
    <path d="M132 52 L148 52 L148 50 L132 50 Z" fill="#e8c890" {...edge} />
    <Glow x={140} y={46} r={6} c="#f4c040" o={0.5} />
    <ellipse cx={140} cy={49.4} rx={2.4} ry={0.6} fill="#3a2a1e" opacity={0.5} />
    <Lizard x={156} y={62} s={1.05} pose="staff" accent="#f4c040" flip />
    <Hero x={116} y={62} />
  </>),
  heat: () => (<>
    {[[118, 30], [132, 26], [146, 30]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q2 -2 0 -4 t0 -4`} stroke="#fff4d8" strokeWidth={0.5} fill="none" opacity={0.6} />)}
    <g transform="translate(152 50)"><ellipse cx={0} cy={0} rx={4} ry={1.4} fill="#8a7a5a" {...thin} /><path d="M-3 0 L-3 -6 M3 0 L3 -6 M-4 -6 L4 -6" stroke="#5a3a22" strokeWidth={0.6} /></g>
    {[[120, 62], [124, 60], [128, 58.6], [133, 57]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={0.9} ry={0.4} fill="#8a6a3a" opacity={0.6} />)}
    <Hero x={140} y={58} s={0.85} />
  </>),
  buried: () => (<>
    <path d="M104 58 Q130 50 164 58 L164 64 L104 64 Z" fill="#e0b870" {...thin} />
    <g transform="translate(136 56)">
      <path d="M-8 0 L-7 -16 L7 -16 L8 0 Z" fill="#c8a070" {...edge} />
      <path d="M2 -16 L7 -16 L8 0 L3 0 Z" fill="#000" opacity={0.2} />
      <path d="M-8 -16 L0 -24 L8 -16 Z" fill="#a87a4a" {...edge} />
      <rect x={-2.6} y={-13} width={5.2} height={6} rx={2.6} fill="#ffcf6a" {...thin} />
      <Glow x={0} y={-10} r={8} />
      {[[-1, -13], [1, -14.4], [0, -16]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={0.3} fill="#f4e0b0" />)}
    </g>
    <path d="M120 58 Q136 54 152 58" stroke="#e0b870" strokeWidth={2.4} fill="none" />
    <Hero x={116} y={62} />
  </>),
  scorpion: () => (<>
    <ellipse cx={134} cy={58} rx={18} ry={3.4} fill="none" stroke="#a87a3a" strokeWidth={0.8} strokeDasharray="2 1" />
    <g transform="translate(150 60)">
      <ellipse cx={0} cy={0} rx={4} ry={1.6} fill="#7a7680" {...thin} />
      <path d="M-4 0 Q-8 -2 -8 -6 Q-8 -9 -5 -8.4" stroke="#7a7680" strokeWidth={1.2} fill="none" strokeLinecap="round" />
      <path d="M-5 -8.4 L-4 -7 L-5.6 -7.4 Z" fill="#3a3640" />
      <path d="M4 -0.4 L7 -2 L8 -1 M4 0.4 L7 1.4 L8 0.6" stroke="#7a7680" strokeWidth={0.8} fill="none" />
      {[-2, 0, 2].map((dx) => <path key={dx} d={`M${dx} 1 l-1 1.6 M${dx} -1 l-1 -1.4`} stroke="#5a5660" strokeWidth={0.4} />)}
    </g>
    <Hero x={130} y={58} />
  </>),
  crossing: () => (<>
    <path d="M100 52 Q130 50 164 52 L164 64 L100 64 Z" fill="#4a8aa0" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${148 - i * 12} ${54 + i * 2.4} l-6 0 m3 -1 l-3 1 l3 1`} stroke="#e8f8ff" strokeWidth={0.5} fill="none" opacity={0.8} />)}
    {[[112, 58], [124, 57], [146, 59]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={2.6} ry={1} fill="#7a7060" {...thin} />)}
    <g transform="translate(130 57)"><Hero x={0} y={0} pose="arms" /><path d="M-5 -2 q5 2 10 0" stroke="#e8f8ff" strokeWidth={0.6} fill="none" /></g>
    <path d="M150 40 Q154 38 158 40" stroke="#4a3626" strokeWidth={0.8} fill="none" />
  </>),
  ferryman: () => (<>
    <path d="M100 54 Q130 52 164 54 L164 64 L100 64 Z" fill="#4a8aa0" />
    <path d="M140 54 L164 54 L164 20 L146 20 Z" fill="#c8a070" {...edge} />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${149 + (i % 4) * 3.6} ${24 + Math.floor(i / 4) * 6} l2.4 0`} stroke="#5a3a22" strokeWidth={0.35} />)}
    <g transform="translate(124 56)"><path d="M-12 0 L12 0 L10 2 L-10 2 Z" fill="#6a4a2e" {...edge} /><Lizard x={-6} y={0} s={0.8} accent="#c0503a" /><path d="M-2 -14 L4 4" stroke="#4a3626" strokeWidth={0.6} /><Hero x={6} y={0} s={0.8} flip /></g>
  </>),
  crocs: () => (<>
    <path d="M100 56 Q130 50 164 56 L164 64 L100 64 Z" fill="#4a8aa0" />
    <path d="M110 54 Q134 48 158 54 L156 57 L112 57 Z" fill="#c8a870" {...thin} />
    {[118, 130, 142, 154].map((x, i) => <Croc key={x} x={x} y={54 - i * 0.4} s={0.6} />)}
    <g transform="translate(108 46)"><path d="M0 18 L0 4" stroke="#4a3626" strokeWidth={1} /><path d="M-9 4 Q0 -2 9 4 Q0 2 -9 4 Z" fill="#3a6a2e" {...thin} /></g>
    <Hero x={108} y={62} pose="sit" />
  </>),
  echo: () => (<>
    <path d="M150 64 L150 18 L164 16 L164 64 Z" fill="#a8583a" {...edge} />
    {[24, 32, 40, 48, 56].map((y) => <path key={y} d={`M150 ${y} L164 ${y - 1}`} stroke="#6a2a18" strokeWidth={0.4} opacity={0.5} />)}
    {[5, 9, 13, 17].map((r, i) => <path key={r} d={`M150 ${40 - r} A${r} ${r} 0 0 0 150 ${40 + r}`} stroke="#fff4e0" strokeWidth={0.5} fill="none" opacity={0.75 - i * 0.15} />)}
    <Hero x={122} y={62} />
    <path d="M128 44 q2 -1 3 0" stroke="#fff4e0" strokeWidth={0.4} fill="none" />
  </>),
  climb: () => (<>
    <path d="M118 64 L122 8 L164 6 L164 64 Z" fill="#b0603a" {...edge} />
    <path d="M118 20 L164 18 L164 22 L118 22 Z" fill="#8a4a2e" {...thin} />
    {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={130 + (i % 3) * 5} cy={26 + i * 3.6} rx={0.5} ry={0.3} fill="#3a1a10" />)}
    <g transform="translate(140 18)"><rect x={-3} y={-4} width={6} height={4} rx={1} fill="#6a5a3a" {...thin} /></g>
    <Hero x={134} y={46} pose="arms" />
  </>),
  vultures: () => (<>
    <path d="M128 30 L164 28 L164 34 L132 36 Z" fill="#9a4a2e" {...edge} />
    {[136, 146, 156].map((x, i) => <g key={x} transform={`translate(${x} ${30 - i * 0.2})`}><path d="M-2 0 Q-3 -5 0 -6 Q3 -5 2 0 Z" fill="#2a2024" /><circle cx={0.6} cy={-7} r={1} fill="#c8a8a0" /><path d="M1.4 -7 L2.8 -6.4" stroke="#e8c070" strokeWidth={0.5} /></g>)}
    {[[140, 28], [150, 28.6]].map(([x, y]) => <Glow key={x} x={x!} y={y!} r={3} c="#fff4d8" />)}
    <Birds list={[[120, 14], [130, 10, 0.8]]} />
    <Hero x={130} y={62} />
  </>),
  jackals: () => (<>
    <Jackal x={128} y={60} s={0.9} /><Jackal x={142} y={59} s={0.85} /><Jackal x={156} y={60} s={0.9} />
    <g transform="translate(110 62)"><Hero x={0} y={0} pose="kneel" /></g>
    <g transform="translate(118 64) rotate(-20)"><path d="M0 0 Q-4 -10 0 -18 Q4 -10 0 0 Z" fill="#1a3a22" /></g>
  </>),
  flower: () => (<>
    <g transform="translate(140 60)">
      <path d="M0 0 Q-2 -10 0 -18" stroke="#2f5a32" strokeWidth={1} fill="none" />
      <path d="M0 -6 Q-8 -10 -10 -4 Q-4 -4 0 -6 Z M0 -10 Q8 -14 10 -8 Q4 -8 0 -10 Z" fill="#2f6a32" {...thin} />
      <Glow x={0} y={-20} r={10} c="#e0c8ff" />
      {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 0 Q-3 -4 0 -7 Q3 -4 0 0 Z" fill="#b080d0" {...thin} transform={`translate(0 -20) rotate(${a})`} />)}
      <circle cx={0} cy={-20} r={1.4} fill="#a8a4ac" />
    </g>
    <Hero x={118} y={62} pose="kneel" />
  </>),
  drums: () => (<>
    <ellipse cx={134} cy={60} rx={28} ry={4} fill="none" stroke="#8aaa6a" strokeWidth={0.6} strokeDasharray="2 1.4" opacity={0.6} />
    <Fire x={134} y={60} s={0.9} />
    <Drum x={150} y={60} s={0.9} /><Drum x={156} y={61} s={0.7} />
    <Jackal x={120} y={61} s={0.8} />
    <Hero x={110} y={62} pose="sit" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${148 + i * 4} ${44 - i * 3} q2 -1 3 0`} stroke="#e8e0c0" strokeWidth={0.5} fill="none" opacity={0.7} />)}
  </>),
  telescope: () => (<>
    <g transform="translate(132 46) rotate(-34)"><rect x={0} y={-3} width={30} height={6} rx={1.4} fill="#8a7a5a" {...edge} /><rect x={28} y={-3.6} width={4} height={7.2} fill="#6a5a3a" {...thin} /></g>
    <path d="M132 46 L126 62 M132 46 L140 62 M132 46 L132 62" stroke="#4a3a2a" strokeWidth={0.9} />
    <g transform="translate(150 60)"><Glow x={0} y={-1} r={8} c="#9aff8a" /><ellipse cx={0} cy={-1} rx={1.8} ry={2.4} fill="#6ad04a" {...thin} /></g>
    <Lizard x={112} y={62} s={0.9} accent="#d8a43a" pose="point" />
  </>),
  elder: () => (<>
    <Lantern x={134} y={38} s={0.8} r={14} />
    <Lizard x={146} y={62} s={1.05} pose="sit" accent="#a85a3a" flip c="#3a3a2e" />
    <Hero x={120} y={62} pose="sit" />
    <path d="M126 46 q2 -1 4 0 M128 42 q2 -1 4 0" stroke="#e8e0c0" strokeWidth={0.4} fill="none" opacity={0.6} />
  </>),
  whisper: () => (<>
    {[6, 10, 14].map((r, i) => <path key={r} d={`M${140 - r} 30 Q140 ${30 - r * 0.8} ${140 + r} 30`} stroke="#c9b8ff" strokeWidth={0.5} fill="none" opacity={0.7 - i * 0.18} />)}
    <path d="M128 54 L152 54 L152 56 L128 56 Z" fill="#6a4a2e" stroke="#2a1a10" strokeWidth={0.5} />
    <g transform="translate(140 53)"><path d="M-6 0 L0 -1 L6 0 L6 -4 L0 -5 L-6 -4 Z" fill="#f4ecd0" {...thin} /><path d="M1 -3.6 l4 0.4 M1 -2.4 l3 0.4 M-5 -3.6 l4 0" stroke="#3a3440" strokeWidth={0.25} /><path d="M3 -2 L7 -8" stroke="#2a2420" strokeWidth={0.5} /></g>
    <Lizard x={158} y={62} s={0.8} pose="kneel" flip accent="#d8a43a" />
    <Hero x={118} y={62} />
    <Dust seed={71} n={8} box={[124, 20, 30, 20]} o={0.6} c="#c9b8ff" />
  </>),
};

export { Rock, INK };
