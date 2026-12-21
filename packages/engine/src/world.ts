import {
  RACES, WORLD_EVENTS, WORLD_EVENT_CHANCE, WORLD_ITEMS, WORLD_LOCATIONS, WORLD_QUESTS, WORLD_ROADS, WORLD_SCENES, WORLD_TERRITORIES,
  homeLocation, territoryLocations, type Attribute, type Attributes, type RaceId, type SceneOption, type SceneOutcome, type Text,
} from '@hp/content';
import { test } from './dice';
import { EngineError } from './errors';
import { Rng, seedFromString } from './rng';

/**
 * The fixed world between games (Jacob, 2026-11-28). Each hero keeps its own progress in it: where it stands,
 * which territories and locations it knows, which scenes it has lived through, its world quests and the items
 * it carries for them. The map itself never changes. A hero moves one location a round; arriving may bring a
 * chance event on the road. When a game in the dark matter ends, the hero lands in a random territory.
 */
export interface HeroWorld {
  territory: RaceId;
  location: string;
  /** Rounds spent in the world: one per move. */
  round: number;
  /** Territories seen on the world map, in the order they were found. Never forgotten. */
  territories: RaceId[];
  /** Locations the hero knows (visited, or the whole home territory). */
  known: string[];
  /** Scene → its current stage, or 'done' when lived through for good. Missing means not begun ('start'). */
  scenes: Record<string, string>;
  quests: Record<string, 'active' | 'done'>;
  /** World items in the satchel. */
  items: string[];
  /** Renown in each territory, from scenes and events. */
  renown: Partial<Record<RaceId, number>>;
  /** A road event waiting to be answered at this location. */
  event?: string;
  /** Games the hero already landed from, so a game lands it only once (the latest few). */
  landed: string[];
  /** The latest landing after a game, for the ending text. */
  arrival?: { game: string; territory: RaceId; location: string; /** When the landing happened (ISO); games that end within a day of it land in the same place. */ at?: string };
  /** XP and gold earned in the world, paid into the hero's next game when it starts. */
  purse?: { xp: number; gold: number };
  /** What the last choice led to, for the result card. */
  last?: WorldResult;
  rng: number;
}

/** What a scene or event choice led to, told on the result card. */
export interface WorldResult {
  kind: 'scene' | 'event';
  id: string;
  title: Text;
  roll?: { value: number; target: number; success: boolean; attr: Attribute };
  text: Text;
  /** Gains and losses in words, e.g. "+2 Renown (Nomads)". */
  gains: Text[];
}

export type WorldAction =
  | { type: 'move'; to: string }
  | { type: 'scene'; scene: string; option: number }
  | { type: 'event'; option: number };

/** How many landings are remembered. */
const LANDINGS_KEPT = 30;

/** A hero's first look at the world: home territory, every location in it known, no scene done. */
export function newWorld(race: RaceId, seed: string = race): HeroWorld {
  const home = homeLocation(race);
  return {
    territory: race, location: home.id, round: 1, territories: [race], known: territoryLocations(race).map((l) => l.id),
    scenes: {}, quests: {}, items: [], renown: {}, landed: [], rng: seedFromString(`world:${seed}`),
  };
}

/** The hero's world, made on first use. */
export const worldOf = (hero: { race: RaceId; id?: string; world?: HeroWorld }): HeroWorld => hero.world ?? newWorld(hero.race, hero.id);

/** The stage a scene is at for this hero. */
export const sceneStage = (w: HeroWorld, scene: string): string => w.scenes[scene] ?? 'start';

/** Choices of a scene's current stage the hero can pick, with their index in the stage. */
export function sceneChoices(w: HeroWorld, scene: string): { option: SceneOption; index: number }[] {
  const stage = WORLD_SCENES[scene]?.stages[sceneStage(w, scene)];
  if (!stage) return [];
  return stage.options.map((option, index) => ({ option, index })).filter(({ option }) => !option.needs || w.items.includes(option.needs));
}

/** Whether the hero knows a place's name: it lies in the home territory or the hero has been there. */
export const knowsLocation = (w: HeroWorld, id: string): boolean => w.known.includes(id);

/** Where the hero can walk this round. */
export const worldRoads = (w: HeroWorld): string[] => WORLD_ROADS[w.location] ?? [];

