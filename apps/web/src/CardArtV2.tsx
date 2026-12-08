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
  // ---- Trapper ----
  'trapper-hunter': (
    <>
      <defs>{wood('th-w')}{steel('th-s')}</defs>
      <path d="M12 56 Q6 32 22 8" fill="none" stroke={O} strokeWidth={8} strokeLinecap="round" />
      <path d="M12 56 Q6 32 22 8" fill="none" stroke="url(#th-w)" strokeWidth={5} strokeLinecap="round" />
      <path d="M12 56 L22 8" stroke="#f4ecd8" strokeWidth={1.5} />
      <path d="M16 32 L58 32" stroke="#c8a060" strokeWidth={3} strokeLinecap="round" />
      <path d="M58 32 L48 27 L48 37 Z" fill="url(#th-s)" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M18 32 L24 26 M18 32 L24 38" stroke="#c8453a" strokeWidth={3} strokeLinecap="round" />
      <path d="M10 50 Q6 34 16 18" fill="none" stroke="#e0b070" strokeWidth={1.5} opacity={0.8} />
    </>
  ),
  'trapper-trap': (
    <>
      <defs>{steel('tt-s')}</defs>
      <ellipse cx={32} cy={50} rx={26} ry={6} fill="#000" opacity={0.35} />
      <path d="M6 46 Q32 10 58 46 Z" fill="url(#tt-s)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" opacity={0.95} />
      <path d="M6 46 Q32 74 58 46 Z" fill="#8a93a3" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      {[12, 19, 26, 33, 40, 47].map((x) => <path key={x} d={`M${x} ${46 - Math.sin(((x - 6) / 52) * Math.PI) * 4} l3.5 9 l3.5 -9 Z`} fill="#f4f8ff" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />)}
      <circle cx={32} cy={48} r={4.5} fill="#d84a3a" stroke={O} strokeWidth={1.8} />
      <path d="M14 30 Q22 20 32 18" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
    </>
  ),
  'trapper-precise-shot': (
    <>
      <circle cx={30} cy={34} r={26} fill="#2a1414" fillOpacity={0.4} />
      {[24, 17, 10].map((r, i) => <circle key={r} cx={30} cy={34} r={r} fill={i % 2 ? '#fff1d0' : '#d84a3a'} stroke={O} strokeWidth={1.8} />)}
      <circle cx={30} cy={34} r={4} fill="#ffe066" stroke={O} strokeWidth={1.5} />
      <path d="M32 32 L56 8" stroke={O} strokeWidth={5} strokeLinecap="round" />
      <path d="M32 32 L56 8" stroke="#d4a860" strokeWidth={3} strokeLinecap="round" />
      <path d="M54 4 L62 4 L60 12 L56 8 Z" fill="#7ab04a" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
    </>
  ),
  'trapper-poison-arrow': (
    <>
      <defs>{steel('tp-s')}</defs>
      <path d="M8 56 L46 18" stroke={O} strokeWidth={6} strokeLinecap="round" />
      <path d="M8 56 L46 18" stroke="#d4a860" strokeWidth={3.5} strokeLinecap="round" />
      <path d="M44 8 L60 6 L56 22 Z" fill="url(#tp-s)" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M48 12 L56 10" stroke="#7ae05a" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M8 56 L14 48 M8 56 L16 54 M12 52 L18 44" stroke="#6ab04a" strokeWidth={3} strokeLinecap="round" />
      {[[54, 30, 3.2], [58, 38, 2.4], [50, 36, 2]].map(([x, y, r], i) => <path key={i} d={`M${x} ${y! - r! * 1.6} Q${x! + r!} ${y} ${x} ${y! + r!} Q${x! - r!} ${y} ${x} ${y! - r! * 1.6}Z`} fill="#7ae05a" stroke="#2a6a1a" strokeWidth={0.8} />)}
    </>
  ),
  'trapper-tannery': (
    <>
      <defs><linearGradient id="tn-h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c48a52" /><stop offset="1" stopColor="#7a4a22" /></linearGradient>{steel('tn-s')}</defs>
      <path d="M12 12 Q4 24 10 32 Q6 44 14 54 Q32 62 50 54 Q58 44 54 32 Q60 24 52 12 Q32 6 12 12 Z" fill="url(#tn-h)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M16 18 Q32 12 48 18" fill="none" stroke="#e8b078" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
      <path d="M18 30 H46 M18 40 H46" stroke="#4a2a12" strokeWidth={2} strokeDasharray="4 3" strokeLinecap="round" />
      <path d="M38 56 L58 36" stroke={O} strokeWidth={7} strokeLinecap="round" />
      <path d="M38 56 L58 36" stroke="url(#tn-s)" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  'trapper-vigilance': (
    <>
      <defs><radialGradient id="tv-i" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#9ad0ff" /><stop offset="1" stopColor="#2a62a0" /></radialGradient></defs>
      <path d="M2 32 Q32 6 62 32 Q32 58 2 32 Z" fill="#f6f0e0" stroke={O} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={32} cy={32} r={13} fill="url(#tv-i)" stroke={O} strokeWidth={2} />
      <circle cx={32} cy={32} r={6} fill={O} />
      <circle cx={27} cy={27} r={3} fill="#fff" />
      <path d="M32 6 V0 M14 12 L10 6 M50 12 L54 6" stroke="#ffd34d" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'trapper-camp': (
    <>
      <defs><linearGradient id="tc-t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8aa860" /><stop offset="1" stopColor="#4a6a32" /></linearGradient></defs>
      <path d="M4 54 L32 8 L60 54 Z" fill="url(#tc-t)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M32 8 L24 54 H40 Z" fill="#2a3a1c" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M32 8 L10 46" stroke="#c4dc90" strokeWidth={2} opacity={0.7} strokeLinecap="round" />
      <path d="M28 8 L36 8" stroke={O} strokeWidth={3} strokeLinecap="round" />
      <path d="M44 56 Q40 48 46 42 Q48 48 52 46 Q56 52 52 56 Z" fill="#ff9a3a" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M47 56 Q45 51 48 48 Q51 52 50 56 Z" fill="#ffe066" />
      <path d="M52 8 h8 M56 4 v8" stroke="#ff6a6a" strokeWidth={3.5} strokeLinecap="round" />
    </>
  ),
  'trapper-dog': (
    <>
      <defs><linearGradient id="td-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6a468" /><stop offset="1" stopColor="#8a5a2a" /></linearGradient></defs>
      <path d="M6 24 Q8 18 12 22 L14 34 Q10 36 8 30 Z" fill="#6a4220" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M10 30 Q16 24 34 24 Q46 22 50 28 L54 20 Q58 14 62 18 L60 26 L56 32 L52 46 H46 L44 38 H24 L22 46 H16 L16 38 Q8 38 10 30 Z" fill="url(#td-b)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M50 18 L52 8 L58 14 Z" fill="#8a5a2a" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={57} cy={22} r={1.6} fill={O} /><circle cx={62} cy={26} r={2} fill={O} />
      <path d="M18 28 Q32 24 46 28" fill="none" stroke="#f0cc90" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
      <path d="M44 34 Q52 32 54 40" fill="none" stroke="#e8c070" strokeWidth={0} />
    </>
  ),
  'trapper-piercing-arrow': (
    <>
      <defs>{steel('tpa-s')}</defs>
      <rect x={24} y={8} width={10} height={48} rx={2} fill="#7a808c" stroke={O} strokeWidth={2.2} />
      <path d="M26 12 V52" stroke="#c4cad6" strokeWidth={1.5} opacity={0.8} />
      <path d="M2 32 H46" stroke={O} strokeWidth={6} strokeLinecap="round" />
      <path d="M2 32 H46" stroke="#d4a860" strokeWidth={3.5} strokeLinecap="round" />
      <path d="M44 24 L62 32 L44 40 Z" fill="url(#tpa-s)" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M2 32 L8 26 M2 32 L8 38 M8 32 L14 26 M8 32 L14 38" stroke="#c8453a" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M36 16 L42 10 M38 24 L46 22 M36 46 L42 52" stroke="#ffd34d" strokeWidth={2.5} strokeLinecap="round" />
    </>
  ),
  'trapper-volley': (
    <>
      <defs>{steel('tvo-s')}</defs>
      <g transform="translate(-2 -4) scale(0.8)">{[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${i * 6 + 2} ${-i * 11 + 10}) rotate(-24 8 58)`}>
          <path d="M8 58 L50 58" stroke={O} strokeWidth={5} strokeLinecap="round" />
          <path d="M8 58 L50 58" stroke="#d4a860" strokeWidth={3} strokeLinecap="round" />
          <path d="M48 53 L62 58 L48 63 Z" fill="url(#tvo-s)" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M8 58 L13 53 M8 58 L13 63" stroke="#c8453a" strokeWidth={2.2} strokeLinecap="round" />
        </g>
      ))}</g>
    </>
  ),
  'trapper-leatherwork': (
    <>
      <defs><linearGradient id="tl-h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c8905a" /><stop offset="1" stopColor="#7a4a22" /></linearGradient></defs>
      <path d="M14 10 L24 6 Q32 14 40 6 L50 10 L60 24 L50 30 L48 58 H16 L14 30 L4 24 Z" fill="url(#tl-h)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M24 6 Q32 16 40 6" fill="#3a2410" stroke={O} strokeWidth={1.8} />
      <path d="M32 14 V58" stroke="#4a2a12" strokeWidth={2} strokeDasharray="4 3" strokeLinecap="round" />
      <path d="M18 34 H46 M18 46 H46" stroke="#4a2a12" strokeWidth={2} strokeDasharray="4 3" strokeLinecap="round" />
      <path d="M12 18 L22 12" stroke="#f0c090" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
      <circle cx={32} cy={30} r={3.5} fill="#e0c060" stroke={O} strokeWidth={1.5} />
    </>
  ),
  // ---- Mystic ----
  'mystic-seer': (
    <>
      <defs><radialGradient id="ms-o" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stopColor="#e6dcff" /><stop offset="0.6" stopColor="#8f7bff" /><stop offset="1" stopColor="#3a2a8a" /></radialGradient></defs>
      <path d="M14 58 L20 48 H44 L50 58 Z" fill="#5a4a7a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={32} cy={28} r={21} fill="url(#ms-o)" stroke={O} strokeWidth={2.4} />
      <path d="M18 18 Q24 10 34 9" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <path d="M20 30 Q32 22 44 30 Q32 38 20 30 Z" fill="#f6f0ff" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
      <circle cx={32} cy={30} r={4.5} fill="#2a62a0" stroke={O} strokeWidth={1.2} /><circle cx={32} cy={30} r={2} fill={O} />
    </>
  ),
  'mystic-barrier': (
    <>
      <defs><radialGradient id="mb-d" cx="0.5" cy="1" r="1"><stop offset="0" stopColor="#d6e8ff" stopOpacity={0.2} /><stop offset="1" stopColor="#6a9aff" stopOpacity={0.65} /></radialGradient></defs>
      <path d="M4 54 A28 28 0 0 1 60 54 Z" fill="url(#mb-d)" stroke="#bcd4ff" strokeWidth={3} />
      <path d="M10 48 A22 22 0 0 1 24 28" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.85} />
      <path d="M32 40 L40 44 V52 Q40 58 32 60 Q24 58 24 52 V44 Z" fill="#e8f0ff" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M2 56 H62" stroke={O} strokeWidth={3} strokeLinecap="round" />
      <path d="M8 14 l3 4 l-3 4 M54 12 l3 4 l-3 4" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  'mystic-researcher': (
    <>
      <path d="M4 14 Q18 8 32 16 Q46 8 60 14 V50 Q46 44 32 52 Q18 44 4 50 Z" fill="#f2e6c4" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M32 16 V52" stroke="#a88a4a" strokeWidth={2} />
      <path d="M10 24 Q18 21 26 25 M10 32 Q18 29 26 33 M38 25 Q46 21 54 24 M38 33 Q46 29 54 32" stroke="#8a6a3a" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <circle cx={44} cy={42} r={10} fill="#cfe8ff" fillOpacity={0.55} stroke={O} strokeWidth={2.4} />
      <path d="M51 49 L60 58" stroke={O} strokeWidth={5} strokeLinecap="round" /><path d="M51 49 L60 58" stroke="#8a5a2a" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M38 38 Q40 35 44 35" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  'mystic-vines': (
    <>
      <path d="M6 58 Q10 44 22 40 Q34 36 30 24 Q26 12 38 6" fill="none" stroke={O} strokeWidth={8} strokeLinecap="round" />
      <path d="M6 58 Q10 44 22 40 Q34 36 30 24 Q26 12 38 6" fill="none" stroke="#3a2a52" strokeWidth={5} strokeLinecap="round" />
      <path d="M58 58 Q54 46 44 44 Q34 42 40 32 Q46 22 36 16" fill="none" stroke={O} strokeWidth={7} strokeLinecap="round" />
      <path d="M58 58 Q54 46 44 44 Q34 42 40 32 Q46 22 36 16" fill="none" stroke="#4a3a6a" strokeWidth={4} strokeLinecap="round" />
      <path d="M10 50 Q16 42 22 40" stroke="#8f7bff" strokeWidth={1.5} fill="none" opacity={0.8} />
      {[[24, 38, -30], [32, 28, 40], [44, 42, 20], [38, 14, -50]].map(([x, y, r], i) => <path key={i} d="M0 0 Q6 -5 12 0 Q6 5 0 0Z" fill="#6a4a9a" stroke={O} strokeWidth={1.4} transform={`translate(${x} ${y}) rotate(${r})`} />)}
      <path d="M18 56 l4 -6 M48 56 l-3 -6" stroke="#3a2a52" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'mystic-levitate': (
    <>
      <ellipse cx={32} cy={58} rx={16} ry={3.5} fill="#000" opacity={0.3} />
      <path d="M20 54 H44" stroke="#c9b8ff" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="3 4" />
      <circle cx={32} cy={14} r={6.5} fill="#e8c8a0" stroke={O} strokeWidth={2} />
      <path d="M22 44 L24 24 Q32 20 40 24 L42 44 Z" fill="#6a4aa8" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M26 26 L30 42" stroke="#a98aff" strokeWidth={1.8} opacity={0.8} />
      <path d="M24 28 L14 36 M40 28 L50 36" stroke={O} strokeWidth={4} strokeLinecap="round" />
      <path d="M24 28 L14 36 M40 28 L50 36" stroke="#6a4aa8" strokeWidth={2} strokeLinecap="round" />
      <path d="M27 44 L25 50 M37 44 L39 50" stroke={O} strokeWidth={4} strokeLinecap="round" />
      <path d="M8 24 Q12 18 8 12 M56 24 Q52 18 56 12" stroke="#c9b8ff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </>
  ),
  'mystic-void-bolt': (
    <>
      <defs><radialGradient id="mv-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff" /><stop offset="0.35" stopColor="#c9b8ff" /><stop offset="1" stopColor="#4a2a9a" stopOpacity={0} /></radialGradient></defs>
      <circle cx={42} cy={22} r={22} fill="url(#mv-g)" />
      <path d="M2 54 Q20 44 34 28" stroke="#6a3ac8" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.6} />
      <path d="M2 54 Q20 44 34 28" stroke="#a98aff" strokeWidth={4} strokeLinecap="round" fill="none" />
      <circle cx={42} cy={22} r={10} fill="#1a0a3a" stroke="#c9b8ff" strokeWidth={2.5} />
      <circle cx={42} cy={22} r={4} fill="#fff" opacity={0.9} />
      <path d="M8 60 l6 -4 M16 54 l4 -2 M4 46 l6 -2" stroke="#c9b8ff" strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  'mystic-illusion': (
    <>
      <defs><linearGradient id="mi-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6f0ff" /><stop offset="1" stopColor="#a98aff" /></linearGradient></defs>
      <path d="M14 14 Q32 8 50 14 Q54 34 44 46 Q38 56 32 56 Q26 56 20 46 Q10 34 14 14 Z" fill="url(#mi-m)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" opacity={0.5} transform="translate(6 -2)" />
      <path d="M12 16 Q30 10 48 16 Q52 36 42 48 Q36 58 30 58 Q24 58 18 48 Q8 36 12 16 Z" fill="url(#mi-m)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M18 28 Q24 24 28 30 Q23 33 18 28 Z M34 30 Q38 24 44 28 Q40 33 34 30 Z" fill={O} />
      <path d="M24 44 Q31 49 38 44" fill="none" stroke={O} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M16 20 Q22 14 30 14" stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.9} />
      <path d="M52 8 l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 Z" fill="#fff1b0" />
    </>
  ),
  'mystic-healing': (
    <>
      <defs><radialGradient id="mh-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#d6ffc0" /><stop offset="1" stopColor="#7ae05a" stopOpacity={0} /></radialGradient></defs>
      <circle cx={32} cy={30} r={28} fill="url(#mh-g)" />
      <path d="M26 20 H38 V26 H44 V38 H38 V44 H26 V38 H20 V26 H26 Z" fill="#7ae05a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M28 22 H36 M22 28 V36" stroke="#d6ffc0" strokeWidth={2} strokeLinecap="round" />
      <path d="M6 56 Q8 44 18 42 L26 50 Q16 56 6 56 Z M58 56 Q56 44 46 42 L38 50 Q48 56 58 56 Z" fill="#e8c8a0" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M12 10 l2 4 l4 1 l-4 2 l-1 4 l-2 -4 l-4 -1 l4 -2 Z M52 8 l2 3 l3 1 l-3 1 l-1 3 l-2 -3 l-3 -1 l3 -1 Z" fill="#fff6c0" />
    </>
  ),
  'mystic-double': (
    <>
      <path d="M40 18 a7 7 0 1 1 0.1 0 Z" fill="#c9b8ff" opacity={0.55} stroke="#c9b8ff" strokeWidth={1.5} strokeDasharray="3 2" />
      <path d="M30 56 L32 30 Q42 26 52 30 L54 56 Z" fill="#c9b8ff" opacity={0.5} stroke="#c9b8ff" strokeWidth={1.5} strokeDasharray="3 2" strokeLinejoin="round" />
      <circle cx={22} cy={16} r={7.5} fill="#e8c8a0" stroke={O} strokeWidth={2.2} />
      <path d="M10 58 L13 30 Q22 25 31 30 L34 58 Z" fill="#6a4aa8" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M16 32 L15 52" stroke="#a98aff" strokeWidth={2} opacity={0.8} strokeLinecap="round" />
      <path d="M44 6 l1.5 3 l3 1 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1 Z" fill="#fff1b0" />
    </>
  ),
  'mystic-chasm': (
    <>
      <defs><linearGradient id="mc-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0414" /><stop offset="1" stopColor="#4a1a6a" /></linearGradient></defs>
      <path d="M2 28 L22 24 L28 30 L24 40 L30 52 L22 62 H2 Z" fill="#8a6a4a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M62 24 L44 26 L38 34 L42 42 L36 52 L42 62 H62 Z" fill="#8a6a4a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M22 24 L44 26 L38 34 L42 42 L36 52 L42 62 H22 L30 52 L24 40 L28 30 Z" fill="url(#mc-g)" />
      <path d="M32 36 L30 40 M36 48 L34 54" stroke="#c9b8ff" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
      <path d="M2 28 L22 24 M62 24 L44 26" stroke="#c4a47a" strokeWidth={2} strokeLinecap="round" />
      <path d="M8 36 l4 2 M52 38 l-4 2 M10 48 l4 -2" stroke="#5a4028" strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  'mystic-voidling': (
    <>
      <defs><radialGradient id="mvo-b" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#6a3ac8" /><stop offset="1" stopColor="#120828" /></radialGradient></defs>
      <path d="M32 6 Q52 8 54 30 Q56 44 50 50 L52 58 L44 52 L38 60 L32 52 L26 60 L20 52 L12 58 L14 50 Q8 44 10 30 Q12 8 32 6 Z" fill="url(#mvo-b)" stroke="#c9b8ff" strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={24} cy={28} r={6} fill="#fff6c0" stroke={O} strokeWidth={1.6} /><circle cx={42} cy={28} r={6} fill="#fff6c0" stroke={O} strokeWidth={1.6} />
      <circle cx={25.5} cy={29} r={2.6} fill={O} /><circle cx={43.5} cy={29} r={2.6} fill={O} />
      <path d="M26 40 Q33 45 40 40" fill="none" stroke="#c9b8ff" strokeWidth={2} strokeLinecap="round" />
      <path d="M18 14 Q24 8 32 8" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.5} />
    </>
  ),
};
