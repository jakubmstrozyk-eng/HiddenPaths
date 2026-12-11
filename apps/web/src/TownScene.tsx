import type { ReactNode } from 'react';

/** The places in a settlement a hero can walk into. */
export type Spot = 'bar' | 'rooms' | 'table' | 'tavern' | 'smith' | 'yard' | 'market' | 'shop' | 'portal' | 'mystic' | 'castle' | 'board' | 'gate';

export const SPOTS: Record<'inn' | 'village' | 'city', Spot[]> = {
  inn: ['bar', 'table', 'rooms'],
  village: ['tavern', 'board', 'smith', 'yard', 'market', 'shop'],
  city: ['tavern', 'board', 'smith', 'yard', 'market', 'shop', 'mystic', 'portal', 'castle'],
};

export const SPOT_NAME: Record<Spot, { pl: string; en: string }> = {
  bar: { pl: 'Szynk', en: 'The bar' },
  table: { pl: 'Stół podróżnych', en: "Travellers' table" },
  rooms: { pl: 'Pokoje na piętrze', en: 'Rooms upstairs' },
  tavern: { pl: 'Karczma', en: 'Tavern' },
  smith: { pl: 'Kuźnia', en: 'Smithy' },
  yard: { pl: 'Plac ćwiczeń', en: 'Training yard' },
  market: { pl: 'Targ', en: 'Market' },
  shop: { pl: 'Kupiec i zielarz', en: 'Merchant and herbalist' },
  portal: { pl: 'Portal', en: 'Portal' },
  mystic: { pl: 'Wieża Mistyka', en: "The Mystic's tower" },
  castle: { pl: 'Zamek', en: 'Castle' },
  gate: { pl: 'Brama · woźnica', en: 'Gate · the driver' },
  board: { pl: 'Tablica ogłoszeń', en: 'Notice board' },
};

type Pick = { chosen: Spot | null; onPick: (s: Spot) => void };
type Pins = Partial<Record<Spot, [number, number]>>;

const OUT = '#2a1c12';

/** A building or corner of the picture that opens a place when tapped (the label pins do the same). */
function Hot({ spot, chosen, onPick, children }: Pick & { spot: Spot; children: ReactNode }) {
  return <g className={`hot ${chosen === spot ? 'chosen' : ''}`} onClick={() => onPick(spot)}>{children}</g>;
}

/* ---------- Pieces of a town, seen from above and slightly from the south (pseudo-3D) ---------- */

/**
 * The walls under a roof. The roof is lifted by `z` and shifted a little left, so the front and the right
 * side of the house show below it (an oblique view): the shapes read as solid buildings, not flat roofs.
 */
function Walls({ x, y, w, h, z, wc, door = true }: { x: number; y: number; w: number; h: number; z: number; wc: string; door?: boolean }) {
  const dx = z * 0.3;
  const dw = Math.min(5, w * 0.24);
  return (
    <g>
      <polygon points={`${x + 3},${y + h} ${x + w + z * 0.9},${y + h} ${x + w + z * 0.9 + 4},${y + h + 4} ${x - 2},${y + h + 4}`} fill="#000" opacity={0.22} />
      <polygon points={`${x + w},${y + h} ${x + w},${y} ${x + w - dx},${y - z} ${x + w - dx},${y + h - z}`} fill={wc} />
      <polygon points={`${x + w},${y + h} ${x + w},${y} ${x + w - dx},${y - z} ${x + w - dx},${y + h - z}`} fill="#000" opacity={0.34} stroke={OUT} strokeWidth={0.9} strokeLinejoin="round" />
      <polygon points={`${x - dx},${y + h - z} ${x + w - dx},${y + h - z} ${x + w},${y + h} ${x},${y + h}`} fill={wc} stroke={OUT} strokeWidth={0.9} strokeLinejoin="round" />
      <polygon points={`${x - dx},${y + h - z} ${x + w - dx},${y + h - z} ${x + w},${y + h} ${x},${y + h}`} fill="#fff" opacity={0.1} />
      {door && z > 7 && <rect x={x + w / 2 - dw / 2 - dx * 0.2} y={y + h - Math.min(6.5, z - 2)} width={dw} height={Math.min(6.5, z - 2)} fill="#3a2414" stroke={OUT} strokeWidth={0.5} />}
      {door && w > 18 && z > 7 && <rect x={x + w * 0.14 - dx * 0.5} y={y + h - z * 0.78} width={3.4} height={3.4} fill="#f2c968" stroke={OUT} strokeWidth={0.5} />}
      {door && w > 30 && z > 7 && <rect x={x + w * 0.78 - dx * 0.5} y={y + h - z * 0.78} width={3.4} height={3.4} fill="#f2c968" stroke={OUT} strokeWidth={0.5} />}
    </g>
  );
}

