import { describe, expect, it } from 'vitest';
import { DUNGEON_CARDS, EVENTS, TOWN_EVENTS, type Outcome } from '@hp/content';
import { createGame, currentPlayer, Rng, type CharacterInput, type GameConfig } from '../src';
import { runOutcomes, startEvent } from '../src/events';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

/** Every attribute test anywhere inside a card script. */
function tests(node: unknown, out: Extract<Outcome, { do: 'test' }>[] = []) {
  if (Array.isArray(node)) node.forEach((n) => tests(n, out));
  else if (node && typeof node === 'object') {
    const o = node as Record<string, unknown>;
    if (o.do === 'test') out.push(o as Extract<Outcome, { do: 'test' }>);
    Object.values(o).forEach((v) => tests(v, out));
  }
  return out;
}

describe('event tests tell the story on (Jacob, 2026-11-29)', () => {
  it('every test on an event, town or dungeon card says what a pass and a failure mean', () => {
    for (const card of [...EVENTS, ...TOWN_EVENTS, ...DUNGEON_CARDS]) {
      for (const t of tests(card.steps)) {
        expect(t.passText?.pl, `card ${card.id}`).toBeTruthy();
        expect(t.failText?.pl, `card ${card.id}`).toBeTruthy();
      }
    }
  });

  it('the test is logged with the attribute and the line for the scene', () => {
    const state = onMap(createGame('story', solo, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(state);
    startEvent(state, p, 6);
    const flower = EVENTS.find((c) => c.id === 6)!;
    runOutcomes(state, p, new Rng(3), flower.steps.start.options[0]!.then, 6);
    const check = [...state.log].reverse().find((e) => e.type === 'check');
    expect(check && check.type === 'check' && check.base).toBe(p.character.attributes.int);
    const story = check && check.type === 'check' ? check.story : undefined;
    const t = tests(flower.steps)[0]!;
    expect([t.passText, t.failText]).toContainEqual(story);
  });

  it('a test without its own words still gets a line from the attribute', () => {
    const state = onMap(createGame('story', solo, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(state);
    runOutcomes(state, p, new Rng(3), [{ do: 'test', attribute: 'str' }]);
    const check = [...state.log].reverse().find((e) => e.type === 'check');
    expect(check && check.type === 'check' && check.story?.pl).toBeTruthy();
  });
});
