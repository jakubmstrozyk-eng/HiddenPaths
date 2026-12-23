import type { Goods, Offer } from './meeting';
import type { ArmourSlot, Attribute, Attributes, TerrainAction, Text } from '@hp/content';
import type { Character } from './character';
import type { CombatEvent, CombatMove, CombatResult, CombatState } from './combat';
import type { GameConfig } from './config';
import type { TestResult } from './dice';
import type { Delve, Dungeon } from './dungeon';
import type { GameJournal, JournalWrite } from './journal';
import type { GameMap } from './mapgen';
import type { PuzzleAnswer, PuzzleState } from './puzzles';
import type { Companion, Condition, Effect, Inventory, TerrainOutcome } from './terrain';
import type { Board, Quest } from './quests';
import type { ModeEvent, ModeState } from './modes';
import type { JointFight } from './joint';
import type { Party } from './party';

/**
 * A portion of food made better before it is eaten: prepared by a Myrmid (+2 to all attributes for a round),
 * maybe seasoned by a Gourmet (+5 more to one attribute), or a Gourmet's healing stew (+2 Vitality).
 * Each counts as one of the hero's food portions.
 */
export interface Meal {
  kind: 'prepared' | 'stew';
  spice?: Attribute;
}

export interface PlayerState {
  /** What the hero brought into this game (before the world's purse), so the game can add only what it earned to the hero (Jacob, 2026-12-21). */
  startGrowth?: import('./character').HeroGrowth;
  /** What the hero holding the party's card chose and what came of it, for the others of the party to read (Jacob, 2026-12-21). */
  eventReport?: { id: number; card: number; by: string; option?: number; step?: string; entries: LogEntry[] };
  /** The hero's latest fragments on the map, oldest first, so a Nakama can follow the route (Jacob, 2026-12-11). */
  trail?: number[];
  id: string;
  character: Character;
  position: number;
  start: number;
  /** Where the hero wakes after dying: the start, or the last city visited (Fountain of rebirth). */
  respawnAt: number;
  /** Fragments this player has revealed (each player has their own fog of war). */
  revealed: number[];
  /**
   * Every fragment this player has ever seen in this game, stepped on or only peeked, even if the dark
   * matter covered it again later (Jacob, 2026-12-04: the "reveal every fragment" goal counts each once).
   */
  seen?: number[];
  speedLeft: number;
  staminaLeft: number;
  /** Fragment the hero came from, so events can say "left" or "back". */
  cameFrom: number | null;
  roundsWithoutFood: number;
  actionsSinceCamp: number;
  inventory: Inventory;
  effects: Effect[];
  conditions: Condition[];
  /** Achievement and rule counters: successful hunts, meditations per monument, and so on. */
  counters: Record<string, number>;
  crossedRiver: boolean;
  /** An event card waiting for the player's choice. */
  /** `puzzle`: the card's mini-game is being played, and the card waits for its answer. */
  pendingEvent: { card: number; step: string; puzzle?: PuzzleState } | null;
  /**
   * A newly found fragment whose event card is still to be drawn: after the hero's first action there,
   * or when they try to leave or end the round without one (Jacob, 2026-11-28). Missing in older saves.
   */
  eventDue?: number | null;
  /**
   * The camp or end of turn the hero asked for as their first action on a new fragment: the card was drawn instead, and once
   * it is over the camp happens by itself (Jacob, 2026-12-11). Dropped when the hero is carried off, dies or cannot camp.
   */
  campAfter?: { action: Extract<Action, { type: 'camp' | 'endTurn' }>; cell: number } | null;
  combat: CombatState | null;
  /** Carries the Stone of Beginnings back to a city. */
  hasStone: boolean;
  /** Prepared portions among the food carried (missing in older saves). */
  meals?: Meal[];
  /** Tamed beasts following the hero (missing in older saves). */
  companions?: Companion[];
  /** Inside the dungeon: the room and the way back. The hero's position stays on the entrance fragment. */
  delve?: Delve | null;
  /** The hero journal while this game runs (missing in older saves). */
  journal?: GameJournal;
  /** Fragments a dream marked with a question mark (the journal's omens). */
  hints?: number[];
  /** Quests taken from notice boards (missing in older saves). */
  quests?: Quest[];
  /** Hero badges: deeds counted in this game and badges earned (missing in older saves). */
  badges?: import('./badges').GameBadges;
}

