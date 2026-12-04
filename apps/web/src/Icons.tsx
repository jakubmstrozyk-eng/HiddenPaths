/**
 * Small icons used across the game, smooth 24×24 vector drawings (Jacob, 2026-11-30: no more pixel icons).
 * Each keeps the colours of the old 9×9 pixel set: main, light and dark.
 */
export type IconName = 'speed' | 'stamina' | 'vitality' | 'food' | 'gold' | 'xp' | 'bag' | 'map' | 'cards' | 'sword' | 'shield' | 'camp' | 'town' | 'back' | 'hunt' | 'gather' | 'herbalism' | 'mine' | 'swim' | 'meditate' | 'save';

interface Colours { main: string; light: string; dark: string }

/** Each icon's colours, as the old pixel set had them. */
const COLOURS: Record<IconName, Colours> = {
  speed: { main: '#7fd3ff', light: '#d8f3ff', dark: '#2a6f9a' },
  stamina: { main: '#ffd34d', light: '#fff1b0', dark: '#a8781a' },
  vitality: { main: '#ff5a6e', light: '#ffc2c9', dark: '#9a2236' },
  food: { main: '#d98a4a', light: '#ffd9a8', dark: '#7a4a1a' },
  gold: { main: '#f0c040', light: '#fff0a0', dark: '#9a7010' },
  xp: { main: '#c9a7ff', light: '#efe3ff', dark: '#6a4aa8' },
  bag: { main: '#b07a4a', light: '#e0b080', dark: '#6a4220' },
  map: { main: '#e6d6a8', light: '#fff6dc', dark: '#a08850' },
  cards: { main: '#f4f1ff', light: '#ffffff', dark: '#8f7bff' },
  sword: { main: '#d8dde6', light: '#ffffff', dark: '#6a7080' },
  shield: { main: '#8f7bff', light: '#d6ccff', dark: '#4a3aa8' },
  camp: { main: '#ff9a3a', light: '#ffe08a', dark: '#7a4a1a' },
  town: { main: '#c0a070', light: '#f0d8a8', dark: '#6a5030' },
  back: { main: '#f4f1ff', light: '#ffffff', dark: '#9a94b8' },
  hunt: { main: '#c89a5a', light: '#f0d8a8', dark: '#6a4220' },
  gather: { main: '#d0405a', light: '#ffb0c0', dark: '#3a7a3a' },
  herbalism: { main: '#5ac05a', light: '#c0f0a0', dark: '#2a6a2a' },
  mine: { main: '#b8c0cc', light: '#ffffff', dark: '#6a4220' },
  swim: { main: '#4aa8e0', light: '#c8ecff', dark: '#1a5a8a' },
  save: { main: '#5a7ad0', light: '#e8ecf8', dark: '#2a3a7a' },
  meditate: { main: '#c9a7ff', light: '#ffffff', dark: '#6a4aa8' },
};

