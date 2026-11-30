import { describe, expect, it } from 'vitest';
import { bodySpot, combatTurn, createGame, Rng, scarHit, startCombat, strikeSpot, worldView, type CombatEvent, type GameState } from '../src/index';
import { onMap } from './helpers';

const make = (): GameState =>
  onMap(createGame('scars', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
    [{ id: 'p', character: { name: 'A', race: 'nomads', profession: 'elder', bonus: { com: 10 }, missions: ['hunter'] } }]));

type Strike = Extract<CombatEvent, { type: 'strike' }>;

describe('repeated hits on one spot (Jacob, 2026-11-30)', () => {
  it('the 1st hit is plain, the 2nd deals +2, the 3rd and later x2', () => {
    const scars = {};
    expect(scarHit(scars, 'head', 5)).toEqual({ damage: 5, repeat: 1 });
    expect(scarHit(scars, 'head', 5)).toEqual({ damage: 7, repeat: 2, plain: 5 });
    expect(scarHit(scars, 'head', 5)).toEqual({ damage: 10, repeat: 3, plain: 5 });
    expect(scarHit(scars, 'head', 4)).toEqual({ damage: 8, repeat: 4, plain: 4 });
    expect(scarHit(scars, 'legL', 3)).toEqual({ damage: 3, repeat: 1 });
  });

  it('counts per spot for the whole fight, for blows on foes and on the hero', () => {
    let foeSeen = 0;
    let heroSeen = 0;
    for (let seed = 0; seed < 60; seed++) {
      const g = make();
      const p = g.players[0]!;
      p.character.attributes.com = 90;
      p.character.vitality = 999;
      const combat = startCombat(worldView(g), ['wolf']);
      combat.foes[0]!.vitality = 999;
      const rng = new Rng(seed);
      const counts: Record<string, Record<string, number>> = {};
      for (let turn = 0; turn < 8; turn++) {
        const { events } = combatTurn(worldView(g), p, combat, { move: 'attack', target: combat.foes[0]!.uid }, rng);
        for (const e of events) {
          if (e.type !== 'strike' || !e.location || e.damage === undefined) continue;
          const s = e as Strike;
          const spot = strikeSpot({ location: s.location!, locationRoll: s.locationRoll, side: s.side });
          const n = ((counts[s.target] ??= {})[spot] ?? 0) + 1;
          counts[s.target]![spot] = n;
          expect(s.repeat).toBe(n);
          if (n > 1) {
            expect(s.damage).toBe(n === 2 ? s.plain! + 2 : s.plain! * 2);
            if (s.target === 'hero') heroSeen++; else foeSeen++;
          }
        }
      }
      expect(combat.foes[0]!.scars).toEqual(counts[combat.foes[0]!.uid] ?? {});
    }
    expect(foeSeen).toBeGreaterThan(10);
    expect(heroSeen).toBeGreaterThan(5);
  });

  it('left and right arm and leg are separate spots (Jacob, 2026-11-30)', () => {
    expect(bodySpot('arms', 2)).toBe('armL');
    expect(bodySpot('arms', 3)).toBe('armR');
    expect(bodySpot('legs', 5)).toBe('legL');
    expect(bodySpot('legs', 6)).toBe('legR');
    expect(bodySpot('arms', undefined, 'right')).toBe('armR');
    const scars = {};
    scarHit(scars, 'armL', 4);
    expect(scarHit(scars, 'armR', 4)).toEqual({ damage: 4, repeat: 1 });
  });

  it('an aimed blow at an arm lands on the side picked', () => {
    let seen = 0;
    for (let seed = 0; seed < 80; seed++) {
      const g = make();
      const p = g.players[0]!;
      p.character.attributes.com = 95;
      const combat = startCombat(worldView(g), ['bandit']);
      combat.foes[0]!.vitality = 999;
      const { events } = combatTurn(worldView(g), p, combat, { move: 'attack', target: combat.foes[0]!.uid, aim: 'arms', side: 'right' }, new Rng(seed));
      for (const e of events) {
        if (e.type === 'strike' && e.by === 'hero' && e.aimed) {
          expect(e).toMatchObject({ location: 'arms', side: 'right' });
          expect(combat.foes[0]!.scars?.armR).toBeGreaterThan(0);
          seen++;
        }
      }
    }
    expect(seen).toBeGreaterThan(3);
  });
});
