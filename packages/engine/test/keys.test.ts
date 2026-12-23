import { describe, expect, it } from 'vitest';
import { EVENT_BY_ID, KEY_CARD_BASE, KEY_CARDS, KEYS, isKeyCard } from '@hp/content';
import { applyAction, createGame, currentPlayer, keyCells, legalActions, keyCount, keysOfTeam, modeWon, teamOf, KEYS_BY_SIZE, modeAllowed, neighbours, wonBy, WIN_XP, type GameState, type WinMode } from '../src';
import { onMap } from './helpers';

const hero = (name: string) => ({ name, race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] }) as never;

function game(mode: WinMode, seed = `keys-${mode}`, teams?: string[][]): GameState {
  const g = onMap(createGame(seed, { size: 'short', difficulty: 'normal', winMode: mode, multiplayer: true }, [{ id: 'a', character: hero('Ala') }, { id: 'b', character: hero('Bor') }], teams));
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
  const moved = applyAction(g, p.id, { type: 'move', to: cell });
  // The card waits for the first action on the fragment, like any event.
  expect(currentPlayer(moved).eventDue).toBe(cell);
  return applyAction(moved, p.id, { type: 'settle' });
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
    expect(modeAllowed('caravan', true)).toBe(false);
    expect(modeAllowed('caravan', false)).toBe(true);
    expect(modeAllowed('exploration', false)).toBe(true);
  });

  it('the map holds as many keys as its size asks, on different fragments', () => {
    const g = game('keys');
    expect(keyCells(g)).toHaveLength(KEYS_BY_SIZE.short);
    const long = createGame('keys-long', { size: 'long', difficulty: 'normal', winMode: 'keys', multiplayer: true }, [{ id: 'a', character: hero('A') }, { id: 'b', character: hero('B') }]);
    expect(new Set(keyCells(long)).size).toBe(KEYS_BY_SIZE.long);
  });

  it('a Key\'s card looks like any event; a missed Key is gone for good (Jacob, 2026-12-14)', () => {
    let g = game('keys');
    const cell = keyCells(g)[0]!;
    g = stepOn(g, cell);
    const p = currentPlayer(g);
    const card = p.pendingEvent!.card;
    expect(isKeyCard(card)).toBe(true);
    // Nothing in the log names it a Key before it is won.
    expect(g.log.some((e) => e.type === 'mode')).toBe(false);
    const leave = EVENT_BY_ID[card]!.steps.start!.options.length - 1;
    g = applyAction(g, p.id, { type: 'event', option: leave });
    expect(keyCells(g)).not.toContain(cell);
    expect(keyCells(g)).toHaveLength(KEYS_BY_SIZE.short - 1);
    expect(keyCount(g)).toMatchObject({ taken: 0, lost: 1 });
  });

  it('co-op: when every moment has passed with too few Keys, the game ends without a win', () => {
    let g = game('keys');
    for (const cell of keyCells(g)) {
      g = stepOn(g, cell);
      const leave = EVENT_BY_ID[currentPlayer(g).pendingEvent!.card]!.steps.start!.options.length - 1;
      g = applyAction(g, currentPlayer(g).id, { type: 'event', option: leave });
    }
    expect(g.ended).toBe(true);
    expect(g.winner).toBeNull();
    expect(legalActions(g, currentPlayer(g).id)).toEqual([]);
  });

  it('co-op: half of the Keys is enough to win', () => {
    let g = game('keys');
    const [first, second] = keyCells(g);
    g = stepOn(g, first!);
    g = applyAction(g, currentPlayer(g).id, { type: 'event', option: testOption(g) });
    expect(g.winner).toBeNull();
    g = stepOn(g, second!);
    const leave = EVENT_BY_ID[currentPlayer(g).pendingEvent!.card]!.steps.start!.options.length - 1;
    g = applyAction(g, currentPlayer(g).id, { type: 'event', option: leave });
    expect(g.teamWin).toBe(true);
  });

  it('co-op: the team wins when every key is taken, and the reward is split', () => {
    let g = game('keys');
    const xp0 = Object.fromEntries(g.players.map((p) => [p.id, p.character.xp]));
    for (const cell of keyCells(g)) {
      g = stepOn(g, cell);
      g = applyAction(g, currentPlayer(g).id, { type: 'event', option: testOption(g) });
    }
    expect(keyCount(g)).toMatchObject({ taken: 2, total: 2 });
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

  it('strangers are rivals: only the team with the most keys wins, and a lone hero holds their own (Jacob, 2026-12-23)', () => {
    let g = game('keys', 'keys-strangers', [['a'], ['b']]);
    expect(teamOf(g, 'a')).toEqual(['a']);
    const [first] = g.turnOrder as [string, string];
    const [c1, c2] = keyCells(g);
    // Only one hero wins both keys: the other stranger gets nothing, and the win text can name the real count.
    g = stepOn(g, c1!);
    g = applyAction(g, first, { type: 'event', option: testOption(g) });
    expect(keysOfTeam(g, ['a', 'b'])).toBe(1);
    g.mode!.keys!.taken[String(c2)] = first;
    g.mode!.keys!.order.push(c2!);
    expect(modeWon(g, g.players.find((p) => p.id === first)!)).toBe(true);
    expect(modeWon(g, g.players.find((p) => p.id !== first)!)).toBe(false);
  });

  it('a failed key test is lost for good and a missed second key ends honestly (1 of 2 is enough, 0 is not)', () => {
    let g = game('keys');
    const [c1, c2] = keyCells(g);
    g = stepOn(g, c1!);
    g = applyAction(g, currentPlayer(g).id, { type: 'event', option: testOption(g) });
    expect(keyCount(g).taken).toBe(1);
    g = stepOn(g, c2!);
    const leave = EVENT_BY_ID[currentPlayer(g).pendingEvent!.card]!.steps.start!.options.length - 1;
    g = applyAction(g, currentPlayer(g).id, { type: 'event', option: leave });
    expect(keyCount(g)).toMatchObject({ taken: 1, lost: 1, settled: true });
    expect(g.teamWin).toBe(true);
  });
});
