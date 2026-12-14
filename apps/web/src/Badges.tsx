import { storage } from './storage';
import { useEffect, useId, useState } from 'react';
import { motion } from 'motion/react';
import { BADGE_BY_ID, type BadgeIcon as IconId, type BadgeTier } from '@hp/content';
import { heroBadgeList, type HeroBadges } from '@hp/engine';
import { useT } from './i18n';
import { playSfx } from './sfx';

/**
 * Hero badges (Jacob, 2026-11-28): a vector medallion per badge, the surprise reveal in a game and the row of
 * badges on a hero in the Heroes menu. What earns a badge is never shown before it is earned.
 */

const METAL: Record<BadgeTier, [string, string, string]> = {
  1: ['#7a4a22', '#c98a52', '#f0c08e'],
  2: ['#6c7178', '#c3c8cf', '#f4f6f8'],
  3: ['#8a6a12', '#d8b030', '#fbe7a0'],
};

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const F = { fill: 'currentColor', stroke: 'none' } as const;

/** Each glyph on a 24×24 grid, kept inside the medallion's dark centre. */
const GLYPHS: Record<IconId, React.ReactNode> = {
  swords: <g {...S}><path d="M7 17 17 7M15 7h2v2M17 17 7 7M7 9V7h2M8.5 13.5l2 2M15.5 13.5l-2 2" /></g>,
  deerSkull: (
    <g>
      <g {...S}>
        <path d="M9.6 10.6c0-2.2 4.8-2.2 4.8 0l-.9 5.8c-.5 1.2-2.5 1.2-3 0z" />
        <path d="M10 10c-.9-1.8-2.2-2.4-3.4-4M8.2 8.3l-1.9.4M8.9 7.5l-.4-1.8M14 10c.9-1.8 2.2-2.4 3.4-4M15.8 8.3l1.9.4M15.1 7.5l.4-1.8" />
      </g>
      <circle cx="10.9" cy="12" r=".9" {...F} /><circle cx="13.1" cy="12" r=".9" {...F} />
    </g>
  ),
  boot: <g {...S}><path d="M9.5 6h3v7c.4 1.6 2 2.3 4.5 2.8V18H7v-2.2l2.5-2z" /><path d="M9.5 9h3" /></g>,
  laurel: <g {...S}><path d="M12 18c-4.5-1.5-6-6-4-11M12 18c4.5-1.5 6-6 4-11M7.6 13.6l-1.6.2M7.4 10.5 6 9.8M8.6 8l-.8-1.3M16.4 13.6l1.6.2M16.6 10.5l1.4-.7M15.4 8l.8-1.3" /></g>,
  crown: <g {...S}><path d="M6.5 16.5V9l3 3 2.5-4.5 2.5 4.5 3-3v7.5z" /><path d="M6.5 14.5h11" /></g>,
  gem: <g {...S}><path d="M8 9.5 10 7h4l2 2.5-4 7.5z M8 9.5h8M10 7l2 2.5L14 7M12 9.5V17" /></g>,
  fish: <g><path {...S} d="M6 12c3-4 7.5-4 10.5 0-3 4-7.5 4-10.5 0zM16.5 12l2.5-2.5v5z" /><circle cx="9.3" cy="11.4" r=".9" {...F} /></g>,
  leaf: <g {...S}><path d="M7 17c0-6 4-10 10-10 0 6-4 10-10 10zM7 17l6-6" /></g>,
  apple: <g {...S}><path d="M12 9.2c-3.6-1.8-5.8.8-5 4.3.8 3.2 3.3 4.6 5 3.6 1.7 1 4.2-.4 5-3.6.8-3.5-1.4-6.1-5-4.3zM12 9.2l.5-2.7M12.6 7.4c1.2-1.2 2.6-.9 3.2-.3" /></g>,
  pickaxe: <g {...S}><path d="M6 9.5c3.5-3.5 8.5-3.5 12 0-3.6-1.6-8.4-1.6-12 0zM12 7.6V18" /></g>,
  compass: <g><circle cx="12" cy="12" r="6" {...S} /><path d="M12 7.6l1.4 4.4-1.4 4.4-1.4-4.4z" {...F} /></g>,
  skull: (
    <g>
      <path {...S} d="M7.6 11c0-4.5 8.8-4.5 8.8 0 0 1.8-.9 2.9-1.5 3.4V17H9.1v-2.6C8.5 13.9 7.6 12.8 7.6 11zM11 15v2M13 15v2" />
      <circle cx="10.2" cy="11.2" r="1.2" {...F} /><circle cx="13.8" cy="11.2" r="1.2" {...F} />
    </g>
  ),
  bowl: <g {...S}><path d="M6 12h12c0 3.3-2.6 5.5-6 5.5S6 15.3 6 12zM14.5 10.5 17.5 6" /></g>,
  door: <g><path {...S} d="M8 18v-8c0-3.6 8-3.6 8 0v8zM6.5 18h11" /><circle cx="14" cy="13.6" r=".8" {...F} /></g>,
  chest: <g {...S}><path d="M6 11h12v6H6zM6 11c0-3.4 12-3.4 12 0M11 11v2.6h2V11" /></g>,
  scroll: <g {...S}><path d="M8.5 7h7v10h-7zM7 7h10M7 17h10M10.5 10h3M10.5 12.5h3" /></g>,
  fire: <g {...S}><path d="M12 6c2 3 4.5 4.5 4 8-.4 2.5-2.2 4-4 4s-3.6-1.5-4-4c-.3-2.5 1.5-3.5 2-5.5 1 1.5 1.5 2 2-2.5z" /></g>,
  quill: <g {...S}><path d="M17 6c-6 1-9 6-10 12M17 6c-1 5-5 8-8.5 9M7 18l2-2" /></g>,
  eye: <g><path {...S} d="M5.5 12c2.5-4 10.5-4 13 0-2.5 4-10.5 4-13 0z" /><circle cx="12" cy="12" r="2.1" {...F} /></g>,
  speech: <g {...S}><path d="M6 7.5h12v7.5h-7L8 18v-3H6zM9 10.5h6M9 12.8h4" /></g>,
  clover: (
    <g>
      <circle cx="12" cy="9.3" r="2.5" {...F} /><circle cx="14.7" cy="12" r="2.5" {...F} />
      <circle cx="12" cy="14.7" r="2.5" {...F} /><circle cx="9.3" cy="12" r="2.5" {...F} />
      <path {...S} d="M13 15.5q1 1.8 2.6 2.5" />
    </g>
  ),
  crackedDie: (
    <g>
      <rect x="7" y="7" width="10" height="10" rx="2" {...S} />
      <path {...S} d="M12.5 7l-1.2 3 1.8 2-1.6 5" />
      <circle cx="9.4" cy="9.4" r=".9" {...F} /><circle cx="14.6" cy="14.6" r=".9" {...F} />
    </g>
  ),
  coins: <g {...S}><ellipse cx="12" cy="9" rx="5" ry="2" /><path d="M7 9v6c0 1.9 10 1.9 10 0V9M7 12c0 1.9 10 1.9 10 0" /></g>,
  star: <g><path d="M12 6l1.8 3.9 4.2.5-3.1 2.9.8 4.2L12 15.4l-3.7 2.1.8-4.2L6 10.4l4.2-.5z" {...F} /></g>,
  paw: (
    <g {...F}>
      <ellipse cx="12" cy="14.6" rx="3" ry="2.4" />
      <circle cx="8.4" cy="11" r="1.4" /><circle cx="10.8" cy="8.7" r="1.4" /><circle cx="13.2" cy="8.7" r="1.4" /><circle cx="15.6" cy="11" r="1.4" />
    </g>
  ),
  target: <g><circle cx="12" cy="12" r="6" {...S} /><circle cx="12" cy="12" r="3.2" {...S} /><circle cx="12" cy="12" r="1.1" {...F} /></g>,
};

