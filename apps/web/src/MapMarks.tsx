import type { ReactNode } from 'react';

/**
 * Small map marks of the fixed world's locations (Jacob, 2026-11-29): every territory map should read like the first
 * Keepers map, where the Sacred Tree and the Fabled Lake are drawn on the land and the hero's places sit on them.
 * So each location has its own little drawing on the map, keyed like its picture (`WorldLocation.art`).
 *
 * Each mark is drawn in a box about 36 wide and 30 tall, standing on (0, 0): the location's pin sits at its foot.
 * Plain still SVG, no filters, so a map with all of them stays light on a phone.
 */

const INK = '#2a2620';
const ln = { stroke: INK, strokeOpacity: 0.7, strokeWidth: 0.7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const yurt = (x: number, y: number, s = 1, c = '#f0e6cc') => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-8,0 L-8,-5 Q0,-13 8,-5 L8,0 Z" fill={c} {...ln} />
    <path d="M-8,-4 Q0,-8 8,-4" fill="none" stroke="#b0503a" strokeWidth="1.4" />
    <rect x="-1.8" y="-4" width="3.6" height="4" fill="#6a4a2a" />
  </g>
);
const pine = (x: number, y: number, s = 1, c = '#3f6a46') => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,-16 L7,-5 L3,-5 L9,2 L-9,2 L-3,-5 L-7,-5 Z" fill={c} {...ln} />
    <path d="M0,-16 L7,-5 L3,-5 L9,2 L1,2 Z" fill="#000" opacity="0.16" />
  </g>
);
const leafy = (x: number, y: number, s = 1, c = '#3f7a3a') => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-1.2" y="-5" width="2.4" height="5" fill="#5a3a1a" />
    <circle cy="-10" r="7" fill={c} {...ln} />
    <path d="M2,-16.5 A7,7 0 0 1 2,-3.4 A5.5,5.5 0 0 0 2,-16.5 Z" fill="#000" opacity="0.18" />
  </g>
);
const flag = (x: number, y: number, h: number, c: string) => (
  <g>
    <path d={`M${x},${y} L${x},${y - h}`} stroke={INK} strokeWidth="1.1" />
    <path d={`M${x},${y - h} L${x + 8},${y - h + 2.5} L${x},${y - h + 5}`} fill={c} {...ln} strokeWidth="0.8" />
  </g>
);
const water = (d: string) => <path d={d} fill="#6fb0cc" {...ln} />;

