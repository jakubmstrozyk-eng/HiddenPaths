import { useSyncExternalStore } from 'react';
import type { Notice, NoticeKind } from './notices';
import { getSettings } from './settings';
import { playSfx } from './sfx';

/**
 * In-game notices (Jacob, 2026-12-12): only while the game is open but in the background or not in front
 * of the player. A player who watches the game live gets nothing extra. No PWA and no push: the page itself
 * buzzes, plays a short sound, flashes its tab title and keeps the news for banners when the player comes back.
 */

/** The game is open but the player is not looking at it. */
export const inBackground = () => typeof document !== 'undefined' && (document.visibilityState === 'hidden' || !document.hasFocus());

const BUZZ: Record<NoticeKind, number[]> = {
  turn: [180, 90, 180], fight: [300, 100, 300, 100, 300], met: [120, 80, 120], offer: [120], key: [90, 60, 90, 60, 90], won: [400], chat: [60], lobby: [120, 80, 120], nakama: [120, 80, 120], party: [150, 80, 150],
};
/** The news worth a buzz again when the player comes back (the phone may not buzz a hidden page). */
const URGENT = new Set<NoticeKind>(['turn', 'fight', 'won', 'lobby', 'party']);

interface Held extends Notice { at: number }
let held: Held[] = [];
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());

let baseTitle: string | null = null;
let flasher: ReturnType<typeof setInterval> | null = null;

function flashTitle(text: string) {
  if (typeof document === 'undefined') return;
  baseTitle ??= document.title;
  if (flasher) clearInterval(flasher);
  let on = false;
  flasher = setInterval(() => { on = !on; document.title = on ? `● ${text}` : baseTitle!; }, 1200);
  document.title = `● ${text}`;
}

function stopFlash() {
  if (flasher) clearInterval(flasher);
  flasher = null;
  if (baseTitle !== null) document.title = baseTitle;
  baseTitle = null;
}

function buzz(kind: NoticeKind) {
  if (!getSettings().vibration) return;
  try { navigator.vibrate?.(BUZZ[kind]); } catch { /* no vibration */ }
}

/** Passes on news from the game; dropped when the player is looking at the game anyway. */
export function notify(list: Notice[]) {
  if (!list.length || !inBackground() || !getSettings().notices) return;
  for (const n of list) held.push({ ...n, at: Date.now() });
  held = held.slice(-6);
  const top = list.find((n) => URGENT.has(n.kind)) ?? list[0]!;
  buzz(top.kind);
  if (URGENT.has(top.kind) || top.kind === 'key') playSfx('find');
  flashTitle(top.text);
  changed();
}

/** When the player comes back: the title stops flashing and urgent news buzzes once more. */
function back() {
  if (inBackground()) return;
  stopFlash();
  const urgent = held.find((n) => URGENT.has(n.kind));
  if (urgent) buzz(urgent.kind);
  changed();
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', back);
  window.addEventListener('focus', back);
}

export function dismissNotices() {
  held = [];
  changed();
}

/** The news kept for the player, for the banner shown once they are back in the game. */
export function useHeldNotices(): Held[] {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => held);
}
