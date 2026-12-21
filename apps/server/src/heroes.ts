import { randomUUID } from 'node:crypto';
import { EngineError, applyWorld, dailyDone, isDailySeed, chooseTitle, heroCharacter, heroFits, validateHero, worldAttributes, worldOf, type CharacterInput, type Hero, type HeroWorld, type NewHero, type WorldAction } from '@hp/engine';
import type { User } from './auth';
import type { Db } from './db';
import { ApiError } from './games';

/** A player may keep this many heroes. */
export const MAX_HEROES = 24;

/** Heroes kept on the server, so a player finds them on any device. */
export class Heroes {
  constructor(private db: Db, private clock: () => Date) {}

  /**
   * A hero that plays an open game must be on its player's roster. If one is missing (deleted, or a game started
   * with a character that never became a hero), it is put back from the game's own copy, with the same id when it had one.
   */
  private async restoreGameHeroes(user: User): Promise<void> {
    const rows = await this.db.query<{ mode: string; character: CharacterInput }>(
      `select g.mode, p.character from game_players p join games g on g.id = p.game_id
        where p.user_id = $1 and p.status <> 'left' and g.status in ('lobby', 'active') order by g.created_at`, [user.id]);
    if (!rows.length) return;
    const have = await this.db.query<{ id: string; name: string }>(`select id::text as id, data->>'name' as name from heroes where user_id = $1`, [user.id]);
    const ids = new Set(have.map((h) => h.id));
    const names = new Set(have.map((h) => h.name));
    let count = have.length;
    for (const { mode, character: c } of rows) {
      if (count >= MAX_HEROES) break;
      const id = c.heroId && /^[0-9a-f-]{36}$/i.test(c.heroId) ? c.heroId : undefined;
      if (id ? ids.has(id) : names.has(c.name)) continue;
      let hero: NewHero;
      try {
        hero = validateHero({ mode: mode === 'multi' ? 'multi' : 'solo', name: c.name, race: c.race, profession: c.profession, bonus: c.bonus, look: c.look, dice: c.dice } as NewHero);
      } catch {
        continue;
      }
      const data = { ...hero, ...(c.growth ? { growth: c.growth } : {}), ...(c.journal ? { journal: c.journal } : {}), ...(c.badges ? { badges: c.badges } : {}) };
      await this.db.query(`insert into heroes (id, user_id, data, created_at) values ($1, $2, $3, $4)`, [id ?? randomUUID(), user.id, JSON.stringify(data), this.clock()]);
      if (id) ids.add(id);
      names.add(c.name);
      count++;
    }
  }

  /** For finding out why a hero is missing: the signed-in player's own roster beside the heroes of their open games. */
  async diagnose(user: User) {
    const roster = await this.db.query<{ id: string; name: string; mode: string | null }>(`select id::text as id, data->>'name' as name, data->>'mode' as mode from heroes where user_id = $1`, [user.id]);
    const games = await this.db.query<{ game: string; mode: string; status: string; player: string; hero_id: string | null; name: string }>(
      `select g.id::text as game, g.mode, g.status, p.status as player, p.character->>'heroId' as hero_id, p.character->>'name' as name
         from game_players p join games g on g.id = p.game_id where p.user_id = $1 order by g.created_at desc limit 20`, [user.id]);
    return { roster, games };
  }

  async list(user: User): Promise<Hero[]> {
    await this.restoreGameHeroes(user);
    const rows = await this.db.query<{ id: string; data: NewHero; created_at: Date }>(
      `select id, data, created_at from heroes where user_id = $1 order by created_at`, [user.id]);
    return rows.map((r) => ({ ...(typeof r.data === 'string' ? JSON.parse(r.data) : r.data), id: r.id, createdAt: new Date(r.created_at).toISOString() }));
  }

  async create(user: User, input: NewHero): Promise<Hero> {
    let hero: NewHero;
    try {
      hero = validateHero(input);
    } catch (e) {
      if (e instanceof EngineError) throw new ApiError(422, e.code, e.message);
      throw e;
    }
    const [row] = await this.db.query<{ n: number }>(`select count(*)::int as n from heroes where user_id = $1`, [user.id]);
    if ((row?.n ?? 0) >= MAX_HEROES) throw new ApiError(409, 'hero.limit', `You can keep at most ${MAX_HEROES} heroes.`);
    const id = randomUUID();
    const at = this.clock();
    await this.db.query(`insert into heroes (id, user_id, data, created_at) values ($1, $2, $3, $4)`, [id, user.id, JSON.stringify(hero), at]);
    return { ...hero, id, createdAt: at.toISOString() };
  }

