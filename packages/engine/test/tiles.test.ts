import { describe, expect, it } from 'vitest';
import {
  applyAction, COVER_AFTER_ROUNDS, createGame, currentPlayer, DEPLETION_ROUNDS, depletedActions, insideMap, legalActions, neighbours,
  type CharacterInput, type GameConfig, type GameState,
} from '../src';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

function standingOn(terrain: string, attribute = 98): GameState {
  const game = onMap(createGame('tiles', solo, [{ id: 'p1', character: hero }]));
  const p = currentPlayer(game);
  (game.map.cells[p.position] as { terrain: string }).terrain = terrain;
  for (const k of Object.keys(p.character.attributes)) (p.character.attributes as Record<string, number>)[k] = attribute;
  p.character.food = 50;
  return game;
}

const terrainActs = (game: GameState) => legalActions(game, 'p1').flatMap((a) => (a.type === 'terrain' ? [a.action] : []));
const pass = (game: GameState) => applyAction(applyAction(game, 'p1', { type: 'eat' }), 'p1', { type: 'endTurn' });

describe('used-up resources', () => {
  it('a successful hunt empties the fragment of animals for 3 rounds', () => {
    let game = standingOn('forest');
    const cell = currentPlayer(game).position;
    game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    expect(game.log.some((e) => e.type === 'depleted' && e.action === 'hunt' && e.until === 1 + DEPLETION_ROUNDS)).toBe(true);
    // Not again this round, nor in the next two; gathering is a different resource and stays.
    expect(terrainActs(game)).not.toContain('hunt');
    expect(terrainActs(game)).toContain('gather');
    expect(depletedActions(game, cell)).toEqual([{ action: 'hunt', until: 4 }]);
    game = pass(game);
    expect(game.round).toBe(2);
    expect(terrainActs(game)).not.toContain('hunt');
    game = pass(game);
    expect(terrainActs(game)).not.toContain('hunt');
    game = pass(game);
    expect(game.round).toBe(4);
    expect(terrainActs(game)).toContain('hunt');
    expect(depletedActions(game, cell)).toEqual([]);
  });

  it('stays used up when the fragment goes dark and comes back before its 3 rounds are over', () => {
    let game = standingOn('forest');
    const p = currentPlayer(game);
    const cell = p.position;
    // Discovered 4 rounds ago: it goes dark at the start of next round once the hero has left it.
    game.round = 5;
    game.lastVisit = { [cell]: 1 };
    game = applyAction(game, 'p1', { type: 'terrain', action: 'hunt' });
    expect(depletedActions(game, cell)).toEqual([{ action: 'hunt', until: 5 + DEPLETION_ROUNDS }]);
    // The hero steps off, the round passes and the dark matter takes the fragment; a new forest lies beneath.
    const away = neighbours(game.map, cell).find((n) => insideMap(game.map.cells[n]!) && game.map.cells[n]!.terrain !== 'core')!;
    currentPlayer(game).position = away;
    game = pass(game);
    expect(game.log.some((e) => e.type === 'covered' && e.cells.includes(cell))).toBe(true);
    (game.map.cells[cell] as { terrain: string }).terrain = 'forest';
    // Back on it the next move: the animals are still gone until round 8.
    currentPlayer(game).position = cell;
    currentPlayer(game).revealed.push(cell);
    expect(terrainActs(game)).not.toContain('hunt');
    expect(depletedActions(game, cell)).toEqual([{ action: 'hunt', until: 8 }]);
  });

  it('a failed attempt leaves the resource where it is', () => {
    let game = standingOn('forest', 1);
    const p = currentPlayer(game);
    p.character.skills = {};
    game = applyAction(game, 'p1', { type: 'terrain', action: 'gather' });
    const test = game.log.find((e) => e.type === 'test')!;
    expect(test.type === 'test' && test.result.success).toBe(false);
    expect(terrainActs(game)).toContain('gather');
  });
});