/** A change to a hero's stats or belongings, for the log and the app's floating numbers. */
export type Change =
  | { what: 'gold' | 'food' | 'xp' | 'vitality' | 'maxVitality'; amount: number }
  /** `ids`: which herbs came, so the result card can name each one (Jacob, 2026-11-30). */
  | { what: 'herbs'; amount: number; ids?: string[] }
  | { what: 'attribute'; attribute: Attribute; amount: number }
  | { what: 'effect'; target: string; amount: number; rounds: number }
  | { what: 'skill'; skill: string; amount: number }
  | { what: 'item'; item: string; amount: number }
  | { what: 'rune'; rune: string }
  | { what: 'stuck'; rounds: number }
  | { what: 'lostEverything' };

export type LogEntry =
  | { type: 'moved'; player: string; from: number; to: number; cost: number; pushed?: boolean }
  | { type: 'revealed'; player: string; cell: number; xp: number }
  | { type: 'eventDrawn'; player: string; cell: number; card: number }
  | { type: 'eventStep'; player: string; card: number; step: string }
  /** `paid`: what the choice cost, so the result card can say it (Jacob, 2026-11-30). */
  | { type: 'eventChoice'; player: string; card: number; step: string; option: number; paid?: { gold?: number; food?: number } }
  | { type: 'eventEnded'; player: string; card: number }
  /** A mini-game on an event card was played: `score` is what its result table read. */
  | { type: 'puzzle'; player: string; card: number; kind: string; score: number; won: boolean; helped: boolean | null }
  /**
   * An attribute test. On an event card it also carries `base`, the hero's own attribute before
   * modifiers, and `story`, what the throw meant for the scene: the result card says why it went so.
   */
  | { type: 'check'; player: string; attribute: Attribute; result: TestResult; base?: number; story?: Text }
  | { type: 'roll'; player: string; die: number; value: number }
  | { type: 'change'; player: string; change: Change }
  | { type: 'condition'; player: string; id: string; added: boolean }
  | { type: 'combatStarted'; player: string; foes: string[]; allies?: string[] }
  | ({ type: 'combat'; player: string; event: CombatEvent })
  | { type: 'combatEnded'; player: string; result: CombatResult; xp: number }
  | { type: 'camped'; player: string; cell: number; healed: number }
  | { type: 'ate'; player: string; foodLeft: number; healed?: number }
  | { type: 'hungry'; player: string; rounds: number; vitalityLost: number }
  | { type: 'died'; player: string }
  /** A thinking foe that killed the hero took all their gold. */
  | { type: 'robbed'; player: string; enemy: string; gold: number }
  | { type: 'respawned'; player: string; cell: number; place?: string }
  | { type: 'levelUp'; player: string; level: number; cards?: string[] }
  | { type: 'service'; player: string; service: string; cost: number }
  | { type: 'traded'; player: string; item: string; gold: number; bought: boolean }
  | { type: 'stoneTaken'; player: string; cell: number }
  | { type: 'won'; player: string; mode: string; xp: number; team?: boolean }
  | { type: 'gameEnded'; player: string; mode: string }
  /** A game mode's own moment (Jacob, 2026-12-04): a Shard found, a Trace, the Beast shown, the merchant met, the Dark closing in. `n` and `cell` say which. */
  | { type: 'mode'; player: string; what: ModeEvent; n?: number; cell?: number; card?: number }
  | { type: 'timedOut'; player: string }
  /** Trades between heroes on one fragment (Jacob, 2026-12-11). */
  | { type: 'offered'; player: string; to: string; offer: number }
  | { type: 'offerAnswered'; player: string; from: string; offer: number; accepted: boolean }
  /** A skill card was used or fired: `ok` says whether it worked, `roll` is its d6 or test roll. */
  | { type: 'card'; player: string; card: string; ok?: boolean; roll?: number; amount?: number }
  | { type: 'turnEnded'; player: string; next: string; round: number }
  /** A joint fight: who fights, whose move it is, and its end. */
  | { type: 'jointStarted'; player: string; heroes: string[]; cell: number }
  | { type: 'jointTurn'; player: string }
  | { type: 'jointEnded'; player: string }
  /** A party: invitations, answers, directions and its end (Jacob, 2026-12-21). `cell` is the fragment, or the one proposed. */
  | { type: 'party'; player: string; what: 'invited' | 'joined' | 'declined' | 'left' | 'dropped' | 'ended' | 'proposed' | 'agreed' | 'refused' | 'moved' | 'camped' | 'quest'; with?: string[]; cell?: number; from?: number; vote?: 'camp' | 'quest' }
  /** "Zaatakuj gracza": a duel between two heroes, its win (gold taken, a Key's cell if one changed hands) and the thing taken. */
  | { type: 'attacked'; player: string; target: string; cell: number }
  | { type: 'duelWon'; player: string; loser: string; gold: number; cell?: number }
  | { type: 'looted'; player: string; loser: string; item: string }
  /** A portion was prepared (Myrmid race rule, Seasoning) or made into a stew. */
  | { type: 'cooked'; player: string; meal: Meal }
  | { type: 'mealEaten'; player: string; meal: Meal }
  /** A tamed beast's bond was tested at the start of the turn: it grew, became lasting, or the beast left. */
  | { type: 'companion'; player: string; uid: string; enemy: string; bond: number; tame: boolean; left: boolean }
  /** A magic scroll read on the map; `amount` is Vitality healed. */
  | { type: 'scroll'; player: string; item: string; amount?: number; to?: number }
  /** Smelting: 3 pieces of gear melted into iron ore or a new common item. */
  | { type: 'smelted'; player: string; items: string[]; into: string }
  /** A skill card made an item: Tannery (a leather piece) or the Elder's Potion of Might. */
  | { type: 'crafted'; player: string; card: string; item: string }
  /** Reinforcement: +1 armour on a part of the body, for these materials. */
  | { type: 'reinforced'; player: string; slot: ArmourSlot; materials: string[] }
  /** The player picked these 5 skill cards to play with; `dropped` wait on the bench. */
  | { type: 'cardsKept'; player: string; cards: string[]; dropped: string[] }
  /** A game mission was reached and paid its XP. */
  | { type: 'mission'; player: string; mission: string; xp: number }
  /** Dungeon: went into a room (`card` when it played one), climbed out, or cleared a room. */
  | { type: 'room'; player: string; room: number; card?: number }
  | { type: 'roomCleared'; player: string; room: number; vault: boolean }
  | { type: 'leftDungeon'; player: string }
  /** A hero on the entrance fragment looked around: `found` when they noticed the way down. */
  | { type: 'dungeonSearch'; player: string; found: boolean }
  /** A trap's blow outside a fight: where it landed and what the armour there stopped. */
  | { type: 'hitSpot'; player: string; slot: import('@hp/content').ArmourSlot; armour: number; damage: number }
  /** A successful action used up the fragment's resource until round `until`. */
  | { type: 'depleted'; player: string; cell: number; action: TerrainAction; until: number }
  /** Fragments nobody stood on for 5 rounds went dark again, with new terrain beneath. */
  | { type: 'covered'; player: string; cells: number[] }
  /** The hero journal: an entry written, new traits, an Inspiration, a vow kept or broken, a chapter, a dream come true, a story told. */
  | { type: 'journal'; player: string; what: 'entry' | 'traits' | 'inspiration' | 'inspired' | 'vowKept' | 'vowBroken' | 'chapter' | 'omen' | 'story';
      rewarded?: boolean; traits?: string[]; vow?: string; xp?: number; until?: number; lesson?: string; ok?: boolean }
  /** A notice-board quest was taken, became ready, was handed in (with its reward) or dropped. */
  | { type: 'quest'; player: string; quest: string; what: 'taken' | 'ready' | 'done' | 'dropped'; xp?: number; gold?: number; item?: string }
  /** The foes of a bounty were beaten on its marked fragment. */
  | { type: 'bounty'; player: string; card: number }
  /** A hero badge was earned (shown with a short reveal). */
  | { type: 'badge'; player: string; badge: string }
  /** A Gift card earned for a rare deed (Jacob, 2026-12-10). */
  | { type: 'gift'; player: string; card: string }
  /** A kind of foe the hero meets for the first time ever: a small one-off XP bonus (Jacob, 2026-12-09, proposal 1.8). */
  | { type: 'firstMet'; player: string; foe: string; xp: number }
  | ({ player: string } & TerrainOutcome);

