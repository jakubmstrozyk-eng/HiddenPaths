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

/** The golden halo behind every Gift (Jacob, 2026-12-10): a soft sun and four sparks, so a Gift reads as rare at a glance. */
const giftHalo = (id: string) => (
  <>
    <defs><radialGradient id={id} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff4c0" stopOpacity={0.9} /><stop offset="0.6" stopColor="#ffd66a" stopOpacity={0.35} /><stop offset="1" stopColor="#ffd66a" stopOpacity={0} /></radialGradient></defs>
    <circle cx={32} cy={32} r={30} fill={`url(#${id})`} />
    <path d="M8 10 l2 -4 l2 4 l-2 4 Z M54 8 l2 -4 l2 4 l-2 4 Z M6 52 l2 -4 l2 4 l-2 4 Z M54 54 l2 -4 l2 4 l-2 4 Z" fill="#ffe9a0" stroke="#c8901e" strokeWidth={0.8} />
  </>
);

export const ART_V2: Record<string, ReactNode> = {
  // ---- Gifts (Jacob, 2026-12-10) ----
  'gift-breath': (
    <>
      {giftHalo('gb-h')}
      <path d="M32 50 C16 40 12 30 18 22 C24 16 30 20 32 24 C34 20 40 16 46 22 C52 30 48 40 32 50 Z" fill="#ff7a8a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M22 26 Q24 22 28 24" stroke="#ffd0d8" strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M6 36 Q18 30 26 38 Q34 46 46 40 Q56 34 60 40" stroke="#8ae0d0" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M4 46 Q16 42 24 48 Q32 54 44 50" stroke="#bff4ea" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M50 14 Q56 18 52 24 Q48 20 50 14 Z" fill="#7ae05a" stroke={O} strokeWidth={1.4} />
    </>
  ),
  'gift-path': (
    <>
      {giftHalo('gp-h')}
      <path d="M20 62 Q26 40 32 30 Q38 20 46 4 L54 4 Q46 22 42 32 Q36 46 34 62 Z" fill="#3a2e4a" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M26 60 Q32 42 38 30 Q44 18 50 6" stroke="#ffe9a0" strokeWidth={1.6} fill="none" strokeDasharray="3 4" />
      {[[27, 52, -12], [35, 38, -20], [43, 22, -25]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={3.4} ry={5.4} transform={`rotate(${r} ${x} ${y})`} fill="#ffd66a" stroke={O} strokeWidth={1.4} />
      ))}
      <path d="M10 20 Q14 16 18 20 M12 30 Q16 26 20 30" stroke="#9a8ac8" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
    </>
  ),
  'gift-stone-eye': (
    <>
      {giftHalo('gse-h')}
      <defs><radialGradient id="gse-i" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff" /><stop offset="0.45" stopColor="#7ad8ff" /><stop offset="1" stopColor="#2a5aa8" /></radialGradient></defs>
      <path d="M4 32 Q32 6 60 32 Q32 58 4 32 Z" fill="#f4ecd8" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M32 18 L42 32 L32 46 L22 32 Z" fill="url(#gse-i)" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M32 24 L36 32 L32 40 L28 32 Z" fill="#1a2a4a" />
      <path d="M30 26 l2 -2" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
      <path d="M8 20 l-4 -6 M18 12 l-2 -7 M32 8 v-6 M46 12 l2 -7 M56 20 l4 -6" stroke="#ffd66a" strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  'gift-whisper': (
    <>
      {giftHalo('gw-h')}
      <path d="M14 58 Q10 40 16 28 Q22 14 34 12 Q48 12 50 26 Q52 34 46 38 L48 46 L42 46 L40 54 Q30 58 26 52 L24 58 Z" fill="#8a7ab8" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M22 26 Q28 18 38 20" stroke="#c8bcf0" strokeWidth={2} fill="none" strokeLinecap="round" />
      <circle cx={40} cy={30} r={2.4} fill="#ffe9a0" stroke={O} strokeWidth={1.2} />
      <path d="M52 30 Q58 28 60 22 M52 38 Q60 38 62 32 M50 46 Q56 48 60 44" stroke="#ffe9a0" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  'gift-blessing': (
    <>
      {giftHalo('gbl-h')}
      <circle cx={32} cy={30} r={12} fill="#ffd040" stroke={O} strokeWidth={2.2} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return <path key={i} d={`M${32 + Math.cos(a) * 16} ${30 + Math.sin(a) * 16} L${32 + Math.cos(a) * 24} ${30 + Math.sin(a) * 24}`} stroke="#ffb020" strokeWidth={3} strokeLinecap="round" />;
      })}
      <path d="M26 28 Q32 24 38 28" stroke="#fff4c0" strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M12 58 Q32 48 52 58" stroke="#c8901e" strokeWidth={3} fill="none" strokeLinecap="round" />
      <text x={32} y={35} textAnchor="middle" fontSize={11} fontWeight={800} fill="#7a4a00">+10</text>
    </>
  ),
  'gift-storm': (
    <>
      {giftHalo('gs-h')}
      <path d="M10 24 Q8 12 20 12 Q24 4 34 6 Q44 4 48 12 Q58 12 56 24 Z" fill="#5a6488" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M16 18 Q24 14 30 16" stroke="#9aa8d0" strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M34 24 L24 40 L32 40 L26 60 L44 34 L35 34 L42 24 Z" fill="#ffe24a" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M33 28 L28 37" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
  'gift-shield': (
    <>
      {giftHalo('gsh-h')}
      <defs><linearGradient id="gsh-s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d8ecff" /><stop offset="1" stopColor="#6a8ac8" /></linearGradient></defs>
      <path d="M32 6 L54 14 Q54 40 32 58 Q10 40 10 14 Z" fill="url(#gsh-s)" fillOpacity={0.85} stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M20 20 Q26 26 22 34 M32 16 Q36 26 30 32 Q26 38 32 46 M44 20 Q38 28 42 36" stroke="#fff6d0" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.9} />
      <circle cx={22} cy={34} r={1.8} fill="#ffe9a0" /><circle cx={32} cy={46} r={1.8} fill="#ffe9a0" /><circle cx={42} cy={36} r={1.8} fill="#ffe9a0" />
    </>
  ),
  'gift-echo': (
    <>
      {giftHalo('ge-h')}
      <path d="M18 50 Q10 40 14 30 L22 14 Q26 10 28 16 L26 28 L36 12 Q40 8 42 14 L36 30 L44 20 Q48 16 50 22 L42 40 Q38 52 28 54 Z" fill="#e8b888" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M12 26 Q6 32 12 40 M8 20 Q-1 32 8 46" stroke="#ffd66a" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.9} />
      <path d="M52 30 Q58 36 52 44 M56 24 Q65 36 56 50" stroke="#ffd66a" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.9} />
    </>
  ),
  'gift-star': (
    <>
      {giftHalo('gst-h')}
      <path d="M12 46 Q14 30 26 26 L30 14 L36 24 Q50 24 54 38 Q56 48 46 52 L20 54 Q12 54 12 46 Z" fill="#4a4a7a" fillOpacity={0.85} stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M30 14 L26 6 L34 12" fill="#4a4a7a" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={42} cy={36} r={2.4} fill="#bfefff" />
      <path d="M50 8 l2.5 5 l5.5 .8 l-4 3.8 l1 5.4 l-5 -2.6 l-5 2.6 l1 -5.4 l-4 -3.8 l5.5 -.8 Z" fill="#fff4c0" stroke="#c8901e" strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M18 46 Q24 42 30 46" stroke="#8a8ac8" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </>
  ),
  'gift-plenty': (
    <>
      {giftHalo('gpl-h')}
      <defs><linearGradient id="gpl-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2c070" /><stop offset="1" stopColor="#b06a2a" /></linearGradient></defs>
      <path d="M8 46 Q8 30 22 30 Q30 24 42 28 Q58 30 56 46 Q56 54 46 54 H18 Q8 54 8 46 Z" fill="url(#gpl-b)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M20 34 L16 44 M30 31 L27 43 M40 31 L38 43 M50 35 L48 45" stroke="#7a4418" strokeWidth={2} strokeLinecap="round" />
      <path d="M16 34 Q24 30 30 32" stroke="#ffe2a8" strokeWidth={2} fill="none" strokeLinecap="round" />
      <text x={32} y={22} textAnchor="middle" fontSize={14} fontWeight={800} fill="#fff4c0" stroke={O} strokeWidth={1.2}>×3</text>
    </>
  ),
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
  // ---- Elder ----
  'elder-wisdom': (
    <>
      <defs>{gold('ew-g')}</defs>
      <path d="M6 16 Q20 10 32 18 Q44 10 58 16 V52 Q44 46 32 54 Q20 46 6 52 Z" fill="#e8d4a0" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M32 18 V54" stroke="#a8864a" strokeWidth={2} />
      <path d="M10 26 Q19 23 28 27 M10 34 Q19 31 28 35 M36 27 Q45 23 54 26 M36 35 Q45 31 54 34" stroke="#8a6a3a" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <circle cx={32} cy={8} r={6} fill="url(#ew-g)" stroke={O} strokeWidth={1.8} />
      <path d="M32 2 V0 M26 4 L24 2 M38 4 L40 2" stroke="#ffd34d" strokeWidth={2.2} strokeLinecap="round" />
    </>
  ),
  'elder-nature': (
    <>
      <path d="M32 60 V26" stroke={O} strokeWidth={7} strokeLinecap="round" />
      <path d="M32 60 V26" stroke="#6a8a3a" strokeWidth={4} strokeLinecap="round" />
      <path d="M32 40 Q14 40 10 22 Q28 22 32 40 Z" fill="#7ae05a" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M32 34 Q50 34 54 16 Q36 16 32 34 Z" fill="#5ab04a" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M16 26 Q24 28 30 36 M50 20 Q42 22 34 30" stroke="#c6ff9a" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <circle cx={32} cy={20} r={7} fill="#ff9ac8" stroke={O} strokeWidth={2} /><circle cx={32} cy={20} r={3} fill="#ffe066" />
      <path d="M8 60 H56" stroke="#4a3a22" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'elder-herb': (
    <>
      <path d="M32 60 Q30 40 32 18" stroke={O} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M32 60 Q30 40 32 18" stroke="#5a9a3a" strokeWidth={3} fill="none" strokeLinecap="round" />
      {[[-1, 44], [1, 36], [-1, 28], [1, 20]].map(([d, y], i) => <path key={i} d={`M31 ${y} Q${31 + d! * 20} ${y! - 12} ${31 + d! * 22} ${y! - 2} Q${31 + d! * 10} ${y! + 6} 31 ${y}Z`} fill={i % 2 ? '#5ab04a' : '#8ae060'} stroke={O} strokeWidth={1.8} strokeLinejoin="round" />)}
      <path d="M32 6 h0 M26 10 h12 M32 4 v12" stroke="#ff6a6a" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  'elder-power-potion': (
    <>
      <defs><linearGradient id="ep-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb347" /><stop offset="1" stopColor="#d8451a" /></linearGradient></defs>
      <path d="M26 6 H38 V18 L50 46 Q54 58 42 58 H22 Q10 58 14 46 L26 18 Z" fill="#dff4ff" fillOpacity={0.5} stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M20 38 H44 L50 48 Q52 56 42 56 H22 Q12 56 14 48 Z" fill="url(#ep-l)" />
      <path d="M24 6 H40" stroke={O} strokeWidth={4} strokeLinecap="round" /><rect x={27} y={2} width={10} height={6} rx={1.5} fill="#a8793a" stroke={O} strokeWidth={1.6} />
      <path d="M26 20 L20 38" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      <path d="M28 46 l4 -6 l4 6" stroke="#fff1b0" strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  'elder-beast-master': (
    <>
      <defs>{gold('ebm-g')}</defs>
      <path d="M8 36 Q4 14 22 12 Q26 20 32 20 Q38 20 42 12 Q60 14 56 36 Q54 52 32 56 Q10 52 8 36 Z" fill="#a8723a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M22 12 L18 2 L28 10 M42 12 L46 2 L36 10" fill="#8a5a2a" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={24} cy={32} r={3.2} fill="#ffe066" stroke={O} strokeWidth={1.5} /><circle cx={40} cy={32} r={3.2} fill="#ffe066" stroke={O} strokeWidth={1.5} />
      <path d="M24 32 v0 M40 32 v0" stroke={O} strokeWidth={2} strokeLinecap="round" />
      <path d="M26 44 Q32 40 38 44 Q32 52 26 44 Z" fill="#3a2410" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M14 22 Q20 18 26 20" stroke="#e8b078" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M44 56 L56 62 L60 52" fill="none" stroke="url(#ebm-g)" strokeWidth={0} />
      <circle cx={52} cy={12} r={5} fill="url(#ebm-g)" stroke={O} strokeWidth={1.6} />
    </>
  ),
  'elder-mistral': (
    <>
      <path d="M4 22 Q20 14 34 22 Q46 28 52 20 Q56 14 50 12" fill="none" stroke="#bfe4ff" strokeWidth={5} strokeLinecap="round" />
      <path d="M4 36 Q22 28 38 36 Q52 42 58 32" fill="none" stroke="#7fd3ff" strokeWidth={5} strokeLinecap="round" />
      <path d="M8 50 Q24 44 36 50 Q46 54 54 48" fill="none" stroke="#e8f6ff" strokeWidth={4} strokeLinecap="round" />
      {[[56, 22], [60, 34], [12, 46]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l6 -3`} stroke="#fff" strokeWidth={2} strokeLinecap="round" />)}
      <path d="M44 4 L50 4 L46 12 L52 12 L40 24 L43 15 L38 15 Z" fill="#fff1b0" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
    </>
  ),
  'elder-vision': (
    <>
      <defs><radialGradient id="ev-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff6c0" /><stop offset="1" stopColor="#ffd34d" stopOpacity={0} /></radialGradient></defs>
      <circle cx={32} cy={32} r={30} fill="url(#ev-g)" />
      <path d="M4 32 Q32 8 60 32 Q32 56 4 32 Z" fill="#f6f0e0" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx={32} cy={32} r={12} fill="#7a4ad0" stroke={O} strokeWidth={2} />
      <circle cx={32} cy={32} r={5} fill={O} /><circle cx={28} cy={28} r={2.6} fill="#fff" />
      <path d="M32 4 V10 M14 10 L18 15 M50 10 L46 15 M32 60 V54" stroke="#ffd34d" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'elder-beast-form': (
    <>
      <path d="M14 56 Q6 40 14 28 Q18 18 30 16 Q40 12 48 18 L58 14 L56 26 Q60 40 52 56 Z" fill="#8a5a3a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M30 16 L28 6 L38 14 M48 18 L54 8 L52 20" fill="#6a4228" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={42} cy={26} r={3} fill="#ffe066" stroke={O} strokeWidth={1.4} />
      <path d="M44 38 L50 36 L48 42 L44 40 Z" fill="#fff" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M18 34 Q24 28 32 30 M20 46 Q28 40 36 44" stroke="#c89a6a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M6 14 l4 2 M4 22 l5 0 M8 8 l3 3" stroke="#c9b8ff" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  'elder-fill': (
    <>
      <path d="M12 12 H52 L46 52 Q45 58 38 58 H26 Q19 58 18 52 Z" fill="#dff4ff" fillOpacity={0.45} stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M15 28 H49 L46 50 Q45 56 38 56 H26 Q19 56 18 50 Z" fill="#4ab0f0" />
      <path d="M15 28 Q24 24 32 28 T49 28" fill="none" stroke="#bfe4ff" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M18 16 L21 44" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
      <path d="M32 2 Q28 8 32 11 Q36 8 32 2 Z" fill="#7fd3ff" stroke={O} strokeWidth={1.4} />
      <path d="M26 42 q3 -4 6 0 t6 0" fill="none" stroke="#e8f6ff" strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  'elder-spirit': (
    <>
      <defs><linearGradient id="es-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2fbff" /><stop offset="1" stopColor="#8ad0ff" stopOpacity={0.2} /></linearGradient></defs>
      <path d="M32 4 Q50 4 50 24 Q52 38 46 48 L52 58 L42 52 L36 60 L32 52 L26 60 L22 52 L12 58 L18 48 Q12 38 14 24 Q14 4 32 4 Z" fill="url(#es-g)" stroke="#bfe4ff" strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M22 24 Q26 20 30 24 Q26 28 22 24 Z M36 24 Q40 20 44 24 Q40 28 36 24 Z" fill="#2a4a7a" />
      <path d="M28 36 Q32 40 36 36" fill="none" stroke="#2a4a7a" strokeWidth={2} strokeLinecap="round" />
      <path d="M8 40 Q4 30 8 22 M56 40 Q60 30 56 22" stroke="#bfe4ff" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeDasharray="3 3" />
    </>
  ),
  'elder-life-potion': (
    <>
      <defs><linearGradient id="el-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7a8a" /><stop offset="1" stopColor="#b01a3a" /></linearGradient></defs>
      <circle cx={32} cy={38} r={20} fill="#ffe8ec" fillOpacity={0.45} stroke={O} strokeWidth={2.4} />
      <path d="M13 38 A19 19 0 0 0 51 38 Z" fill="url(#el-l)" />
      <rect x={27} y={6} width={10} height={14} rx={2} fill="#dff4ff" fillOpacity={0.6} stroke={O} strokeWidth={2.2} />
      <rect x={26} y={2} width={12} height={6} rx={2} fill="#a8793a" stroke={O} strokeWidth={1.6} />
      <path d="M32 50 Q22 42 24 36 Q28 32 32 38 Q36 32 40 36 Q42 42 32 50 Z" fill="#fff" stroke={O} strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M20 30 Q24 24 30 24" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.7} />
    </>
  ),
  // ---- Diver ----
  'diver-fish': (
    <>
      <defs><linearGradient id="df-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7ad0d0" /><stop offset="1" stopColor="#2f7aa0" /></linearGradient></defs>
      <path d="M6 32 Q22 8 44 32 Q22 56 6 32 Z" fill="url(#df-b)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M44 32 L60 16 Q56 32 60 48 Z" fill="#3a8aa8" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M22 14 Q28 8 34 16" fill="#2f6a90" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={16} cy={29} r={3.2} fill="#fff" stroke={O} strokeWidth={1.5} /><circle cx={15.5} cy={29} r={1.4} fill={O} />
      <path d="M26 22 Q30 32 26 42 M32 24 Q36 32 32 40" stroke="#bfe9f0" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <path d="M10 22 Q16 18 22 20" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
    </>
  ),
  'diver-waterborn': (
    <>
      <defs><linearGradient id="dw-d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9adcff" /><stop offset="1" stopColor="#2a7ac8" /></linearGradient></defs>
      <path d="M32 4 Q52 28 48 42 Q44 56 32 56 Q20 56 16 42 Q12 28 32 4 Z" fill="url(#dw-d)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M24 38 Q26 46 34 46" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
      {[56, 61].map((y, i) => <path key={y} d={`M2 ${y} q7 -5 15 0 t15 0 t15 0 t15 0`} fill="none" stroke={i ? '#4ab0f0' : '#9adcff'} strokeWidth={3} strokeLinecap="round" />)}
    </>
  ),
  'diver-blowpipe': (
    <>
      <defs>{wood('db-w')}</defs>
      <path d="M4 50 L44 24" stroke={O} strokeWidth={9} strokeLinecap="round" />
      <path d="M4 50 L44 24" stroke="url(#db-w)" strokeWidth={6} strokeLinecap="round" />
      <path d="M8 46 L40 26" stroke="#e8c088" strokeWidth={1.5} strokeLinecap="round" opacity={0.8} />
      <path d="M12 50 L16 44 M24 42 L28 36 M34 34 L38 28" stroke="#4a2a12" strokeWidth={2} strokeLinecap="round" />
      <path d="M48 22 L60 14" stroke="#d4b07a" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M58 10 L62 12 L60 17 Z" fill="#7ae05a" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      {[[50, 30], [55, 36], [60, 41]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.8 - i * 0.5} fill="#7ae05a" stroke="#2a6a1a" strokeWidth={0.8} />)}
    </>
  ),
  'diver-camouflage': (
    <>
      <path d="M4 40 Q16 14 32 14 Q48 14 60 40 Q48 52 32 52 Q16 52 4 40 Z" fill="#4a7a5a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      {[[18, 30, 6], [34, 24, 7], [46, 36, 6], [26, 42, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={['#7aa86a', '#2f5a3a', '#9ac080', '#3a6a4a'][i]} />)}
      <circle cx={24} cy={28} r={3.5} fill="#ffe066" stroke={O} strokeWidth={1.5} /><circle cx={24} cy={28} r={1.5} fill={O} />
      <path d="M8 56 Q16 50 24 56 T40 56 T56 56" fill="none" stroke="#7fd3ff" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M12 22 Q18 16 26 15" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.5} />
    </>
  ),
  'diver-fillet': (
    <>
      <defs>{steel('dfi-s')}<linearGradient id="dfi-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb08a" /><stop offset="1" stopColor="#e0683a" /></linearGradient></defs>
      <path d="M4 50 Q16 30 36 34 Q50 36 60 50 Q40 60 4 50 Z" fill="url(#dfi-f)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M12 46 Q28 40 50 48" stroke="#ffd8c0" strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M26 6 L36 6 L44 36 L38 40 Z" fill="url(#dfi-s)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M30 8 L38 34" stroke="#fff" strokeWidth={1.6} opacity={0.8} strokeLinecap="round" />
      <path d="M26 6 L16 4" stroke={O} strokeWidth={5} strokeLinecap="round" />
      <path d="M26 6 L16 4" stroke="#8a5a2a" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  'diver-agility': (
    <>
      <circle cx={32} cy={12} r={6.5} fill="#e8c8a0" stroke={O} strokeWidth={2} />
      <path d="M30 20 L36 34 L52 28 M32 22 L18 28 L10 20 M36 34 L28 46 L36 58 M36 34 L48 46 L44 58" fill="none" stroke={O} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 20 L36 34 L52 28 M32 22 L18 28 L10 20 M36 34 L28 46 L36 58 M36 34 L48 46 L44 58" fill="none" stroke="#4aa0c8" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 40 Q10 36 16 40 M2 50 Q8 46 14 50" stroke="#bfe4ff" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </>
  ),
  'diver-toxin': (
    <>
      <defs><linearGradient id="dt-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b6ff6a" /><stop offset="1" stopColor="#3a9a2a" /></linearGradient></defs>
      <path d="M32 4 Q52 26 50 40 Q48 58 32 58 Q16 58 14 40 Q12 26 32 4 Z" fill="url(#dt-l)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M22 34 Q23 44 30 48" stroke="#eaffc0" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
      <circle cx={26} cy={40} r={2.6} fill="#e8ffd0" /><circle cx={40} cy={44} r={3.4} fill="#e8ffd0" />
      <path d="M26 28 h12 M28 24 v8 M36 24 v8" stroke="#1a3a12" strokeWidth={0} />
      <circle cx={30} cy={32} r={2.4} fill="#1a3a12" /><circle cx={38} cy={32} r={2.4} fill="#1a3a12" />
      <path d="M28 40 H40" stroke="#1a3a12" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  'diver-sleep': (
    <>
      <circle cx={30} cy={34} r={22} fill="#3a4a7a" stroke={O} strokeWidth={2.4} />
      <path d="M44 20 A22 22 0 1 0 50 44 A16 16 0 0 1 44 20 Z" fill="#c9d8ff" stroke={O} strokeWidth={0} />
      <path d="M20 40 Q28 46 36 40" fill="none" stroke={O} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M20 30 Q24 27 28 30 M32 30 Q36 27 40 30" fill="none" stroke={O} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M44 6 h8 l-8 8 h8 M54 18 h6 l-6 6 h6" fill="none" stroke="#e6dcff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  'diver-flow': (
    <>
      {[16, 30, 44].map((y, i) => <path key={y} d={`M2 ${y} Q16 ${y - 12} 32 ${y} T62 ${y}`} fill="none" stroke={O} strokeWidth={8} strokeLinecap="round" opacity={0.0} />)}
      <path d="M2 18 Q16 6 32 18 T62 18" fill="none" stroke="#9adcff" strokeWidth={6} strokeLinecap="round" />
      <path d="M2 32 Q16 20 32 32 T62 32" fill="none" stroke="#4ab0f0" strokeWidth={6} strokeLinecap="round" />
      <path d="M2 46 Q16 34 32 46 T62 46" fill="none" stroke="#2a7ac8" strokeWidth={6} strokeLinecap="round" />
      <path d="M6 15 Q14 10 22 14 M6 29 Q14 24 22 28" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M50 56 l6 -4 l-1 7 Z" fill="#e8f6ff" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
    </>
  ),
  'diver-water-bolt': (
    <>
      <defs><radialGradient id="dwb-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff" /><stop offset="0.5" stopColor="#7fd3ff" /><stop offset="1" stopColor="#2a7ac8" stopOpacity={0} /></radialGradient></defs>
      <circle cx={44} cy={24} r={20} fill="url(#dwb-g)" />
      <path d="M2 56 Q18 46 34 30" stroke="#2a7ac8" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.6} />
      <path d="M2 56 Q18 46 34 30" stroke="#9adcff" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M44 8 Q56 22 52 30 Q48 40 40 36 Q32 32 34 24 Q36 16 44 8 Z" fill="#4ab0f0" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M40 22 Q42 28 46 30" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {[[8, 44], [16, 56], [4, 36]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4 - i * 0.4} fill="#bfe4ff" />)}
    </>
  ),
  'diver-bloodlust': (
    <>
      <path d="M32 4 Q56 26 50 42 Q46 58 32 58 Q18 58 14 42 Q8 26 32 4 Z" fill="#c8321a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M32 18 Q44 32 42 42 Q40 50 32 50 Q24 50 22 42 Q20 32 32 18 Z" fill="#ff6a3a" />
      <path d="M26 44 L29 36 L32 44 L35 36 L38 44" stroke="#fff1d0" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 22 Q24 14 30 10" stroke="#ffb0a0" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M52 52 l6 6 M10 52 l-6 6 M32 62 v-2" stroke="#ff8a5a" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  // ---- Gourmet ----
  'gourmet-fish': (
    <>
      <defs><linearGradient id="gf-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc088" /><stop offset="1" stopColor="#e0683a" /></linearGradient></defs>
      <path d="M4 32 Q20 10 42 32 Q20 54 4 32 Z" fill="url(#gf-b)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M42 32 L58 18 Q54 32 58 46 Z" fill="#d0583a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx={14} cy={29} r={3} fill="#fff" stroke={O} strokeWidth={1.5} /><circle cx={13.5} cy={29} r={1.3} fill={O} />
      <path d="M24 22 Q28 32 24 42 M30 24 Q34 32 30 40" stroke="#ffe0c0" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <path d="M8 22 Q14 17 20 19" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M46 8 q4 -4 8 0 M50 4 v-2" stroke="#fff1b0" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </>
  ),
  'gourmet-seasoning': (
    <>
      <path d="M20 22 H44 L48 54 Q48 60 40 60 H24 Q16 60 16 54 Z" fill="#dff4ff" fillOpacity={0.5} stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M18 36 H46 L48 54 Q48 58 40 58 H24 Q16 58 16 54 Z" fill="#e8a838" />
      <path d="M18 14 Q32 6 46 14 L44 22 H20 Z" fill="#9aa4b4" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      {[24, 32, 40].map((x) => <circle key={x} cx={x} cy={15} r={1.8} fill={O} />)}
      <path d="M22 26 L24 50" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
      {[[10, 6], [54, 8], [56, 22], [6, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.2} fill={['#ffd34d', '#ff8a5a', '#fff1b0', '#c8453a'][i]} />)}
    </>
  ),
  'gourmet-stew': (
    <>
      <path d="M8 28 H56 Q56 56 32 58 Q8 56 8 28 Z" fill="#4a4a56" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <ellipse cx={32} cy={28} rx={24} ry={6} fill="#c8782a" stroke={O} strokeWidth={2} />
      {[[22, 27], [32, 29], [42, 27]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill={['#7ae05a', '#ffd34d', '#e8683a'][i]} />)}
      <path d="M8 28 L2 26 M56 28 L62 26" stroke={O} strokeWidth={4} strokeLinecap="round" />
      <path d="M14 36 Q16 48 24 54" stroke="#8a8a9a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M22 18 Q18 12 22 6 M32 18 Q28 12 32 4 M42 18 Q38 12 42 6" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
      <path d="M50 8 h8 M54 4 v8" stroke="#ff6a6a" strokeWidth={3.4} strokeLinecap="round" />
    </>
  ),
  'gourmet-fisher': (
    <>
      <path d="M10 60 L36 8" stroke={O} strokeWidth={6} strokeLinecap="round" />
      <path d="M10 60 L36 8" stroke="#a8793a" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M36 8 Q60 10 54 36" fill="none" stroke="#e8dcc0" strokeWidth={1.6} />
      <path d="M54 36 q0 8 -6 8 q-4 0 -4 -4" fill="none" stroke="#c0c8d4" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M14 52 Q20 46 28 50 Q20 56 14 52 Z M28 50 L33 47 L33 55 Z" fill="#5fb3b3" stroke={O} strokeWidth={1.6} strokeLinejoin="round" transform="translate(30 -4)" />
      <path d="M4 58 q6 -4 12 0 t12 0 t12 0 t12 0" fill="none" stroke="#4ab0f0" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'gourmet-shark-blade': (
    <>
      <defs>{steel('gsb-s')}</defs>
      <path d="M6 58 Q14 20 50 6 Q46 30 36 46 L28 56 Z" fill="url(#gsb-s)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      {[[22, 38], [28, 30], [34, 22], [40, 15]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l6 3 l-2 -7 Z`} fill="#fff" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />)}
      <path d="M10 52 Q18 28 44 12" stroke="#fff" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M4 58 L14 62 L18 54 L8 50 Z" fill="#6a4220" stroke={O} strokeWidth={2} strokeLinejoin="round" />
    </>
  ),
  'gourmet-groundwater': (
    <>
      <path d="M2 28 H62 V62 H2 Z" fill="#7a5a3a" stroke={O} strokeWidth={2.2} />
      <path d="M2 28 H62" stroke="#4a8a3a" strokeWidth={6} />
      <path d="M10 44 Q22 38 32 44 T54 44 V58 H10 Z" fill="#4ab0f0" opacity={0.85} />
      <path d="M12 46 Q22 41 32 46 T52 46" fill="none" stroke="#bfe4ff" strokeWidth={2} strokeLinecap="round" />
      <path d="M24 28 V10 H40 V28" fill="none" stroke={O} strokeWidth={4.4} strokeLinejoin="round" />
      <path d="M24 28 V10 H40 V28" fill="none" stroke="#a8793a" strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M32 10 V32" stroke="#e8dcc0" strokeWidth={1.6} />
      <path d="M28 32 h8 l-1 8 h-6 Z" fill="#8a5a2a" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M32 2 q-4 6 0 8 q4 -2 0 -8Z" fill="#7fd3ff" stroke={O} strokeWidth={1.2} />
    </>
  ),
  'gourmet-spice': (
    <>
      <circle cx={30} cy={34} r={14} fill="#c8453a" opacity={0.25} />
      <path d="M12 46 Q10 30 22 24 Q32 18 34 28 Q36 18 44 24 Q52 32 46 46 Q30 58 12 46 Z" fill="#d8451a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M20 36 Q26 30 32 34" stroke="#ff9a6a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M34 22 Q38 12 46 10" stroke="#4a8a3a" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      {[[52, 12], [58, 22], [56, 32], [48, 4]].map(([x, y], i) => <path key={i} d={`M${x} ${y! - 4} l1.5 3 l3 1 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1Z`} fill="#fff1b0" />)}
    </>
  ),
  'gourmet-better-food': (
    <>
      <defs>{gold('gbf-g')}</defs>
      <rect x={6} y={26} width={52} height={30} rx={4} fill="#a8793a" stroke={O} strokeWidth={2.4} />
      <path d="M6 34 H58" stroke={O} strokeWidth={2} />
      <path d="M6 26 Q32 10 58 26 Z" fill="#c8964a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <rect x={27} y={32} width={10} height={9} rx={2} fill="url(#gbf-g)" stroke={O} strokeWidth={1.6} />
      <path d="M10 30 Q20 20 30 18" stroke="#f0cc90" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M32 4 l2.4 5 l5 .7 l-3.6 3.6 l.9 5 l-4.7 -2.5 l-4.7 2.5 l.9 -5 l-3.6 -3.6 l5 -.7 Z" fill="url(#gbf-g)" stroke={O} strokeWidth={1.4} strokeLinejoin="round" />
    </>
  ),
  'gourmet-venom-bone': (
    <>
      <path d="M12 52 L48 16" stroke={O} strokeWidth={9} strokeLinecap="round" />
      <path d="M12 52 L48 16" stroke="#f4ecd8" strokeWidth={6} strokeLinecap="round" />
      <circle cx={10} cy={46} r={5.5} fill="#f4ecd8" stroke={O} strokeWidth={2} /><circle cx={18} cy={56} r={5.5} fill="#f4ecd8" stroke={O} strokeWidth={2} />
      <circle cx={54} cy={22} r={5.5} fill="#f4ecd8" stroke={O} strokeWidth={2} /><circle cx={46} cy={10} r={5.5} fill="#f4ecd8" stroke={O} strokeWidth={2} />
      <path d="M26 40 L38 28" stroke="#c8c0a8" strokeWidth={2} strokeLinecap="round" />
      {[[30, 52, 3.2], [44, 46, 2.6], [52, 54, 2.2]].map(([x, y, r], i) => <path key={i} d={`M${x} ${y! - r! * 1.6} Q${x! + r!} ${y} ${x} ${y! + r!} Q${x! - r!} ${y} ${x} ${y! - r! * 1.6}Z`} fill="#7ae05a" stroke="#2a6a1a" strokeWidth={0.8} />)}
    </>
  ),
  'gourmet-recipe': (
    <>
      <path d="M12 6 H44 L52 14 V58 H12 Z" fill="#f2e6c4" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M44 6 V14 H52" fill="#d8c898" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M18 22 H44 M18 30 H40 M18 38 H44 M18 46 H34" stroke="#8a6a3a" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M40 56 Q40 44 48 40 Q52 50 46 58 Z" fill="#7ae05a" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={16} cy={14} r={3} fill="#c8453a" />
      <path d="M52 4 l1.5 3 l3 1 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1 Z" fill="#fff1b0" />
    </>
  ),
  'gourmet-healthy': (
    <>
      <path d="M32 18 Q18 8 10 22 Q4 38 20 50 Q28 56 32 58 Q36 56 44 50 Q60 38 54 22 Q46 8 32 18 Z" fill="#d8453a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M16 22 Q18 16 26 16" stroke="#ff9a8a" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M32 18 Q30 8 40 4 Q42 14 32 18 Z" fill="#7ae05a" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M26 34 H38 M32 28 V40" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  // ---- Explorer ----
  'explorer-traveller': (
    <>
      <circle cx={32} cy={32} r={26} fill="#f6f0e0" stroke={O} strokeWidth={2.6} />
      <circle cx={32} cy={32} r={21} fill="none" stroke="#c8a060" strokeWidth={1.6} />
      <path d="M32 10 L38 32 L32 54 L26 32 Z" fill="#cdd5e2" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M32 10 L38 32 L26 32 Z" fill="#d84a3a" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={32} cy={32} r={3} fill="#ffd34d" stroke={O} strokeWidth={1.4} />
      <path d="M32 3 V7 M32 57 V61 M3 32 H7 M57 32 H61" stroke={O} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M14 20 Q18 14 24 12" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
    </>
  ),
  'explorer-bandages': (
    <>
      <rect x={8} y={20} width={48} height={22} rx={4} fill="#f6f0e0" stroke={O} strokeWidth={2.4} transform="rotate(-18 32 32)" />
      <path d="M20 18 L24 44 M44 14 L48 40" stroke="#d8c8a8" strokeWidth={2} />
      <path d="M26 26 H38 M32 20 V32" stroke="#d8453a" strokeWidth={5} strokeLinecap="round" transform="rotate(-18 32 32)" />
      <path d="M10 48 Q20 56 32 52 Q44 48 56 54" fill="none" stroke="#f6f0e0" strokeWidth={5} strokeLinecap="round" />
      <path d="M10 48 Q20 56 32 52 Q44 48 56 54" fill="none" stroke={O} strokeWidth={1} opacity={0.4} />
    </>
  ),
  'explorer-disarm': (
    <>
      <defs>{steel('xd-s')}</defs>
      <path d="M8 50 L40 14" stroke={O} strokeWidth={8} strokeLinecap="round" />
      <path d="M8 50 L40 14" stroke="url(#xd-s)" strokeWidth={5} strokeLinecap="round" />
      <path d="M44 10 Q56 6 58 18 L52 18 Q52 12 48 14 Z" fill="url(#xd-s)" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M50 38 Q40 36 38 46 Q36 58 50 58 L60 50" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M50 38 Q40 36 38 46 Q36 58 50 58 L60 50" fill="none" stroke="#c8a060" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M52 4 l4 4 M58 12 l5 0 M46 2 l0 5" stroke="#ffd34d" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  'explorer-direction': (
    <>
      <path d="M32 4 L42 30 L32 24 L22 30 Z" fill="#d84a3a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M32 60 L42 34 L32 40 L22 34 Z" fill="#cdd5e2" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M4 32 L28 22 V42 Z M60 32 L36 22 V42 Z" fill="#8a93a3" stroke={O} strokeWidth={2} strokeLinejoin="round" opacity={0.9} />
      <circle cx={32} cy={32} r={4} fill="#ffd34d" stroke={O} strokeWidth={1.6} />
    </>
  ),
  'explorer-smoke': (
    <>
      <circle cx={32} cy={46} r={12} fill="#3a3a44" stroke={O} strokeWidth={2.4} />
      <path d="M26 38 Q30 34 36 36" stroke="#8a8a9a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <rect x={29} y={30} width={6} height={6} rx={1} fill="#8a8a9a" stroke={O} strokeWidth={1.6} />
      <path d="M32 30 Q36 24 40 22" stroke="#d8a030" strokeWidth={2} fill="none" strokeLinecap="round" />
      {[[18, 22, 10], [34, 14, 12], [48, 24, 10], [26, 8, 7], [8, 36, 7], [56, 38, 7]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#c8ccd8' : '#e4e6ee'} stroke="#8a8fa0" strokeWidth={1.6} opacity={0.95} />)}
    </>
  ),
  'explorer-spyglass': (
    <>
      <defs>{steel('xs-s')}{gold('xs-g')}</defs>
      <path d="M6 44 L46 20 L52 30 L12 54 Z" fill="#6a4220" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M26 33 L38 26 L43 34 L31 41 Z" fill="url(#xs-g)" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M46 20 L56 14 L62 24 L52 30 Z" fill="url(#xs-s)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <ellipse cx={59} cy={19} rx={3} ry={5} transform="rotate(30 59 19)" fill="#bfe9ff" stroke={O} strokeWidth={1.4} />
      <path d="M10 46 L44 26" stroke="#d09a60" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
      <path d="M4 56 L10 52" stroke={O} strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  'explorer-bait': (
    <>
      <path d="M8 40 Q32 52 56 40 L52 30 Q32 40 12 30 Z" fill="#c8a060" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M12 30 Q32 40 52 30 Q32 22 12 30 Z" fill="#a8793a" stroke={O} strokeWidth={2} />
      <path d="M22 18 Q18 8 28 8 Q34 14 30 20 Z" fill="#c8453a" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M36 20 Q38 10 46 12 Q48 18 42 22 Z" fill="#b8452f" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M10 44 Q16 56 24 58 M52 46 Q48 56 40 58" stroke={O} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <path d="M14 33 Q24 38 34 36" stroke="#e8c888" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
    </>
  ),
  'explorer-flashbang': (
    <>
      <defs><radialGradient id="xf-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff" /><stop offset="0.6" stopColor="#fff6c0" stopOpacity={0.7} /><stop offset="1" stopColor="#ffd34d" stopOpacity={0} /></radialGradient></defs>
      <circle cx={32} cy={30} r={28} fill="url(#xf-g)" />
      {Array.from({ length: 10 }, (_, k) => <path key={k} d="M32 6 V0" stroke="#ffd34d" strokeWidth={3} strokeLinecap="round" transform={`rotate(${k * 36} 32 30)`} />)}
      <rect x={24} y={22} width={16} height={26} rx={5} fill="#4a5a3a" stroke={O} strokeWidth={2.4} />
      <rect x={27} y={16} width={10} height={7} rx={1.5} fill="#8a8a9a" stroke={O} strokeWidth={1.8} />
      <path d="M37 18 Q44 14 46 20" stroke="#c0c8d4" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M28 28 V44" stroke="#8aa868" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
    </>
  ),
  'explorer-luck': (
    <>
      {[[32, 16, 0], [48, 32, 90], [32, 48, 180], [16, 32, 270]].map(([x, y, r], i) => <path key={i} d="M0 0 Q-12 -10 -8 -20 Q0 -26 0 -14 Q0 -26 8 -20 Q12 -10 0 0 Z" fill={['#5ab04a', '#7ae05a', '#4a9a3a', '#6ac04a'][i]} stroke={O} strokeWidth={2} strokeLinejoin="round" transform={`translate(32 32) rotate(${r}) translate(0 -2)`} />)}
      <path d="M32 34 Q36 48 46 56" stroke={O} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M32 34 Q36 48 46 56" stroke="#4a8a3a" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M22 14 l1.5 3 l3 1 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1 Z M52 8 l1.5 3 l3 1 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1 Z" fill="#fff1b0" />
    </>
  ),
  'explorer-shrapnel': (
    <>
      <defs><radialGradient id="xsh-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff6c0" /><stop offset="0.5" stopColor="#ffb347" /><stop offset="1" stopColor="#d8451a" stopOpacity={0} /></radialGradient></defs>
      <circle cx={32} cy={32} r={26} fill="url(#xsh-g)" />
      <circle cx={32} cy={32} r={10} fill="#3a3a44" stroke={O} strokeWidth={2.4} />
      {Array.from({ length: 8 }, (_, k) => <path key={k} d="M0 -16 L4 -30 L-4 -30 Z" fill="#cdd5e2" stroke={O} strokeWidth={1.4} strokeLinejoin="round" transform={`translate(32 32) rotate(${k * 45})`} />)}
      <path d="M28 28 Q30 24 34 26" stroke="#8a8a9a" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  'explorer-teleport': (
    <>
      <defs><radialGradient id="xt-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#1a0a3a" /><stop offset="0.7" stopColor="#6a3ac8" /><stop offset="1" stopColor="#a98aff" /></radialGradient></defs>
      <ellipse cx={32} cy={34} rx={20} ry={26} fill="url(#xt-g)" stroke="#c9b8ff" strokeWidth={2.6} />
      <path d="M32 12 Q46 24 32 34 Q18 44 32 56" fill="none" stroke="#e6dcff" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M4 20 l6 3 M2 34 l7 0 M6 48 l6 -3 M60 20 l-6 3 M62 34 l-7 0 M58 48 l-6 -3" stroke="#c9b8ff" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M32 6 l1.5 3 l3 1 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1 Z" fill="#fff1b0" />
    </>
  ),
  // ---- Guardian ----
  'guardian-stance': (
    <>
      <defs>{steel('gst-s')}{gold('gst-g')}</defs>
      <path d="M32 4 L58 12 V32 Q58 50 32 60 Q6 50 6 32 V12 Z" fill="url(#gst-s)" stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M32 10 L52 16 V32 Q52 45 32 54 Q12 45 12 32 V16 Z" fill="#3a5aa8" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M32 10 V54" stroke="#9ab8ff" strokeWidth={2} />
      <path d="M12 30 H52" stroke="#9ab8ff" strokeWidth={2} />
      <circle cx={32} cy={30} r={6} fill="url(#gst-g)" stroke={O} strokeWidth={1.8} />
      <path d="M16 18 L28 14" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
    </>
  ),
  'guardian-riposte': (
    <>
      <defs>{steel('gr-s')}</defs>
      <path d="M8 56 L44 12" stroke={O} strokeWidth={8} strokeLinecap="round" />
      <path d="M8 56 L44 12" stroke="url(#gr-s)" strokeWidth={5} strokeLinecap="round" />
      <path d="M56 56 L20 12" stroke={O} strokeWidth={8} strokeLinecap="round" />
      <path d="M56 56 L20 12" stroke="url(#gr-s)" strokeWidth={5} strokeLinecap="round" />
      <path d="M14 14 L10 8 M50 14 L54 8 M32 24 L32 14 M22 28 L16 24 M42 28 L48 24" stroke="#ffd34d" strokeWidth={2.8} strokeLinecap="round" />
      <path d="M4 54 L12 60 M60 54 L52 60" stroke="#8a5a2a" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  'guardian-hide': (
    <>
      <defs><linearGradient id="gh-h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b08a62" /><stop offset="1" stopColor="#5a3a1e" /></linearGradient></defs>
      <path d="M14 8 H50 L58 22 L50 30 V58 H14 V30 L6 22 Z" fill="url(#gh-h)" stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M22 12 Q32 20 42 12" fill="#3a2410" stroke={O} strokeWidth={1.8} />
      {[[24, 34], [40, 34], [32, 44], [24, 52], [40, 52]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} fill="#e0c070" stroke={O} strokeWidth={1.2} />)}
      <path d="M18 24 L12 22" stroke="#e8c090" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
    </>
  ),
  'guardian-scalp': (
    <>
      <path d="M12 20 Q8 36 22 52 Q32 60 42 52 Q56 36 52 20 Q48 6 32 6 Q16 6 12 20 Z" fill="#e8c8a0" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M12 20 Q18 16 24 22 Q30 10 36 22 Q44 14 52 20 Q48 6 32 6 Q16 6 12 20 Z" fill="#6a3a1e" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M22 36 L28 38 M42 36 L36 38" stroke={O} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M24 46 Q32 42 40 46" fill="none" stroke={O} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M20 24 L12 56 M44 24 L52 56" stroke="#c8453a" strokeWidth={3} strokeLinecap="round" />
      <circle cx={12} cy={58} r={2.4} fill="#c8453a" /><circle cx={52} cy={58} r={2.4} fill="#c8453a" />
    </>
  ),
  'guardian-vigilance': (
    <>
      <defs>{gold('gv-g')}</defs>
      <path d="M4 34 Q32 10 60 34 Q32 58 4 34 Z" fill="#f6f0e0" stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
      <circle cx={32} cy={34} r={12} fill="#c89a28" stroke={O} strokeWidth={2} />
      <circle cx={32} cy={34} r={5} fill={O} /><circle cx={28} cy={30} r={2.4} fill="#fff" />
      <path d="M32 4 L38 12 H26 Z" fill="url(#gv-g)" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M8 20 L4 14 M56 20 L60 14" stroke="#ffd34d" strokeWidth={2.8} strokeLinecap="round" />
    </>
  ),
  'guardian-sign': (
    <>
      <defs><radialGradient id="gsi-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff6c0" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd34d" stopOpacity={0} /></radialGradient></defs>
      <circle cx={32} cy={32} r={30} fill="url(#gsi-g)" />
      <circle cx={32} cy={32} r={22} fill="#2a2050" stroke="#ffd34d" strokeWidth={3} />
      <path d="M32 14 L40 30 L32 50 L24 30 Z" fill="none" stroke="#ffd34d" strokeWidth={3.4} strokeLinejoin="round" />
      <path d="M20 30 H44" stroke="#ffd34d" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M32 6 V2 M32 62 V58 M6 32 H2 M62 32 H58" stroke="#fff1b0" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'guardian-field': (
    <>
      <defs><radialGradient id="gfi-d" cx="0.5" cy="0.5" r="0.5"><stop offset="0.5" stopColor="#6a9aff" stopOpacity={0.15} /><stop offset="1" stopColor="#6a9aff" stopOpacity={0.7} /></radialGradient></defs>
      <circle cx={32} cy={32} r={28} fill="url(#gfi-d)" stroke="#bcd4ff" strokeWidth={3} />
      <circle cx={32} cy={32} r={20} fill="none" stroke="#e8f0ff" strokeWidth={1.6} strokeDasharray="4 4" />
      <path d="M32 18 L42 22 V32 Q42 42 32 46 Q22 42 22 32 V22 Z" fill="#e8f0ff" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M12 20 Q16 12 24 8" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
    </>
  ),
  'guardian-service': (
    <>
      <defs>{gold('gse-g')}{steel('gse-s')}</defs>
      <path d="M14 56 V16 L32 6 L50 16 V56 Z" fill="#8a93a3" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M14 16 H50 M20 8 V16 M44 8 V16 M32 6 V16" stroke={O} strokeWidth={2} />
      <path d="M26 56 V38 Q32 30 38 38 V56 Z" fill="#3a2a1a" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M18 22 H26 M38 22 H46" stroke="#c4cad6" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M52 12 V30" stroke="#8a5a2a" strokeWidth={2.4} />
      <path d="M52 12 L62 16 L52 22 Z" fill="#c82a3a" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
    </>
  ),
  'guardian-claw': (
    <>
      <defs><linearGradient id="gc-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff6e0" /><stop offset="1" stopColor="#c8b890" /></linearGradient></defs>
      {[0, 1, 2].map((i) => <path key={i} d={`M${12 + i * 16} 6 Q${8 + i * 16} 34 ${20 + i * 16} 58 Q${30 + i * 16} 34 ${26 + i * 16} 12 Z`} fill="url(#gc-c)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" transform={`rotate(-8 ${20 + i * 16} 32)`} />)}
      <path d="M6 20 L10 26 M56 12 L60 18" stroke="#c8453a" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'guardian-shield-wall': (
    <>
      <defs>{steel('gsw-s')}</defs>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${i * 17 - 1} ${i === 1 ? 0 : 4})`}>
          <path d="M3 10 L17 6 L31 10 V30 Q31 44 17 52 Q3 44 3 30 Z" fill={['#3a5aa8', '#c8453a', '#3a8a5a'][i]} stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
          <circle cx={17} cy={26} r={4.6} fill="url(#gsw-s)" stroke={O} strokeWidth={1.6} />
          <path d="M6 12 L16 9" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
        </g>
      ))}
      <path d="M2 60 H62" stroke="#4a3a22" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'guardian-spear': (
    <>
      <defs>{steel('gsp-s')}</defs>
      <path d="M4 60 L50 14" stroke={O} strokeWidth={6} strokeLinecap="round" />
      <path d="M4 60 L50 14" stroke="#a8793a" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M46 10 L62 2 L54 18 Z" fill="url(#gsp-s)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M12 52 L16 56 M18 46 L22 50" stroke="#4a2a12" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M6 30 H22 M2 40 H16 M10 20 H20" stroke="#bfe4ff" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
    </>
  ),
  // ---- Wraith ----
  'wraith-haste': (
    <>
      <path d="M4 20 H32 M10 32 H40 M4 44 H30" stroke="#7fd3ff" strokeWidth={3.4} strokeLinecap="round" opacity={0.85} />
      <path d="M22 50 L28 40 H20 L34 24 L42 24 L40 30 H50 L38 48 L34 40 L30 50 Z" fill="#8a6a4a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M28 8 L40 8 L36 20 L46 18 L32 36 L34 24 L26 26 Z" fill="#ffe066" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M44 14 L58 10 M46 24 L60 24" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
    </>
  ),
  'wraith-critical': (
    <>
      <circle cx={32} cy={32} r={24} fill="#2a1420" opacity={0.5} />
      <path d="M32 4 L36 26 L58 32 L36 38 L32 60 L28 38 L6 32 L28 26 Z" fill="#d83a3a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M32 14 L35 28 L48 32 L35 36 L32 50 L29 36 L16 32 L29 28 Z" fill="#ff8a6a" />
      <circle cx={32} cy={32} r={4} fill="#fff" stroke={O} strokeWidth={1.4} />
    </>
  ),
  'wraith-leaves': (
    <>
      <defs><linearGradient id="wl-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c6ff9a" /><stop offset="1" stopColor="#3a9a3a" /></linearGradient></defs>
      {[[24, 20, -30, 1], [42, 28, 40, 0.9], [20, 42, 20, 0.8], [40, 50, -40, 0.7]].map(([x, y, r, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d="M0 -18 Q16 -4 0 18 Q-16 -4 0 -18 Z" fill="url(#wl-g)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M0 -14 V14" stroke="#2a6a2a" strokeWidth={1.6} />
        </g>
      ))}
      <path d="M50 8 l1.5 3 l3 1 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1 Z" fill="#fff1b0" />
    </>
  ),
  'wraith-mist': (
    <>
      {[[16, 40, 14], [32, 34, 16], [48, 40, 14], [24, 50, 12], [42, 52, 12], [32, 22, 12]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#c8d0e0' : '#e4e8f2'} stroke="#8a93a8" strokeWidth={1.8} opacity={0.95} />)}
      <path d="M8 56 Q20 52 32 56 T56 56" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <circle cx={26} cy={34} r={2.4} fill="#3a4a6a" /><circle cx={38} cy={34} r={2.4} fill="#3a4a6a" />
    </>
  ),
  'wraith-lookout': (
    <>
      <path d="M22 62 L28 22 H36 L42 62 Z" fill="#8a5a2a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M26 40 H38 M25 50 H39" stroke="#4a2a12" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M16 24 H48 V18 H16 Z" fill="#a8793a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M18 18 V8 M46 18 V8 M32 18 V6" stroke={O} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M32 6 L46 10 L32 14 Z" fill="#c82a3a" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M52 6 l4 -2 M54 14 l6 0 M50 0 l0 3" stroke="#ffd34d" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  'wraith-pierce': (
    <>
      <defs>{steel('wp-s')}</defs>
      <rect x={26} y={8} width={10} height={46} rx={2} fill="#7a808c" stroke={O} strokeWidth={2.2} />
      <path d="M2 31 H46" stroke={O} strokeWidth={6} strokeLinecap="round" />
      <path d="M2 31 H46" stroke="#a8c860" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M44 23 L62 31 L44 39 Z" fill="url(#wp-s)" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M2 31 L8 25 M2 31 L8 37 M8 31 L14 25 M8 31 L14 37" stroke="#d8d8c8" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M38 16 L44 10 M40 50 L46 56" stroke="#ffd34d" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  'wraith-aim': (
    <>
      <circle cx={32} cy={32} r={24} fill="none" stroke="#d84a3a" strokeWidth={3.4} />
      <circle cx={32} cy={32} r={14} fill="none" stroke="#fff1d0" strokeWidth={2.6} />
      <path d="M32 2 V22 M32 42 V62 M2 32 H22 M42 32 H62" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <path d="M32 2 V22 M32 42 V62 M2 32 H22 M42 32 H62" stroke={O} strokeWidth={0.8} />
      <circle cx={32} cy={32} r={3.4} fill="#ff4a3a" stroke={O} strokeWidth={1.2} />
    </>
  ),
  'wraith-untouchable': (
    <>
      <circle cx={34} cy={12} r={7} fill="#e8c8a0" stroke={O} strokeWidth={2} opacity={0.5} />
      <path d="M30 20 L36 36 L28 56 M36 36 L50 44 M32 22 L16 28 M22 34 L12 44" fill="none" stroke={O} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.0} />
      <path d="M30 20 L36 36 L28 56 M36 36 L50 44 M32 22 L18 28" fill="none" stroke="#8a93a8" strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
      <path d="M14 20 Q22 18 30 22 M8 34 Q18 32 28 36 M12 48 Q20 46 28 50" stroke="#c8d0e0" strokeWidth={2.8} fill="none" strokeLinecap="round" />
      <path d="M44 6 L54 10 M48 20 L60 20 M46 32 L58 36" stroke="#d8453a" strokeWidth={2.8} strokeLinecap="round" />
      <path d="M52 8 L50 14 M58 20 l-4 0" stroke="#fff" strokeWidth={0} />
    </>
  ),
  'wraith-runner': (
    <>
      <circle cx={38} cy={12} r={6.5} fill="#e8c8a0" stroke={O} strokeWidth={2} />
      <path d="M34 20 L28 36 L40 44 L36 58 M28 36 L16 40 M34 20 L46 30 L54 24 M34 20 L22 26 L16 18" fill="none" stroke={O} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M34 20 L28 36 L40 44 L36 58 M28 36 L16 40 M34 20 L46 30 L54 24 M34 20 L22 26 L16 18" fill="none" stroke="#5a7a4a" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 22 H12 M2 34 H10 M4 46 H16" stroke="#7fd3ff" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'wraith-triple-shot': (
    <>
      <defs>{steel('wts-s')}</defs>
      {[-16, 0, 16].map((d, i) => (
        <g key={i} transform={`rotate(${d} 6 32)`}>
          <path d="M6 32 H50" stroke={O} strokeWidth={5} strokeLinecap="round" />
          <path d="M6 32 H50" stroke="#d4a860" strokeWidth={3} strokeLinecap="round" />
          <path d="M48 27 L60 32 L48 37 Z" fill="url(#wts-s)" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M6 32 L11 27 M6 32 L11 37" stroke="#c8453a" strokeWidth={2.2} strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  'wraith-headshot': (
    <>
      <circle cx={30} cy={34} r={22} fill="#e8d4b0" stroke={O} strokeWidth={2.4} />
      <circle cx={30} cy={34} r={22} fill="none" stroke="#d84a3a" strokeWidth={0} />
      <circle cx={30} cy={34} r={14} fill="none" stroke="#d84a3a" strokeWidth={3} />
      <circle cx={30} cy={34} r={6} fill="none" stroke="#d84a3a" strokeWidth={3} />
      <path d="M30 6 V20 M30 48 V62 M2 34 H16 M44 34 H58" stroke={O} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M32 32 L58 6" stroke={O} strokeWidth={5} strokeLinecap="round" />
      <path d="M32 32 L58 6" stroke="#d4a860" strokeWidth={3} strokeLinecap="round" />
      <path d="M54 2 L62 2 L62 10 L58 6 Z" fill="#c8453a" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
    </>
  ),
  // ---- Druid ----
  'druid-herbalist': (
    <>
      <path d="M32 60 V30" stroke={O} strokeWidth={6} strokeLinecap="round" />
      <path d="M32 60 V30" stroke="#5a9a3a" strokeWidth={3} strokeLinecap="round" />
      {[[-1, 50], [1, 44], [-1, 36], [1, 30]].map(([d, y], i) => <path key={i} d={`M32 ${y} Q${32 + d! * 18} ${y! - 10} ${32 + d! * 20} ${y! - 2} Q${32 + d! * 8} ${y! + 6} 32 ${y}Z`} fill={i % 2 ? '#5ab04a' : '#8ae060'} stroke={O} strokeWidth={1.8} strokeLinejoin="round" />)}
      <circle cx={32} cy={22} r={9} fill="#ff9ac8" stroke={O} strokeWidth={2} />
      <circle cx={32} cy={22} r={4} fill="#ffe066" stroke={O} strokeWidth={1.2} />
      <path d="M12 12 l1.5 3 l3 1 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1 Z" fill="#fff1b0" />
    </>
  ),
  'druid-forest': (
    <>
      <path d="M2 60 H62" stroke="#3a2a14" strokeWidth={4} strokeLinecap="round" />
      {[[16, 54, 1], [46, 54, 1.1], [31, 52, 0.8]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-3 0 V-12 H3 V0 Z" fill="#6a4220" stroke={O} strokeWidth={2} />
          <path d="M0 -44 L-14 -22 H-6 L-18 -6 H18 L6 -22 H14 Z" fill={['#3a8a4a', '#2f7a3a', '#4aa05a'][i]} stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M-4 -30 L-10 -20" stroke="#9ae09a" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
        </g>
      ))}
      <path d="M50 8 l1.5 3 l3 1 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1 Z" fill="#fff1b0" />
    </>
  ),
  'druid-companion': (
    <>
      <path d="M8 56 Q4 36 16 26 L12 10 L24 20 Q32 16 40 20 L52 10 L48 26 Q60 36 56 56 Z" fill="#9a9aa8" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M20 30 Q24 24 30 28 M44 30 Q40 24 34 28" fill="none" stroke={O} strokeWidth={0} />
      <circle cx={24} cy={34} r={3.2} fill="#ffe066" stroke={O} strokeWidth={1.4} /><circle cx={40} cy={34} r={3.2} fill="#ffe066" stroke={O} strokeWidth={1.4} />
      <path d="M32 40 L28 46 H36 Z" fill={O} />
      <path d="M32 46 V50 M26 52 Q32 48 38 52" stroke={O} strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M16 22 L16 14 M48 22 L48 14" stroke="#c8c8d8" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M12 40 Q16 34 20 38" stroke="#d8d8e8" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
    </>
  ),
  'druid-teacher': (
    <>
      <path d="M4 22 L32 10 L60 22 L32 34 Z" fill="#3a2a5a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M16 28 V42 Q32 52 48 42 V28" fill="#4a3a7a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M56 24 V42" stroke="#ffd34d" strokeWidth={2.4} strokeLinecap="round" />
      <circle cx={56} cy={46} r={3.4} fill="#ffd34d" stroke={O} strokeWidth={1.4} />
      <path d="M44 56 Q44 44 52 42 Q54 52 46 58 Z" fill="#7ae05a" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M12 20 L28 13" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.5} />
    </>
  ),
  'druid-fangs': (
    <>
      <path d="M4 20 Q32 4 60 20 L56 28 Q32 16 8 28 Z" fill="#c8453a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M4 44 Q32 60 60 44 L56 36 Q32 48 8 36 Z" fill="#c8453a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      {[14, 24, 40, 50].map((x, i) => <path key={x} d={`M${x} ${i % 2 ? 24 : 24} l4 ${i === 1 || i === 2 ? 14 : 8} l4 -${i === 1 || i === 2 ? 14 : 8} Z`} fill="#fff" stroke={O} strokeWidth={1.4} strokeLinejoin="round" />)}
      {[14, 24, 40, 50].map((x, i) => <path key={'b' + x} d={`M${x} 40 l4 -${i === 1 || i === 2 ? 12 : 7} l4 ${i === 1 || i === 2 ? 12 : 7} Z`} fill="#fff" stroke={O} strokeWidth={1.4} strokeLinejoin="round" />)}
      <path d="M30 34 q2 6 4 0" stroke="#e8786a" strokeWidth={2} fill="none" />
    </>
  ),
  'druid-totem': (
    <>
      <defs>{wood('dto-w')}</defs>
      <path d="M22 60 V8 H42 V60 Z" fill="url(#dto-w)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M26 16 L30 14 L34 16 M38 16 L34 14 M26 20 H38" stroke={O} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <circle cx={28} cy={22} r={2.2} fill="#ffe066" /><circle cx={36} cy={22} r={2.2} fill="#ffe066" />
      <path d="M26 28 L32 26 L38 28 L38 34 H26 Z" fill="#c8453a" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M24 42 Q32 36 40 42 M24 50 Q32 44 40 50" stroke="#e8c088" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M10 18 Q4 28 10 38 M54 18 Q60 28 54 38" stroke="#7ae05a" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M22 8 L14 2 M42 8 L50 2" stroke="#e8dcc0" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'druid-raven': (
    <>
      <path d="M6 42 Q10 24 28 22 Q34 10 46 12 L58 18 L46 22 Q52 40 36 50 L26 58 L28 48 Q12 52 6 42 Z" fill="#2a2a38" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M12 38 Q20 28 30 30" stroke="#6a6a88" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <circle cx={44} cy={17} r={2.2} fill="#ffe066" /><circle cx={44} cy={17} r={1} fill={O} />
      <path d="M58 18 L64 20 L56 22 Z" fill="#c8a040" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M30 50 L26 62 M36 50 L36 62" stroke={O} strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  'druid-nature-force': (
    <>
      <path d="M32 58 Q30 38 32 20" stroke={O} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M32 58 Q30 38 32 20" stroke="#6a4a2a" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M8 40 Q10 22 24 24 Q22 34 8 40 Z M56 40 Q54 22 40 24 Q42 34 56 40 Z M14 24 Q16 8 30 12 Q28 22 14 24 Z M50 24 Q48 8 34 12 Q36 22 50 24 Z" fill="#6ac04a" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={32} cy={14} r={9} fill="#ffe066" stroke={O} strokeWidth={2} />
      <path d="M32 2 V0 M22 8 L20 6 M42 8 L44 6" stroke="#fff1b0" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M8 56 H56" stroke="#4a3a22" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'druid-forest-lord': (
    <>
      <defs>{gold('dfl-g')}</defs>
      <path d="M12 20 Q10 40 22 54 Q32 62 42 54 Q54 40 52 20 Q44 12 32 14 Q20 12 12 20 Z" fill="#6a8a4a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M14 14 L6 2 L20 8 M50 14 L58 2 L44 8 M26 10 L26 0 L34 8 M38 10 L38 0 L32 8" fill="#8a5a2a" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M20 30 Q26 26 30 32 Q24 34 20 30 Z M44 30 Q38 26 34 32 Q40 34 44 30 Z" fill="#ffe066" stroke={O} strokeWidth={1.6} />
      <path d="M22 46 Q32 54 42 46 Q38 58 32 58 Q26 58 22 46 Z" fill="#4a6a32" stroke={O} strokeWidth={1.6} />
      <path d="M14 22 Q20 16 28 16" stroke="#c6e8a0" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
    </>
  ),
  'druid-shapeshift': (
    <>
      <path d="M20 6 Q8 18 14 32 Q10 44 20 54 L32 38 Z" fill="#e8c8a0" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M44 6 Q56 18 50 32 Q54 44 44 54 L32 38 Z" fill="#8a5a3a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M32 10 V60" stroke="#c9b8ff" strokeWidth={2.4} strokeDasharray="3 3" />
      <circle cx={22} cy={26} r={2.6} fill={O} /><circle cx={42} cy={26} r={2.6} fill="#ffe066" stroke={O} strokeWidth={1.2} />
      <path d="M46 40 L50 36 L50 44 Z" fill="#fff" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M26 6 l-4 -4 M38 6 l4 -4" stroke="#c9b8ff" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  'druid-pack': (
    <>
      {[[18, 40, 0.8, '#7a7a8a'], [46, 40, 0.8, '#8a8a9a'], [32, 30, 1, '#9a9aa8']].map(([x, y, s, c], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-20 22 Q-24 4 -12 -4 L-14 -18 L-4 -10 Q0 -12 4 -10 L14 -18 L12 -4 Q24 4 20 22 Z" fill={c as string} stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
          <circle cx={-7} cy={2} r={2.4} fill="#ffe066" /><circle cx={7} cy={2} r={2.4} fill="#ffe066" />
          <path d="M0 8 L-3 12 H3 Z" fill={O} />
        </g>
      ))}
      <path d="M8 58 H56" stroke="#4a3a22" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  // ---- Runemaster ----
  'runemaster-empower': (
    <>
      <defs>{steel('re-s')}</defs>
      <path d="M12 54 L48 10" stroke={O} strokeWidth={8} strokeLinecap="round" />
      <path d="M12 54 L48 10" stroke="url(#re-s)" strokeWidth={5} strokeLinecap="round" />
      <path d="M20 42 L24 46 M28 34 L32 38 M36 26 L40 30" stroke="#c9b8ff" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M52 40 L58 52 H46 Z" fill="none" stroke="#a98aff" strokeWidth={3} strokeLinejoin="round" />
      <path d="M8 22 L14 34 H2 Z" fill="none" stroke="#a98aff" strokeWidth={3} strokeLinejoin="round" />
      <path d="M50 4 l2 4 l4 1 l-4 2 l-1 4 l-2 -4 l-4 -1 l4 -2 Z" fill="#fff1b0" />
    </>
  ),
  'runemaster-vise': (
    <>
      <defs>{steel('rv-s')}</defs>
      <rect x={4} y={14} width={20} height={36} rx={4} fill="url(#rv-s)" stroke={O} strokeWidth={2.4} />
      <rect x={40} y={14} width={20} height={36} rx={4} fill="url(#rv-s)" stroke={O} strokeWidth={2.4} />
      <path d="M24 32 H40" stroke="#8a5a2a" strokeWidth={7} strokeLinecap="round" />
      <path d="M24 32 H40" stroke={O} strokeWidth={1} />
      <circle cx={32} cy={32} r={5} fill="#a98aff" stroke={O} strokeWidth={1.6} />
      <path d="M12 8 H56 M8 56 H56" stroke="#6a4220" strokeWidth={4} strokeLinecap="round" />
      <path d="M26 20 L22 14 M38 20 L42 14 M26 44 L22 50 M38 44 L42 50" stroke="#ffd34d" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  'runemaster-smelt': (
    <>
      <path d="M8 24 H56 L50 58 H14 Z" fill="#6a4a3a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M12 24 Q32 36 52 24 Q32 16 12 24 Z" fill="#ff8a3a" stroke={O} strokeWidth={2} />
      <path d="M20 24 Q32 30 44 24" stroke="#ffe066" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M22 40 L24 52 M32 40 V54 M42 40 L40 52" stroke="#3a2418" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M20 14 Q16 8 20 2 M32 14 Q28 8 32 0 M44 14 Q40 8 44 2" stroke="#ffb347" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </>
  ),
  'runemaster-safety-rune': (
    <>
      <defs><radialGradient id="rs-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#6a8a6a" /><stop offset="1" stopColor="#3a4a3a" /></radialGradient></defs>
      <path d="M32 4 L56 16 V36 Q56 52 32 60 Q8 52 8 36 V16 Z" fill="url(#rs-g)" stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M32 16 V48 M22 24 L32 32 L42 24 M24 40 H40" stroke="#9aff9a" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M14 14 L28 9" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.6} />
    </>
  ),
  'runemaster-reinforce': (
    <>
      <defs>{steel('rr-s')}</defs>
      <path d="M8 36 H56 V56 H8 Z" fill="#8a93a3" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M12 8 H52 L56 36 H8 Z" fill="url(#rr-s)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      {[16, 32, 48].map((x) => <circle key={x} cx={x} cy={24} r={3.2} fill="#a98aff" stroke={O} strokeWidth={1.4} />)}
      <path d="M12 12 H50" stroke="#fff" strokeWidth={2} opacity={0.7} strokeLinecap="round" />
      <path d="M32 44 L28 52 H36 Z" fill="none" stroke="#a98aff" strokeWidth={2.4} strokeLinejoin="round" />
    </>
  ),
  'runemaster-honour': (
    <>
      <defs>{gold('rh-g')}</defs>
      <path d="M12 6 H52 L58 36 L32 60 L6 36 Z" fill="#3a2a5a" stroke="#ffd34d" strokeWidth={3} strokeLinejoin="round" />
      <path d="M32 14 L42 32 H22 Z M32 50 L22 32 H42 Z" fill="none" stroke="url(#rh-g)" strokeWidth={3.4} strokeLinejoin="round" />
      <circle cx={32} cy={32} r={4} fill="url(#rh-g)" stroke={O} strokeWidth={1.4} />
      <path d="M14 12 L26 9" stroke="#fff1b0" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
    </>
  ),
  'runemaster-reflex': (
    <>
      <circle cx={32} cy={32} r={24} fill="#2a2050" stroke="#7fd3ff" strokeWidth={3} />
      <path d="M32 12 L24 34 H34 L28 54 L42 28 H32 L38 12 Z" fill="#ffe066" stroke={O} strokeWidth={2} strokeLinejoin="round" />
      <path d="M8 32 H2 M62 32 H56 M12 12 L8 8 M52 12 L56 8" stroke="#7fd3ff" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  'runemaster-hammer': (
    <>
      <defs>{steel('rha-s')}</defs>
      <path d="M12 58 L40 26" stroke={O} strokeWidth={8} strokeLinecap="round" />
      <path d="M12 58 L40 26" stroke="#a8793a" strokeWidth={4.4} strokeLinecap="round" />
      <path d="M28 12 L56 28 L48 40 L20 24 Z" fill="url(#rha-s)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M32 14 L52 26" stroke="#fff" strokeWidth={1.8} opacity={0.7} strokeLinecap="round" />
      <path d="M44 6 Q50 -2 56 6 Q52 8 54 14 Q46 12 44 6 Z" fill="#ff8a3a" stroke={O} strokeWidth={1.6} strokeLinejoin="round" transform="translate(-4 4)" />
      <path d="M24 20 Q20 14 24 8" stroke="#ffb347" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </>
  ),
  'runemaster-nose': (
    <>
      <path d="M28 8 Q24 28 18 40 Q16 50 26 52 Q30 46 36 46 Q42 46 44 52 Q54 50 50 40 Q40 30 36 8 Z" fill="#e8c8a0" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx={26} cy={48} r={3} fill="#a8785a" /><circle cx={44} cy={48} r={3} fill="#a8785a" />
      <path d="M32 12 Q30 28 26 38" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />
      <path d="M52 26 Q58 22 54 16 M56 34 Q62 30 58 24" stroke="#c9b8ff" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M6 34 l8 0 M8 42 l7 -2" stroke="#ffd34d" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  'runemaster-rend': (
    <>
      <defs>{steel('rre-s')}</defs>
      <path d="M2 34 L30 20 L26 32 L40 26 L34 38 L62 30" fill="none" stroke="#c9b8ff" strokeWidth={0} />
      <path d="M32 4 L38 22 L28 30 L38 40 L30 60" fill="none" stroke="#ff6a6a" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.35} />
      <path d="M32 4 L38 22 L28 30 L38 40 L30 60" fill="none" stroke="#ffe0e0" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 18 L16 24 L10 30 M54 36 L48 42 L54 48" stroke="#a98aff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={14} cy={52} r={2.4} fill="#c8321a" /><circle cx={50} cy={14} r={2.4} fill="#c8321a" />
    </>
  ),
  'runemaster-bind': (
    <>
      <circle cx={22} cy={32} r={16} fill="none" stroke={O} strokeWidth={8} />
      <circle cx={22} cy={32} r={16} fill="none" stroke="#a98aff" strokeWidth={4.4} />
      <circle cx={42} cy={32} r={16} fill="none" stroke={O} strokeWidth={8} />
      <circle cx={42} cy={32} r={16} fill="none" stroke="#ffd34d" strokeWidth={4.4} />
      <path d="M32 20 L36 32 L32 44 L28 32 Z" fill="#fff6c0" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M32 2 V8 M32 56 V62" stroke="#c9b8ff" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  // ---- Cave delver ----
  'cavedelver-strongman': (
    <>
      <path d="M8 36 Q6 20 20 18 L28 24 Q34 18 42 22 Q56 22 56 36 Q54 52 38 54 L22 54 Q10 50 8 36 Z" fill="#e8b888" stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M20 22 Q26 32 22 44 M34 22 Q40 32 38 44" stroke="#c88a58" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M16 34 Q28 28 44 34" stroke="#f6d8b0" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M46 8 l2 5 M54 12 l-3 4 M58 22 l-5 1" stroke="#ffd34d" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  'cavedelver-craftsman': (
    <>
      <defs>{steel('cc-s')}</defs>
      <path d="M14 58 L38 24" stroke={O} strokeWidth={8} strokeLinecap="round" />
      <path d="M14 58 L38 24" stroke="#a8793a" strokeWidth={4.4} strokeLinecap="round" />
      <path d="M26 10 H52 V22 H26 Z" fill="url(#cc-s)" stroke={O} strokeWidth={2.4} strokeLinejoin="round" transform="rotate(30 39 16)" />
      <path d="M52 52 L40 36 M44 56 L58 44" stroke={O} strokeWidth={6} strokeLinecap="round" />
      <path d="M52 52 L40 36 M44 56 L58 44" stroke="#8a93a3" strokeWidth={3} strokeLinecap="round" />
      <path d="M54 22 l4 -3 M56 30 l5 0 M50 14 l2 -4" stroke="#ffd34d" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  'cavedelver-whirling-axe': (
    <>
      <defs>{steel('cwa-s')}</defs>
      <circle cx={32} cy={32} r={26} fill="none" stroke="#ffe9a0" strokeWidth={3} strokeDasharray="5 5" strokeLinecap="round" opacity={0.85} />
      {[0, 180].map((r) => (
        <g key={r} transform={`rotate(${r} 32 32)`}>
          <path d="M32 32 V6" stroke={O} strokeWidth={6} strokeLinecap="round" />
          <path d="M32 32 V8" stroke="#a8793a" strokeWidth={3.2} strokeLinecap="round" />
          <path d="M32 6 Q50 6 52 22 Q40 20 32 18 Z" fill="url(#cwa-s)" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
        </g>
      ))}
      <circle cx={32} cy={32} r={4} fill="#c8901e" stroke={O} strokeWidth={1.6} />
    </>
  ),
  'cavedelver-caver': (
    <>
      <defs><radialGradient id="ccv-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff6c0" /><stop offset="1" stopColor="#ffd34d" stopOpacity={0} /></radialGradient></defs>
      <path d="M2 62 V30 Q2 2 32 2 Q62 2 62 30 V62 Z" fill="#4a3e34" stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M12 62 V34 Q12 14 32 14 Q52 14 52 34 V62 Z" fill="#14100c" />
      <circle cx={32} cy={44} r={22} fill="url(#ccv-g)" />
      <path d="M28 62 L30 50 H34 L36 62 Z" fill="#6a5a4a" stroke={O} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M30 48 H34 V42 H30 Z" fill="#a8793a" stroke={O} strokeWidth={1.4} />
      <path d="M32 40 Q28 34 32 30 Q36 34 32 40 Z" fill="#ff9a3a" stroke={O} strokeWidth={1.2} />
      <path d="M10 18 L14 26 M54 18 L50 26 M30 4 L32 12" stroke="#8a7a68" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  'cavedelver-blind': (
    <>
      <defs><radialGradient id="cb-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff" /><stop offset="0.5" stopColor="#bfe9ff" stopOpacity={0.8} /><stop offset="1" stopColor="#7fd3ff" stopOpacity={0} /></radialGradient></defs>
      <circle cx={32} cy={32} r={30} fill="url(#cb-g)" />
      <path d="M32 6 L44 26 L32 58 L20 26 Z" fill="#dff4ff" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M20 26 H44 M32 6 V58" stroke="#7fd3ff" strokeWidth={1.8} />
      <path d="M22 24 L30 10" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
      {Array.from({ length: 8 }, (_, k) => <path key={k} d="M32 4 V-2" stroke="#fff6c0" strokeWidth={2.6} strokeLinecap="round" transform={`translate(0 30) rotate(${k * 45} 32 2) translate(0 -30)`} />)}
    </>
  ),
  'cavedelver-dynamite': (
    <>
      <path d="M10 54 L40 24" stroke={O} strokeWidth={0} />
      <g transform="rotate(35 32 36)">
        {[16, 28, 40].map((x) => <rect key={x} x={x - 5} y={22} width={11} height={34} rx={3} fill="#c8321a" stroke={O} strokeWidth={2.2} />)}
        <path d="M10 32 H52 M10 46 H52" stroke="#e8c070" strokeWidth={3} />
        <path d="M33 22 Q32 14 36 8" stroke="#6a4220" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </g>
      <path d="M50 6 l2 5 l5 0 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 l5 0 Z" fill="#ffd34d" stroke={O} strokeWidth={1.4} strokeLinejoin="round" />
    </>
  ),
  'cavedelver-helping-hand': (
    <>
      <path d="M6 46 Q18 36 32 40 L40 44 L56 40 L58 50 L38 58 Q22 60 6 54 Z" fill="#e8b888" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M22 38 L30 20 Q34 18 34 22 L32 36 M30 36 L38 18 Q42 16 42 20 L38 36 M38 38 L46 24 Q50 22 50 26 L44 42" fill="#e8b888" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M10 48 Q18 42 26 44" stroke="#f6d8b0" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M32 6 h8 M36 2 v8" stroke="#7ae05a" strokeWidth={3.4} strokeLinecap="round" />
    </>
  ),
  'cavedelver-shadow': (
    <>
      <path d="M2 62 V36 Q2 6 32 6 Q62 6 62 36 V62 Z" fill="#2a2430" stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
      <circle cx={34} cy={22} r={6.5} fill="#1a1418" opacity={0.9} />
      <path d="M26 56 L28 30 Q34 26 40 30 L42 56 Z" fill="#14101a" stroke="#6a5a8a" strokeWidth={2} strokeLinejoin="round" />
      <path d="M28 34 L16 44 M40 34 L50 42" stroke="#14101a" strokeWidth={4} strokeLinecap="round" />
      <circle cx={32} cy={22} r={1.4} fill="#ffe066" /><circle cx={37} cy={22} r={1.4} fill="#ffe066" />
      <path d="M8 20 L12 30 M56 20 L52 30" stroke="#6a5a8a" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  'cavedelver-stew': (
    <>
      <path d="M8 28 H56 Q56 56 32 58 Q8 56 8 28 Z" fill="#6a5a4a" stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      <ellipse cx={32} cy={28} rx={24} ry={6} fill="#a8682a" stroke={O} strokeWidth={2} />
      {[[22, 27], [32, 29], [42, 27]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill={['#c8a060', '#8a8a9a', '#e8683a'][i]} stroke={O} strokeWidth={1} />)}
      <path d="M14 36 Q16 48 24 54" stroke="#a8a0a0" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M22 18 Q18 12 22 6 M32 18 Q28 12 32 4 M42 18 Q38 12 42 6" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
      <path d="M4 62 L12 52 L20 62 Z M48 62 L56 50 L62 62 Z" fill="#7a6a5a" stroke={O} strokeWidth={1.8} strokeLinejoin="round" />
    </>
  ),
  'cavedelver-flamethrower': (
    <>
      <defs>{steel('cft-s')}</defs>
      <rect x={4} y={34} width={26} height={12} rx={4} fill="url(#cft-s)" stroke={O} strokeWidth={2.4} transform="rotate(-10 17 40)" />
      <path d="M28 34 L36 32" stroke={O} strokeWidth={5} strokeLinecap="round" />
      <path d="M36 30 Q46 14 62 22 Q54 24 58 30 Q64 34 56 42 Q50 38 46 44 Q42 36 36 36 Z" fill="#ff8a3a" stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M40 32 Q48 24 56 28 Q50 34 52 38 Q46 36 44 40 Z" fill="#ffe066" />
      <rect x={8} y={44} width={8} height={14} rx={2} fill="#6a4220" stroke={O} strokeWidth={2} />
      <path d="M12 52 L24 44" stroke={O} strokeWidth={0} />
    </>
  ),
  'cavedelver-stone-skin': (
    <>
      <defs><linearGradient id="css-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b8b0a4" /><stop offset="1" stopColor="#5a5448" /></linearGradient></defs>
      <path d="M32 4 L52 12 L60 30 L52 52 L32 60 L12 52 L4 30 L12 12 Z" fill="url(#css-g)" stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M32 4 L32 22 L52 12 M32 22 L18 34 L4 30 M32 22 L46 36 L60 30 M18 34 L22 50 L12 52 M46 36 L42 50 L52 52 M22 50 L32 60 L42 50" fill="none" stroke="#3a342a" strokeWidth={2} strokeLinejoin="round" />
      <path d="M16 14 L28 8" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.6} />
    </>
  ),
};
