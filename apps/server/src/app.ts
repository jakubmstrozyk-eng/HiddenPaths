import { timingSafeEqual } from 'node:crypto';
import { existsSync } from 'node:fs';
import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import fastifyStatic from '@fastify/static';
import { dailyConfig, isDailySeed, type Action, type CharacterInput, type GameConfig, type NewHero, type WorldAction } from '@hp/engine';
import { logout, startLogin, userForSession, validEmail, verifyLogin, type Mailer, type User } from './auth';
import type { Db } from './db';
import { ApiError, Games, type TurnNotifier } from './games';
import { Heroes } from './heroes';
import { Nakama } from './nakama';

export interface AppOptions {
  db: Db;
  mail: Mailer;
  /** Where sign-in links and turn emails point, e.g. https://hidden-paths.onrender.com */
  appUrl: string;
  /** Built web app to serve on the same origin, if present. */
  webDir?: string;
  clock?: () => Date;
  /** Return sign-in links in the response (local development and tests only). */
  exposeLinks?: boolean;
  logger?: boolean;
  /**
   * Secret for POST /api/cron/sweep, so an outside scheduler (any host's cron, a GitHub Actions schedule)
   * can close overdue turns while a sleeping server would not. Without it the endpoint is off.
   */
  cronSecret?: string;
  /** Send "your turn" emails. Off by default (Jacob 2026-12-22); login emails are unaffected. */
  turnEmails?: boolean;
}

declare module 'fastify' {
  interface FastifyRequest {
    user: User | null;
  }
}

const locale = (v: unknown): 'pl' | 'en' => (v === 'pl' ? 'pl' : 'en');

