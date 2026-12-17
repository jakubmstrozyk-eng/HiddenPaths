import { describe, expect, it } from 'vitest';
import { PROFESSIONS } from '@hp/content';
import {
  applyAction, huntFood, resourceLeft, createGame, currentPlayer, fatiguePenalty, fatigueMeter, legalActions, neighbours, testModifier, worldView,
  type CharacterInput, type GameConfig, type GameState,
} from '../src';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

/** A game with the hero standing on a chosen terrain, with sure-fire attributes. */
function standingOn(terrain: string, seed = 'terrain'): GameState {
  const game = onMap(createGame(seed, solo, [{ id: 'p1', character: hero }]));
  const p = currentPlayer(game);
  (game.map.cells[p.position] as { terrain: string }).terrain = terrain;
  for (const k of Object.keys(p.character.attributes)) (p.character.attributes as Record<string, number>)[k] = 98;
  return game;
}

describe('terrain actions', () => {
  it('a successful forest hunt gives exactly +2 food for every profession, with all its cards (Jacob, 2026-11-28)', () => {
    expect(huntFood('forest')).toBe(2);
    expect(huntFood('fields')).toBe(1);
    for (const prof of Object.values(PROFESSIONS)) {
      for (let i = 0; i < 12; i++) {
        const game = onMap(createGame(`forest-hunt-${prof.id}-${i}`, solo, [{ id: 'p1', character: { ...hero, race: prof.race, profession: prof.id } }]));
        const p = currentPlayer(game);
        (game.map.cells[p.position] as { terrain: string }).terrain = 'forest';
        p.character.cards = prof.cards.map((c) => c.id);
        p.character.attributes.dex = i % 2 ? 98 : 50;
        const food = p.character.food;
        const after = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
        const test = after.log.find((e) => e.type === 'test' && e.action === 'hunt');
        if (!test || test.type !== 'test' || !test.result.success) continue;
        expect(test.gained.filter((g) => g.startsWith('food:'))).toEqual(['food:2']);
        expect(currentPlayer(after).character.food - food).toBe(2);
      }
    }
  });

  it('a successful hunt in the fields gives +1 food (Jacob, 2026-11-28)', () => {
    const game = standingOn('fields');
    const before = currentPlayer(game).character.food;
    const after = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    const test = after.log.find((e) => e.type === 'test' && e.action === 'hunt');
    expect(test?.type === 'test' && test.result.success).toBe(true);
    expect(test?.type === 'test' && test.gained).toEqual(['food:1']);
    expect(currentPlayer(after).character.food).toBe(before + 1);
  });

  it('hunting in a forest costs 1 Stamina and gives 2 food on success', () => {
    const game = standingOn('forest');
    const before = currentPlayer(game);
    const after = currentPlayer(applyAction(game, 'p1', { type: 'terrain', action: 'hunt' }));
    expect(after.staminaLeft).toBe(before.staminaLeft - 1);
    expect(after.character.food).toBe(before.character.food + 2);
    expect(after.counters.hunts).toBe(1);
    expect(after.actionsSinceCamp).toBe(1);
  });

  it('fishing on a lake: two catches of +1 food, then the fish are gone (Jacob, 2026-11-28)', () => {
    let game = standingOn('lake');
    const p = currentPlayer(game);
    p.staminaLeft = 6;
    const food = p.character.food;
    expect(resourceLeft(game, p.position, 'lake', 'hunt')).toBe(2);
    game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    expect(currentPlayer(game).character.food).toBe(food + 1);
    expect(resourceLeft(game, p.position, 'lake', 'hunt')).toBe(1);
    expect(game.log.some((e) => e.type === 'depleted')).toBe(false);
    expect(legalActions(game, 'p1').some((a) => a.type === 'terrain' && a.action === 'hunt')).toBe(true);
    game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    expect(currentPlayer(game).character.food).toBe(food + 2);
    expect(resourceLeft(game, p.position, 'lake', 'hunt')).toBe(0);
    expect(game.log.some((e) => e.type === 'depleted')).toBe(true);
    expect(legalActions(game, 'p1').some((a) => a.type === 'terrain' && a.action === 'hunt')).toBe(false);
  });

  it('fishing on a river: one catch of +1 food, then the fish are gone (Jacob, 2026-11-28)', () => {
    let game = standingOn('river');
    const p = currentPlayer(game);
    const food = p.character.food;
    game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    expect(currentPlayer(game).character.food).toBe(food + 1);
    expect(resourceLeft(game, p.position, 'river', 'hunt')).toBe(0);
    expect(legalActions(game, 'p1').some((a) => a.type === 'terrain' && a.action === 'hunt')).toBe(false);
  });

  it('mining in the mountains finds ores', () => {
    const after = currentPlayer(applyAction(standingOn('mountains'), 'p1', { type: 'terrain', action: 'mine' }));
    const ores = Object.values(after.inventory.materials).reduce((a, b) => a + (b ?? 0), 0);
    expect(ores).toBeGreaterThanOrEqual(2);
  });

  it('only offers actions the fragment has and the hero can pay for', () => {
    let game = standingOn('lake');
    const kinds = () => legalActions(game, 'p1').flatMap((a) => (a.type === 'terrain' ? [a.action] : []));
    expect(kinds().sort()).toEqual(['herbalism', 'hunt']);
    currentPlayer(game).staminaLeft = 0;
    expect(kinds()).toEqual([]);
    game = standingOn('inn');
    expect(kinds()).toEqual([]);
  });

  it('a river blocks the vertical way on until the hero swims across', () => {
    const w0 = standingOn('river');
    const w = w0.map.width;
    const row = (i: number) => Math.floor(i / w);
    const moves = (g: typeof w0) => legalActions(g, 'p1').flatMap((a) => (a.type === 'move' ? [a.to] : []));
    for (const fromAbove of [false, true]) {
      const game = standingOn('river');
      const p = currentPlayer(game);
      const ns = neighbours(game.map, p.position);
      for (const n of ns) (game.map.cells[n] as { terrain: string }).terrain = 'fields';
      const dir = fromAbove ? -1 : 1; // row sign of the cameFrom fragment relative to the hero
      const back = ns.find((n) => Math.sign(row(n) - row(p.position)) === dir)!;
      p.cameFrom = back;
      const onward = ns.filter((n) => Math.sign(row(n) - row(p.position)) === -dir);
      expect(onward.length).toBeGreaterThan(0);
      const before = moves(game);
      for (const n of onward) expect(before).not.toContain(n);
      for (const n of ns.filter((x) => !onward.includes(x))) expect(before).toContain(n);
      const g = applyAction(game, 'p1', { type: 'terrain', action: 'swim' });
      expect(currentPlayer(g).crossedRiver).toBe(true);
      for (const n of onward) expect(moves(g)).toContain(n);
    }
  });

  it('meditating at a monument gives +20 to one attribute for 3 rounds, once per monument', () => {
    let game = standingOn('monument');
    game = applyAction(game, 'p1', { type: 'terrain', action: 'meditate' });
    const p = currentPlayer(game);
    expect(p.effects).toHaveLength(1);
    expect(p.effects[0]!.amount).toBe(20);
    expect(p.effects[0]!.untilRound).toBe(3);
    expect(legalActions(game, 'p1').some((a) => a.type === 'terrain')).toBe(false);
    for (let i = 0; i < 3; i++) game = applyAction(game, 'p1', { type: 'endTurn' });
    expect(currentPlayer(game).effects).toHaveLength(0);
  });

  it('staying in the desert costs 2 food', () => {
    const game = standingOn('desert');
    const food = currentPlayer(game).character.food;
    expect(currentPlayer(applyAction(game, 'p1', { type: 'eat' })).character.food).toBe(food - 2);
  });

  it('fatigue lowers every test after 6 and 12 actions without camping', () => {
    expect(fatiguePenalty(5)).toBe(0);
    expect(fatiguePenalty(6)).toBe(-10);
    expect(fatiguePenalty(12)).toBe(-20);
    const game = standingOn('forest');
    const p = currentPlayer(game);
    p.actionsSinceCamp = 6;
    expect(testModifier(worldView(game), p, 'dex')).toBe(-10);
  });

  it('fatigue capsules count down to the next penalty and match the penalty itself', () => {
    expect(fatigueMeter(0)).toEqual({ left: 6, max: 6, next: -10, tired: false });
    expect(fatigueMeter(5)).toMatchObject({ left: 1, next: -10, tired: false });
    expect(fatigueMeter(6)).toMatchObject({ left: 6, next: -20, tired: true });
    expect(fatigueMeter(11)).toMatchObject({ left: 1, next: -20 });
    expect(fatigueMeter(12)).toMatchObject({ left: 0, next: null, tired: true });
    for (let n = 0; n < 14; n++) expect(fatigueMeter(n).left === 0 || fatiguePenalty(n + fatigueMeter(n).left) === (fatigueMeter(n).next ?? 0)).toBe(true);
  });
});

