import {
  COMMON_ORES, HERB_IDS, ITEMS, RARE_ORES, TERRAINS,
  type Attribute, type EffectTarget, type EnemyKind, type HerbId, type MaterialId, type Perk, type Outcome,
  type RaceId, type SkillId, type TerrainAction, type Text,
} from '@hp/content';
import { DIFFICULTIES, dangerLevel } from './config';
import { test, type TestResult } from './dice';
import { EngineError } from './errors';
import { traitBonus } from './journal';
import type { Rng } from './rng';

/** A timed bonus or penalty. `attribute: 'all'` applies to every base attribute. */
export interface Effect {
  id: string;
  attribute: EffectTarget;
  amount: number;
  /** Last round (inclusive) the effect applies. */
  untilRound: number;
  /** Only in fights against this kind of foe. */
  vs?: EnemyKind;
}

/** Effects that last for the rest of the game use this as their last round. */
export const FOREVER = 1_000_000;

export interface Inventory {
  materials: Partial<Record<MaterialId, number>>;
  herbs: Partial<Record<HerbId, number>>;
  /** Carried items by id (gear not worn, potions, trinkets, books). Trinkets work only while worn (see Equipment.jewelry). */
  items: string[];
}

/** A lasting condition such as poison or a nightmare, tested at the end of each turn. */
export interface Condition {
  id: string;
  name: Text;
  test: Attribute;
  modifier: number;
  worsen: number;
  each: Outcome[];
}

export interface Equipment {
  weapon: string;
  /** Worn armour pieces by item id. */
  armour: string[];
  shield: boolean;
  /** Rings, amulets, earrings and talismans worn (missing in heroes saved before jewelry could be worn). */
  jewelry?: string[];
  /** A rune set on the weapon by a runic smith. */
  rune: Rune | null;
  /** Binding: the Runemaster's second rune on the same weapon. */
  rune2?: Rune | null;
}

/** Runes on the hero's weapon: one, or two with the Runemaster's Binding. */
export const runesOf = (eq: Pick<Equipment, 'rune' | 'rune2'>): Rune[] => [eq.rune, eq.rune2].filter((r): r is Rune => !!r);

/** Sets a rune on the weapon. It replaces the old one, unless Binding lets the weapon keep both. */
export function setRune(character: { equipment: Equipment; cards?: string[] }, rune: Rune) {
  const eq = character.equipment;
  if ((character.cards ?? []).includes('runemaster-bind') && eq.rune && eq.rune !== rune) eq.rune2 = eq.rune;
  else eq.rune2 = null;
  eq.rune = rune;
}

/** Weapon runes from the runic smith's d10 table. */
export type Rune = 'venom' | 'sharp' | 'precise' | 'stunning' | 'piercing' | 'safety';

/** A tamed beast fighting beside the hero (Druid's Companion). Until `tame`, it can still break free. */
export interface Companion {
  uid: string;
  enemy: string;
  vitality: number;
  maxVitality: number;
  /** Charisma tests passed so far; at 3 the beast stays for good. */
  bond: number;
  tame: boolean;
  /** Teacher: added to the beast's attributes. */
  bonus?: number;
  /** Called by a card (the Trapper's dog, the Druid's wolves, the Mystic's voidling), not tamed: it does not take a companion's place. */
  summoned?: boolean;
}

/** The parts of a player's state that terrain actions read and change. */
export interface ActorState {
  id: string;
  position: number;
  cameFrom: number | null;
  speedLeft: number;
  staminaLeft: number;
  actionsSinceCamp: number;
  inventory: Inventory;
  effects: Effect[];
  counters: Record<string, number>;
  /** Set by a successful swim; lets the hero leave a river fragment onwards. */
  crossedRiver: boolean;
  conditions: Condition[];
  /** Tamed beasts that follow the hero (missing in games saved before companions existed). */
  companions?: Companion[];
  /** The hero journal (character traits, Inspiration), and being down in the dungeon. */
  journal?: import('./journal').GameJournal;
  delve?: unknown;
  character: {
    race: RaceId;
    attributes: Record<Attribute, number>;
    vitality: number;
    maxVitality: number;
    /** Full Stamina (Wt.) of the hero, not what is left this round. */
    stamina?: number;
    food: number;
    gold: number;
    skills: Partial<Record<SkillId, number>>;
    equipment: Equipment;
    /** Skill card ids the hero holds. */
    cards: string[];
  };
}

