import { B, type Landmark, type Motif } from './backdrop';
import { Birds, Dust, Figure, Fire, Glow, Grass, Hero, INK, Lantern, Smoke, Tree, edge, mix, thin } from './kit';

/* ------------------------------------------------------------------------------------------ */
/* Parts of the human south                                                                     */
/* ------------------------------------------------------------------------------------------ */

/** A town house: wall with lit windows, a steep roof lit on the left. */
function House({ x, y, w = 10, h = 12, wall = '#c8b494', roof = '#7a3a2e', lit = 2 }: { x: number; y: number; w?: number; h?: number; wall?: string; roof?: string; lit?: number }) {
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={wall} {...edge} />
      <rect x={x + w * 0.6} y={y - h} width={w * 0.4} height={h} fill="#000" opacity={0.18} />
      {Array.from({ length: Math.max(1, Math.floor(h / 5)) }, (_, r) => [0, 1].map((c) => (
        <rect key={`${r}-${c}`} x={x + 1.6 + c * (w - 5)} y={y - h + 2.2 + r * 4.6} width={1.8} height={2.2} fill={(r + c) % 3 < lit ? '#ffcf6a' : '#3a3440'} {...thin} />
      )))}
      <path d={`M${x - 1} ${y - h} L${x + w / 2} ${y - h - w * 0.7} L${x + w + 1} ${y - h} Z`} fill={roof} {...edge} />
      <path d={`M${x + w / 2} ${y - h - w * 0.7} L${x + w + 1} ${y - h} L${x + w / 2 + 1.4} ${y - h} Z`} fill="#000" opacity={0.22} />
    </g>
  );
}

/** A slender tower with a spire, a clock face if asked. */
function Spire({ x, y, w = 7, h = 26, wall = '#b8a88a', roof = '#3a5a6a', clock = false }: { x: number; y: number; w?: number; h?: number; wall?: string; roof?: string; clock?: boolean }) {
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={wall} {...edge} />
      <rect x={x + w * 0.6} y={y - h} width={w * 0.4} height={h} fill="#000" opacity={0.2} />
      <path d={`M${x - 0.8} ${y - h} L${x + w / 2} ${y - h - w * 1.9} L${x + w + 0.8} ${y - h} Z`} fill={roof} {...edge} />
      <path d={`M${x + w / 2} ${y - h - w * 1.9} L${x + w + 0.8} ${y - h} L${x + w / 2 + 1} ${y - h} Z`} fill="#000" opacity={0.25} />
      <path d={`M${x + w / 2} ${y - h - w * 1.9} l0 -2.4`} stroke={INK} strokeWidth={0.3} />
      {clock && (
        <g transform={`translate(${x + w / 2} ${y - h + 5})`}>
          <circle r={w * 0.36} fill="#f4ecd0" {...thin} />
          <path d={`M0 0 L0 ${-w * 0.26} M0 0 L${w * 0.18} ${w * 0.08}`} stroke={INK} strokeWidth={0.35} strokeLinecap="round" />
        </g>
      )}
      <rect x={x + w / 2 - 0.9} y={y - h + 12} width={1.8} height={3} fill="#ffcf6a" {...thin} />
    </g>
  );
}

/** A gear wheel. */
function Gear({ x, y, r = 5, c = '#8a7a5a', teeth = 10 }: { x: number; y: number; r?: number; c?: string; teeth?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: teeth }, (_, i) => <rect key={i} x={-r * 0.14} y={-r - 1} width={r * 0.28} height={2} fill={c} transform={`rotate(${(i * 360) / teeth})`} {...thin} />)}
      <circle r={r} fill={c} {...edge} />
      <circle r={r * 0.62} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={0.4} />
      <circle r={r * 0.22} fill={mix(c, '#000000', 0.4)} />
      <path d={`M${-r * 0.7} ${-r * 0.3} A${r} ${r} 0 0 1 ${-r * 0.2} ${-r * 0.75}`} stroke="#fff" strokeWidth={0.4} fill="none" opacity={0.45} />
    </g>
  );
}

/** A windmill: tapered body, cap, four sails. */
function Windmill({ x, y, s = 1, turn = 20 }: { x: number; y: number; s?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-5 0 L-3.6 -16 L3.6 -16 L5 0 Z" fill="#d8c8a8" {...edge} />
      <path d="M0.6 -16 L3.6 -16 L5 0 L1 0 Z" fill="#000" opacity={0.2} />
      <path d="M-4.4 -16 Q0 -21 4.4 -16 Z" fill="#7a3a2e" {...edge} />
      <rect x={-1.2} y={-4.2} width={2.4} height={4.2} fill="#3a2618" />
      <rect x={-0.8} y={-11} width={1.6} height={2} fill="#ffcf6a" {...thin} />
      <g transform={`translate(0 -17) rotate(${turn})`}>
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 0 L0 -13" stroke="#4a3220" strokeWidth={0.6} />
            <path d="M0.4 -3 L3.4 -3.4 L3.4 -13 L0.4 -13 Z" fill="#e8dcc0" opacity={0.85} stroke="#4a3220" strokeWidth={0.25} />
            {[-5, -7.6, -10.2].map((yy) => <path key={yy} d={`M0.4 ${yy} L3.4 ${yy}`} stroke="#4a3220" strokeWidth={0.2} />)}
          </g>
        ))}
        <circle r={1} fill="#3a2618" />
      </g>
    </g>
  );
}

