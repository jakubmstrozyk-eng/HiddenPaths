/**
 * Small pixel icons in the same retro style as the heroes. Each is a 9×9 grid:
 * '.' empty, 'o' outline, 'm' main colour, 'l' light, 'd' dark.
 */
export type IconName = 'speed' | 'stamina' | 'vitality' | 'food' | 'gold' | 'xp' | 'bag' | 'map' | 'cards' | 'sword' | 'shield' | 'camp' | 'town' | 'menu' | 'hunt' | 'gather' | 'herbalism' | 'mine' | 'swim' | 'meditate' | 'save';

const ICONS: Record<IconName, { rows: string[]; main: string; light: string; dark: string }> = {
  speed: { main: '#7fd3ff', light: '#d8f3ff', dark: '#2a6f9a', rows: [
    '.........',
    '....oooo.',
    '...ommmo.',
    '..ommmo..',
    '.ommmmoo.',
    '.oooommo.',
    '...ommo..',
    '..omo....',
    '..oo.....',
  ] },
  stamina: { main: '#ffd34d', light: '#fff1b0', dark: '#a8781a', rows: [
    '.....oo..',
    '....omo..',
    '...omo...',
    '..ommooo.',
    '.ooommmo.',
    '...omoo..',
    '..omo....',
    '..oo.....',
    '.........',
  ] },
  vitality: { main: '#ff5a6e', light: '#ffc2c9', dark: '#9a2236', rows: [
    '.........',
    '.oo...oo.',
    'omlo.ommo',
    'omlmommmo',
    'ommmmmmmo',
    '.ommmmmo.',
    '..ommmo..',
    '...omo...',
    '....o....',
  ] },
  food: { main: '#d98a4a', light: '#ffd9a8', dark: '#7a4a1a', rows: [
    '.........',
    '..ooooo..',
    '.ollllmo.',
    'olmmmmmmo',
    'ommmmmmmo',
    'oddddddo.',
    '.oooooo..',
    '.........',
    '.........',
  ] },
  gold: { main: '#f0c040', light: '#fff0a0', dark: '#9a7010', rows: [
    '.........',
    '..ooooo..',
    '.ommmmmo.',
    'omllmmmdo',
    'omlmodmdo',
    'ommmmmddo',
    '.oddddo..',
    '..ooooo..',
    '.........',
  ] },
  xp: { main: '#c9a7ff', light: '#efe3ff', dark: '#6a4aa8', rows: [
    '....o....',
    '...omo...',
    'oooomoooo',
    'ommmlmmmo',
    '.ommmmmo.',
    '..ommmo..',
    '.ommdmmo.',
    '.omo.omo.',
    '.oo...oo.',
  ] },
  bag: { main: '#b07a4a', light: '#e0b080', dark: '#6a4220', rows: [
    '...ooo...',
    '..o.o.o..',
    '...ooo...',
    '..ommmo..',
    '.ommlmmo.',
    'ommllmmmo',
    'ommmmmmdo',
    'ommmmmddo',
    '.ooooooo.',
  ] },
  map: { main: '#e6d6a8', light: '#fff6dc', dark: '#a08850', rows: [
    '.........',
    'oooooooo.',
    'omdmmdmo.',
    'omdmmdmmo',
    'odmmdmdmo',
    'omdmmdmmo',
    'omdmdmmo.',
    'oooooooo.',
    '.........',
  ] },
  cards: { main: '#f4f1ff', light: '#ffffff', dark: '#8f7bff', rows: [
    '..oooooo.',
    '..olllmo.',
    'oooooomo.',
    'olllmomo.',
    'omddmomo.',
    'omddmomo.',
    'ommmmoo..',
    'ommmmo...',
    'oooooo...',
  ] },
  sword: { main: '#d8dde6', light: '#ffffff', dark: '#6a7080', rows: [
    '.......oo',
    '......olo',
    '.....olo.',
    '....olo..',
    '.o.olo...',
    '.oomo....',
    '..oo.....',
    '.oddo....',
    'oo.oo....',
  ] },
  shield: { main: '#8f7bff', light: '#d6ccff', dark: '#4a3aa8', rows: [
    'ooooooooo',
    'omlllmmmo',
    'omlmmmmdo',
    'omlmmmmdo',
    'ommmmmmdo',
    '.ommmmdo.',
    '.ommmddo.',
    '..ommdo..',
    '...ooo...',
  ] },
  camp: { main: '#ff9a3a', light: '#ffe08a', dark: '#7a4a1a', rows: [
    '....o....',
    '...omo...',
    '...olmo..',
    '..ollmo..',
    '..omlmo..',
    '...ooo...',
    '.dd...dd.',
    '..ddddd..',
    '.dd...dd.',
  ] },
  town: { main: '#c0a070', light: '#f0d8a8', dark: '#6a5030', rows: [
    '....o....',
    '...omo...',
    '..ommmo..',
    '.ommmmmo.',
    'ooooooooo',
    '.olldllo.',
    '.olldllo.',
    '.ommdmmo.',
    '.ooooooo.',
  ] },
  menu: { main: '#f4f1ff', light: '#ffffff', dark: '#9a94b8', rows: [
    '.........',
    '.ooooooo.',
    '.........',
    '.........',
    '.ooooooo.',
    '.........',
    '.........',
    '.ooooooo.',
    '.........',
  ] },
  hunt: { main: '#c89a5a', light: '#f0d8a8', dark: '#6a4220', rows: [
    '......ooo',
    '..oo..olo',
    '.omo.oldo',
    'omo.oldo.',
    'om.oldo..',
    'om.odo...',
    'omo.o....',
    '.omo.....',
    '..oo.....',
  ] },
  gather: { main: '#d0405a', light: '#ffb0c0', dark: '#3a7a3a', rows: [
    '....d....',
    '...ddd...',
    '..d.d.d..',
    '.ooo.ooo.',
    'omlmoomlm',
    'ommmoommm',
    '.ooooooo.',
    '..omlmo..',
    '...ooo...',
  ] },
  herbalism: { main: '#5ac05a', light: '#c0f0a0', dark: '#2a6a2a', rows: [
    '......oo.',
    '....oolmo',
    '...olmmmo',
    '..olmmdo.',
    '..ommdo..',
    '..omdo...',
    '..odo....',
    '.od......',
    'od.......',
  ] },
  mine: { main: '#b8c0cc', light: '#ffffff', dark: '#6a4220', rows: [
    '..ooooo..',
    '.ollmmmo.',
    'om.ooo.mo',
    'o..odo..o',
    '...odo...',
    '...odo...',
    '...odo...',
    '...odo...',
    '...ooo...',
  ] },
  swim: { main: '#4aa8e0', light: '#c8ecff', dark: '#1a5a8a', rows: [
    '.........',
    '.oo...oo.',
    'olmo.olmo',
    'm..omo..m',
    '.........',
    '.oo...oo.',
    'olmo.olmo',
    'd..odo..d',
    '.........',
  ] },
  save: { main: '#5a7ad0', light: '#e8ecf8', dark: '#2a3a7a', rows: [
    'oooooooo.',
    'omllllmmo',
    'omllllmdo',
    'omllllmdo',
    'ommmmmmdo',
    'omoooooo.',
    'omoddlmo.',
    'omoddlmo.',
    'ooooooo..',
  ] },
  meditate: { main: '#c9a7ff', light: '#ffffff', dark: '#6a4aa8', rows: [
    '....o....',
    '...omo...',
    '..omlmo..',
    'oomllmmoo',
    'omllllmmo',
    'oommmmdoo',
    '..ommdo..',
    '...odo...',
    '....o....',
  ] },
};