export interface GameState {
  /** Pairs of heroes (`a|b`, sorted) who have stood on one fragment: until then they are hidden from each other (Jacob, 2026-12-11). */
  met?: string[];
  /** Trades offered between heroes on one fragment, waiting for an answer. */
  offers?: Offer[];
  /** Parties travelling together (Jacob, 2026-12-21). */
  parties?: Party[];
  partySeq?: number;
  /** A joint fight of several heroes going on now; the main turn waits until it ends (Jacob, 2026-12-12). */
  joint?: JointFight;
  /** A duel was won: the winner picks one of the loser's things before anything else happens. */
  loot?: import('./pvp').Loot;
  offerSeq?: number;
  seed: string;
  rng: number;
  config: GameConfig;
  map: GameMap;
  players: PlayerState[];
  /** Player ids in turn order (highest Dexterity first). */
  turnOrder: string[];
  turnIndex: number;
  round: number;
  /** Event cards not drawn yet. Refilled from the whole deck when empty. */
  eventDeck: number[];
  /** Event cards the heroes drew in their latest games: they weigh less in this game's draws. */
  recentEvents?: number[];
  /** The town deck (cities, villages, inns), kept apart from the fragments' deck (missing in older saves). */
  townDeck?: number[];
  /** Notice boards by settlement fragment: which posting they show and what was taken (missing in older saves). */
  boards?: Record<number, Board>;
  /** `cell:action` → the round the resource is back (missing in older saves). */
  depleted?: Record<string, number>;
  /** `cell:action` → successes so far on a resource that lasts more than one (fishing on a lake); missing in older saves. */
  taken?: Record<string, number>;
  /** Fragment → the round it was discovered; it goes dark again 5 rounds later (missing in older saves). */
  lastVisit?: Record<number, number>;
  /** The game mode's own state (missing in older saves and in the Stone and Exploration games). */
  mode?: ModeState;
  /** Set when someone reaches the goal. */
  winner: string | null;
  /** A team mode was won: every hero of the game won together (Jacob, 2026-12-12). */
  teamWin?: boolean;
  /** Who won in a team mode: the heroes of the winning team (or teams, on a tie). Missing: everyone, when teamWin. */
  winners?: string[];
  /** Keys game: groups of heroes who are each other's Nakama and gather Keys together; others are rivals (Jacob, 2026-12-23). */
  teams?: string[][];
  /** The game ended without a winner: the Keys' moments all passed and too few were won (Jacob, 2026-12-14). */
  ended?: boolean;
  /** The map's dungeon (missing in games begun before dungeons). */
  dungeon?: Dungeon;
  /** Increases with every applied action; the server uses it to reject stale or double submits. */
  version: number;
  /** The most recent log entries (the server keeps the full history). */
  log: LogEntry[];
  /** Log entries written since the game began, so the app can tell which ones an action added. */
  logSeq: number;
}

