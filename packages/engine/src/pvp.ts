/**
 * "Zaatakuj gracza" (Jacob, 2026-12-12/14/15): in any multiplayer game a hero may attack another hero standing on
 * the same fragment. The duel is real: the two move in turn, each with their own dice, 2 hours a move (as in a
 * joint fight), and a hero who does not move in time defends themselves with a plain blow.
 * The winner takes the loser's Key (the last one they won), always all their gold, and one thing of the winner's
 * choice from what the loser carries or wears. The loser dies as before: they wake at the nearest safe place.
 *
 * In the rules each hero fights a "mirror" of the other: a foe made from the other hero's attributes, Vitality,
 * weapon and armour. The mirror never strikes by itself (it is idle in every move); the other hero strikes only in
 * their own move, and every wound dealt to the mirror is a wound of the hero it mirrors.
 */
import { ENEMIES, ITEMS, type Enemy } from '@hp/content';
import { heroArmour, heroWeapon, type Foe } from './combat';
import { EngineError } from './errors';
import { endJoint } from './joint';
import { partyOf } from './party';
import { together } from './meeting';
import { gainXp, log, respawn } from './progress';
import type { GameState, PlayerState } from './state';
import { suddenDex } from './terrain';


/** XP for beating another hero: a base and their level. */
export const PVP_XP_BASE = 5;

export const PVP_PREFIX = 'pvp:';
export const pvpEnemyId = (playerId: string) => `${PVP_PREFIX}${playerId}`;
export const isPvpEnemy = (enemy: string) => enemy.startsWith(PVP_PREFIX);

/** What the winner chooses from: the loser's bag, worn armour and jewellery (the weapon stays in their hand). */
export interface Loot {
  winner: string;
  loser: string;
  items: string[];
}

/** The rules' picture of a hero as a foe (registered under `pvp:<id>`, so the fight code and the app both see it). */
export function heroAsEnemy(p: PlayerState): Enemy {
  const a = p.character.attributes;
  const weapon = heroWeapon(p);
  const armour = heroArmour(p);
  const enemy: Enemy = {
    id: pvpEnemyId(p.id),
    name: { pl: p.character.name, en: p.character.name },
    kind: 'human',
    dex: a.dex, str: a.str, wil: a.wil, int: a.int, com: a.com,
    vitality: p.character.maxVitality,
    weapon: { name: weapon.name, power: weapon.power, ...(weapon.ranged ? { ranged: true } : { blade: true }) },
    armour,
    xp: PVP_XP_BASE + p.character.level,
    traits: [],
  };
  // Not enumerable: lists of every foe (puzzles, the journal) never see heroes, so games stay the same on replay.
  Object.defineProperty(ENEMIES, enemy.id, { value: enemy, enumerable: false, configurable: true, writable: true });
  return enemy;
}

/** Registers every hero of a running duel as a foe; the app calls it on each state it shows. */
export function registerPvp(state: Pick<GameState, 'joint' | 'players'>) {
  if (!state.joint?.pvp) return;
  for (const id of state.joint.heroes) {
    const p = state.players.find((x) => x.id === id);
    if (p) heroAsEnemy(p);
  }
}

/** The mirror of a hero, as the other one fights it. */
function mirror(p: PlayerState): Foe {
  return {
    uid: `pvp-${p.id}`, enemy: pvpEnemyId(p.id), vitality: p.character.vitality, maxVitality: p.character.maxVitality,
    attacks: 0, stunned: false, poisoned: false, hits: 0,
  };
}

const opponentOf = (state: GameState, p: PlayerState) => {
  const j = state.joint!;
  return state.players.find((x) => x.id !== p.id && j.heroes.includes(x.id))!;
};

/** Why this hero may not attack that one now, or null when they may. */
export function attackBlock(state: GameState, attacker: PlayerState, targetId: string): string | null {
  // Every multiplayer game (Jacob, 2026-12-15: "atak ma działać wszędzie w grze multiplayer").
  if (!state.config.multiplayer) return 'pvp.mode';
  const target = state.players.find((p) => p.id === targetId);
  if (!target || !together(attacker, target)) return 'pvp.notHere';
  if (state.joint || state.loot) return 'pvp.busy';
  // Heroes travelling together do not turn on each other (Jacob, 2026-12-21).
  if (partyOf(state, attacker.id)?.members.includes(targetId)) return 'pvp.party';
  if (attacker.combat || attacker.pendingEvent || target.combat || target.pendingEvent) return 'pvp.busy';
  if (attacker.character.vitality <= 0 || target.character.vitality <= 0) return 'pvp.busy';
  return null;
}

/** The attack: both heroes are drawn into a duel; the faster one (initiative) moves first. */
export function startDuel(state: GameState, attacker: PlayerState, targetId: string) {
  const why = attackBlock(state, attacker, targetId);
  if (why) throw new EngineError(why, why === 'pvp.mode' ? 'Heroes fight each other only in a multiplayer game.' : why === 'pvp.notHere' ? 'That hero is not here.' : why === 'pvp.party' ? 'You travel together.' : 'Not now.');
  const target = state.players.find((p) => p.id === targetId)!;
  heroAsEnemy(attacker);
  heroAsEnemy(target);
  const initiative = (p: PlayerState) => p.character.attributes.dex + suddenDex(p);
  // The attacker strikes first unless the other is faster.
  const order = initiative(target) > initiative(attacker) ? [target, attacker] : [attacker, target];
  for (const p of [attacker, target]) {
    p.combat = { foes: [mirror(opponentOfPair(p, attacker, target))], turn: 1, focus: false, heroStunned: false, reloading: false, onWin: [], joint: true, round: state.round };
  }
  state.joint = { cell: attacker.position, owner: attacker.id, heroes: order.map((p) => p.id), next: 0, round: 0, foes: [], pvp: true };
  log(state, { type: 'attacked', player: attacker.id, target: target.id, cell: attacker.position });
  log(state, { type: 'jointStarted', player: attacker.id, heroes: order.map((p) => p.id), cell: attacker.position });
  log(state, { type: 'jointTurn', player: order[0]!.id });
}

