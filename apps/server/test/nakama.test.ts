import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CharacterInput, GameConfig } from '@hp/engine';
import { buildApp } from '../src/app';
import { memoryDb, migrate, type Db } from '../src/db';

const hero = (name: string): CharacterInput => ({ name, race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] });
const multi: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'stone', multiplayer: true };

let db: Db;
let now: Date;
let mails: { to: string; subject: string; text: string }[];
let app: Awaited<ReturnType<typeof buildApp>>;

beforeEach(async () => {
  db = await memoryDb();
  await migrate(db);
  now = new Date('2026-12-11T12:00:00Z');
  mails = [];
  app = await buildApp({ db, appUrl: 'https://play.test', clock: () => now, exposeLinks: true, mail: async (to, subject, _h, text) => { mails.push({ to, subject, text }); } });
}, 30_000);

afterEach(async () => {
  await app.close();
  await db.close();
});

async function player(email: string, name: string) {
  const start = await app.inject({ method: 'POST', url: '/api/auth/start', payload: { email, locale: 'pl' } });
  const token = new URL(start.json().link).searchParams.get('login')!;
  const session = (await app.inject({ method: 'POST', url: '/api/auth/verify', payload: { token, locale: 'pl' } })).json().session as string;
  const headers = { authorization: `Bearer ${session}` };
  const me = (await app.inject({ method: 'PATCH', url: '/api/me', headers, payload: { displayName: name } })).json().user;
  const req = (method: 'GET' | 'POST' | 'DELETE', url: string, payload?: object) => app.inject({ method, url, headers, ...(payload ? { payload } : {}) });
  return { id: me.id as string, req };
}

async function bonded() {
  const ala = await player('ala@x.io', 'Ala');
  const bor = await player('bor@x.io', 'Bor');
  const code = (await bor.req('GET', '/api/nakama')).json().code;
  expect((await ala.req('POST', '/api/nakama', { code: code.toLowerCase() })).json().status).toBe('pending');
  expect((await bor.req('POST', `/api/nakama/${ala.id}/accept`)).statusCode).toBe(200);
  return { ala, bor };
}