/** Town services that cost gold or Stamina. */
/** 'portalStep' ends the escape from the Dark on the Portal's fragment, 'farewell' ends the caravan escort in a city (Jacob, 2026-12-06).
 * 'deliver': handing the Stone of Beginnings to the city's castle, which wins a Stone game. */
export type Service = 'meal' | 'stay' | 'gossip' | 'train' | 'sharpen' | 'story' | 'deliver' | 'portalStep' | 'farewell';

/** A side of the map, where a hero stands before stepping onto it. */
export type Side = 'N' | 'E' | 'S' | 'W';
export const SIDES: Side[] = ['N', 'E', 'S', 'W'];
/** The position of a hero who has not stepped onto the map yet. */
export const OUTSIDE = -1;

export type Action =
  | { type: 'move'; to: number }
  /** The first step: from the starting place outside the map onto the middle fragment of a side. */
  | { type: 'enter'; side: Side }
  /** `research`: the Mystic's Researcher card, 1 more Stamina for a permanent +1 Intelligence. */
  | { type: 'camp'; research?: boolean; /** A card used only while camping (Way of the Warrior, Teacher), and its target. */ card?: string; target?: string }
  /** Play a skill card outside a fight; `target` picks the companion for Teacher. */
  | { type: 'card'; card: string; target?: string }
  /** Choose the 5 skill cards to keep when a new level brought more (the rest are gone). */
  | { type: 'keepCards'; cards: string[] }
  /** Runemaster's Reinforcement in a city or village: 3 basic materials for +1 armour on a part of the body. */
  | { type: 'reinforce'; slot: ArmourSlot }
  | { type: 'terrain'; action: TerrainAction }
  | { type: 'event'; option: number }
  /** The answer to the event's mini-game. */
  | { type: 'puzzle'; answer: PuzzleAnswer }
  | { type: 'combat'; move: CombatMove }
  | { type: 'use'; item: string }
  | { type: 'equip'; item: string }
  /** Takes a worn ring, amulet, earrings or talisman off into the bag. */
  | { type: 'unequip'; item: string }
  | { type: 'read'; item: string }
  | { type: 'service'; service: Service }
  /** `item` is 'food', a material, a herb or an item id. */
  | { type: 'buy'; item: string }
  | { type: 'sell'; item: string }
  | { type: 'portal'; to: number }
  /** Myrmids prepare a portion of food; a Gourmet may season it with an attribute. */
  | { type: 'cook'; spice?: Attribute }
  /** Read a magic scroll on the map: Healing, Renewal, or Teleport to `to`. */
  | { type: 'scroll'; item: string; to?: number }
  /** Runemaster's Smelting in a city: 3 weapons or armour pieces into iron ore or a common item. */
  | { type: 'smelt'; into: 'ore' | 'item' }
  | { type: 'spend'; bonus: Partial<Attributes> }
  /** Eat this round's meal: the hero has to do it themselves before the turn ends, or go hungry. */
  | { type: 'eat' }
  /** Inside or into the dungeon: walk to a room (from the entrance, one of its first rooms), or climb out. */
  | { type: 'dungeon'; to: number | 'exit' }
  /** The hero journal at the campfire; any player may write, even out of turn. No `entry` closes it unwritten. */
  | { type: 'journal'; entry?: JournalWrite }
  /** Notice board: take a posted quest (`id` is the quest), hand one in or drop it (`id` is its uid). */
  | { type: 'quest'; op: 'take' | 'handIn' | 'drop'; id: string }
  /**
   * The player closed the result of a plain action (hunting, gathering...): the fragment's waiting card is drawn now.
   * Does nothing when no card waits (Jacob, 2026-12-04).
   */
  | { type: 'settle' }
  /** A trade offered to a hero on the same fragment; they answer it in their own turn (Jacob, 2026-12-11). */
  | { type: 'offer'; to: string; give: Goods; want: Goods }
  | { type: 'answerOffer'; offer: number; accept: boolean }
  /** Attack another hero on the same fragment (rivalry only, Jacob 2026-12-12). */
  | { type: 'attack'; target: string }
  /** The winner of a duel takes one of the loser's things. */
  | { type: 'loot'; item: string }
  /** Travelling together (Jacob, 2026-12-21): the leader invites heroes here, each answers in their own turn. */
  | { type: 'partyInvite'; to: string[] }
  | { type: 'partyAnswer'; accept: boolean }
  /** The leader's direction, or (with `partyVote`) a member's: the fragment the party would step onto. */
  | { type: 'partyMove'; to: number }
  /** Answer to a proposed direction: yes, or no with a direction of one's own. */
  | { type: 'partyVote'; yes: boolean; to?: number }
  /** A member proposes that the whole party camps, or takes a quest from this board; the others vote (Jacob, 2026-12-21). */
  | { type: 'partyCamp' }
  | { type: 'partyQuest'; id: string }
  | { type: 'partyLeave' }
  /** Leaves the party's event card to the next hero and ends the turn. */
  | { type: 'partyPass' }
  | { type: 'endTurn' };

export interface NewPlayer {
  id: string;
  character: import('./character').CharacterInput;
}
