/**
 * How the app learns that an online game changed while another player moves.
 * Screens only ask to watch a game; how the news arrives (asking the server every few seconds today,
 * a push stream or WebSocket later on another host) is decided here, so no screen depends on the host.
 */
export interface GameChannel {
  /** Calls `onChange` whenever the game may have changed; returns a function that stops watching. */
  watch(gameId: string, onChange: () => void): () => void;
}

/** Asks again every `ms` while the page is visible, and at once when the player comes back to it. */
export function pollingChannel(ms = 8000): GameChannel {
  return {
    watch(_gameId, onChange) {
      const visible = () => document.visibilityState === 'visible';
      const timer = setInterval(() => { if (visible()) onChange(); }, ms);
      const back = () => { if (visible()) onChange(); };
      document.addEventListener('visibilitychange', back);
      return () => {
        clearInterval(timer);
        document.removeEventListener('visibilitychange', back);
      };
    },
  };
}

/** The channel the app uses. */
export const gameChannel: GameChannel = pollingChannel();
