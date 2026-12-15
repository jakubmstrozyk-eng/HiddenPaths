import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, legalActions, neighbours, type GameConfig, type GameState, type WinMode } from '../src';
import { MERCHANT_UID, beastEnemyFor, nextDark, sideDistance, TRAIL_POINTS } from '../src/modes';
import { log } from '../src/progress';
import { missionProgress } from '../src';
import { onMap } from './helpers';

const config = (winMode: WinMode): GameConfig => ({ size: 'short', difficulty: 'normal', winMode, multiplayer: false });
const start = (mode: WinMode, missions = ['hunter'], seed = `mode-${mode}`) => {
  const g = onMap(createGame(seed, config(mode), [{ id: 'p1', character: { name: 'A', race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions } }]));
  const p = g.players[0]!;
  p.speedLeft = 20;
  p.staminaLeft = 20;
  p.character.maxVitality = p.character.vitality = 300;
  return { g, p };
};
const terrain = (g: GameState, cell: number, t: string) => { (g.map.cells[cell] as { terrain: string }).terrain = t; };
/** A row of 4 plain fields in the middle of the map, all already seen, with the hero on the first. */
const row = (g: GameState) => {
  const y = 1;
  const cells = [1, 2, 3, 4].map((x) => y * g.map.width + x);
  for (const c of cells) terrain(g, c, 'fields');
  const p = g.players[0]!;
  p.position = cells[0]!;
  p.revealed = [...cells];
  return cells;
};
const go = (g: GameState, to: number) => { currentPlayer(g).speedLeft = 20; currentPlayer(g).staminaLeft = 20; return applyAction(g, 'p1', { type: 'move', to }); };

describe('the Stone of Beginnings (Jacob, 2026-12-07)', () => {
  it('lies in the middle of the map only in the Stone game', () => {
    for (const mode of ['stone', 'exploration', 'beast', 'caravan', 'shards', 'escape', 'contracts', 'dungeon'] as WinMode[]) {
      const g = createGame(`core-${mode}`, config(mode), [{ id: 'p1', character: { name: 'A', race: 'humans', profession: 'warrior', bonus: {}, missions: ['hunter'] } }]);
      expect(g.map.cells.filter((c) => c.terrain === 'core')).toHaveLength(mode === 'stone' ? 1 : 0);
    }
  });
});