const opponentOfPair = (p: PlayerState, a: PlayerState, b: PlayerState) => (p.id === a.id ? b : a);

/** Before a duel move: the mover's foe is the other hero as they are now, and it never strikes by itself. */
export function pvpTurnFor(state: GameState, player: PlayerState): { idle: string[]; foeTicks: boolean } {
  const other = opponentOf(state, player);
  heroAsEnemy(player);
  heroAsEnemy(other);
  const c = player.combat!;
  const old = c.foes.find((f) => f.uid === `pvp-${other.id}`);
  // Marks on the mirror (bleeding, burning, a daze...) stay from move to move; its Vitality is the hero's own.
  const m = old ?? mirror(other);
  m.vitality = other.character.vitality;
  m.maxVitality = other.character.maxVitality;
  c.foes = [m];
  return { idle: [m.uid], foeTicks: true };
}

/** After a duel move: wounds dealt to the mirror are the other hero's wounds; then the duel goes on or ends. */
export function afterPvpMove(state: GameState, player: PlayerState, result: string) {
  const j = state.joint!;
  const other = opponentOf(state, player);
  const m = player.combat?.foes[0];
  if (m) other.character.vitality = Math.max(0, Math.min(other.character.maxVitality, m.vitality));
  if (result === 'won' || other.character.vitality <= 0) return pvpWin(state, player, other);
  if (result === 'lost' || player.character.vitality <= 0) return pvpWin(state, other, player);
  if (result !== 'ongoing') {
    // Fled or slipped away: the duel is over for both; the other hero stays where they are.
    if (other.combat) log(state, { type: 'combatEnded', player: other.id, result: 'fled', xp: 0 });
    other.combat = null;
    player.combat = null;
    const owner = state.players.find((p) => p.id === j.owner)!;
    owner.speedLeft = 0;
    owner.staminaLeft = 0;
    endJoint(state, player.id);
    return;
  }
  j.next++;
  if (j.next >= j.heroes.length) {
    j.next = 0;
    j.round++;
  }
  log(state, { type: 'jointTurn', player: j.heroes[j.next]! });
}

/** The duel is won: XP, the loser's last Key, all their gold, and the winner's pick of one of their things. */
export function pvpWin(state: GameState, winner: PlayerState, loser: PlayerState) {
  const xp = PVP_XP_BASE + loser.character.level;
  // A fight takes the rest of the round of the hero whose turn it is (the attacker), as any fight does.
  const owner = state.players.find((p) => p.id === state.joint?.owner);
  if (owner) {
    owner.speedLeft = 0;
    owner.staminaLeft = 0;
  }
  winner.combat = null;
  loser.combat = null;
  endJoint(state, winner.id);
  log(state, { type: 'combatEnded', player: winner.id, result: 'won', xp });
  gainXp(state, winner, xp);
  log(state, { type: 'combatEnded', player: loser.id, result: 'lost', xp: 0 });
  const gold = loser.character.gold;
  winner.character.gold += gold;
  loser.character.gold = 0;
  const key = stealKey(state, winner, loser);
  // The Stone of Beginnings goes with the duel too: the winner carries it on.
  if (loser.hasStone) {
    loser.hasStone = false;
    winner.hasStone = true;
    log(state, { type: 'stoneTaken', player: winner.id, cell: winner.position });
  }
  log(state, { type: 'duelWon', player: winner.id, loser: loser.id, gold, ...(key !== null ? { cell: key } : {}) });
  const items = lootable(loser);
  if (items.length) state.loot = { winner: winner.id, loser: loser.id, items };
  loser.character.vitality = 0;
  respawn(state, loser);
}

/** The loser's last Key goes to the winner (Jacob, 2026-12-14). */
function stealKey(state: GameState, winner: PlayerState, loser: PlayerState): number | null {
  const k = state.mode?.keys;
  if (!k) return null;
  const cell = [...k.order].reverse().find((c) => k.taken[c] === loser.id);
  if (cell === undefined) return null;
  k.taken[cell] = winner.id;
  // In the rivalry the Key counts as won now, by the winner.
  k.order.splice(k.order.indexOf(cell), 1);
  k.order.push(cell);
  loser.counters.keys = Math.max(0, (loser.counters.keys ?? 0) - 1);
  winner.counters.keys = (winner.counters.keys ?? 0) + 1;
  return cell;
}

function lootable(p: PlayerState): string[] {
  const eq = p.character.equipment;
  return [...p.inventory.items, ...eq.armour, ...(eq.jewelry ?? [])].filter((id) => ITEMS[id]);
}

/** The winner takes the thing they chose (in their move; the clock picks the first one for an absent winner). */
export function takeLoot(state: GameState, winner: PlayerState, item: string) {
  const loot = state.loot;
  if (!loot || loot.winner !== winner.id) throw new EngineError('pvp.noLoot', 'Nothing to take.');
  if (!loot.items.includes(item)) throw new EngineError('pvp.noItem', 'That is not among the loser\'s things.');
  const loser = state.players.find((p) => p.id === loot.loser)!;
  const eq = loser.character.equipment;
  const from = loser.inventory.items.includes(item) ? loser.inventory.items : eq.armour.includes(item) ? eq.armour : eq.jewelry ?? [];
  from.splice(from.indexOf(item), 1);
  winner.inventory.items.push(item);
  delete state.loot;
  log(state, { type: 'looted', player: winner.id, loser: loser.id, item });
}