const MARK: Record<string, () => ReactNode> = {
  /* Nomads */
  camp: () => <>{yurt(-9, 0, 1, '#e8d2a8')}{yurt(8, -3, 0.9)}{yurt(1, 3, 0.8, '#f0e6cc')}<path d="M14,3 L16.5,-1 L19,3 Z" fill="#ff9a3a" {...ln} strokeWidth="0.7" /></>,
  steppe: () => <>
    <path d="M-14,0 Q-12,-6 -14,-9 M-9,1 L-9,-8 M12,0 Q13,-6 11,-9 M16,1 L17,-6" stroke="#8a7f48" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    <path d="M-7,-2 Q-6,-9 2,-9 L6,-9 L9,-14 L11,-13 L10,-7 L8,-4 L8,1 M-5,-2 L-5,1 M-1,-2 L-1,1 M5,-2 L5,1" fill="#7a4a2a" {...ln} />
    <path d="M-7,-5 L-11,0" {...ln} fill="none" />
  </>,
  tundra: () => <>
    <path d="M-16,0 L-6,-14 L2,-4 L7,-10 L16,0 Z" fill="#e8eef4" {...ln} />
    <path d="M-6,-14 L2,-4 L-1,0 L-3,-6 Z" fill="#b8c6d4" />
    <path d="M10,-20 L10,-12 M6,-16 L14,-16 M7,-19 L13,-13 M13,-19 L7,-13" stroke="#6ee6c4" strokeWidth="1.2" strokeLinecap="round" />
  </>,
  barrow: () => <>
    <path d="M-16,0 Q0,-18 16,0 Z" fill="#6f8f42" {...ln} />
    {[-8, -2, 4, 10].map((x, i) => <rect key={x} x={x - 1.6} y={-13 + Math.abs(i - 1.5) * 2.4} width="3.2" height="7" rx="0.8" fill="#a8a8b0" {...ln} strokeWidth="0.8" />)}
    <path d="M-2.5,0 L-2.5,-4 Q0,-6 2.5,-4 L2.5,0" fill="#2a2420" />
  </>,
  pines: () => <>{pine(-9, 0, 1.05)}{pine(9, 0, 1)}{pine(0, 3, 1.2, '#2f5a36')}</>,
  mine: () => <>
    <path d="M-17,0 L-5,-18 L3,-10 L8,-15 L17,0 Z" fill="#8a8a92" {...ln} />
    <path d="M-5,-18 L3,-10 L0,0 L-4,0 Z" fill="#6a6a72" opacity="0.6" />
    <path d="M-5,0 L-5,-7 L5,-7 L5,0" fill="#1e1a22" stroke="#7a4a2a" strokeWidth="1.8" />
    <path d="M0,-5 L1,-3.5 L2.5,-3 L1,-2.5 L0,-1 L-1,-2.5 L-2.5,-3 L-1,-3.5 Z" fill="#9ee8ff" />
  </>,

  /* Myrmids */
  stilts: () => <>
    {([[-8, -6], [8, -9]] as [number, number][]).map(([x, y]) => (
      <g key={x}>
        <path d={`M${x - 5},${y} L${x - 5},1 M${x + 5},${y} L${x + 5},1 M${x},${y} L${x},1`} stroke="#5a3a1a" strokeWidth="1.3" />
        <rect x={x - 7} y={y - 6} width="14" height="6" fill="#d4ac74" {...ln} />
        <path d={`M${x - 8.5},${y - 6} L${x},${y - 12} L${x + 8.5},${y - 6} Z`} fill="#3a8a8a" {...ln} />
      </g>
    ))}
    <path d="M-16,2 Q-12,0 -8,2 T0,2 T8,2 T16,2" stroke="#d8f0ff" strokeWidth="1" fill="none" />
  </>,
  market: () => <>
    {[[-9, '#e06a4a'], [8, '#e0b24a']].map(([x, c]) => (
      <g key={x as number} transform={`translate(${x} 0)`}>
        <path d="M-8,-3 L8,-3 L6,1 L-6,1 Z" fill="#8a5a2a" {...ln} />
        <path d="M-5,-3 L-5,-10 M5,-3 L5,-10" stroke={INK} strokeWidth="1" />
        <path d="M-7,-10 L7,-10 L5,-14 L-5,-14 Z" fill={c as string} {...ln} />
        <circle cx="-1.5" cy="-5" r="1.4" fill="#f4c040" /><circle cx="2" cy="-5" r="1.4" fill="#e8e0d0" />
      </g>
    ))}
  </>,
  reef: () => <>
    <ellipse cx="0" cy="-3" rx="17" ry="7" fill="#5fb4c8" opacity="0.6" />
    {[[-9, '#e86a7a'], [-2, '#f09a4a'], [6, '#c86ad0'], [12, '#e86a7a']].map(([x, c]) => (
      <path key={x as number} d={`M${x},0 L${x},-8 M${x},-5 L${x as number - 3},-10 M${x},-6 L${x as number + 3},-11`} stroke={c as string} strokeWidth="2" strokeLinecap="round" fill="none" />
    ))}
    <circle cx="2" cy="-2" r="1.6" fill="#fff" stroke={INK} strokeWidth="0.5" />
  </>,
  temple: () => <>
    <ellipse cx="0" cy="-2" rx="17" ry="6" fill="#2c6a8a" opacity="0.7" />
    <path d="M-13,-14 L1,-18 L14,-14 Z" fill="#9ab0a8" {...ln} transform="rotate(-8 0 -14)" />
    {[-10, -4, 2, 8].map((x, i) => <rect key={x} x={x - 1.7} y={i === 2 ? -9 : -15} width="3.4" height={i === 2 ? 9 : 15} fill="#c8d6d0" {...ln} strokeWidth="0.8" />)}
    <path d="M-15,0 Q-10,-2 -5,0 T5,0 T15,0" stroke="#d8f0ff" strokeWidth="1" fill="none" />
  </>,
  lighthouse: () => <>
    <path d="M-14,1 Q0,-6 14,1 Z" fill="#8a847a" {...ln} />
    <path d="M-4,-2 L-2.5,-20 L2.5,-20 L4,-2 Z" fill="#f2ece0" {...ln} />
    <path d="M-3.4,-9 L3.4,-9 L3.6,-12 L-3.6,-12 Z M-2.8,-15 L2.8,-15 L3,-17.5 L-3,-17.5 Z" fill="#c04a3a" />
    <rect x="-3" y="-24" width="6" height="4" fill="#ffe08a" {...ln} strokeWidth="0.8" />
    <path d="M-3.6,-24 L0,-27 L3.6,-24 Z" fill="#3a3a4a" {...ln} strokeWidth="0.8" />
    <path d="M3,-23 L17,-27 L17,-19 Z" fill="#ffe08a" opacity="0.5" />
  </>,
  bay: () => <>
    <path d="M-17,0 Q-10,-5 -4,-2 L-4,1 Z" fill="#e8d4a0" {...ln} />
    <path d="M-4,-2 L8,-2" stroke="#6a4a2a" strokeWidth="1.6" />
    <path d="M2,0 L16,0 L13,3 L5,3 Z" fill="#8a5a2a" {...ln} />
    <path d="M9,0 L9,-15 L16,-2 Z" fill="#f4eee0" {...ln} />
  </>,

  /* Humans: the capital is the walled city drawn on the land itself. */
  quarter: () => <>
    <rect x="-13" y="-9" width="14" height="9" fill="#e2d0b8" {...ln} />
    <path d="M-14.5,-9 L-6,-15 L2.5,-9 Z" fill="#5a5a6a" {...ln} />
    <rect x="-3" y="-17" width="3" height="6" fill="#6a5a5a" {...ln} strokeWidth="0.8" />
    <circle cx="0" cy="-21" r="2" fill="#c8c8d0" opacity="0.9" />
    <g transform="translate(9 -7)">
      <circle r="5.5" fill="#d0a640" {...ln} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x="-1.4" y="-7.6" width="2.8" height="2.6" fill="#d0a640" {...ln} strokeWidth="0.7" transform={`rotate(${i * 45})`} />)}
      <circle r="1.8" fill="#6a5a4a" />
    </g>
  </>,
  fields: () => <>
    <path d="M-17,0 L-6,-7 L17,-7 L8,0 Z" fill="#e2cc6a" {...ln} />
    <path d="M-12,-2 L12,-2 M-9,-4.5 L14,-4.5" stroke="#a8903a" strokeWidth="0.8" />
    <rect x="-2" y="-18" width="5" height="12" fill="#efe6d4" {...ln} />
    <g transform="translate(0.5 -18)">{[20, 110, 200, 290].map((a) => <rect key={a} x="-1" y="-10" width="2" height="9" fill="#f4eee0" {...ln} strokeWidth="0.7" transform={`rotate(${a})`} />)}</g>
  </>,
  sawmill: () => <>
    {pine(-12, -1, 0.8)}
    <path d="M-17,1 Q0,-2 17,1 L17,4 Q0,2 -17,4 Z" fill="#6fb0cc" {...ln} strokeWidth="0.8" />
    <rect x="-6" y="-10" width="13" height="10" fill="#b07a46" {...ln} />
    <path d="M-7.5,-10 L0.5,-16 L8.5,-10 Z" fill="#5a3a22" {...ln} />
    <circle cx="11" cy="-4" r="5" fill="none" stroke="#6a4226" strokeWidth="1.6" />
    <path d="M6,-4 L16,-4 M11,-9 L11,1" stroke="#6a4226" strokeWidth="1" />
  </>,
  tower: () => <>
    <path d="M-5,0 L-3.5,-20 L3.5,-20 L5,0 Z" fill="#b8b0a4" {...ln} />
    <rect x="-5" y="-24" width="10" height="4" fill="#8a8078" {...ln} strokeWidth="0.8" />
    <circle cx="0" cy="-27" r="2.6" fill="#ffd070" {...ln} strokeWidth="0.8" />
    <rect x="-1.5" y="-12" width="3" height="3.5" fill="#2a2420" />
    <path d="M6,-27 Q11,-29 16,-27 M6,-23 Q12,-21 17,-23" stroke="#e0a830" strokeWidth="1" fill="none" />
  </>,
  barracks: () => <>
    <rect x="-15" y="-8" width="22" height="8" fill="#c8aa8a" {...ln} />
    <path d="M-17,-8 L9,-8 L5,-13 L-13,-13 Z" fill="#6a4a3a" {...ln} />
    {[-12, -7, -2, 3].map((x) => <rect key={x} x={x} y="-6" width="2.6" height="2.6" fill="#ffd070" />)}
    {flag(13, 0, 20, '#3a6ab0')}
  </>,

  /* Sunborn */
  sun: () => <>
    <circle cx="9" cy="-21" r="4" fill="#ffe08a" {...ln} strokeWidth="0.8" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-15 + i * 4} y={-4 - i * 4} width={30 - i * 8} height="4" fill={i % 2 ? '#d8b070' : '#ecc888'} {...ln} strokeWidth="0.9" />)}
    <rect x="-2" y="-4" width="4" height="4" fill="#4a2e1a" />
  </>,
  dunes: () => <>
    <path d="M-17,0 Q-9,-12 -1,-3 Q5,-10 12,-4 L17,0 Z" fill="#e8c27a" {...ln} />
    <path d="M-1,-3 Q5,-10 12,-4 L4,0 Z" fill="#c99c52" opacity="0.7" />
    <g transform="translate(-6 -8) scale(0.8)"><path d="M-6,0 Q-4,-5 0,-4 Q3,-9 6,-4 L8,-5 L8,0 M-4,0 L-4,4 M5,0 L5,4" fill="#9a6a3a" {...ln} /></g>
  </>,
  fords: () => <>
    <path d="M-17,-6 Q0,-12 17,-4 L17,2 Q0,-4 -17,1 Z" fill="#6fb0cc" {...ln} strokeWidth="0.9" />
    {[[-10, -4], [-4, -6], [2, -6], [8, -4]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="2.4" ry="1.3" fill="#c8c8d0" {...ln} strokeWidth="0.7" />)}
    {leafy(13, -6, 0.8, '#5a8a3a')}
  </>,
  canyons: () => <>
    <path d="M-17,0 L-15,-14 L-6,-14 L-4,0 Z" fill="#c8704a" {...ln} />
    <path d="M-2,0 L0,-19 L10,-19 L13,0 Z" fill="#b8643a" {...ln} />
    <path d="M5,-19 L10,-19 L13,0 L8,0 Z" fill="#8a4a2a" opacity="0.5" />
    <path d="M0,-12 L11,-12 M-15,-7 L-5,-7" stroke="#8a4a2a" strokeWidth="0.8" />
  </>,
  jungle: () => <>
    {[-10, 0, 10].map((x, i) => (
      <g key={x}>
        <path d={`M${x},0 Q${x + 2},-9 ${x},-16`} stroke="#6a4a1a" strokeWidth="1.6" fill="none" />
        {[-40, -5, 30, 70].map((a) => <ellipse key={a} cx={x} cy="-16" rx="6" ry="2" fill={i % 2 ? '#3a8a3a' : '#2f7a32'} {...ln} strokeWidth="0.7" transform={`rotate(${a + 180 * (a > 20 ? 1 : 0)} ${x} -16) translate(5 0)`} />)}
      </g>
    ))}
  </>,
  observatory: () => <>
    <rect x="-11" y="-8" width="22" height="8" fill="#e2d2aa" {...ln} />
    <path d="M-11,-8 Q0,-22 11,-8 Z" fill="#d2c094" {...ln} />
    <path d="M1,-14 L13,-23 L14.5,-21 L3,-12 Z" fill="#8a8a9a" {...ln} strokeWidth="0.8" />
    <path d="M14,-27 L16,-25 M16,-27 L14,-25" stroke="#8f7bff" strokeWidth="1.2" />
    <rect x="-2" y="-5" width="4" height="5" fill="#2a2420" />
  </>,

  /* Keepers: the Sacred Tree and the Fabled Lake are drawn on the land itself. */
  wilds: () => <>{pine(-11, 0, 1, '#244a2c')}{leafy(-3, 2, 1.1, '#2f5a2c')}{pine(6, 0, 1.15, '#1f4a2a')}{leafy(13, 2, 0.9, '#355f30')}<circle cx="-1" cy="-8" r="0.9" fill="#ffe08a" /><circle cx="1.5" cy="-8" r="0.9" fill="#ffe08a" /></>,
  glade: () => <>
    <ellipse cx="0" cy="-2" rx="16" ry="5" fill="#9cc86a" {...ln} strokeWidth="0.8" />
    {[[-10, -3, '#e86a8a'], [-5, -1, '#f4d04a'], [4, -2, '#c86ad0'], [9, -4, '#ffffff'], [12, -1, '#e86a8a']].map(([x, y, c]) => (
      <circle key={`${x}`} cx={x as number} cy={y as number} r="1.5" fill={c as string} stroke={INK} strokeWidth="0.4" />
    ))}
    <path d="M-1,-2 L-1,-15 M-5,-12 L3,-12" stroke="#7a5a3a" strokeWidth="1.1" />
    <rect x="-6" y="-16" width="11" height="4" fill="#a8d080" {...ln} strokeWidth="0.8" />
  </>,
  springs: () => <>
    <path d="M-15,0 Q-13,-16 0,-15 Q10,-16 12,0 Z" fill="#7a8076" {...ln} />
    <path d="M-12,-9 Q-4,-14 4,-12 Q9,-12 11,-7" stroke="#6aa04a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <path d="M1,-11 Q2,-5 3,0" stroke="#bfe6ff" strokeWidth="2" fill="none" />
    {water('M-6,2 Q3,-3 14,2 Q3,5 -6,2 Z')}
  </>,
  grove: () => <>
    {[-10, 0, 10].map((x, i) => (
      <path key={x} d={`M${x},0 L${x},-16 M${x},-10 L${x - 5},-15 M${x},-12 L${x + 4},-18`} stroke="#e4e4d8" strokeWidth={1.8 - (i % 2) * 0.3} strokeLinecap="round" fill="none" />
    ))}
    {[[-6, -14], [5, -19], [13, -10], [-13, -8]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill="#b8f0e0" />)}
  </>,

  /* Flintborn */
  citadel: () => <>
    <rect x="-12" y="-12" width="24" height="12" fill="#a4aab4" {...ln} />
    {[-12, -6, 0, 6].map((x) => <rect key={x} x={x} y="-15" width="4" height="3" fill="#a4aab4" {...ln} strokeWidth="0.7" />)}
    <rect x="-4" y="-22" width="8" height="10" fill="#b4bac4" {...ln} />
    {flag(0, -22, 7, '#c04a3a')}
    <path d="M-3,0 L-3,-6 Q0,-9 3,-6 L3,0" fill="#2a2420" />
  </>,
  tunnels: () => <>
    <path d="M-17,0 L-12,-16 L12,-17 L17,0 Z" fill="#7a7076" {...ln} />
    <path d="M-8,0 L-8,-7 Q0,-15 8,-7 L8,0 Z" fill="#141018" {...ln} />
    {[-11, 11].map((x) => <g key={x}><circle cx={x} cy="-8" r="3.5" fill="#ffd070" opacity="0.3" /><rect x={x - 1.2} y="-9.5" width="2.4" height="3" fill="#ffd070" /></g>)}
  </>,
  forge: () => <>
    <path d="M-15,0 L-15,-11 Q-7,-20 1,-11 L1,0 Z" fill="#6a5a52" {...ln} />
    <path d="M-11,0 L-11,-7 Q-7,-12 -3,-7 L-3,0 Z" fill="#ff8a3a" {...ln} strokeWidth="0.8" />
    <path d="M-9,0 Q-8,-5 -7,-3 Q-6,-6 -5,0 Z" fill="#ffe08a" />
    <path d="M4,0 L6,-4 L3,-5 L3,-7 L15,-7 Q15,-5 12,-4 L14,0 Z" fill="#4a4a52" {...ln} />
    <path d="M9,-14 L13,-9" stroke="#8a5a2a" strokeWidth="1.6" /><rect x="6" y="-16" width="5" height="3" fill="#6a6a72" {...ln} strokeWidth="0.7" transform="rotate(35 8 -15)" />
  </>,
  feast: () => <>
    <rect x="-14" y="-10" width="28" height="10" fill="#8a6a4a" {...ln} />
    <path d="M-16,-10 L0,-20 L16,-10 Z" fill="#5a3a2a" {...ln} />
    <path d="M-3,0 L-3,-6 L3,-6 L3,0" fill="#ffd070" {...ln} strokeWidth="0.8" />
    {[-10, 6].map((x) => <path key={x} d={`M${x},-9 L${x + 4},-9 L${x + 4},-3 L${x + 2},-4.5 L${x},-3 Z`} fill="#a03a3a" />)}
    <path d="M10,-19 q-2 -3 0 -6" stroke="#c8c8d0" strokeWidth="1.2" fill="none" />
  </>,
  peak: () => <>
    <path d="M-17,0 L0,-26 L17,0 Z" fill="#8c93a4" {...ln} />
    <path d="M0,-26 L17,0 L5,0 Z" fill="#6a7184" />
    <path d="M0,-26 L5,-18 L2,-19 L0,-16 L-2,-19 L-5,-18 Z" fill="#f6f8fb" {...ln} strokeWidth="0.8" />
    {flag(0, -26, 0.1, '#c04a3a')}
  </>,
  grudges: () => <>
    <rect x="-14" y="-12" width="28" height="12" fill="#7a6250" {...ln} />
    <path d="M-15,-12 L15,-12 L15,-15 L-15,-15 Z" fill="#5a4232" {...ln} />
    {[[-9, '#4a5a8a'], [-1, '#8a3a3a'], [7, '#4a5a8a']].map(([x, c]) => <path key={x as number} d={`M${x},-11 L${x as number + 4},-11 L${x as number + 4},-4 L${x as number + 2},-5.5 L${x},-4 Z`} fill={c as string} />)}
    <path d="M-5,0 L0,-2 L5,0 L5,2 L0,0 L-5,2 Z" fill="#efe4c8" {...ln} strokeWidth="0.7" />
  </>,
};

/** Locations whose landmark is already part of the land drawing (the capital, the Sacred Tree, the Fabled Lake). */
export const DRAWN_ON_LAND = new Set(['capital', 'tree', 'lake']);

/** The map mark of a location's art key, or nothing when the land already shows it. */
export function MapMark({ art, x, y, s }: { art: string; x: number; y: number; s: number }) {
  const draw = MARK[art];
  if (!draw || DRAWN_ON_LAND.has(art)) return null;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`} pointerEvents="none">
      <ellipse cx="0" cy="-9" rx="21" ry="16" fill="#fffbe6" opacity="0.16" />
      <ellipse cx="2" cy="1" rx="15" ry="3" fill="#1a140c" opacity="0.22" />
      {draw()}
    </g>
  );
}