/** A badge's medallion: a metal rim by tier around a dark centre with its glyph. */
export function BadgeMedal({ id, size = 28 }: { id: string; size?: number }) {
  const badge = BADGE_BY_ID[id];
  const gid = useId().replace(/:/g, '');
  if (!badge) return null;
  const [dark, mid, light] = METAL[badge.tier];
  return (
    <svg className="badge-medal" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} /><stop offset=".5" stopColor={mid} /><stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="11.6" fill={`url(#${gid})`} />
      <circle cx="12" cy="12" r="9.4" fill="#141414" stroke={dark} strokeWidth=".6" />
      <g style={{ color: light }}>{GLYPHS[badge.icon]}</g>
    </svg>
  );
}

/** The surprise: a badge just earned, one at a time, tapped away. */
export function BadgeReveal({ id, onDone }: { id: string; onDone: () => void }) {
  const { tx } = useT();
  const badge = BADGE_BY_ID[id];
  useEffect(() => playSfx('badge'), []);
  if (!badge) return null;
  return (
    <motion.div className="badge-reveal" role="dialog" aria-live="polite" onClick={onDone}
      initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
      <small>{tx({ pl: 'Nowa odznaka!', en: 'New badge!' })}</small>
      <motion.span className="badge-reveal-medal" initial={{ scale: 0.3, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
        <BadgeMedal id={id} size={76} />
      </motion.span>
      <b>{tx(badge.name)}</b>
      <p>{tx(badge.why)}</p>
      <button className="primary small" onClick={(e) => { e.stopPropagation(); onDone(); }}>OK</button>
    </motion.div>
  );
}

const SEEN_KEY = 'hidden-paths.badges-seen';
function readSeen(): Record<string, string[]> {
  try {
    const raw = storage.getItem(SEEN_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}
function writeSeen(seen: Record<string, string[]>) {
  try {
    storage.setItem(SEEN_KEY, JSON.stringify(seen));
  } catch {
    /* storage can be unavailable */
  }
}

/**
 * A hero's badges in the Heroes menu: tap or hover one to read what it was for. Badges not seen here before
 * glow once, so ones earned without a reveal (in another game at the same time) are noticed too.
 */
export function BadgeRow({ heroId, badges }: { heroId: string; badges: HeroBadges | undefined }) {
  const { tx, locale } = useT();
  const list = heroBadgeList(badges).filter((b) => BADGE_BY_ID[b.id]);
  const [open, setOpen] = useState<string | null>(null);
  const [fresh] = useState(() => {
    const seen = new Set(readSeen()[heroId] ?? []);
    return new Set(list.map((b) => b.id).filter((id) => !seen.has(id)));
  });
  useEffect(() => {
    if (!fresh.size) return;
    const seen = readSeen();
    seen[heroId] = list.map((b) => b.id);
    writeSeen(seen);
  }, [heroId, fresh, list.length]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!list.length) return null;
  const shown = open ? list.find((b) => b.id === open) : undefined;
  const badge = shown && BADGE_BY_ID[shown.id];
  return (
    <span className="badge-row" onClick={(e) => e.stopPropagation()}>
      <span className="badge-list" aria-label={tx({ pl: 'Odznaki', en: 'Badges' })}>
        {list.map((b) => {
          const def = BADGE_BY_ID[b.id]!;
          return (
            <button key={b.id} type="button" className={`badge-btn ${open === b.id ? 'on' : ''} ${fresh.has(b.id) ? 'fresh' : ''}`}
              title={`${tx(def.name)}: ${tx(def.why)}`} aria-label={tx(def.name)} aria-pressed={open === b.id}
              onClick={() => setOpen(open === b.id ? null : b.id)}>
              <BadgeMedal id={b.id} size={20} />
            </button>
          );
        })}
      </span>
      {badge && shown && (
        <span className="badge-info">
          <b>{tx(badge.name)}</b> {tx(badge.why)}{' '}
          <small>{new Date(shown.at).toLocaleDateString(locale === 'pl' ? 'pl-PL' : 'en-GB')}</small>
        </span>
      )}
    </span>
  );
}