/** Base attributes the world's tests use: the hero's grown ones, else race plus creation bonus. */
export function worldAttributes(hero: { race: RaceId; bonus?: Partial<Attributes>; growth?: { attributes: Attributes } }): Attributes {
  if (hero.growth?.attributes) return { ...hero.growth.attributes };
  const a = { ...RACES[hero.race].attributes };
  for (const [k, v] of Object.entries(hero.bonus ?? {}) as [Attribute, number][]) a[k] += v ?? 0;
  return a;
}

function discover(w: HeroWorld, location: string) {
  const loc = WORLD_LOCATIONS[location]!;
  // Only the home territory is known whole; elsewhere a place is named once the hero has been there (Jacob, 2026-11-29).
  if (!w.territories.includes(loc.territory)) w.territories.push(loc.territory);
  if (!w.known.includes(location)) w.known.push(location);
}

const fail = (why: string) => new EngineError('world.action', why);

/** Applies a choice to an outcome and tells what changed. */
function settle(w: HeroWorld, outcome: SceneOutcome, territory: RaceId): Text[] {
  const gains: Text[] = [];
  if (outcome.gives && !w.items.includes(outcome.gives)) {
    w.items.push(outcome.gives);
    const n = WORLD_ITEMS[outcome.gives]!.name;
    gains.push({ pl: `${n.pl} → w sakwie`, en: `${n.en} → in your satchel` });
  }
  if (outcome.takes) {
    w.items = w.items.filter((i) => i !== outcome.takes);
    const n = WORLD_ITEMS[outcome.takes]!.name;
    gains.push({ pl: `${n.pl} oddany`, en: `${n.en} handed over` });
  }
  if (outcome.quest?.start && !w.quests[outcome.quest.start]) {
    w.quests[outcome.quest.start] = 'active';
    const q = WORLD_QUESTS[outcome.quest.start]!.title;
    gains.push({ pl: `Nowe zadanie: ${q.pl}`, en: `New quest: ${q.en}` });
  }
  if (outcome.quest?.finish) {
    w.quests[outcome.quest.finish] = 'done';
    const q = WORLD_QUESTS[outcome.quest.finish]!.title;
    gains.push({ pl: `Zadanie wykonane: ${q.pl}`, en: `Quest done: ${q.en}` });
  }
  if (outcome.xp || outcome.gold) {
    const purse = (w.purse ??= { xp: 0, gold: 0 });
    purse.xp += outcome.xp ?? 0;
    purse.gold += outcome.gold ?? 0;
    if (outcome.xp) gains.push({ pl: `+${outcome.xp} PD (na start następnej wyprawy)`, en: `+${outcome.xp} XP (at the start of your next journey)` });
    if (outcome.gold) gains.push({ pl: `+${outcome.gold} złota (na start następnej wyprawy)`, en: `+${outcome.gold} gold (at the start of your next journey)` });
  }
  if (outcome.renown) {
    w.renown[territory] = (w.renown[territory] ?? 0) + outcome.renown;
    const r = RACES[territory].name;
    gains.push({ pl: `+${outcome.renown} Sława (${r.pl})`, en: `+${outcome.renown} Renown (${r.en})` });
  }
  return gains;
}

function choose(w: HeroWorld, option: SceneOption, attrs: Attributes, rng: Rng, territory: RaceId) {
  let outcome = option.success;
  let roll: WorldResult['roll'];
  if (option.test) {
    const r = test(rng, attrs[option.test.attr], option.test.mod ?? 0);
    roll = { value: r.roll, target: r.target, success: r.success, attr: option.test.attr };
    if (!r.success && option.failure) outcome = option.failure;
  }
  return { outcome, roll, gains: settle(w, outcome, territory) };
}

