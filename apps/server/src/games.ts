import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import {
  applyAction, companionsHere, badgeShare, withBadges, type HeroBadges, careerOf, createGame, growthOf, currentPlayer, grantXp, JOINT_MOVE_HOURS, jointHours, journalShare, newEntries, timeoutTurn, validateCharacter, withJournal, EngineError, type HeroJournal,
  type Action, type CharacterInput, type GameConfig, type GameState, type LogEntry,
  sizeForTiles, validateMapSetup, modeAllowed, landAfterGame, worldOf, groupLanding, finishGroups, addGameGrowth, withGrowth, type HeroGrowth, type HeroWorld,
} from '@hp/engine';
import type { User } from './auth';
import type { Db } from './db';

/** A player may be in at most this many unfinished games (lobbies included). */
export const MAX_OPEN_GAMES = 3;
/** Each multiplayer turn has this long before it ends on its own. */
export const TURN_HOURS = 12;
/** After this many missed turns in a row, a player's turns are skipped quickly so others are not held up. */
export const MAX_MISSED_TURNS = 3;
/** Quick-reply rewards: finishing your turn within these hours gives this much XP. */
export const QUICK_REWARDS = [
  { hours: 1, kind: 'quick_1h', xp: 3 },
  { hours: 3, kind: 'quick_3h', xp: 1 },
] as const;
export const MAX_PLAYERS = 4;

export const SERVER_NAME_MAX = 40;
export const PASSWORD_MAX = 40;

/** A server password is kept salted and hashed, never as typed. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 32).toString('hex')}`;
}
export function passwordMatches(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const given = scryptSync(String(password ?? ''), salt, 32);
  const want = Buffer.from(hash, 'hex');
  return given.length === want.length && timingSafeEqual(given, want);
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export interface GameRow {
  id: string;
  mode: 'solo' | 'multi';
  status: 'lobby' | 'active' | 'finished' | 'abandoned';
  config: GameConfig;
  seed: string;
  max_players: number;
  state: GameState | null;
  version: number;
  round: number;
  turn_started_at: Date | null;
  turn_deadline_at: Date | null;
  created_by: string;
  name: string | null;
  password_hash: string | null;
}

export interface PlayerRow {
  user_id: string;
  seat: number;
  character: CharacterInput;
  status: 'active' | 'inactive' | 'left';
  missed_turns: number;
  placement: number | null;
  display_name: string;
  ready: boolean;
}

/** Tells a player it is their turn. Wired to email in production. */
export type TurnNotifier = (userId: string, gameId: string) => Promise<void>;

const HOUR = 3_600_000;

export class Games {
  constructor(
    private db: Db,
    private clock: () => Date = () => new Date(),
    private notify: TurnNotifier = async () => {},
  ) {}

  private async openCount(tx: Db, userId: string): Promise<number> {
    // Lock the user's row so two simultaneous creates cannot both pass the limit.
    await tx.query(`select id from users where id = $1 for update`, [userId]);
    const [row] = await tx.query<{ n: number }>(
      `select count(*)::int as n from game_players p join games g on g.id = p.game_id
        where p.user_id = $1 and p.status <> 'left' and g.status in ('lobby', 'active')`,
      [userId],
    );
    return row?.n ?? 0;
  }

  /** One hero can be in at most 3 open games at once (Jacob, 2026-12-20). */
  private async checkHeroSlots(tx: Db, character: CharacterInput) {
    if (!character.heroId) return;
    const [row] = await tx.query<{ n: number }>(
      `select count(*)::int as n from game_players p join games g on g.id = p.game_id
        where p.character->>'heroId' = $1 and p.status <> 'left' and g.status in ('lobby', 'active')`,
      [character.heroId],
    );
    if ((row?.n ?? 0) >= MAX_OPEN_GAMES) throw new ApiError(409, 'slots.hero', `This hero is already in ${MAX_OPEN_GAMES} games.`);
  }

  private checkCharacter(character: CharacterInput) {
    try {
      validateCharacter(character);
    } catch (e) {
      if (e instanceof EngineError) throw new ApiError(422, e.code, e.message);
      throw e;
    }
  }

