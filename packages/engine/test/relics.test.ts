import { describe, expect, it } from 'vitest';
import { ITEMS, VAULT_RELICS } from '@hp/content';
import { createGame, fatigueActions, hasPerk, itemBonus, shopStock, type GameState } from '../src/index';
import { onMap } from './helpers';

const solo = (): GameState =>
  onMap(createGame('relics', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false }, [{ id: 'p', character: { name: 'A', race: 'humans' as const, profession: 'warrior' as const, bonus: { com: 10 }, missions: ['hunter'] } }]));

describe('relics', () => {
  it('every vault relic exists and is unique', () => {
    for (const pool of Object.values(VAULT_RELICS)) for (const id of pool) expect((ITEMS[id] as { unique?: boolean }).unique, id).toBe(true);
  });

  it('are never sold in a shop', () => {
    const g = solo();
    const p = g.players[0]!;
    for (const id of shopStock(g, p)) expect((ITEMS[id] as { unique?: boolean }).unique, id).toBeFalsy();
  });

  it('perks work only while worn', () => {
    const g = solo();
    const p = g.players[0]!;
    expect(hasPerk(p, 'steady')).toBe(false);
    p.character.equipment.armour = ['wandererBoots'];
    expect(hasPerk(p, 'steady')).toBe(true);
    p.actionsSinceCamp = 8;
    expect(fatigueActions(p)).toBe(2);
    p.actionsSinceCamp = 3;
    expect(fatigueActions(p)).toBe(0);
  });

  it('the Leszy horns help against beasts only', () => {
    const g = solo();
    const p = g.players[0]!;
    p.character.equipment.armour = ['leszyHorns'];
    expect(itemBonus(p, 'com', 'beast')).toBe(10);
    expect(itemBonus(p, 'com', 'human')).toBe(0);
  });
});

import { giveRelic } from '../src/gear';
import { QUEST_RELICS } from '@hp/content';

describe('relics from quests', () => {
  it('are given one by one, never twice, and stop when the list is used up', () => {
    const g = solo();
    const p = g.players[0]!;
    const got = QUEST_RELICS.map(() => giveRelic(g, p, QUEST_RELICS));
    expect(new Set(got).size).toBe(QUEST_RELICS.length);
    expect(giveRelic(g, p, QUEST_RELICS)).toBeUndefined();
    expect(p.badges!.seen!.uniques).toHaveLength(QUEST_RELICS.length);
  });
});