export interface WorldView {
  round: number;
  difficulty: keyof typeof DIFFICULTIES;
  terrainAt: (cell: number) => string;
  ringAt: (cell: number) => number;
  maxRing: number;
  /** Fragments next to a cell. */
  near: (cell: number) => number[];
  /** True while a successful action has used up this resource on the fragment. */
  depleted?: (cell: number, action: TerrainAction) => boolean;
}

export type TerrainOutcome =
  | { type: 'test'; action: TerrainAction; attribute: Attribute; result: TestResult; gained: string[]; lost?: string[]; rerolled?: string; card?: string;
      /** A try straight after a failure of the same action on the same fragment: no new fatigue. */
      retry?: boolean };

/** Stamina cost of each terrain action that the engine runs in the MVP. */
export const ACTION_COST: Partial<Record<TerrainAction, number>> = {
  hunt: 1, gather: 1, herbalism: 1, mine: 1, swim: 2, meditate: 0,
};

/** Fatigue from the rules: 6 actions without camping = -10, 12 actions = -20. */
export function fatiguePenalty(actionsSinceCamp: number): number {
  if (actionsSinceCamp >= 12) return -20;
  if (actionsSinceCamp >= 6) return -10;
  return 0;
}

/**
 * How near the next fatigue step is, for the capsule bar: `left` actions (those that cost Stamina, as the engine counts
 * them) until the next penalty, `next` that penalty (null once at -20), `max` the capsules a step is made of.
 */
export function fatigueMeter(actionsSinceCamp: number): { left: number; max: number; next: number | null; tired: boolean } {
  if (actionsSinceCamp >= 12) return { left: 0, max: 6, next: null, tired: true };
  if (actionsSinceCamp >= 6) return { left: 12 - actionsSinceCamp, max: 6, next: -20, tired: true };
  return { left: 6 - actionsSinceCamp, max: 6, next: -10, tired: false };
}

/**
 * Jewelry that is giving its bonus: what the hero wears. Heroes saved before jewelry had slots (jewelry undefined)
 * still get the bonus of trinkets they carry, until the game puts it on them (see ensureJewelry).
 */
export function activeTrinkets(actor: Pick<ActorState, 'inventory' | 'character'>): string[] {
  const worn = actor.character.equipment.jewelry;
  return worn ?? actor.inventory.items.filter((id) => ITEMS[id]?.kind === 'trinket');
}

/** The ids of everything the hero wields or wears that can give a bonus or a perk. */
const worn = (actor: Pick<ActorState, 'inventory' | 'character'>): string[] => {
  const eq = actor.character.equipment;
  return [eq.weapon, ...eq.armour, ...activeTrinkets(actor)];
};

/** Whether a worn relic gives this effect. */
export function hasPerk(actor: Pick<ActorState, 'inventory' | 'character'>, perk: Perk): boolean {
  return worn(actor).some((id) => ITEMS[id]?.perk === perk);
}

/** Actions that count towards fatigue: the Eternal Wanderer's Boots put the first six off. */
export function fatigueActions(actor: Pick<ActorState, 'inventory' | 'character' | 'actionsSinceCamp'>): number {
  return Math.max(0, actor.actionsSinceCamp - (hasPerk(actor, 'steady') ? 6 : 0));
}

