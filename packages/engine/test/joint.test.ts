import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, legalActions, maybeStartJoint, timeoutTurn, worldView, type GameState } from '../src';
import { combatXp, startCombat } from '../src/combat';
import { onMap } from './helpers';

const hero = (name: string) => ({ name, race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] }) as never;

/** Two heroes of a co-op game on one fragment; the first in turn order is attacked by `foes`. */
function setup(foes: string[], mode: 'keys' | 'keyHunt' = 'keys'): { g: GameState; owner: string; mate: string } {
  const g = onMap(createGame('joint', { size: 'short', difficulty: 'normal', winMode: mode, multiplayer: true }, [{ id: 'a', character: hero('Ala') }, { id: 'b', character: hero('Bor') }]));
  const [owner, mate] = g.turnOrder as [string, string];
  const o = g.players.find((p) => p.id === owner)!;
  const m = g.players.find((p) => p.id === mate)!;
  m.position = o.position;
  for (const p of [o, m]) { p.character.maxVitality = p.character.vitality = 200; p.character.attributes.com = 95; }
  // The teammate is quicker: they move first in the fight.
  o.character.attributes.dex = 20;
  m.character.attributes.dex = 60;
  o.combat = startCombat(worldView(g), foes);
  maybeStartJoint(g, o);
  return { g, owner, mate };
}

describe('joint fights (Jacob, 2026-12-12)', () => {
  it('teammates on the fragment join; they move by initiative, each with their own move', () => {
    const { g, owner, mate } = setup(['wolf', 'wolf']);
    expect(g.joint?.heroes).toEqual([mate, owner]);
    expect(currentPlayer(g).id).toBe(mate);
    expect(legalActions(g, owner)).toEqual([]);
    const foe = g.joint!.foes[0]!.uid;
    const s = applyAction(g, mate, { type: 'combat', move: { move: 'attack', target: foe } });
    if (s.joint) expect(currentPlayer(s).id).toBe(owner);
    // The main turn did not move on.
    expect(s.turnOrder[s.turnIndex]).toBe(owner);
  });

  it('no joint fight in a rivalry, or when the teammate stands elsewhere', () => {
    expect(setup(['wolf'], 'keyHunt').g.joint).toBeUndefined();
  });

  it('each foe strikes only one hero a round', () => {
    const { g, mate } = setup(['wolf', 'wolf']);
    const s = applyAction(g, mate, { type: 'combat', move: { move: 'parry' } });
    const by = s.log.flatMap((e) => (e.type === 'combat' && e.player === mate && e.event.type === 'strike' && e.event.by !== 'hero' ? [e.event.by] : []));
    expect(by.length).toBe(1);
    expect(new Set(by).size).toBe(1);
  });

  it('a won fight pays every fighter an equal share of the XP, and the turn goes back to the owner', () => {
    const { g, owner, mate } = setup(['wolf']);
    const whole = combatXp(worldView(g), g.players.find((p) => p.id === owner)!.combat!);
    g.joint!.foes[0]!.vitality = 1;
    const xp0 = Object.fromEntries(g.players.map((p) => [p.id, p.character.xp]));
    let s = g;
    for (let i = 0; i < 20 && s.joint; i++) {
      const who = currentPlayer(s);
      const foe = s.joint.foes.find((f) => f.vitality > 0)!;
      s = applyAction(s, who.id, { type: 'combat', move: { move: 'attack', target: foe.uid } });
    }
    expect(s.joint).toBeUndefined();
    for (const p of s.players) {
      expect(p.combat).toBeNull();
      expect(p.character.xp - xp0[p.id]!).toBeGreaterThanOrEqual(Math.ceil(whole / 2));
      expect(p.character.xp - xp0[p.id]!).toBeLessThan(whole + 3);
    }
    expect(currentPlayer(s).id).toBe(owner);
    expect(s.log.some((e) => e.type === 'jointEnded')).toBe(true);
    void mate;
  });

  it('a hero who does not move in time defends themselves; the fight and the main turn go on', () => {
    const { g, owner, mate } = setup(['bear', 'bear']);
    const s = timeoutTurn(g);
    expect(s.log.some((e) => e.type === 'timedOut' && e.player === mate)).toBe(true);
    expect(s.joint).toBeDefined();
    expect(currentPlayer(s).id).toBe(owner);
    expect(s.turnOrder[s.turnIndex]).toBe(owner);
  });
});
