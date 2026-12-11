import { applyAction, createGame, grantXp, timeoutTurn, type Action, type CharacterInput, type GameConfig, type GameState } from '@hp/engine';
import type { Db } from './db';

/** One saved step of a game: a player's action, a turn the clock ended, or a quick-reply reward. */
export type SavedStep =
  | { user_id: string | null; action: { type: 'timeout' } }
  | { user_id: string; action: { type: 'reward'; xp: number } }
  | { user_id: string; action: Action };

/**
 * Rebuilds a game from its seed, setup and saved steps. The engine has no clock and no Math.random,
 * so the result must equal the saved state; this is what lets any host (or a check) trust the action list.
 */
export function replaySteps(seed: string, config: GameConfig, players: { id: string; character: CharacterInput }[], steps: SavedStep[]): GameState {
  let state = createGame(seed, config, players);
  for (const step of steps) {
    const a = step.action as { type: string; xp?: number };
    if (a.type === 'timeout') state = timeoutTurn(state);
    else if (a.type === 'reward') state = grantXp(state, step.user_id!, a.xp!);
    else state = applyAction(state, step.user_id!, step.action as Action);
  }
  return state;
}

/** Rebuilds a stored game from the database. */
export async function replayGame(db: Db, gameId: string): Promise<GameState | null> {
  const [game] = await db.query<{ seed: string; config: GameConfig; status: string }>(`select seed, config, status from games where id = $1`, [gameId]);
  if (!game || game.status === 'lobby') return null;
  const players = await db.query<{ user_id: string; character: CharacterInput }>(`select user_id, character from game_players where game_id = $1 order by seat`, [gameId]);
  const steps = await db.query<SavedStep>(`select user_id, action from actions where game_id = $1 order by seq`, [gameId]);
  return replaySteps(game.seed, game.config, players.map((p) => ({ id: p.user_id, character: p.character })), steps);
}
