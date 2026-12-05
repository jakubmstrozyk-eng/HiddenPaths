import { describe, expect, it } from 'vitest';
import { ENEMIES } from '@hp/content';
import { combatTurn, createGame, Rng, startCombat, worldView, } from '../src/index';
import { onMap } from './helpers';

const make = () => {
  const g = onMap(createGame('turnorder', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
    [{ id: 'p', character: { name: 'A', race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] } }]));
  g.players[0]!.character.cards.push('warrior-strategist');
  return g;
};
const strikers = (events: { type: string; by?: string }[]) => events.filter((e) => e.type === 'strike').map((e) => e.by);

describe('fight turn order and Strategist (Jacob, 2026-12-05)', () => {
  it('the hero swings first in a round, even against a faster foe', () => {
    const g = make();
    const p = g.players[0]!;
    p.character.attributes.dex = 10;
    const c = startCombat(worldView(g), ['wolf']);
    expect(ENEMIES.wolf!.dex).toBeGreaterThan(p.character.attributes.dex);
    for (let seed = 1; seed <= 20; seed++) {
      const cc = structuredClone(c);
      cc.foes[0]!.vitality = 999;
      const { events } = combatTurn(worldView(g), structuredClone(p), cc, { move: 'attack', target: cc.foes[0]!.uid }, new Rng(seed));
      expect(strikers(events as never)[0]).toBe('hero');
    }
  });

  it('Strategist: the study round, then +10 Combat on the very next blow', () => {
    const g = make();
    const p = g.players[0]!;
    const c = startCombat(worldView(g), ['wolf']);
    c.foes[0]!.vitality = 999;
    const study = combatTurn(worldView(g), p, c, { move: 'card', card: 'warrior-strategist', target: c.foes[0]!.uid }, new Rng(1));
    expect(strikers(study.events as never)).not.toContain('hero');
    const plain = startCombat(worldView(g), ['wolf']);
    plain.foes[0]!.vitality = 999;
    const next = (cs: typeof c) => combatTurn(worldView(g), structuredClone(p), cs, { move: 'attack', target: cs.foes[0]!.uid }, new Rng(5)).events.find((e) => e.type === 'strike' && (e as { by: string }).by === 'hero') as { result: { target: number } };
    expect(next(c).result.target - next(plain).result.target).toBe(10);
  });
});