/** A gabled house: walls, then the roof lifted above them with light and shaded halves either side of the ridge. */
function Roof({ x, y, w, h, c, v = false, z = 11, wc = '#d6c6a0' }: { x: number; y: number; w: number; h: number; c: string; v?: boolean; z?: number; wc?: string }) {
  const courses = [0.18, 0.34, 0.66, 0.82];
  return (
    <g>
      <Walls x={x} y={y} w={w} h={h} z={z} wc={wc} />
      <g transform={`translate(${-z * 0.3} ${-z})`}>
        <rect x={x} y={y} width={w} height={h} fill={c} />
        {v ? <rect x={x + w / 2} y={y} width={w / 2} height={h} fill="#000" opacity={0.24} /> : <rect x={x} y={y + h / 2} width={w} height={h / 2} fill="#000" opacity={0.24} />}
        {courses.map((f) => (v
          ? <line key={f} x1={x + w * f} y1={y} x2={x + w * f} y2={y + h} stroke="#000" strokeOpacity={0.18} strokeWidth={0.8} />
          : <line key={f} x1={x} y1={y + h * f} x2={x + w} y2={y + h * f} stroke="#000" strokeOpacity={0.18} strokeWidth={0.8} />))}
        {v ? <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#fff" strokeOpacity={0.3} strokeWidth={1.2} /> : <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#fff" strokeOpacity={0.3} strokeWidth={1.2} />}
        <rect x={x} y={y} width={w} height={h} fill="none" stroke={OUT} strokeWidth={1.2} />
      </g>
    </g>
  );
}

/** A hipped roof (wider than tall): four slopes meeting at a short ridge, over its walls. */
function HipRoof({ x, y, w, h, c, z = 12, wc = '#d6c6a0' }: { x: number; y: number; w: number; h: number; c: string; z?: number; wc?: string }) {
  const r1 = x + h / 2, r2 = x + w - h / 2, my = y + h / 2;
  return (
    <g>
      <Walls x={x} y={y} w={w} h={h} z={z} wc={wc} />
      <g transform={`translate(${-z * 0.3} ${-z})`}>
        <polygon points={`${x},${y} ${x + w},${y} ${r2},${my} ${r1},${my}`} fill={c} />
        <polygon points={`${x},${y + h} ${x + w},${y + h} ${r2},${my} ${r1},${my}`} fill={c} />
        <polygon points={`${x},${y + h} ${x + w},${y + h} ${r2},${my} ${r1},${my}`} fill="#000" opacity={0.26} />
        <polygon points={`${x},${y} ${r1},${my} ${x},${y + h}`} fill={c} />
        <polygon points={`${x},${y} ${r1},${my} ${x},${y + h}`} fill="#fff" opacity={0.12} />
        <polygon points={`${x + w},${y} ${r2},${my} ${x + w},${y + h}`} fill={c} />
        <polygon points={`${x + w},${y} ${r2},${my} ${x + w},${y + h}`} fill="#000" opacity={0.38} />
        <path d={`M${x} ${y} L${r1} ${my} L${x} ${y + h} M${x + w} ${y} L${r2} ${my} L${x + w} ${y + h} M${r1} ${my} L${r2} ${my}`} stroke="#fff" strokeOpacity={0.28} strokeWidth={1} fill="none" />
        <rect x={x} y={y} width={w} height={h} fill="none" stroke={OUT} strokeWidth={1.2} />
      </g>
    </g>
  );
}

/** A round tower: a stone cylinder under a cone roof lifted by `z`, with a shaded side. */
function Tower({ cx, cy, r, c, z = 14 }: { cx: number; cy: number; r: number; c: string; z?: number }) {
  const k = r * 0.707;
  const ty = cy - z;
  return (
    <g>
      <ellipse cx={cx + z * 0.5} cy={cy + 3} rx={r + z * 0.5} ry={r * 0.6} fill="#000" opacity={0.25} />
      <rect x={cx - r} y={ty} width={r * 2} height={z} fill="#a49d8c" />
      <rect x={cx} y={ty} width={r} height={z} fill="#000" opacity={0.3} />
      <circle cx={cx} cy={cy} r={r} fill="#a49d8c" />
      <circle cx={cx} cy={cy} r={r} fill="#000" opacity={0.3} />
      <path d={`M${cx - r} ${ty} V${cy} A${r} ${r} 0 0 0 ${cx + r} ${cy} V${ty}`} fill="none" stroke={OUT} strokeWidth={1} />
      <rect x={cx - 1.4} y={cy - 5} width={2.8} height={5} fill="#2a1c12" />
      <circle cx={cx} cy={ty} r={r} fill={c} />
      <path d={`M${cx - k} ${ty + k} A${r} ${r} 0 0 0 ${cx + k} ${ty - k} Z`} fill="#000" opacity={0.28} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1={cx} y1={ty} x2={cx + r * Math.cos((a * Math.PI) / 180)} y2={ty + r * Math.sin((a * Math.PI) / 180)} stroke="#000" strokeOpacity={0.2} strokeWidth={0.8} />
      ))}
      <circle cx={cx} cy={ty} r={r} fill="none" stroke={OUT} strokeWidth={1.2} />
      <circle cx={cx} cy={ty} r={1.6} fill={OUT} />
    </g>
  );
}

/** A tree seen from the side-above: trunk, a ground shadow and a lifted crown. */
const Tree = ({ x, y, r = 7, c = '#3f6a32' }: { x: number; y: number; r?: number; c?: string }) => (
  <g>
    <ellipse cx={x + r * 0.7} cy={y + r * 0.5} rx={r * 1.1} ry={r * 0.5} fill="#000" opacity={0.25} />
    <rect x={x - r * 0.18} y={y - r * 0.2} width={r * 0.36} height={r * 0.9} fill="#5a3a22" />
    <circle cx={x} cy={y - r * 0.8} r={r} fill={c} stroke="#24401c" strokeWidth={0.8} />
    <circle cx={x + r * 0.35} cy={y - r * 0.5} r={r * 0.6} fill="#000" opacity={0.16} />
    <circle cx={x - r * 0.3} cy={y - r * 1.1} r={r * 0.5} fill="#fff" opacity={0.14} />
  </g>
);

/** A chimney standing on a roof that is lifted by `z`. */
const Chimney = ({ x, y, z = 12 }: { x: number; y: number; z?: number }) => (
  <g transform={`translate(${-z * 0.3} ${-z})`}>
    <rect x={x} y={y - 3} width={6} height={9} fill="#6a5a50" stroke={OUT} strokeWidth={0.8} /><rect x={x + 3} y={y - 3} width={3} height={9} fill="#000" opacity={0.3} />
    <rect x={x - 0.6} y={y - 4} width={7.2} height={2.6} fill="#8a7a70" stroke={OUT} strokeWidth={0.6} /><rect x={x + 1.5} y={y - 3.6} width={3} height={1.6} fill="#1a120c" />
  </g>
);

/** A market stall from above: a striped awning. */
function Stall({ x, y, a, b }: { x: number; y: number; a: string; b: string }) {
  return (
    <g>
      <polygon points={`${x + 2},${y + 11} ${x + 24},${y + 11} ${x + 26},${y + 15} ${x},${y + 15}`} fill="#000" opacity={0.22} />
      <rect x={x + 1} y={y + 5} width={16} height={7} fill="#7a4a22" stroke={OUT} strokeWidth={0.7} />
      <rect x={x + 3} y={y + 6} width={4} height={3} fill={b} /><rect x={x + 9} y={y + 6} width={5} height={3} fill={a} opacity={0.8} />
      <g transform="translate(-1.5 -6)">
        <rect x={x} y={y} width={18} height={11} fill={a} stroke={OUT} strokeWidth={0.8} />
        {[3, 9, 15].map((d) => <rect key={d} x={x + d} y={y} width={3} height={11} fill={b} />)}
        <rect x={x} y={y + 8} width={18} height={3} fill="#000" opacity={0.2} />
        <rect x={x} y={y} width={18} height={11} fill="none" stroke={OUT} strokeWidth={0.8} />
      </g>
    </g>
  );
}

/** A notice board from above: a small shingled roof over the board, with papers peeking out. */
function Board({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 1} y={y + 8} width={5} height={4} fill="#f4ecd8" transform={`rotate(-8 ${x} ${y + 8})`} />
      <rect x={x + 9} y={y + 8} width={5} height={5} fill="#efe3c4" />
      <Roof x={x - 3} y={y} w={22} h={9} c="#6b4a2a" z={7} wc="#8a6a42" />
    </g>
  );
}

/** A tilled field: a patch of furrows. */
function Field({ x, y, w, h, c, rot = 0 }: { x: number; y: number; w: number; h: number; c: string; rot?: number }) {
  return (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} fill={c} stroke="#5b6a34" strokeWidth={0.8} />
      {Array.from({ length: Math.floor(h / 5) }, (_, i) => <line key={i} x1={x + 2} y1={y + 3 + i * 5} x2={x + w - 2} y2={y + 3 + i * 5} stroke="#000" strokeOpacity={0.14} strokeWidth={1} />)}
    </g>
  );
}

const Grass = ({ pts }: { pts: number[][] }) => (
  <g stroke="#4d6a33" strokeWidth={0.9} strokeLinecap="round" opacity={0.6}>
    {pts.map(([x, y]) => <path key={`${x}-${y}`} d={`M${x! - 2} ${y} l1 -3 M${x} ${y} l0 -4 M${x! + 2} ${y} l-1 -3`} />)}
  </g>
);