  private checkConfig(config: GameConfig) {
    const sizes = ['short', 'medium', 'long', 'epic'];
    const levels = ['easy', 'normal', 'hard', 'nightmare'];
    if (!sizes.includes(config?.size) || !levels.includes(config?.difficulty) || !modeAllowed(config?.winMode, !!config?.multiplayer)) {
      throw new ApiError(422, 'game.config', 'Unknown map size, difficulty or goal.');
    }
    if (config.journey !== undefined && (config.journey !== true || !config.multiplayer)) throw new ApiError(422, 'game.config', 'A shared journey needs a multiplayer game.');
    if (config.map !== undefined) {
      try {
        validateMapSetup(config.map);
      } catch (e) {
        if (e instanceof EngineError) throw new ApiError(422, e.code, e.message);
        throw e;
      }
      if (config.size !== sizeForTiles(config.map.tiles)) throw new ApiError(422, 'game.config', 'The map size does not match its fragments.');
    }
  }

  /** A solo game starts at once. */
  async createSolo(user: User, config: GameConfig, character: CharacterInput, seed?: string) {
    this.checkConfig(config);
    this.checkCharacter(character);
    return this.db.tx(async (tx) => {
      if ((await this.openCount(tx, user.id)) >= MAX_OPEN_GAMES) throw new ApiError(409, 'slots.full', `You can have ${MAX_OPEN_GAMES} games at once.`);
      await this.checkHeroSlots(tx, character);
      const id = randomUUID();
      const cfg = { ...config, multiplayer: false };
      const state = createGame(seed ?? id, cfg, [{ id: user.id, character }]);
      await tx.query(
        `insert into games (id, mode, status, config, seed, max_players, state, version, round, turn_started_at, created_by)
         values ($1, 'solo', 'active', $2, $3, 1, $4, $5, 1, $6, $7)`,
        [id, cfg, seed ?? id, state, state.version, this.clock(), user.id],
      );
      await tx.query(`insert into game_players (game_id, user_id, seat, character) values ($1, $2, 0, $3)`, [id, user.id, character]);
      return { id };
    });
  }

  /** A multiplayer lobby with an invite code; it starts when the host says so. */
  async createLobby(user: User, config: GameConfig, character: CharacterInput, maxPlayers: number, opts: { name?: string; password?: string } = {}) {
    this.checkConfig(config);
    this.checkCharacter(character);
    if (!Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > MAX_PLAYERS) throw new ApiError(422, 'game.players', 'A multiplayer game has 2 to 4 players.');
    const name = String(opts.name ?? '').trim().slice(0, SERVER_NAME_MAX) || null;
    const password = String(opts.password ?? '');
    if (password.length > PASSWORD_MAX) throw new ApiError(422, 'game.password', `The password can have up to ${PASSWORD_MAX} characters.`);
    return this.db.tx(async (tx) => {
      if ((await this.openCount(tx, user.id)) >= MAX_OPEN_GAMES) throw new ApiError(409, 'slots.full', `You can have ${MAX_OPEN_GAMES} games at once.`);
      await this.checkHeroSlots(tx, character);
      const id = randomUUID();
      const code = randomBytes(5).toString('base64url').replace(/[-_]/g, 'x').slice(0, 6).toUpperCase();
      await tx.query(
        `insert into games (id, mode, status, config, seed, max_players, created_by, name, password_hash) values ($1, 'multi', 'lobby', $2, $3, $4, $5, $6, $7)`,
        [id, { ...config, multiplayer: true }, id, maxPlayers, user.id, name, password ? hashPassword(password) : null],
      );
      await tx.query(`insert into game_players (game_id, user_id, seat, character) values ($1, $2, 0, $3)`, [id, user.id, character]);
      await tx.query(`insert into invites (code, game_id, expires_at) values ($1, $2, $3)`, [code, id, new Date(this.clock().getTime() + 7 * 24 * HOUR)]);
      return { id, code };
    });
  }

  async lobbyByCode(code: string) {
    const [row] = await this.db.query<{ game_id: string }>(
      `select i.game_id from invites i join games g on g.id = i.game_id where i.code = $1 and i.expires_at > $2 and g.status = 'lobby'`,
      [code.trim().toUpperCase(), this.clock()],
    );
    if (!row) throw new ApiError(404, 'invite.notFound', 'That invite is not valid any more.');
    return row.game_id;
  }

  /** An invite code is itself the key, so it skips the server password (Jacob asked for passwords on the public list). */
  async join(user: User, code: string, character: CharacterInput) {
    this.checkCharacter(character);
    return this.joinById(user, await this.lobbyByCode(code), character, null);
  }

  /** Joins a server from the public list; a password-protected one needs its password. */
  async joinPublic(user: User, gameId: string, character: CharacterInput, password: string) {
    this.checkCharacter(character);
    return this.joinById(user, gameId, character, String(password ?? ''));
  }

