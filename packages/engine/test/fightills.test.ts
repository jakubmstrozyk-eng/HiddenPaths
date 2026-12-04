import { describe, expect, it } from 'vitest';
import { combatTurn, createGame, Rng, startCombat, worldView, type CombatEvent, type GameState } from '../src/index';
import { onMap } from './helpers';

const make = (): GameState =>
  onMap(createGame('ills', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
    [{ id: 'p', character: { name: 'A', race: 'nomads', profession: 'trapper', bonus: { com: 10 }, missions: ['hunter'] } }]));

describe('poison, bleeding and fire in a fight (Jacob, 2026-12-04)', () => {
  it('a poisoned arrow that lands puts the poison on the foe hit at once, and it bites before any test', () => {
    let seen = 0;
    for (let seed = 1; seed < 40 && seen < 3; seed++) {
      const g = make();
      const p = g.players[0]!;
      p.character.attributes.com = 95;
      p.character.equipment.weapon = 'bow';
      p.character.cards.push('trapper-poison-arrow');
      const c = startCombat(worldView(g), ['bear']);
      c.foes[0]!.vitality = 999;
      const { events } = combatTurn(worldView(g), p, c, { move: 'card', card: 'trapper-poison-arrow', target: c.foes[0]!.uid }, new Rng(seed));
      const hit = events.findIndex((e) => e.type === 'strike' && e.by === 'hero' && (e.damage ?? -1) >= 0 && e.result.success);
      if (hit < 0) continue;
      seen++;
      const afflict = events.findIndex((e) => e.type === 'afflict' && e.ill === 'poisoned' && e.on);
      expect(afflict).toBeGreaterThan(hit);
      // The end of the round: the loss first, then the Strength test.
      const bite = events.find((e): e is Extract<CombatEvent, { type: 'bleed' }> => e.type === 'bleed' && e.ill === 'poisoned');
      expect(bite?.damage).toBe(1);
      expect(bite?.result).toBeDefined();
      expect(c.foes[0]!.poisoned).toBe(!bite!.cured);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a foe that poisons the hero makes the hero lose Vitality every fight round until a Strength test passes', () => {
    const g = make();
    const p = g.players[0]!;
    p.character.attributes.str = 1;
    p.character.vitality = 50;
    p.character.maxVitality = 50;
    p.conditions.push({ id: 'poison', name: { pl: 'Zatrucie', en: 'Poisoned' }, test: 'str', modifier: 0, worsen: 0, each: [{ do: 'vitality', amount: -1 }] });
    const c = startCombat(worldView(g), ['wolf']);
    c.foes[0]!.stunned = true;
    const before = p.character.vitality;
    const { events } = combatTurn(worldView(g), p, c, { move: 'parry' }, new Rng(3));
    const ail = events.find((e) => e.type === 'ail');
    expect(ail).toMatchObject({ condition: 'poison', damage: 1 });
    expect(p.character.vitality).toBe(before - 1);
  });
});

describe('people of an event who fight on the hero\'s side', () => {
  it('the caravan\'s guard stands with the hero, strikes the foes and goes when the fight ends', () => {
    const g = make();
    const p = g.players[0]!;
    const c = startCombat(worldView(g), ['bandit', 'bandit', 'bandit'], [], undefined, ['caravanGuard']);
    expect(c.allies).toHaveLength(1);
    expect(c.allies![0]!.uid).toBe('ally-caravanGuard-1');
    let struck = 0;
    for (let seed = 1; seed < 6; seed++) {
      const { events } = combatTurn(worldView(g), p, c, { move: 'parry' }, new Rng(seed));
      struck += events.filter((e) => e.type === 'strike' && e.by === 'ally-caravanGuard-1').length;
      if (!c.allies!.some((a) => a.vitality > 0) || p.character.vitality <= 0) break;
    }
    expect(struck).toBeGreaterThan(0);
    // Allies live on the fight, not with the hero's companions.
    expect(p.companions ?? []).toHaveLength(0);
  });
});