describe('trying a failed action again at once (Jacob, 2026-11-29)', () => {
  /** A hero on a lake who all but always fails, with plenty of Stamina and 5 actions since the last camp. */
  function failing(seed: string) {
    const game = standingOn('lake', seed);
    const p = currentPlayer(game);
    p.character.attributes.dex = -200;
    p.staminaLeft = 3;
    p.actionsSinceCamp = 5;
    return game;
  }
  const tests = (g: GameState) => g.log.filter((e) => e.type === 'test' && e.action === 'hunt');

  it('three tries on the same fragment with 3 Stamina: each costs 1, at the same difficulty, no new fatigue', () => {
    let game = failing('retry-1');
    game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    const first = tests(game).at(-1)!;
    expect(first.type === 'test' && first.result.success).toBe(false);
    expect(currentPlayer(game).actionsSinceCamp).toBe(6);
    const target = first.type === 'test' ? first.result.target : 0;
    for (const left of [1, 0]) {
      game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
      const again = tests(game).at(-1)!;
      expect(again.type === 'test' && again.retry).toBe(true);
      expect(again.type === 'test' && again.result.target).toBe(target);
      expect(currentPlayer(game).staminaLeft).toBe(left);
      expect(currentPlayer(game).actionsSinceCamp).toBe(6);
    }
  });

  it('a repeat after a success on a lake is the same test too: same target, no new fatigue', () => {
    let game = standingOn('lake', 'retry-3');
    const p = currentPlayer(game);
    p.staminaLeft = 3;
    p.actionsSinceCamp = 5;
    game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    const first = tests(game).at(-1)!;
    expect(first.type === 'test' && first.result.success).toBe(true);
    game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    const second = tests(game).at(-1)!;
    expect(second.type === 'test' && second.retry).toBe(true);
    expect(second.type === 'test' && second.result.target).toBe(first.type === 'test' ? first.result.target : -1);
    expect(currentPlayer(game).actionsSinceCamp).toBe(6);
  });

  it('a step away ends the retry: the next try is a new action with its fatigue', () => {
    let game = failing('retry-2');
    game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    const p = currentPlayer(game);
    expect(Object.keys(p.counters).some((k) => k.startsWith('retry:'))).toBe(true);
    const move = legalActions(game, 'p1').find((a) => a.type === 'move');
    if (!move) return;
    game = applyAction(game, 'p1', move);
    expect(Object.keys(currentPlayer(game).counters).some((k) => k.startsWith('retry:'))).toBe(false);
  });
});
