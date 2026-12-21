/**
 * Travelling together (Jacob, 2026-12-21). Heroes standing on one fragment of a multiplayer game may form a party:
 * - The leader invites the others here; each answers in their own turn (no answer = no).
 * - The leader proposes a direction; every other member answers in their own turn: yes, or no with their own
 *   direction, which then goes to all the others (no answer = yes, so the party never waits on an absent hero).
 *   Once everyone agrees, the whole party steps onto the fragment at once.
 * - The new fragment is revealed for everyone and its card is drawn at once, one card for the whole party. The hero
 *   whose turn it is takes it (or leaves it to the next); whatever they choose, they choose for everyone.
 *   Vitality, effects and conditions fall on every hero as on one; gold, food and experience are the same for each
 *   hero; items and materials stay single, with the hero who chose.
 * - A fight on the way is fought by the whole party (joint fight, 12 hours a move).
 * - Once on the fragment, each hero acts alone (hunting, mining...; the fragment's resources do not grow with the
 *   party). Only leaving, camping and taking a quest are decided together, by vote (12 hours each, no answer = yes).
 * The party breaks up when the heroes are no longer on one fragment, or when a hero leaves it.
 */
import { EngineError } from './errors';
import { openNeighbours } from './modes';
import { gainXp, log } from './progress';
import { OUTSIDE, type GameState, type LogEntry, type PlayerState } from './state';
import { together } from './meeting';

export interface PartyPlan {
  /** What the party votes on: a direction to walk, a camp, or a quest from the notice board (Jacob, 2026-12-21). */
  kind: 'move' | 'camp' | 'quest';
  /** For a direction: the fragment the party would step onto. */
  to: number;
  /** For a quest: the posting's id. */
  quest?: string;
  /** The hero who proposed it. */
  by: string;
  /** Members who agreed (the proposer counts). */
  yes: string[];
  /** How many proposals came before this one in this round of talk (0 for the leader's first). */
  n: number;
}

export interface Party {
  id: number;
  leader: string;
  /** Heroes who joined, the leader first. */
  members: string[];
  /** Invited and not yet answered. */
  invited: string[];
  /** The fragment the party stands on. */
  cell: number;
  plan?: PartyPlan;
  /** The party's event card, drawn on arrival, waiting for a hero to take it up. */
  card?: { card: number; step: string };
  /** The hero deciding the party's card now; their choices count for everyone. */
  holder?: string;
  /** The log position when the holder took the card: what happened since is the card's result. */
  since?: number;
}

/** Counter-proposals allowed after the leader's direction; then the last proposal stands for a plain yes or leaving. */
export const PARTY_COUNTERS = 3;

/** The party this hero has joined, once it has at least two members. */
export function partyOf(state: Pick<GameState, 'parties'>, id: string): Party | undefined {
  return state.parties?.find((p) => p.members.length >= 2 && p.members.includes(id));
}

/** The party this hero stands in or is invited to (also while it has only the leader). */
function anyPartyOf(state: Pick<GameState, 'parties'>, id: string): Party | undefined {
  return state.parties?.find((p) => p.members.includes(id));
}

/** The party that invited this hero. */
export function invitedBy(state: Pick<GameState, 'parties'>, id: string): Party | undefined {
  return state.parties?.find((p) => p.invited.includes(id));
}

const hero = (state: GameState, id: string) => state.players.find((p) => p.id === id);

/** Heroes the player may invite now: standing here, not in a party, not invited, not busy. */
export function invitable(state: GameState, player: PlayerState): PlayerState[] {
  if (!state.config.multiplayer || state.winner || state.ended || player.position === OUTSIDE || player.delve) return [];
  const mine = anyPartyOf(state, player.id);
  if (mine && mine.leader !== player.id) return [];
  return state.players.filter((p) => together(player, p) && !anyPartyOf(state, p.id) && !invitedBy(state, p.id) && p.character.vitality > 0);
}

export function invite(state: GameState, player: PlayerState, to: string[]) {
  const ok = new Set(invitable(state, player).map((p) => p.id));
  const ids = [...new Set(to)].filter((id) => ok.has(id));
  if (!ids.length || ids.length !== new Set(to).size) throw new EngineError('party.invite', 'You can invite only heroes standing here who are free.');
  state.partySeq = (state.partySeq ?? 0) + 1;
  let party = anyPartyOf(state, player.id);
  if (!party) {
    party = { id: state.partySeq, leader: player.id, members: [player.id], invited: [], cell: player.position };
    (state.parties ??= []).push(party);
  }
  party.invited.push(...ids);
  log(state, { type: 'party', player: player.id, what: 'invited', with: ids, cell: player.position });
}

