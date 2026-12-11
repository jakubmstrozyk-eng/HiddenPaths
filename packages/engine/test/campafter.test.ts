import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, landAt, legalActions, neighbours, type CharacterInput, type GameConfig, type GameState } from '../src';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const solo: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false };

function campNew(): GameState {
  for (let i = 0; i < 60; i++) {
    let state = onMap(createGame(`camp-${i}`, solo, [{ id: 'p1', character: hero }]));
    const p = currentPlayer(state);
    const to = neighbours(state.map, p.position).find((n) => !p.revealed.includes(n) && ['forest', 'fields'].includes(landAt(state.map, n)));
    if (to === undefined) continue;
    p.speedLeft = 6;
    p.staminaLeft = 6;
    state = applyAction(state, 'p1', { type: 'move', to });
    if (legalActions(state, 'p1').some((a) => a.type === 'camp')) return state;
  }
  throw new Error('no suitable map');
}

describe('camp as the first action on a new fragment (Jacob, 2026-12-11)', () => {
  it('the card is drawn and the camp is queued, then it can be done without asking again', () => {
    const state = campNew();
    const drawn = applyAction(state, 'p1', { type: 'camp' });
    const me = currentPlayer(drawn);
    expect(me.pendingEvent || me.combat).toBeTruthy();
    expect(me.campAfter?.cell).toBe(me.position);
    expect(drawn.log.some((e) => e.type === 'camped')).toBe(false);
    if (me.pendingEvent) {
      const done = applyAction(drawn, 'p1', { type: 'event', option: 0 });
      const d = currentPlayer(done);
      if (!d.pendingEvent && !d.combat && d.campAfter) {
        const camped = applyAction(done, 'p1', d.campAfter.action);
        expect(camped.log.some((e) => e.type === 'camped')).toBe(true);
        expect(currentPlayer(camped).campAfter ?? null).toBeNull();
      }
    }
  });

  it('a hero with no Stamina left gets no queued camp', () => {
    const state = campNew();
    currentPlayer(state).staminaLeft = 0;
    expect(() => applyAction(state, 'p1', { type: 'camp' })).not.toThrow();
    const drawn = applyAction(state, 'p1', { type: 'camp' });
    expect(currentPlayer(drawn).campAfter ?? null).toBeNull();
  });

  it('doing anything else after the card drops the queued camp', () => {
    const state = campNew();
    const drawn = applyAction(state, 'p1', { type: 'camp' });
    const done = currentPlayer(drawn).pendingEvent ? applyAction(drawn, 'p1', { type: 'event', option: 0 }) : drawn;
    const d = currentPlayer(done);
    if (d.pendingEvent || d.combat || !d.campAfter) return;
    const other = legalActions(done, 'p1').find((a) => a.type === 'move');
    if (!other) return;
    const moved = applyAction(done, 'p1', other);
    expect(currentPlayer(moved).campAfter ?? null).toBeNull();
  });
});

describe('ending the turn as the first action on a new fragment (Jacob, 2026-12-11)', () => {
  it('the card is drawn, then the turn ends by itself', () => {
    const state = campNew();
    const drawn = applyAction(state, 'p1', { type: 'endTurn' });
    const me = currentPlayer(drawn);
    expect(me.pendingEvent || me.combat).toBeTruthy();
    expect(me.campAfter?.action.type).toBe('endTurn');
    if (me.pendingEvent) {
      const done = applyAction(drawn, 'p1', { type: 'event', option: 0 });
      const d = currentPlayer(done);
      if (!d.pendingEvent && !d.combat && d.campAfter) {
        const ended = applyAction(done, 'p1', d.campAfter.action);
        expect(currentPlayer(ended).campAfter ?? null).toBeNull();
        expect(ended.round > done.round || ended.version > done.version).toBe(true);
      }
    }
  });
});