  async remove(user: User, id: string): Promise<void> {
    // A hero in an open game cannot be deleted from under it.
    const [busy] = await this.db.query<{ n: number }>(
      `select count(*)::int as n from game_players p join games g on g.id = p.game_id
        where p.user_id = $1 and p.character->>'heroId' = $2 and p.status <> 'left' and g.status in ('lobby', 'active')`, [user.id, id]);
    if ((busy?.n ?? 0) > 0) throw new ApiError(409, 'hero.inGame', 'This hero is in an open game. Finish or leave it first.');
    await this.db.query(`delete from heroes where id = $1 and user_id = $2`, [id, user.id]);
  }

  /** One step in the fixed world between games (Jacob, 2026-11-28); returns the hero's new world. */
  async world(user: User, id: string, action: WorldAction): Promise<HeroWorld> {
    return this.db.tx(async (tx) => {
      const [row] = await tx.query<{ data: Hero | string }>(`select data from heroes where id::text = $1 and user_id = $2 for update`, [id, user.id]);
      if (!row) throw new ApiError(404, 'hero.missing', 'No such hero.');
      const hero = (typeof row.data === 'string' ? JSON.parse(row.data) : row.data) as Hero;
      let world: HeroWorld;
      try {
        world = applyWorld(worldOf({ ...hero, id }), worldAttributes(hero), action);
      } catch (e) {
        if (e instanceof EngineError) throw new ApiError(422, e.code, e.message);
        throw e;
      }
      await tx.query(`update heroes set data = data || jsonb_build_object('world', $3::jsonb) where id::text = $1 and user_id = $2`, [id, user.id, JSON.stringify(world)]);
      return world;
    });
  }

  /** The career title the player wears (Jacob, 2026-12-09); null takes it off. */
  async setTitle(user: User, id: string, title: string | null): Promise<string> {
    return this.db.tx(async (tx) => {
      const [row] = await tx.query<{ data: Hero | string }>(`select data from heroes where id::text = $1 and user_id = $2 for update`, [id, user.id]);
      if (!row) throw new ApiError(404, 'hero.missing', 'No such hero.');
      const hero = (typeof row.data === 'string' ? JSON.parse(row.data) : row.data) as Hero;
      let chosen: string;
      try {
        chosen = chooseTitle(hero, title ?? null);
      } catch (e) {
        if (e instanceof EngineError) throw new ApiError(422, e.code, e.message);
        throw e;
      }
      await tx.query(`update heroes set data = data || jsonb_build_object('title', $3::text) where id::text = $1 and user_id = $2`, [id, user.id, chosen]);
      return chosen;
    });
  }

  /** Empties the hero's world purse once a game has taken it in. */
  async spendPurse(user: User, id: string): Promise<void> {
    await this.db.query(
      `update heroes set data = jsonb_set(data, '{world,purse}', '{"xp":0,"gold":0}'::jsonb) where id::text = $1 and user_id = $2 and data->'world' ? 'purse'`,
      [id, user.id]);
  }

  /** The character a player's hero brings into a game, refused when the hero is made for the other mode. */
  async character(user: User, heroId: string, missions: string[], multiplayer: boolean, seed?: string): Promise<CharacterInput> {
    const hero = (await this.list(user)).find((h) => h.id === heroId);
    if (!hero) throw new ApiError(404, 'hero.missing', 'No such hero.');
    // A hero finishes each day's Daily Game once (Jacob, 2026-12-10).
    if (seed && isDailySeed(seed) && dailyDone(hero.career, seed)) throw new ApiError(409, 'hero.dailyDone', 'This hero has already finished today\'s Daily Game.');
    if (!heroFits(hero, multiplayer)) {
      throw new ApiError(422, 'hero.mode', multiplayer ? 'A single-player hero cannot play multiplayer.' : 'A multiplayer hero cannot play single player.');
    }
    try {
      return heroCharacter(hero, missions ?? []);
    } catch (e) {
      if (e instanceof EngineError) throw new ApiError(422, e.code, e.message);
      throw e;
    }
  }
}