/** Bonuses from worn jewelry (and any carried non-trinket gear with bonuses) for a target, optionally against a kind of foe or a race. */
export function itemBonus(actor: Pick<ActorState, 'inventory' | 'character'>, target: string, vs?: string): number {
  let sum = 0;
  // Worn and wielded gear gives its bonus, and so do worn trinkets; goods merely carried in the bag do not.
  const ids = worn(actor);
  for (const id of ids) {
    const item = ITEMS[id];
    for (const b of item?.bonuses ?? []) {
      if ((b.target === target || (b.target === 'all' && target !== 'initiative' && target !== 'damage')) && (!b.vs || b.vs === vs)) sum += b.amount;
    }
  }
  return sum;
}

/** Timed effects on a target this round: an attribute, Speed, Stamina or damage. */
export function effectBonus(actor: Pick<ActorState, 'effects'>, round: number, target: EffectTarget, vs?: string): number {
  return actor.effects
    .filter((e) => e.untilRound >= round && (e.attribute === target || (e.attribute === 'all' && target !== 'speed' && target !== 'stamina' && target !== 'damage' && target !== 'armour')) && (!e.vs || e.vs === vs))
    .reduce((sum, e) => sum + e.amount, 0);
}

/** Every modifier on a test right now: difficulty, danger rings, fatigue, timed effects and trinkets. */
export function testModifier(world: WorldView, actor: ActorState, attribute: Attribute, extra = 0, vs?: string): number {
  const settings = DIFFICULTIES[world.difficulty];
  const danger = dangerLevel(world.ringAt(actor.position), world.maxRing, settings);
  return settings.testModifier - 10 * danger + fatiguePenalty(fatigueActions(actor))
    + effectBonus(actor, world.round, attribute, vs) + itemBonus(actor, attribute, vs) + cardBonus(world, actor, attribute)
    + (actor.counters.nature ? NATURE_BONUS : 0) + traitBonus(actor.position >= 0 ? world.terrainAt(actor.position) : '', actor, attribute) + extra;
}

/** One part of a test's modifier, so the player always sees where a number like -10 comes from (Jacob, 2026-12-04). */
export interface ModifierPart {
  kind: 'difficulty' | 'danger' | 'fatigue' | 'effect' | 'items' | 'cards' | 'nature' | 'trait' | 'extra';
  amount: number;
  /** For an effect: where it came from and the last round it lasts. */
  id?: string;
  untilRound?: number;
}

/** The modifier of a test split into its sources: the same sum as testModifier, part by part. */
export function modifierParts(world: WorldView, actor: ActorState, attribute: Attribute, extra = 0, vs?: string): ModifierPart[] {
  const settings = DIFFICULTIES[world.difficulty];
  const danger = dangerLevel(world.ringAt(actor.position), world.maxRing, settings);
  const parts: ModifierPart[] = [
    { kind: 'difficulty', amount: settings.testModifier },
    { kind: 'danger', amount: -10 * danger },
    { kind: 'fatigue', amount: fatiguePenalty(fatigueActions(actor)) },
  ];
  for (const e of actor.effects) {
    if (e.untilRound < world.round) continue;
    const amount = effectBonus({ effects: [e] }, world.round, attribute, vs);
    if (amount) parts.push({ kind: 'effect', amount, id: e.id, untilRound: e.untilRound });
  }
  parts.push(
    { kind: 'items', amount: itemBonus(actor, attribute, vs) },
    { kind: 'cards', amount: cardBonus(world, actor, attribute) },
    { kind: 'nature', amount: actor.counters.nature ? NATURE_BONUS : 0 },
    { kind: 'trait', amount: traitBonus(actor.position >= 0 ? world.terrainAt(actor.position) : '', actor, attribute) },
    { kind: 'extra', amount: extra },
  );
  return parts.filter((p) => p.amount !== 0);
}

/** Close to Nature: the Elder's meditation at camp gives +10 to the next attribute test. */
export const NATURE_BONUS = 10;

/**
 * A test of one of the hero's base attributes, with every modifier and the cards that act on any test:
 * Close to Nature's +10 is used up by it, and Wisdom of Ages gives a failed Intelligence test a second throw
 * once more.
 */
