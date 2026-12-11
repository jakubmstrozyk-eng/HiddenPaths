import { describe, expect, it } from 'vitest';
import { applyAction, createGame, currentPlayer, legalActions, timeoutTurn, type Action, type GameConfig, type GameState } from '../src/index';
import { botAction } from '../src/bot';
import { Rng } from '../src/rng';

/**
 * The multiplayer server keeps only the seed, the setup and the list of actions. Any host can then
 * rebuild a game from them, so replaying them must give exactly the same state (no clock, no Math.random).
 */
type Step = { player: string; action: Action } | { timeout: true };

const config: GameConfig = { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: true };
const players = [
  { id: 'a', character: { name: 'Ala', race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] } },
  { id: 'b', character: { name: 'Bob', race: 'nomads', profession: 'trapper', bonus: { com: 10 }, missions: ['hunter'] } },
] as Parameters<typeof createGame>[2];

function play(seed: string, steps: number): { state: GameState; log: Step[] } {
  let state = createGame(seed, config, players);
  const rng = new Rng(7);
  const log: Step[] = [];
  let inTurn = 0;
  for (let i = 0; i < steps && !state.winner; i++) {
    const me = currentPlayer(state);
    // Now and then a player lets the clock run out, as on the server.
    if (i % 97 === 96) {
      state = timeoutTurn(state);
      log.push({ timeout: true });
      inTurn = 0;
      continue;
    }
    const acts = legalActions(state, me.id);
    if (!acts.length) break;
    const end = acts.find((a) => a.type === 'endTurn');
    const action = end && inTurn > 25 ? end : botAction(state, me, acts, rng);
    try {
      state = applyAction(state, me.id, action);
      log.push({ player: me.id, action });
    } catch {
      continue;
    }
    inTurn = state.turnOrder[state.turnIndex] === me.id ? inTurn + 1 : 0;
  }
  return { state, log };
}

function replay(seed: string, log: Step[]): GameState {
  let state = createGame(seed, config, players);
  for (const step of log) state = 'timeout' in step ? timeoutTurn(state) : applyAction(state, step.player, step.action);
  return state;
}

describe('replay', () => {
  for (const seed of ['replay-1', 'replay-2', 'replay-3']) {
    it(`a two-player game rebuilt from its seed and actions is identical (${seed})`, () => {
      const { state, log } = play(seed, 400);
      expect(log.length).toBeGreaterThan(50);
      expect(new Set(log.flatMap((s) => ('player' in s ? [s.player] : []))).size).toBe(2);
      expect(replay(seed, JSON.parse(JSON.stringify(log)))).toEqual(state);
    });
  }
});