/** A hero answers the invitation, in their own turn. */
export function answerInvite(state: GameState, player: PlayerState, accept: boolean) {
  const party = invitedBy(state, player.id);
  if (!party) throw new EngineError('party.noInvite', 'Nobody invited you.');
  party.invited = party.invited.filter((id) => id !== player.id);
  if (accept) {
    party.members.push(player.id);
    // A plan made before the new member joined needs their word too.
    if (party.plan) party.plan = undefined;
  }
  log(state, { type: 'party', player: player.id, what: accept ? 'joined' : 'declined', with: [party.leader], cell: party.cell });
}

/** Leaves the party (or the leader dissolves it for everyone who is not yet in). */
export function leave(state: GameState, player: PlayerState, what: 'left' | 'dropped' = 'left') {
  const party = anyPartyOf(state, player.id);
  if (!party) throw new EngineError('party.none', 'You are not in a party.');
  party.members = party.members.filter((id) => id !== player.id);
  if (party.leader === player.id) party.leader = party.members[0] ?? player.id;
  if (party.holder === player.id) party.holder = undefined;
  party.plan = undefined;
  log(state, { type: 'party', player: player.id, what, with: party.members, cell: party.cell });
}

/** Fragments the whole party can step to from where it stands. */
export function partyRoutes(state: GameState, party: Party, blocked: (p: PlayerState, to: number) => boolean): number[] {
  const members = party.members.map((id) => hero(state, id)).filter((p): p is PlayerState => !!p);
  if (!members.length) return [];
  return openNeighbours(state, party.cell).filter((n) => !members.some((m) => blocked(m, n)));
}

/** The leader's first direction. Everyone else answers in their own turn. */
export function propose(state: GameState, player: PlayerState, party: Party, to: number, routes: number[], by: PlayerState = player, n = 0) {
  if (!routes.includes(to)) throw new EngineError('party.route', 'The party cannot go that way.');
  begin(state, party, { kind: 'move', to, by: by.id, yes: [by.id], n });
}

/** A member proposes the party camps here, or takes a quest from the board; the others vote. */
export function proposeTogether(state: GameState, player: PlayerState, party: Party, kind: 'camp' | 'quest', quest?: string) {
  begin(state, party, { kind, to: party.cell, ...(quest ? { quest } : {}), by: player.id, yes: [player.id], n: 0 });
}

function begin(state: GameState, party: Party, plan: PartyPlan) {
  if (party.members.length < 2) throw new EngineError('party.small', 'A party needs at least two heroes.');
  if (party.invited.length) throw new EngineError('party.waiting', 'Wait for the invited heroes to answer first.');
  if (party.plan) throw new EngineError('party.plan', 'A decision is already waiting for answers.');
  party.plan = plan;
  log(state, { type: 'party', player: plan.by, what: 'proposed', with: party.members.filter((id) => id !== plan.by), cell: plan.to, ...(plan.kind !== 'move' ? { vote: plan.kind } : {}) });
}

/** Whether the hero has a direction to answer now. */
export function planFor(state: GameState, id: string): { party: Party; plan: PartyPlan } | null {
  const party = partyOf(state, id);
  return party?.plan && !party.plan.yes.includes(id) ? { party, plan: party.plan } : null;
}

/** A vote on the direction: returns true when everyone agrees and the party goes. */
export function vote(state: GameState, player: PlayerState, party: Party, yes: boolean, counter: number | undefined, routes: number[]): boolean {
  const plan = party.plan;
  if (!plan || plan.yes.includes(player.id)) throw new EngineError('party.noPlan', 'There is no direction to answer.');
  if (yes) {
    plan.yes.push(player.id);
    log(state, { type: 'party', player: player.id, what: 'agreed', cell: plan.to, ...(plan.kind !== 'move' ? { vote: plan.kind } : {}) });
    return party.members.every((id) => plan.yes.includes(id));
  }
  // A camp or a quest has no other way to propose: a no simply ends the vote.
  if (plan.kind !== 'move') {
    party.plan = undefined;
    log(state, { type: 'party', player: player.id, what: 'refused', vote: plan.kind, cell: plan.to });
    return false;
  }
  if (plan.n >= PARTY_COUNTERS) throw new EngineError('party.counters', 'Enough proposals: agree, or leave the party.');
  if (counter === undefined || counter === plan.to || !routes.includes(counter)) throw new EngineError('party.route', 'Propose another way the party can go.');
  party.plan = { kind: 'move', to: counter, by: player.id, yes: [player.id], n: plan.n + 1 };
  log(state, { type: 'party', player: player.id, what: 'proposed', with: party.members.filter((id) => id !== player.id), cell: counter, ...(plan.to !== counter ? { from: plan.to } : {}) });
  return false;
}