/* ---------- The city ---------- */

const CITY_W = 420, CITY_H = 360;
const CITY_WALL = '34,78 110,34 300,34 362,78 372,250 318,330 100,330 40,250';
const CITY_PINS: Pins = {
  gate: [209, 316], castle: [209, 128], portal: [88, 78], mystic: [332, 84], yard: [93, 140], board: [296, 152],
  shop: [335, 186], market: [209, 248], tavern: [138, 250], smith: [276, 252],
};

function City({ chosen, onPick, extra }: Pick & { extra?: Spot[] }) {
  const p = { chosen, onPick };
  const houses: [number, number, number, number, string, boolean?][] = [
    [120, 58, 22, 16, '#8a4a32'], [118, 80, 18, 24, '#7a5a3a', true], [280, 58, 22, 16, '#7a4030'], [288, 82, 16, 22, '#8a5a3a', true],
    [178, 132, 20, 30, '#8a4a32', true], [222, 128, 18, 22, '#7a5a3a', true], [140, 176, 20, 22, '#8a5a3a', true], [140, 210, 22, 20, '#7a4030'],
    [52, 214, 24, 16, '#8a4a32'], [80, 216, 20, 26, '#7a5a3a', true], [54, 236, 20, 14, '#7a4030'], [70, 268, 24, 18, '#8a5a3a'],
    [96, 296, 18, 24, '#7a4030', true], [310, 278, 22, 16, '#8a4a32'], [316, 154, 24, 16, '#7a4030'], [270, 210, 22, 30, '#7a5a3a', true],
    [178, 286, 18, 26, '#8a5a3a', true], [236, 286, 18, 22, '#7a4030', true],
  ];
  houses.sort((a, b) => a[1] + a[3] - (b[1] + b[3]));
  return (
    <>
      <defs>
        <pattern id="tm-cobble" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#c9b690" />
          <circle cx="2" cy="2" r="1.6" fill="#b6a07a" /><circle cx="6" cy="6" r="1.6" fill="#b6a07a" />
        </pattern>
      </defs>
      <rect width={CITY_W} height={CITY_H} fill="#6e8c4c" />
      {extra?.includes('gate') && (
        <Hot spot="gate" {...p}>
          {/* The driver's cart waiting at the south gate: the end of the escort. */}
          <rect x={186} y={326} width={46} height={22} rx={3} fill="#8a6a3a" stroke={OUT} strokeWidth={1.2} />
          <path d="M186 337 h46 M209 326 v22" stroke="#5a4020" />
          <circle cx={192} cy={349} r={6} fill="#4a3320" stroke={OUT} /><circle cx={226} cy={349} r={6} fill="#4a3320" stroke={OUT} />
        </Hot>
      )}
      <Field x={0} y={292} w={70} h={30} c="#b5a556" rot={-6} />
      <Field x={8} y={326} w={72} h={34} c="#8fa04c" rot={-6} />
      <Field x={0} y={0} w={60} h={40} c="#9eaa52" rot={8} />
      {[[16, 60], [24, 110], [14, 150], [70, 14], [150, 12], [270, 12], [345, 18], [20, 190]].map(([x, y]) => <Tree key={`${x}-${y}`} x={x!} y={y!} r={8} />)}
      {/* River with a bridge to the east gate road */}
      <path d="M408 0 C396 90 412 170 400 240 S374 330 384 360" fill="none" stroke="#3f6e94" strokeWidth={18} />
      <path d="M408 0 C396 90 412 170 400 240 S374 330 384 360" fill="none" stroke="#5f93ba" strokeWidth={9} />
      {/* Roads leaving the gates */}
      <path d="M209 330 L209 360 M37 196 L0 192" stroke="#8a7656" strokeWidth={15} fill="none" />
      <path d="M209 330 L209 360 M37 196 L0 192" stroke="#c2a879" strokeWidth={11} fill="none" />
      {/* Inside the walls */}
      <polygon points={CITY_WALL} fill="#93a26a" />
      <Grass pts={[[60, 110], [140, 120], [300, 120], [350, 230], [70, 300], [250, 320], [160, 260], [120, 150]]} />
      <g stroke="#8a7656" strokeWidth={17} strokeLinecap="round" fill="none">
        <path d="M209 330 L209 108 M37 200 L368 200" />
        <path d="M209 200 L118 128 M209 200 L306 128 M209 270 L120 300 M209 270 L300 300" strokeWidth={10} />
      </g>
      <g stroke="url(#tm-cobble)" strokeWidth={13} strokeLinecap="round" fill="none">
        <path d="M209 330 L209 108 M37 200 L368 200" />
        <path d="M209 200 L118 128 M209 200 L306 128 M209 270 L120 300 M209 270 L300 300" strokeWidth={7} />
      </g>
      {houses.map(([x, y, w, h, c, v]) => <Roof key={`${x}-${y}`} x={x} y={y} w={w} h={h} c={c} v={v} />)}
      <Chimney x={126} y={60} z={11} /><Chimney x={226} y={134} z={11} /><Chimney x={58} y={216} z={11} />
      {[[156, 260], [70, 196], [356, 214], [340, 300], [250, 120], [168, 116]].map(([x, y]) => <Tree key={`${x}-${y}`} x={x!} y={y!} r={6} />)}

      {/* City wall with towers and the south gate */}
      <polygon points={CITY_WALL} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={10} strokeLinejoin="round" transform="translate(4 9)" />
      <polygon points={CITY_WALL} fill="none" stroke="#6f6a5e" strokeWidth={10} strokeLinejoin="round" transform="translate(0 7)" />
      <polygon points={CITY_WALL} fill="none" stroke="#5a554c" strokeWidth={10} strokeLinejoin="round" />
      <polygon points={CITY_WALL} fill="none" stroke="#b4ad9c" strokeWidth={6} strokeLinejoin="round" />
      <polygon points={CITY_WALL} fill="none" stroke="#7a7466" strokeWidth={1} strokeDasharray="3 3" strokeLinejoin="round" />
      {CITY_WALL.split(' ').map((pt) => { const [x, y] = pt.split(',').map(Number); return <Tower key={pt} cx={x!} cy={y!} r={10} c="#5f6474" z={13} />; })}
      <rect x={196} y={322} width={26} height={16} fill="#7a7466" stroke={OUT} strokeWidth={1.2} />
      <Tower cx={192} cy={330} r={8} c="#5f6474" z={15} /><Tower cx={226} cy={330} r={8} c="#5f6474" z={15} />
      <rect x={203} y={322} width={12} height={16} fill="#3a2a1a" />
      <rect x={30} y={192} width={14} height={16} fill="#3a2a1a" stroke={OUT} />

      {/* Castle */}
      <Hot spot="castle" {...p}>
        <rect x={146} y={40} width={126} height={76} fill="#7d7a70" stroke={OUT} strokeWidth={1.5} />
        <rect x={152} y={46} width={114} height={64} fill="#b0a68e" />
        <rect x={152} y={46} width={114} height={64} fill="url(#tm-cobble)" opacity={0.6} />
        <HipRoof x={176} y={60} w={66} h={40} c="#59607a" z={20} wc="#bdb49a" />
        
        <Tower cx={146} cy={40} r={11} c="#4b5068" z={20} /><Tower cx={272} cy={40} r={11} c="#4b5068" z={20} />
        <Tower cx={146} cy={116} r={11} c="#4b5068" z={20} /><Tower cx={272} cy={116} r={11} c="#4b5068" z={20} />
        <rect x={198} y={108} width={22} height={12} fill="#6a675e" stroke={OUT} />
        <line x1={209} y1={56} x2={209} y2={34} stroke={OUT} strokeWidth={1.2} />
        <path d="M209 34 L222 37 L209 40 Z" fill="#d8b040" stroke={OUT} strokeWidth={0.6} />
        <Tree x={162} y={100} r={5} /><Tree x={256} y={100} r={5} />
      </Hot>

      {/* Portal: standing stones around a violet pool */}
      <Hot spot="portal" {...p}>
        <circle cx={88} cy={108} r={20} fill="#c9bd9c" stroke="#8a7656" strokeWidth={1.5} />
        <circle cx={88} cy={108} r={10} fill="#241640" stroke="#9b87ff" strokeWidth={2.5} />
        <circle cx={88} cy={108} r={5} fill="#b9a8ff" opacity={0.55} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const x = 88 + 15.5 * Math.cos((a * Math.PI) / 180), y = 108 + 15.5 * Math.sin((a * Math.PI) / 180);
          return <g key={a}><rect x={x - 1.5} y={y - 0.5} width={5} height={5} fill="#000" opacity={0.3} /><rect x={x - 2.5} y={y - 2.5} width={5} height={5} fill="#8d8a80" stroke={OUT} strokeWidth={0.8} /></g>;
        })}
      </Hot>

      {/* The Mystic's tower in its walled garden */}
      <Hot spot="mystic" {...p}>
        <circle cx={332} cy={118} r={24} fill="#7d9a5a" stroke="#5a554c" strokeWidth={2.5} />
        {[[314, 104], [350, 104], [316, 134], [348, 134]].map(([x, y]) => <Tree key={`${x}`} x={x!} y={y!} r={4} c="#4a6a3a" />)}
        <Tower cx={332} cy={124} r={13} c="#5b3c8c" z={30} />
        <circle cx={332} cy={118} r={3} fill="#ffe08a" stroke={OUT} strokeWidth={0.6} />
      </Hot>

      {/* Training yard */}
      <Hot spot="yard" {...p}>
        <rect x={56} y={150} width={72} height={38} fill="#d4bb84" stroke="#6b4a2a" strokeWidth={2} strokeDasharray="4 2" />
        {[[72, 166], [92, 172], [112, 164]].map(([x, y]) => (
          <g key={x} stroke="#5a3418" strokeWidth={2.4} strokeLinecap="round"><line x1={x! - 5} y1={y} x2={x! + 5} y2={y} /><line x1={x} y1={y! - 5} x2={x} y2={y! + 5} /></g>
        ))}
        <circle cx={118} cy={180} r={4.5} fill="#e8d8a0" stroke="#8a2a1a" strokeWidth={1.5} /><circle cx={118} cy={180} r={1.5} fill="#8a2a1a" />
        <rect x={60} y={178} width={14} height={6} fill="#8a5a32" stroke={OUT} strokeWidth={0.6} />
      </Hot>

      {/* Market square with stalls and a well */}
      <Hot spot="market" {...p}>
        <rect x={164} y={174} width={90} height={60} rx={6} fill="url(#tm-cobble)" stroke="#8a7656" strokeWidth={1.5} />
        <Stall x={170} y={180} a="#b8402e" b="#efe3c4" /><Stall x={230} y={180} a="#2f6aa8" b="#efe3c4" />
        <Stall x={170} y={218} a="#d8a83a" b="#8a4a20" /><Stall x={230} y={218} a="#4a8a3a" b="#efe3c4" />
        <circle cx={209} cy={204} r={7} fill="#8d8a80" stroke={OUT} strokeWidth={1} /><circle cx={209} cy={204} r={4} fill="#3f6e94" />
      </Hot>

      <Hot spot="board" {...p}><Board x={246} y={162} /></Hot>

      {/* Merchant and herbalist: a green-roofed house with herb beds */}
      <Hot spot="shop" {...p}>
        <HipRoof x={312} y={212} w={46} h={28} c="#4f7a45" />
        <rect x={312} y={246} width={46} height={18} fill="#6a4a2a" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={315} y={248 + i * 4} width={40} height={2.4} fill={i % 2 ? '#9ac36a' : '#6aa04a'} />)}
        <Chimney x={344} y={216} />
      </Hot>

      {/* Tavern: an L-shaped house with a beer garden */}
      <Hot spot="tavern" {...p}>
        <rect x={136} y={290} width={40} height={26} fill="#a08a5a" />
        {[[144, 298], [162, 306], [148, 310]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={10} height={5} fill="#7a4a22" stroke={OUT} strokeWidth={0.6} />)}
        <HipRoof x={108} y={262} w={66} h={28} c="#9a3e26" />
        <Roof x={108} y={290} w={24} h={26} c="#9a3e26" v />
        <Chimney x={116} y={266} />
        {[[180, 270], [180, 280]].map(([x, y]) => <circle key={y} cx={x} cy={y} r={4} fill="#8a5a32" stroke={OUT} strokeWidth={0.8} />)}
        <circle cx={176} cy={296} r={3.5} fill="#d8b040" stroke={OUT} strokeWidth={0.8} />
      </Hot>

      {/* Smithy: slate roof, chimney smoke, forge yard with an anvil */}
      <Hot spot="smith" {...p}>
        <rect x={250} y={294} width={50} height={22} fill="#7a6a56" />
        <circle cx={262} cy={305} r={6} fill="#ff8a3a" opacity={0.35} /><circle cx={262} cy={305} r={3} fill="#ffb050" />
        <path d="M280 302 h12 l-3 4 h-6 Z" fill="#3a3a44" stroke={OUT} strokeWidth={0.6} />
        <rect x={286} y={308} width={10} height={6} fill="#2a2a30" />
        <Roof x={250} y={266} w={50} h={28} c="#4a4d57" wc="#9a9486" />
        <Chimney x={288} y={270} />
        <circle cx={296} cy={262} r={4} fill="#d8d8d8" opacity={0.5} /><circle cx={302} cy={256} r={3} fill="#d8d8d8" opacity={0.35} />
      </Hot>
    </>
  );
}

