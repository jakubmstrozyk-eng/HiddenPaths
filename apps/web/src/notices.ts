import { KEY_BY_CARD } from '@hp/content';
import { currentPlayer, haveMet, offersFor, type GameState } from '@hp/engine';

/** Kinds of news worth a buzz while the game waits in the background (Jacob, 2026-12-12). */
export type NoticeKind = 'turn' | 'met' | 'offer' | 'key' | 'won' | 'chat' | 'fight';

export interface Notice {
  kind: NoticeKind;
  text: string;
}

type Chat = { id: string; from: string; body: string }[];

/**
 * What changed for this player between two copies of an online game, said in a short line each.
 * Pure: the app decides whether to show it (only when the game is in the background).
 */
export function noticesBetween(
  prev: GameState | null | undefined, next: GameState, meId: string, names: Record<string, string>, pl: boolean,
  chat?: { prev?: Chat; next?: Chat },
): Notice[] {
  const out: Notice[] = [];
  if (!prev || prev === next) return out;
  const say = (a: string, b: string) => (pl ? a : b);
  const name = (id: string) => names[id] ?? next.players.find((p) => p.id === id)?.character.name ?? '?';
  if (next.ended && !prev.ended) return [{ kind: 'won', text: say('Wyprawa się skończyła.', 'The journey is over.') }];
  if (next.winner && !prev.winner) {
    out.push({ kind: 'won', text: next.teamWin ? say('Drużyna zebrała wszystkie Klucze!', 'The team has every Key!') : next.winner === meId ? say('Wygrywasz grę!', 'You win the game!') : say(`${name(next.winner)} wygrywa grę.`, `${name(next.winner)} wins the game.`) });
    return out;
  }
  const fighting = !!next.joint?.heroes.includes(meId);
  if (fighting && !prev.joint?.heroes.includes(meId)) {
    out.push(next.joint!.pvp
      ? (next.joint!.owner === meId ? { kind: 'fight', text: say('Pojedynek się zaczyna!', 'The duel begins!') } : { kind: 'fight', text: say(`${name(next.joint!.owner)} Cię atakuje!`, `${name(next.joint!.owner)} attacks you!`) })
      : { kind: 'fight', text: say('Zaczyna się wspólna walka!', 'A joint fight begins!') });
  }
  // A duel ended since the last look ("Zaatakuj gracza").
  const fresh = next.log.slice(-Math.max(0, Math.min(next.log.length, next.logSeq - prev.logSeq)));
  for (const e of fresh) {
    if (e.type !== 'duelWon' || (e.player !== meId && e.loser !== meId)) continue;
    out.push(e.player === meId
      ? { kind: 'fight', text: say('Wygrywasz pojedynek!', 'You win the duel!') }
      : { kind: 'fight', text: say(`${name(e.player)} pokonuje Cię i zabiera złoto${e.cell !== undefined ? ' oraz Klucz' : ''}.`, `${name(e.player)} beats you and takes your gold${e.cell !== undefined ? ' and a Key' : ''}.`) });
  }
  if (!next.winner && currentPlayer(next).id === meId && currentPlayer(prev).id !== meId) {
    out.push(fighting ? { kind: 'fight', text: say('Twój ruch w walce!', 'Your move in the fight!') } : { kind: 'turn', text: say('Twój ruch!', 'Your move!') });
  }
  for (const p of next.players) {
    if (p.id === meId) continue;
    if (haveMet(next, meId, p.id) && !haveMet(prev, meId, p.id)) out.push({ kind: 'met', text: say(`Spotykasz ${name(p.id)} na jednym fragmencie.`, `You meet ${name(p.id)} on one fragment.`) });
  }
  const before = new Set(offersFor(prev, meId).map((o) => o.id));
  for (const o of offersFor(next, meId)) if (!before.has(o.id)) out.push({ kind: 'offer', text: say(`${name(o.from)} proponuje Ci wymianę.`, `${name(o.from)} offers you a trade.`) });
  // Keys taken by the others since the last look.
  const taken = (s: GameState) => s.mode?.keys?.order ?? [];
  for (const cell of taken(next).slice(taken(prev).length)) {
    const by = next.mode!.keys!.taken[cell];
    const key = KEY_BY_CARD[next.mode!.keys!.cells[cell]!];
    if (by && by !== meId) out.push({ kind: 'key', text: say(`${name(by)} zdobywa ${key?.name.pl ?? 'Klucz'}.`, `${name(by)} wins ${key?.name.en ?? 'a Key'}.`) });
  }
  if (chat?.next) {
    const seen = new Set((chat.prev ?? []).map((m) => m.id));
    const fresh = chat.next.filter((m) => !seen.has(m.id) && m.from !== meId);
    if (fresh.length && chat.prev) out.push({ kind: 'chat', text: say(`${name(fresh[fresh.length - 1]!.from)}: ${fresh[fresh.length - 1]!.body}`, `${name(fresh[fresh.length - 1]!.from)}: ${fresh[fresh.length - 1]!.body}`).slice(0, 120) });
  }
  return out;
}