describe('nakama', () => {
  it('a player can be asked by their name', async () => {
    const ala = await player('ala@x.io', 'Ala');
    const bor = await player('bor@x.io', 'Bor');
    await player('bor2@x.io', 'Dup');
    await player('bor3@x.io', 'dup');
    expect((await ala.req('POST', '/api/nakama', { name: 'Nikt' })).statusCode).toBe(404);
    expect((await ala.req('POST', '/api/nakama', { name: 'Ala' })).statusCode).toBe(422);
    expect((await ala.req('POST', '/api/nakama', { name: 'DUP' })).statusCode).toBe(409);
    expect((await ala.req('POST', '/api/nakama', { name: ' bor ' })).json().status).toBe('pending');
    expect((await bor.req('GET', '/api/nakama')).json().incoming).toEqual([{ userId: ala.id, name: 'Ala' }]);
  });

  it('adding needs the other player to agree', async () => {
    const ala = await player('ala@x.io', 'Ala');
    const bor = await player('bor@x.io', 'Bor');
    const code = (await bor.req('GET', '/api/nakama')).json().code;
    expect(code).toMatch(/^[A-Z2-9]{6}$/);
    expect((await bor.req('GET', '/api/nakama')).json().code).toBe(code);
    expect((await ala.req('POST', '/api/nakama', { code: 'NOPE00' })).statusCode).toBe(404);
    expect((await bor.req('POST', '/api/nakama', { code })).statusCode).toBe(422);
    await ala.req('POST', '/api/nakama', { code });
    expect((await ala.req('GET', '/api/nakama')).json().outgoing).toEqual([{ userId: bor.id, name: 'Bor' }]);
    expect((await bor.req('GET', '/api/nakama')).json().incoming).toEqual([{ userId: ala.id, name: 'Ala' }]);
    expect((await ala.req('GET', '/api/nakama')).json().nakama).toEqual([]);
    // The one who asked cannot accept for the other.
    expect((await ala.req('POST', `/api/nakama/${bor.id}/accept`)).statusCode).toBe(404);
    expect((await ala.req('POST', `/api/nakama/${bor.id}/messages`, { body: 'hej' })).statusCode).toBe(403);
    await bor.req('POST', `/api/nakama/${ala.id}/accept`);
    expect((await ala.req('GET', '/api/nakama')).json().nakama.map((n: { name: string }) => n.name)).toEqual(['Bor']);
  });

  it('asking back accepts, and a declined request is gone', async () => {
    const ala = await player('ala@x.io', 'Ala');
    const bor = await player('bor@x.io', 'Bor');
    await ala.req('POST', '/api/nakama', { code: (await bor.req('GET', '/api/nakama')).json().code });
    expect((await bor.req('DELETE', `/api/nakama/${ala.id}`)).statusCode).toBe(200);
    expect((await ala.req('GET', '/api/nakama')).json().outgoing).toEqual([]);
    await ala.req('POST', '/api/nakama', { code: (await bor.req('GET', '/api/nakama')).json().code });
    expect((await bor.req('POST', '/api/nakama', { code: (await ala.req('GET', '/api/nakama')).json().code })).json().status).toBe('accepted');
  });

  it('shows whether a Nakama is about, their heroes\' levels and how many games they play', async () => {
    const { ala, bor } = await bonded();
    await bor.req('POST', '/api/heroes', { hero: { name: 'Borys', race: 'humans', profession: 'warrior', bonus: { com: 10 }, mode: 'multi' } });
    await bor.req('POST', '/api/games', { config: multi, character: hero('B'), maxPlayers: 2 });
    let me = (await ala.req('GET', '/api/nakama')).json().nakama[0];
    expect(me.active).toBe(true);
    expect(me.games).toBe(1);
    expect(me.heroes).toEqual([expect.objectContaining({ name: 'Borys', level: 1 })]);
    now = new Date(now.getTime() + 3 * 3_600_000);
    me = (await ala.req('GET', '/api/nakama')).json().nakama[0];
    expect(me.active).toBe(false);
    expect(me.lastSeen).toBe('2026-12-11T12:00:00.000Z');
  });

  it('Nakama write to each other; unread counts clear once read', async () => {
    const { ala, bor } = await bonded();
    expect((await ala.req('POST', `/api/nakama/${bor.id}/messages`, { body: '  ' })).statusCode).toBe(422);
    await ala.req('POST', `/api/nakama/${bor.id}/messages`, { body: 'Gramy wieczorem?' });
    now = new Date(now.getTime() + 1000);
    await ala.req('POST', `/api/nakama/${bor.id}/messages`, { body: 'x'.repeat(900) });
    expect((await bor.req('GET', '/api/nakama')).json().nakama[0].unread).toBe(2);
    const msgs = (await bor.req('GET', `/api/nakama/${ala.id}/messages`)).json().messages;
    expect(msgs.map((m: { body: string }) => m.body.length)).toEqual([16, 500]);
    expect(msgs[0].from).toBe(ala.id);
    expect((await bor.req('GET', '/api/nakama')).json().nakama[0].unread).toBe(0);
    const outsider = await player('cyra@x.io', 'Cyra');
    expect((await outsider.req('GET', `/api/nakama/${ala.id}/messages`)).statusCode).toBe(403);
    expect((await outsider.req('GET', '/api/nakama/not-a-player/messages')).statusCode).toBe(404);
  });

  it('a Nakama is asked to a new game in the app and by email, and can join with the code', async () => {
    const { ala, bor } = await bonded();
    const { id, code } = (await ala.req('POST', '/api/games', { config: multi, character: hero('A'), maxPlayers: 2 })).json();
    const sent = await ala.req('POST', `/api/nakama/${bor.id}/invite`, { gameId: id });
    expect(sent.statusCode).toBe(201);
    const [msg] = (await bor.req('GET', `/api/nakama/${ala.id}/messages`)).json().messages;
    expect(msg).toMatchObject({ kind: 'invite', body: code, gameId: id });
    expect(mails.some((m) => m.to === 'bor@x.io' && m.subject.includes('Ala') && m.text.includes(`join=${code}`))).toBe(true);
    expect((await bor.req('POST', `/api/invites/${code}/join`, { character: hero('B') })).statusCode).toBe(200);
    // In the game they see each other as Nakama.
    expect((await ala.req('GET', `/api/games/${id}`)).json().nakama).toEqual([bor.id]);
    // Only a game still waiting for players, and only one you are in.
    expect((await bor.req('POST', `/api/nakama/${ala.id}/invite`, { gameId: 'nope' })).statusCode).toBe(404);
  });

  it('players met in a game are offered to add with one tap; strangers are not', async () => {
    const ala = await player('ala@x.io', 'Ala');
    const bor = await player('bor@x.io', 'Bor');
    const cyra = await player('cyra@x.io', 'Cyra');
    const { code } = (await ala.req('POST', '/api/games', { config: multi, character: hero('A'), maxPlayers: 2 })).json();
    await bor.req('POST', `/api/invites/${code}/join`, { character: hero('B') });
    expect((await ala.req('GET', '/api/nakama')).json().met).toEqual([{ userId: bor.id, name: 'Bor' }]);
    expect((await ala.req('POST', '/api/nakama', { userId: bor.id })).json().status).toBe('pending');
    expect((await ala.req('GET', '/api/nakama')).json().met).toEqual([]);
    expect((await ala.req('POST', '/api/nakama', { userId: cyra.id })).statusCode).toBe(404);
  });
});

