// Local multiplayer check, no host needed. Run: pnpm multi:local [games] [--players=2|3|4] [--mode=keys|keyHunt]
// Starts the real server in this process with an in-memory database, signs in bot players by email link,
// opens a lobby with an invite code, joins it, starts the game and plays it through the real API:
// turns one after another, now and then a turn left to run out (closed by the cron endpoint), until someone wins.
// At the end each game is rebuilt from its seed and saved actions and must equal the stored state.
import { isDeepStrictEqual } from 'node:util';
import { buildApp } from '../apps/server/src/app';
import { memoryDb, migrate } from '../apps/server/src/db';
import { replayGame } from '../apps/server/src/replay';
import { currentPlayer, legalActions, type Action, type CharacterInput, type GameState } from '../packages/engine/src/index';
import { botAction } from '../packages/engine/src/bot';
import { Rng } from '../packages/engine/src/rng';

const args = process.argv.slice(2);
const GAMES = Number(args.find((a) => /^\d+$/.test(a)) ?? 3);
const PLAYERS = Number(args.find((a) => a.startsWith('--players='))?.slice(10) ?? 2);
const MODE = args.find((a) => a.startsWith('--mode='))?.slice(7) ?? 'keys';
const MAX_ACTIONS = 4000;
const PER_TURN = 30;
const HOUR = 3_600_000;
const SECRET = 'local-cron';

const heroes: CharacterInput[] = [
  { name: 'Ala', race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] },
  { name: 'Bor', race: 'nomads', profession: 'trapper', bonus: { com: 10 }, missions: ['hunter'] },
  { name: 'Cyra', race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] },
  { name: 'Dar', race: 'nomads', profession: 'trapper', bonus: { com: 10 }, missions: ['hunter'] },
] as CharacterInput[];

let now = new Date('2026-12-11T12:00:00Z');
const mails: string[] = [];
const db = await memoryDb();
await migrate(db);
const app = await buildApp({ db, appUrl: 'http://localhost', clock: () => now, exposeLinks: true, cronSecret: SECRET, mail: async (to, subject) => { mails.push(`${to}: ${subject}`); } });

async function call<T>(method: 'GET' | 'POST', url: string, session?: string, payload?: unknown): Promise<T> {
  const res = await app.inject({ method, url, headers: session ? { authorization: `Bearer ${session}` } : {}, ...(payload !== undefined ? { payload: payload as object } : {}) });
  if (res.statusCode >= 400) throw new Error(`${method} ${url} -> ${res.statusCode} ${res.body}`);
  return res.json() as T;
}

async function signIn(email: string): Promise<{ session: string; id: string }> {
  const { link } = await call<{ link: string }>('POST', '/api/auth/start', undefined, { email });
  const token = new URL(link).searchParams.get('login')!;
  const { session } = await call<{ session: string }>('POST', '/api/auth/verify', undefined, { token });
  const { user } = await call<{ user: { id: string } }>('GET', '/api/me', session);
  return { session, id: user.id };
}

type Result = { winner: string | null; rounds: number; actions: number; timeouts: number; rewards: number; joint: number; duels: number; duelsWon: number; replayOk: boolean };

