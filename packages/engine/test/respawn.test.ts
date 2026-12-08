import { describe, expect, it } from 'vitest';
import { ENEMIES } from '@hp/content';
import { applyAction, combatTurn, createGame, entryCell, legalActions, OUTSIDE, Rng, startCombat, worldView, type GameState } from '../src/index';
import { onMap } from './helpers';

const make = (): GameState =>
  onMap(createGame('respawn', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
    [{ id: 'p', character: { name: 'A', race: 'nomads', profession: 'elder', bonus: { com: 10 }, missions: ['hunter'] } }]));

/** Fights a foe with 1 Vitality left until the hero falls, trying a few seeds; returns the state after death. */
function dieTo(foe: string, gold = 30, food = 3): GameState {
  for (let seed = 0; seed < 200; seed++) {
    let g = make();
    g.rng = seed;
    const p = g.players[0]!;
    p.character.vitality = 1;
    p.character.gold = gold;
    p.character.food = food;
    p.roundsWithoutFood = 2;
    p.combat = startCombat(worldView(g), [foe]);
    p.combat.foes[0]!.vitality = 999;
    for (let r = 0; r < 10 && g.players[0]!.combat; r++) g = applyAction(g, 'p', { type: 'combat', move: { move: 'parry' } });
    if (g.log.some((e) => e.type === 'died')) return g;
  }
  throw new Error('the hero never fell');
}

