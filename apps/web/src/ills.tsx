import type { FoeIll } from '@hp/engine';
import type { Locale } from '@hp/content';

/**
 * Poison, bleeding and fire in a fight (Jacob, 2026-12-04): each ill has its own picture, the same on the figure's
 * badge, on the chip under it and in the opened detail: a green drop for poison, a red drop of blood, a flame.
 * Still drawings, no animation, so phones stay light.
 */
export type IllGlyph = 'venom' | 'blood' | 'flame';

/** The picture of each ill on a foe, by its Foe field. */
export const FOE_ILL_GLYPH: Record<FoeIll, IllGlyph> = {
  poisoned: 'venom', venom: 'venom', rising: 'venom',
  bleed: 'blood', wound: 'blood', gash: 'blood',
  burning: 'flame', inferno: 'flame',
};

/** The picture of an ill on the hero, by its condition id. */
export const heroIllGlyph = (id: string): IllGlyph | undefined =>
  id === 'poison' || id === 'rot' || id === 'foulAir' ? 'venom' : id === 'burn' ? 'flame' : id === 'bleed' || id === 'bleeding' ? 'blood' : undefined;

const FOE_ILL_WORDS: Record<FoeIll, { on: [string, string]; off: [string, string] }> = {
  poisoned: { on: ['zatruty!', 'poisoned!'], off: ['trucizna mija', 'the poison wears off'] },
  venom: { on: ['zatruty toksyną!', 'poisoned by the toxin!'], off: ['toksyna mija', 'the toxin wears off'] },
  rising: { on: ['zatruty, trucizna rośnie!', 'poisoned, worse each round!'], off: ['trucizna mija', 'the poison wears off'] },
  bleed: { on: ['krwawi!', 'bleeds!'], off: ['krwawienie ustaje', 'the bleeding stops'] },
  wound: { on: ['głęboka rana, krwawi!', 'a deep wound, it bleeds!'], off: ['tamuje ranę', 'staunches the wound'] },
  gash: { on: ['krwawi!', 'bleeds!'], off: ['krwawienie ustaje', 'the bleeding stops'] },
  burning: { on: ['płonie!', 'catches fire!'], off: ['gasi ogień', 'puts the fire out'] },
  inferno: { on: ['płonie!', 'catches fire!'], off: ['ogień gaśnie', 'the fire dies down'] },
};

/** "poisoned!" when the ill takes hold, "the poison wears off" when it leaves. */
export const illWords = (ill: FoeIll, on: boolean, locale: Locale) => FOE_ILL_WORDS[ill][on ? 'on' : 'off'][locale === 'pl' ? 0 : 1];

/** What the end-of-round loss is called, for the playback ("Poison −1"). */
export const illLoss = (ill: FoeIll | undefined, locale: Locale) => {
  const g = ill ? FOE_ILL_GLYPH[ill] : 'venom';
  const pl = locale === 'pl';
  return g === 'venom' ? (pl ? 'Trucizna' : 'Poison') : g === 'blood' ? (pl ? 'Krwawienie' : 'Bleeding') : (pl ? 'Ogień' : 'Fire');
};

/** The ill's picture: a green drop, a red drop or a flame. */
export function IllIcon({ glyph, size = 14 }: { glyph: IllGlyph; size?: number }) {
  if (glyph === 'flame') {
    return (
      <svg className="ill-icon flame" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1.2 C9.4 4 12.8 5.6 12.8 9.8 C12.8 12.8 10.6 14.8 8 14.8 C5.4 14.8 3.2 12.8 3.2 9.8 C3.2 7.6 4.6 6.4 5.4 5 C5.8 6.6 6.6 7.4 7.4 7.6 C7 5.2 7.2 3 8 1.2 Z" fill="#f08a24" stroke="#7a2a08" strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M8 8 C9 9.4 10.4 10.2 10.4 11.8 C10.4 13.2 9.3 14 8 14 C6.7 14 5.6 13.2 5.6 11.8 C5.6 10.6 6.6 10.2 7 9.2 C7.4 9.8 7.8 9.4 8 8 Z" fill="#ffd34a" />
      </svg>
    );
  }
  const fill = glyph === 'blood' ? '#c8202a' : '#3fae3a';
  const edge = glyph === 'blood' ? '#5e0a10' : '#145a14';
  return (
    <svg className={`ill-icon ${glyph}`} width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.4 C9.6 4.4 12.6 7.2 12.6 10.2 C12.6 12.8 10.6 14.8 8 14.8 C5.4 14.8 3.4 12.8 3.4 10.2 C3.4 7.2 6.4 4.4 8 1.4 Z" fill={fill} stroke={edge} strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M6 9.4 C5.8 10.6 6.2 11.8 7.2 12.4" fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}
