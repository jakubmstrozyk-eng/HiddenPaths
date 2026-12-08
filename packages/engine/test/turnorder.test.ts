import { describe, expect, it } from 'vitest';
import { combatTurn, createGame, Rng, startCombat, worldView } from '../src/index';
import { onMap } from './helpers';

const make = () => {
  const g = onMap(createGame('turnorder', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false },
    [{ id: 'p', character: { name: 'A', race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] } }]));
  g.players[0]!.character.cards.push('warrior-strategist');
  return g;
};
const strikers = (events: { type: string; by?: string }[]) => events.filter((e) => e.type === 'strike').map((e) => e.by);

describe('fight round: initiative kept, target chosen at the hero\'s turn (Jacob, 2026-12-05)', () => {
  it('what faster foes do before the hero does not depend on whom the hero will strike', () => {
    const g = make();
    const p = g.players[0]!;
    p.character.attributes.dex = 1;
    p.character.vitality = 999;
    const run = (target: string) => {
      const c = startCombat(worldView(g), ['wolf', 'wolf']);
      for (const f of c.foes) f.vitality = 999;
      return combatTurn(worldView(g), structuredClone(p), c, { move: 'attack', target }, new Rng(7)).events as { type: string; by?: string }[];
    };
    const a = run('wolf-1');
    const b = run('wolf-2');
    const lead = (ev: typeof a) => ev.slice(0, ev.findIndex((e) => e.type === 'strike' && e.by === 'hero'));
    expect(lead(a).length).toBeGreaterThan(0);
    expect(lead(b)).toEqual(lead(a));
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

  it('a parry chosen after the faster foe has struck does not cover that foe (Jacob, 2026-12-08)', () => {
    const g = make();
    const p = g.players[0]!;
    p.character.attributes.dex = 1;
    p.character.vitality = 999;
    const run = (move: Parameters<typeof combatTurn>[3]) => {
      const c = startCombat(worldView(g), ['wolf']);
      c.foes[0]!.vitality = 999;
      const ev = combatTurn(worldView(g), structuredClone(p), c, move, new Rng(11)).events as { type: string; by?: string; parried?: boolean }[];
      return ev.filter((e) => e.type === 'strike' && e.by !== 'hero');
    };
    const attack = run({ move: 'attack', target: 'wolf-1' });
    const parry = run({ move: 'parry' });
    expect(parry.length).toBeGreaterThan(0);
    // The wolf strikes first in both rounds, and the parry cannot have changed that blow.
    expect(parry[0]).toEqual(attack[0]);
  });

  it('a parry made in one round guards against the faster foe at the start of the next (Jacob, 2026-12-08)', () => {
    const g = make();
    const p = g.players[0]!;
    p.character.attributes.dex = 1;
    p.character.vitality = 999;
    let guarded = false;
    for (let seed = 0; seed < 40 && !guarded; seed++) {
      const c = startCombat(worldView(g), ['wolf']);
      c.foes[0]!.vitality = 999;
      const hero = structuredClone(p);
      combatTurn(worldView(g), hero, c, { move: 'parry' }, new Rng(seed));
      const next = combatTurn(worldView(g), hero, c, { move: 'attack', target: 'wolf-1' }, new Rng(seed + 100)).events as { type: string; by?: string; parry?: unknown }[];
      const first = next.find((e) => e.type === 'strike' && e.by !== 'hero');
      if (first?.parry) guarded = true;
    }
    expect(guarded).toBe(true);
  });
});
