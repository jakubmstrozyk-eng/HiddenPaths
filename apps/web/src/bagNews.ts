import { storage } from './storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PlayerState } from '@hp/engine';

type Counts = Record<string, number>;

/** How many of each thing the hero carries: items, materials and herbs. */
function countsOf(inv: PlayerState['inventory']): Counts {
  const out: Counts = {};
  for (const id of inv.items) out[id] = (out[id] ?? 0) + 1;
  for (const [id, n] of Object.entries(inv.materials)) if (n) out[id] = (out[id] ?? 0) + n;
  for (const [id, n] of Object.entries(inv.herbs)) if (n) out[id] = (out[id] ?? 0) + n;
  return out;
}

function load(key: string): Counts | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as Counts) : null;
  } catch {
    return null;
  }
}

function save(key: string, counts: Counts) {
  try {
    storage.setItem(key, JSON.stringify(counts));
  } catch {
    /* a private window: the dot still works until the page closes */
  }
}

/**
 * New things in the bag (Jacob, 2026-11-29): a dot on the bag button while something came in that the
 * player has not looked at yet; opening the bag clears it. What was seen is kept per game and hero.
 */
export function useNewInBag(key: string, inventory: PlayerState['inventory']) {
  const storageKey = `hp-bag-seen:${key}`;
  const now = useMemo(() => countsOf(inventory), [inventory]);
  const [seen, setSeen] = useState<Counts>(() => load(storageKey) ?? now);
  useEffect(() => {
    const stored = load(storageKey);
    setSeen(stored ?? now);
    if (!stored) save(storageKey, now);
  }, [storageKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Something used up or sold: it was seen, and one more of it later is news again.
  useEffect(() => {
    const lower = Object.keys(seen).some((id) => (now[id] ?? 0) < seen[id]!);
    if (!lower) return;
    const next: Counts = {};
    for (const [id, n] of Object.entries(seen)) if (Math.min(n, now[id] ?? 0) > 0) next[id] = Math.min(n, now[id] ?? 0);
    setSeen(next);
    save(storageKey, next);
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps
  const fresh = useMemo(() => new Set(Object.keys(now).filter((id) => now[id]! > (seen[id] ?? 0))), [now, seen]);
  const markSeen = useCallback(() => {
    setSeen(now);
    save(storageKey, now);
  }, [now, storageKey]);
  return { fresh, markSeen };
}
