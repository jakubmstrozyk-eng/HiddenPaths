/**
 * A gentle play streak and the daily map (Jacob, 2026-12-09, proposals 1.3 and 1.4): both live on
 * the hero choice screen only, never inside a game, and cost the player nothing when missed.
 */
import { storage } from './storage';
const KEY = 'hp.streak';

type Saved = { last: string; n: number; best: number };

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(d = new Date()): string {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export const dailySeed = (d = new Date()): string => `daily-${dayKey(d)}`;

const daysBetween = (a: string, b: string): number =>
  Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000);

function read(): Saved | null {
  try {
    const raw = storage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

/** The streak as it stands today: alive when the last game was today or yesterday. */
export function streakInfo(today = dayKey()): { days: number; best: number; away: number; playedToday: boolean } {
  const s = read();
  if (!s) return { days: 0, best: 0, away: 0, playedToday: false };
  const away = daysBetween(s.last, today);
  return { days: away <= 1 ? s.n : 0, best: s.best, away, playedToday: away === 0 };
}

/** Records that a game was started today. */
export function touchStreak(today = dayKey()): void {
  const s = read();
  let n = 1;
  if (s) {
    const away = daysBetween(s.last, today);
    if (away === 0) return;
    n = away === 1 ? s.n + 1 : 1;
  }
  try {
    storage.setItem(KEY, JSON.stringify({ last: today, n, best: Math.max(n, s?.best ?? 0) } satisfies Saved));
  } catch {
    /* private mode: no streak, no harm */
  }
}