/* ---------- The village ---------- */

const VIL_W = 420, VIL_H = 360;
const VIL_PINS: Pins = {
  tavern: [150, 100], board: [262, 172], market: [206, 250], smith: [316, 244], yard: [104, 226], shop: [300, 90],
};

function Village({ chosen, onPick }: Pick) {
  const p = { chosen, onPick };
  const huts: [number, number, number, number, boolean?][] = [
    [88, 150, 22, 16], [52, 176, 18, 24, true], [252, 228, 20, 16], [150, 246, 16, 22, true], [126, 296, 24, 16],
    [236, 286, 18, 24, true], [340, 140, 24, 16], [262, 136, 16, 22, true], [196, 120, 22, 16], [350, 262, 18, 22, true],
  ];
  huts.sort((a, b) => a[1] + a[3] - (b[1] + b[3]));
  return (
    <>
      <rect width={VIL_W} height={VIL_H} fill="#7a9a52" />
      <Field x={0} y={0} w={110} h={56} c="#c4b25c" rot={-4} />
      <Field x={10} y={58} w={70} h={42} c="#98ac54" rot={-4} />
      <Field x={300} y={0} w={120} h={50} c="#a8b45a" rot={5} />
      <Field x={340} y={52} w={80} h={36} c="#c9b660" rot={5} />
      <Field x={0} y={290} w={90} h={36} c="#b4a456" rot={6} />
      <Field x={0} y={330} w={100} h={30} c="#93a650" rot={6} />
      <Grass pts={[[130, 70], [230, 60], [60, 260], [180, 330], [300, 320], [390, 200], [30, 140], [270, 200]]} />
      {/* Pond with reeds */}
      <ellipse cx={372} cy={312} rx={38} ry={24} fill="#3f6e94" stroke="#2f5674" strokeWidth={1.5} />
      <ellipse cx={366} cy={308} rx={24} ry={12} fill="#5f93ba" />
      <g stroke="#4d6a33" strokeWidth={1.2} strokeLinecap="round">{[[338, 296], [342, 330], [404, 300], [400, 328]].map(([x, y]) => <path key={x} d={`M${x} ${y} l-2 -6 M${x} ${y} l2 -6 M${x} ${y} l0 -7`} />)}</g>
      {/* Dirt roads */}
      <g fill="none" strokeLinecap="round">
        <path d="M0 220 Q110 200 206 198 T420 168 M214 196 Q226 100 236 0 M200 202 Q196 290 186 360" stroke="#9a8256" strokeWidth={15} />
        <path d="M0 220 Q110 200 206 198 T420 168 M214 196 Q226 100 236 0 M200 202 Q196 290 186 360" stroke="#cdb183" strokeWidth={11} />
      </g>
      {/* Village green */}
      <ellipse cx={208} cy={206} rx={50} ry={32} fill="#93b466" stroke="#6a8a42" strokeWidth={1} />
      {huts.map(([x, y, w, h, v]) => <Roof key={`${x}-${y}`} x={x} y={y} w={w} h={h} c="#c9a55a" v={v} wc="#cdb98a" />)}
      {[[30, 120], [44, 106], [60, 124], [390, 112], [404, 130], [380, 216], [120, 340], [290, 300], [176, 160], [244, 160], [100, 272], [322, 196]].map(([x, y]) => <Tree key={`${x}-${y}`} x={x!} y={y!} r={8} />)}
      {/* Fence lines */}
      <path d="M40 160 L40 210 M150 280 L220 340" stroke="#6b4a2a" strokeWidth={1.5} strokeDasharray="4 2" fill="none" />

      <Hot spot="tavern" {...p}>
        <rect x={160} y={150} width={28} height={16} fill="#a08a5a" />
        <rect x={166} y={154} width={9} height={5} fill="#7a4a22" stroke={OUT} strokeWidth={0.6} />
        <HipRoof x={116} y={114} w={66} h={34} c="#9a3e26" />
        <Chimney x={124} y={118} />
        <circle cx={186} cy={140} r={4} fill="#8a5a32" stroke={OUT} strokeWidth={0.8} />
        <circle cx={152} cy={154} r={3.5} fill="#d8b040" stroke={OUT} strokeWidth={0.8} />
      </Hot>
      <Hot spot="board" {...p}><Board x={232} y={182} /></Hot>
      <Hot spot="market" {...p}>
        <Stall x={172} y={210} a="#b8402e" b="#efe3c4" /><Stall x={196} y={220} a="#d8a83a" b="#8a4a20" /><Stall x={222} y={210} a="#2f6aa8" b="#efe3c4" />
        <circle cx={204} cy={196} r={6} fill="#8d8a80" stroke={OUT} strokeWidth={1} /><circle cx={204} cy={196} r={3.4} fill="#3f6e94" />
      </Hot>
      <Hot spot="smith" {...p}>
        <rect x={292} y={226} width={42} height={8} fill="#7a6a56" />
        <circle cx={300} cy={230} r={3} fill="#ffb050" />
        <Roof x={292} y={198} w={44} h={28} c="#4a4d57" wc="#9a9486" />
        <Chimney x={322} y={202} />
        <circle cx={330} cy={194} r={4} fill="#d8d8d8" opacity={0.5} /><circle cx={336} cy={188} r={3} fill="#d8d8d8" opacity={0.35} />
      </Hot>
      <Hot spot="yard" {...p}>
        <rect x={70} y={238} width={70} height={40} fill="#d4bb84" stroke="#6b4a2a" strokeWidth={2} strokeDasharray="4 2" />
        {[[88, 256], [112, 262]].map(([x, y]) => (
          <g key={x} stroke="#5a3418" strokeWidth={2.4} strokeLinecap="round"><line x1={x! - 5} y1={y} x2={x! + 5} y2={y} /><line x1={x} y1={y! - 5} x2={x} y2={y! + 5} /></g>
        ))}
        <circle cx={130} cy={250} r={4.5} fill="#e8d8a0" stroke="#8a2a1a" strokeWidth={1.5} /><circle cx={130} cy={250} r={1.5} fill="#8a2a1a" />
      </Hot>
      <Hot spot="shop" {...p}>
        <HipRoof x={270} y={102} w={42} h={26} c="#4f7a45" />
        <rect x={316} y={104} width={20} height={24} fill="#6a4a2a" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={318} y={106 + i * 4.4} width={16} height={2.6} fill={i % 2 ? '#9ac36a' : '#6aa04a'} />)}
        <Chimney x={300} y={106} />
      </Hot>
    </>
  );
}

