import type { ReactNode } from 'react';
import { isWater } from '@hp/engine';

/**
 * The icons for what a hero can do on a fragment: on the map tiles, in the action list beside the map
 * and in the reveal of a new fragment (Jacob, 2026-11-29: clearer, nicer, still minimal).
 * Flat vector shapes on a 24×24 grid with a dark outline, so they read at 11 px on a phone tile.
 * Static SVG, no animation.
 */
export type ActionGlyph =
  | 'hunt' | 'fish' | 'gather' | 'herbalism' | 'mine' | 'chop' | 'swim' | 'meditate' | 'camp'
  | 'town' | 'meal' | 'rest' | 'gossip' | 'market' | 'board' | 'smith' | 'portal';

const INK = '#0b0b10';

/** A stroked line with a dark rim: the rim is drawn first, a little wider. */
function Ln({ d, c, w = 2.4 }: { d: string; c: string; w?: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** A filled shape with a dark rim outside it. */
function Sh({ d, c }: { d: string; c: string }) {
  return <path d={d} fill={c} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" paintOrder="stroke" />;
}

function Dot({ x, y, r, c }: { x: number; y: number; r: number; c: string }) {
  return <circle cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={1.6} paintOrder="stroke" />;
}

const GLYPHS: Record<ActionGlyph, ReactNode> = {
  // A drawn bow with an arrow on the string.
  hunt: (
    <>
      <Ln d="M7 3 Q20 12 7 21" c="#c8894a" w={3.2} />
      <path d="M7 3 L7 21" stroke="#f3e6c8" strokeWidth={1} />
      <Ln d="M3 12 L17 12" c="#e8dcc0" w={2.2} />
      <Sh d="M16 8.5 L22.5 12 L16 15.5 Z" c="#d8dde6" />
      <Sh d="M2 9.5 L5 12 L2 14.5 L4 12 Z" c="#e25b4a" />
    </>
  ),
  // A fish leaping.
  fish: (
    <>
      <Sh d="M3 12 Q10 4 17 12 Q10 20 3 12 Z" c="#4aa8e0" />
      <Sh d="M16 12 L22 7 L21 12 L22 17 Z" c="#2f7fb8" />
      <path d="M6 11 Q10 8 13 10" fill="none" stroke="#c8ecff" strokeWidth={1.2} strokeLinecap="round" />
      <circle cx={6.5} cy={12} r={1.1} fill={INK} />
    </>
  ),
  // A bunch of berries with a leaf.
  gather: (
    <>
      <Sh d="M12 7 Q15 2 20 3 Q18 8 12 7 Z" c="#5ab04a" />
      <Ln d="M12 7 L10 10" c="#3a7a3a" w={1.4} />
      <Dot x={8} y={13} r={3.6} c="#d8404e" />
      <Dot x={15} y={13} r={3.6} c="#d8404e" />
      <Dot x={11.5} y={18.5} r={3.6} c="#b8303e" />
      <circle cx={7} cy={12} r={1} fill="#ffc0c8" />
      <circle cx={14} cy={12} r={1} fill="#ffc0c8" />
      <circle cx={10.5} cy={17.5} r={1} fill="#ffc0c8" />
    </>
  ),
  // A herb sprig: a stem with paired leaves.
  herbalism: (
    <>
      <Ln d="M12 22 L12 4" c="#3f8a3a" w={1.6} />
      <Sh d="M12 17 Q5 17 4 11 Q10 11 12 17 Z" c="#6ccf5a" />
      <Sh d="M12 17 Q19 17 20 11 Q14 11 12 17 Z" c="#58b84a" />
      <Sh d="M12 11 Q6 10 6 5 Q11 6 12 11 Z" c="#6ccf5a" />
      <Sh d="M12 11 Q18 10 18 5 Q13 6 12 11 Z" c="#58b84a" />
      <Sh d="M12 6 Q10 3 12 1.5 Q14 3 12 6 Z" c="#8ce07a" />
    </>
  ),
  // A pickaxe.
  mine: (
    <>
      <Ln d="M5.5 21 L15.5 8" c="#9a6a3a" w={3.2} />
      <Sh d="M3 8 Q12 0 22 6 Q21.5 9 19.5 9 Q12 4.5 6 10.5 Q3.5 10 3 8 Z" c="#c4cbd6" />
      <path d="M8 6 Q12 3.6 17 5" fill="none" stroke="#ffffff" strokeWidth={1} strokeLinecap="round" />
    </>
  ),
  // A felling axe.
  chop: (
    <>
      <Ln d="M5 21 L16.5 6.5" c="#9a6a3a" w={3.2} />
      <Sh d="M12 4.5 L19 1.5 Q24 7 21.5 13 L14.5 10.5 Z" c="#c4cbd6" />
      <path d="M19.5 3.5 Q21.6 7 20.4 10.5" fill="none" stroke="#ffffff" strokeWidth={1} strokeLinecap="round" />
    </>
  ),
  // A swimmer's head between waves.
  swim: (
    <>
      <Dot x={12} y={8} r={3.4} c="#f0c8a0" />
      <Ln d="M2 14 Q5 11 8 14 Q11 17 14 14 Q17 11 20 14 Q21 15 22 14.5" c="#4aa8e0" w={2.4} />
      <Ln d="M2 20 Q5 17 8 20 Q11 23 14 20 Q17 17 20 20 Q21 21 22 20.5" c="#2f7fb8" w={2.4} />
    </>
  ),
  // A lotus.
  meditate: (
    <>
      <Sh d="M12 3 Q16 9 12 17 Q8 9 12 3 Z" c="#d8b8ff" />
      <Sh d="M12 17 Q4 15 3 8 Q9 9 12 17 Z" c="#b08ae8" />
      <Sh d="M12 17 Q20 15 21 8 Q15 9 12 17 Z" c="#b08ae8" />
      <Ln d="M5 20 Q12 18 19 20" c="#7a5ac8" w={1.6} />
    </>
  ),
  // A campfire: crossed logs and a flame.
  camp: (
    <>
      <Ln d="M4 21 L20 17" c="#8a5a2a" w={2.6} />
      <Ln d="M4 17 L20 21" c="#a8703a" w={2.6} />
      <Sh d="M12 2 Q19 9 16 15 Q14 18 12 18 Q10 18 8 15 Q5 10 10 6 Q10 9 12 10 Q11 6 12 2 Z" c="#ff8a2a" />
      <Sh d="M12 9 Q15 12 14 15 Q13 17 12 17 Q11 17 10 15 Q10 12 12 9 Z" c="#ffd84a" />
    </>
  ),
  // A town gate between two towers.
  town: (
    <>
      <Sh d="M3 21 L3 7 L5 5 L7 7 L7 11 L17 11 L17 7 L19 5 L21 7 L21 21 Z" c="#d0b080" />
      <Sh d="M10 21 L10 15 Q12 12.5 14 15 L14 21 Z" c="#5a3a1a" />
      <path d="M3.8 7 L5 5.6 L6.2 7 Z M17.8 7 L19 5.6 L20.2 7 Z" fill="#c8403a" />
    </>
  ),
  // A steaming bowl.
  meal: (
    <>
      <Ln d="M8 3 Q6 5 8 7 Q10 9 8 11" c="#e8e8f0" w={1.4} />
      <Ln d="M14 3 Q12 5 14 7 Q16 9 14 11" c="#e8e8f0" w={1.4} />
      <Sh d="M2.5 13 L21.5 13 Q21 20 12 21 Q3 20 2.5 13 Z" c="#c87a3a" />
      <path d="M4 13 L20 13" stroke="#ffd9a8" strokeWidth={1.4} />
    </>
  ),
  // A bed with a pillow.
  rest: (
    <>
      <Ln d="M3 6 L3 20" c="#8a5a2a" w={2} />
      <Ln d="M21 12 L21 20" c="#8a5a2a" w={2} />
      <Sh d="M3 13 L21 13 L21 17 L3 17 Z" c="#5a7ad0" />
      <Sh d="M4.5 9.5 Q4.5 8 7 8 L9.5 8 Q11 8 11 10 L11 13 L4.5 13 Z" c="#f0f0f8" />
    </>
  ),
  // A speech bubble.
  gossip: (
    <>
      <Sh d="M3 5 Q3 3 5 3 L19 3 Q21 3 21 5 L21 14 Q21 16 19 16 L10 16 L5 21 L6 16 L5 16 Q3 16 3 14 Z" c="#f4f1ff" />
      <circle cx={8} cy={9.5} r={1.4} fill="#6a5a9a" />
      <circle cx={12} cy={9.5} r={1.4} fill="#6a5a9a" />
      <circle cx={16} cy={9.5} r={1.4} fill="#6a5a9a" />
    </>
  ),
  // A coin purse.
  market: (
    <>
      <Sh d="M8 6 Q12 9 16 6 L15 3 L9 3 Z" c="#a8703a" />
      <Sh d="M8 7 Q2 12 3 17 Q4 21 12 21 Q20 21 21 17 Q22 12 16 7 Q12 9 8 7 Z" c="#c88a4a" />
      <Dot x={16} y={17} r={3.4} c="#f0c040" />
      <path d="M16 15.4 L16 18.6" stroke="#9a7010" strokeWidth={1.2} />
    </>
  ),
  // A notice board with a pinned sheet.
  board: (
    <>
      <Ln d="M6 14 L6 22" c="#8a5a2a" w={2} />
      <Ln d="M18 14 L18 22" c="#8a5a2a" w={2} />
      <Sh d="M2.5 3 L21.5 3 L21.5 15 L2.5 15 Z" c="#a8703a" />
      <Sh d="M7 5 L15 5 L15 13.5 L7 13.5 Z" c="#f4ecd8" />
      <path d="M8.6 8 L13.4 8 M8.6 10.5 L12.4 10.5" stroke="#8a7a60" strokeWidth={1.1} />
      <circle cx={11} cy={5.6} r={1} fill="#d8404e" />
    </>
  ),
  // An anvil.
  smith: (
    <>
      <Sh d="M2 7 L18 7 Q22 7 22 10 L15 11 L15 15 L18 18 L6 18 L9 15 L9 11 Q3 11 2 7 Z" c="#8a94a6" />
      <path d="M4 8.2 L17 8.2" stroke="#d8dde6" strokeWidth={1.1} strokeLinecap="round" />
      <Sh d="M5 18 L19 18 L19 21 L5 21 Z" c="#5a6070" />
    </>
  ),
  // A swirling portal.
  portal: (
    <>
      <ellipse cx={12} cy={12} rx={8.5} ry={10} fill="#6a4aa8" stroke={INK} strokeWidth={1.6} />
      <path d="M12 6 Q17 7 16.5 12 Q16 16 12 16.5 Q9 16.5 8.5 13 Q8.5 10 11.5 10 Q13.5 10.5 13 12.5" fill="none" stroke="#e8dcff" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
};

export function ActionIcon({ name, size = 16 }: { name: ActionGlyph; size?: number }) {
  return (
    <svg className="icon act-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {GLYPHS[name]}
    </svg>
  );
}

/** The icon for an action on a given land: fishing on water, felling trees in a forest. */
export function actionGlyph(action: string, terrain?: string): ActionGlyph | null {
  switch (action) {
    case 'hunt': return terrain && isWater(terrain) ? 'fish' : 'hunt';
    case 'mine': return terrain === 'forest' ? 'chop' : 'mine';
    case 'gather': case 'herbalism': case 'swim': case 'meditate': case 'camp': case 'meal':
    case 'gossip': case 'market': case 'board': case 'smith': case 'portal':
      return action;
    case 'stay': return 'rest';
    default: return null;
  }
}