  /** Servers waiting for players, newest first. Never tells the password or the invite code. */
  async lobbies(user: User) {
    const rows = await this.db.query<{ id: string; name: string | null; config: GameConfig; max_players: number; players: number; host: string; host_char: { race?: string; profession?: string; look?: unknown } | null; protected: boolean; joined: boolean; created_at: Date }>(
      `select g.id, g.name, g.config, g.max_players, g.created_at,
              (select count(*)::int from game_players p where p.game_id = g.id) as players,
              (select display_name from users u where u.id = g.created_by) as host,
              (select p.character from game_players p where p.game_id = g.id and p.user_id = g.created_by) as host_char,
              (g.password_hash is not null) as protected,
              exists (select 1 from game_players p where p.game_id = g.id and p.user_id = $1) as joined
         from games g where g.status = 'lobby' and g.created_at > $2
        order by g.created_at desc limit 50`,
      [user.id, new Date(this.clock().getTime() - 7 * 24 * HOUR)],
    );
    // A shared journey is only for the host's Nakama (Jacob, 2026-12-21): it is not on the public list.
    return rows.filter((r) => (r.joined || r.players < r.max_players) && (r.joined || !r.config.journey)).map((r) => ({
      id: r.id, name: r.name, config: r.config, maxPlayers: r.max_players, players: r.players, host: r.host, hostRace: r.host_char?.race, hostProfession: r.host_char?.profession, hostLook: r.host_char?.look, hasPassword: r.protected, joined: r.joined,
    }));
  }

  /** Checks a server password before the player picks a hero. */
  async checkPassword(gameId: string, password: string) {
    const [game] = await this.db.query<GameRow>(`select * from games where id = $1`, [gameId]);
    if (!game || game.status !== 'lobby') throw new ApiError(404, 'lobby.notFound', 'That server is not waiting for players any more.');
    if (game.password_hash && !passwordMatches(password, game.password_hash)) throw new ApiError(403, 'lobby.password', 'Wrong password.');
  }

  /** A player says they are ready (or not) to start. The host starts the game once everyone is. */
  async setReady(user: User, gameId: string, ready: boolean) {
    const [game] = await this.db.query<GameRow>(`select * from games where id = $1`, [gameId]);
    if (!game) throw new ApiError(404, 'game.notFound', 'No such game.');
    if (game.status !== 'lobby') throw new ApiError(409, 'lobby.closed', 'This game has already started.');
    const [me] = await this.db.query(`select 1 from game_players where game_id = $1 and user_id = $2`, [gameId, user.id]);
    if (!me) throw new ApiError(403, 'game.notPlayer', 'You are not in this game.');
    await this.db.query(`update game_players set ready = $3 where game_id = $1 and user_id = $2`, [gameId, user.id, !!ready]);
  }

  private async joinById(user: User, gameId: string, character: CharacterInput, password: string | null) {
    return this.db.tx(async (tx) => {
      const [game] = await tx.query<GameRow>(`select * from games where id = $1 for update`, [gameId]);
      if (!game || game.status !== 'lobby') throw new ApiError(409, 'lobby.closed', 'This game has already started.');
      if (password !== null && game.password_hash && !passwordMatches(password, game.password_hash)) throw new ApiError(403, 'lobby.password', 'Wrong password.');
      const players = await tx.query<{ user_id: string }>(`select user_id from game_players where game_id = $1`, [gameId]);
      if (players.some((p) => p.user_id === user.id)) return { id: gameId };
      if (players.length >= game.max_players) throw new ApiError(409, 'lobby.full', 'This game is full.');
      if (game.config.journey) {
        const [link] = await tx.query(`select 1 from nakama n where n.status = 'accepted' and ((n.a = $1 and n.b = $2) or (n.a = $2 and n.b = $1))`, [game.created_by, user.id]);
        if (!link) throw new ApiError(403, 'lobby.nakamaOnly', 'This shared journey is only for the host\'s Nakama.');
      }
      if ((await this.openCount(tx, user.id)) >= MAX_OPEN_GAMES) throw new ApiError(409, 'slots.full', `You can have ${MAX_OPEN_GAMES} games at once.`);
      await this.checkHeroSlots(tx, character);
      await tx.query(`insert into game_players (game_id, user_id, seat, character) values ($1, $2, $3, $4)`, [gameId, user.id, players.length, character]);
      return { id: gameId };
    });
  }

