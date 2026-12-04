import { describe, expect, it } from 'vitest';
import { applyAction, createGame, legalActions, type GameState } from '../src';
import { giveItem } from '../src/events';
import { itemBonus } from '../src/terrain';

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

describe('jewelry (Jacob, 2026-12-04)', () => {
  it('gives its bonus only while worn', () => {
    let g = game();
    g.players[0]!.character.equipment.jewelry = [];
    g.players[0]!.inventory.items.push('necklace');
    expect(itemBonus(g.players[0]!, 'com')).toBe(0);
    g = applyAction(g, 'p0', { type: 'equip', item: 'necklace' });
    expect(itemBonus(g.players[0]!, 'com')).toBe(5);
    g = applyAction(g, 'p0', { type: 'unequip', item: 'necklace' });
    expect(itemBonus(g.players[0]!, 'com')).toBe(0);
    expect(g.players[0]!.inventory.items).toContain('necklace');
  });

  it('wears two rings; a third swaps out the first, and a won ring goes on if there is room', () => {
    let g = game();
    const p = g.players[0]!;
    giveItem(g, p, 'ring');
    giveItem(g, p, 'ring');
    expect(p.character.equipment.jewelry).toEqual(['ring', 'ring']);
    giveItem(g, p, 'protectiveAmulet');
    expect(p.character.equipment.jewelry).toContain('protectiveAmulet');
    giveItem(g, p, 'pharaohAmulet');
    expect(p.inventory.items).toContain('pharaohAmulet');
    g = applyAction(g, 'p0', { type: 'equip', item: 'pharaohAmulet' });
    expect(g.players[0]!.character.equipment.jewelry).toContain('pharaohAmulet');
    expect(g.players[0]!.character.equipment.jewelry).not.toContain('protectiveAmulet');
    expect(g.players[0]!.inventory.items).toContain('protectiveAmulet');
    expect(itemBonus(g.players[0]!, 'wil')).toBe(12); // two rings (+1 each) and the amulet (+10 Will)
  });

  it('puts carried trinkets of an old hero on at the first action', () => {
    let g = game();
    delete g.players[0]!.character.equipment.jewelry;
    g.players[0]!.inventory.items.push('earrings');
    expect(itemBonus(g.players[0]!, 'cha')).toBe(5);
    g = applyAction(g, 'p0', { type: 'enter', side: 'N' });
    expect(g.players[0]!.character.equipment.jewelry).toEqual(['earrings']);
  });
});