/* ---------- The inn from inside ---------- */

const INN_W = 480, INN_H = 300;
const INN_PINS: Pins = { bar: [92, 22], table: [286, 284], rooms: [404, 126] };

/** A traveller sitting behind the table: head, body and a hint of what makes them who they are. */
function Traveller({ x, kind }: { x: number; kind: 'hood' | 'dwarf' | 'elf' }) {
  const body = kind === 'hood' ? '#3f5a3a' : kind === 'dwarf' ? '#7a3a2a' : '#3a4a7a';
  return (
    <g>
      <path d={`M${x - 17} 236 Q${x - 16} 204 ${x} 202 Q${x + 16} 204 ${x + 17} 236 Z`} fill={body} stroke={OUT} strokeWidth={1.2} />
      <circle cx={x} cy={190} r={12} fill="#e0b088" stroke={OUT} strokeWidth={1.2} />
      {kind === 'hood' && <path d={`M${x - 15} 196 Q${x - 16} 172 ${x} 170 Q${x + 16} 172 ${x + 15} 196 Q${x + 10} 184 ${x} 184 Q${x - 10} 184 ${x - 15} 196 Z`} fill="#2f4a2c" stroke={OUT} strokeWidth={1.2} />}
      {kind === 'dwarf' && <>
        <path d={`M${x - 11} 192 Q${x} 222 ${x + 11} 192 Q${x} 198 ${x - 11} 192 Z`} fill="#b0602a" stroke={OUT} strokeWidth={1} />
        <path d={`M${x - 12} 186 Q${x} 170 ${x + 12} 186 Z`} fill="#6a6a74" stroke={OUT} strokeWidth={1} />
      </>}
      {kind === 'elf' && <path d={`M${x - 13} 200 Q${x - 15} 176 ${x} 177 Q${x + 15} 176 ${x + 13} 200 L${x + 9} 186 Q${x} 182 ${x - 9} 186 Z`} fill="#e8d27a" stroke={OUT} strokeWidth={1} />}
      <path d={`M${x + 2} 218 Q${x + 16} 214 ${x + 17} 236 L${x + 5} 236 Z`} fill="#000" opacity={0.2} />
      <path d={`M${x - 16} 232 L${x + 16} 232`} stroke={OUT} strokeOpacity={0.45} strokeWidth={2} />
      <rect x={x - 3} y={229.6} width={6} height={5} rx={1} fill="#e2b23a" stroke={OUT} strokeWidth={0.8} />
      <path d={`M${x + 4} 180 Q${x + 12} 188 ${x + 6} 200 Q${x + 9} 188 ${x + 4} 180 Z`} fill="#000" opacity={0.14} />
      <path d={`M${x - 7} 187 L${x - 2} 188 M${x + 7} 187 L${x + 2} 188`} stroke={OUT} strokeWidth={1.1} strokeLinecap="round" />
      <path d={`M${x} 192 L${x - 1.6} 196 L${x + 1.4} 196`} fill="none" stroke={OUT} strokeOpacity={0.5} strokeWidth={0.9} strokeLinejoin="round" />
      <path d={`M${x - 3} 199 Q${x} 201 ${x + 3} 199`} fill="none" stroke={OUT} strokeWidth={1} strokeLinecap="round" />
      <circle cx={x - 4} cy={191} r={1.5} fill={OUT} /><circle cx={x + 4} cy={191} r={1.5} fill={OUT} />
      <circle cx={x - 4.5} cy={190.4} r={0.5} fill="#fff" /><circle cx={x + 3.5} cy={190.4} r={0.5} fill="#fff" />
    </g>
  );
}