  /** The host starts the game once at least 2 players are in. */
  async start(user: User, gameId: string) {
    const first = await this.db.tx(async (tx) => {
      const [game] = await tx.query<GameRow>(`select * from games where id = $1 for update`, [gameId]);
      if (!game) throw new ApiError(404, 'game.notFound', 'No such game.');
      if (game.created_by !== user.id) throw new ApiError(403, 'game.notHost', 'Only the host can start the game.');
      if (game.status !== 'lobby') throw new ApiError(409, 'lobby.closed', 'This game has already started.');
      const players = await tx.query<PlayerRow>(`select * from game_players where game_id = $1 order by seat`, [gameId]);
      // The host may start with at least 2 players even if the lobby is not full; everyone present must be ready (Jacob, 2026-12-19).
      if (players.length < 2) throw new ApiError(409, 'lobby.tooFew', 'At least 2 players are needed to start.');
      if (players.some((p) => p.user_id !== game.created_by && !p.ready)) throw new ApiError(409, 'lobby.notReady', 'Not everyone is ready yet.');
      // Keys game: heroes of players who are each other's Nakama gather Keys together; strangers are rivals (Jacob, 2026-12-23).
      const ids = players.map((p) => p.user_id);
      const links = await tx.query<{ a: string; b: string }>(`select a, b from nakama where status = 'accepted' and a = any($1::uuid[]) and b = any($1::uuid[])`, [ids]);
      const teams: string[][] = [];
      for (const id of ids) {
        const joined = teams.filter((t) => links.some((l) => (l.a === id && t.includes(l.b)) || (l.b === id && t.includes(l.a))));
        const merged = [id, ...joined.flat()];
        for (const t of joined) teams.splice(teams.indexOf(t), 1);
        teams.push(merged);
      }
      const state = createGame(game.seed, game.config, players.map((p) => ({ id: p.user_id, character: p.character })), teams);
      const now = this.clock();
      await tx.query(
        `update games set status = 'active', state = $2, version = $3, round = 1, turn_started_at = $4, turn_deadline_at = $5, updated_at = $4 where id = $1`,
        [gameId, state, state.version, now, new Date(now.getTime() + TURN_HOURS * HOUR)],
      );
      await tx.query(`delete from invites where game_id = $1`, [gameId]);
      return currentPlayer(state).id;
    });
    await this.notify(first, gameId).catch(() => {});
  }

  async list(user: User) {
    return this.db.query<{ id: string; mode: string; status: string; config: GameConfig; round: number; turn_deadline_at: Date | null; your_turn: boolean; players: number; hero: string; hero_id: string | null; hero_race: string | null; hero_profession: string | null; hero_look: unknown; name: string | null; created_at: Date; updated_at: Date }>(
      `select g.id, g.mode, g.status, g.config, g.round, g.turn_deadline_at, g.updated_at, g.created_at, g.name, p.character->>'name' as hero, p.character->>'heroId' as hero_id,
              p.character->>'race' as hero_race, p.character->>'profession' as hero_profession, p.character->'look' as hero_look,
              (g.status = 'active' and g.state->'turnOrder'->>(g.state->>'turnIndex')::int = p.user_id::text) as your_turn,
              (select count(*)::int from game_players x where x.game_id = g.id) as players
         from games g join game_players p on p.game_id = g.id
        where p.user_id = $1 and p.status <> 'left' and g.status <> 'abandoned'
        order by g.updated_at desc limit 20`,
      [user.id],
    );
  }