/** The hero ended their turn (or ran out of time) without answering: no to an invitation, yes to a direction. */
export function passTurn(state: GameState, player: PlayerState, routes: (party: Party) => number[]): { party: Party } | null {
  const invite = invitedBy(state, player.id);
  if (invite) answerInvite(state, player, false);
  const open = planFor(state, player.id);
  if (!open) return null;
  return vote(state, player, open.party, true, undefined, routes(open.party)) ? { party: open.party } : null;
}

/** What a chooser had before an event card, to see what the choice did. */
export interface Before {
  gold: number;
  food: number;
  vitality: number;
  maxVitality: number;
  xp: number;
  effects: string[];
  conditions: string[];
}

export function snapshot(p: PlayerState): Before {
  const c = p.character;
  return { gold: c.gold, food: c.food, vitality: c.vitality, maxVitality: c.maxVitality, xp: c.xp, effects: p.effects.map((e) => JSON.stringify(e)), conditions: p.conditions.map((e) => JSON.stringify(e)) };
}

/**
 * What the chooser's choice did, for the others of the party: the same loss of Vitality, effects and conditions for
 * each; the same gold, food and experience for each (so gold grows with the number of heroes). `paid` is what the
 * choice cost the chooser: it stays with them. Items and materials are not shared.
 */
export function shareOutcome(state: GameState, party: Party, chooser: PlayerState, before: Before, paid: { gold?: number; food?: number } = {}) {
  const c = chooser.character;
  const dGold = c.gold - before.gold + (paid.gold ?? 0);
  const dFood = c.food - before.food + (paid.food ?? 0);
  const dVit = c.vitality - before.vitality;
  const dMax = c.maxVitality - before.maxVitality;
  const dXp = c.xp - before.xp;
  const effects = chooser.effects.filter((e) => !before.effects.includes(JSON.stringify(e)));
  const conditions = chooser.conditions.filter((e) => !before.conditions.includes(JSON.stringify(e)));
  for (const id of party.members) {
    const other = hero(state, id);
    if (!other || other === chooser || other.character.vitality <= 0) continue;
    const oc = other.character;
    const note = (what: 'gold' | 'food' | 'vitality' | 'maxVitality' | 'xp', amount: number) => log(state, { type: 'change', player: other.id, change: { what, amount } });
    if (dGold) { oc.gold = Math.max(0, oc.gold + dGold); note('gold', dGold); }
    if (dFood) { oc.food = Math.max(0, oc.food + dFood); note('food', dFood); }
    if (dMax) { oc.maxVitality += dMax; oc.vitality += dMax; note('maxVitality', dMax); }
    if (dVit) { oc.vitality = Math.min(oc.maxVitality, oc.vitality + dVit); note('vitality', dVit); }
    if (dXp > 0) { gainXp(state, other, dXp); note('xp', dXp); }
    for (const e of effects) other.effects.push(structuredClone(e));
    for (const e of conditions) {
      if (other.conditions.some((x) => JSON.stringify(x) === JSON.stringify(e))) continue;
      other.conditions.push(structuredClone(e));
      log(state, { type: 'condition', player: other.id, id: (e as { id: string }).id, added: true });
    }
  }
}

/** The party's card goes to the hero whose turn it is: what they choose, they choose for everyone. */
export function claimCard(state: GameState, player: PlayerState) {
  const party = partyOf(state, player.id);
  if (!party?.card || state.joint || state.loot || player.pendingEvent || player.combat || player.delve || player.position !== party.cell) return;
  player.pendingEvent = party.card;
  party.card = undefined;
  party.holder = player.id;
  party.since = state.logSeq;
}

/**
 * The card is over: every other hero of the party gets a report of what the holder chose and what came of it
 * (their own gains and losses, and what the holder did), to read when their screen opens (Jacob, 2026-12-21).
 */