describe('game modes', () => {
  it('Shards: three lie on the map and the third one found wins', () => {
    const { g } = start('shards');
    const shards = g.mode!.shards!.cells;
    expect(new Set(shards).size).toBe(3);
    let s = g;
    for (const cell of shards) {
      const p = currentPlayer(s);
      p.revealed.push(cell);
      // Walk onto the shard's fragment from a neighbour.
      const from = neighbours(s.map, cell).find((n) => s.map.cells[n]!.terrain !== 'core')!;
      p.position = from;
      p.revealed.push(from);
      s = go(s, cell);
    }
    expect(currentPlayer(s).counters.shards).toBe(3);
    expect(s.winner).toBe('p1');
  });

  it('Contracts: three quests handed in win; Dungeon: the opened vault wins', () => {
    for (const [mode, key, value] of [['contracts', 'quests:done', 3], ['dungeon', 'vaultOpened', 1]] as const) {
      const { g, p } = start(mode);
      expect(mode === 'dungeon' ? !!g.dungeon : true).toBe(true);
      p.counters[key] = value - (mode === 'contracts' ? 1 : 1);
      let s = applyAction(g, 'p1', { type: 'endTurn' });
      expect(s.winner).toBeNull();
      currentPlayer(s).counters[key] = value;
      s = applyAction(s, 'p1', { type: 'endTurn' });
      expect(s.winner).toBe('p1');
    }
  });

  it('Beast: traces call it out, stepping on its lair starts the fight, beating it wins', () => {
    const { g, p } = start('beast');
    const cells = row(g);
    g.mode!.beast!.trail = TRAIL_POINTS * 3 - 1;
    // One more new fragment: the 3rd Trace, and the Beast shows itself.
    p.revealed = p.revealed.filter((c) => c !== cells[1]);
    let s = go(g, cells[1]!);
    expect(s.mode!.beast!.cell).not.toBeNull();
    // Put the lair next to the hero and walk in.
    const lair = s.mode!.beast!.cell!;
    const me = currentPlayer(s);
    me.position = neighbours(s.map, lair)[0]!;
    me.revealed.push(me.position, lair);
    s = go(s, lair);
    expect(currentPlayer(s).combat).not.toBeNull();
    expect(currentPlayer(s).combat!.foes[0]!.enemy).toBe('leszy');
    // Beat it: the foe is nearly dead.
    const q = currentPlayer(s);
    q.combat!.foes[0]!.vitality = 1;
    q.character.attributes = { dex: 95, cha: 95, str: 95, wil: 95, int: 95, com: 95 };
    for (let i = 0; i < 30 && !s.winner; i++) {
      const moves = legalActions(s, 'p1');
      const hit = moves.find((a) => a.type === 'combat' && a.move.move === 'attack');
      currentPlayer(s).speedLeft = 20;
      s = applyAction(s, 'p1', hit ?? moves.find((a) => a.type === 'combat')!);
    }
    expect(s.winner).toBe('p1');
  });

  it('Beast: the Zmij only comes on hard and nightmare, normal and easy get the Leszy', () => {
    expect(beastEnemyFor('easy')).toBe('leszy');
    expect(beastEnemyFor('normal')).toBe('leszy');
    expect(beastEnemyFor('hard')).toBe('zmij');
    expect(beastEnemyFor('nightmare')).toBe('zmij');
  });

  it('Caravan: the merchant joins at a village, fights on and arriving at another city wins', () => {
    const { g, p } = start('caravan');
    const cells = row(g);
    terrain(g, cells[1]!, 'village');
    terrain(g, cells[3]!, 'city');
    p.counters[`townEvent:${cells[1]}`] = 1;
    p.counters[`townEvent:${cells[3]}`] = 1;
    let s = go(g, cells[1]!);
    expect(currentPlayer(s).companions!.some((c) => c.uid === MERCHANT_UID)).toBe(true);
    // A merchant knocked down in a fight comes round again with 2 Vitality.
    currentPlayer(s).companions = [];
    s = applyAction(s, 'p1', { type: 'endTurn' });
    s.players[0]!.position = cells[1]!;
    s = go(s, cells[2]!);
    expect(currentPlayer(s).companions![0]!.vitality).toBe(2);
    s = go(s, cells[3]!);
    // Arriving does not end the escort: the town can still be used, and only the farewell wins (Jacob, 2026-12-06).
    expect(s.winner).toBeNull();
    expect(currentPlayer(s).counters.caravanArrived).toBe(1);
    const farewell = legalActions(s, 'p1').find((a) => a.type === 'service' && a.service === 'farewell');
    expect(farewell).toBeDefined();
    expect(legalActions(s, 'p1').some((a) => a.type === 'service' && a.service === 'meal')).toBe(true);
    s = applyAction(s, 'p1', farewell!);
    expect(s.winner).toBe('p1');
  });

  it('Caravan: no farewell without the merchant, or in the city he started from', () => {
    const { g, p } = start('caravan');
    const cells = row(g);
    terrain(g, cells[1]!, 'city');
    p.counters[`townEvent:${cells[1]}`] = 1;
    p.position = cells[0]!;
    const s = go(g, cells[1]!);
    expect(legalActions(s, 'p1').some((a) => a.type === 'service' && a.service === 'farewell')).toBe(false);
  });

  it('Caravan: arriving at the city the merchant joined at does not win', () => {
    const { g, p } = start('caravan');
    const cells = row(g);
    terrain(g, cells[1]!, 'city');
    p.counters[`townEvent:${cells[1]}`] = 1;
    p.hasStone = false;
    // No village or inn on the map: the merchant joins at once; the city he joined in does not count.
    for (const c of g.map.cells) if (c.terrain === 'village' || c.terrain === 'inn') terrain(g, c.index, 'fields');
    const s = go(g, cells[1]!);
    expect(s.winner).toBeNull();
  });

  it('Escape: the Portal and the Dark sides are random but fixed by the seed', () => {
    const seen = new Set<number>();
    const sides = new Set<string>();
    for (let i = 0; i < 12; i++) {
      const { g } = start('escape', ['hunter'], `seed-${i}`);
      const again = start('escape', ['hunter'], `seed-${i}`).g.mode!.escape!;
      const e = g.mode!.escape!;
      expect(again.portal).toBe(e.portal);
      expect(again.sides).toEqual(e.sides);
      expect(g.map.cells[e.portal]!.terrain).not.toBe('core');
      expect(e.sides!.length).toBeLessThan(4);
      seen.add(e.portal);
      sides.add(e.sides!.join());
    }
    expect(seen.size).toBeGreaterThan(1);
    expect(sides.size).toBeGreaterThan(1);
  });

  it('Escape: the Dark eats the outer ring, throws heroes inwards, and the Portal wins', () => {
    const { g, p } = start('escape');
    const e = g.mode!.escape!;
    expect(g.map.cells[e.portal]!.ring).toBeLessThan(g.map.maxRing);
    expect(g.map.cells[e.portal]!.ring).toBeGreaterThanOrEqual(1);
    expect(e.sides!.length).toBeGreaterThanOrEqual(1);
    expect(e.sides!.length).toBeLessThan(4);
    expect(nextDark(g)).toBe(6);
    // Stand on the outer ring when round 6 begins.
    const outer = g.map.cells.find((c) => c.terrain !== 'void' && c.terrain !== 'core' && e.sides!.some((side) => sideDistance(g.map, c.index, side) === 0) && c.index !== e.portal)!.index;
    p.position = outer;
    p.revealed = [outer];
    g.round = 5;
    const s = applyAction(g, 'p1', { type: 'endTurn' });
    expect(s.round).toBe(6);
    expect(s.mode!.escape!.dark).toContain(outer);
    const me = currentPlayer(s);
    expect(s.mode!.escape!.dark).not.toContain(me.position);
    expect(me.character.vitality).toBe(297);
    // A dark fragment cannot be entered.
    for (const a of legalActions(s, 'p1')) if (a.type === 'move') expect(s.mode!.escape!.dark).not.toContain(a.to);
    // Standing next to the Portal and stepping on it wins.
    const portal = e.portal;
    me.position = neighbours(s.map, portal).find((n) => !s.mode!.escape!.dark.includes(n) && s.map.cells[n]!.terrain !== 'core')!;
    me.revealed.push(me.position, portal);
    const at = go(s, portal);
    // Reaching the Portal is not enough: the hero must step through it (Jacob, 2026-12-06).
    expect(at.winner).toBeNull();
    const step = legalActions(at, 'p1').find((a) => a.type === 'service' && a.service === 'portalStep');
    expect(step).toBeDefined();
    const won = applyAction(at, 'p1', step!);
    expect(won.winner).toBe('p1');
  });

  it('Unscathed pays when the game is won without a death, and never after one', () => {
    for (const dies of [false, true]) {
      const { g, p } = start('contracts', ['unscathed']);
      expect(missionProgress(g, p, 'unscathed').count).toBe(1);
      if (dies) log(g, { type: 'died', player: 'p1' });
      expect(missionProgress(g, p, 'unscathed').count).toBe(dies ? 0 : 1);
      const xp = p.character.xp;
      p.counters['quests:done'] = 3;
      const s = applyAction(g, 'p1', { type: 'endTurn' });
      expect(s.winner).toBe('p1');
      const me = s.players[0]!;
      expect(me.character.xp - xp).toBe(35 + (dies ? 0 : 60));
    }
  });

  it('Merchant counts gold spent and Friend of the people counts quests handed in', () => {
    const a = start('exploration', ['merchant']);
    log(a.g, { type: 'traded', player: 'p1', item: 'food', gold: 3, bought: true });
    log(a.g, { type: 'traded', player: 'p1', item: 'food', gold: 2, bought: false });
    log(a.g, { type: 'service', player: 'p1', service: 'stay', cost: 4 });
    expect(missionProgress(a.g, a.p, 'merchant').count).toBe(7);
    const b = start('exploration', ['friend']);
    log(b.g, { type: 'quest', player: 'p1', quest: 'x', what: 'done', xp: 5, gold: 5 });
    expect(missionProgress(b.g, b.p, 'friend').count).toBe(1);
  });
});
