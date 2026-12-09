import { describe, expect, it } from 'vitest';
import { badgeShare, createGame, withBadges, type GameState } from '../src/index';
import { log } from '../src/progress';
import { onMap } from './helpers';

const solo = (badges?: Parameters<typeof withBadges>[0]): GameState =>
  onMap(createGame('seen', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false }, [{ id: 'p', character: { name: 'A', race: 'humans' as const, profession: 'warrior' as const, bonus: { com: 10 }, missions: ['hunter'], ...(badges ? { badges } : {}) } }]));

describe('what the hero has seen (journal tab Odkryte)', () => {
  it('notes foes met and terrain entered, once each', () => {
    const g = solo();
    log(g, { type: 'combatStarted', player: 'p', foes: ['wolf'] });
    log(g, { type: 'combatStarted', player: 'p', foes: ['wolf', 'bandit'] });
    const cell = g.map.cells.findIndex((c) => !!c.terrain);
    log(g, { type: 'revealed', player: 'p', cell, xp: 1 });
    log(g, { type: 'revealed', player: 'p', cell, xp: 1 });
    const seen = g.players[0]!.badges!.seen!;
    expect(seen.foes).toEqual(['wolf', 'bandit']);
    expect(seen.terrains).toEqual([g.map.cells[cell]!.terrain]);
  });

  it('joins into the hero across games and starts the next game with it', () => {
    const g = solo();
    log(g, { type: 'combatStarted', player: 'p', foes: ['wolf'] });
    const kept = withBadges(undefined, 'g1', badgeShare(g.players[0]!)!, 'now');
    expect(kept.seen?.foes).toEqual(['wolf']);
    const g2 = solo(kept);
    log(g2, { type: 'combatStarted', player: 'p', foes: ['bandit'] });
    const merged = withBadges(kept, 'g2', badgeShare(g2.players[0]!)!, 'now');
    expect(merged.seen?.foes.sort()).toEqual(['bandit', 'wolf']);
  });
});
