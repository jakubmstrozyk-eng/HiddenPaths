import { KEY_BY_CARD } from '@hp/content';
import { currentPlayer, haveMet, offersFor, teamOf, type GameState } from '@hp/engine';

/** Kinds of news worth a buzz while the game waits in the background (Jacob, 2026-12-12). */
export type NoticeKind = 'turn' | 'met' | 'offer' | 'key' | 'won' | 'chat' | 'fight' | 'lobby' | 'nakama' | 'party';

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
    out.push({ kind: 'won', text: next.teamWin ? (next.winners && !next.winners.includes(meId) ? say('Inna drużyna zebrała więcej Kluczy.', 'Another team gathered more Keys.') : teamOf(next, meId).length > 1 ? say('Drużyna zebrała dość Kluczy i wygrywa!', 'The team has gathered enough Keys and wins!') : say('Zebrałeś dość Kluczy i wygrywasz!', 'You gathered enough Keys and win!')) : next.winner === meId ? say('Wygrywasz grę!', 'You win the game!') : say(`${name(next.winner)} wygrywa grę.`, `${name(next.winner)} wins the game.`) });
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
  // A party's news (Jacob, 2026-12-21): invitations, directions to vote on, camps and quests proposed.
  for (const e of fresh) {
    if (e.type !== 'party' || e.player === meId) continue;
    if (e.what === 'invited' && e.with?.includes(meId)) out.push({ kind: 'party', text: say(`${name(e.player)} zaprasza Cię do wspólnej podróży.`, `${name(e.player)} invites you to travel together.`) });
    else if (e.what === 'proposed' && e.with?.includes(meId)) {
      out.push({ kind: 'party', text: e.vote === 'camp' ? say(`${name(e.player)} proponuje rozbić obóz.`, `${name(e.player)} proposes to camp.`) : e.vote === 'quest' ? say(`${name(e.player)} proponuje przyjąć zadanie.`, `${name(e.player)} proposes to take a quest.`) : say(`${name(e.player)} proponuje kierunek podróży.`, `${name(e.player)} proposes a way to go.`) });
    } else if (e.what === 'joined' && e.with?.includes(meId)) out.push({ kind: 'party', text: say(`${name(e.player)} dołącza do podróży.`, `${name(e.player)} joins the journey.`) });
    else if (e.what === 'moved') out.push({ kind: 'party', text: say('Grupa rusza w drogę.', 'The party sets off.') });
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

/** The part of a server lobby the news is told from. */
export interface LobbyLike {
  status: string;
  host: string;
  maxPlayers: number;
  players: { userId: string; name: string; ready: boolean }[];
}

/**
 * What changed in a waiting room (Jacob, 2026-12-18): the host hears who joined, who is ready and when all are;
 * everyone else hears that the host started the game.
 */
export function lobbyNotices(prev: LobbyLike | null | undefined, next: LobbyLike, meId: string, pl: boolean): Notice[] {
  if (!prev) return [];
  const say = (a: string, b: string) => (pl ? a : b);
  if (prev.status === 'lobby' && next.status === 'active') {
    return next.host === meId ? [] : [{ kind: 'lobby', text: say('Gospodarz wystartował grę!', 'The host has started the game!') }];
  }
  if (next.status !== 'lobby' || next.host !== meId) return [];
  const out: Notice[] = [];
  const before = new Map(prev.players.map((p) => [p.userId, p]));
  for (const p of next.players) {
    if (p.userId === meId) continue;
    const was = before.get(p.userId);
    if (!was) out.push({ kind: 'lobby', text: say(`${p.name || 'Wędrowiec'} dołącza do serwera.`, `${p.name || 'A wanderer'} joins the server.`) });
    else if (p.ready && !was.ready) out.push({ kind: 'lobby', text: say(`${p.name || 'Wędrowiec'} jest gotowy.`, `${p.name || 'A wanderer'} is ready.`) });
  }
  const allReady = (l: LobbyLike) => l.players.length >= 2 && l.players.every((p) => p.userId === l.host || p.ready);
  if (allReady(next) && !allReady(prev)) out.push({ kind: 'lobby', text: say('Wszyscy gotowi. Możesz rozpocząć grę!', 'Everyone is ready. You can start the game!') });
  return out;
}
