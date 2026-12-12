import { describe, expect, it } from 'vitest';
import { EVENT_BY_ID, KEY_CARD_BASE, KEY_CARDS, KEYS, isKeyCard } from '@hp/content';
import { applyAction, createGame, currentPlayer, keyCells, keyCount, KEYS_BY_SIZE, modeAllowed, neighbours, wonBy, WIN_XP, type GameState, type WinMode } from '../src';
import { onMap } from './helpers';

const hero = (name: string) => ({ name, race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] }) as never;

function game(mode: WinMode, seed = `keys-${mode}`): GameState {
  const g = onMap(createGame(seed, { size: 'short', difficulty: 'normal', winMode: mode, multiplayer: true }, [{ id: 'a', character: hero('Ala') }, { id: 'b', character: hero('Bor') }]));
  for (const p of g.players) {
    p.character.maxVitality = p.character.vitality = 300;
    for (const k of Object.keys(p.character.attributes) as (keyof typeof p.character.attributes)[]) p.character.attributes[k] = 300;
  }
  // The first two key cards both open with a test, so a strong hero wins them at once.
  const cells = Object.keys(g.mode!.keys!.cells);
  cells.forEach((c, i) => { g.mode!.keys!.cells[c] = KEY_CARD_BASE + i; });
  return g;
}

/** The current hero steps onto `cell` from a neighbour. */
function stepOn(g: GameState, cell: number): GameState {
  const p = currentPlayer(g);
  const from = neighbours(g.map, cell).find((n) => g.map.cells[n]!.terrain !== 'core')!;
  p.position = from;
  p.revealed.push(from, cell);
  p.speedLeft = p.staminaLeft = 20;
  p.eventDue = null;
  return applyAction(g, p.id, { type: 'move', to: cell });
}

const testOption = (g: GameState) => {
  const card = EVENT_BY_ID[currentPlayer(g).pendingEvent!.card]!;
  return card.steps.start!.options.findIndex((o) => o.then[0]?.do === 'test');
};

describe('Keys (Jacob, 2026-12-12)', () => {
  it('20 key cards, each with a name and a story piece, all known as events', () => {
    expect(KEYS).toHaveLength(20);
    for (const c of KEY_CARDS) {
      expect(isKeyCard(c.id)).toBe(true);
      expect(EVENT_BY_ID[c.id]).toBe(c);
      expect(c.steps.start!.options.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('keys modes are for several heroes only; exploration is not', () => {
    expect(modeAllowed('keys', true)).toBe(true);
    expect(modeAllowed('keyHunt', true)).toBe(true);
    expect(modeAllowed('keys', false)).toBe(false);
    expect(modeAllowed('exploration', true)).toBe(false);
    expect(modeAllowed('exploration', false)).toBe(true);
  });

  it('the map holds as many keys as its size asks, on different fragments', () => {
    const g = game('keys');
    expect(keyCells(g)).toHaveLength(KEYS_BY_SIZE.short);
    const long = createGame('keys-long', { size: 'long', difficulty: 'normal', winMode: 'keys', multiplayer: true }, [{ id: 'a', character: hero('A') }, { id: 'b', character: hero('B') }]);
    expect(new Set(keyCells(long)).size).toBe(KEYS_BY_SIZE.long);
  });

  it('stepping on a key opens its card; left alone it waits until a later round', () => {
    let g = game('keys');
    const cell = keyCells(g)[0]!;
    g = stepOn(g, cell);
    const p = currentPlayer(g);
    expect(isKeyCard(p.pendingEvent!.card)).toBe(true);
    const leave = EVENT_BY_ID[p.pendingEvent!.card]!.steps.start!.options.length - 1;
    g = applyAction(g, p.id, { type: 'event', option: leave });
    expect(currentPlayer(g).pendingEvent?.card === undefined || !isKeyCard(currentPlayer(g).pendingEvent!.card)).toBe(true);
    expect(keyCells(g)).toContain(cell);
  });

  it('co-op: the team wins when every key is taken, and the reward is split', () => {
    let g = game('keys');
    const xp0 = Object.fromEntries(g.players.map((p) => [p.id, p.character.xp]));
    for (const cell of keyCells(g)) {
      g = stepOn(g, cell);
      g = applyAction(g, currentPlayer(g).id, { type: 'event', option: testOption(g) });
    }
    expect(keyCount(g)).toEqual({ taken: 2, total: 2 });
    expect(g.teamWin).toBe(true);
    for (const p of g.players) {
      expect(wonBy(g, p.id)).toBe(true);
      expect(p.character.xp - xp0[p.id]!).toBeGreaterThanOrEqual(Math.ceil(WIN_XP.keys / 2));
    }
  });

  it('rivalry: once all keys are taken the hero with most keys wins', () => {
    let g = game('keyHunt');
    const [first] = g.turnOrder as [string, string];
    for (const cell of keyCells(g)) {
      g = stepOn(g, cell);
      g = applyAction(g, currentPlayer(g).id, { type: 'event', option: testOption(g) });
    }
    expect(g.winner).toBe(first);
    expect(g.teamWin).toBeFalsy();
    const other = g.players.find((p) => p.id !== first)!;
    expect(wonBy(g, other.id)).toBe(false);
  });
});