const VECTOR: Record<IconName, (c: Colours) => React.ReactNode> = {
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
  gold: (c) => (
    <>
      <ellipse cx="12" cy="16.4" rx="8.2" ry="3.6" fill={c.dark} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <ellipse cx="12" cy="12.6" rx="8.2" ry="3.6" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <ellipse cx="12" cy="8.8" rx="8.2" ry="3.6" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <ellipse cx="12" cy="8.8" rx="4.4" ry="1.7" fill="none" stroke={c.light} strokeWidth="1.3" />
    </>
  ),
  bag: (c) => (
    <>
      <path d="M9 6.6h6l-1 2.2c3.6 1.4 6.4 4.6 6.4 8.2 0 2.6-1.8 4-4.4 4H8c-2.6 0-4.4-1.4-4.4-4 0-3.6 2.8-6.8 6.4-8.2L9 6.6Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8.6 3.2c1 .9 2.1 1.3 3.4 1.3s2.4-.4 3.4-1.3L15 6.6H9L8.6 3.2Z" fill={c.dark} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8.4 8.8h7.2" stroke={c.dark} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7 14c.3-1.4 1-2.4 2.2-3.1" stroke={c.light} strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </>
  ),
  map: (c) => (
    <>
      <path d="M2.8 5.6 8.6 3.6l6.8 2.2 5.8-2v14.6l-5.8 2-6.8-2.2-5.8 2V5.6Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8.6 3.6v14.6M15.4 5.8v14.6" stroke={c.dark} strokeWidth="1.2" />
      <path d="M5 15.4c2-1 3-3.2 5.4-3.6s3.4-2.4 5.8-4" stroke="#b0402a" strokeWidth="1.3" strokeDasharray="1.6 1.4" fill="none" strokeLinecap="round" />
    </>
  ),
  cards: (c) => (
    <>
      <rect x="3.2" y="5.2" width="10.4" height="14.4" rx="1.4" transform="rotate(-12 8.4 12.4)" fill={c.dark} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="9.6" y="4.2" width="10.4" height="14.4" rx="1.4" transform="rotate(8 14.8 11.4)" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="m14.8 8.6 1.6 2.8-1.6 2.8-1.6-2.8 1.6-2.8Z" fill={c.dark} transform="rotate(8 14.8 11.4)" />
    </>
  ),
  sword: (c) => (
    <>
      <path d="M20.6 3.4 19.8 7 10 16.8 7.2 14 17 4.2l3.6-.8Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M17.6 5.4 9.2 13.8" stroke={c.light} strokeWidth="1.1" strokeLinecap="round" />
      <path d="m5.2 12 6.8 6.8" stroke="#0b0b10" strokeWidth="3.6" strokeLinecap="round" />
      <path d="m5.2 12 6.8 6.8" stroke="#c8a040" strokeWidth="1.8" strokeLinecap="round" />
      <path d="m7.4 16.6-3.6 3.6" stroke="#0b0b10" strokeWidth="3.4" strokeLinecap="round" />
      <path d="m7.4 16.6-3.6 3.6" stroke={c.dark} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  shield: (c) => (
    <>
      <path d="M12 2.6 20 5.4v6.2c0 4.8-3.4 8.2-8 9.8-4.6-1.6-8-5-8-9.8V5.4l8-2.8Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 2.6v18.8M4.4 10.4h15.2" stroke={c.dark} strokeWidth="1.4" />
      <path d="M6.6 6.8 10 5.6" stroke={c.light} strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  camp: (c) => (
    <>
      <path d="M3.6 20.4 20.4 16M3.6 16l16.8 4.4" stroke="#0b0b10" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M3.6 20.4 20.4 16M3.6 16l16.8 4.4" stroke={c.dark} strokeWidth="2" strokeLinecap="round" />
      <path d="M12 2.4c.6 3 4.6 4.8 4.6 9 0 2.8-2 4.6-4.6 4.6s-4.6-1.8-4.6-4.6c0-2 1-3.2 2-4.2.2 1.4.8 2.2 1.6 2.6-.4-2.8.2-5.2 1-7.4Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 9.6c1 1.2 2 2.2 2 3.6 0 1.2-.9 2-2 2s-2-.8-2-2c0-1.2 1-2.2 2-3.6Z" fill={c.light} />
    </>
  ),
  town: (c) => (
    <>
      <path d="M3.4 21V9.4l3-2.4 3 2.4V12h5V9.4l3-2.4 3 2.4V21H3.4Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M3.4 9.4h6M14.6 9.4h6" stroke={c.dark} strokeWidth="1.2" />
      <path d="M9.6 21v-3.6a2.4 2.4 0 0 1 4.8 0V21" fill={c.dark} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M5.6 13v2M18.4 13v2" stroke="#0b0b10" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M6.4 7V3.4l2.6 1-2.6 1" fill="#c84a3a" stroke="#0b0b10" strokeWidth="1" strokeLinejoin="round" />
    </>
  ),
  // Leaving the game is a step back, not a list of options: an arrow, never three bars (Jacob, 2026-12-04).
  back: (c) => (
    <path d="M14.5 5.5 8 12l6.5 6.5M8.6 12H20" fill="none" stroke={c.main} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  hunt: (c) => (
    <>
      <path d="M7 3c6.4 2.2 9.6 6.4 9.6 9s-3.2 6.8-9.6 9" fill="none" stroke="#0b0b10" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M7 3c6.4 2.2 9.6 6.4 9.6 9s-3.2 6.8-9.6 9" fill="none" stroke={c.main} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7 3v18" stroke={c.light} strokeWidth="1" />
      <path d="M3 12h17" stroke={c.light} strokeWidth="1.4" strokeLinecap="round" />
      <path d="m21.4 12-3-2v4l3-2Z" fill={c.dark} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
    </>
  ),
  gather: (c) => (
    <>
      <path d="M12 9.4c0-3 1.4-5.2 4.4-6.4-.4 3.2-2 5.2-4.4 6.4Z" fill={c.dark} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 9.4c-.6-2-2-3.2-4.2-3.6" stroke="#0b0b10" strokeWidth="1.3" strokeLinecap="round" fill="none" />
      <circle cx="8" cy="13.4" r="3.6" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="15.4" cy="12.8" r="3.6" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="11.6" cy="18.2" r="3.6" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="7" cy="12.4" r="1" fill={c.light} />
      <circle cx="14.4" cy="11.8" r="1" fill={c.light} />
      <circle cx="10.6" cy="17.2" r="1" fill={c.light} />
    </>
  ),
  herbalism: (c) => (
    <>
      <path d="M12 21.4c0-6 .6-11 3-15.6" stroke={c.dark} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M12.6 13.6C8.4 14 5 11.8 3.6 7.6c4.2-.4 7.6 1.6 9 6Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M13.4 9.6c.2-3.8 2.6-6.4 7-7-.4 4-2.8 6.6-7 7Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12.4 17.6c3.4.4 6.4-1.2 8-4.6-3.4-.6-6.4 1-8 4.6Z" fill={c.dark} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M5.8 8.8c2 .6 3.8 1.8 5 3.4" stroke={c.light} strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </>
  ),
  mine: (c) => (
    <>
      <path d="M17.2 6.8 4.4 19.6" stroke="#0b0b10" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M17.2 6.8 4.4 19.6" stroke={c.dark} strokeWidth="2" strokeLinecap="round" />
      <path d="M4.8 7.4C9.6 2 16.6 1.4 21 3c1.6 4.4 1 11.4-4.4 16.2.8-5.4-.8-9.6-3.4-12.2C10.6 4.4 8.6 4.8 4.8 7.4Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8.4 5.4c3.2-1.6 7-2 10.4-1.2" stroke={c.light} strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </>
  ),
  swim: (c) => (
    <>
      <path d="M2 9.6c1.7 0 1.7-1.6 3.3-1.6S7 9.6 8.7 9.6s1.7-1.6 3.3-1.6 1.7 1.6 3.3 1.6S17 8 18.7 8 20.3 9.6 22 9.6" stroke={c.light} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M2 14c1.7 0 1.7-1.6 3.3-1.6S7 14 8.7 14s1.7-1.6 3.3-1.6 1.7 1.6 3.3 1.6 1.7-1.6 3.4-1.6S20.3 14 22 14" stroke={c.main} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M2 18.4c1.7 0 1.7-1.6 3.3-1.6S7 18.4 8.7 18.4s1.7-1.6 3.3-1.6 1.7 1.6 3.3 1.6 1.7-1.6 3.4-1.6 1.6 1.6 3.3 1.6" stroke={c.dark} strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </>
  ),
  save: (c) => (
    <>
      <path d="M3.4 4.6c0-.7.5-1.2 1.2-1.2h12.6l3.4 3.4v12.6c0 .7-.5 1.2-1.2 1.2H4.6c-.7 0-1.2-.5-1.2-1.2V4.6Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M7 3.4h9v5.4H7z" fill={c.light} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M13 4.8v2.6" stroke="#0b0b10" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M6.4 13h11.2v7.2H6.4z" fill={c.light} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8.6 15.6h6.8M8.6 17.8h4.6" stroke={c.dark} strokeWidth="1.1" strokeLinecap="round" />
    </>
  ),
  meditate: (c) => (
    <>
      <circle cx="12" cy="5" r="2.6" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 8.4c2.4 0 3.6 1.6 3.6 4v2.4l3.4 1.6c1.4.6 1.2 2.6-.4 2.6H5.4c-1.6 0-1.8-2-.4-2.6l3.4-1.6v-2.4c0-2.4 1.2-4 3.6-4Z" fill={c.main} stroke="#0b0b10" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8.4 13.6 5 11.4M15.6 13.6l3.4-2.2" stroke="#0b0b10" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12 1.2v.6M17.4 3.4l-.6.6M6.6 3.4l.6.6" stroke={c.light} strokeWidth="1.2" strokeLinecap="round" />
    </>
  ),
};

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon vector" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {VECTOR[name](COLOURS[name])}
    </svg>
  );
}
