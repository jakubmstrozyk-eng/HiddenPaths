import { getSettings } from './settings';

/**
 * A few short game sounds, synthesised on the spot: no sound files to load, nothing playing at rest
 * (Jacob, 2026-12-09). They all stay silent when sound is switched off in Settings.
 */
export type Sfx = 'level' | 'badge' | 'hurt' | 'death' | 'find';

let audio: AudioContext | null = null;
function ctx(): AudioContext | null {
  if (!getSettings().sound) return null;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    return audio;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, ms: number, volume: number, type: OscillatorType, at = 0, slideTo?: number) {
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + ms / 1000);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(volume, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + ms / 1000 + 0.05);
}

export function playSfx(kind: Sfx) {
  const c = ctx();
  if (!c) return;
  try {
    if (kind === 'level') [392, 494, 587, 784].forEach((f, i) => tone(c, f, 320, 0.16, 'triangle', i * 0.11));
    if (kind === 'badge') { tone(c, 880, 260, 0.14, 'sine'); tone(c, 1318, 380, 0.1, 'sine', 0.1); }
    if (kind === 'hurt') tone(c, 220, 180, 0.2, 'sawtooth', 0, 90);
    if (kind === 'death') tone(c, 196, 700, 0.2, 'triangle', 0, 55);
    if (kind === 'find') { tone(c, 523, 140, 0.12, 'sine'); tone(c, 784, 200, 0.12, 'sine', 0.09); }
  } catch { /* no sound on this device */ }
}
