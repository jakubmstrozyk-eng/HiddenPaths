import { storage } from './storage';
import { applyWorld, chooseTitle, addGameGrowth, landAfterGame, groupLanding, finishGroups, type GameState, worldAttributes, worldOf, type HeroWorld, type WorldAction, validateHero, withBadges, type BadgeShare, withCareer, withGrowth, withJournal, type GameCareer, type Hero, type HeroGrowth, type HeroJournal, type NewHero } from '@hp/engine';
import { api } from './api';

/** Where heroes are kept: on the server for a signed-in player, otherwise on this device. */
export interface HeroStore {
  list(): Promise<Hero[]>;
  create(hero: NewHero): Promise<Hero>;
  remove(id: string): Promise<void>;
  /** One step in the fixed world; returns the hero's new world. */
  world(id: string, action: WorldAction): Promise<HeroWorld>;
  /** The career title the hero wears; null takes it off. */
  setTitle(id: string, title: string | null): Promise<void>;
}

const KEY = 'hidden-paths.heroes';

function read(): Hero[] {
  try {
    const raw = storage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as Hero[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
function write(list: Hero[]) {
  try {
    storage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage can be unavailable */
  }
}

export const deviceHeroes: HeroStore = {
  list: async () => read(),
  create: async (input) => {
    const hero: Hero = { ...validateHero(input), id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, createdAt: new Date().toISOString() };
    write([...read(), hero]);
    return hero;
  },
  remove: async (id) => write(read().filter((h) => h.id !== id)),
  setTitle: async (id, title) => {
    const list = read();
    const hero = list.find((h) => h.id === id);
    if (!hero) throw new Error('No such hero.');
    hero.title = chooseTitle(hero, title);
    write(list);
  },
  world: async (id, action) => {
    const list = read();
    const hero = list.find((h) => h.id === id);
    if (!hero) throw new Error('No such hero.');
    hero.world = applyWorld(worldOf(hero), worldAttributes(hero), action);
    write(list);
    return hero.world;
  },
};

/** Empties a device hero's world purse once a new game has taken it in. */
export function spendDevicePurse(heroId: string) {
  const list = read();
  const hero = list.find((h) => h.id === heroId);
  if (!hero?.world?.purse) return;
  hero.world = { ...hero.world, purse: { xp: 0, gold: 0 } };
  write(list);
}

/**
 * A finished device game drops its heroes somewhere in the fixed world, once (the server does this itself).
 * Heroes who finish in one party land together; a landing less than 24 hours old keeps the hero in the same place (Jacob, 2026-12-21).
 */
export function landDeviceGame(g: Pick<GameState, 'seed' | 'players' | 'parties'>) {
  const list = read();
  const at = new Date().toISOString();
  let changed = false;
  for (const group of finishGroups(g)) {
    const heroes = group.ids.map((id) => list.find((h) => h.id === g.players.find((p) => p.id === id)?.character.heroId)).filter((h): h is Hero => !!h);
    if (!heroes.length) continue;
    const spot = groupLanding(heroes.map((h) => worldOf(h)), g.seed, `${g.seed}:${group.key}`, at);
    for (const hero of heroes) {
      const world = landAfterGame(worldOf(hero), g.seed, hero.id, { spot });
      if (world === hero.world) continue;
      hero.world = world;
      changed = true;
    }
  }
  if (changed) write(list);
}

/** Where the heroes of a finished device game landed, by player id. */
export function deviceArrivals(g: Pick<GameState, 'seed' | 'players' | 'winner'>): Record<string, { territory: string; location: string }> {
  const out: Record<string, { territory: string; location: string }> = {};
  if (!g.winner) return out;
  for (const p of g.players) {
    const a = read().find((h) => h.id === p.character.heroId)?.world?.arrival;
    if (a && a.game === g.seed) out[p.id] = { territory: a.territory, location: a.location };
  }
  return out;
}

/**
 * Keeps a device game's latest share of the career goals on its hero, and the hero's development when this
 * game took it furthest (the server does this itself).
 */
export function recordDeviceCareer(heroId: string, game: string, share: GameCareer, growth?: HeroGrowth, journal?: HeroJournal | null, badges?: BadgeShare | null, start?: HeroGrowth) {
  const list = read();
  const hero = list.find((h) => h.id === heroId);
  if (!hero) return;
  const before = JSON.stringify([hero.career?.[game] ?? null, hero.growth ?? null, hero.journal ?? null, hero.badges ?? null]);
  const career = withCareer(hero.career, game, share);
  // A finished game adds what it earned since its start to the hero, once (Jacob, 2026-12-21); one without a start record replaces it when further.
  const settle = !!growth && !hero.settled?.includes(game);
  const grown = growth && settle ? (start ? addGameGrowth(hero.growth, start, growth) : withGrowth(hero.growth, growth)) : hero.growth;
  // The hero journal: this game's entries join the hero's, with the latest Inspiration and vow.
  const written = journal ? withJournal(hero.journal, journal) : hero.journal;
  // Hero badges: this game's deeds and badges join the hero's (Jacob, 2026-11-28).
  const badged = badges ? withBadges(hero.badges, game, badges, new Date().toISOString()) : hero.badges;
  if (before === JSON.stringify([career[game], grown ?? null, written ?? null, badged ?? null]) && !settle) return;
  hero.career = career;
  if (grown) hero.growth = grown;
  if (settle) hero.settled = [...(hero.settled ?? []), game].slice(-30);
  if (written) hero.journal = written;
  if (badged) hero.badges = badged;
  write(list);
}

export const serverHeroes: HeroStore = {
  list: async () => (await api.heroes()).heroes,
  create: async (hero) => (await api.createHero(hero)).hero,
  remove: async (id) => {
    await api.deleteHero(id);
  },
  setTitle: async (id, title) => {
    await api.heroTitle(id, title);
  },
  world: async (id, action) => (await api.heroWorld(id, action)).world,
};