describe('dark matter returns', () => {
  /** A fragment the hero has seen, away from where they stand. */
  function seenAway(game: GameState, terrain: string): number {
    const p = currentPlayer(game);
    const near = new Set([p.position, ...neighbours(game.map, p.position)]);
    const cell = game.map.cells.find((c) => insideMap(c) && c.terrain !== 'core' && !near.has(c.index))!;
    (cell as { terrain: string }).terrain = terrain;
    p.revealed.push(cell.index);
    return cell.index;
  }

  it(`covers a fragment ${COVER_AFTER_ROUNDS} rounds after it was discovered, with new terrain beneath`, () => {
    let game = standingOn('forest');
    const away = seenAway(game, 'fields');
    game.lastVisit = { [away]: 1 };
    game.depleted = { [`${away}:hunt`]: 3 };
    // Seen in round 1: still there in rounds 1-5.
    for (let r = 1; r < COVER_AFTER_ROUNDS; r++) {
      game = pass(game);
      expect(currentPlayer(game).revealed).toContain(away);
    }
    // At the start of round 6 it goes dark.
    game = pass(game);
    expect(game.round).toBe(1 + COVER_AFTER_ROUNDS);
    expect(currentPlayer(game).revealed).not.toContain(away);
    expect(game.log.some((e) => e.type === 'covered' && e.cells.includes(away))).toBe(true);
    expect(Object.keys(game.depleted ?? {}).some((k) => k.startsWith(`${away}:`))).toBe(false);
    expect(['forest', 'mountains', 'fields', 'river', 'lake', 'desert', 'cave']).toContain(game.map.cells[away]!.terrain);
    // The fragment the hero stands on stays in sight.
    expect(currentPlayer(game).revealed).toContain(currentPlayer(game).position);
  });

  it('starts the count for fragments of older saves that have none', () => {
    let game = standingOn('forest');
    const away = seenAway(game, 'fields');
    delete game.lastVisit;
    for (let r = 0; r < COVER_AFTER_ROUNDS; r++) game = pass(game);
    expect(currentPlayer(game).revealed).toContain(away);
    game = pass(game);
    expect(currentPlayer(game).revealed).not.toContain(away);
  });

  it('covers villages, inns and cities like any fragment (Jacob, 2026-12-04), but keeps the one the hero stands on', () => {
    let game = standingOn('forest');
    const village = seenAway(game, 'village');
    const inn = seenAway(game, 'inn');
    const here = currentPlayer(game).position;
    game.lastVisit = { [village]: 1, [inn]: 1, [here]: 1 };
    for (let r = 0; r <= COVER_AFTER_ROUNDS + 1; r++) game = pass(game);
    expect(currentPlayer(game).revealed).not.toContain(village);
    expect(currentPlayer(game).revealed).not.toContain(inn);
    expect(['village', 'inn']).not.toContain(game.map.cells[village]!.terrain);
    expect(['village', 'inn']).not.toContain(game.map.cells[inn]!.terrain);
    expect(currentPlayer(game).revealed).toContain(here);
  });

  it('in a Stone game the last city on the map stays', () => {
    let game = onMap(createGame('tiles', { ...solo, winMode: 'stone' }, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(game);
    p.character.food = 50;
    (game.map.cells[p.position] as { terrain: string }).terrain = 'forest';
    for (const c of game.map.cells) if (c.terrain === 'city') (c as { terrain: string }).terrain = 'fields';
    const city = seenAway(game, 'city');
    game.lastVisit = { [city]: 1 };
    for (let r = 0; r <= COVER_AFTER_ROUNDS + 1; r++) game = pass(game);
    expect(game.map.cells[city]!.terrain).toBe('city');
    expect(currentPlayer(game).revealed).toContain(city);
  });

  it('walking back over a fragment does not restart its count; standing on it keeps it until the hero leaves', () => {
    let game = standingOn('forest');
    const p = currentPlayer(game);
    const start = p.position;
    const next = neighbours(game.map, start).find((n) => game.map.cells[n]!.terrain !== 'core' && insideMap(game.map.cells[n]!))!;
    (game.map.cells[next] as { terrain: string }).terrain = 'fields';
    (game.map.cells[start] as { terrain: string }).terrain = 'forest';
    p.revealed.push(next);
    game.lastVisit = { [start]: 1, [next]: 1 };
    p.character.speed = 9;
    game = applyAction(game, 'p1', { type: 'move', to: next });
    for (let r = 0; r < 4; r++) game = pass(game);
    game = applyAction(game, 'p1', { type: 'move', to: start });
    game = applyAction(game, 'p1', { type: 'move', to: next });
    game = pass(game);
    // Round 5 ends: the start fragment, discovered in round 1, goes dark despite the walk back.
    expect(game.round).toBe(6);
    expect(currentPlayer(game).revealed).not.toContain(start);
    // The hero stood on `next` the whole time: it stays until they leave.
    for (let r = 0; r < 3; r++) game = pass(game);
    expect(currentPlayer(game).revealed).toContain(next);
  });
});
