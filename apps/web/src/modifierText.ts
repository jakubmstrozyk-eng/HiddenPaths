import type { Locale } from '@hp/content';
import { FOREVER, type ModifierPart } from '@hp/engine';
import { sourceName } from './heroBuffs';

/**
 * Where each part of a test's modifier comes from, in words, with how long it lasts
 * (Jacob, 2026-12-04: "-10 do Zręczności i nie wiem dlaczego" must never happen again).
 */
export function modifierLine(part: ModifierPart, round: number, locale: Locale): { name: string; amount: string; lasts: string } {
  const pl = locale === 'pl';
  const amount = `${part.amount > 0 ? '+' : '−'}${Math.abs(part.amount)}`;
  switch (part.kind) {
    case 'difficulty':
      return { name: pl ? 'Poziom trudności gry' : 'Game difficulty', amount, lasts: pl ? 'cała gra' : 'whole game' };
    case 'danger':
      return { name: pl ? 'Strefa zagrożenia (blisko środka świata)' : 'Danger zone (near the centre of the world)', amount, lasts: pl ? 'póki tu jesteś' : 'while you are here' };
    case 'fatigue':
      return { name: pl ? 'Zmęczenie' : 'Fatigue', amount, lasts: pl ? 'do obozu' : 'until you camp' };
    case 'effect': {
      const until = part.untilRound ?? round;
      const lasts = until >= FOREVER ? (pl ? 'do końca gry' : 'rest of the game')
        : until === round ? (pl ? 'do końca tej rundy' : 'until the end of this round')
        : (pl ? `do końca rundy ${until}` : `${until - round + 1} more rounds (to the end of round ${until})`);
      return { name: sourceName(part.id ?? 'card', locale), amount, lasts };
    }
    case 'items':
      return { name: pl ? 'Przedmioty' : 'Items', amount, lasts: pl ? 'póki je nosisz' : 'while carried' };
    case 'cards':
      return { name: pl ? 'Karty umiejętności' : 'Skill cards', amount, lasts: pl ? 'stale' : 'always' };
    case 'nature':
      return { name: pl ? 'Blisko natury' : 'Close to Nature', amount, lasts: pl ? 'ten jeden test' : 'this test only' };
    case 'trait':
      return { name: pl ? 'Cecha z dziennika' : 'Journal trait', amount, lasts: pl ? 'stale' : 'always' };
    case 'extra':
      return { name: pl ? 'Trudność tego testu' : 'This test', amount, lasts: pl ? 'ten test' : 'this test' };
  }
}
