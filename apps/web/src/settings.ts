import { storage } from './storage';
import { useSyncExternalStore } from 'react';

/** Device preferences, kept on this device only (Jacob, 2026-12-09: sound, vibration, calm mode). */
export interface Settings {
  sound: boolean;
  vibration: boolean;
  /** Stops every decorative animation, like the system "reduce motion" setting. */
  calm: boolean;
  /** Buzz, sound and banners about an online game while it waits in the background (Jacob, 2026-12-12). */
  notices: boolean;
}

const KEY = 'hidden-paths.settings';
const DEFAULTS: Settings = { sound: true, vibration: true, calm: false, notices: true };

function read(): Settings {
  try {
    return { ...DEFAULTS, ...(JSON.parse(storage.getItem(KEY) ?? '{}') as Partial<Settings>) };
  } catch {
    return DEFAULTS;
  }
}

let current = read();
const listeners = new Set<() => void>();

export const getSettings = (): Settings => current;

export function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  current = { ...current, [key]: value };
  try {
    storage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* storage can be unavailable */
  }
  applySettings();
  listeners.forEach((l) => l());
}

/** Puts the calm switch on the page so one CSS rule can stop the animations. */
export function applySettings() {
  document.documentElement.classList.toggle('calm', current.calm);
}

export function useSettings(): Settings {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, getSettings);
}