/** Applies one world action and returns the hero's new world; the old one is left as it was. */
export function applyWorld(world: HeroWorld, attrs: Attributes, action: WorldAction): HeroWorld {
  const w: HeroWorld = structuredClone(world);
  const rng = new Rng(w.rng);
  delete w.last;
  if (action.type === 'move') {
    if (w.event) throw fail('Answer the road event first.');
    if (!worldRoads(w).includes(action.to)) throw fail('That location is not one road away.');
    w.location = action.to;
    w.territory = WORLD_LOCATIONS[action.to]!.territory;
    w.round += 1;
    discover(w, action.to);
    if (rng.next() < WORLD_EVENT_CHANCE) w.event = WORLD_EVENTS[rng.int(WORLD_EVENTS.length)]!.id;
  } else if (action.type === 'event') {
    const event = WORLD_EVENTS.find((e) => e.id === w.event);
    const option = event?.options[action.option];
    if (!event || !option) throw fail('No such road event choice.');
    const { outcome, roll, gains } = choose(w, option, attrs, rng, w.territory);
    delete w.event;
    w.last = { kind: 'event', id: event.id, title: event.title, text: outcome.text, gains, ...(roll ? { roll } : {}) };
  } else if (action.type === 'scene') {
    if (w.event) throw fail('Answer the road event first.');
    const loc = WORLD_LOCATIONS[w.location]!;
    const scene = WORLD_SCENES[action.scene];
    if (!scene || !loc.scenes.includes(action.scene)) throw fail('That scene is not at this location.');
    if (sceneStage(w, action.scene) === 'done') throw fail('That scene is already lived through.');
    const option = sceneChoices(w, action.scene).find((c) => c.index === action.option)?.option;
    if (!option) throw fail('No such choice.');
    const { outcome, roll, gains } = choose(w, option, attrs, rng, loc.territory);
    w.scenes[action.scene] = outcome.next ?? 'done';
    if (w.scenes[action.scene] === 'start') delete w.scenes[action.scene];
    w.last = { kind: 'scene', id: scene.id, title: scene.title, text: outcome.text, gains, ...(roll ? { roll } : {}) };
  } else {
    throw fail('Unknown world action.');
  }
  w.rng = rng.state;
  return w;
}

/** Where a game drops a hero: the same answer every time, so the ending can tell it before the hero is saved. */
export function landingOf(game: string, heroId = ''): { territory: RaceId; location: string } {
  const rng = new Rng(seedFromString(`land:${game}:${heroId}`));
  const territory = WORLD_TERRITORIES[rng.int(WORLD_TERRITORIES.length)]!;
  const spots = territoryLocations(territory);
  return { territory, location: spots[rng.int(spots.length)]!.id };
}

/** Games that end within this long of a hero's landing land the hero in the same place (Jacob, 2026-12-21). */
export const LANDING_WINDOW_MS = 24 * 60 * 60 * 1000;

export interface Landing { territory: RaceId; location: string }

/** The landing a hero made less than a day before `at`, if any. */
export function recentLanding(world: HeroWorld | undefined, at?: string): (Landing & { at: string }) | null {
  const a = world?.arrival;
  if (!a?.at || !at) return null;
  const age = Date.parse(at) - Date.parse(a.at);
  return age >= 0 && age < LANDING_WINDOW_MS ? { territory: a.territory, location: a.location, at: a.at } : null;
}

/**
 * Where a group that ends a game together lands (Jacob, 2026-12-21): one place for all of them. A member who landed
 * from this game already decides it; then a member who landed from another game less than 24 hours ago (the first
 * such member in order); otherwise the group's own draw, the same for everyone in it.
 */
export function groupLanding(worlds: (HeroWorld | undefined)[], game: string, groupKey: string, at?: string): Landing & { at?: string } {
  const done = worlds.find((w) => w?.arrival?.game === game)?.arrival;
  if (done) return { territory: done.territory, location: done.location, at: done.at };
  const recent = worlds.map((w) => recentLanding(w, at)).find(Boolean);
  if (recent) return recent;
  return { ...landingOf(groupKey), at };
}

/**
 * After a game in the dark matter the hero lands in a random territory (it may be the one it left) at a random
 * location there; the territory joins the map for good. A game lands a hero only once.
 * `opts.spot` is a place decided for a whole group; with `opts.at` and no spot, a landing made less than 24 hours
 * before keeps the hero where it is (several games finished in one day end in one place).
 */
export function landAfterGame(world: HeroWorld, game: string, heroId = '', opts: { spot?: Landing & { at?: string }; at?: string } = {}): HeroWorld {
  if (world.landed.includes(game)) return world;
  const w: HeroWorld = structuredClone(world);
  const recent = opts.spot ? null : recentLanding(world, opts.at);
  const { territory, location } = opts.spot ?? recent ?? landingOf(game, heroId);
  w.territory = territory;
  w.location = location;
  delete w.event;
  delete w.last;
  discover(w, location);
  w.landed = [...w.landed, game].slice(-LANDINGS_KEPT);
  const at = opts.spot?.at ?? recent?.at ?? opts.at;
  w.arrival = { game, territory, location, ...(at ? { at } : {}) };
  return w;
}

/** How many scenes of a location are done. */
export const scenesDone = (w: HeroWorld, location: string): number =>
  (WORLD_LOCATIONS[location]?.scenes ?? []).filter((s) => w.scenes[s] === 'done').length;

/** The most a hero's world purse carries into one game. */
export const PURSE_MAX = 500;