  async get(user: User, gameId: string) {
    const [game] = await this.db.query<GameRow>(`select * from games where id = $1`, [gameId]);
    if (!game) throw new ApiError(404, 'game.notFound', 'No such game.');
    const players = await this.db.query<PlayerRow>(
      `select p.*, u.display_name from game_players p join users u on u.id = p.user_id where p.game_id = $1 order by p.seat`,
      [gameId],
    );
    if (!players.some((p) => p.user_id === user.id && p.status !== 'left')) throw new ApiError(403, 'game.notPlayer', 'You are not in this game.');
    const [invite] = game.status === 'lobby' ? await this.db.query<{ code: string }>(`select code from invites where game_id = $1`, [gameId]) : [];
    const chat = await this.chat(user.id, gameId);
    // Nakama in this game stay visible on the map, with their route (Jacob, 2026-12-11).
    const nakama = (await this.db.query<{ other: string }>(
      `select case when n.a = $1 then n.b else n.a end as other from nakama n
        where n.status = 'accepted' and (n.a = $1 or n.b = $1)`, [user.id])).map((r) => r.other).filter((id) => players.some((p) => p.user_id === id));
    // Where each hero of a finished game landed, for the shared ending (Jacob, 2026-12-21).
    const arrivals: Record<string, { territory: string; location: string }> = {};
    if (game.state && (game.state.winner || game.state.ended)) {
      for (const p of game.state.players) {
        if (!p.character.heroId) continue;
        const [row] = await this.db.query<{ a: { game: string; territory: string; location: string } | string | null }>(
          `select data->'world'->'arrival' as a from heroes where id::text = $1 and user_id = $2`, [p.character.heroId, p.id]);
        const a = typeof row?.a === 'string' ? JSON.parse(row.a) : row?.a;
        if (a && a.game === gameId) arrivals[p.id] = { territory: a.territory, location: a.location };
      }
    }
    return {
      id: game.id, mode: game.mode, status: game.status, config: game.config, maxPlayers: game.max_players,
      name: game.name, hasPassword: !!game.password_hash, host: game.created_by, deadline: game.turn_deadline_at, invite: invite?.code ?? null, state: game.state,
      players: players.map((p) => ({ userId: p.user_id, name: p.display_name, seat: p.seat, status: p.status, hero: p.character.name, race: p.character.race, ready: p.user_id === game.created_by || p.ready })),
      chat,
      nakama,
      arrivals,
    };
  }

  /** The chat alone, for a player whose turn it is (the board is theirs, the others may still talk). */
  async chatFor(user: User, gameId: string) {
    const [p] = await this.db.query(`select 1 from game_players where game_id::text = $1 and user_id = $2`, [gameId, user.id]);
    if (!p) throw new ApiError(403, 'game.notPlayer', 'You are not in this game.');
    return this.chat(user.id, gameId);
  }

  /** In-game chat the player wrote or was told (newest 50, oldest first). */
  private async chat(userId: string, gameId: string) {
    const rows = await this.db.query<{ id: string; from_id: string; to_ids: string[]; cell: number; round: number; body: string; created_at: Date }>(
      `select * from (select id, from_id, to_ids, cell, round, body, created_at from game_chat
         where game_id = $1 and (from_id = $2 or $3 = any(to_ids)) order by created_at desc limit 50) c order by created_at`, [gameId, userId, userId]);
    return rows.map((r) => ({ id: r.id, from: r.from_id, to: r.to_ids, cell: r.cell, round: r.round, body: r.body, at: new Date(r.created_at).toISOString() }));
  }

