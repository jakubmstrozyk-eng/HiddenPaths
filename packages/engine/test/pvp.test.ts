import { describe, expect, it } from 'vitest';
import { ENEMIES } from '@hp/content';
import { applyAction, createGame, currentPlayer, legalActions, timeoutTurn, type GameState } from '../src';
import { onMap } from './helpers';

const hero = (name: string) => ({ name, race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] }) as never;

/** Two rivals on one fragment; the first in turn order attacks. */
function setup(mode: 'keyHunt' | 'keys' | 'stone' = 'keyHunt', size: 'short' | 'medium' = 'short'): { g: GameState; a: string; b: string } {
  const g = onMap(createGame('pvp', { size, difficulty: 'normal', winMode: mode, multiplayer: true }, [{ id: 'a', character: hero('Ala') }, { id: 'b', character: hero('Bor') }]));
  const [a, b] = g.turnOrder as [string, string];
  const pa = g.players.find((p) => p.id === a)!;
  const pb = g.players.find((p) => p.id === b)!;
  pb.position = pa.position;
  for (const p of [pa, pb]) {
    p.character.attributes.com = 95;
    p.speedLeft = 3;
    p.pendingEvent = null;
    p.eventDue = null;
  }
  pa.character.attributes.dex = 60;
  pb.character.attributes.dex = 20;
  pb.character.gold = 7;
  return { g, a, b };
}

const attackUntilOver = (s: GameState) => {
  for (let i = 0; i < 200 && s.joint; i++) {
    const who = currentPlayer(s);
    s = applyAction(s, who.id, { type: 'combat', move: { move: 'attack', target: who.combat!.foes[0]!.uid } });
  }
  return s;
};

describe('Zaatakuj gracza (Jacob, 2026-12-12/14)', () => {
  it('in every multiplayer game (Jacob, 2026-12-15), and only a hero on the same fragment', () => {
    const { g, a, b } = setup();
    expect(legalActions(g, a)).toContainEqual({ type: 'attack', target: b });
    for (const mode of ['keys', 'stone'] as const) {
      const other = setup(mode);
      expect(legalActions(other.g, other.a)).toContainEqual({ type: 'attack', target: other.b });
    }
    g.players.find((p) => p.id === b)!.position = -1;
    expect(legalActions(g, a).some((x) => x.type === 'attack')).toBe(false);
  });

  it('a real duel: moves alternate, the other hero is the foe and strikes only in their own move', () => {
    const { g, a, b } = setup();
    let s = applyAction(g, a, { type: 'attack', target: b });
    expect(s.joint?.pvp).toBe(true);
    expect(currentPlayer(s).id).toBe(a);
    expect(legalActions(s, b)).toEqual([]);
    const foe = s.players.find((p) => p.id === a)!.combat!.foes[0]!;
    expect(ENEMIES[foe.enemy]?.name.pl).toBe('Bor');
    const vitA = s.players.find((p) => p.id === a)!.character.vitality;
    s = applyAction(s, a, { type: 'combat', move: { move: 'attack', target: foe.uid } });
    if (s.joint) {
      expect(currentPlayer(s).id).toBe(b);
      // Bor did not strike back in Ala's move.
      expect(s.players.find((p) => p.id === a)!.character.vitality).toBe(vitA);
    }
  });

  it('the winner takes all gold, the last Key and one chosen thing; the loser wakes elsewhere', () => {
    const { g, a, b } = setup('keyHunt', 'medium');
    const pb = g.players.find((p) => p.id === b)!;
    const pa = g.players.find((p) => p.id === a)!;
    // Bor holds two Keys; the last one won goes to the winner.
    const cells = Object.keys(g.mode!.keys!.cells).map(Number).slice(0, 2);
    for (const c of cells) { g.mode!.keys!.taken[c] = b; g.mode!.keys!.order.push(c); }
    pb.counters.keys = 2;
    pb.character.vitality = 1;
    pa.character.vitality = pa.character.maxVitality = 300;
    pb.inventory.items.push('dagger');
    const gold0 = pa.character.gold;
    let s = applyAction(g, a, { type: 'attack', target: b });
    s = attackUntilOver(s);
    const won = s.log.find((e) => e.type === 'duelWon');
    expect(won).toMatchObject({ player: a, loser: b, gold: 7, cell: cells[1] });
    const A = s.players.find((p) => p.id === a)!;
    const B = s.players.find((p) => p.id === b)!;
    expect(A.character.gold).toBe(gold0 + 7);
    expect(B.character.gold).toBe(0);
    expect(s.mode!.keys!.taken[cells[1]!]).toBe(a);
    expect(s.mode!.keys!.taken[cells[0]!]).toBe(b);
    expect([A.counters.keys ?? 0, B.counters.keys]).toEqual([1, 1]);
    expect(B.combat).toBeNull();
    expect(B.character.vitality).toBeGreaterThan(0);
    // The winner picks one thing before anything else.
    expect(s.loot?.winner).toBe(a);
    expect(currentPlayer(s).id).toBe(a);
    expect(legalActions(s, a).every((x) => x.type === 'loot')).toBe(true);
    expect(() => applyAction(s, a, { type: 'endTurn' })).toThrow();
    s = applyAction(s, a, { type: 'loot', item: 'dagger' });
    expect(s.loot).toBeUndefined();
    expect(s.players.find((p) => p.id === a)!.inventory.items).toContain('dagger');
    expect(s.players.find((p) => p.id === b)!.inventory.items).not.toContain('dagger');
  });

  it('an absent hero defends with a plain blow; an absent winner takes the first thing', () => {
    const { g, a, b } = setup();
    g.players.find((p) => p.id === a)!.character.vitality = 1;
    let s = applyAction(g, a, { type: 'attack', target: b });
    s = applyAction(s, a, { type: 'combat', move: { move: 'parry' } });
    expect(currentPlayer(s).id).toBe(b);
    for (let i = 0; i < 200 && s.joint; i++) s = currentPlayer(s).id === b ? timeoutTurn(s) : applyAction(s, a, { type: 'combat', move: { move: 'parry' } });
    expect(s.log.find((e) => e.type === 'duelWon')).toMatchObject({ player: b, loser: a });
    expect(s.winner).toBeFalsy();
    if (s.loot) {
      const first = s.loot.items[0]!;
      s = timeoutTurn(s);
      expect(s.loot).toBeUndefined();
      expect(s.players.find((p) => p.id === b)!.inventory.items).toContain(first);
    }
    // The main turn is still Ala's.
    expect(s.turnOrder[s.turnIndex]).toBe(a);
  });

  it('fleeing ends the duel for both', () => {
    const { g, a, b } = setup();
    let s = applyAction(g, a, { type: 'attack', target: b });
    for (let i = 0; i < 30 && s.joint; i++) {
      const who = currentPlayer(s);
      s = applyAction(s, who.id, { type: 'combat', move: { move: 'flee' } });
    }
    expect(s.joint).toBeUndefined();
    expect(s.players.every((p) => !p.combat)).toBe(true);
  });
});