describe('weekly expedition of the Nakama (Jacob, 2026-12-14)', () => {
  it('the goal follows the week\'s Keys games; Keys won by the group count, the board ranks it', async () => {
    const { ala, bor } = await bonded();
    const cyra = await player('cyra@x.io', 'Cyra');
    // No games yet: the smallest goal.
    const empty = (await ala.req('GET', '/api/nakama/week')).json();
    expect(empty).toMatchObject({ goal: 3, found: 0, games: 0 });
    expect(empty.board.map((b: { name: string }) => b.name)).toEqual(['Ala', 'Bor']);
    const keyHunt: GameConfig = { size: 'medium', difficulty: 'normal', winMode: 'keyHunt', multiplayer: true };
    const { id, code } = (await ala.req('POST', '/api/games', { config: keyHunt, character: hero('A'), maxPlayers: 2 })).json();
    await cyra.req('POST', `/api/invites/${code}/join`, { character: hero('C') });
    await cyra.req('POST', `/api/games/${id}/ready`, { ready: true });
    expect((await ala.req('POST', `/api/games/${id}/start`)).statusCode).toBe(200);
    const [g] = await db.query<{ state: { mode: { keys: { cells: Record<string, number> } } } }>(`select state from games where id = $1`, [id]);
    const cells = Object.entries(g!.state.mode.keys.cells);
    const add = (seq: number, log: object[]) => db.query(`insert into actions (game_id, seq, user_id, round, action, log, created_at) values ($1, $2, $3, 1, '{"type":"x"}', $4, $5)`, [id, 1000 + seq, ala.id, JSON.stringify(log), now]);
    await add(1, [{ type: 'mode', player: ala.id, what: 'key', n: 1, cell: Number(cells[0]![0]), card: cells[0]![1] }]);
    // Cyra (not a Nakama) won one, Ala took another from her in a duel.
    await add(2, [{ type: 'mode', player: cyra.id, what: 'key', n: 1, cell: Number(cells[1]![0]), card: cells[1]![1] }]);
    await add(3, [{ type: 'duelWon', player: ala.id, loser: cyra.id, gold: 3, cell: Number(cells[1]![0]) }]);
    const week = (await ala.req('GET', '/api/nakama/week')).json();
    expect(week.games).toBe(1);
    expect(week.goal).toBe(Math.max(3, Math.ceil(cells.length / 2)));
    expect(week.found).toBe(2);
    expect(week.keys.map((k: { card: number; duel?: boolean }) => [k.card, !!k.duel])).toEqual([[cells[0]![1], false], [cells[1]![1], true]]);
    expect(week.board[0]).toMatchObject({ name: 'Ala', keys: 2, duels: 1, me: true });
    // Bor sees the same expedition; next week starts from nothing.
    expect((await bor.req('GET', '/api/nakama/week')).json().found).toBe(2);
    now = new Date(now.getTime() + 7 * 24 * 3_600_000);
    expect((await ala.req('GET', '/api/nakama/week')).json()).toMatchObject({ found: 0, games: 0, goal: 3 });
  });
});