export function heroTest(world: WorldView, actor: ActorState, attribute: Attribute, rng: Rng, extra = 0, vs?: string): TestResult {
  // Prudent (the journal): the first test of every trip down the dungeon is easy.
  let prudent = 0;
  if (actor.delve && !actor.counters['journal:prudent'] && actor.journal?.summary.traits.includes('prudent')) {
    actor.counters['journal:prudent'] = 1;
    prudent = 10;
  }
  const modifier = testModifier(world, actor, attribute, extra + prudent, vs);
  const value = actor.character.attributes[attribute];
  let result = test(rng, value, modifier);
  if (actor.counters.nature) delete actor.counters.nature;
  const cards = actor.character.cards ?? [];
  // Wisdom of Ages: every failed Intelligence test is thrown once more (Jacob, 2026-11-25).
  if (!result.success && attribute === 'int' && cards.includes('elder-wisdom')) {
    result = { ...test(rng, value, modifier), rerolled: 'elder-wisdom', first: result.roll };
  }
  // Inspiration from the journal: one failed test is thrown again (Jacob, 2026-11-27: "jedno przerzucenie").
  // A kept vow inspires for one round: every failed test is thrown again, for free (Jacob, 2026-12-04).
  if (!result.success && actor.effects.some((e) => e.id === 'inspired' && e.untilRound >= world.round)) {
    result = { ...test(rng, value, modifier), rerolled: 'inspired', first: result.roll };
  } else if (!result.success && (actor.journal?.inspiration ?? 0) > 0) {
    actor.journal!.inspiration--;
    result = { ...test(rng, value, modifier), rerolled: 'inspiration', first: result.roll };
  }
  // Coin of Fortune: once a game, a failed test is thrown again.
  if (!result.success && !actor.counters['perk:retry'] && hasPerk(actor, 'retry')) {
    actor.counters['perk:retry'] = 1;
    result = { ...test(rng, value, modifier), rerolled: 'perk-retry', first: result.roll };
  }
  // Whisper of the Old Ones (a Gift): once a game a test still failed counts as passed, never as a critical.
  if (!result.success && cards.includes('gift-whisper') && !actor.counters['spent:gift-whisper']) {
    actor.counters['spent:gift-whisper'] = 1;
    result = { ...result, success: true, margin: 0, rerolled: 'gift-whisper', first: result.roll };
  }
  return result;
}

/** Strength of the Forest: +20 to the Druid's tests of shaping magic on a forest fragment. */
export function magicBonus(world: WorldView, actor: Pick<ActorState, 'position' | 'character'>): number {
  return (actor.character.cards ?? []).includes('druid-forest') && world.terrainAt(actor.position) === 'forest' ? 20 : 0;
}

const WATER = new Set(['river', 'lake']);

/**
 * Food from one successful hunt: 2 in the forest, 1 everywhere else (Jacob, 2026-11-28: "udane polowanie w lesie
 * powinno zawsze dawać +2 prowiantu", "polowanie na polach powinno dawać +1", fishing on a lake or river +1 each catch).
 * The action button and the discovery reveal read it too.
 */
export const huntFood = (terrain: string): number => (terrain === 'forest' ? 2 : 1);
/** A fragment with water: a river or a lake. */
export const isWater = (terrain: string) => WATER.has(terrain);

/**
 * Dexterity in sudden moments (initiative, fleeing, Dexterity tests in events): the Diver's Agility +10
 * and +10 for each Rune of Reflex on the Runemaster's armour (at most 2).
 */
export function suddenDex(actor: Pick<ActorState, 'character' | 'counters'>): number {
  const cards = actor.character.cards ?? [];
  return (cards.includes('diver-agility') ? 10 : 0) + 10 * Math.min(2, actor.counters.reflexRunes ?? 0);
}

