import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HeroArt } from './HeroArt';
import { useT } from './i18n';
import type { PlayerState } from '@hp/engine';

/** How long the greeting stays before it fades by itself: shorter than a fragment's reveal (Jacob, 2026-12-21). */
export const GREETING_MS = 3200;

/** Heroes this one has already been greeted by in this game, kept on the device so each shows only once. */
const key = (seed: string, meId: string) => `hp-greeted:${seed}:${meId}`;
export function greetedBefore(seed: string, meId: string): string[] {
  try { return JSON.parse(localStorage.getItem(key(seed, meId)) ?? '[]') as string[]; } catch { return []; }
}
export function markGreeted(seed: string, meId: string, ids: string[]) {
  try { localStorage.setItem(key(seed, meId), JSON.stringify([...new Set([...greetedBefore(seed, meId), ...ids])])); } catch { /* storage may be blocked */ }
}

/**
 * The first meeting with another hero on a fragment: their figure and name, over the map for a moment. Short, CSS
 * only (opacity and transform); a tap skips it. Shown once per hero per game.
 */
export function MeetGreeting({ other, name, onDone }: { other: PlayerState; name: string; onDone: () => void }) {
  const { tx } = useT();
  useEffect(() => {
    const id = window.setTimeout(onDone, GREETING_MS);
    return () => window.clearTimeout(id);
  }, [onDone]);
  const c = other.character;
  return createPortal(
    <div className="greeting" role="dialog" aria-label={name} onClick={onDone}>
      <div className="greet-inner">
        <div className="disc-kicker">{tx({ pl: 'Spotykasz innego bohatera', en: 'You meet another hero' })}</div>
        <div className="greet-figure"><HeroArt race={c.race} profession={c.profession} look={c.look} size={150} /></div>
        <h2 className="disc-name">{name}</h2>
        <div className="disc-skip">{tx({ pl: 'dotknij, by pominąć', en: 'tap to skip' })}</div>
      </div>
      <div className="disc-bar" style={{ animationDuration: `${GREETING_MS}ms` }} />
    </div>,
    document.body,
  );
}