/**
 * Smooth vector drawings for the stat icons in the hero bar (Jacob, 2026-11-30: less pixelated).
 * The 24×24 shapes keep each stat's colours from the pixel set.
 */
const VECTOR: Partial<Record<IconName, (c: { main: string; light: string; dark: string }) => React.ReactNode>> = {
  speed: (c) => (
    <>
      <path d="M9 4.5c2.6 0 3.6 1.4 3.6 3.6v3.1l5.6 2.3c1.6.7 2.3 1.6 2.3 3v1.8H6.2v-2.6l1.2-2.6V6.5C7.4 5.3 7.9 4.5 9 4.5Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M6.2 18.3h14.3v1.6H6.2z" fill={c.dark} stroke="#0b0b10" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M9 7.2h2.2" stroke={c.light} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M1.5 9h3.6M.8 12.5h3.6M1.5 16h3" stroke={c.main} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  stamina: (c) => (
    <path d="M14 1.8 4.6 13.4h6l-1.8 8.8 10.6-12.6h-6.2L14 1.8Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
  ),
  vitality: (c) => (
    <>
      <path d="M12 21.2S2.6 15.2 2.6 8.9C2.6 5.8 4.9 3.6 7.6 3.6c2 0 3.5 1.1 4.4 2.7.9-1.6 2.4-2.7 4.4-2.7 2.7 0 5 2.2 5 5.3 0 6.3-9.4 12.3-9.4 12.3Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M6 8.6c.1-1.4 1-2.3 2.2-2.4" stroke={c.light} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </>
  ),
  food: (c) => (
    <>
      <path d="M3 13.6C3 9 7 6.4 12 6.4s9 2.6 9 7.2c0 2.6-1.4 4-3.4 4H6.4C4.4 17.6 3 16.2 3 13.6Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8 10.4l1.4 2.6M11.6 9.6l1.4 2.8M15.2 10.2l1.4 2.6" stroke={c.dark} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M5.6 11.4c.6-1.6 1.8-2.6 3.4-3.1" stroke={c.light} strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </>
  ),
  xp: (c) => (
    <>
      <path d="m12 2.2 2.9 6.2 6.7.8-5 4.6 1.4 6.7L12 17.1l-6 3.4 1.4-6.7-5-4.6 6.7-.8L12 2.2Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 6.2v5.2" stroke={c.light} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
};

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const icon = ICONS[name];
  const vector = VECTOR[name];
  if (vector) {
    return (
      <svg className="icon vector" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        {vector(icon)}
      </svg>
    );
  }
  const fill: Record<string, string> = { o: '#0b0b10', m: icon.main, l: icon.light, d: icon.dark };
  if (name === 'menu') fill.o = icon.main;
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
      {icon.rows.flatMap((row, y) =>
        [...row].map((ch, x) => (ch === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill[ch]} />)),
      )}
    </svg>
  );
}