const Mug = ({ x, y }: { x: number; y: number }) => (
  <g>
    <path d={`M${x + 8} ${y + 3} q5 0 5 4 q0 4 -5 4`} fill="none" stroke="#5a3418" strokeWidth={1.6} />
    <rect x={x} y={y} width={9} height={12} rx={1} fill="#8a5a32" stroke={OUT} strokeWidth={1} />
    <rect x={x} y={y + 3} width={9} height={1.4} fill="#c8a060" /><rect x={x} y={y + 8} width={9} height={1.4} fill="#c8a060" />
    <ellipse cx={x + 4.5} cy={y} rx={5.5} ry={2.4} fill="#fff6dc" />
  </g>
);

/** A barrel lying on its side, head towards us, with a tap. */
const Barrel = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#7a4a22" stroke={OUT} strokeWidth={1.5} />
    <circle cx={x} cy={y} r={r * 0.78} fill="none" stroke="#3a2414" strokeWidth={2} />
    {[-0.4, 0, 0.4].map((f) => <line key={f} x1={x + f * r} y1={y - r * 0.74} x2={x + f * r} y2={y + r * 0.74} stroke="#5a3418" strokeWidth={0.8} />)}
    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.25} fill="#fff" opacity={0.08} />
    <rect x={x - 2} y={y + r * 0.35} width={4} height={6} fill="#b08a3a" stroke={OUT} strokeWidth={0.6} />
  </g>
);

function Lantern({ x, len }: { x: number; len: number }) {
  return (
    <g>
      <circle cx={x} cy={len + 10} r={34} fill="url(#inn-lamp)" />
      <line x1={x} y1={0} x2={x} y2={len} stroke="#1a120c" strokeWidth={1.2} />
      <path d={`M${x - 7} ${len} h14 l-2 18 h-10 Z`} fill="#ffd77a" stroke="#2a1a0c" strokeWidth={1.5} />
      <line x1={x} y1={len} x2={x} y2={len + 18} stroke="#2a1a0c" strokeWidth={1} />
      <path d={`M${x - 9} ${len} h18 l-9 -6 Z`} fill="#2a1a0c" />
    </g>
  );
}