async function playOne(n: number): Promise<Result> {
  const bots = await Promise.all(Array.from({ length: PLAYERS }, (_, i) => signIn(`bot${i + 1}-game${n}@local.test`)));
  const byId = new Map(bots.map((b) => [b.id, b.session]));
  const config = { size: 'short', difficulty: 'normal', winMode: MODE, multiplayer: true };
  const { id, code } = await call<{ id: string; code: string }>('POST', '/api/games', bots[0]!.session, { config, character: heroes[0], maxPlayers: PLAYERS });
  for (let i = 1; i < PLAYERS; i++) await call('POST', `/api/invites/${code}/join`, bots[i]!.session, { character: heroes[i] });
  await call('POST', `/api/games/${id}/start`, bots[0]!.session);

  const rng = new Rng(n + 1);
  let actions = 0;
  let timeouts = 0;
  let inTurn = 0;
  let lastTurn = -1;
  let state: GameState = (await call<{ state: GameState }>('GET', `/api/games/${id}`, bots[0]!.session)).state;
  while (!state.winner && !state.ended && actions < MAX_ACTIONS) {
    const turnKey = state.round * 10 + state.turnIndex;
    if (turnKey !== lastTurn) { lastTurn = turnKey; inTurn = 0; }
    // The hero to act: in a joint fight the one whose move it is, else whose turn it is.
    const who = currentPlayer(state).id;
    // About one turn in fifteen the player is away: 12 hours pass and the outside cron closes the turn.
    if (inTurn === 0 && rng.next() < 1 / 15) {
      now = new Date(now.getTime() + 12.1 * HOUR);
      const { ended } = await call<{ ended: number }>('POST', '/api/cron/sweep', undefined, undefined).catch(async () =>
        (await app.inject({ method: 'POST', url: '/api/cron/sweep', headers: { 'x-cron-secret': SECRET } })).json() as { ended: number });
      timeouts += ended;
    } else {
      now = new Date(now.getTime() + 5 * 60_000);
      const me = state.players.find((p) => p.id === who)!;
      const acts = legalActions(state, who);
      if (!acts.length) throw new Error(`game ${n}: no legal action for ${who}`);
      const end = acts.find((a) => a.type === 'endTurn');
      const pick: Action = end && inTurn >= PER_TURN ? end : botAction(state, me, acts, rng);
      const res = await app.inject({ method: 'POST', url: `/api/games/${id}/actions`, headers: { authorization: `Bearer ${byId.get(who)}` }, payload: { version: state.version, action: pick } });
      if (res.statusCode === 422) {
        // The bot picked something the rules refuse now; end the turn instead, as a person would.
        if (end) await call('POST', `/api/games/${id}/actions`, byId.get(who), { version: state.version, action: end });
      } else if (res.statusCode >= 400) throw new Error(`game ${n}: action -> ${res.statusCode} ${res.body}`);
      actions++;
      inTurn++;
    }
    state = (await call<{ state: GameState }>('GET', `/api/games/${id}`, bots[0]!.session)).state;
  }
  const steps = await db.query<{ action: { type: string } }>(`select action from actions where game_id = $1`, [id]);
  const replayed = await replayGame(db, id);
  return {
    winner: state.ended ? 'nobody (too few Keys)' : state.teamWin ? 'the whole team' : state.winner ? state.players.find((p) => p.id === state.winner)!.character.name : null,
    rounds: state.round, actions, timeouts,
    rewards: steps.filter((s) => s.action.type === 'reward').length,
    ...(await (async () => {
      const logs = (await db.query<{ log: { type: string }[] }>(`select log from actions where game_id = $1`, [id])).flatMap((r) => r.log ?? []);
      return { joint: logs.filter((e) => e.type === 'jointStarted').length - logs.filter((e) => e.type === 'attacked').length, duels: logs.filter((e) => e.type === 'attacked').length, duelsWon: logs.filter((e) => e.type === 'duelWon').length };
    })()),
    replayOk: isDeepStrictEqual(JSON.parse(JSON.stringify(replayed)), JSON.parse(JSON.stringify(state))),
  };
}

let failed = false;
console.log(`Local multiplayer check: ${GAMES} games of ${MODE}, ${PLAYERS} players each, in-memory server, real API.`);
for (let n = 1; n <= GAMES; n++) {
  try {
    const r = await playOne(n);
    if (!r.replayOk) failed = true;
    console.log(`game ${n}: ${r.winner ? `won by ${r.winner}` : 'no winner yet'} in round ${r.rounds}, ${r.actions} actions, ${r.timeouts} turns timed out, ${r.rewards} quick rewards, ${r.joint} joint fights, ${r.duels} duels (${r.duelsWon} won), replay ${r.replayOk ? 'OK' : 'DIFFERS'}`);
  } catch (e) {
    failed = true;
    console.log(`game ${n}: FAILED: ${(e as Error).message}`);
  }
}
console.log(`${mails.filter((m) => /turn|kolej/i.test(m)).length} 'your turn' emails would have been sent.`);
await app.close();
await db.close();
process.exit(failed ? 1 : 0);