export function reportCard(state: GameState, party: Party, chooser: PlayerState, card: number) {
  const since = party.since ?? state.logSeq;
  party.since = undefined;
  const made = Math.max(0, Math.min(state.log.length, state.logSeq - since));
  const fresh = made ? state.log.slice(state.log.length - made) : [];
  const pick = fresh.find((e): e is Extract<LogEntry, { type: 'eventChoice' }> => e.type === 'eventChoice' && e.player === chooser.id);
  for (const id of party.members) {
    const other = hero(state, id);
    if (!other || other === chooser) continue;
    const entries = fresh.filter((e) => e.type !== 'party' && e.type !== 'roll' && 'player' in e && (e.player === chooser.id || e.player === id));
    other.eventReport = { id: state.logSeq, card, by: chooser.id, ...(pick ? { option: pick.option, step: pick.step } : {}), entries: structuredClone(entries) };
  }
}

/** The hero holding the party's card, if this hero is the one. */
export function holdsCard(state: GameState, player: PlayerState): Party | undefined {
  const party = partyOf(state, player.id);
  return party && party.holder === player.id && player.pendingEvent ? party : undefined;
}

/** A holder who has not touched the card may leave it to the next hero (the card goes back, the turn ends). */
export function releaseCard(state: GameState, player: PlayerState) {
  const party = holdsCard(state, player);
  if (!party || player.pendingEvent!.step !== 'start' || player.pendingEvent!.puzzle) throw new EngineError('party.card', 'You cannot hand the card on now.');
  party.card = player.pendingEvent!;
  player.pendingEvent = null;
  party.holder = undefined;
}

/**
 * After every action: parties lose heroes who are no longer standing with them, invitations lapse, and a card waiting
 * for a party that broke up goes to the hero who is left.
 */
export function settleParties(state: GameState) {
  if (!state.parties?.length) {
    delete state.parties;
    return;
  }
  const keep: Party[] = [];
  for (const party of state.parties) {
    const alive = (id: string) => {
      const p = hero(state, id);
      return !!p && !p.delve && p.character.vitality > 0;
    };
    const lead = hero(state, party.leader);
    const cell = lead && alive(lead.id) ? lead.position : hero(state, party.members.find(alive) ?? '')?.position ?? party.cell;
    const was = party.members.length;
    const dropped = party.members.filter((id) => !(alive(id) && hero(state, id)!.position === cell));
    party.members = party.members.filter((id) => !dropped.includes(id));
    for (const id of dropped) log(state, { type: 'party', player: id, what: 'dropped', cell: party.cell });
    if (!party.members.includes(party.leader)) party.leader = party.members[0] ?? party.leader;
    party.cell = cell;
    party.invited = party.invited.filter((id) => alive(id) && hero(state, id)!.position === cell && !anyPartyOf(state, id));
    if (party.plan && (!party.members.includes(party.plan.by) || (party.plan.kind === 'move' && cell !== OUTSIDE && !openNeighbours(state, cell).includes(party.plan.to)) || dropped.length)) party.plan = undefined;
    if (party.holder && !(hero(state, party.holder)?.pendingEvent || hero(state, party.holder)?.combat || state.joint)) party.holder = undefined;
    if (party.members.length < 2 && !party.invited.length) {
      // A card nobody took goes to the hero left, as theirs alone.
      const left = hero(state, party.members[0] ?? '');
      if (party.card && left && !left.pendingEvent && !left.combat) left.pendingEvent = party.card;
      if (was >= 2) log(state, { type: 'party', player: party.leader, what: 'ended', cell });
      continue;
    }
    if (party.members.length < 2) party.card = undefined;
    keep.push(party);
  }
  if (keep.length) state.parties = keep;
  else delete state.parties;
}

/** Is the hero bound to a party (no separate walking)? */
export const travellingTogether = (state: GameState, id: string) => !!partyOf(state, id);

/**
 * Who ends a finished game together (Jacob, 2026-12-21): each party's members are one group, every other hero a group
 * of one. The group's key names its place in the fixed world's draw.
 */
export function finishGroups(state: Pick<GameState, 'parties' | 'players'>): { key: string; ids: string[] }[] {
  const out: { key: string; ids: string[] }[] = [];
  const taken = new Set<string>();
  for (const party of state.parties ?? []) {
    const ids = party.members.filter((id) => state.players.some((p) => p.id === id) && !taken.has(id));
    if (ids.length < 2) continue;
    ids.forEach((id) => taken.add(id));
    out.push({ key: `party:${party.id}`, ids });
  }
  for (const p of state.players) if (!taken.has(p.id)) out.push({ key: `solo:${p.id}`, ids: [p.id] });
  return out;
}
