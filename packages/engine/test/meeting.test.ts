import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, haveMet, legalActions, neighbours, timeoutTurn, TRAIL_LENGTH, visibleTo, type GameState } from '../src/index';
import { onMap } from './helpers';

const config = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: true } as const;
const hero = (name: string) => ({ name, race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] }) as never;

/** Two heroes on the map, the first to move standing on `a`, the other on `b`. */
function game(sameCell: boolean): { g: GameState; first: string; second: string } {
  const g = onMap(createGame('meet', config, [{ id: 'a', character: hero('Ala') }, { id: 'b', character: hero('Bor') }]));
  const [first, second] = g.turnOrder as [string, string];
  const p1 = g.players.find((p) => p.id === first)!;
  const p2 = g.players.find((p) => p.id === second)!;
  p2.position = sameCell ? p1.position : neighbours(g.map, p1.position).find((c) => c !== p1.position)!;
  p1.character.gold = 10;
  p2.character.gold = 1;
  p1.inventory.items.push('potion-small', 'potion-small');
  p2.character.food = 5;
  return { g, first, second };
}

const pass = (g: GameState) => applyAction(g, currentPlayer(g).id, { type: 'endTurn' });

describe('meetings and trades between heroes', () => {
  it('heroes have not met until they stand on one fragment; then they have for good', () => {
    const { g, first, second } = game(false);
    expect(haveMet(g, first, second)).toBe(false);
    let s = pass(g);
    expect(haveMet(s, first, second)).toBe(false);
    s.players.find((p) => p.id === first)!.position = s.players.find((p) => p.id === second)!.position;
    s = pass(s);
    expect(haveMet(s, first, second)).toBe(true);
    s.players.find((p) => p.id === first)!.position = 0;
    s = pass(s);
    expect(haveMet(s, first, second)).toBe(true);
  });

  it('a trade is offered on one fragment, seen at once, and accepted only in the other\'s turn', () => {
    const { g, first, second } = game(true);
    let s = applyAction(g, first, { type: 'offer', to: second, give: { gold: 3, items: ['potion-small'] }, want: { food: 2 } });
    expect(s.offers).toHaveLength(1);
    // The other player sees it at once but cannot answer before their turn.
    expect(() => applyAction(s, second, { type: 'answerOffer', offer: s.offers![0]!.id, accept: true })).toThrow();
    s = pass(s);
    expect(legalActions(s, second)).toContainEqual({ type: 'answerOffer', offer: 1, accept: true });
    s = applyAction(s, second, { type: 'answerOffer', offer: 1, accept: true });
    const a = s.players.find((p) => p.id === first)!;
    const b = s.players.find((p) => p.id === second)!;
    expect([a.character.gold, b.character.gold]).toEqual([7, 4]);
    expect([a.character.food, b.character.food]).toEqual([g.players.find((p) => p.id === first)!.character.food + 2, 3]);
    expect(b.inventory.items.filter((i) => i === 'potion-small')).toHaveLength(1);
    expect(s.offers).toEqual([]);
    expect(s.log.some((e) => e.type === 'offerAnswered' && e.accepted)).toBe(true);
  });

  it('trades need the same fragment, real goods and something in them', () => {
    const apart = game(false);
    expect(() => applyAction(apart.g, apart.first, { type: 'offer', to: apart.second, give: { gold: 1 }, want: {} })).toThrow(/fragment/);
    const { g, first, second } = game(true);
    expect(() => applyAction(g, first, { type: 'offer', to: second, give: { gold: 99 }, want: {} })).toThrow(/have/);
    expect(() => applyAction(g, first, { type: 'offer', to: second, give: { items: ['potion-small', 'potion-small', 'potion-small'] }, want: {} })).toThrow(/have/);
    expect(() => applyAction(g, first, { type: 'offer', to: second, give: {}, want: {} })).toThrow();
    expect(() => applyAction(g, first, { type: 'offer', to: second, give: { gold: -2 }, want: {} })).toThrow();
  });

  it('an offer lapses when either hero leaves the fragment', () => {
    const { g, first, second } = game(true);
    let s = applyAction(g, first, { type: 'offer', to: second, give: { gold: 2 }, want: {} });
    s.players.find((p) => p.id === first)!.position = neighbours(s.map, s.players.find((p) => p.id === first)!.position)[0]!;
    s = pass(s);
    expect(s.offers).toEqual([]);
    expect(legalActions(s, second).some((a) => a.type === 'answerOffer')).toBe(false);
  });

  it('a declined offer is gone; a newer offer replaces the older; a timed-out turn keeps it waiting', () => {
    const { g, first, second } = game(true);
    let s = applyAction(g, first, { type: 'offer', to: second, give: { gold: 2 }, want: {} });
    s = applyAction(s, first, { type: 'offer', to: second, give: { gold: 4 }, want: {} });
    expect(s.offers!.map((o) => o.give.gold)).toEqual([4]);
    s = pass(s);
    s = timeoutTurn(s);
    s = pass(s);
    expect(s.offers).toHaveLength(1);
    s = applyAction(s, second, { type: 'answerOffer', offer: s.offers![0]!.id, accept: false });
    expect(s.offers).toEqual([]);
    expect(s.players.find((p) => p.id === first)!.character.gold).toBe(10);
  });

  it('accepting fails if the one who offered no longer has the goods', () => {
    const { g, first, second } = game(true);
    let s = applyAction(g, first, { type: 'offer', to: second, give: { gold: 8 }, want: {} });
    s = pass(s);
    s.players.find((p) => p.id === first)!.character.gold = 1;
    expect(() => applyAction(s, second, { type: 'answerOffer', offer: 1, accept: true })).toThrow(/no longer/);
  });

  it('others are seen only on the same fragment, or anywhere when they are Nakama', () => {
    const apart = game(false);
    expect(visibleTo(apart.g, apart.first, apart.second)).toBe(false);
    expect(visibleTo(apart.g, apart.first, apart.second, [apart.second])).toBe(true);
    const near = game(true);
    expect(visibleTo(near.g, near.first, near.second)).toBe(true);
  });

  it('each hero keeps a short route for a Nakama to follow', () => {
    let { g } = game(false);
    for (let i = 0; i < TRAIL_LENGTH + 5; i++) {
      const me = currentPlayer(g);
      me.position = (i * 3) % g.map.cells.length;
      g = applyAction(g, me.id, { type: 'endTurn' });
    }
    for (const p of g.players.filter((x) => x.position >= 0)) {
      expect(p.trail!.length).toBeLessThanOrEqual(TRAIL_LENGTH);
      expect(p.trail!.at(-1)).toBe(p.position);
      expect(p.trail!.every((c, i) => i === 0 || c !== p.trail![i - 1])).toBe(true);
    }
  });
});