describe('a duel that ends the game', () => {
  it('the winner still gets a thing', () => {
    const { g, a, b } = setup();
    const k = g.mode!.keys!;
    const cells = Object.keys(k.cells).map(Number);
    // Every Key moment but one is settled; Bor holds the last Key won, Ala one: the duel decides the rivalry.
    k.taken[cells[0]!] = a; k.order.push(cells[0]!);
    for (const c of cells.slice(1)) { k.taken[c] = b; k.order.push(c); }
    g.players.find((p) => p.id === a)!.counters.keys = 1;
    g.players.find((p) => p.id === b)!.counters.keys = cells.length - 1;
    expect(cells.length).toBe(2);
    const pb = g.players.find((p) => p.id === b)!;
    pb.character.vitality = 1;
    pb.inventory.items.push('dagger');
    g.players.find((p) => p.id === a)!.character.vitality = 300;
    let s = applyAction(g, a, { type: 'attack', target: b });
    s = attackUntilOver(s);
    expect(s.winner).toBe(a);
    expect(s.loot).toBeUndefined();
    expect(s.players.find((p) => p.id === a)!.inventory.items.length).toBeGreaterThan(0);
  });
});

describe('the Stone in a duel', () => {
  it('goes to the winner', () => {
    const { g, a, b } = setup('stone');
    const pb = g.players.find((p) => p.id === b)!;
    pb.hasStone = true;
    pb.character.vitality = 1;
    g.players.find((p) => p.id === a)!.character.vitality = 300;
    let s = applyAction(g, a, { type: 'attack', target: b });
    s = attackUntilOver(s);
    expect(s.log.find((e) => e.type === 'duelWon')).toMatchObject({ player: a });
    expect(s.players.find((p) => p.id === a)!.hasStone).toBe(true);
    expect(s.players.find((p) => p.id === b)!.hasStone).toBe(false);
  });
});

describe('heroes as foes', () => {
  it('never show up in lists of every foe (puzzles pick from them)', () => {
    const { g, a, b } = setup();
    applyAction(g, a, { type: 'attack', target: b });
    expect(Object.keys(ENEMIES).some((id) => id.startsWith('pvp:'))).toBe(false);
    expect(ENEMIES[`pvp:${b}`]).toBeDefined();
  });
});
