import type { ReactNode } from 'react';

/**
 * Redrawn skill card pictures (stage 2, Jacob 2026-12-08): shaded with gradients, a rim light and a clear
 * silhouette. They win over the older flat pictures in CardArt.tsx and CardArtHigh.tsx. Drawn on a 64×64 grid.
 * Gradient ids carry the card name so two cards on screen never share one.
 */
const O = '#1a120c';
const steel = (id: string) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#f4f8ff" /><stop offset="0.5" stopColor="#aab4c4" /><stop offset="1" stopColor="#5f6a7c" />
  </linearGradient>
);
const gold = (id: string) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9a0" /><stop offset="1" stopColor="#c8901e" /></linearGradient>
);
const wood = (id: string) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b07a42" /><stop offset="1" stopColor="#6a4220" /></linearGradient>
);

export const ART_V2: Record<string, ReactNode> = {
  'warrior-veteran': (
    <>
      <defs>{steel('wv-s')}{gold('wv-g')}</defs>
      <path d="M10 38 Q8 14 32 11 Q56 14 54 38 L50 52 L40 46 L40 38 L24 38 L24 46 L14 52 Z" fill="url(#wv-s)" stroke={O} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M24 38 L40 38 L40 46 L32 54 L24 46 Z" fill="#2a2f3a" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M28 40 H36" stroke="#8a93a3" strokeWidth={2} />
      <path d="M32 11 V30" stroke="#6a7486" strokeWidth={2.5} />
      <path d="M14 26 Q20 16 30 14" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
      <path d="M32 2 L35 8 L41 8 L36 12 L38 18 L32 14 L26 18 L28 12 L23 8 L29 8 Z" fill="url(#wv-g)" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
    </>
  ),
  'warrior-heavy-swing': (
    <>
      <defs>{steel('wh-s')}{gold('wh-g')}</defs>
      <path d="M8 54 A50 50 0 0 1 46 10" fill="none" stroke="#ffe9a0" strokeWidth={3} strokeDasharray="4 5" strokeLinecap="round" opacity={0.85} />
      <path d="M20 46 L50 8 L56 6 L58 12 L26 52 Z" fill="url(#wh-s)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M26 44 L52 10" stroke="#fff" strokeWidth={1.5} opacity={0.8} />
      <path d="M14 42 L32 56 L28 60 L10 46 Z" fill="url(#wh-g)" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M12 54 L20 50 L24 56 L16 60 Z" fill="#6a4220" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={12} cy={60} r={3} fill="url(#wh-g)" stroke={O} strokeWidth={1.5} />
    </>
  ),
  'warrior-rations': (
    <>
      <defs>{wood('wr-w')}</defs>
      <path d="M6 44 Q8 28 26 28 Q44 28 46 44 Q46 54 26 54 Q8 54 6 44 Z" fill="#d4963e" stroke={O} strokeWidth={2.2} />
      <path d="M12 38 Q26 32 40 38" fill="none" stroke="#f2c878" strokeWidth={2.5} strokeLinecap="round" />
      {[14, 22, 30].map((x) => <path key={x} d={`M${x} 34 l3 6`} stroke="#8a5a22" strokeWidth={2} strokeLinecap="round" />)}
      <path d="M40 30 Q38 12 50 10 Q62 12 58 26 Q56 34 46 34 Z" fill="#b8452f" stroke={O} strokeWidth={2.2} />
      <path d="M46 14 Q52 14 54 20" fill="none" stroke="#e88a6a" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M44 32 L38 46" stroke="#f4ecd8" strokeWidth={5} strokeLinecap="round" />
      <circle cx={36} cy={48} r={3.2} fill="#f4ecd8" stroke={O} strokeWidth={1.5} /><circle cx={40} cy={50} r={3.2} fill="#f4ecd8" stroke={O} strokeWidth={1.5} />
      <path d="M44 32 L38 46" stroke={O} strokeWidth={1} opacity={0.4} />
    </>
  ),
  'warrior-strategist': (
    <>
      <path d="M6 12 L22 8 L42 12 L58 8 V52 L42 56 L22 52 L6 56 Z" fill="#ead9aa" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M22 8 V52 M42 12 V56" stroke="#c4aa70" strokeWidth={1.5} />
      <path d="M10 40 Q18 24 28 34 T50 22" fill="none" stroke="#c84a3a" strokeWidth={2.5} strokeDasharray="4 3" strokeLinecap="round" />
      <path d="M46 14 l8 8 M54 14 l-8 8" stroke="#a01818" strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={12} cy={42} r={4.5} fill="#4a8fd0" stroke={O} strokeWidth={1.8} />
      <path d="M30 44 l6 -10 l6 10 Z" fill="#6a8a3a" stroke={O} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M8 16 L20 13" stroke="#fff" strokeWidth={2} opacity={0.5} strokeLinecap="round" />
    </>
  ),
  'warrior-way': (
    <>
      <defs>{wood('ww-w')}</defs>
      <ellipse cx={32} cy={58} rx={22} ry={4} fill="#000" opacity={0.35} />
      <path d="M28 6 H36 V58 H28 Z" fill="url(#ww-w)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M32 6 Q28 3 24 6 M32 6 Q36 3 40 6" fill="none" stroke="#6a4220" strokeWidth={2} />
      <path d="M6 18 H26 L30 22 L26 26 H6 Z" fill="#d4a860" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M58 30 H38 L34 34 L38 38 H58 Z" fill="#c8964a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M10 22 H22 M42 34 H54" stroke="#6a4220" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M50 8 l4 -4 M54 14 l6 -2 M46 4 l0 -3" stroke="#ffd34d" strokeWidth={2.5} strokeLinecap="round" />
    </>
  ),
  'warrior-whetstone': (
    <>
      <defs>{steel('wt-s')}</defs>
      <path d="M10 56 L50 10" stroke={O} strokeWidth={9} strokeLinecap="round" />
      <path d="M10 56 L50 10" stroke="url(#wt-s)" strokeWidth={6} strokeLinecap="round" />
      <path d="M12 54 L48 12" stroke="#fff" strokeWidth={1.5} opacity={0.8} />
      <rect x={30} y={34} width={26} height={12} rx={3} transform="rotate(-18 43 40)" fill="#7a808c" stroke={O} strokeWidth={2.2} />
      <path d="M34 38 L52 32" stroke="#a8aeba" strokeWidth={2} strokeLinecap="round" />
      {[[22, 38], [18, 30], [28, 28]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l-4 -3 M${x} ${y} l3 -5 M${x} ${y} l-5 1`} stroke="#ffd34d" strokeWidth={2.2} strokeLinecap="round" />)}
    </>
  ),
  'warrior-wide-swing': (
    <>
      <defs>{steel('wsw-s')}</defs>
      <path d="M6 34 A28 28 0 0 1 58 34" fill="none" stroke="#fff1b0" strokeWidth={5} strokeLinecap="round" opacity={0.35} />
      <path d="M6 34 A28 28 0 0 1 58 34" fill="none" stroke="#fff1b0" strokeWidth={2.5} strokeDasharray="5 5" strokeLinecap="round" />
      <path d="M32 6 L38 38 L32 46 L26 38 Z" fill="url(#wsw-s)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" transform="rotate(-70 32 46)" />
      <path d="M32 6 L38 38 L32 46 L26 38 Z" fill="url(#wsw-s)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" transform="rotate(70 32 46)" opacity={0.55} />
      <path d="M32 6 L38 38 L32 46 L26 38 Z" fill="url(#wsw-s)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M32 10 V38" stroke="#fff" strokeWidth={1.5} opacity={0.8} />
      <rect x={24} y={44} width={16} height={4} rx={1.5} fill="#c8901e" stroke={O} strokeWidth={1.8} />
      <rect x={29} y={48} width={6} height={12} rx={2} fill="#6a4220" stroke={O} strokeWidth={1.8} />
    </>
  ),
  'warrior-intimidate': (
    <>
      <defs><radialGradient id="wi-f" cx="0.4" cy="0.3" r="0.9"><stop offset="0" stopColor="#c4ccda" /><stop offset="1" stopColor="#6a7488" /></radialGradient></defs>
      <path d="M10 22 L4 18 M54 22 L60 18 M8 34 H2 M56 34 H62" stroke="#ff8a5a" strokeWidth={3} strokeLinecap="round" />
      <path d="M14 14 Q32 6 50 14 Q54 34 44 46 Q38 58 32 58 Q26 58 20 46 Q10 34 14 14 Z" fill="url(#wi-f)" stroke={O} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M17 24 L29 29 L27 33 Z M47 24 L35 29 L37 33 Z" fill="#1a120c" stroke={O} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={26} cy={31} r={1.6} fill="#ff5a3a" /><circle cx={38} cy={31} r={1.6} fill="#ff5a3a" />
      <path d="M24 48 Q32 40 40 48" fill="none" stroke={O} strokeWidth={3} strokeLinecap="round" />
      <path d="M27 45 l1.5 3 l1.5 -3 M34 45 l1.5 3 l1.5 -3" stroke="#f4f4f4" strokeWidth={2} strokeLinejoin="round" fill="none" />
    </>
  ),
  'warrior-precision': (
    <>
      <circle cx={32} cy={32} r={26} fill="#2a1414" fillOpacity={0.5} />
      {[26, 18, 10].map((r, i) => <circle key={r} cx={32} cy={32} r={r} fill="none" stroke={i % 2 ? '#fff1d0' : '#d84a3a'} strokeWidth={4} />)}
      <circle cx={32} cy={32} r={3.5} fill="#ffe066" stroke={O} strokeWidth={1.5} />
      <path d="M32 2 V16 M32 48 V62 M2 32 H16 M48 32 H62" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M32 2 V16 M32 48 V62 M2 32 H16 M48 32 H62" stroke={O} strokeWidth={0.8} strokeLinecap="round" />
      <path d="M46 14 L36 28" stroke="#c8a060" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M50 10 L54 8 L52 14 Z" fill="#7ae05a" stroke={O} strokeWidth={1} />
    </>
  ),
  'warrior-banner': (
    <>
      <defs>{gold('wb-g')}<linearGradient id="wb-r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e0384a" /><stop offset="1" stopColor="#9a1a2c" /></linearGradient></defs>
      <path d="M12 6 H14 V60 H12 Z" fill="#8a5a2a" stroke={O} strokeWidth={2} />
      <circle cx={13} cy={5} r={4} fill="url(#wb-g)" stroke={O} strokeWidth={1.8} />
      <path d="M14 10 Q28 6 38 12 Q50 18 60 12 L54 26 L60 40 Q50 46 38 40 Q28 34 14 38 Z" fill="url(#wb-r)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M16 14 Q28 11 38 16" fill="none" stroke="#ff9aa4" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      <path d="M28 18 L34 26 L28 34 M36 18 L42 26 L36 34" fill="none" stroke="#ffd34d" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  'warrior-behead': (
    <>
      <defs>{steel('wbe-s')}</defs>
      <path d="M6 20 L22 28" stroke="#ff5a3a" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <path d="M12 12 L56 52" stroke={O} strokeWidth={0} />
      <path d="M52 6 Q60 10 58 20 L30 50 L24 46 Z" fill="url(#wbe-s)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M52 10 Q56 14 54 20 L32 46" fill="none" stroke="#fff" strokeWidth={1.8} opacity={0.8} strokeLinecap="round" />
      <path d="M20 44 L34 54 L30 58 L16 48 Z" fill="#c8901e" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M12 52 L20 56 L16 62 L8 58 Z" fill="#6a4220" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      {[[12, 22], [8, 30], [16, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4 - i * 0.4} fill="#c8321a" />)}
    </>
  ),
};
