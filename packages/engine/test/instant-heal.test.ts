import { describe, expect, it } from 'vitest';
import { combatTurn, createGame, Rng, startCombat, worldView, type CombatEvent, type GameState } from '../src/index';
import { ITEMS } from '@hp/content';
import { onMap } from './helpers';

const make = (profession: string): GameState =>
  onMap(createGame('heal', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
    [{ id: 'p', character: { name: 'A', race: profession === 'wraith' ? 'keepers' : 'humans', profession, bonus: { com: 10 }, missions: ['hunter'] } as never }]));

/** A foe that cannot hurt the hero (stunned), so the heal is the only change of Vitality. */
const setup = (profession: string, card?: string) => {
  const g = make(profession);
  const p = g.players[0]!;
  p.character.maxVitality = 50;
  p.character.vitality = 20;
  if (card) p.character.cards.push(card);
  const c = startCombat(worldView(g), ['wolf']);
  c.foes[0]!.stunned = true;
  return { g, p, c };
};

describe('healing and consumables in a fight take effect at once (Jacob, 2026-12-15)', () => {
  it('Wraith leaves: +4 Vitality in the same move, reported on the card event', () => {
    const { g, p, c } = setup('wraith', 'wraith-leaves');
    p.counters['spent:wraith-leaves'] = 0;
    const { events } = combatTurn(worldView(g), p, c, { move: 'card', card: 'wraith-leaves' }, new Rng(1));
    expect(p.character.vitality).toBe(24);
    expect(events.find((e): e is Extract<CombatEvent, { type: 'card' }> => e.type === 'card')?.amount).toBe(4);
  });

  it('a healing potion heals in the same move and the drink event says how much', () => {
    const id = Object.keys(ITEMS).find((k) => ITEMS[k]!.kind === 'potion' && (ITEMS[k] as { heal?: number }).heal)!;
    const heal = (ITEMS[id] as { heal: number }).heal;
    const { g, p, c } = setup('warrior');
    p.inventory.items.push(id);
    const { events } = combatTurn(worldView(g), p, c, { move: 'potion', item: id }, new Rng(1));
    expect(p.character.vitality).toBe(Math.min(50, 20 + heal));
    expect(events.find((e): e is Extract<CombatEvent, { type: 'drink' }> => e.type === 'drink')?.amount).toBe(Math.min(50, 20 + heal) - 20);
  });

  it('Warrior rations: the buff and the Vitality are there at once and the event reports the gain', () => {
    const { g, p, c } = setup('warrior', 'warrior-rations');
    const { events } = combatTurn(worldView(g), p, c, { move: 'card', card: 'warrior-rations' }, new Rng(1));
    expect(p.character.vitality).toBe(21);
    expect(p.effects.some((e) => e.id === 'rations')).toBe(true);
    expect(events.find((e): e is Extract<CombatEvent, { type: 'card' }> => e.type === 'card')?.amount).toBe(1);
  });
});