  /**
   * In a game heroes talk only while they stand on one fragment (Jacob, 2026-12-11); it works in any turn,
   * so the others see it at once. Only the heroes there now hear it.
   */
  async say(user: User, gameId: string, body: string, to?: string) {
    const text = String(body ?? '').trim().slice(0, 300);
    if (!text) throw new ApiError(422, 'message.empty', 'Write something first.');
    const [game] = await this.db.query<GameRow>(`select * from games where id = $1`, [gameId]);
    if (!game || game.status !== 'active' || !game.state) throw new ApiError(409, 'game.notActive', 'This game is not running.');
    const me = game.state.players.find((p) => p.id === user.id);
    if (!me) throw new ApiError(403, 'game.notPlayer', 'You are not in this game.');
    const here = companionsHere(game.state, user.id).map((p) => p.id);
    if (!here.length) throw new ApiError(422, 'chat.alone', 'You can talk only with a hero on your fragment.');
    // A private line (Jacob, 2026-12-21): only to one hero standing here; without `to` everyone here hears it.
    if (to && !here.includes(to)) throw new ApiError(422, 'chat.alone', 'You can talk only with a hero on your fragment.');
    const hear = to ? [to] : here;
    const id = randomUUID();
    const at = this.clock();
    await this.db.query(`insert into game_chat (id, game_id, from_id, to_ids, cell, round, body, created_at) values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, gameId, user.id, hear, me.position, game.state.round, text, at]);
    return { id, from: user.id, to: hear, cell: me.position, round: game.state.round, body: text, at: at.toISOString() };
  }

  /** Plays one action for the signed-in player, saving it with the version check. */
  async act(user: User, gameId: string, version: number, action: Action) {
    const result = await this.db.tx(async (tx) => {
      const [game] = await tx.query<GameRow>(`select * from games where id = $1 for update`, [gameId]);
      if (!game) throw new ApiError(404, 'game.notFound', 'No such game.');
      if (game.status !== 'active' || !game.state) throw new ApiError(409, 'game.notActive', 'This game is not running.');
      // Optimistic concurrency: a stale or repeated submit is refused instead of applied twice.
      if (version !== game.version) throw new ApiError(409, 'game.stale', 'The game moved on; reload it.');
      let next: GameState;
      try {
        next = applyAction(game.state, user.id, action);
      } catch (e) {
        if (e instanceof EngineError) throw new ApiError(422, e.code, e.message);
        throw e;
      }
      const entries = newEntries(game.state, next);
      await tx.query(`insert into actions (game_id, seq, user_id, round, action, log) values ($1, $2, $3, $4, $5, $6)`, [gameId, next.version, user.id, game.state.round, action, entries]);
      const turnPassed = entries.some((e) => e.type === 'turnEnded');
      // A joint fight or a duel passes the move between heroes without ending the turn (Jacob, 2026-12-12); so does the duel's loot.
      const movePassed = entries.some((e) => e.type === 'jointTurn' || e.type === 'jointEnded' || e.type === 'looted');
      if (turnPassed) next = await this.finishTurn(tx, game, next, user.id, false);
      await this.save(tx, game, next, turnPassed || movePassed);
      // Career goals: the hero keeps this game's latest share of them.
      const me = next.players.find((p) => p.id === user.id);
      if (me?.character.heroId) {
        await tx.query(
          `update heroes set data = data || jsonb_build_object('career', coalesce(data->'career', '{}'::jsonb) || jsonb_build_object($3::text, $4::text::jsonb))
            where id::text = $1 and user_id = $2`,
          [me.character.heroId, user.id, gameId, JSON.stringify(careerOf(me))],
        );
        // The hero journal: this game's entries join the hero's, with the latest Inspiration and vow (Jacob, 2026-11-27).
        const share = journalShare(me);
        const before = game.state.players.find((p) => p.id === user.id);
        if (share && JSON.stringify(share) !== JSON.stringify(before ? journalShare(before) : null)) {
          const [row] = await tx.query<{ journal: HeroJournal | string | null }>(
            `select data->'journal' as journal from heroes where id::text = $1 and user_id = $2`, [me.character.heroId, user.id]);
          const kept = typeof row?.journal === 'string' ? (JSON.parse(row.journal) as HeroJournal) : row?.journal ?? undefined;
          await tx.query(
            `update heroes set data = data || jsonb_build_object('journal', $3::text::jsonb) where id::text = $1 and user_id = $2`,
            [me.character.heroId, user.id, JSON.stringify(withJournal(kept, share))],
          );
        }
      }
      // The hero's development (XP, gold, items) is written only when the game ends (Jacob, 2026-12-21), so nothing
      // leaks between games played at the same time; then the game adds what it earned since its start to the hero's
      // own record, so games played at once all count. A game begun before this rule has no start record: it replaces the
      // hero's record when it took the hero at least as far (the old rule).
      const finishing = (next.winner || next.ended) && !(game.state.winner || game.state.ended);
      if (finishing) {
        for (const p of next.players) {
          if (!p.character.heroId) continue;
          const [row] = await tx.query<{ growth: HeroGrowth | string | null }>(
            `select data->'growth' as growth from heroes where id::text = $1 and user_id = $2 for update`, [p.character.heroId, p.id]);
          if (!row) continue;
          const kept = typeof row.growth === 'string' ? (JSON.parse(row.growth) as HeroGrowth) : row.growth ?? undefined;
          const end = growthOf(p.character, p.inventory);
          const merged = p.startGrowth ? addGameGrowth(kept, p.startGrowth, end) : withGrowth(kept, end);
          await tx.query(`update heroes set data = data || jsonb_build_object('growth', $3::text::jsonb) where id::text = $1 and user_id = $2`,
            [p.character.heroId, p.id, JSON.stringify(merged)]);
        }
      }
      // Hero badges (Jacob, 2026-11-28): every hero in the game, since finishing a game counts for all of them.
      for (const p of next.players) {
        if (!p.character.heroId) continue;
        const share = badgeShare(p);
        const before = game.state.players.find((x) => x.id === p.id);
        if (!share || JSON.stringify(share) === JSON.stringify(before ? badgeShare(before) : null)) continue;
        const [row] = await tx.query<{ badges: HeroBadges | string | null }>(
          `select data->'badges' as badges from heroes where id::text = $1 and user_id = $2`, [p.character.heroId, p.id]);
        const kept = typeof row?.badges === 'string' ? (JSON.parse(row.badges) as HeroBadges) : row?.badges ?? undefined;
        await tx.query(
          `update heroes set data = data || jsonb_build_object('badges', $3::text::jsonb) where id::text = $1 and user_id = $2`,
          [p.character.heroId, p.id, JSON.stringify(withBadges(kept, gameId, share, this.clock().toISOString()))],
        );
      }
      // The fixed world (Jacob, 2026-11-28): when a game ends, heroes land in the fixed world. A group that finishes
      // together (a party) lands in one place; a hero who finishes games within 24 hours lands in the same place each time (2026-12-21).
      if (finishing) {
        const at = this.clock().toISOString();
        for (const group of finishGroups(next)) {
          const rows: { p: GameState['players'][number]; kept: HeroWorld | undefined }[] = [];
          for (const id of group.ids) {
            const p = next.players.find((x) => x.id === id)!;
            if (!p.character.heroId) continue;
            const [row] = await tx.query<{ world: HeroWorld | string | null }>(
              `select data->'world' as world from heroes where id::text = $1 and user_id = $2`, [p.character.heroId, p.id]);
            if (!row) continue;
            rows.push({ p, kept: typeof row.world === 'string' ? (JSON.parse(row.world) as HeroWorld) : row.world ?? undefined });
          }
          const spot = groupLanding(rows.map((r) => r.kept ? worldOf({ race: r.p.character.race, id: r.p.character.heroId, world: r.kept }) : undefined), gameId, `${gameId}:${group.key}`, at);
          for (const { p, kept } of rows) {
            const world = landAfterGame(worldOf({ race: p.character.race, id: p.character.heroId, world: kept }), gameId, p.character.heroId, { spot });
            await tx.query(`update heroes set data = data || jsonb_build_object('world', $3::text::jsonb) where id::text = $1 and user_id = $2`,
              [p.character.heroId, p.id, JSON.stringify(world)]);
          }
        }
      }
      return { state: next, entries, nextPlayer: (turnPassed || movePassed) && game.mode === 'multi' ? currentPlayer(next).id : null };
    });
    if (result.nextPlayer && result.nextPlayer !== user.id) await this.notify(result.nextPlayer, gameId).catch(() => {});
    return { state: result.state, entries: result.entries };
  }

  /** Quick-reply rewards and missed-turn bookkeeping when a multiplayer turn ends. */
  private async finishTurn(tx: Db, game: GameRow, state: GameState, userId: string, timedOut: boolean): Promise<GameState> {
    if (game.mode !== 'multi') return state;
    if (timedOut) {
      await tx.query(
        `update game_players set missed_turns = missed_turns + 1,
                status = case when status = 'left' then status when missed_turns + 1 >= $3 then 'inactive' else status end
          where game_id = $1 and user_id = $2`,
        [game.id, userId, MAX_MISSED_TURNS],
      );
      return state;
    }
    await tx.query(`update game_players set missed_turns = 0, status = case when status = 'left' then status else 'active' end where game_id = $1 and user_id = $2`, [game.id, userId]);
    const elapsed = game.turn_started_at ? this.clock().getTime() - new Date(game.turn_started_at).getTime() : Infinity;
    const reward = QUICK_REWARDS.find((r) => elapsed <= r.hours * HOUR);
    if (!reward) return state;
    const [row] = await tx.query(
      `insert into rewards (game_id, user_id, round, kind, value) values ($1, $2, $3, $4, $5) on conflict do nothing returning kind`,
      [game.id, userId, game.state!.round, reward.kind, reward.xp],
    );
    if (!row) return state;
    const next = grantXp(state, userId, reward.xp);
    // Kept with the actions, so the game can be rebuilt exactly from its seed and this list (see replay.ts).
    await tx.query(`insert into actions (game_id, seq, user_id, round, action, log) values ($1, $2, $3, $4, $5, $6)`,
      [game.id, next.version, userId, game.state!.round, { type: 'reward', kind: reward.kind, xp: reward.xp }, newEntries(state, next)]);
    return next;
  }

  private async save(tx: Db, game: GameRow, state: GameState, turnPassed: boolean) {
    const now = this.clock();
    let started = game.turn_started_at;
    let deadline = game.turn_deadline_at;
    if (turnPassed) {
      started = now;
      deadline = null;
      if (game.mode === 'multi') {
        const [next] = await tx.query<{ status: string }>(`select status from game_players where game_id = $1 and user_id = $2`, [game.id, currentPlayer(state).id]);
        // An inactive player's turn ends almost at once, so the others keep playing; a move in a joint fight has 2 hours.
        const hours = state.joint ? jointHours(state) : state.loot ? JOINT_MOVE_HOURS : TURN_HOURS;
        deadline = new Date(now.getTime() + (next && next.status !== 'active' ? 60_000 : hours * HOUR));
      }
    }
    const status = state.winner || state.ended ? 'finished' : game.status;
    await tx.query(
      `update games set state = $2, version = $3, round = $4, status = $5, turn_started_at = $6, turn_deadline_at = $7, updated_at = $8 where id = $1`,
      [game.id, state, state.version, state.round, status, started, status === 'finished' ? null : deadline, now],
    );
    if (state.winner) {
      // A team mode is won by every hero together (Jacob, 2026-12-12).
      if (state.teamWin) await tx.query(`update game_players set placement = case when $2::uuid[] is null or user_id = any($2::uuid[]) then 1 else 2 end where game_id = $1`, [game.id, state.winners ?? null]);
      else await tx.query(`update game_players set placement = case when user_id = $2 then 1 else 2 end where game_id = $1`, [game.id, state.winner]);
    }
  }

  /** Ends every multiplayer turn whose deadline passed. Returns how many were ended. */
  async sweepDeadlines(): Promise<number> {
    let ended = 0;
    for (;;) {
      const done = await this.db.tx(async (tx) => {
        const [game] = await tx.query<GameRow>(
          `select * from games where status = 'active' and turn_deadline_at is not null and turn_deadline_at <= $1
            order by turn_deadline_at limit 1 for update skip locked`,
          [this.clock()],
        );
        if (!game || !game.state) return null;
        const userId = currentPlayer(game.state).id;
        const inFight = !!(game.state.joint || game.state.loot);
        let next = timeoutTurn(game.state);
        await tx.query(`insert into actions (game_id, seq, user_id, round, action, log) values ($1, $2, $3, $4, $5, $6)`, [game.id, next.version, null, game.state.round, { type: 'timeout' }, newEntries(game.state, next) as LogEntry[]]);
        // A missed move in a joint fight is not a missed turn: the hero only defended themselves.
        if (!inFight) next = await this.finishTurn(tx, game, next, userId, true);
        await this.save(tx, game, next, true);
        return { gameId: game.id, nextPlayer: currentPlayer(next).id };
      });
      if (!done) return ended;
      ended++;
      await this.notify(done.nextPlayer, done.gameId).catch(() => {});
    }
  }

  /** Leaves or gives up a game: solo games are closed; in multiplayer anyone may leave (Jacob, 2026-12-22). */
  async abandon(user: User, gameId: string) {
    await this.db.tx(async (tx) => {
      const [game] = await tx.query<GameRow>(`select * from games where id = $1 for update`, [gameId]);
      if (!game) throw new ApiError(404, 'game.notFound', 'No such game.');
      if (game.mode === 'solo') {
        if (game.created_by !== user.id) throw new ApiError(403, 'game.notPlayer', 'You are not in this game.');
        await tx.query(`update games set status = 'abandoned', turn_deadline_at = null where id = $1`, [gameId]);
        return;
      }
      const [me] = await tx.query<{ status: string }>(`select status from game_players where game_id = $1 and user_id = $2`, [gameId, user.id]);
      if (!me || me.status === 'left') throw new ApiError(403, 'game.notPlayer', 'You are not in this game.');
      if (game.status === 'finished' || game.status === 'abandoned') return;
      await tx.query(`update game_players set status = 'left' where game_id = $1 and user_id = $2`, [gameId, user.id]);
      if (game.status === 'lobby') await tx.query(`delete from game_players where game_id = $1 and user_id = $2`, [gameId, user.id]);
      const rest = await tx.query<{ user_id: string }>(`select user_id from game_players where game_id = $1 and status <> 'left' order by seat`, [gameId]);
      if (!rest.length) {
        await tx.query(`update games set status = 'abandoned', turn_deadline_at = null where id = $1`, [gameId]);
      } else if (game.status === 'lobby' && game.created_by === user.id) {
        // The server stays open: the next player becomes its host.
        await tx.query(`update games set created_by = $2 where id = $1`, [gameId, rest[0]!.user_id]);
      } else if (game.status === 'active' && game.state && currentPlayer(game.state).id === user.id) {
        // It was their turn: pass it on within a minute instead of making the others wait.
        await tx.query(`update games set turn_deadline_at = $2 where id = $1`, [gameId, new Date(this.clock().getTime() + 60_000)]);
      }
    });
  }
}
