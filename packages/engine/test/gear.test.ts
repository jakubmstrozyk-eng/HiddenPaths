import { describe, expect, it } from 'vitest';
import { applyAction, createGame, legalActions, type GameState } from '../src';
import { giveItem } from '../src/events';

const game = (): GameState => createGame('gear', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
  [{ id: 'p0', character: { name: 'A', race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] } }]);

describe('gear from the bag (Jacob, 2026-11-30)', () => {
  it('puts a won iron cap on a bare head at once', () => {
    const g = game();
    const p = g.players[0]!;
    expect(p.character.equipment.armour).not.toContain('iron-head');
    giveItem(g, p, 'iron-head');
    expect(p.character.equipment.armour).toContain('iron-head');
    expect(p.inventory.items).not.toContain('iron-head');
  });

  it('keeps a piece in the bag when that spot is already covered, and a won weapon too', () => {
    const g = game();
    const p = g.players[0]!;
    giveItem(g, p, 'iron-torso');
    giveItem(g, p, 'twoHanded');
    expect(p.inventory.items).toEqual(expect.arrayContaining(['iron-torso', 'twoHanded']));
    expect(p.character.equipment.armour).toContain('leather-torso');
  });

  it('lets the hero put gear on before stepping onto the map and while an event card waits', () => {
    let g = game();
    const p = g.players[0]!;
    p.inventory.items.push('iron-head', 'twoHanded');
    expect(legalActions(g, 'p0').some((a) => a.type === 'equip' && a.item === 'iron-head')).toBe(true);
    g = applyAction(g, 'p0', { type: 'equip', item: 'iron-head' });
    expect(g.players[0]!.character.equipment.armour).toContain('iron-head');
    g = applyAction(g, 'p0', { type: 'enter', side: 'N' });
    g.players[0]!.combat = null;
    g.players[0]!.pendingEvent = { card: 601, step: 'start' };
    expect(legalActions(g, 'p0').some((a) => a.type === 'equip' && a.item === 'twoHanded')).toBe(true);
  });
});

describe('profession weapons (Jacob, 2026-11-30)', () => {
  it('gives each profession its own starting weapon', () => {
    const start = (profession: 'trapper' | 'runemaster' | 'warrior', race: 'nomads' | 'flintborn' | 'humans') => createGame('w', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
      [{ id: 'p0', character: { name: 'A', race, profession, bonus: { com: 10 }, missions: ['hunter'] } }]).players[0]!.character.equipment.weapon;
    expect(start('trapper', 'nomads')).toBe('trapperLongBow');
    expect(start('runemaster', 'flintborn')).toBe('warHammer');
    expect(start('warrior', 'humans')).toBe('oneHanded');
  });
});