/** Always-on skill cards: Strongman (+10 to Strength tests), Water-born (+10 to all next to water) and Caver. */
export function cardBonus(world: WorldView, actor: Pick<ActorState, 'position' | 'character'>, attribute: Attribute): number {
  const cards = actor.character.cards ?? [];
  let bonus = 0;
  if (attribute === 'str' && cards.includes('cavedelver-strongman')) bonus += 10;
  if (cards.includes('diver-waterborn')) {
    const wet = (cell: number) => WATER.has(world.terrainAt(cell));
    if (wet(actor.position) || world.near(actor.position).some(wet)) bonus += 10;
  }
  // Caver: +10 to every attribute in the mountains and in caves.
  if (cards.includes('cavedelver-caver') && ['mountains', 'cave'].includes(world.terrainAt(actor.position))) bonus += 10;
  return bonus;
}

/**
 * A free second try at a failed test from a skill card: Fish (hunting and swimming, every time)
 * or Hunter (hunting, once until the next camp). Returns the card used, if any.
 */
export function rerollCard(actor: ActorState, action: TerrainAction, terrain: string): string | null {
  const cards = actor.character.cards ?? [];
  // Fish: a failed hunt on a water fragment (river or lake) is rolled again once (Jacob, 2026-11-24).
  if (action === 'hunt' && WATER.has(terrain) && cards.includes('diver-fish')) return 'diver-fish';
  if (action === 'hunt' && WATER.has(terrain) && cards.includes('gourmet-fish')) return 'gourmet-fish';
  // Vise: every failed test for gathering materials is rolled again once.
  if (action === 'mine' && cards.includes('runemaster-vise')) return 'runemaster-vise';
  // Hunter: every failed hunt may be rolled again, once (Jacob, 2026-11-24).
  if (action === 'hunt' && cards.includes('trapper-hunter')) return 'trapper-hunter';
  return null;
}

/** The terrain actions available on the hero's fragment right now (camping is handled separately). */
export function availableTerrainActions(world: WorldView, actor: ActorState): TerrainAction[] {
  const terrain = world.terrainAt(actor.position);
  if (terrain === 'core') return [];
  const t = TERRAINS[terrain as keyof typeof TERRAINS];
  return t.actions.filter((a) => {
    const cost = ACTION_COST[a];
    if (cost === undefined) return false; // not in the engine yet (towns, building)
    if (a === 'swim' && actor.crossedRiver) return false;
    if (a === 'meditate' && actor.counters[`meditated:${actor.position}`]) return false;
    if (world.depleted?.(actor.position, a)) return false;
    return actor.staminaLeft >= cost;
  });
}

const add = <K extends string>(bag: Partial<Record<K, number>>, key: K, n = 1) => {
  bag[key] = (bag[key] ?? 0) + n;
};

/** Runs one terrain action, changing `actor` in place. Returns what happened for the log. */
export function runTerrainAction(world: WorldView, actor: ActorState, action: TerrainAction, rng: Rng): TerrainOutcome {
  if (!availableTerrainActions(world, actor).includes(action)) {
    throw new EngineError('terrain.notHere', `You cannot ${action} here.`);
  }
  const terrain = world.terrainAt(actor.position);
  actor.staminaLeft -= ACTION_COST[action]!;
  // Doing the same action again on the same fragment in the same round is the same test, however many times
  // (Jacob, 2026-11-29: "testy mają mieć taki sam poziom trudności niezależnie od tego który raz je powtarzam
  // w rundzie"): only the first try of it adds fatigue, so the target never drops between tries.
  const again = isRetry(world, actor, action);
  if (ACTION_COST[action]! > 0 && !again) actor.actionsSinceCamp++;
  const outcome = perform(world, actor, action, rng, terrain);
  if (ACTION_COST[action]! > 0) actor.counters[retryKey(world, actor, action)] = 1;
  return again ? { ...outcome, retry: true } : outcome;
}

/** The mark of an action done on this fragment this round: another try of it is a repeat of the same test. */
const retryKey = (world: Pick<WorldView, 'round'>, actor: Pick<ActorState, 'position'>, action: TerrainAction) =>
  `retry:${action}:${actor.position}@${world.round}`;

