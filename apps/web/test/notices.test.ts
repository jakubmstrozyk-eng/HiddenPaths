import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, type GameState } from '@hp/engine';
import { lobbyNotices, noticesBetween, type LobbyLike } from '../src/notices';

const hero = (name: string) => ({ name, race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] }) as never;
const clone = (g: GameState) => JSON.parse(JSON.stringify(g)) as GameState;

describe('in-game notices (Jacob, 2026-12-12)', () => {
  const g = createGame('notices', { size: 'short', difficulty: 'normal', winMode: 'keys', multiplayer: true }, [{ id: 'a', character: hero('Ala') }, { id: 'b', character: hero('Bor') }]);
  const [first, second] = g.turnOrder as [string, string];
  const names = { a: 'Ala', b: 'Bor' };

  it('tells the next player it is their move, and nothing to the one who just moved', () => {
    const next = applyAction(g, first, { type: 'endTurn' });
    expect(currentPlayer(next).id).toBe(second);
    expect(noticesBetween(g, next, second, names, true).map((n) => n.kind)).toEqual(['turn']);
    expect(noticesBetween(g, next, first, names, true)).toEqual([]);
  });

  it('tells of a Key won by another hero, and of the team win', () => {
    const next = clone(g);
    const cell = Object.keys(next.mode!.keys!.cells)[0]!;
    next.mode!.keys!.taken[cell] = first;
    next.mode!.keys!.order.push(Number(cell));
    expect(noticesBetween(g, next, second, names, true).find((n) => n.kind === 'key')?.text).toMatch(/zdobywa/);
    expect(noticesBetween(g, next, first, names, true).some((n) => n.kind === 'key')).toBe(false);
    const won = clone(next);
    won.winner = first;
    won.teamWin = true;
    expect(noticesBetween(next, won, second, names, false)).toEqual([{ kind: 'won', text: 'The team has gathered enough Keys and wins!' }]);
  });

  it('tells of new words from others in the chat only', () => {
    const chat = { prev: [{ id: '1', from: first, body: 'hej' }], next: [{ id: '1', from: first, body: 'hej' }, { id: '2', from: first, body: 'wymienimy się?' }] };
    expect(noticesBetween(g, clone(g), second, names, true, chat)).toEqual([{ kind: 'chat', text: `${names[first as 'a']}: wymienimy się?` }]);
    expect(noticesBetween(g, clone(g), first, names, true, chat)).toEqual([]);
  });
});

describe('joint fight notices (Jacob, 2026-12-12)', () => {
  it('tells a teammate a joint fight began and that it is their move in it', async () => {
    const { maybeStartJoint, worldView } = await import('@hp/engine');
    const { startCombat } = await import('@hp/engine');
    const g = createGame('notices-joint', { size: 'short', difficulty: 'normal', winMode: 'keys', multiplayer: true }, [{ id: 'a', character: hero('Ala') }, { id: 'b', character: hero('Bor') }]);
    const [owner, mate] = g.turnOrder as [string, string];
    const o = g.players.find((p) => p.id === owner)!;
    const m = g.players.find((p) => p.id === mate)!;
    o.position = m.position = 7;
    m.character.attributes.dex = 90;
    const next = clone(g);
    const no = next.players.find((p) => p.id === owner)!;
    no.combat = startCombat(worldView(next), ['wolf']);
    maybeStartJoint(next, no);
    expect(noticesBetween(g, next, mate, { a: 'Ala', b: 'Bor' }, true).map((n) => n.text)).toEqual(['Zaczyna się wspólna walka!', 'Twój ruch w walce!']);
  });
});

describe('duel notices (Zaatakuj gracza)', () => {
  it('tells the attacked hero who attacks them', () => {
    const g = createGame('duel-n', { size: 'short', difficulty: 'normal', winMode: 'keyHunt', multiplayer: true }, [{ id: 'a', character: hero('Ala') }, { id: 'b', character: hero('Bor') }]);
    const [first, second] = g.turnOrder as [string, string];
    const pa = g.players.find((p) => p.id === first)!;
    const pb = g.players.find((p) => p.id === second)!;
    pa.position = pb.position = 0;
    for (const p of [pa, pb]) { p.pendingEvent = null; p.eventDue = null; }
    const next = applyAction(g, first, { type: 'attack', target: second });
    const names = { [first]: 'Ala', [second]: 'Bor' };
    expect(noticesBetween(g, next, second, names, true).some((n) => n.text === `${names[first]} Cię atakuje!`)).toBe(true);
  });
});

describe('waiting room notices (Jacob, 2026-12-18)', () => {
  const room = (ready: boolean[], status = 'lobby', max = 3): LobbyLike => ({
    status, host: 'h', maxPlayers: max,
    players: [{ userId: 'h', name: 'Gospodarz', ready: true }, ...ready.map((r, i) => ({ userId: `g${i}`, name: `Gość${i}`, ready: r }))],
  });
  it('the host hears who joins, who is ready and when all are', () => {
    expect(lobbyNotices(room([false]), room([false, false]), 'h', true).map((n) => n.text)).toEqual(['Gość1 dołącza do serwera.']);
    expect(lobbyNotices(room([false, false]), room([true, false]), 'h', true).map((n) => n.text)).toEqual(['Gość0 jest gotowy.']);
    const last = lobbyNotices(room([true, false]), room([true, true]), 'h', false).map((n) => n.text);
    expect(last).toEqual(['Gość1 is ready.', 'Everyone is ready. You can start the game!']);
  });
  it('guests hear that the host started, and nothing about each other', () => {
    expect(lobbyNotices(room([true, true]), room([true, true], 'active'), 'g0', true).map((n) => n.text)).toEqual(['Gospodarz wystartował grę!']);
    expect(lobbyNotices(room([false, false]), room([true, false]), 'g1', true)).toEqual([]);
    expect(lobbyNotices(null, room([true]), 'h', true)).toEqual([]);
  });
});
