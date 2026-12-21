import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, legalActions, partyOf, shareOutcome, snapshot, timeoutTurn, OUTSIDE, openNeighbours, type Action, type GameState } from '../src';
import { onMap } from './helpers';

const hero = (name: string) => ({ name, race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] }) as never;
const cfg = { size: 'short', difficulty: 'normal', winMode: 'stone', multiplayer: true } as const;
const pair = (journey = false) => createGame('party', { ...cfg, ...(journey ? { journey: true } : {}) }, [{ id: 'a', character: hero('Ala') }, { id: 'b', character: hero('Bor') }]);
const find = (g: GameState, type: Action['type']) => legalActions(g, currentPlayer(g).id).find((a) => a.type === type);

/** Two heroes on one fragment, with the first in turn order about to act. */
function together(): GameState {
  const g = onMap(pair());
  const [x, y] = g.players;
  y!.position = x!.position;
  y!.revealed = [...x!.revealed];
  return g;
}

/** Forms the party: the one whose turn it is invites, the other accepts in their own turn. */
function formed(): GameState {
  let g = together();
  const lead = currentPlayer(g).id;
  g = applyAction(g, lead, { type: 'partyInvite', to: g.players.filter((p) => p.id !== lead).map((p) => p.id) });
  g = applyAction(g, lead, { type: 'endTurn' });
  g = applyAction(g, currentPlayer(g).id, { type: 'partyAnswer', accept: true });
  return g;
}

