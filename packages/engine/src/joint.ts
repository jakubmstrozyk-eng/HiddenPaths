/**
 * Joint fights (Jacob, 2026-12-12): when a fight breaks out on a fragment where other heroes of the same team stand,
 * they all fight it together, for real. Every player throws their own dice in their own move; the heroes move in
 * order of initiative (Dexterity), and each foe strikes one of them each round. The main turn waits meanwhile and
 * goes back to the hero whose fight it was. XP from the fight is split between the fighters.
 */
import { isTeamMode } from './config';
import type { Foe } from './combat';
import { suddenDex } from './terrain';
import { log } from './progress';
import { partyOf } from './party';
import { teamOf } from './modes';
import type { GameState, PlayerState } from './state';

export interface JointFight {
  /** The fragment of the fight. */
  cell: number;
  /** The hero whose fight it was: the card's rewards are theirs, and the main turn goes back to them. */
  owner: string;
  /** Heroes still fighting, in the order they move (initiative). */
  heroes: string[];
  /** Whose move it is, as an index into `heroes`. */
  next: number;
  /** Rounds of the joint fight so far (from 0): turns which foe strikes which hero. */
  round: number;
  /** The foes, shared by every fighter. */
  foes: Foe[];
  /** A duel between two heroes ("Zaatakuj gracza", see pvp.ts): each fights a mirror of the other. */
  pvp?: true;
  /** A party's fight (Jacob, 2026-12-21): the whole party fights, with the party's longer time for a move. */
  party?: true;
}

/** Hours a hero has for a move in a joint fight; then they defend themselves (Jacob, 2026-12-12). */
export const JOINT_MOVE_HOURS = 2;

/** Hours for a move in a party's fight (Jacob, 2026-12-21). */
export const PARTY_MOVE_HOURS = 12;

/** Hours for a move in the joint fight on now. */
export const jointHours = (state: Pick<GameState, 'joint'>) => (state.joint?.party ? PARTY_MOVE_HOURS : JOINT_MOVE_HOURS);

/** The hero whose move it is in the joint fight, when one is on. */
export function jointMover(state: Pick<GameState, 'joint' | 'players'>): PlayerState | null {
  const j = state.joint;
  if (!j) return null;
  return state.players.find((p) => p.id === j.heroes[j.next]) ?? null;
}

/** Can this hero be drawn into a teammate's fight here? */
function free(state: GameState, p: PlayerState, cell: number) {
  return p.position === cell && !p.combat && !p.pendingEvent && !p.delve && p.character.vitality > 0;
}

/**
 * Called after an action: a fight that has just broken out becomes a joint one when teammates stand on the
 * fragment. Only in team modes; never in the dungeon, where heroes delve alone.
 */
export function maybeStartJoint(state: GameState, player: PlayerState) {
  const c = player.combat;
  if (state.joint || !c || c.joint || c.turn !== 1 || player.delve || state.winner) return;
  // Teammates in a team mode, and the heroes of a party in any mode (Jacob, 2026-12-21).
  const party = partyOf(state, player.id);
  const team = isTeamMode(state.config.winMode);
  const others = state.players.filter((p) => p.id !== player.id && free(state, p, player.position) && ((team && teamOf(state, player.id).includes(p.id)) || party?.members.includes(p.id)));
  if (!others.length) return;
  const initiative = (p: PlayerState) => p.character.attributes.dex + suddenDex(p);
  const seat = (p: PlayerState) => state.turnOrder.indexOf(p.id);
  const fighters = [player, ...others].sort((a, b) => initiative(b) - initiative(a) || seat(a) - seat(b));
  c.joint = true;
  for (const p of others) {
    p.combat = { foes: [], turn: 1, focus: false, heroStunned: false, reloading: false, onWin: [], joint: true, ...(c.round !== undefined ? { round: c.round } : {}), ...(c.wet ? { wet: true } : {}) };
  }
  state.joint = { cell: player.position, owner: player.id, heroes: fighters.map((p) => p.id), next: 0, round: 0, foes: c.foes, ...(party ? { party: true as const } : {}) };
  syncFoes(state);
  log(state, { type: 'jointStarted', player: player.id, heroes: fighters.map((p) => p.id), cell: player.position });
  log(state, { type: 'jointTurn', player: fighters[0]!.id });
}

/** Every fighter sees the shared foes as they are now. */
export function syncFoes(state: GameState) {
  const j = state.joint!;
  for (const id of j.heroes) {
    const p = state.players.find((x) => x.id === id);
    if (p?.combat) p.combat.foes = id === j.heroes[j.next] ? j.foes : structuredClone(j.foes);
  }
}

/** What the mover's combat turn needs: the foes that strike someone else this round, and whether foes' wounds tick now. */
export function jointTurnFor(state: GameState, player: PlayerState): { idle: string[]; foeTicks: boolean } {
  const j = state.joint!;
  player.combat!.foes = j.foes;
  const n = j.heroes.length;
  const me = j.heroes.indexOf(player.id);
  const idle = j.foes.filter((f, i) => (i + j.round) % n !== me).map((f) => f.uid);
  return { idle, foeTicks: j.next === n - 1 };
}

/** After a fighter's move: drop the hero if they left the fight, then pass the move on, or end the joint fight. */
export function afterJointMove(state: GameState, player: PlayerState, left: boolean) {
  const j = state.joint!;
  const at = j.heroes.indexOf(player.id);
  // A hero who left (won, fled, fell) is dropped; the next one slides into their place.
  if (left) j.heroes.splice(at, 1);
  else j.next++;
  if (!j.heroes.length || j.foes.every((f) => f.vitality <= 0)) return endJoint(state, player.id);
  if (j.next >= j.heroes.length) {
    j.next = 0;
    j.round++;
  }
  syncFoes(state);
  log(state, { type: 'jointTurn', player: j.heroes[j.next]! });
}

export function endJoint(state: GameState, by: string) {
  delete state.joint;
  log(state, { type: 'jointEnded', player: by });
}