describe('death and waking again (Jacob, 2026-11-27)', () => {
  it('food and hunger stay as they were at death', () => {
    const g = dieTo('wolf', 30, 3);
    const p = g.players[0]!;
    expect(p.character.food).toBe(3);
    expect(p.roundsWithoutFood).toBe(2);
    expect(p.character.vitality).toBe(Math.ceil(p.character.maxVitality / 2));
  });

  it('a hero who starved to death wakes 3 hungry rounds away from starving again', () => {
    let g = make();
    const p = g.players[0]!;
    p.character.food = 0;
    p.roundsWithoutFood = 8;
    g = applyAction(g, 'p', { type: 'endTurn' });
    expect(g.log.some((e) => e.type === 'died')).toBe(true);
    expect(g.players[0]!.roundsWithoutFood).toBe(6);
    expect(g.players[0]!.character.food).toBe(0);
  });

  it('a beast does not take gold', () => {
    const g = dieTo('wolf', 30);
    expect(g.players[0]!.character.gold).toBe(30);
    expect(g.log.some((e) => e.type === 'robbed')).toBe(false);
  });

  it('a thinking foe that kills the hero takes all their gold', () => {
    const g = dieTo('bandit', 30);
    expect(g.players[0]!.character.gold).toBe(0);
    expect(g.log.find((e) => e.type === 'robbed')).toMatchObject({ enemy: 'bandit', gold: 30 });
  });

  it('people, demons and the like are thinking foes; beasts and the dead are not', () => {
    for (const id of ['bandit', 'witch', 'nomadWarrior', 'voidDemon', 'imp', 'beastman', 'minotaur', 'riftWarden']) expect(ENEMIES[id]!.sentient, id).toBe(true);
    for (const id of ['wolf', 'bear', 'giantSpider', 'mummy', 'kikimora', 'raven', 'manticore']) expect(ENEMIES[id]!.sentient, id).toBeFalsy();
  });

  it('a hero killed by a faster foe makes no move: the fight ends there (Jacob, 2026-11-29)', () => {
    let checked = 0;
    for (let seed = 0; seed < 300 && checked < 5; seed++) {
      const g = make();
      const p = g.players[0]!;
      p.character.vitality = 1;
      p.character.attributes.dex = 1;
      const combat = startCombat(worldView(g), ['wolf', 'wolf']);
      for (const f of combat.foes) f.vitality = 999;
      const { events, result } = combatTurn(worldView(g), p, combat, { move: 'attack', target: combat.foes[0]!.uid }, new Rng(seed));
      if (result !== 'lost') continue;
      checked++;
      const fatal = events.findIndex((e) => e.type === 'strike' && e.target === 'hero' && e.result.success && (e.damage ?? 0) > 0);
      expect(fatal).toBeGreaterThanOrEqual(0);
      // Nothing after the killing blow: no swing of the hero's, no second wolf, no end-of-round effects.
      expect(events.slice(fatal + 1)).toEqual([]);
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('after death in a fight the hero wakes with Speed and Stamina renewed like a new round (Jacob, 2026-12-07)', () => {
    const g = dieTo('wolf');
    const p = g.players[0]!;
    expect(p.combat).toBeNull();
    expect(p.position).toBe(OUTSIDE);
    expect(p.speedLeft).toBeGreaterThan(0);
    expect(p.staminaLeft).toBe(p.character.stamina);
  });

  it('dying in a fight with no safe place found: all 4 sides can be entered at once', () => {
    let g = dieTo('wolf');
    const p = g.players[0]!;
    expect(p.position).toBe(OUTSIDE);
    const sides = legalActions(g, 'p').filter((a) => a.type === 'enter');
    expect(sides).toHaveLength(4);
    g = applyAction(g, 'p', sides[0]!);
    expect(g.players[0]!.position).not.toBe(OUTSIDE);
  });
});

describe('waking at the nearest safe place (Jacob, 2026-11-30)', () => {
  const place = (g: GameState, terrain: 'inn' | 'village' | 'city' | 'forest') => g.map.cells.find((c) => c.terrain === terrain && c.index !== g.players[0]!.position)?.index;

  it('a found inn, village or city is where the hero wakes; the nearest one wins', () => {
    let g = make();
    const p = g.players[0]!;
    const { width } = g.map;
    // Turn two found fragments into an inn and a village, the village nearer.
    const free = g.map.cells.filter((c) => c.terrain !== 'void' && c.index !== p.position && !['inn', 'village', 'city'].includes(c.terrain));
    const dist = (a: number) => Math.abs((a % width) - (p.position % width)) + Math.abs(Math.floor(a / width) - Math.floor(p.position / width));
    free.sort((a, b) => dist(a.index) - dist(b.index));
    const near = free[1]!;
    const far = free[free.length - 1]!;
    near.terrain = 'village';
    far.terrain = 'inn';
    p.revealed = [p.position, near.index, far.index];
    p.character.food = 0;
    p.roundsWithoutFood = 8;
    g = applyAction(g, 'p', { type: 'endTurn' });
    expect(g.players[0]!.position).toBe(near.index);
    expect(g.log.find((e) => e.type === 'respawned')).toMatchObject({ cell: near.index, place: 'village' });
  });

  it('with no safe place found the hero wakes outside and steps in on a NEW, fully shown fragment (Jacob, 2026-12-05)', () => {
    let g = make();
    const p = g.players[0]!;
    const old = p.position;
    p.revealed = [old];
    p.character.food = 0;
    p.roundsWithoutFood = 8;
    g = applyAction(g, 'p', { type: 'endTurn' });
    expect(g.players[0]!.position).toBe(OUTSIDE);
    expect(legalActions(g, 'p').some((a) => a.type === 'enter')).toBe(true);
    // Whatever side they pick, even one whose entry fragment is still lit, it is discovered afresh.
    for (const side of ['N', 'S', 'W', 'E'] as const) {
      const h = structuredClone(g);
      h.players[0]!.speedLeft = 5;
      h.players[0]!.staminaLeft = 5;
      const to = entryCell(h.map, side);
      h.players[0]!.revealed = [to];
      const out = applyAction(h, 'p', { type: 'enter', side });
      const q = out.players[0]!;
      expect(q.position).toBe(to);
      expect(q.revealed).toContain(to);
      expect(out.log.some((e) => e.type === 'revealed' && e.cell === to)).toBe(true);
      expect(out.map.cells[to]!.terrain).not.toBe('void');
    }
  });

  it('whole flow: death, waking outside, no Speed or Stamina: ending the turn is always possible and then a side can be entered', () => {
    let g = dieTo('wolf');
    const p = g.players[0]!;
    expect(p.position).toBe(OUTSIDE);
    p.speedLeft = 0;
    p.staminaLeft = 0;
    expect(legalActions(g, 'p').some((a) => a.type === 'enter')).toBe(false);
    expect(legalActions(g, 'p').some((a) => a.type === 'endTurn')).toBe(true);
    g = applyAction(g, 'p', { type: 'endTurn' });
    expect(g.players[0]!.position).toBe(OUTSIDE);
    const sides = legalActions(g, 'p').filter((a) => a.type === 'enter');
    expect(sides).toHaveLength(4);
    g = applyAction(g, 'p', sides[1]!);
    expect(g.players[0]!.position).not.toBe(OUTSIDE);
  });
});
