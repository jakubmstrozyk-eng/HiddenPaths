import { describe, expect, it } from 'vitest';
import { createGame, type GameState } from '../src/index';
import { log } from '../src/progress';
import { onMap } from './helpers';

const solo = (): GameState =>
  onMap(createGame('firstmet', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false }, [{ id: 'p', character: { name: 'A', race: 'humans' as const, profession: 'warrior' as const, bonus: { com: 10 }, missions: ['hunter'] } }]));

describe('first meeting with a foe', () => {
  it('pays 1 XP once per kind of foe', () => {
    const g = solo();
    const xp = g.players[0]!.character.xp;
    log(g, { type: 'combatStarted', player: 'p', foes: ['wolf'] });
    expect(g.players[0]!.character.xp).toBe(xp + 1);
    log(g, { type: 'combatStarted', player: 'p', foes: ['wolf'] });
    expect(g.players[0]!.character.xp).toBe(xp + 1);
    expect(g.log.filter((e) => e.type === 'firstMet')).toHaveLength(1);
  });
});
