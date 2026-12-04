import { describe, expect, it } from 'vitest';
import { ITEMS } from '@hp/content';
import {
  applyAction, COVER_AFTER_ROUNDS, createGame, currentPlayer, explorationProgress, insideMap, legalActions, modifierParts, missionProgress,
  neighbours, testModifier, worldView, type CharacterInput, type GameConfig, type GameState,
} from '../src';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['discoverer'] };
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

function standingOn(terrain: string, config = solo): GameState {
  const game = onMap(createGame('rules1204', config, [{ id: 'p1', character: hero }]));
  const p = currentPlayer(game);
  (game.map.cells[p.position] as { terrain: string }).terrain = terrain;
  p.character.food = 50;
  return game;
}
const pass = (game: GameState) => applyAction(applyAction(game, 'p1', { type: 'eat' }), 'p1', { type: 'endTurn' });

describe('no camp without Stamina (Jacob, 2026-12-04)', () => {
  for (const terrain of ['forest', 'cave', 'village', 'city']) {
    it(`with no Stamina left there is no camp (${terrain})`, () => {
      const game = standingOn(terrain);
      currentPlayer(game).staminaLeft = 0;
      expect(legalActions(game, 'p1').some((a) => a.type === 'camp')).toBe(false);
      expect(() => applyAction(game, 'p1', { type: 'camp' })).toThrow();
    });
  }

  it('with 1 Stamina left the hero can camp', () => {
    const game = standingOn('forest');
    const p = currentPlayer(game);
    p.staminaLeft = 1;
    p.character.vitality = 5;
    const next = applyAction(game, 'p1', { type: 'camp' });
    expect(next.log.some((e) => e.type === 'camped' && e.healed === 2)).toBe(true);
  });
});

it('a great potion of life costs 4 gold in the shop', () => {
  expect(ITEMS.bigLifePotion!.sell).toBe(4);
});

describe('exploration counts every fragment seen once (Jacob, 2026-12-04)', () => {
  it('a fragment covered again by dark matter still counts for the goal and the Discoverer', () => {
    let game = standingOn('forest');
    const p = currentPlayer(game);
    const near = new Set([p.position, ...neighbours(game.map, p.position)]);
    const away = game.map.cells.find((c) => insideMap(c) && c.terrain !== 'core' && !near.has(c.index))!.index;
    (game.map.cells[away] as { terrain: string }).terrain = 'fields';
    p.revealed.push(away);
    p.seen = [...p.revealed];
    const before = explorationProgress(game, p).count;
    game.lastVisit = { [away]: 1 };
    for (let r = 0; r < COVER_AFTER_ROUNDS; r++) game = pass(game);
    const me = currentPlayer(game);
    expect(me.revealed).not.toContain(away);
    expect(explorationProgress(game, me).count).toBe(before);
    expect(missionProgress(game, me, 'discoverer').count).toBe(before);
  });

  it('the game is won once every fragment has been seen, even if some went dark again', () => {
    const game = standingOn('forest');
    const p = currentPlayer(game);
    const all = game.map.cells.filter(insideMap).map((c) => c.index);
    p.seen = all.filter((c) => c !== p.position);
    p.revealed = [p.position];
    const target = neighbours(game.map, p.position).find((n) => insideMap(game.map.cells[n]!) && game.map.cells[n]!.terrain !== 'core')!;
    (game.map.cells[target] as { terrain: string }).terrain = 'fields';
    p.speedLeft = 5;
    p.staminaLeft = 5;
    const next = applyAction(game, 'p1', { type: 'move', to: target });
    expect(explorationProgress(next, currentPlayer(next)).count).toBe(all.length);
    expect(next.winner).toBe('p1');
  });
});

describe('every test modifier has a named source (Jacob, 2026-12-04)', () => {
  it('fatigue shows as its own part and the parts add up to the modifier', () => {
    const game = standingOn('forest', { ...solo, difficulty: 'nightmare' });
    const p = currentPlayer(game);
    p.actionsSinceCamp = 7;
    p.effects.push({ id: 'card412', attribute: 'dex', amount: -10, untilRound: game.round + 2 });
    const world = worldView(game);
    const parts = modifierParts(world, p, 'dex');
    expect(parts.find((x) => x.kind === 'fatigue')?.amount).toBe(-10);
    expect(parts.find((x) => x.kind === 'difficulty')?.amount).toBe(-10);
    expect(parts.find((x) => x.kind === 'effect')).toMatchObject({ amount: -10, untilRound: game.round + 2 });
    expect(parts.reduce((s, x) => s + x.amount, 0)).toBe(testModifier(world, p, 'dex'));
  });

  it('carrying the Stone of Beginning changes no test', () => {
    const game = standingOn('forest');
    const p = currentPlayer(game);
    const world = worldView(game);
    const before = testModifier(world, p, 'dex');
    p.hasStone = true;
    expect(testModifier(world, p, 'dex')).toBe(before);
  });
});

it('a quest whose board went dark is handed in at any other board (Jacob, 2026-12-04)', () => {
  const game = standingOn('village');
  const p = currentPlayer(game);
  const gone = neighbours(game.map, p.position).find((n) => insideMap(game.map.cells[n]!) && game.map.cells[n]!.terrain !== 'core')!;
  (game.map.cells[gone] as { terrain: string }).terrain = 'forest';
  p.quests = [{ uid: 'q1', id: 'map', town: gone, need: 5, have: 5 }];
  expect(legalActions(game, 'p1')).toContainEqual({ type: 'quest', op: 'handIn', id: 'q1' });
  // While its own town stands, another board does not take it.
  (game.map.cells[gone] as { terrain: string }).terrain = 'city';
  expect(legalActions(game, 'p1')).not.toContainEqual({ type: 'quest', op: 'handIn', id: 'q1' });
});

describe('hero outside the map (black screen fix)', () => {
  it('modifierParts and testModifier work before the first step onto the map', () => {
    for (const difficulty of ['normal', 'hard', 'nightmare'] as const) {
      const game = createGame('outside', { ...solo, difficulty }, [{ id: 'p1', character: hero }]);
      const p = currentPlayer(game);
      expect(p.position).toBeLessThan(0);
      const world = worldView(game);
      expect(() => modifierParts(world, p, 'dex')).not.toThrow();
      expect(() => testModifier(world, p, 'dex')).not.toThrow();
      expect(modifierParts(world, p, 'dex').find((x) => x.kind === 'danger')?.amount ?? 0).toBeCloseTo(0);
    }
  });
});
