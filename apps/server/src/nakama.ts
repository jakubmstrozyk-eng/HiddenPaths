import { randomInt, randomUUID } from 'node:crypto';
import { heroData } from './herodata';
import type { Mailer, User } from './auth';
import type { Db } from './db';
import { ApiError } from './games';

/**
 * Nakama: players who agreed to be companions (Jacob, 2026-12-11). Outside a game a player writes only to
 * their Nakama, sees whether they are about, their heroes' levels and how many games they play, and can
 * ask them to a new game together. Adding someone needs their consent.
 */

/** Seen within this many minutes counts as "here now". */
export const ACTIVE_MINUTES = 10;
export const MESSAGE_MAX = 500;
const MINUTE = 60_000;
/** No 0/O or 1/I, so a code read aloud is not mistaken. */
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface NakamaHero { name: string; level: number; race: string; profession: string; mode: string }
export interface NakamaEntry {
  userId: string;
  name: string;
  lastSeen: string | null;
  active: boolean;
  heroes: NakamaHero[];
  games: number;
  unread: number;
}
/** One Key won this week by someone of the group: a Key moment won, or taken in a duel (`duel`). */
export interface WeekKey { userId: string; card: number; at: string; duel?: boolean }
/**
 * The weekly expedition of a player and their Nakama (Jacob, 2026-12-14). The goal is not fixed: it is half of
 * every Key moment in the Keys games the group played this week (at least WEEK_MIN_GOAL), so more games and bigger
 * maps ask for more. Progress counts the Keys won by the group; the board ranks the group by Keys and duels won.
 */
export interface NakamaWeek {
  start: string;
  end: string;
  goal: number;
  found: number;
  games: number;
  keys: WeekKey[];
  board: { userId: string; name: string; keys: number; duels: number; me: boolean }[];
}
export const WEEK_MIN_GOAL = 3;

/** Monday 00:00 UTC of the week of this moment. */
export function weekStart(at: Date): Date {
  const d = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d;
}

export interface NakamaMessage { id: string; from: string; kind: 'text' | 'invite'; body: string; gameId: string | null; at: string }

const pair = (x: string, y: string): [string, string] => (x < y ? [x, y] : [y, x]);
const json = <T>(v: T | string): T => (typeof v === 'string' ? (JSON.parse(v) as T) : v);

export class Nakama {
  constructor(private db: Db, private clock: () => Date, private mail: Mailer, private appUrl: string) {}

  /** Marks the player as seen, at most once a minute. */
  async seen(userId: string) {
    const now = this.clock();
    await this.db.query(`update users set last_seen_at = $2 where id = $1 and (last_seen_at is null or last_seen_at < $3)`, [userId, now, new Date(now.getTime() - MINUTE)]);
  }