describe('travelling together (Jacob, 2026-12-21)', () => {
  it('an invitation is answered in the invited hero\'s own turn; no answer is a no', () => {
    let g = together();
    const lead = currentPlayer(g).id;
    g = applyAction(g, lead, { type: 'partyInvite', to: g.players.filter((p) => p.id !== lead).map((p) => p.id) });
    g = applyAction(g, lead, { type: 'endTurn' });
    expect(legalActions(g, currentPlayer(g).id).filter((a) => a.type === 'partyAnswer')).toHaveLength(2);
    g = applyAction(g, currentPlayer(g).id, { type: 'endTurn' });
    expect(g.parties).toBeUndefined();
  });

  it('a party walks only together: single steps are shut, the leader proposes a direction', () => {
    let g = formed();
    expect(partyOf(g, 'a')?.members).toHaveLength(2);
    // Whoever is the leader proposes; the other cannot, and nobody steps alone.
    const who = currentPlayer(g).id;
    expect(legalActions(g, who).some((a) => a.type === 'move')).toBe(false);
    expect(() => applyAction(g, who, { type: 'move', to: openNeighbours(g, g.players[0]!.position)[0]! })).toThrow();
    g = applyAction(g, who, { type: 'endTurn' });
    const leader = partyOf(g, 'a')!.leader;
    while (currentPlayer(g).id !== leader) g = applyAction(g, currentPlayer(g).id, { type: 'endTurn' });
    expect(legalActions(g, leader).some((a) => a.type === 'partyMove')).toBe(true);
  });

  it('everyone agrees: the party steps on together, one card for all', () => {
    let g = formed();
    const leader = partyOf(g, 'a')!.leader;
    while (currentPlayer(g).id !== leader) g = applyAction(g, currentPlayer(g).id, { type: 'endTurn' });
    const go = find(g, 'partyMove') as Extract<Action, { type: 'partyMove' }>;
    g = applyAction(g, leader, go);
    g = applyAction(g, leader, { type: 'endTurn' });
    const other = currentPlayer(g);
    expect(other.id).not.toBe(leader);
    g = applyAction(g, other.id, { type: 'partyVote', yes: true });
    expect(g.players.every((p) => p.position === go.to)).toBe(true);
    expect(partyOf(g, 'a')?.cell).toBe(go.to);
    // At most one card for the party, never one each.
    const cards = g.players.filter((p) => p.pendingEvent).length + (partyOf(g, 'a')?.card ? 1 : 0);
    expect(cards).toBeLessThanOrEqual(1);
  });

  it('no with a way of one\'s own sends the proposal back to the others', () => {
    let g = formed();
    const leader = partyOf(g, 'a')!.leader;
    while (currentPlayer(g).id !== leader) g = applyAction(g, currentPlayer(g).id, { type: 'endTurn' });
    const routes = legalActions(g, leader).filter((a): a is Extract<Action, { type: 'partyMove' }> => a.type === 'partyMove');
    expect(routes.length).toBeGreaterThan(1);
    g = applyAction(g, leader, routes[0]!);
    g = applyAction(g, leader, { type: 'endTurn' });
    const voter = currentPlayer(g).id;
    const counter = legalActions(g, voter).find((a) => a.type === 'partyVote' && !a.yes) as Extract<Action, { type: 'partyVote' }>;
    expect(counter.to).not.toBe(routes[0]!.to);
    g = applyAction(g, voter, counter);
    expect(partyOf(g, voter)!.plan).toMatchObject({ to: counter.to, by: voter });
    expect(g.players.every((p) => p.position === g.players[0]!.position)).toBe(true);
  });

  it('a direction nobody answers counts as yes when the turn ends', () => {
    let g = formed();
    const leader = partyOf(g, 'a')!.leader;
    while (currentPlayer(g).id !== leader) g = applyAction(g, currentPlayer(g).id, { type: 'endTurn' });
    const go = find(g, 'partyMove') as Extract<Action, { type: 'partyMove' }>;
    g = applyAction(g, leader, go);
    g = applyAction(g, leader, { type: 'endTurn' });
    g = timeoutTurn(g);
    expect(g.players.every((p) => p.position === go.to)).toBe(true);
  });

  it('camping is decided together: all rest once everyone agrees', () => {
    let g = formed();
    // Find a hero whose turn it is with a camp proposal available (needs terrain that allows camping).
    const who = currentPlayer(g);
    const camp = legalActions(g, who.id).find((a) => a.type === 'partyCamp');
    expect(camp).toBeTruthy();
    expect(legalActions(g, who.id).some((a) => a.type === 'camp')).toBe(false);
    g.players.forEach((p) => (p.character.vitality = Math.max(1, p.character.maxVitality - 5)));
    g = applyAction(g, who.id, camp!);
    g = applyAction(g, who.id, { type: 'endTurn' });
    const other = currentPlayer(g);
    g = applyAction(g, other.id, { type: 'partyVote', yes: true });
    for (const p of g.players) expect(p.character.vitality).toBeGreaterThan(p.character.maxVitality - 5);
  });

  it('a card\'s choice is shared: vitality and gold for every hero, items stay single', () => {
    const g = formed();
    const party = partyOf(g, 'a')!;
    const [a, b] = party.members.map((id) => g.players.find((p) => p.id === id)!) as [typeof g.players[0], typeof g.players[0]];
    const before = snapshot(a);
    const bGold = b.character.gold;
    const bVit = b.character.vitality;
    a.character.vitality -= 4;
    a.character.gold += 5;
    a.inventory.items.push('dagger');
    shareOutcome(g, party, a, before);
    expect(b.character.gold).toBe(bGold + 5);
    expect(b.character.vitality).toBe(bVit - 4);
    expect(b.inventory.items).not.toContain('dagger');
  });

  it('when the card ends, the other heroes get a report of what the holder chose', () => {
    let g = formed();
    const party = partyOf(g, 'a')!;
    const holder = currentPlayer(g);
    party.card = { card: 800, step: 'start' };
    const who = holder;
    const other = g.players.find((p) => p.id !== who.id)!;
    g = applyAction(g, who.id, legalActions(g, who.id).find((a) => a.type === 'event')!);
    const report = g.players.find((p) => p.id === other.id)!.eventReport;
    expect(report?.by).toBe(who.id);
    expect(report?.card).toBe(800);
    expect(g.players.find((p) => p.id === who.id)!.eventReport).toBeUndefined();
  });
});

describe('a shared journey starts as one party', () => {
  it('the host picks the side to enter from, the others vote, then all step on', () => {
    let g = pair(true);
    expect(g.parties?.[0]?.members).toEqual(['a', 'b']);
    expect(g.players.every((p) => p.position === OUTSIDE)).toBe(true);
    const leader = g.parties![0]!.leader;
    while (currentPlayer(g).id !== leader) g = applyAction(g, currentPlayer(g).id, { type: 'endTurn' });
    expect(legalActions(g, leader).some((a) => a.type === 'enter')).toBe(false);
    const go = legalActions(g, leader).find((a) => a.type === 'partyMove') as Extract<Action, { type: 'partyMove' }>;
    expect(go).toBeTruthy();
    g = applyAction(g, leader, go);
    g = applyAction(g, leader, { type: 'endTurn' });
    g = applyAction(g, currentPlayer(g).id, { type: 'partyVote', yes: true });
    expect(g.players.every((p) => p.position === go.to)).toBe(true);
    expect(g.players.every((p) => p.start === go.to)).toBe(true);
    expect(partyOf(g, 'a')).toBeTruthy();
  });
});
