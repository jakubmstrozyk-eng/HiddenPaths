import { describe, expect, it } from 'vitest';
import { ITEMS } from '@hp/content';
import { createGame, itemBonus, shopStock, type GameState } from '../src/index';
import { onMap } from './helpers';

const solo = (): GameState =>
  onMap(createGame('cityitems', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false }, [{ id: 'p', character: { name: 'A', race: 'humans' as const, profession: 'warrior' as const, bonus: { com: 10 }, missions: ['hunter'] } }]));

const NEW = ['huntingSpear', 'greatSword', 'club', 'warScythe', 'sling', 'silverBlade', 'hornedHelm', 'mailCoif', 'mailGloves', 'travelCloak', 'ringStrength', 'ringDexterity', 'ringWill', 'hunterEarrings', 'fangAmulet', 'wandererTalisman', 'fireStone'];

describe('new city goods', () => {
  it('exist and are sold only in a city', () => {
    for (const id of NEW) {
      expect(ITEMS[id], id).toBeDefined();
      expect((ITEMS[id] as { cityOnly?: boolean }).cityOnly, id).toBe(true);
    }
  });

  it('bonuses come from worn and wielded gear, not from the bag', () => {
    const g = solo();
    const p = g.players[0]!;
    p.inventory.items.push('club');
    expect(itemBonus(p, 'damage', 'human')).toBe(0);
    p.character.equipment.weapon = 'club';
    expect(itemBonus(p, 'damage', 'human')).toBe(2);
    expect(itemBonus(p, 'damage', 'beast')).toBe(0);
    p.character.equipment.armour = ['travelCloak'];
    expect(itemBonus(p, 'initiative')).toBe(5);
  });

  it('weapon bonuses against two kinds of foe', () => {
    const p = solo().players[0]!;
    p.character.equipment.weapon = 'silverBlade';
    expect(itemBonus(p, 'damage', 'wraith')).toBe(2);
    expect(itemBonus(p, 'damage', 'demon')).toBe(2);
    expect(itemBonus(p, 'damage', 'thug')).toBe(0);
  });

  it('a damage bonus with no foe kind counts once, not twice', () => {
    const p = solo().players[0]!;
    p.character.equipment.jewelry = ['fireStone'];
    expect(itemBonus(p, 'damage', 'beast')).toBe(2);
  });

  it('shop stock: a village sells none of them, a city sells all of them', () => {
    const g = solo();
    const p = g.players[0]!;
    const cell = (g.map.cells[p.position] as { terrain: string });
    cell.terrain = 'village';
    const village = shopStock(g, p);
    for (const id of NEW) expect(village, id).not.toContain(id);
    cell.terrain = 'city';
    const city = shopStock(g, p);
    for (const id of NEW) expect(city, id).toContain(id);
  });
});