  /** The player's own code that others type to ask them to be Nakama; made on first use. */
  async code(user: User): Promise<string> {
    const [row] = await this.db.query<{ nakama_code: string | null }>(`select nakama_code from users where id = $1`, [user.id]);
    if (row?.nakama_code) return row.nakama_code;
    for (let tries = 0; tries < 10; tries++) {
      const code = Array.from({ length: 6 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');
      const [set] = await this.db.query<{ nakama_code: string }>(
        `update users set nakama_code = $2 where id = $1 and nakama_code is null and not exists (select 1 from users where nakama_code = $2) returning nakama_code`, [user.id, code]);
      if (set) return set.nakama_code;
      const [again] = await this.db.query<{ nakama_code: string | null }>(`select nakama_code from users where id = $1`, [user.id]);
      if (again?.nakama_code) return again.nakama_code;
    }
    throw new ApiError(500, 'nakama.code', 'Could not make a code; try again.');
  }

  private async link(x: string, y: string) {
    const [a, b] = pair(x, y);
    const [row] = await this.db.query<{ requested_by: string; status: 'pending' | 'accepted' }>(`select requested_by, status from nakama where a = $1 and b = $2`, [a, b]);
    return row ?? null;
  }

  private async mustBeNakama(user: User, other: string) {
    const l = await this.link(user.id, other);
    if (l?.status !== 'accepted') throw new ApiError(403, 'nakama.not', 'You can write only to your Nakama.');
  }

  /** Asks someone to be Nakama, by their code or (for a player met in a game) by id. Asking back accepts. */
  async request(user: User, by: { code?: string; userId?: string; name?: string }) {
    let other: string | undefined;
    if (by.name) {
      // A name is found as typed (any case); when several players share it, ask for their code instead.
      const rows = await this.db.query<{ id: string }>(`select id from users where lower(display_name) = lower($1) and display_name <> '' limit 2`, [String(by.name).trim()]);
      if (!rows.length) throw new ApiError(404, 'nakama.name', 'No player has that name.');
      if (rows.length > 1) throw new ApiError(409, 'nakama.ambiguous', 'Several players have that name. Ask for their code.');
      other = rows[0]!.id;
    } else if (by.code) {
      const [row] = await this.db.query<{ id: string }>(`select id from users where nakama_code = $1`, [String(by.code).trim().toUpperCase()]);
      other = row?.id;
      if (!other) throw new ApiError(404, 'nakama.code', 'No player has that code.');
    } else if (by.userId) {
      const [met] = await this.db.query<{ n: number }>(
        `select count(*)::int as n from game_players p join game_players q on q.game_id = p.game_id where p.user_id = $1 and q.user_id::text = $2`, [user.id, by.userId]);
      if (!met?.n) throw new ApiError(404, 'nakama.unknown', 'Add players by their code, or ones you have played with.');
      other = by.userId;
    }
    if (!other) throw new ApiError(422, 'nakama.who', 'Give a name or a code.');
    if (other === user.id) throw new ApiError(422, 'nakama.self', 'That is your own code.');
    const l = await this.link(user.id, other);
    const [a, b] = pair(user.id, other);
    if (!l) {
      await this.db.query(`insert into nakama (a, b, requested_by, status, created_at) values ($1, $2, $3, 'pending', $4) on conflict do nothing`, [a, b, user.id, this.clock()]);
      return { status: 'pending' as const };
    }
    if (l.status === 'pending' && l.requested_by !== user.id) {
      await this.db.query(`update nakama set status = 'accepted' where a = $1 and b = $2`, [a, b]);
      return { status: 'accepted' as const };
    }
    return { status: l.status };
  }

  async accept(user: User, other: string) {
    const l = await this.link(user.id, other);
    if (!l || l.status !== 'pending' || l.requested_by === user.id) throw new ApiError(404, 'nakama.noRequest', 'No such request.');
    const [a, b] = pair(user.id, other);
    await this.db.query(`update nakama set status = 'accepted' where a = $1 and b = $2`, [a, b]);
  }

  /** Declines a request, takes one back, or ends a Nakama bond. */
  async remove(user: User, other: string) {
    const [a, b] = pair(user.id, other);
    await this.db.query(`delete from nakama where a = $1 and b = $2`, [a, b]);
  }

  async list(user: User) {
    const now = this.clock().getTime();
    const links = await this.db.query<{ other: string; requested_by: string; status: string; name: string; last_seen_at: Date | null }>(
      `select case when n.a = $1 then n.b else n.a end as other, n.requested_by, n.status, u.display_name as name, u.last_seen_at
         from nakama n join users u on u.id = case when n.a = $1 then n.b else n.a end
        where n.a = $1 or n.b = $1 order by u.display_name`, [user.id]);
    const friends = links.filter((l) => l.status === 'accepted').map((l) => l.other);
    const heroes = friends.length
      ? await this.db.query<{ user_id: string; data: unknown }>(`select user_id, data from heroes where user_id = any($1::uuid[]) order by created_at`, [friends])
      : [];
    const games = friends.length
      ? await this.db.query<{ user_id: string; n: number }>(
        `select p.user_id, count(*)::int as n from game_players p join games g on g.id = p.game_id
          where p.user_id = any($1::uuid[]) and p.status <> 'left' and g.status in ('lobby', 'active') group by p.user_id`, [friends])
      : [];
    const unread = await this.db.query<{ from_id: string; n: number }>(
      `select from_id, count(*)::int as n from messages where to_id = $1 and read_at is null group by from_id`, [user.id]);
    const entry = (l: (typeof links)[number]): NakamaEntry => {
      const seen = l.last_seen_at ? new Date(l.last_seen_at) : null;
      return {
        userId: l.other,
        name: l.name,
        lastSeen: seen?.toISOString() ?? null,
        active: !!seen && now - seen.getTime() <= ACTIVE_MINUTES * MINUTE,
        heroes: heroes.filter((h) => h.user_id === l.other).map((h) => {
          const d = heroData(h.data) as { name: string; race: string; profession: string; mode: string; growth?: { level: number } };
          return { name: d.name, level: d.growth?.level ?? 1, race: d.race, profession: d.profession, mode: d.mode };
        }),
        games: games.find((g) => g.user_id === l.other)?.n ?? 0,
        unread: unread.find((u) => u.from_id === l.other)?.n ?? 0,
      };
    };
    // Players met in games who are not linked yet, to add with one tap.
    const met = await this.db.query<{ id: string; name: string }>(
      `select distinct u.id, u.display_name as name from game_players p join game_players q on q.game_id = p.game_id join users u on u.id = q.user_id
        where p.user_id = $1 and q.user_id <> $1
          and not exists (select 1 from nakama n where (n.a = $1 and n.b = u.id) or (n.b = $1 and n.a = u.id))
        limit 10`, [user.id]);
    return {
      code: await this.code(user),
      nakama: links.filter((l) => l.status === 'accepted').map(entry),
      incoming: links.filter((l) => l.status === 'pending' && l.requested_by !== user.id).map((l) => ({ userId: l.other, name: l.name })),
      outgoing: links.filter((l) => l.status === 'pending' && l.requested_by === user.id).map((l) => ({ userId: l.other, name: l.name })),
      met: met.map((m) => ({ userId: m.id, name: m.name })),
    };
  }

  /** This week's expedition of the player and their Nakama: goal, progress, the Keys' chapter and the board. */
  async week(user: User): Promise<NakamaWeek> {
    const start = weekStart(this.clock());
    const end = new Date(start.getTime() + 7 * 24 * 60 * MINUTE);
    const people = await this.db.query<{ id: string; name: string }>(
      `select u.id, u.display_name as name from users u where u.id = $1
        or exists (select 1 from nakama n where n.status = 'accepted' and ((n.a = $1 and n.b = u.id) or (n.b = $1 and n.a = u.id)))`, [user.id]);
    const ids = people.map((p) => p.id);
    // Keys games of the group with any move this week.
    const games = await this.db.query<{ id: string; state: unknown }>(
      `select g.id, g.state from games g where g.config->>'winMode' in ('keys', 'keyHunt') and g.state is not null
          and exists (select 1 from game_players p where p.game_id = g.id and p.user_id = any($1::uuid[]))
          and exists (select 1 from actions a where a.game_id = g.id and a.created_at >= $2 and a.created_at < $3)`, [ids, start, end]);
    type Cells = { mode?: { keys?: { cells: Record<string, number> } } };
    const cellsOf = new Map(games.map((g) => [g.id, json<Cells>(g.state as string).mode?.keys?.cells ?? {}]));
    const total = [...cellsOf.values()].reduce((n, c) => n + Math.ceil(Object.keys(c).length / 2), 0);
    const steps = games.length
      ? await this.db.query<{ game_id: string; log: unknown; created_at: Date }>(
        `select a.game_id, a.log, a.created_at from actions a where a.game_id = any($1::uuid[]) and a.created_at >= $2 and a.created_at < $3
            and (a.log @> '[{"type":"mode","what":"key"}]'::jsonb or a.log @> '[{"type":"duelWon"}]'::jsonb) order by a.created_at`,
        [games.map((g) => g.id), start, end])
      : [];
    const keys: WeekKey[] = [];
    const duels: Record<string, number> = {};
    for (const step of steps) {
      for (const e of json<{ type: string; what?: string; player: string; loser?: string; card?: number; cell?: number }[]>(step.log as string)) {
        const at = new Date(step.created_at).toISOString();
        if (e.type === 'mode' && e.what === 'key' && e.card !== undefined && ids.includes(e.player)) keys.push({ userId: e.player, card: e.card, at });
        if (e.type === 'duelWon' && ids.includes(e.player)) {
          duels[e.player] = (duels[e.player] ?? 0) + 1;
          const card = e.cell !== undefined ? cellsOf.get(step.game_id)?.[String(e.cell)] : undefined;
          // A Key taken from someone of the group only changes hands inside it: not counted twice.
          if (card !== undefined && !ids.includes(e.loser ?? '')) keys.push({ userId: e.player, card, at, duel: true });
        }
      }
    }
    const count = (id: string) => keys.filter((k) => k.userId === id).length;
    return {
      start: start.toISOString(), end: end.toISOString(),
      goal: Math.max(WEEK_MIN_GOAL, total), found: keys.length, games: games.length, keys,
      board: people.map((p) => ({ userId: p.id, name: p.name, keys: count(p.id), duels: duels[p.id] ?? 0, me: p.id === user.id }))
        .sort((a, b) => b.keys - a.keys || b.duels - a.duels || a.name.localeCompare(b.name)),
    };
  }

  /** The latest messages with one Nakama, oldest first; theirs are marked read. */
  async messages(user: User, other: string): Promise<NakamaMessage[]> {
    await this.mustBeNakama(user, other);
    const rows = await this.db.query<{ id: string; from_id: string; kind: 'text' | 'invite'; body: string; game_id: string | null; created_at: Date }>(
      `select * from (select id, from_id, kind, body, game_id, created_at from messages
         where (from_id = $1 and to_id = $2) or (from_id = $2 and to_id = $1) order by created_at desc limit 100) m order by created_at`, [user.id, other]);
    await this.db.query(`update messages set read_at = $3 where to_id = $1 and from_id = $2 and read_at is null`, [user.id, other, this.clock()]);
    return rows.map((r) => ({ id: r.id, from: r.from_id, kind: r.kind, body: r.body, gameId: r.game_id, at: new Date(r.created_at).toISOString() }));
  }

  async send(user: User, other: string, body: string): Promise<NakamaMessage> {
    await this.mustBeNakama(user, other);
    const text = String(body ?? '').trim().slice(0, MESSAGE_MAX);
    if (!text) throw new ApiError(422, 'message.empty', 'Write something first.');
    return this.insert(user.id, other, 'text', text, null);
  }

  /** Asks a Nakama to a lobby the player is in: an invite message in the app and an email with the join link. */
  async invite(user: User, other: string, gameId: string): Promise<NakamaMessage> {
    await this.mustBeNakama(user, other);
    const [lobby] = await this.db.query<{ code: string }>(
      `select i.code from invites i join games g on g.id = i.game_id join game_players p on p.game_id = g.id
        where g.id::text = $1 and g.status = 'lobby' and p.user_id = $2`, [gameId, user.id]);
    if (!lobby) throw new ApiError(404, 'nakama.lobby', 'Invite to a game that is still waiting for players.');
    const msg = await this.insert(user.id, other, 'invite', lobby.code, gameId);
    const [to] = await this.db.query<{ email: string; locale: string }>(`select email, locale from users where id = $1`, [other]);
    if (to) {
      const pl = to.locale === 'pl';
      const name = user.display_name || (pl ? 'Twój Nakama' : 'Your Nakama');
      const link = `${this.appUrl.replace(/\/$/, '')}/?join=${lobby.code}`;
      await this.mail(to.email,
        pl ? `${name} zaprasza Cię do wspólnej gry` : `${name} asks you to a game together`,
        `<p>${pl ? `${name} zaprasza Cię do nowej gry w Hidden Paths.` : `${name} asks you to a new game of Hidden Paths.`}</p><p><a href="${link}">${pl ? 'Dołącz' : 'Join'}</a></p>`,
        `${pl ? 'Dołącz' : 'Join'}: ${link}`).catch(() => {});
    }
    return msg;
  }

  private async insert(from: string, to: string, kind: 'text' | 'invite', body: string, gameId: string | null): Promise<NakamaMessage> {
    const id = randomUUID();
    const at = this.clock();
    await this.db.query(`insert into messages (id, from_id, to_id, kind, body, game_id, created_at) values ($1, $2, $3, $4, $5, $6, $7)`, [id, from, to, kind, body, gameId, at]);
    return { id, from, kind, body, gameId, at: at.toISOString() };
  }
}
