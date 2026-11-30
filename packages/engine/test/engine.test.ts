import { describe, expect, it } from 'vitest';
import { MISSIONS, RACES, TERRAINS } from '@hp/content';
import {
  mealDue,
  Rng, seedFromString, test as d100, successChance,
  SIZE_PRESETS, generateMap, terrainPool, regionOf, neighbours,
  createCharacter, drawMissionChoices, levelForXp,
  createGame, applyAction, legalActions, currentPlayer, timeoutTurn,
  EngineError, type CharacterInput, type GameConfig, type SizePreset,
  landAt,
} from '../src';
import { onMap } from './helpers';

const hero = (over: Partial<CharacterInput> = {}): CharacterInput => ({
  name: 'Ara',
  race: 'keepers',
  profession: 'wraith',
  bonus: { dex: 10, com: 10 },
  missions: ['hunter'],
  ...over,
});
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

describe('dice', () => {
  it('replays the same rolls from the same seed', () => {
    const a = new Rng(seedFromString('abc'));
    const b = new Rng(seedFromString('abc'));
    expect([1, 2, 3, 4, 5].map(() => a.die(100))).toEqual([1, 2, 3, 4, 5].map(() => b.die(100)));
  });

  it('keeps d100 rolls between 1 and 100', () => {
    const rng = new Rng(7);
    for (let i = 0; i < 5000; i++) {
      const r = rng.die(100);
      expect(r).toBeGreaterThanOrEqual(1);
      expect(r).toBeLessThanOrEqual(100);
    }
  });

  it('passes a test when the roll lands at or under the target', () => {
    const rng = new Rng(1);
    for (let i = 0; i < 1000; i++) {
      const t = d100(rng, 40, -10);
      expect(t.target).toBe(30);
      if (t.roll !== 1 && t.roll !== 100) expect(t.success).toBe(t.roll <= 30);
    }
    expect(successChance(40, -10)).toBe(0.3);
  });
});

describe('map generator', () => {
  for (const size of Object.keys(SIZE_PRESETS) as SizePreset[]) {
    it(`builds a full ${size} map with a core at the centre and enough towns`, () => {
      const map = generateMap(size, new Rng(seedFromString(`map-${size}`)));
      const { width, height } = SIZE_PRESETS[size];
      expect(map.cells).toHaveLength(width * height);
      expect(width).toBe(height);
      const centre = map.cells.find((c) => c.terrain === 'core')!;
      expect(centre.ring).toBe(0);
      expect(centre.region).toBe('C');
      expect(map.cells.filter((c) => c.terrain === 'core')).toHaveLength(1);
      expect(map.cells.filter((c) => c.terrain === 'city').length).toBeGreaterThanOrEqual(1);
      expect(map.cells.filter((c) => c.terrain === 'village').length).toBeGreaterThanOrEqual(2);
    });
  }

  it('scales the deck to the map size', () => {
    for (const slots of [24, 35, 48, 63]) {
      const pool = terrainPool(slots);
      expect(Object.values(pool).reduce((a, b) => a + b, 0)).toBe(slots);
      expect(pool.forest).toBeGreaterThan(pool.desert);
    }
  });

  it('gives the same map for the same seed', () => {
    const a = generateMap('long', new Rng(seedFromString('same')));
    const b = generateMap('long', new Rng(seedFromString('same')));
    expect(a).toEqual(b);
  });

  it('places mountains in the north-west more often than in the south-east', () => {
    let nw = 0;
    let se = 0;
    for (let s = 0; s < 200; s++) {
      const map = generateMap('epic', new Rng(s));
      for (const c of map.cells) {
        if (c.terrain !== 'mountains') continue;
        if (c.region === 'NW') nw++;
        if (c.region === 'SE') se++;
      }
    }
    expect(nw).toBeGreaterThan(se * 1.5);
  });

  it('names compass regions with north at the top', () => {
    expect(regionOf(0, 0, 5, 5)).toBe('NW');
    expect(regionOf(4, 0, 5, 5)).toBe('NE');
    expect(regionOf(2, 4, 5, 5)).toBe('S');
    expect(regionOf(2, 2, 5, 5)).toBe('C');
    expect(neighbours({ width: 5, height: 5 }, 0).sort()).toEqual([1, 5]);
  });
});

describe('characters', () => {
  it('adds bonus points to the race sheet and gives the starting kit', () => {
    const c = createCharacter(hero(), 5);
    expect(c.attributes.dex).toBe(RACES.keepers.attributes.dex + 10);
    expect(c.attributes.com).toBe(RACES.keepers.attributes.com + 10);
    expect(c.stamina).toBe(3);
    expect(c.speed).toBe(2);
    expect(c.gold).toBe(5);
    expect(c.food).toBe(5);
    expect(c.cards).toHaveLength(3);
  });

  it('rejects broken characters', () => {
    expect(() => createCharacter(hero({ bonus: { dex: 21 } }), 5)).toThrow(EngineError);
    expect(() => createCharacter(hero({ profession: 'warrior' }), 5)).toThrow(/not a profession/);
    expect(() => createCharacter(hero({ missions: ['hunter', 'scout'] }), 5)).toThrow(/exactly 1/);
    expect(() => createCharacter(hero({ name: ' ' }), 5)).toThrow(/name/);
    expect(() => createCharacter(hero(), 5, ['magician', 'scout'])).toThrow(/not drawn/);
  });

  it('draws 2 different missions, of which the hero keeps 1 (Jacob, 2026-11-28)', () => {
    const drawn = drawMissionChoices(new Rng(3));
    expect(new Set(drawn).size).toBe(2);
    expect(drawn.every((d) => MISSIONS.some((m) => m.id === d))).toBe(true);
  });

  it('follows the level table', () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(99)).toBe(1);
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(449)).toBe(3);
    expect(levelForXp(1400)).toBe(7);
    expect(levelForXp(5000)).toBe(9);
  });
});

