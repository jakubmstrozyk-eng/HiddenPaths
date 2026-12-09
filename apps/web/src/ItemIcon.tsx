import { memo, type ReactNode } from 'react';
import { ITEMS } from '@hp/content';
import { TIER_TONES } from './HeroArt';

/**
 * A small symbolic picture of every item, material and herb (Jacob, 2026-11-30): a leather cap,
 * an iron kettle hat and a plate helm each look like themselves, and so does every weapon, potion,
 * charm, book and scroll. Plain static vector on a 24-unit grid, cheap enough for a phone.
 */

const INK = '#17141d';
const METAL = '#c4c9d4';
const WOOD = '#8a5a2c';
const GOLD = '#e2b23a';
const S = { stroke: INK, strokeWidth: 1.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const ln = (d: string, w = 1, c = INK, o?: number) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

type Tier = keyof typeof TIER_TONES;
const tierOf = (id: string): Tier => (id.startsWith('plate') ? 'plate' : id.startsWith('iron') ? 'iron' : 'leather');

function armourIcon(id: string, slot: string): ReactNode {
  if (id === 'chainmail') {
    return <><path d="M6,5 Q12,3.4 18,5 L21,11 L18,12 L17.6,20 Q12,21.4 6.4,20 L6,12 L3,11 Z" fill="#8d939f" {...S} />{ln('M7,8 q1,1.4 2,0 q1,1.4 2,0 q1,1.4 2,0 q1,1.4 2,0 q1,1.4 2,0 M7,11.4 q1,1.4 2,0 q1,1.4 2,0 q1,1.4 2,0 q1,1.4 2,0 q1,1.4 2,0 M7,14.8 q1,1.4 2,0 q1,1.4 2,0 q1,1.4 2,0 q1,1.4 2,0 q1,1.4 2,0', 0.6, '#4f5560')}</>;
  }
  if (id === 'leatherSuit') {
    const c = TIER_TONES.leather;
    return <><path d="M7,3.6 Q12,1.6 17,3.6 L17.6,8 L20.6,13 L18.4,14 L17.8,21 L6.2,21 L5.6,14 L3.4,13 L6.4,8 Z" fill={c.m} {...S} /><ellipse cx="12" cy="6.4" rx="3" ry="2.4" fill={c.d} stroke={INK} strokeWidth="0.9" />{ln('M12,9 L12,21', 0.9, c.d)}<rect x="6" y="14.4" width="12" height="1.8" fill={c.d} /></>;
  }
  if (id === 'reinforcedBoots') {
    const c = TIER_TONES.leather;
    return <><path d="M8,3 L15,3 L15,15 L20.6,17 Q21.4,21 19,21 L6,21 Q5,21 5,19 L8,15 Z" fill={c.d} {...S} /><path d="M19,17 Q21.4,18 20.6,21 L17,21 Z" fill={METAL} stroke={INK} strokeWidth="0.8" />{[6, 9, 12].map((y) => <circle key={y} cx="11.5" cy={y} r="0.9" fill={METAL} stroke={INK} strokeWidth="0.5" />)}</>;
  }
  const tier = tierOf(id);
  const c = TIER_TONES[tier];
  switch (slot) {
    case 'head':
      if (tier === 'plate') return <><path d="M5,18 Q4,4.6 12,4.4 Q20,4.6 19,18 Q12,20.6 5,18 Z" fill={c.m} {...S} /><rect x="7" y="10.6" width="10" height="1.8" rx="0.6" fill={INK} />{ln('M12,12.6 L12,18', 1, c.d)}<path d="M12,4.6 Q11,1 15.6,1 Q14.2,2.6 16.4,3.8 Q13.6,3.8 12,4.6 Z" fill="#c0392b" stroke={INK} strokeWidth="0.8" /></>;
      if (tier === 'iron') return <><path d="M6.6,14 Q6.4,5 12,4.8 Q17.6,5 17.4,14 Z" fill={c.m} {...S} /><path d="M2,16 Q12,11.4 22,16 L21,18 Q12,14 3,18 Z" fill={c.d} {...S} />{ln('M12,5.2 L12,13.2', 0.9, c.d)}<circle cx="9" cy="10" r="0.8" fill={c.l} /><circle cx="15" cy="10" r="0.8" fill={c.l} /></>;
      return <><path d="M4.6,16 Q4.4,5.4 12,5.2 Q19.6,5.4 19.4,16 Z" fill={c.m} {...S} /><rect x="4" y="13.4" width="16" height="3.6" rx="1.4" fill={c.d} {...S} strokeWidth={1} /><circle cx="12" cy="5.2" r="1.3" fill={c.d} stroke={INK} strokeWidth="0.8" /></>;
    case 'torso':
      if (tier === 'plate') return <><path d="M5,5 Q12,3 19,5 L18,19 Q12,21 6,19 Z" fill={c.m} {...S} />{ln('M12,4.2 L12,20', 1, c.d)}{ln('M8,7 Q7,12 8.2,17', 1.2, c.l)}{ln('M6.4,5.6 Q12,3.8 17.6,5.6', 1.1, GOLD)}</>;
      if (tier === 'iron') return <><path d="M5,5 Q12,3 19,5 L18,19 Q12,21 6,19 Z" fill={c.m} {...S} />{ln('M5.3,9 L18.7,9 M5.5,12.6 L18.5,12.6 M5.7,16.2 L18.3,16.2', 1, c.d)}</>;
      return <><path d="M5,5 Q12,3 19,5 L18,19 Q12,21 6,19 Z" fill={c.m} {...S} />{ln('M10.6,6 L13.4,7.6 L10.6,9.2 L13.4,10.8 L10.6,12.4 L13.4,14', 0.8, c.l)}<rect x="5.6" y="15.4" width="12.8" height="2" fill={c.d} /><rect x="11" y="15" width="2.4" height="2.8" fill={GOLD} stroke={INK} strokeWidth="0.6" /></>;
    case 'arms':
      if (tier === 'plate') return <><path d="M3,13 Q2,3.4 13,3.2 L14,6 Q8,6.4 6.6,13 Z" fill={c.m} {...S} /><rect x="8" y="10" width="11" height="9" rx="1.6" fill={c.m} {...S} />{ln('M4.4,9 Q6,5.6 12,5.2', 0.9, c.d)}{ln('M10,14.4 L17,14.4', 0.9, c.d)}</>;
      if (tier === 'iron') return <><path d="M4,13 Q3.4,4.6 13,4.4 L14,7 Q8.6,7.4 7.4,13 Z" fill={c.m} {...S} /><rect x="9" y="11" width="10" height="8" rx="1.6" fill={c.m} {...S} /><circle cx="7.6" cy="8" r="0.9" fill={c.l} /></>;
      return <><rect x="6" y="6" width="12" height="12" rx="2.4" fill={c.m} {...S} />{ln('M8,9.4 L16,9.4 M8,12 L16,12 M8,14.6 L16,14.6', 0.8, c.l)}</>;
    default:
      if (tier === 'plate') return <><path d="M8,2.6 L16,2.6 L15.6,15 L8.4,15 Z" fill={c.m} {...S} /><ellipse cx="12" cy="6" rx="4" ry="2.6" fill={c.l} {...S} strokeWidth={1} /><path d="M8.4,15 L15.6,15 L15.6,20.6 L5,20.6 Q4.6,16 8.4,15 Z" fill={c.m} {...S} /></>;
      if (tier === 'iron') return <><path d="M7.6,3 L16.4,3 L15.8,20 L8.2,20 Z" fill={c.m} {...S} /><circle cx="12" cy="6.4" r="2.2" fill={c.l} stroke={INK} strokeWidth="0.9" />{ln('M12,10 L12,18', 0.9, c.d)}</>;
      return <><path d="M8,3 L16,3 L16,20 L8,20 Z" fill={c.m} {...S} />{ln('M8.2,6 L15.8,8 M8.2,10 L15.8,12 M8.2,14 L15.8,16', 0.9, c.d)}</>;
  }
}

function weaponIcon(id: string): ReactNode {
  switch (id) {
    case 'dagger': return <><path d="M11,14 L11,6 L12,3 L13,6 L13,14 Z" fill={METAL} {...S} /><rect x="8.4" y="13.6" width="7.2" height="2" rx="0.8" fill={GOLD} stroke={INK} strokeWidth="0.9" /><rect x="11.1" y="15.6" width="1.8" height="4" fill={WOOD} stroke={INK} strokeWidth="0.8" /></>;
    case 'shortSword': return <><path d="M10.8,15 L10.8,6 L12,3 L13.2,6 L13.2,15 Z" fill={METAL} {...S} /><rect x="7.6" y="14.6" width="8.8" height="2.2" rx="0.9" fill={WOOD} stroke={INK} strokeWidth="0.9" /><rect x="11.1" y="16.8" width="1.8" height="4.4" fill="#4f2f18" stroke={INK} strokeWidth="0.8" /></>;
    case 'oneHanded': return <><path d="M10.9,16 L10.9,3 L12,1 L13.1,3 L13.1,16 Z" fill={METAL} {...S} />{ln('M12,3 L12,15', 0.5, '#8a909c')}<rect x="7" y="15.6" width="10" height="2.2" rx="0.9" fill="#c0392b" stroke={INK} strokeWidth="0.9" /><rect x="11.1" y="17.8" width="1.8" height="3.6" fill="#4f2f18" stroke={INK} strokeWidth="0.8" /><circle cx="12" cy="22" r="1" fill={GOLD} stroke={INK} strokeWidth="0.6" /></>;
    case 'twoHanded': return <><rect x="11" y="2" width="2" height="20" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" /><path d="M13,3 Q19,0.6 20.6,6.4 Q19,12 13,9.6 Z" fill={METAL} {...S} /><path d="M11,3 Q5,0.6 3.4,6.4 Q5,12 11,9.6 Z" fill={METAL} {...S} /></>;
    case 'minotaurAxe': return <><rect x="7" y="3" width="2" height="19" rx="0.8" fill="#4a2a1a" stroke={INK} strokeWidth="0.9" /><path d="M9,4 Q21,0.6 21.6,9.6 Q21,18.4 9,15 Z" fill={METAL} {...S} />{ln('M19.4,4 Q21,9.6 19.4,15.2', 1, '#a0302a')}{ln('M8,4 Q3.6,2 4.6,0.8 M8,4 Q10.4,1.6 9.6,0.6', 1.3, '#e8dcc0')}</>;
    case 'bow': return <>{ln('M8,3 Q20,12 8,21', 2.2, WOOD)}{ln('M8,3 L8,21', 0.6, '#5a5040')}</>;
    case 'trapperLongBow':
    case 'longBow': return <>{ln('M7,1.4 Q21.6,12 7,22.6', 2.4, WOOD)}{ln('M7,1.4 L7,22.6', 0.6, '#5a5040')}<rect x="13.2" y="10.6" width="1.8" height="2.8" fill="#4f2f18" stroke={INK} strokeWidth="0.6" /></>;
    case 'crossbow': return <><rect x="10.8" y="6" width="2.4" height="16" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" />{ln('M3,9 Q12,3 21,9', 2, '#5f6672')}{ln('M3,9 L12,12.4 L21,9', 0.6, '#5a5040')}{ln('M12,3 L12,13', 1, METAL)}</>;
    case 'staff': return <><rect x="11" y="7" width="2" height="16" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" /><circle cx="12" cy="4.6" r="3.6" fill="#b080ff" opacity="0.3" /><circle cx="12" cy="4.6" r="2.6" fill="#b080ff" {...S} /><circle cx="11.2" cy="3.8" r="0.7" fill="#fff" /></>;
    case 'trident': return <><rect x="11" y="8" width="2" height="15" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" /><path d="M7,2 L7,8.4 L17,8.4 L17,2 M12,1 L12,8.4" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" /><path d="M7,2 L7,8.4 L17,8.4 L17,2 M12,1 L12,8.4" fill="none" stroke={METAL} strokeWidth="1.3" strokeLinecap="round" /></>;
    case 'twinDaggers': return <><g transform="rotate(-24 12 12)"><path d="M11,14 L11,5 L12,2.6 L13,5 L13,14 Z" fill={METAL} {...S} /><rect x="9" y="13.6" width="6" height="1.8" rx="0.8" fill="#ffb347" stroke={INK} strokeWidth="0.8" /><rect x="11.2" y="15.4" width="1.6" height="4" fill={WOOD} stroke={INK} strokeWidth="0.7" /></g><g transform="rotate(24 12 12)"><path d="M11,14 L11,5 L12,2.6 L13,5 L13,14 Z" fill={METAL} {...S} /><rect x="9" y="13.6" width="6" height="1.8" rx="0.8" fill="#ffb347" stroke={INK} strokeWidth="0.8" /><rect x="11.2" y="15.4" width="1.6" height="4" fill={WOOD} stroke={INK} strokeWidth="0.7" /></g></>;
    case 'spear': return <><rect x="11" y="7" width="2" height="16" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" /><path d="M12,0.8 L15,6.4 L12,9 L9,6.4 Z" fill={METAL} {...S} /><rect x="10.6" y="8.6" width="2.8" height="1.6" fill="#c0392b" stroke={INK} strokeWidth="0.6" /></>;
    case 'warHammer': return <><rect x="11" y="9" width="2" height="14" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" /><rect x="4" y="3" width="16" height="7" rx="1.2" fill={METAL} {...S} />{ln('M6,4.8 L18,4.8', 0.8, '#fff', 0.8)}{ln('M12,4 L12,9', 1, '#7af0ff')}</>;
    case 'handAxe': return <><rect x="9" y="4" width="2" height="18" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" /><path d="M11,4.6 Q19,1.6 20.6,8.6 Q19,15.4 11,12.4 Z" fill={METAL} {...S} />{ln('M18.4,4.6 Q20,8.6 18.4,12.6', 0.7, '#7a808c')}</>;
    case 'huntingSpear': return <><rect x="11" y="6" width="2" height="17" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" /><path d="M12,0.6 L14.6,6 L12,7.6 L9.4,6 Z" fill={METAL} {...S} /></>;
    case 'greatSword': return <><path d="M10.6,16 L10.6,2.6 L12,0.6 L13.4,2.6 L13.4,16 Z" fill={METAL} {...S} />{ln('M12,3 L12,15', 0.5, '#8a909c')}<rect x="5.6" y="15.4" width="12.8" height="2.2" rx="0.9" fill="#5a3a1a" stroke={INK} strokeWidth="0.9" /><rect x="11.1" y="17.6" width="1.8" height="4.6" fill="#4f2f18" stroke={INK} strokeWidth="0.8" /></>;
    case 'club': return <><path d="M10,22 L10.6,9 Q7.6,6 9,3 Q12,1 15,3 Q16.4,6 13.4,9 L14,22 Z" fill={WOOD} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />{ln('M9.6,4.6 L11,5.6 M13.2,4.4 L14.2,5.6', 0.9, '#c9a46a')}</>;
    case 'warScythe': return <><rect x="7" y="3" width="2" height="19" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" /><path d="M8,3.4 Q19,1 21.6,9 Q16,5.6 8,8.4 Z" fill={METAL} {...S} /></>;
    case 'sling': return <>{ln('M7,3 Q5,12 12,14 Q19,12 17,3', 1.2, WOOD)}<ellipse cx="12" cy="14.4" rx="3" ry="2.2" fill="#b08a5a" stroke={INK} strokeWidth="0.8" /><circle cx="12" cy="19.6" r="1.8" fill="#8a909c" stroke={INK} strokeWidth="0.7" /></>;
    case 'silverBlade': return <><path d="M10.9,16 L10.9,3 L12,1 L13.1,3 L13.1,16 Z" fill="#e8f0ff" {...S} />{ln('M12,3 L12,15', 0.5, '#7aa0e0')}<rect x="7.4" y="15.6" width="9.2" height="2.2" rx="0.9" fill="#5a6a9a" stroke={INK} strokeWidth="0.9" /><rect x="11.1" y="17.8" width="1.8" height="3.6" fill="#3a3a5a" stroke={INK} strokeWidth="0.8" /></>;
    default: return <path d="M11,16 L11,3 L12,1 L13,3 L13,16 Z" fill={METAL} {...S} />;
  }
}

const flask = (liquid: string, big = false, neck = '#e8dcc0') => (
  <>
    <rect x="10" y={big ? 2 : 4} width="4" height="2.4" rx="0.6" fill={WOOD} stroke={INK} strokeWidth="0.8" />
    <path d={big ? 'M10.4,4.4 L13.6,4.4 L13.6,8 Q20,10 20,15.4 Q20,21.6 12,21.6 Q4,21.6 4,15.4 Q4,10 10.4,8 Z' : 'M10.6,6.4 L13.4,6.4 L13.4,9.6 Q18,11 18,15.6 Q18,20.4 12,20.4 Q6,20.4 6,15.6 Q6,11 10.6,9.6 Z'} fill={neck} {...S} />
    <path d={big ? 'M4.4,14 Q12,12 19.6,14 Q20,21.2 12,21.2 Q4,21.2 4.4,14 Z' : 'M6.3,14.2 Q12,12.6 17.7,14.2 Q18,20 12,20 Q6,20 6.3,14.2 Z'} fill={liquid} />
    {ln(big ? 'M7,13 Q7.4,10.6 9.6,9.6' : 'M8,13 Q8.2,11.4 9.8,10.6', 0.9, '#fff', 0.8)}
  </>
);

const POTION: Record<string, ReactNode> = {
  lifePotion: flask('#d8344a'),
  bigLifePotion: flask('#d8344a', true),
  staminaPotion: <>{flask('#e8b820')}{ln('M12.6,14 L11,16.6 L13,16.6 L11.4,19.2', 0.9, INK)}</>,
  speedPotion: <>{flask('#3a9ad8')}{ln('M9,16 L15,16 M10,18 L14,18', 0.9, '#fff')}</>,
  powerPotion: flask('#8a4ad0'),
  elderPotion: <>{flask('#4aa84a', true)}<circle cx="12" cy="17" r="1.6" fill={GOLD} stroke={INK} strokeWidth="0.6" /></>,
  elderLifePotion: <>{flask('#d8344a', true)}<path d="M12,15 l1.2,2 -1.2,2 -1.2,-2 Z" fill={GOLD} stroke={INK} strokeWidth="0.5" /></>,
  healingElixir: <>{flask('#ff8ab0', true)}{ln('M12,14.8 L12,19 M9.9,16.9 L14.1,16.9', 1.2, '#fff')}</>,
};

const TRINKET: Record<string, ReactNode> = {
  sunMedallion: <>{ln('M8,2 L12,9 L16,2', 1, '#7a5a1a')}<circle cx="12" cy="15" r="5.6" fill={GOLD} {...S} />{ln('M12,7.6 L12,9 M12,21 L12,22.4 M4.6,15 L6,15 M18,15 L19.4,15 M6.8,9.8 L7.8,10.8 M16.2,19.2 L17.2,20.2 M17.2,9.8 L16.2,10.8 M7.8,19.2 L6.8,20.2', 1.1, '#c08a1a')}<circle cx="12" cy="15" r="2.4" fill="#fff0a0" stroke={INK} strokeWidth="0.7" /></>,
  protectiveAmulet: <>{ln('M7,2 L12,9 L17,2', 1, '#5a4a3a')}<path d="M12,8.4 L18,11 Q18,18.4 12,21.6 Q6,18.4 6,11 Z" fill="#5a8ad0" {...S} /><path d="M12,11 L15,12.4 Q15,16.6 12,18.4 Q9,16.6 9,12.4 Z" fill="#c8e0ff" stroke={INK} strokeWidth="0.7" /></>,
  pharaohAmulet: <>{ln('M7,2 L12,7 L17,2', 1, '#7a5a1a')}<ellipse cx="12" cy="10" rx="3.2" ry="3.4" fill="none" stroke={GOLD} strokeWidth="2.2" /><rect x="10.8" y="13" width="2.4" height="9" fill={GOLD} {...S} strokeWidth={0.9} /><rect x="6.4" y="13.4" width="11.2" height="2.4" fill={GOLD} {...S} strokeWidth={0.9} /><circle cx="12" cy="10" r="1" fill="#2a5aa0" /></>,
  luckyCoin: <><circle cx="12" cy="12" r="8" fill={GOLD} {...S} /><circle cx="12" cy="12" r="5.6" fill="none" stroke="#9a7010" strokeWidth="0.8" /><path d="M12,8.4 Q14.4,6.6 15,9.4 Q14.4,11.2 12,12.6 Q9.6,11.2 9,9.4 Q9.6,6.6 12,8.4 Z M12,12.6 Q15,13 14.4,15.6 Q12.6,17 12,15.2 Q11.4,17 9.6,15.6 Q9,13 12,12.6 Z" fill="#4a9a3a" stroke={INK} strokeWidth="0.5" /></>,
  ring: <><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={INK} strokeWidth="3.4" /><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={GOLD} strokeWidth="2" /><path d="M12,3 L15,6.4 L12,9.6 L9,6.4 Z" fill="#c0392b" {...S} strokeWidth={0.9} /></>,
  ringStrength: <><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={INK} strokeWidth="3.4" /><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={GOLD} strokeWidth="2" /><circle cx="12" cy="7.4" r="2.4" fill="#d0402a" {...S} /></>,
  ringDexterity: <><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={INK} strokeWidth="3.4" /><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={GOLD} strokeWidth="2" /><circle cx="12" cy="7.4" r="2.4" fill="#3aa84a" {...S} /></>,
  ringWill: <><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={INK} strokeWidth="3.4" /><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={GOLD} strokeWidth="2" /><circle cx="12" cy="7.4" r="2.4" fill="#5a7ad8" {...S} /></>,
  hunterEarrings: <>{[7, 17].map((x) => <g key={x}><path d={`M${x},2 L${x},6`} stroke={GOLD} strokeWidth="1.2" /><path d={`M${x},6 L${x - 2},12 L${x + 2},12 Z`} fill="#e8dcc0" {...S} /></g>)}</>,
  fangAmulet: <>{ln('M5,3 Q12,17 19,3', 1.2, '#7a5a3a')}<path d="M12,12 L14.4,12 L13.2,20 Z M9.6,12 L12,12 L10.8,20 Z" fill="#f4f1e0" {...S} /></>,
  wandererTalisman: <><circle cx="12" cy="12" r="8" fill="#5a7a5a" {...S} />{ln('M7,15 L12,6 L17,15 M9,15 L15,15', 1.1, '#e8f0d0')}</>,
  fireStone: <><path d="M12,3 L19,10 L16,20 L8,20 L5,10 Z" fill="#e0602a" {...S} />{ln('M12,7 Q10,12 12,17 Q15,12 12,7', 0.9, '#ffd070')}</>,
  earrings: <>{[7, 17].map((x) => <g key={x}><path d={`M${x},2 L${x},6`} stroke={GOLD} strokeWidth="1.2" /><circle cx={x} cy="8" r="2" fill="none" stroke={GOLD} strokeWidth="1.2" /><path d={`M${x},10 L${x + 2},14 L${x},19 L${x - 2},14 Z`} fill="#7a5ad0" {...S} strokeWidth={0.9} /></g>)}</>,
  necklace: <>{ln('M4,3 Q4,14 12,15.6 Q20,14 20,3', 1.2, GOLD)}{[[6, 9.6], [8.6, 13], [15.4, 13], [18, 9.6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.1" fill="#f4f1ff" stroke={INK} strokeWidth="0.5" />)}<path d="M12,15 L14.6,18.4 L12,21.8 L9.4,18.4 Z" fill="#3aa8a0" {...S} strokeWidth={0.9} /></>,
  ancestorPick: <><rect x="11" y="6" width="2" height="16" rx="0.8" fill={WOOD} stroke={INK} strokeWidth="0.9" /><path d="M2.6,8.4 Q12,1 21.4,8.4 Q12,4.6 2.6,8.4 Z" fill={METAL} {...S} /><circle cx="12" cy="5.6" r="1" fill={GOLD} /></>,
  silkCloak: <><path d="M8,3 L16,3 Q16,8 21,21 Q12,19 3,21 Q8,8 8,3 Z" fill="#b080ff" {...S} />{ln('M10,5 Q9,13 7,20 M14,5 Q15,13 17,20', 0.8, '#7a4ad0')}<circle cx="12" cy="3.4" r="1.4" fill={GOLD} stroke={INK} strokeWidth="0.6" /></>,
  deepPearl: <><path d="M3,15 Q3,7 12,6 Q21,7 21,15 Q12,19 3,15 Z" fill="#6a8aa0" {...S} /><circle cx="12" cy="13" r="4" fill="#f0f4ff" {...S} /><circle cx="10.8" cy="11.8" r="1.1" fill="#fff" /></>,
  kingScepter: <><rect x="11" y="8" width="2" height="14" rx="0.8" fill={GOLD} stroke={INK} strokeWidth="0.9" /><path d="M7,9 L7,4 L9.6,6 L12,2.6 L14.4,6 L17,4 L17,9 Z" fill={GOLD} {...S} /><circle cx="12" cy="7" r="1.2" fill="#c0392b" /></>,
  riftShard: <><path d="M12,1.6 L17.6,9 L14,22.4 L8,14 L9.4,6 Z" fill="#7af0ff" {...S} />{ln('M12,1.6 L12.6,12 L14,22.4 M9.4,6 L12.6,12 L17.6,9', 0.7, '#2a8a9a')}</>,
  beastFur: <><path d="M3,8 Q6,4 9,6 Q12,3 15,6 Q18,4 21,8 L20,13 L21.4,18 Q18,21 15,19 Q12,22 9,19 Q6,21 2.6,18 L4,13 Z" fill="#8a6a4a" {...S} />{ln('M7,10 L8,13 M12,9 L12,13 M16,10 L15,13 M9,15 L10,17 M14,15 L13.6,17', 0.8, '#4f3a22')}</>,
  wandererNecklace: <>{ln('M4,3 Q4,14 12,15.6 Q20,14 20,3', 1.2, GOLD)}<circle cx="12" cy="17" r="3.4" fill="#5a7a5a" {...S} />{ln('M10,18 L12,14.8 L14,18', 0.9, '#e8f0d0')}</>,
  memoryRing: <><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={INK} strokeWidth="3.4" /><ellipse cx="12" cy="14.6" rx="6.6" ry="6" fill="none" stroke={GOLD} strokeWidth="2" /><circle cx="12" cy="7.4" r="2.8" fill="#b080ff" {...S} /></>,
  wellChalice: <><path d="M6,4 L18,4 Q18,12 12,13 Q6,12 6,4 Z" fill={GOLD} {...S} /><rect x="11" y="13" width="2" height="5" fill={GOLD} stroke={INK} strokeWidth="0.9" /><path d="M7,21 L17,21 L15,18 L9,18 Z" fill={GOLD} {...S} />{ln('M8,7 Q12,9 16,7', 0.9, '#7af0ff')}</>,
  stormMirror: <><circle cx="12" cy="11" r="7.4" fill="#cfe4f4" {...S} />{ln('M13,5 L10,11 L14,11 L11,17', 1.3, '#e2b23a')}<rect x="10.8" y="18.4" width="2.4" height="4" fill={GOLD} stroke={INK} strokeWidth="0.8" /></>,
  fortuneCoin: <><circle cx="12" cy="12" r="8" fill={GOLD} {...S} /><circle cx="12" cy="12" r="5.6" fill="none" stroke="#9a7010" strokeWidth="0.8" />{ln('M9,12 L11.4,14.4 L15.4,9.4', 1.4, '#7a4a10')}</>,
  hunterEye: <><path d="M2.6,12 Q12,3.6 21.4,12 Q12,20.4 2.6,12 Z" fill="#f4f1e0" {...S} /><circle cx="12" cy="12" r="3.8" fill="#5a8a3a" {...S} /><circle cx="12" cy="12" r="1.5" fill={INK} /></>,
  hunterBag: <><path d="M6,9 Q4,16 6,21 L18,21 Q20,16 18,9 Z" fill="#8a6a4a" {...S} /><path d="M7,9 Q12,5 17,9" fill="none" stroke={INK} strokeWidth="1.2" />{ln('M12,12 L12,19 M9,15 L15,15', 0.9, '#e8dcc0')}</>,
};

const BOOK: Record<string, string> = { bookKnight: '#7a2a2a', bookJuggler: '#4a3a9a', bookStonemason: '#5a6a5a' };
const book = (cover: string, sign: ReactNode) => (
  <>
    <path d="M5,3 L17,3 Q19,3 19,5 L19,21 L7,21 Q5,21 5,19 Z" fill={cover} {...S} />
    <path d="M7,18 L19,18 L19,21 L7,21 Q5.6,21 5.6,19.5 Q5.6,18 7,18 Z" fill="#f2ead8" stroke={INK} strokeWidth="0.8" />
    {sign}
  </>
);
const BOOK_SIGN: Record<string, ReactNode> = {
  bookKnight: <path d="M9,6 L15,6 L15,10 Q15,13.6 12,15 Q9,13.6 9,10 Z" fill={GOLD} stroke={INK} strokeWidth="0.7" />,
  bookJuggler: <><circle cx="10" cy="11" r="1.6" fill={GOLD} /><circle cx="14" cy="11" r="1.6" fill="#ff8a7a" /><circle cx="12" cy="7.6" r="1.6" fill="#7af0ff" /></>,
  bookStonemason: <path d="M8.6,14 L10.6,8 L13.6,8 L15.6,14 Z M10.6,8 L12,5.6 L13.6,8" fill={METAL} stroke={INK} strokeWidth="0.7" />,
};

const SPELL: Record<string, { seal: string; sign: ReactNode }> = {
  fire: { seal: '#d84a2a', sign: <path d="M12,6.4 Q15,9.6 13.6,12.6 Q13,11 12,11 Q12.6,13 11,14 Q8.6,12 12,6.4 Z" fill="#ff9a3a" stroke={INK} strokeWidth="0.6" /> },
  teleport: { seal: '#8a4ad0', sign: ln('M12,10.4 m-1,0 a1,1 0 1,1 2,0 a2.4,2.4 0 1,1 -4.4,0 a3.6,3.6 0 1,1 7.4,0', 0.9, '#6a3aa8') },
  heal: { seal: '#d8344a', sign: ln('M12,7.4 L12,13.4 M9,10.4 L15,10.4', 1.6, '#d8344a') },
  renewal: { seal: '#4aa84a', sign: <path d="M12,6.6 Q16,8.6 14,13.2 Q12,11 10,13.2 Q8,8.6 12,6.6 Z" fill="#7ad07a" stroke={INK} strokeWidth="0.6" /> },
  lightning: { seal: '#3a9ad8', sign: <path d="M13,6 L9.6,11 L12,11 L10.6,15 L14.6,9.6 L12.2,9.6 Z" fill="#ffe04a" stroke={INK} strokeWidth="0.6" /> },
};
const scroll = (spell: string) => {
  const s = SPELL[spell] ?? SPELL.heal!;
  return (
    <>
      <path d="M6,4 L18,4 L18,18 Q18,20.4 15.6,20.4 L6,20.4 Z" fill="#f2e6c8" {...S} />
      <rect x="4" y="2.6" width="16" height="3" rx="1.5" fill="#d8c8a0" {...S} strokeWidth={1} />
      <rect x="4" y="18.6" width="12.6" height="3" rx="1.5" fill="#d8c8a0" {...S} strokeWidth={1} />
      {s.sign}
      <circle cx="16" cy="16.4" r="2" fill={s.seal} stroke={INK} strokeWidth="0.7" />
    </>
  );
};

const ORE: Record<string, string> = { iron: '#8a8f98', tin: '#c8ccd4', copper: '#c8743a', magma: '#e8502a', gold: '#f0c040', silver: '#e4e8f0' };
const nugget = (fill: string) => <><path d="M4,16 L6,9 L11,6 L17,7 L20.6,12 L19,18 L12,20 L6,19 Z" fill="#6a625a" {...S} /><path d="M8,11 L11,9 L13,12 L10,14 Z M14,13 L17,11.6 L17.6,15 L15,16 Z" fill={fill} stroke={INK} strokeWidth="0.7" /></>;
const MATERIAL_ART: Record<string, ReactNode> = {
  wood: <><rect x="3" y="8" width="16" height="8" rx="1.4" fill={WOOD} {...S} /><ellipse cx="19" cy="12" rx="2.6" ry="4" fill="#c8945a" {...S} /><ellipse cx="19" cy="12" rx="1.1" ry="1.8" fill="none" stroke="#8a5a2c" strokeWidth="0.7" />{ln('M6,10.6 L13,10.6 M8,13.6 L15,13.6', 0.7, '#5a3a1a')}</>,
  diamond: <><path d="M6,8 L9,4 L15,4 L18,8 L12,20 Z" fill="#d8f6ff" {...S} />{ln('M6,8 L18,8 M9,4 L10.6,8 L12,20 L13.4,8 L15,4', 0.7, '#5aa8c8')}</>,
  gem: <><path d="M12,3 L19,9 L16,20 L8,20 L5,9 Z" fill="#c0306a" {...S} />{ln('M5,9 L19,9 M12,3 L9.6,9 L12,20 L14.4,9 Z', 0.7, '#ff8ab0')}</>,
};
const HERB_ART: Record<string, ReactNode> = {
  mountainFlower: <>{ln('M12,21 L12,11', 1.2, '#3a7a3a')}{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="12" cy="6.6" rx="1.8" ry="3" fill="#a8c8ff" stroke={INK} strokeWidth="0.6" transform={`rotate(${a} 12 9.6)`} />)}<circle cx="12" cy="9.6" r="1.6" fill={GOLD} stroke={INK} strokeWidth="0.6" /></>,
  forestHerb: <>{ln('M12,21 L12,5', 1.1, '#2a6a2a')}<path d="M12,9 Q6,6 4.4,10 Q8,12 12,9 Z M12,13 Q18,10 19.6,14 Q16,16 12,13 Z M12,17 Q6.6,14.6 5,18 Q8.6,20 12,17 Z" fill="#5ac05a" stroke={INK} strokeWidth="0.7" /></>,
  fullMoonFruit: <>{ln('M12,6 Q13,3 15.6,2.4', 1.1, '#3a7a3a')}<circle cx="12" cy="13.4" r="7" fill="#e8e0ff" {...S} /><path d="M14,8 A6,6 0 0 1 14,19 A7,7 0 0 0 14,8 Z" fill="#b8a8e8" /></>,
  lifeLeaf: <><path d="M4,20 Q4,6 19,4 Q20,18 4,20 Z" fill="#4aa84a" {...S} />{ln('M4,20 L15,8 M8,15.6 L8,12 M11,12.4 L11.6,9.4 M8,15.6 L11.6,15.6', 0.8, '#c0f0a0')}</>,
  fieldRose: <>{ln('M12,21 L12,12', 1.2, '#3a7a3a')}<path d="M12,15.6 Q8,15 7.6,18 Q10.6,18 12,15.6 Z" fill="#5ac05a" stroke={INK} strokeWidth="0.6" /><circle cx="12" cy="8" r="5" fill="#e04a6a" {...S} />{ln('M12,5.4 Q14.6,6.6 13,9 Q10.6,9.6 10.4,7.4', 0.8, '#8a1a3a')}</>,
};

function art(id: string): ReactNode {
  const item = ITEMS[id];
  if (item) {
    switch (item.kind) {
      case 'armour': return armourIcon(id, item.covers[0]!);
      case 'weapon': return weaponIcon(id);
      case 'shield': return <><path d="M4,3 L20,3 L20,12 Q20,19 12,22 Q4,19 4,12 Z" fill="#7a4a22" {...S} /><path d="M6.4,5.2 L17.6,5.2 L17.6,12 Q17.6,17.4 12,19.6 Q6.4,17.4 6.4,12 Z" fill="none" stroke={METAL} strokeWidth="1.3" /><circle cx="12" cy="11.6" r="2" fill={GOLD} stroke={INK} strokeWidth="0.8" /></>;
      case 'potion': return POTION[id] ?? flask('#d8344a');
      case 'trinket': return TRINKET[id] ?? <circle cx="12" cy="12" r="6" fill={GOLD} {...S} />;
      case 'book': return book(BOOK[id] ?? '#7a2a2a', BOOK_SIGN[id]);
      case 'scroll': return scroll(item.spell);
    }
  }
  if (MATERIAL_ART[id]) return MATERIAL_ART[id];
  if (ORE[id]) return nugget(ORE[id]!);
  if (HERB_ART[id]) return HERB_ART[id];
  // Anything else (quest goods and the like): a tied pouch.
  return <><path d="M7,8 Q4,20 12,20.6 Q20,20 17,8 Z" fill="#b07a4a" {...S} /><path d="M8,8 L16,8 L14,4.4 L10,4.4 Z" fill="#8a5a2c" {...S} />{ln('M8,8 L16,8', 1.4, '#5a3a1a')}</>;
}

/** The picture of an item, material or herb. */
export const ItemIcon = memo(function ItemIcon({ id, size = 28, title }: { id: string; size?: number; title?: string }) {
  return (
    <svg className="item-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      {art(id)}
    </svg>
  );
});
