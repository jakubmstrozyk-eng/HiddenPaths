import { storage } from './storage';
import type { Action, CharacterInput, GameConfig, GameState, Hero, LogEntry, NewHero, HeroWorld, WorldAction } from '@hp/engine';

/** Talks to the game server on the same origin. Without a server the app plays solo games locally. */

const SESSION_KEY = 'hidden-paths.session';

export function getSession(): string | null {
  try {
    return storage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSession(session: string | null) {
  try {
    if (session) storage.setItem(SESSION_KEY, session);
    else storage.removeItem(SESSION_KEY);
  } catch {
    /* storage can be unavailable */
  }
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const session = getSession();
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(session ? { Authorization: `Bearer ${session}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? 'error', data.message ?? res.statusText);
  return data as T;
}

/** True when the game server answers; false in an offline build (solo only). */
export async function serverAvailable(): Promise<boolean> {
  try {
    const res = await fetch('/api/health', { signal: AbortSignal.timeout(4000) });
    return res.ok && (await res.json()).ok === true;
  } catch {
    return false;
  }
}

export interface Me {
  id: string;
  email: string;
  display_name: string;
  locale: string;
}

export interface GameSummary {
  id: string;
  mode: 'solo' | 'multi';
  status: 'lobby' | 'active' | 'finished';
  config: GameConfig;
  round: number;
  turn_deadline_at: string | null;
  your_turn: boolean;
  players: number;
  /** Name of the hero the player uses in this game. */
  hero?: string;
  /** Id of that hero, to count how many open games it is in. */
  hero_id?: string | null;
  created_at?: string;
  hero_race?: string | null;
  hero_profession?: string | null;
  hero_look?: unknown;
  name?: string | null;
}

export interface GameView {
  id: string;
  mode: 'solo' | 'multi';
  status: 'lobby' | 'active' | 'finished' | 'abandoned';
  config: GameConfig;
  maxPlayers: number;
  host: string;
  /** The server's name and whether it asks for a password. */
  name?: string | null;
  hasPassword?: boolean;
  deadline: string | null;
  invite: string | null;
  state: GameState | null;
  players: { userId: string; name: string; seat: number; status: string; hero: string; race: string; ready: boolean }[];
  /** Other players in this game who are the player's Nakama: always visible on the map. */
  nakama?: string[];
  /** Where each hero of a finished game landed in the fixed world. */
  arrivals?: Record<string, { territory: string; location: string }>;
  /** In-game chat the player wrote or heard (heroes on one fragment). */
  chat?: { id: string; from: string; to: string[]; cell: number; round: number; body: string; at: string }[];
}

/** A server waiting for players, on the public list. */
export interface LobbyInfo {
  id: string;
  name: string | null;
  config: GameConfig;
  maxPlayers: number;
  players: number;
  host: string;
  hostRace?: string;
  hostProfession?: string;
  hostLook?: unknown;
  hasPassword: boolean;
  joined: boolean;
}
export interface LobbyOptions { name?: string; password?: string }

export interface NakamaEntry {
  userId: string;
  name: string;
  lastSeen: string | null;
  active: boolean;
  heroes: { name: string; level: number; race: string; profession: string; mode: string }[];
  games: number;
  unread: number;
}
export interface NakamaList {
  code: string;
  nakama: NakamaEntry[];
  incoming: { userId: string; name: string }[];
  outgoing: { userId: string; name: string }[];
  met: { userId: string; name: string }[];
}
/** The weekly expedition of the player and their Nakama (server: Nakama.week). */
export interface NakamaWeek {
  start: string;
  end: string;
  goal: number;
  found: number;
  games: number;
  keys: { userId: string; card: number; at: string; duel?: boolean }[];
  board: { userId: string; name: string; keys: number; duels: number; me: boolean }[];
}
export interface NakamaMessage { id: string; from: string; kind: 'text' | 'invite'; body: string; gameId: string | null; at: string }

export const api = {
  startLogin: (email: string, locale: string) => call<{ sent: boolean; link?: string }>('POST', '/auth/start', { email, locale }),
  verifyLogin: (token: string, locale: string) => call<{ session: string; user: Me }>('POST', '/auth/verify', { token, locale }),
  logout: () => call('POST', '/auth/logout', {}),
  me: () => call<{ user: Me }>('GET', '/me'),
  updateMe: (displayName: string, locale: string) => call<{ user: Me }>('PATCH', '/me', { displayName, locale }),
  games: () => call<{ games: GameSummary[] }>('GET', '/games'),
  game: (id: string) => call<GameView>('GET', `/games/${id}`),
  create: (config: GameConfig, character: CharacterInput, maxPlayers: number, seed?: string) =>
    call<{ id: string; code?: string }>('POST', '/games', { config, character, maxPlayers, seed }),
  act: (id: string, version: number, action: Action) => call<{ state: GameState; entries: LogEntry[] }>('POST', `/games/${id}/actions`, { version, action }),
  start: (id: string) => call('POST', `/games/${id}/start`, {}),
  abandon: (id: string) => call('DELETE', `/games/${id}`),
  invite: (code: string) => call<{ id: string; config: GameConfig; max_players: number; players: number; host: string }>('GET', `/invites/${encodeURIComponent(code)}`),
  join: (code: string, character: CharacterInput) => call<{ id: string }>('POST', `/invites/${encodeURIComponent(code)}/join`, { character }),
  heroes: () => call<{ heroes: Hero[] }>('GET', '/heroes'),
  heroDiagnose: () => call<unknown>('GET', '/heroes/diagnose'),
  createHero: (hero: NewHero) => call<{ hero: Hero }>('POST', '/heroes', { hero }),
  deleteHero: (id: string) => call('DELETE', `/heroes/${id}`),
  heroTitle: (id: string, title: string | null) => call<{ title: string }>('POST', `/heroes/${id}/title`, { title }),
  heroWorld: (id: string, action: WorldAction) => call<{ world: HeroWorld }>('POST', `/heroes/${id}/world`, { action }),
  createWithHero: (config: GameConfig, heroId: string, missions: string[], maxPlayers: number, seed?: string, lobby?: LobbyOptions) =>
    call<{ id: string; code?: string }>('POST', '/games', { config, heroId, missions, maxPlayers, seed, ...lobby }),
  lobbies: () => call<{ lobbies: LobbyInfo[] }>('GET', '/lobbies'),
  checkLobby: (id: string, password: string) => call('POST', `/lobbies/${id}/check`, { password }),
  joinLobby: (id: string, heroId: string, missions: string[], password: string) =>
    call<{ id: string }>('POST', `/lobbies/${id}/join`, { heroId, missions, password }),
  ready: (id: string, ready: boolean) => call('POST', `/games/${id}/ready`, { ready }),
  joinWithHero: (code: string, heroId: string, missions: string[]) =>
    call<{ id: string }>('POST', `/invites/${encodeURIComponent(code)}/join`, { heroId, missions }),
  chat: (id: string) => call<{ chat: NonNullable<GameView['chat']> }>('GET', `/games/${id}/chat`),
  say: (id: string, body: string, to?: string) => call<{ message: unknown }>('POST', `/games/${id}/chat`, { body, ...(to ? { to } : {}) }),
  nakama: () => call<NakamaList>('GET', '/nakama'),
  nakamaWeek: () => call<NakamaWeek>('GET', '/nakama/week'),
  nakamaAdd: (by: { code?: string; userId?: string; name?: string }) => call<{ status: 'pending' | 'accepted' }>('POST', '/nakama', by),
  nakamaAccept: (userId: string) => call('POST', `/nakama/${userId}/accept`, {}),
  nakamaRemove: (userId: string) => call('DELETE', `/nakama/${userId}`),
  nakamaMessages: (userId: string) => call<{ messages: NakamaMessage[] }>('GET', `/nakama/${userId}/messages`),
  nakamaSend: (userId: string, body: string) => call<{ message: NakamaMessage }>('POST', `/nakama/${userId}/messages`, { body }),
  nakamaInvite: (userId: string, gameId: string) => call<{ message: NakamaMessage }>('POST', `/nakama/${userId}/invite`, { gameId }),
};