export async function buildApp(opts: AppOptions) {
  const { db } = opts;
  const app = Fastify({ logger: opts.logger ?? false, bodyLimit: 64 * 1024 });

  /** Emails the player whose turn it is. */
  const notify: TurnNotifier = async (userId, gameId) => {
    if (!opts.turnEmails) return;
    const [u] = await db.query<{ email: string; locale: string }>(`select email, locale from users where id = $1`, [userId]);
    if (!u) return;
    const pl = u.locale === 'pl';
    const link = `${opts.appUrl.replace(/\/$/, '')}/?game=${gameId}`;
    await opts.mail(
      u.email,
      pl ? 'Twoja kolej w Hidden Paths' : 'Your turn in Hidden Paths',
      `<p>${pl ? 'Twoja kolej! Masz 12 godzin. Szybka odpowiedź daje dodatkowe PD.' : 'It is your turn! You have 12 hours. A quick reply earns bonus XP.'}</p><p><a href="${link}">${pl ? 'Graj' : 'Play'}</a></p>`,
      `${pl ? 'Twoja kolej' : 'Your turn'}: ${link}`,
    );
  };
  const games = new Games(db, opts.clock, notify);
  const heroes = new Heroes(db, opts.clock ?? (() => new Date()));
  const nakama = new Nakama(db, opts.clock ?? (() => new Date()), opts.mail, opts.appUrl);
  app.decorate('games', games);

  app.decorateRequest('user', null);
  app.addHook('preHandler', async (req) => {
    const auth = req.headers.authorization;
    req.user = auth?.startsWith('Bearer ') ? await userForSession(db, auth.slice(7)) : null;
    // Nakama see whether a player is about.
    if (req.user) await nakama.seen(req.user.id);
  });

  const signedIn = (req: FastifyRequest): User => {
    if (!req.user) throw new ApiError(401, 'auth.required', 'Sign in first.');
    return req.user;
  };

  app.setErrorHandler((err: Error & { statusCode?: number; validation?: unknown }, _req, reply: FastifyReply) => {
    if (err instanceof ApiError) return reply.code(err.status).send({ error: err.code, message: err.message });
    if (err.validation || (err.statusCode && err.statusCode < 500)) return reply.code(err.statusCode ?? 400).send({ error: 'request.invalid', message: err.message });
    app.log.error(err);
    return reply.code(500).send({ error: 'internal', message: 'Something went wrong on the server.' });
  });

  app.get('/api/health', async () => ({ ok: true }));

  // Turn deadlines, called from outside; the server also checks once a minute while it is awake.
  app.post('/api/cron/sweep', async (req, reply) => {
    if (!opts.cronSecret) return reply.code(404).send({ error: 'not_found', message: 'No such endpoint.' });
    const given = Buffer.from(String(req.headers['x-cron-secret'] ?? ''));
    const want = Buffer.from(opts.cronSecret);
    if (given.length !== want.length || !timingSafeEqual(given, want)) throw new ApiError(401, 'cron.secret', 'Wrong cron secret.');
    return { ended: await games.sweepDeadlines() };
  });

  // Sign-in by email link.
  app.post<{ Body: { email: string; locale?: string } }>('/api/auth/start', async (req) => {
    const email = String(req.body?.email ?? '');
    if (!validEmail(email.trim())) throw new ApiError(422, 'auth.email', 'Enter a valid email address.');
    const link = await startLogin(db, opts.mail, opts.appUrl, email, locale(req.body?.locale));
    return opts.exposeLinks ? { sent: true, link } : { sent: true };
  });
  app.post<{ Body: { token: string; locale?: string } }>('/api/auth/verify', async (req) => {
    const result = await verifyLogin(db, String(req.body?.token ?? ''), locale(req.body?.locale));
    if (!result) throw new ApiError(401, 'auth.link', 'This sign-in link has expired or was already used.');
    return result;
  });
  app.post('/api/auth/logout', async (req) => {
    const auth = req.headers.authorization;
    if (auth?.startsWith('Bearer ')) await logout(db, auth.slice(7));
    return { ok: true };
  });
  app.get('/api/me', async (req) => ({ user: signedIn(req) }));
  app.patch<{ Body: { displayName?: string; locale?: string } }>('/api/me', async (req) => {
    const user = signedIn(req);
    const name = req.body?.displayName?.trim().slice(0, 24);
    await db.query(`update users set display_name = coalesce($2, display_name), locale = coalesce($3, locale) where id = $1`, [user.id, name || null, req.body?.locale ? locale(req.body.locale) : null]);
    return { user: await userForSession(db, req.headers.authorization!.slice(7)) };
  });

  // Heroes, kept apart from games.
  app.get('/api/heroes/diagnose', async (req) => heroes.diagnose(signedIn(req)));
  app.get('/api/heroes', async (req) => ({ heroes: await heroes.list(signedIn(req)) }));
  app.post<{ Body: { hero: NewHero } }>('/api/heroes', async (req, reply) => reply.code(201).send({ hero: await heroes.create(signedIn(req), req.body?.hero) }));
  app.delete<{ Params: { id: string } }>('/api/heroes/:id', async (req) => {
    await heroes.remove(signedIn(req), req.params.id);
    return { ok: true };
  });

  app.post<{ Params: { id: string }; Body: { action: WorldAction } }>('/api/heroes/:id/world', async (req) => ({ world: await heroes.world(signedIn(req), req.params.id, req.body?.action) }));

  app.post<{ Params: { id: string }; Body: { title: string | null } }>('/api/heroes/:id/title', async (req) => ({ title: await heroes.setTitle(signedIn(req), req.params.id, req.body?.title ?? null) }));

  // Nakama: companions outside games (Jacob, 2026-12-11).
  const playerId = (id: string) => {
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new ApiError(404, 'nakama.unknown', 'No such player.');
    return id;
  };
  app.get('/api/nakama', async (req) => nakama.list(signedIn(req)));
  app.get('/api/nakama/week', async (req) => nakama.week(signedIn(req)));
  app.post<{ Body: { code?: string; userId?: string; name?: string } }>('/api/nakama', async (req) =>
    nakama.request(signedIn(req), { code: req.body?.code, name: req.body?.name, userId: req.body?.userId ? playerId(String(req.body.userId)) : undefined }));
  app.post<{ Params: { id: string } }>('/api/nakama/:id/accept', async (req) => {
    await nakama.accept(signedIn(req), playerId(req.params.id));
    return { ok: true };
  });
  app.delete<{ Params: { id: string } }>('/api/nakama/:id', async (req) => {
    await nakama.remove(signedIn(req), playerId(req.params.id));
    return { ok: true };
  });
  app.get<{ Params: { id: string } }>('/api/nakama/:id/messages', async (req) => ({ messages: await nakama.messages(signedIn(req), playerId(req.params.id)) }));
  app.post<{ Params: { id: string }; Body: { body: string } }>('/api/nakama/:id/messages', async (req, reply) =>
    reply.code(201).send({ message: await nakama.send(signedIn(req), playerId(req.params.id), req.body?.body) }));
  app.post<{ Params: { id: string }; Body: { gameId: string } }>('/api/nakama/:id/invite', async (req, reply) =>
    reply.code(201).send({ message: await nakama.invite(signedIn(req), playerId(req.params.id), String(req.body?.gameId ?? '')) }));

  // Games. A game is started with one of the player's heroes and the missions kept for it.
  app.get('/api/games', async (req) => ({ games: await games.list(signedIn(req)) }));
  app.post<{ Body: { config: GameConfig; character?: CharacterInput; heroId?: string; missions?: string[]; seed?: string; maxPlayers?: number; name?: string; password?: string } }>('/api/games', async (req, reply) => {
    const user = signedIn(req);
    const { seed, maxPlayers } = req.body ?? ({} as never);
    // The Daily Game has one fixed setup and is for a single hero.
    const daily = !!seed && isDailySeed(seed);
    if (daily && req.body?.config?.multiplayer) throw new ApiError(422, 'daily.solo', 'The Daily Game is single player.');
    if (daily && !req.body?.heroId) throw new ApiError(422, 'daily.hero', 'The Daily Game needs one of your heroes.');
    const config = daily ? dailyConfig(seed) : req.body?.config;
    const character = req.body?.heroId
      ? await heroes.character(user, req.body.heroId, req.body.missions ?? [], !!config?.multiplayer, seed)
      : noPurse(req.body?.character!);
    const created = config?.multiplayer
      ? await games.createLobby(user, config, character, maxPlayers ?? 2, { name: req.body?.name, password: req.body?.password })
      : await games.createSolo(user, config, character, seed);
    // The world's purse is paid into this game, so it is emptied now.
    if (req.body?.heroId) await heroes.spendPurse(user, req.body.heroId);
    return reply.code(201).send(created);
  });
  app.get<{ Params: { id: string } }>('/api/games/:id', async (req) => games.get(signedIn(req), req.params.id));
  app.post<{ Params: { id: string }; Body: { version: number; action: Action } }>('/api/games/:id/actions', async (req) => {
    return games.act(signedIn(req), req.params.id, Number(req.body?.version), req.body?.action);
  });
  app.get<{ Params: { id: string } }>('/api/games/:id/chat', async (req) => ({ chat: await games.chatFor(signedIn(req), req.params.id) }));
  app.post<{ Params: { id: string }; Body: { body: string; to?: string } }>('/api/games/:id/chat', async (req, reply) =>
    reply.code(201).send({ message: await games.say(signedIn(req), req.params.id, req.body?.body, req.body?.to) }));
  app.post<{ Params: { id: string } }>('/api/games/:id/start', async (req) => {
    await games.start(signedIn(req), req.params.id);
    return { ok: true };
  });
  app.delete<{ Params: { id: string } }>('/api/games/:id', async (req) => {
    await games.abandon(signedIn(req), req.params.id);
    return { ok: true };
  });
  // The public list of servers waiting for players (Jacob, 2026-12-18).
  app.get('/api/lobbies', async (req) => ({ lobbies: await games.lobbies(signedIn(req)) }));
  app.post<{ Params: { id: string }; Body: { password?: string } }>('/api/lobbies/:id/check', async (req) => {
    signedIn(req);
    await games.checkPassword(req.params.id, req.body?.password ?? '');
    return { ok: true };
  });
  app.post<{ Params: { id: string }; Body: { character?: CharacterInput; heroId?: string; missions?: string[]; password?: string } }>('/api/lobbies/:id/join', async (req) => {
    const user = signedIn(req);
    const character = req.body?.heroId ? await heroes.character(user, req.body.heroId, req.body.missions ?? [], true) : noPurse(req.body?.character!);
    const joined = await games.joinPublic(user, req.params.id, character, req.body?.password ?? '');
    if (req.body?.heroId) await heroes.spendPurse(user, req.body.heroId);
    return joined;
  });
  app.post<{ Params: { id: string }; Body: { ready?: boolean } }>('/api/games/:id/ready', async (req) => {
    await games.setReady(signedIn(req), req.params.id, req.body?.ready !== false);
    return { ok: true };
  });
  app.get<{ Params: { code: string } }>('/api/invites/:code', async (req) => {
    const id = await games.lobbyByCode(req.params.code);
    const [g] = await db.query<{ config: GameConfig; max_players: number; players: number; host: string }>(
      `select g.config, g.max_players, (select count(*)::int from game_players p where p.game_id = g.id) as players,
              (select display_name from users u where u.id = g.created_by) as host
         from games g where g.id = $1`,
      [id],
    );
    return { id, ...g };
  });
  app.post<{ Params: { code: string }; Body: { character?: CharacterInput; heroId?: string; missions?: string[] } }>('/api/invites/:code/join', async (req) => {
    const user = signedIn(req);
    const character = req.body?.heroId ? await heroes.character(user, req.body.heroId, req.body.missions ?? [], true) : noPurse(req.body?.character!);
    const joined = await games.join(user, req.params.code, character);
    if (req.body?.heroId) await heroes.spendPurse(user, req.body.heroId);
    return joined;
  });

  // The web app, on the same origin so no cross-site setup is needed.
  if (opts.webDir && existsSync(opts.webDir)) {
    await app.register(fastifyStatic, { root: opts.webDir, wildcard: false });
    app.setNotFoundHandler((req, reply) => {
      if (req.url.startsWith('/api/')) return reply.code(404).send({ error: 'not_found', message: 'No such endpoint.' });
      return reply.sendFile('index.html');
    });
  }

  return app;
}

declare module 'fastify' {
  interface FastifyInstance {
    games: Games;
  }
}

/** A character sent as is never brings a world purse: only a kept hero's own world pays one in. */
function noPurse(character: CharacterInput): CharacterInput {
  if (!character || typeof character !== 'object') return character;
  const { purse: _purse, ...rest } = character;
  return rest;
}