describe('turns', () => {
  it('moves to a neighbour, spends Speed and reveals the fragment', () => {
    let game = onMap(createGame('turns-1', solo, [{ id: 'p1', character: hero() }]));
    const me = currentPlayer(game);
    const move = legalActions(game, 'p1').find((a) => a.type === 'move');
    expect(move).toBeDefined();
    if (move?.type !== 'move') return;
    // The fragment the hero leaves sets the cost (Jacob, 2026-11-29).
    const terrain = landAt(game.map, me.position);
    const cost = terrain !== 'core' && TERRAINS[terrain].hard ? 2 : 1;
    game = applyAction(game, 'p1', move);
    const after = currentPlayer(game);
    expect(after.position).toBe(move.to);
    expect(after.speedLeft).toBe(me.speedLeft - cost);
    expect(after.revealed).toContain(move.to);
    expect(after.character.xp).toBe(1);
    expect(game.version).toBe(1);
  });

  it('never changes the state it was given', () => {
    const game = createGame('turns-2', solo, [{ id: 'p1', character: hero() }]);
    const copy = structuredClone(game);
    applyAction(game, 'p1', { type: 'endTurn' });
    expect(game).toEqual(copy);
  });

  it('refuses moves that are too far or out of turn', () => {
    const game = createGame('turns-3', { ...solo, multiplayer: true }, [
      { id: 'p1', character: hero() },
      { id: 'p2', character: hero({ race: 'flintborn', profession: 'cavedelver', bonus: {} }) },
    ]);
    const first = currentPlayer(game);
    const other = game.players.find((p) => p.id !== first.id)!;
    expect(() => applyAction(game, other.id, { type: 'endTurn' })).toThrow(/not your turn/);
    expect(() => applyAction(game, first.id, { type: 'move', to: (first.position + 12) % 25 })).toThrow(EngineError);
  });

  it('orders turns by Dexterity and passes them one after another', () => {
    let game = createGame('turns-4', { ...solo, multiplayer: true }, [
      { id: 'slow', character: hero({ race: 'flintborn', profession: 'cavedelver', bonus: {} }) },
      { id: 'fast', character: hero() },
    ]);
    expect(game.turnOrder).toEqual(['fast', 'slow']);
    game = applyAction(game, 'fast', { type: 'endTurn' });
    expect(currentPlayer(game).id).toBe('slow');
    expect(game.round).toBe(1);
    game = applyAction(game, 'slow', { type: 'endTurn' });
    expect(currentPlayer(game).id).toBe('fast');
    expect(game.round).toBe(2);
  });

  it('eats 1 food per round when the hero eats, and goes hungry without it', () => {
    let game = createGame('turns-5', { ...solo, difficulty: 'nightmare' }, [{ id: 'p1', character: hero() }]);
    expect(currentPlayer(game).character.food).toBe(3);
    for (let i = 0; i < 6; i++) {
      if (legalActions(game, 'p1').some((a) => a.type === 'eat')) game = applyAction(game, 'p1', { type: 'eat' });
      game = applyAction(game, 'p1', { type: 'endTurn' });
    }
    const p = currentPlayer(game);
    expect(p.character.food).toBe(0);
    expect(p.roundsWithoutFood).toBe(3);
    expect(p.character.vitality).toBe(RACES.keepers.vitality - 5);
  });

  it('eating is the player\'s own action: once a round, and ending the turn without it is hunger', () => {
    let game = createGame('turns-6', solo, [{ id: 'p1', character: hero() }]);
    const food = currentPlayer(game).character.food;
    expect(legalActions(game, 'p1').some((a) => a.type === 'eat')).toBe(true);
    game = applyAction(game, 'p1', { type: 'eat' });
    expect(currentPlayer(game).character.food).toBe(food - 1);
    expect(legalActions(game, 'p1').some((a) => a.type === 'eat')).toBe(false);
    expect(() => applyAction(game, 'p1', { type: 'eat' })).toThrow(/eaten/);
    game = applyAction(game, 'p1', { type: 'endTurn' });
    expect(currentPlayer(game).roundsWithoutFood).toBe(0);
    // Forgetting to eat: the food stays in the bag, the hero goes hungry.
    game = applyAction(game, 'p1', { type: 'endTurn' });
    expect(currentPlayer(game).character.food).toBe(food - 1);
    expect(currentPlayer(game).roundsWithoutFood).toBe(1);
  });

  it('in the desert with 1 food for a 2-food meal the hero still eats it, and is still hungry', () => {
    let game = createGame('turns-8', solo, [{ id: 'p1', character: hero() }]);
    const p = currentPlayer(game);
    const desert = game.map.cells.findIndex((c) => c.terrain === 'desert');
    expect(desert).toBeGreaterThanOrEqual(0);
    p.position = desert;
    p.character.food = 1;
    expect(mealDue(game, p).left).toBe(2);
    game = applyAction(game, 'p1', { type: 'eat' });
    expect(currentPlayer(game).character.food).toBe(0);
    expect(mealDue(game, currentPlayer(game)).left).toBe(1);
    game = applyAction(game, 'p1', { type: 'endTurn' });
    expect(currentPlayer(game).roundsWithoutFood).toBe(1);
  });

  it('an absent player who times out still eats', () => {
    let game = createGame('turns-7', solo, [{ id: 'p1', character: hero() }]);
    const food = currentPlayer(game).character.food;
    game = timeoutTurn(game);
    expect(currentPlayer(game).character.food).toBe(food - 1);
    expect(currentPlayer(game).roundsWithoutFood).toBe(0);
  });
});
