/**
 * How the app learns that an online game changed while another player moves.
 * Screens only ask to watch a game; how the news arrives (asking the server every few seconds today,
 * a push stream or WebSocket later on another host) is decided here, so no screen depends on the host.
 */
export interface GameChannel {
  /** Calls `onChange` whenever the game may have changed; returns a function that stops watching. */
  watch(gameId: string, onChange: () => void): () => void;
}

/**
 * Asks again every `ms` while the page is visible, about once a minute while it waits in the background
 * (so the in-game notices can tell the player it is their move), and at once when the player comes back.
 */
export function pollingChannel(ms = 8000, hiddenMs = 60_000): GameChannel {
  return {
    watch(_gameId, onChange) {
      const visible = () => document.visibilityState === 'visible';
      let last = Date.now();
      const timer = setInterval(() => {
        const due = visible() ? ms : hiddenMs;
        if (Date.now() - last < due - 50) return;
        last = Date.now();
        onChange();
      }, ms);
      const back = () => { if (visible()) { last = Date.now(); onChange(); } };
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