/** True when this action was already done here this round, so trying again carries no new fatigue. */
export function isRetry(world: Pick<WorldView, 'round'>, actor: Pick<ActorState, 'position' | 'counters'>, action: TerrainAction): boolean {
  return !!actor.counters[retryKey(world, actor, action)];
}

/** Moving on to another fragment ends the repeats. */
export function clearRetry(actor: Pick<ActorState, 'counters'>) {
  for (const key of Object.keys(actor.counters)) if (key.startsWith('retry:')) delete actor.counters[key];
}

function perform(world: WorldView, actor: ActorState, action: TerrainAction, rng: Rng, terrain: string): TerrainOutcome {
  const gained: string[] = [];
  const skills = actor.character.skills;
  const skill: Partial<Record<TerrainAction, number>> = {
    hunt: skills.hunt ?? 0, gather: skills.gather ?? 0, herbalism: skills.herbalism ?? 0, mine: skills.mine ?? 0,
  };
  // Herbalist: +20 to the Intelligence test when gathering herbs or fruit.
  const herbalist = (action === 'gather' || action === 'herbalism') && (actor.character.cards ?? []).includes('druid-herbalist') ? 20 : 0;
  // Expert's Nose: +20 to the Runemaster's tests for gathering materials.
  const nose = action === 'mine' && (actor.character.cards ?? []).includes('runemaster-nose') ? 20 : 0;
  // Bait: +20 to the Explorer's next hunt, then it is used up.
  const bait = action === 'hunt' && actor.counters.bait ? 20 : 0;
  if (bait) delete actor.counters.bait;
  const roll = (attribute: Attribute, extra = 0) => heroTest(world, actor, attribute, rng, extra + herbalist + nose + bait + (skill[action] ?? 0));
  /** A skill card's second throw at a failed test; the result keeps the card and the first throw so the player sees both. */
  const retry = (first: TestResult, card: string | null, attribute: Attribute): TestResult =>
    first.success || !card ? first : { ...roll(attribute), rerolled: card, first: first.roll };

  switch (action) {
    case 'hunt': {
      const once = (catchOf?: number) => {
        const rerolled = (r: TestResult) => (r.success ? null : rerollCard(actor, 'hunt', terrain));
        const firstThrow = roll('dex');
        const card = rerolled(firstThrow);
        const result = retry(firstThrow, card, 'dex');
        if (result.success) {
          const food = (catchOf ?? huntFood(terrain)) + (hasPerk(actor, 'huntFood') ? 1 : 0);
          actor.character.food += food;
          gained.push(`food:${food}`);
          add(actor.counters, 'hunts');
          // Tannery: each animal caught leaves a hide the Trapper can work.
          if ((actor.character.cards ?? []).includes('trapper-tannery')) add(actor.counters, 'hides');
        }
        return { result, rerolled: card };
      };
      // Fisher: on a lake or river the Gourmet gets a second try if the first fails; only one hunt can succeed,
      // and it brings 2 food (Jacob, 2026-11-26).
      const fisher = WATER.has(terrain) && (actor.character.cards ?? []).includes('gourmet-fisher');
      let { result, rerolled } = once(fisher ? 2 : undefined);
      if (fisher && !result.success) {
        const second = once(2);
        result = second.result;
        rerolled ??= second.rerolled;
      }
      return { type: 'test', action, attribute: 'dex', result, gained, ...(rerolled ? { rerolled } : {}), ...(fisher ? { card: 'gourmet-fisher' } : {}) };
    }
    case 'gather': {
      const result = roll('int', 10);
      if (result.success) {
        actor.character.food += 1;
        gained.push('food:1');
        add(actor.counters, 'gathered');
      }
      return { type: 'test', action, attribute: 'int', result, gained };
    }
    case 'herbalism': {
      const result = roll('int');
      if (result.success) {
        const herb = HERB_IDS[rng.int(HERB_IDS.length)]!;
        add(actor.inventory.herbs, herb);
        gained.push(`herb:${herb}`);
        add(actor.counters, 'gathered');
      }
      return { type: 'test', action, attribute: 'int', result, gained };
    }
    case 'mine': {
      const vise = rerollCard(actor, 'mine', terrain);
      if (terrain === 'forest') {
        const result = retry(roll('dex'), vise, 'dex');
        const again = !!result.rerolled;
        if (result.success) {
          add(actor.inventory.materials, 'wood');
          gained.push('material:wood');
        }
        return { type: 'test', action, attribute: 'dex', result, gained, ...(again ? { rerolled: vise! } : {}) };
      }
      // Mountains and caves: common ores on a Dexterity test, plus one rare find on a harder Intelligence test.
      const common = terrain === 'cave' ? 1 : 2;
      const result = retry(roll('dex'), vise, 'dex');
      let again = result.rerolled === vise && !!vise;
      const rareFind = (): boolean => {
        if (heroTest(world, actor, 'int', rng, -10 + nose + (skill.mine ?? 0)).success) return true;
        if (!vise) return false;
        again = true;
        return heroTest(world, actor, 'int', rng, -10 + nose + (skill.mine ?? 0)).success;
      };
      if (result.success) {
        for (let i = 0; i < common; i++) {
          const ore = COMMON_ORES[rng.int(COMMON_ORES.length)]!;
          add(actor.inventory.materials, ore);
          gained.push(`material:${ore}`);
        }
        if (terrain === 'cave') {
          actor.character.food += 1; // a mushroom
          gained.push('food:1');
        } else if (rareFind()) {
          // Expert's Nose: two rare finds instead of one.
          for (let i = 0; i < (nose ? 2 : 1); i++) {
            const rare = RARE_ORES[rng.int(RARE_ORES.length)]!;
            add(actor.inventory.materials, rare);
            gained.push(`material:${rare}`);
          }
        }
        add(actor.counters, 'gathered');
      }
      return { type: 'test', action, attribute: 'dex', result, gained, ...(again ? { rerolled: vise! } : {}) };
    }
    case 'swim': {
      const cards = actor.character.cards ?? [];
      const fishCard = cards.includes('diver-fish') ? 'diver-fish' : cards.includes('gourmet-fish') ? 'gourmet-fish' : null;
      const fish = !!fishCard;
      // Fish: each failed swim test is rolled again once.
      const dex = retry(roll('dex'), fishCard, 'dex');
      const dexAgain = fish && dex.rerolled === fishCard;
      const str = retry(roll('str'), fishCard, 'str');
      const strAgain = fish && str.rerolled === fishCard;
      const again = dexAgain || strAgain ? { rerolled: fishCard! } : {};
      const result = dex.success && str.success ? dex : dex.success ? str : dex;
      if (dex.success && str.success) {
        actor.crossedRiver = true;
        gained.push('crossed');
        return { type: 'test', action, attribute: 'dex', result, gained, ...again };
      }
      actor.character.vitality -= 6;
      return { type: 'test', action, attribute: dex.success ? 'str' : 'dex', result, gained, lost: ['vitality:6'], ...again };
    }
    case 'meditate': {
      // Monument: +20 to a random base attribute for 3 rounds (k6 table in the rules).
      const table: Attribute[] = ['com', 'cha', 'str', 'wil', 'int', 'dex'];
      const attribute = table[rng.die(6) - 1]!;
      actor.effects.push({ id: 'monument', attribute, amount: 20, untilRound: world.round + 2 });
      actor.counters[`meditated:${actor.position}`] = 1;
      gained.push(`effect:${attribute}:20`);
      return { type: 'test', action, attribute, result: { roll: 0, target: 0, success: true, margin: 0 }, gained };
    }
    default:
      throw new EngineError('terrain.notHere', `You cannot ${action} here.`);
  }
}