/** Rows of ripe wheat running to the horizon. */
const Wheat = ({ x1 = 0, x2 = 160, y1 = 47, y2 = 64, c = '#e0c060' }: { x1?: number; x2?: number; y1?: number; y2?: number; c?: string }) => (
  <g>
    {Array.from({ length: 9 }, (_, i) => {
      const y = y1 + ((y2 - y1) * i * i) / 64;
      return <path key={i} d={`M${x1} ${y.toFixed(1)} Q${(x1 + x2) / 2} ${(y - 1).toFixed(1)} ${x2} ${y.toFixed(1)}`} stroke={i % 2 ? mix(c, '#000000', 0.25) : mix(c, '#ffffff', 0.25)} strokeWidth={0.4 + i * 0.12} fill="none" opacity={0.8} />;
    })}
  </g>
);

/** A wooden water wheel. */
function WaterWheel({ x, y, r = 8, spin = 0 }: { x: number; y: number; r?: number; spin?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="none" stroke="#5a3a22" strokeWidth={1.2} />
      <circle r={r * 0.3} fill="#5a3a22" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45 + spin})`}>
          <path d={`M0 0 L0 ${-r}`} stroke="#5a3a22" strokeWidth={0.6} />
          <rect x={-1.6} y={-r - 1.2} width={3.2} height={2.4} fill="#7a5232" {...thin} />
        </g>
      ))}
      <path d={`M${-r * 0.8} ${-r * 0.5} A${r} ${r} 0 0 1 ${-r * 0.3} ${-r * 0.95}`} stroke="#c8a070" strokeWidth={0.4} fill="none" />
    </g>
  );
}

/** A stack of logs seen from the end. */
const Logs = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-6, 0], [0, 0], [6, 0], [-3, -5], [3, -5], [0, -10]].map(([lx, ly], i) => (
      <g key={i}><circle cx={lx} cy={ly! - 2.6} r={2.8} fill="#c8a070" {...thin} /><circle cx={lx} cy={ly! - 2.6} r={1.6} fill="none" stroke="#8a6a44" strokeWidth={0.3} /><circle cx={lx} cy={ly! - 2.6} r={0.5} fill="#8a6a44" /></g>
    ))}
  </g>
);

/** The back wall of a room, filling the scene's part of the picture. */
const Room = ({ wall = '#4a3a30', floor = '#5a4232' }: { wall?: string; floor?: string }) => (
  <g>
    <rect x={100} y={0} width={64} height={64} fill={wall} />
    {[12, 24, 36].map((y) => <path key={y} d={`M100 ${y} L164 ${y}`} stroke="#000" strokeOpacity={0.18} strokeWidth={0.4} />)}
    <rect x={100} y={50} width={64} height={14} fill={floor} />
    <path d="M100 50 L164 50" stroke={INK} strokeWidth={0.4} />
    <path d="M100 0 L100 64" stroke={INK} strokeWidth={0.6} />
  </g>
);

/* ------------------------------------------------------------------------------------------ */
/* Locations                                                                                    */
/* ------------------------------------------------------------------------------------------ */

export const LANDMARKS: Record<string, Landmark> = {
  capital: { back: B.city, draw: () => (<>
    <g opacity={0.5}>{[[4, 36, 8, 10], [16, 32, 6, 14], [94, 34, 8, 12], [106, 38, 7, 8]].map(([x, y, w, h]) => <rect key={x} x={x} y={y} width={w} height={40 - y!} fill="#8a94a4" />)}</g>
    <path d="M-4 48 L-4 40 L112 40 L112 48 Z" fill="#9a8e76" {...edge} />
    {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-4 + i * 8} y={38} width={4} height={2} fill="#9a8e76" {...thin} />)}
    <path d="M-4 40 L112 40" stroke="#fff" strokeWidth={0.3} opacity={0.4} />
    <House x={4} y={40} w={10} h={11} roof="#6a3a2e" />
    <House x={16} y={40} w={9} h={14} roof="#3a5a6a" wall="#d0bc98" />
    <Spire x={28} y={40} w={6} h={20} roof="#6a3a2e" />
    <g>
      <rect x={42} y={14} width={14} height={26} fill="#c4b08c" {...edge} />
      <rect x={50} y={14} width={6} height={26} fill="#000" opacity={0.2} />
      <path d="M41 14 L49 2 L57 14 Z" fill="#2f4a5a" {...edge} />
      <path d="M49 2 L57 14 L51 14 Z" fill="#000" opacity={0.25} />
      <g transform="translate(49 21)"><circle r={4.4} fill="#f4ecd0" {...edge} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -3.6 L0 -3" stroke={INK} strokeWidth={0.3} transform={`rotate(${i * 30})`} />)}<path d="M0 0 L0 -3 M0 0 L2.2 1" stroke={INK} strokeWidth={0.45} strokeLinecap="round" /></g>
      <rect x={47} y={30} width={4} height={10} rx={2} fill="#2a1a10" />
      <Glow x={49} y={36} r={5} c="#ffb04a" />
    </g>
    <House x={60} y={40} w={11} h={12} roof="#7a3a2e" wall="#c8b090" />
    <Spire x={74} y={40} w={7} h={24} roof="#3a5a6a" clock />
    <House x={84} y={40} w={10} h={10} roof="#6a3a2e" />
    <House x={96} y={40} w={9} h={13} roof="#3a5a6a" wall="#d0bc98" />
    <path d="M44 40 L56 40 L58 48 L42 48 Z" fill="#a8987a" {...edge} />
    {[45.4, 49, 52.6].map((x) => <path key={x} d={`M${x} 40 L${x - 0.6} 48`} stroke="#000" strokeOpacity={0.2} strokeWidth={0.4} />)}
    <path d="M28 18 L28 12 L33 13 L28 14.4" fill="#b03a2e" stroke="#3a2618" strokeWidth={0.3} />
    <Smoke x={10} y={22} h={10} o={0.35} /><Smoke x={88} y={26} h={10} o={0.3} />
    <Birds list={[[60, 10], [66, 7, 0.8]]} />
  </>) },
  quarter: { back: B.city, draw: () => (<>
    <path d="M-4 48 L-4 30 L30 30 L30 48 Z" fill="#8a6a52" {...edge} />
    <path d="M-4 30 L4 24 L12 30 L20 24 L28 30 Z" fill="#5a4a4a" {...edge} />
    {[2, 10, 18].map((x) => <rect key={x} x={x} y={34} width={5} height={6} fill="#ffcf6a" {...thin} />)}
    <rect x={20} y={10} width={4} height={20} fill="#6a4a3a" {...edge} />
    <Smoke x={22} y={9} h={18} o={0.55} lean={5} />
    <path d="M34 48 L34 20 L70 20 L70 48 Z" fill="#9a7a5e" {...edge} />
    <path d="M58 20 L70 20 L70 48 L58 48 Z" fill="#000" opacity={0.2} />
    <path d="M32 20 L52 12 L72 20 Z" fill="#4a5a6a" {...edge} />
    <Gear x={52} y={30} r={7} c="#b08a4a" teeth={12} /><Gear x={42} y={38} r={4} c="#8a7a6a" teeth={9} />
    <rect x={38} y={42} width={10} height={6} fill="#2a1a10" />
    <Glow x={43} y={45} r={7} c="#ffb04a" />
    <path d="M70 26 L80 26 Q84 26 84 30 L84 48 M70 30 L78 30" stroke="#6a5a4a" strokeWidth={1.4} fill="none" />
    <path d="M84 48 L84 28 L110 28 L110 48 Z" fill="#a88a6a" {...edge} />
    <path d="M82 28 L97 20 L112 28 Z" fill="#6a3a2e" {...edge} />
    <rect x={100} y={8} width={3.4} height={20} fill="#5a4a4a" {...edge} />
    <Smoke x={101.7} y={7} h={14} o={0.5} lean={4} />
    {[88, 96].map((x) => <rect key={x} x={x} y={33} width={4} height={5} fill="#ffcf6a" {...thin} />)}
    <Dust seed={77} n={10} box={[0, 2, 110, 26]} o={0.5} />
  </>) },
  fields: { back: B.fields, wide: true, draw: () => (<>
    <path d="M-4 47 L164 47 L164 64 L-4 64 Z" fill="#d8b85a" opacity={0.6} />
    <Wheat />
    <Tree x={10} y={46} s={0.9} c="#4a6a32" lit="#8aaa52" /><Tree x={18} y={46.6} s={0.7} c="#4a6a32" lit="#8aaa52" />
    <Windmill x={82} y={46} s={1.2} turn={18} />
    {[[40, 52], [56, 50], [120, 53]].map(([x, y]) => <g key={x}><path d={`M${x! - 4} ${y} Q${x} ${y! - 7} ${x! + 4} ${y} Z`} fill="#c8a040" {...thin} /><path d={`M${x} ${y! - 5.4} Q${x! + 3} ${y! - 3} ${x! + 4} ${y}`} stroke="#000" strokeOpacity={0.2} strokeWidth={0.8} fill="none" /></g>)}
    <path d="M96 48 Q100 52 104 64" stroke="#b89a5a" strokeWidth={2.2} fill="none" opacity={0.7} />
  </>) },
  sawmill: { back: B.forest, draw: () => (<>
    {[2, 12, 96, 106].map((x, i) => <Tree key={x} x={x} y={44 + (i % 2)} s={1.3} c="#3a5a36" lit="#6a8a52" />)}
    <path d="M-4 52 Q20 48 40 51 T90 50 T164 54 L164 58 Q120 56 90 55 T40 56 T-4 57 Z" fill="#5a8aa0" />
    <path d="M-4 52 Q20 48 40 51 T90 50" stroke="#e8f8ff" strokeWidth={0.5} fill="none" opacity={0.7} />
    <path d="M30 50 L30 32 L66 32 L66 50 Z" fill="#8a6a44" {...edge} />
    {[34, 38, 42, 46, 50, 54, 58, 62].map((x) => <path key={x} d={`M${x} 32 L${x} 50`} stroke="#000" strokeOpacity={0.15} strokeWidth={0.4} />)}
    <path d="M54 32 L66 32 L66 50 L54 50 Z" fill="#000" opacity={0.2} />
    <path d="M27 32 L48 22 L69 32 Z" fill="#5a4a3a" {...edge} />
    <rect x={40} y={38} width={8} height={12} fill="#2a1a10" />
    <Glow x={44} y={44} r={7} c="#ffc070" />
    <WaterWheel x={22} y={46} r={8} spin={12} />
    <path d="M14 52 q4 -2 8 0 t8 0" stroke="#ffffff" strokeWidth={0.5} fill="none" opacity={0.7} />
    <Logs x={80} y={50} s={0.9} />
  </>) },
  tower: { back: B.meadow, draw: () => (<>
    {[[100, 40], [112, 42]].map(([x, y]) => <g key={x} opacity={0.6}><path d={`M${x} ${y} l1 -8 l2 0 l1 8 Z`} fill="#7a8494" /><circle cx={x! + 2} cy={y! - 9} r={1.6} fill="#fff4c0" opacity={0.8} /></g>)}
    <path d="M10 48 Q40 34 70 34 Q96 36 110 48 Z" fill="#5a7a42" {...edge} />
    <path d="M70 34 Q96 36 110 48 L80 48 Q78 40 70 34 Z" fill="#000" opacity={0.2} />
    <path d="M50 36 L53 10 L63 10 L66 36 Z" fill="#a89a84" {...edge} />
    <path d="M58 10 L63 10 L66 36 L60 36 Z" fill="#000" opacity={0.2} />
    {[16, 22, 28].map((y) => <path key={y} d={`M${51 + (36 - y) * 0.1} ${y} L${65 - (36 - y) * 0.1} ${y}`} stroke="#000" strokeOpacity={0.18} strokeWidth={0.4} />)}
    <rect x={49} y={7} width={18} height={3} fill="#6a5a4a" {...edge} />
    <g transform="translate(58 3) rotate(-20)"><Glow x={0} y={0} r={10} c="#fff4c0" /><ellipse cx={0} cy={0} rx={5} ry={4} fill="#dff4ff" {...edge} /><path d="M-3 -1.6 Q-1 -3 1 -2.6" stroke="#fff" strokeWidth={0.6} fill="none" /></g>
    <rect x={55.6} y={28} width={4.8} height={8} rx={2.4} fill="#2a1a10" />
    <path d="M40 48 Q50 42 56 36" stroke="#c8b888" strokeWidth={1.4} fill="none" opacity={0.6} />
  </>) },
  barracks: { back: B.steppe, draw: () => (<>
    <path d="M-4 48 L-4 30 L106 30 L106 48 Z" fill="#8a8070" {...edge} />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-4 + i * 8} y={27.6} width={4} height={2.4} fill="#8a8070" {...thin} />)}
    <path d="M-4 30 L106 30" stroke="#fff" strokeWidth={0.3} opacity={0.4} />
    {[[14, 18], [86, 18]].map(([x, y]) => <g key={x}><rect x={x! - 6} y={y} width={12} height={30} fill="#9a8e7a" {...edge} /><rect x={x! + 1} y={y} width={5} height={30} fill="#000" opacity={0.2} />{[-6, -2, 2].map((dx) => <rect key={dx} x={x! + dx} y={y! - 2.4} width={3} height={2.4} fill="#9a8e7a" {...thin} />)}<rect x={x! - 1} y={y! + 6} width={2} height={4} fill="#ffcf6a" {...thin} /><path d={`M${x} ${y! - 2.4} L${x} ${y! - 10} L${x! + 6} ${y! - 8.6} L${x} ${y! - 7.2}`} fill="#3a5a8a" stroke="#3a2618" strokeWidth={0.4} /></g>)}
    <path d="M42 48 L42 36 Q50 30 58 36 L58 48 Z" fill="#2a1a10" {...edge} />
    <path d="M42 36 Q50 30 58 36" stroke="#6a4a2e" strokeWidth={1.4} fill="none" />
    {[[30, 40], [68, 40]].map(([x, y]) => <rect key={x} x={x} y={y} width={3} height={4} fill="#ffcf6a" {...thin} />)}
    {[64, 70, 76].map((x) => <path key={x} d={`M${x} 56 L${x} 50 M${x - 2} 52 L${x + 2} 52`} stroke="#5a3a22" strokeWidth={0.7} />)}
    <path d="M18 54 L26 54 L26 50 L18 50 Z" fill="#6a4a2e" {...thin} />
  </>) },
};

/* ------------------------------------------------------------------------------------------ */
/* Scenes                                                                                       */
/* ------------------------------------------------------------------------------------------ */

export const MOTIFS: Record<string, Motif> = {
  audience: () => (<>
    <Room wall="#4a3e3a" floor="#6a4e3a" />
    <rect x={106} y={6} width={18} height={30} fill="#2a2a3a" {...edge} /><rect x={106} y={6} width={18} height={30} fill="#6a8ab0" opacity={0.25} />
    <path d="M115 6 L115 36 M106 20 L124 20" stroke="#3a2618" strokeWidth={0.8} />
    <path d="M124 48 L160 48 L160 50 L124 50 Z M126 50 L126 60 M158 50 L158 60" fill="#5a3a22" stroke="#2a1a10" strokeWidth={0.6} />
    {[[134, 46.6, 6, 1.4], [142, 45.8, 5, 2.2], [151, 46.4, 4, 1.6]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="#e8e0d0" {...thin} />)}
    <g transform="translate(130 44)"><rect x={-3} y={-4} width={6} height={6.6} rx={1} fill="#6a4a2e" {...thin} /><circle cx={0} cy={-1} r={2.2} fill="#f4ecd0" {...thin} /><path d="M0 -1 L0 -2.6 M0 -1 L1 -0.4" stroke={INK} strokeWidth={0.3} /></g>
    <Lantern x={154} y={38} s={0.7} r={10} />
    <Figure x={146} y={58} s={0.95} c="#2a2a36" accent="#8a7a5a" pose="sit" flip hood={false} />
    <Hero x={114} y={62} />
  </>),
  procession: () => (<>
    {[[110, 61, 0.8], [118, 60, 0.75], [152, 61, 0.8], [160, 60, 0.7]].map(([x, y, s], i) => <Figure key={i} x={x!} y={y!} s={s} c="#2e2a34" />)}
    <path d="M122 50 L150 50 L150 51.6 L122 51.6 Z" fill="#d8ccb0" {...edge} />
    <path d="M128 50 Q136 47.6 144 50" stroke="#a89a7a" strokeWidth={0.6} fill="none" />
    <path d="M120 51 L124 51 M148 51 L152 51" stroke="#5a3a22" strokeWidth={0.8} />
    <Figure x={124} y={62} s={0.85} c="#2a2632" pose="reach" /><Figure x={148} y={62} s={0.85} c="#2a2632" pose="reach" flip />
    <Hero x={136} y={64} s={0.75} />
  </>),
  pawn: () => (<>
    <Room wall="#3e3028" floor="#4e3a2a" />
    {[18, 32, 46].map((y) => <path key={y} d={`M104 ${y} L164 ${y}`} stroke="#5a3a22" strokeWidth={1.4} />)}
    {[[108, 18, 3, 5], [116, 18, 4, 3], [126, 18, 2.6, 6], [146, 18, 5, 4], [110, 32, 5, 4], [122, 32, 3, 6], [150, 32, 4, 5], [112, 46, 4, 3], [130, 46, 6, 4], [148, 46, 3, 5]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y! - h!} width={w} height={h} fill={['#8a7a6a', '#a87a4a', '#6a8a9a', '#9a8aa0', '#b8a060'][i % 5]} {...thin} /><path d={`M${x! + w!} ${y! - 1} l1.4 1.4`} stroke="#e8e0d0" strokeWidth={0.3} /><rect x={x! + w! + 1} y={y! + 0.2} width={2} height={1.2} fill="#e8e0d0" /></g>)}
    <g transform="translate(138 32)"><Glow x={0} y={-4} r={9} c="#ffd080" /><path d="M-3 0 L-3 -8 L3 -8 L3 0 Z" fill="#8a8a94" {...edge} /><path d="M3 -6 Q6 -6 6 -4 Q6 -2 3 -2" stroke="#8a8a94" strokeWidth={1} fill="none" /><path d="M-2 -6 l1 1 l1 -1 l1 1 M-2 -3 l4 0" stroke="#3a3a44" strokeWidth={0.35} fill="none" /></g>
    <Figure x={154} y={62} c="#2e2a26" accent="#8a6a3a" flip hood={false} />
    <Hero x={116} y={62} />
  </>),
  plan: () => (<>
    <Room wall="#3e3a40" floor="#5a4636" />
    <Lantern x={132} y={20} s={0.9} r={16} /><path d="M132 0 L132 15.4" stroke={INK} strokeWidth={0.3} />
    <path d="M110 46 L156 46 L154 49 L112 49 Z" fill="#6a4a2e" {...edge} />
    <path d="M114 46 L152 46 L150 40 L116 40 Z" fill="#3a5a8a" {...thin} />
    <g opacity={0.85}><circle cx={124} cy={43} r={2.2} fill="none" stroke="#dfefff" strokeWidth={0.3} /><circle cx={130} cy={42.4} r={1.6} fill="none" stroke="#dfefff" strokeWidth={0.3} /><circle cx={137} cy={43.2} r={2.6} fill="none" stroke="#dfefff" strokeWidth={0.3} /><path d="M118 43 L146 43" stroke="#dfefff" strokeWidth={0.25} /><path d="M144 41 l2 2 l-2 2" stroke="#ff9a8a" strokeWidth={0.35} fill="none" /></g>
    <Figure x={152} y={62} c="#2e2a36" accent="#b08a4a" pose="point" flip hood={false} />
    <Hero x={116} y={62} />
  </>),
  blast: () => (<>
    <path d="M128 64 L128 30 L164 30 L164 64 Z" fill="#8a6a52" {...edge} />
    <path d="M136 64 L136 42 L150 42 L150 64 Z" fill="#1a1414" />
    {[[143, 40, 9], [150, 32, 11], [138, 28, 8], [156, 22, 10], [146, 18, 7]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#a8a4ac" opacity={0.55 - i * 0.05} />)}
    <Dust seed={88} n={14} box={[120, 10, 44, 40]} o={0.7} />
    <Hero x={118} y={62} pose="arms" />
    <Figure x={150} y={64} s={0.7} c="#3a3440" pose="kneel" />
  </>),
  bird: () => (<>
    <Room wall="#3e3a36" floor="#5a4636" />
    <path d="M128 50 L156 50 L156 52 L128 52 Z M130 52 L130 62 M154 52 L154 62" fill="#6a4a2e" stroke="#2a1a10" strokeWidth={0.6} />
    <g transform="translate(142 50)">
      <path d="M-7 0 L-7 -12 Q0 -20 7 -12 L7 0 Z" fill="none" stroke="#c8a040" strokeWidth={0.6} />
      {[-4.6, -2.3, 0, 2.3, 4.6].map((x) => <path key={x} d={`M${x} 0 L${x} ${-12 - (1 - (x / 7) ** 2) * 5}`} stroke="#c8a040" strokeWidth={0.35} />)}
      <path d="M7 -8 L13 -12 L13 -2 L7 -2" fill="none" stroke="#c8a040" strokeWidth={0.6} />
      <path d="M-7 -4 L7 -4" stroke="#c8a040" strokeWidth={0.35} />
    </g>
    <Gear x={152} y={60} r={2} c="#b08a4a" teeth={8} />
    <Figure x={122} y={62} c="#2e2a36" accent="#7a5a8a" pose="reach" hood={false} />
    <Hero x={108} y={62} s={0.85} />
  </>),
  harvest: () => (<>
    <path d="M110 4 Q130 -2 150 6 Q166 6 166 18 Q150 22 130 18 Q110 20 104 12 Z" fill="#3a3a4a" opacity={0.85} />
    <path d="M118 18 L114 30 M140 20 L136 34 M156 18 L153 28" stroke="#9ab0c8" strokeWidth={0.4} opacity={0.6} />
    <Wheat x1={100} x2={164} y1={50} y2={64} c="#d8b850" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${104 + i * 5} 60 l0 -8`} stroke="#c8a040" strokeWidth={0.5} />)}
    <Dust seed={99} n={10} box={[112, 34, 44, 16]} o={0.75} />
    <Figure x={130} y={61} c="#2e2a26" accent="#8a6a3a" pose="reach" /><path d="M136 55 L142 46 Q148 46 150 50" stroke="#8a8a92" strokeWidth={0.6} fill="none" />
    <Hero x={152} y={62} pose="reach" flip />
  </>),
  scarecrow: () => (<>
    <Wheat x1={100} x2={164} y1={50} y2={64} c="#d8b850" />
    <path d="M142 62 L120 60 L118 62 Z" fill="#000" opacity={0.25} />
    <g transform="translate(142 62)">
      <path d="M0 0 L0 -26 M-9 -18 L9 -18" stroke="#5a3a22" strokeWidth={1} />
      <path d="M-6 -20 L6 -20 L5 -10 L-5 -10 Z" fill="#8a6a44" {...edge} />
      <circle cx={0} cy={-23} r={3} fill="#c8a870" {...edge} />
      <path d="M-4 -24.6 L4 -24.6 L2.6 -28 L-2.6 -28 Z" fill="#3a2a1e" {...thin} />
      <circle cx={-1} cy={-23} r={0.4} fill={INK} /><circle cx={1} cy={-23} r={0.4} fill={INK} />
      <path d="M-9 -18 L-11 -16 M9 -18 L11 -16" stroke="#c8a040" strokeWidth={0.6} />
    </g>
    <Hero x={116} y={62} pose="sit" />
  </>),
  miller: () => (<>
    <WaterWheel x={150} y={46} r={10} spin={20} />
    <path d="M140 56 q5 -2 10 0 t10 0" stroke="#e8f8ff" strokeWidth={0.6} fill="none" />
    <g transform="translate(130 58)"><ellipse cx={0} cy={0} rx={9} ry={3} fill="#9a9aa2" {...edge} /><ellipse cx={0} cy={-1.4} rx={9} ry={3} fill="#b0b0b8" {...edge} /><ellipse cx={0} cy={-1.4} rx={1.4} ry={0.6} fill="#3a3a44" /><circle cx={0} cy={-1.4} r={0} />{[0, 60, 120, 180, 240].map((a) => <path key={a} d={`M${4 * Math.cos((a * Math.PI) / 180)} ${-1.4 + 1.3 * Math.sin((a * Math.PI) / 180)} l${1.6 * Math.cos((a * Math.PI) / 180)} ${0.5 * Math.sin((a * Math.PI) / 180)}`} stroke="#2a2a34" strokeWidth={0.4} />)}<ellipse cx={0} cy={-1.4} rx={5.6} ry={1.9} fill="none" stroke="#2a2a34" strokeWidth={0.3} /></g>
    <Figure x={116} y={62} c="#3a3430" accent="#d8d0c0" hood={false} pose="point" />
    <g transform="translate(108 62)"><path d="M-3 0 L-3.4 -5 Q0 -6.4 3.4 -5 L3 0 Z" fill="#d8ccb0" {...thin} /></g>
    <Hero x={156} y={64} s={0.75} flip />
  </>),
  logjam: () => (<>
    <path d="M100 54 Q130 50 164 54 L164 64 L100 64 Z" fill="#5a8aa0" />
    <path d="M100 54 Q130 50 164 54" stroke="#e8f8ff" strokeWidth={0.5} fill="none" opacity={0.7} />
    <WaterWheel x={150} y={46} r={10} />
    <path d="M130 58 L160 46" stroke="#6a4a2e" strokeWidth={3.2} strokeLinecap="round" /><path d="M132 46 L158 58" stroke="#7a5a3a" strokeWidth={3.2} strokeLinecap="round" />
    <path d="M130 58 L160 46" stroke="#a07a4a" strokeWidth={0.6} /><path d="M132 46 L158 58" stroke="#b08a5a" strokeWidth={0.6} />
    <Hero x={118} y={56} pose="reach" />
    <path d="M124 48 L136 54" stroke="#5a3a22" strokeWidth={1} strokeLinecap="round" />
  </>),
  marks: () => (<>
    <Logs x={140} y={62} s={1.5} />
    {[[131, 55], [140, 55], [149, 55], [135.5, 47.5], [144.5, 47.5], [140, 40]].map(([x, y], i) => <path key={i} d={i === 5 ? `M${x! - 1} ${y! - 1} l1 -1 l1 1 M${x! - 1} ${y! + 1} l2 0` : `M${x! - 1} ${y! - 1} l2 2`} stroke="#3a2618" strokeWidth={0.4} fill="none" />)}
    <Glow x={140} y={40} r={5} c="#ffd080" />
    <Hero x={114} y={62} pose="kneel" />
  </>),
  resin: () => (<>
    <Fire x={134} y={62} s={0.8} />
    <path d="M104 60 L126 58 L126 61 L104 63 Z M142 58 L164 60 L164 63 L142 61 Z" fill="#7a5a3a" {...edge} />
    <Figure x={110} y={60} s={0.85} c="#3a3026" accent="#8a6a3a" pose="sit" hood={false} />
    <Figure x={120} y={59} s={0.8} c="#2e2a26" accent="#6a8a5a" pose="sit" hood={false} />
    <Figure x={150} y={60} s={0.85} c="#3a2e2a" accent="#a85a3a" pose="sit" flip hood={false} />
    <Hero x={158} y={61} pose="sit" flip />
  </>),
  cipher: () => (<>
    <g transform="translate(146 22)">{[0, 1, 2, 3, 4].map((i) => <g key={i}><Glow x={i * 4 - 8} y={0} r={i % 2 ? 2 : 4} c="#fff4c0" /><circle cx={i * 4 - 8} cy={0} r={i % 2 ? 0.5 : 1} fill="#fff8e0" /></g>)}</g>
    <path d="M150 64 L152 30 L158 30 L160 64 Z" fill="#a89a84" {...edge} />
    <Hero x={122} y={62} pose="sit" />
    <path d="M128 56 L136 54 L137 57 L129 59 Z" fill="#e8e0d0" {...thin} />
    <path d="M130 56.6 l1 0 M132 56.2 l2.4 -0.4 M130 57.6 l3 -0.6" stroke={INK} strokeWidth={0.3} />
  </>),
  signaller: () => (<>
    <path d="M140 64 L143 18 L160 18 L164 64 Z" fill="#a89a84" {...edge} />
    <rect x={146} y={38} width={6} height={10} rx={3} fill="#2a1a10" />
    <Figure x={140} y={62} c="#2e3040" accent="#3a5a8a" pose="reach" flip hood={false} />
    <path d="M133 52 L131 49 L134 48 L136 51 Z" fill="#e8e0d0" {...thin} />
    <path d="M131 46 l-1 -1 M137 47 l1 -1" stroke="#e8e8f0" strokeWidth={0.3} />
    <Hero x={120} y={62} />
  </>),
  mirror: () => (<>
    <Gear x={150} y={54} r={7} c="#8a7a5a" teeth={12} /><Gear x={140} y={60} r={4} c="#7a6a50" teeth={9} />
    <g transform="translate(148 30) rotate(-14)">
      <ellipse rx={11} ry={8} fill="#5a4a3a" {...edge} />
      <ellipse rx={9.4} ry={6.6} fill="#cfe4f0" />
      <path d="M-8 3 L-6 0 L-4 1 L-2 -2 L0 1 L4 1 L6 -1 L8 2.4 L8 4 L-8 4 Z" fill="#7a8494" opacity={0.7} />
      <path d="M-6 -3 Q-2 -6 3 -5" stroke="#fff" strokeWidth={0.7} fill="none" opacity={0.8} />
    </g>
    <path d="M132 64 L138 48" stroke="#4a3626" strokeWidth={1.2} />
    <Hero x={124} y={62} pose="arms" />
  </>),
  drill: () => (<>
    <path d="M140 62 L140 40 L156 40 L156 62 Z" fill="#7a6a54" {...edge} />
    {[46, 52, 58].map((y) => <path key={y} d={`M140 ${y} L156 ${y}`} stroke="#000" strokeOpacity={0.2} strokeWidth={0.4} />)}
    <g transform="translate(116 30)"><rect x={-9} y={-10} width={18} height={16} fill="#2a3a2e" {...edge} />{[-7, -4, -1, 2].map((y, i) => <path key={y} d={`M-7 ${y} l${i < 1 ? 11 : 4} 0`} stroke="#e8e8e0" strokeWidth={0.35} opacity={0.8} />)}<path d="M-6 3 L-6 3" /><path d="M-9 6 L-9 12 M9 6 L9 12" stroke="#4a3626" strokeWidth={0.8} /></g>
    <Figure x={110} y={62} c="#2e3440" accent="#b03a2e" hood={false} pose="point" />
    <Hero x={148} y={40} pose="reach" />
  </>),
  veterans: () => (<>
    <Room wall="#3e3028" floor="#523c2c" />
    <Lantern x={134} y={24} s={0.9} r={18} /><path d="M134 0 L134 19.4" stroke={INK} strokeWidth={0.3} />
    <path d="M112 50 L158 50 L158 52 L112 52 Z M115 52 L115 62 M155 52 L155 62" fill="#6a4a2e" stroke="#2a1a10" strokeWidth={0.6} />
    {[120, 128, 140, 150].map((x) => <path key={x} d={`M${x - 1.2} 50 L${x - 1} 47 L${x + 1} 47 L${x + 1.2} 50 Z`} fill="#c8a870" {...thin} />)}
    <Figure x={112} y={62} s={0.9} c="#2e3428" accent="#6a7a4a" pose="sit" hood={false} />
    <Figure x={124} y={62} s={0.9} c="#34302a" accent="#8a6a3a" pose="sit" hood={false} />
    <g opacity={0.35}><Figure x={136} y={62} s={0.9} c="#cfd0dc" rim="#ffffff" pose="sit" /></g>
    <Figure x={148} y={62} s={0.9} c="#2e2a34" accent="#3a5a8a" pose="sit" flip hood={false} />
    <Hero x={158} y={62} pose="sit" flip />
  </>),
  maps: () => (<>
    <Room wall="#4a4038" floor="#5a4636" />
    {[[106, 8], [124, 10], [142, 8], [110, 28], [130, 28], [148, 28]].map(([x, y], i) => (
      <g key={i}>
        <rect x={x} y={y} width={14} height={14} fill="#e8dcc0" {...edge} />
        <path d={`M${x! + 2} ${y! + 4} q3 -2 6 0 t4 2 M${x! + 3} ${y! + 9} q4 -2 8 1`} stroke="#8a7a5a" strokeWidth={0.3} fill="none" />
        {i < 4 && <path d={`M${x! + 1} ${y! + 1} L${x! + 13} ${y! + 13} M${x! + 13} ${y! + 1} L${x! + 1} ${y! + 13}`} stroke="#a8382a" strokeWidth={0.5} />}
        {i === 5 && <rect x={x} y={y} width={14} height={14} fill="#f4f0e6" />}
      </g>
    ))}
    <Hero x={134} y={62} />
  </>),
};

export { Grass, Dust };