function Inn({ chosen, onPick }: Pick) {
  const p = { chosen, onPick };
  const vp = (x: number) => 240 + (x - 240) * 0.39; // floor planks run towards the back wall
  return (
    <>
      <defs>
        <radialGradient id="inn-fire" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffb050" stopOpacity={0.5} /><stop offset="1" stopColor="#ffb050" stopOpacity={0} /></radialGradient>
        <radialGradient id="inn-lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd77a" stopOpacity={0.35} /><stop offset="1" stopColor="#ffd77a" stopOpacity={0} /></radialGradient>
        <linearGradient id="inn-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3e2716" /><stop offset="1" stopColor="#6a4428" /></linearGradient>
        <linearGradient id="inn-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c2448" /><stop offset="1" stopColor="#3a4a7a" /></linearGradient>
      </defs>
      {/* Back wall: planks, timber frame, ceiling beams */}
      <rect width={INN_W} height={192} fill="url(#inn-wall)" />
      {Array.from({ length: 21 }, (_, i) => <line key={i} x1={i * 24} y1={20} x2={i * 24} y2={192} stroke="#2a190e" strokeWidth={1} opacity={0.6} />)}
      <rect width={INN_W} height={20} fill="#24160c" />
      {[60, 180, 300, 420].map((x) => <rect key={x} x={x - 14} y={0} width={28} height={20} fill="#3a2414" stroke="#1a0e06" />)}
      <rect y={20} width={INN_W} height={8} fill="#3a2414" />
      {[176, 330].map((x) => <rect key={x} x={x} y={28} width={10} height={164} fill="#3a2414" />)}
      {/* Window with the night outside */}
      <rect x={344} y={44} width={50} height={56} fill="url(#inn-night)" stroke="#2a1a0c" strokeWidth={4} />
      <circle cx={380} cy={60} r={8} fill="#f4ecd0" /><circle cx={384} cy={57} r={7} fill="#2a3460" />
      {[[356, 54], [366, 80], [388, 88]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={0.9} fill="#fff" />)}
      <path d="M344 72 H394 M369 44 V100" stroke="#2a1a0c" strokeWidth={3} />
      <rect x={340} y={100} width={58} height={6} fill="#5a3a22" stroke="#2a1a0c" />
      <rect x={350} y={92} width={8} height={8} fill="#8a3a2a" /><path d="M352 92 q2 -6 4 0" fill="#5a9a4a" />
      {/* Fireplace */}
      <circle cx={256} cy={190} r={120} fill="url(#inn-fire)" />
      <rect x={206} y={96} width={100} height={96} fill="#7a7266" stroke="#2a1a0c" strokeWidth={2} />
      {[0, 1, 2, 3, 4].map((r) => Array.from({ length: 5 }, (_, c) => (
        <rect key={`${r}-${c}`} x={208 + c * 20 + (r % 2 ? 10 : 0)} y={98 + r * 18} width={r % 2 && c === 4 ? 8 : 18} height={16} rx={2} fill={(r + c) % 3 ? '#8a8276' : '#968e80'} stroke="#5a544a" strokeWidth={0.8} />
      )))}
      <path d="M224 192 L224 140 Q256 114 288 140 L288 192 Z" fill="#1a0d06" stroke="#3a3228" strokeWidth={3} />
      <rect x={232} y={180} width={48} height={7} rx={3} fill="#5a3418" transform="rotate(-6 256 183)" />
      <rect x={234} y={182} width={44} height={6} rx={3} fill="#6a4226" transform="rotate(8 256 185)" />
      <path d="M236 184 Q240 160 248 168 Q252 146 258 164 Q266 150 268 170 Q276 164 276 184 Z" fill="#ff7a2a" />
      <path d="M244 184 Q248 170 252 174 Q256 160 260 174 Q266 168 268 184 Z" fill="#ffd257" />
      <path d="M256 130 v22" stroke="#1a120c" strokeWidth={1.2} />
      <path d="M244 152 h24 q0 14 -12 14 q-12 0 -12 -14 Z" fill="#2a2a30" stroke="#0e0e12" strokeWidth={1} />
      <rect x={198} y={88} width={116} height={9} fill="#5a3418" stroke="#2a1a0c" strokeWidth={1.5} />
      <rect x={210} y={78} width={4} height={10} fill="#efe3c4" /><path d="M212 72 q2 3 0 6 q-2 -3 0 -6" fill="#ffd257" />
      <rect x={296} y={80} width={4} height={8} fill="#efe3c4" /><path d="M298 74 q2 3 0 6 q-2 -3 0 -6" fill="#ffd257" />
      <path d="M244 88 l4 -10 h16 l4 10 Z" fill="#8a6a3a" stroke="#2a1a0c" />
      {/* Shield and crossed swords over the mantel */}
      <path d="M244 40 L274 72 M268 40 L238 72" stroke="#b8b8c0" strokeWidth={3} strokeLinecap="round" />
      <path d="M244 46 h24 v12 q0 12 -12 16 q-12 -4 -12 -16 Z" fill="#7a2a1a" stroke="#d8b040" strokeWidth={2} />
      <path d="M256 50 v18 M248 58 h16" stroke="#d8b040" strokeWidth={2} />
      {/* Floor */}
      <rect y={192} width={INN_W} height={108} fill="#5e3c22" />
      {[-360, -270, -180, -90, 0, 90, 180, 270, 360, 450, 540, 630, 720, 810].map((x) => <line key={x} x1={vp(x)} y1={192} x2={x} y2={300} stroke="#3e2614" strokeWidth={1.2} />)}
      {[204, 222, 248, 282].map((y) => <line key={y} x1={0} y1={y} x2={INN_W} y2={y} stroke="#7a5232" strokeWidth={0.8} opacity={0.6} />)}
      <ellipse cx={256} cy={206} rx={90} ry={14} fill="#ffb050" opacity={0.18} />
      <rect y={190} width={INN_W} height={4} fill="#2a190e" />
      {/* Sleeping dog by the fire */}
      <ellipse cx={196} cy={206} rx={20} ry={8} fill="#8a6a46" stroke={OUT} strokeWidth={1} />
      <circle cx={180} cy={202} r={7} fill="#8a6a46" stroke={OUT} strokeWidth={1} />
      <path d="M176 198 q-4 4 -1 8" fill="#6a4a2a" /><path d="M178 202 h4" stroke={OUT} strokeWidth={1} />
      <Lantern x={130} len={34} /><Lantern x={396} len={22} />

      {/* The bar: shelves of bottles, barrels with taps, the innkeeper behind the counter */}
      <Hot spot="bar" {...p}>
        {[52, 86].map((y) => <rect key={y} x={66} y={y} width={104} height={5} fill="#5a3418" stroke="#2a1a0c" />)}
        {[[72, '#3a7a4a', 16], [82, '#7a2a3a', 18], [92, '#c8a040', 14], [104, '#3a5a8a', 18], [116, '#6a3a7a', 15], [128, '#3a7a4a', 17], [140, '#a05a2a', 14], [152, '#7a2a3a', 18]].map(([x, c, h]) => (
          <g key={Number(x)}><rect x={Number(x)} y={52 - Number(h)} width={7} height={Number(h)} rx={2} fill={String(c)} stroke="#1a0e06" strokeWidth={0.8} /><rect x={Number(x) + 2} y={52 - Number(h) - 5} width={3} height={6} fill={String(c)} stroke="#1a0e06" strokeWidth={0.6} /><rect x={Number(x) + 1.5} y={52 - Number(h) + 3} width={1.5} height={Number(h) - 6} fill="#fff" opacity={0.25} /></g>
        ))}
        {[70, 84, 98, 112, 128, 144, 158].map((x, i) => <Mug key={x} x={x} y={74 - (i % 2) * 2} />)}
        <Barrel x={30} y={152} r={20} /><Barrel x={30} y={112} r={18} /><Barrel x={62} y={134} r={14} />
        <rect x={8} y={170} width={46} height={6} fill="#3a2414" />
        {/* Innkeeper */}
        <path d="M96 150 Q96 112 118 110 Q140 112 140 150 Z" fill="#8a5a3a" stroke={OUT} strokeWidth={1.2} />
        <path d="M106 150 L108 120 h20 L130 150 Z" fill="#efe3c4" stroke={OUT} strokeWidth={1} />
        <circle cx={118} cy={98} r={13} fill="#e0b088" stroke={OUT} strokeWidth={1.2} />
        <path d="M106 92 q12 -14 24 0 q-2 -10 -12 -10 q-10 0 -12 10 Z" fill="#5a3a22" />
        <path d="M110 104 q8 6 16 0 q-4 3 -8 2 q-4 1 -8 -2 Z" fill="#5a3a22" />
        <path d="M124 86 Q134 94 128 108 Q130 94 124 86 Z" fill="#000" opacity={0.14} />
        <path d="M106 100 Q106 106 110 108 M130 100 Q130 106 126 108" stroke="#c08a62" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.7} />
        <path d="M108 93 L114 94.6 M128 93 L122 94.6" stroke={OUT} strokeWidth={1.8} strokeLinecap="round" />
        <path d="M118 98 L116.4 102 L119.6 102" fill="none" stroke={OUT} strokeOpacity={0.45} strokeWidth={1} strokeLinejoin="round" />
        <circle cx={113} cy={97.4} r={1.7} fill={OUT} /><circle cx={123} cy={97.4} r={1.7} fill={OUT} />
        <circle cx={112.4} cy={96.6} r={0.6} fill="#fff" /><circle cx={122.4} cy={96.6} r={0.6} fill="#fff" />
        <path d="M118 112 Q128 114 140 150 L132 150 Q128 128 118 112 Z" fill="#000" opacity={0.18} />
        <path d="M108 124 L128 124" stroke="#a89878" strokeWidth={1.4} />
        <path d="M136 130 q8 2 6 14" stroke="#e0b088" strokeWidth={6} strokeLinecap="round" fill="none" />
        {/* Counter */}
        <rect x={6} y={148} width={174} height={10} fill="#a0703e" stroke="#2a1a0c" strokeWidth={1.5} />
        <rect x={6} y={148} width={174} height={2.5} fill="#c8925a" />
        <rect x={10} y={158} width={166} height={64} fill="#6a4226" stroke="#2a1a0c" strokeWidth={1.5} />
        {[38, 66, 94, 122, 150].map((x) => <rect key={x} x={x} y={158} width={4} height={64} fill="#4a2c16" />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={16 + i * 28} y={168} width={18} height={44} fill="none" stroke="#4a2c16" strokeWidth={1.2} />)}
        <Mug x={28} y={136} /><Mug x={150} y={136} />
        <rect x={60} y={140} width={18} height={8} rx={2} fill="#efe3c4" /><circle cx={84} cy={144} r={3} fill="#d8b040" stroke={OUT} strokeWidth={0.6} />
        {/* Stools */}
        {[40, 100, 156].map((x) => (
          <g key={x}><path d={`M${x - 9} 234 L${x - 12} 262 M${x + 9} 234 L${x + 12} 262 M${x} 236 L${x} 262`} stroke="#3a2414" strokeWidth={3} /><ellipse cx={x} cy={232} rx={14} ry={5} fill="#8a5a32" stroke={OUT} strokeWidth={1.2} /></g>
        ))}
      </Hot>

      {/* Travellers' table */}
      <Hot spot="table" {...p}>
        <Traveller x={236} kind="hood" /><Traveller x={286} kind="dwarf" /><Traveller x={336} kind="elf" />
        <ellipse cx={286} cy={250} rx={80} ry={20} fill="#3a2414" />
        <ellipse cx={286} cy={244} rx={80} ry={20} fill="#8a5a32" stroke="#2a1a0c" strokeWidth={1.5} />
        <ellipse cx={286} cy={242} rx={70} ry={15} fill="none" stroke="#a87444" strokeWidth={1} opacity={0.7} />
        <path d="M232 262 L228 296 M340 262 L344 296" stroke="#3a2414" strokeWidth={6} />
        <Mug x={240} y={228} /><Mug x={318} y={230} /><Mug x={292} y={238} />
        <ellipse cx={268} cy={244} rx={11} ry={5} fill="#c8904a" stroke={OUT} strokeWidth={1} /><path d="M262 242 l3 -2 M268 241 l3 -2" stroke="#8a5a2a" strokeWidth={1} />
        <circle cx={286} cy={232} r={14} fill="url(#inn-lamp)" />
        <rect x={284} y={226} width={4} height={10} fill="#efe3c4" /><path d="M286 220 q2.5 3 0 6 q-2.5 -3 0 -6" fill="#ffd257" />
        <rect x={304} y={246} width={6} height={6} fill="#efe3c4" stroke={OUT} strokeWidth={0.6} transform="rotate(14 307 249)" />
        <rect x={312} y={248} width={6} height={6} fill="#efe3c4" stroke={OUT} strokeWidth={0.6} transform="rotate(-10 315 251)" />
      </Hot>

      {/* Stairs up to the rooms */}
      <Hot spot="rooms" {...p}>
        <rect x={420} y={34} width={46} height={66} fill="#3a2414" stroke="#1a0e06" strokeWidth={2} />
        <path d="M426 100 V56 Q443 38 460 56 V100 Z" fill="#6a4226" stroke="#2a1a0c" strokeWidth={1.5} />
        <path d="M443 46 V100" stroke="#4a2c16" strokeWidth={1.2} /><circle cx={452} cy={78} r={2} fill="#d8b040" />
        <rect x={402} y={100} width={78} height={8} fill="#6a4226" stroke="#2a1a0c" strokeWidth={1.5} />
        <polygon points="360,300 480,300 480,108 402,108" fill="#3a2414" />
        {Array.from({ length: 8 }, (_, i) => {
          const y = 276 - i * 24, x = 364 + i * 5.2;
          return <g key={i}><rect x={x} y={y} width={116 - i * 5.2} height={8} fill="#8a5a32" stroke="#2a1a0c" strokeWidth={1.2} /><rect x={x + 2} y={y + 8} width={114 - i * 5.2} height={16} fill="#5a3418" /></g>;
        })}
        <path d="M362 230 L404 56" stroke="#5a3418" strokeWidth={6} strokeLinecap="round" />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={365 + i * 5.2} y1={218 - i * 24 + 6} x2={365 + i * 5.2} y2={276 - i * 24 + 2} stroke="#5a3418" strokeWidth={2.4} />)}
        <circle cx={362} cy={230} r={5} fill="#7a4a22" stroke={OUT} />
        <rect x={432} y={262} width={30} height={22} fill="#8a6a3a" stroke={OUT} strokeWidth={1} /><path d="M432 273 h30 M447 262 v22" stroke="#5a4020" />
        <path d="M410 284 q8 -20 18 0 Z" fill="#c8b080" stroke={OUT} strokeWidth={1} />
      </Hot>
    </>
  );
}

const ART = {
  inn: { w: INN_W, h: INN_H, pins: INN_PINS, Draw: Inn },
  village: { w: VIL_W, h: VIL_H, pins: VIL_PINS, Draw: Village },
  city: { w: CITY_W, h: CITY_H, pins: CITY_PINS, Draw: City },
};

/**
 * The settlement as a picture: a bird's-eye town map for a village or a city, the common room for an inn.
 * Every building can be tapped, and each has a labelled pin drawn over the map that does the same.
 */
export function TownScene({ place, chosen, onPick, name, extra }: { place: 'inn' | 'village' | 'city'; chosen: Spot | null; onPick: (s: Spot) => void; name: (s: Spot) => string; extra?: Spot[] }) {
  const { w, h, pins, Draw } = ART[place];
  return (
    <div className={`town-scene town-${place}`} style={{ aspectRatio: `${w} / ${h}`, '--ar': w / h } as React.CSSProperties} role="group" aria-label={name(place === 'inn' ? 'bar' : 'tavern')}>
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <Draw chosen={chosen} onPick={onPick} extra={extra} />
        {place !== 'inn' && <><defs><linearGradient id="tm-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe8f2" stopOpacity={0.34} /><stop offset="0.28" stopColor="#dfe8f2" stopOpacity={0} /><stop offset="0.8" stopColor="#1a2a10" stopOpacity={0} /><stop offset="1" stopColor="#1a2a10" stopOpacity={0.22} /></linearGradient></defs><rect className="haze" width={w} height={h} fill="url(#tm-haze)" /></>}
      </svg>
      {[...SPOTS[place], ...(extra ?? [])].map((s) => {
        const [x, y] = pins[s] ?? [w / 2, h / 2];
        return (
          <button key={s} type="button" className={`town-pin ${chosen === s ? 'chosen' : ''} ${extra?.includes(s) ? 'special' : ''}`} aria-pressed={chosen === s} style={{ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` }} onClick={() => onPick(s)}>
            {name(s)}
          </button>
        );
      })}
    </div>
  );
}
