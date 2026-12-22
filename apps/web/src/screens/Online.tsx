import { BackArrow } from '../BackArrow';
import { useCallback, useEffect, useRef, useState } from 'react';
import { currentPlayer, type Action, type GameState } from '@hp/engine';
import { api, ApiError, type GameSummary, type GameView, type LobbyInfo, type Me } from '../api';
import { useT, type UiKey } from '../i18n';
import { HeroArt } from '../HeroArt';
import { GameScreen } from './Game';
import { gameChannel } from '../gameChannel';
import { lobbyNotices, noticesBetween } from '../notices';
import { pollingChannel } from '../gameChannel';
import { dismissNotices, inBackground, notify, useHeldNotices } from '../notify';

const errorText = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : String(e));

/** Email sign-in. In local development the server returns the link, which is shown here to click. */
export function SignInScreen({ onBack }: { onBack: () => void }) {
  const { t, locale } = useT();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api.startLogin(email.trim(), locale);
      setSent(true);
      setDevLink(r.link ?? null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel">
      <h2>{t('signIn')}</h2>
      <p className="muted">{t('signInInfo')}</p>
      {sent ? (
        <>
          <p>{t('linkSent')}</p>
          {devLink && <p><a href={devLink}>{devLink}</a></p>}
        </>
      ) : (
        <form onSubmit={send} className="row">
          <input className="name" type="email" required autoComplete="email" placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="primary" disabled={busy || !email.includes('@')}>{t('sendLink')}</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <BackArrow onClick={onBack} />
      </div>
    </div>
  );
}

function statusLabel(g: GameSummary): UiKey {
  if (g.status === 'lobby') return 'lobby';
  if (g.status === 'finished') return 'finished';
  return g.your_turn ? 'yourTurn' : 'theirTurn';
}

/** The signed-in player's games: up to three open at once. */
export function GamesScreen({ onBack, onOpen, onNew }: { onBack: () => void; onOpen: (id: string) => void; onNew: () => void }) {
  const { t, locale } = useT();
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    api.games().then((r) => setGames(r.games), (e) => setError(errorText(e)));
  }, []);
  useEffect(load, [load]);

  const giveUp = async (id: string) => {
    try {
      await api.abandon(id);
      setConfirm(null);
      load();
    } catch (e) {
      setError(errorText(e));
    }
  };

  const open = games?.filter((g) => g.status !== 'finished').length ?? 0;
  return (
    <div className="panel">
      <h2>{t('yourGames')}</h2>
      <p className="muted">{t('slotsInfo')} {games && `(${open}/3)`}</p>
      {!games && !error && <p className="muted">{t('loading')}</p>}
      {games?.length === 0 && <p>{t('noServerGames')}</p>}
      <div className="game-list">
        {games?.map((g) => (
          <div key={g.id} className={`game-row ${g.your_turn ? 'hot' : ''}`}>
            <button className="game-open" onClick={() => onOpen(g.id)}>
              <strong className="game-hero">
                <span>{g.hero || '?'}</span>
                <span className={`mode-badge ${g.mode}`}>{g.mode === 'solo' ? t('heroSolo') : t('heroMulti')}</span>
              </strong>
              <small>
                {g.name ? `${g.name} · ` : ''}{t(g.config.size)} · {t(g.config.difficulty)} · {t(statusLabel(g))}
                {g.status === 'active' && ` · ${locale === 'pl' ? 'dzień' : 'day'} ${g.round}`}
                {g.mode === 'multi' && ` · ${g.players} ${locale === 'pl' ? 'graczy' : 'players'}`}
                {g.turn_deadline_at && g.mode === 'multi' && g.status === 'active' &&
                  ` · ${locale === 'pl' ? 'do' : 'until'} ${new Date(g.turn_deadline_at).toLocaleString(locale, { weekday: 'short', hour: '2-digit', minute: '2-digit' })}`}
              </small>
            </button>
            {g.status !== 'finished' && (confirm === g.id ? (
              <span className="confirm">
                <small>{t('giveUpSure')}</small>
                <button className="ghost small" onClick={() => setConfirm(null)}>{t('back')}</button>
                <button className="primary small" onClick={() => giveUp(g.id)}>{t('giveUp')}</button>
              </span>
            ) : (
              <button className="ghost small" onClick={() => setConfirm(g.id)}>{t('giveUp')}</button>
            ))}
          </div>
        ))}
      </div>
      {error && <p className="error">{error} <button className="ghost small" onClick={load}>{t('retry')}</button></p>}
      <div className="actions">
        <BackArrow onClick={onBack} />
        <button className="primary" disabled={open >= 3} onClick={onNew}>{t('newGame')}</button>
      </div>
    </div>
  );
}

/** Create or join a multiplayer game. */
export function MultiplayerScreen({ onBack, onCreate, onJoin, onJoinServer, onOpenServer, onNakama, onHeroes, initialCode = '' }: {
  onBack: () => void;
  onCreate: () => void;
  onJoin: (code: string) => void;
  onJoinServer: (lobby: LobbyInfo, password: string) => void;
  onOpenServer: (id: string) => void;
  onNakama: () => void;
  onHeroes: () => void;
  initialCode?: string;
}) {
  const { t, tx } = useT();
  const [code, setCode] = useState(initialCode);
  return (
    <div className="panel">
      <h2>{t('multiplayer')}</h2>
      <p className="muted">{t('turnsInfo')}</p>
      <h3>{tx({ pl: 'Serwery', en: 'Servers' })}</h3>
      <h4>{tx({ pl: 'Wyszukaj grę', en: 'Find a game' })}</h4>
      <form className="row" onSubmit={(e) => { e.preventDefault(); onJoin(code.trim().toUpperCase()); }}>
        <input className="name code" maxLength={6} placeholder={t('enterCode')} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button className="primary" disabled={code.trim().length !== 6}>{t('join')}</button>
      </form>
      <ServerList onJoin={onJoinServer} onOpen={onOpenServer} />
      <MyOpenGames onOpen={onOpenServer} />
      <div className="tiles multi-tiles">
        <button className="tile" onClick={onNakama}>
          <span className="ink-fill" aria-hidden="true"><i /></span>
          <span className="tile-label">{t('nakama')}</span>
          <small>{tx({ pl: 'przyjaciele i wspólne gry', en: 'friends and shared games' })}</small>
        </button>
        <button className="tile" onClick={onCreate}>
          <span className="ink-fill" aria-hidden="true"><i /></span>
          <span className="tile-label">{tx({ pl: 'Załóż serwer', en: 'Host a server' })}</span>
          <small>{tx({ pl: 'własna gra dla 2-4 graczy', en: 'your own game for 2-4 players' })}</small>
        </button>
        <button className="tile" onClick={onHeroes}>
          <span className="ink-fill" aria-hidden="true"><i /></span>
          <span className="tile-label">{tx({ pl: 'Bohaterowie', en: 'Heroes' })}</span>
          <small>{tx({ pl: 'postacie z trybu wieloosobowego', en: 'your multiplayer characters' })}</small>
        </button>
      </div>
      <div className="actions">
        <BackArrow onClick={onBack} />
      </div>
    </div>
  );
}

/** Time left as "3 h 20 min" / "45 min" / "<1 min". */
function timeLeft(deadline: string, now: number, pl: boolean): string {
  const min = Math.max(0, Math.floor((new Date(deadline).getTime() - now) / 60000));
  if (min < 1) return pl ? '<1 min' : '<1 min';
  const h = Math.floor(min / 60);
  return h ? `${h} h ${min % 60} min` : `${min} min`;
}

/** Icon plus countdown: whose move it is on this server and how long is left (Jacob, 2026-12-20). */
function TurnBadge({ g }: { g: GameSummary }) {
  const { tx, locale } = useT();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(i); }, []);
  if (g.status !== 'active') return null;
  const mine = g.your_turn;
  const left = g.turn_deadline_at ? timeLeft(g.turn_deadline_at, now, locale === 'pl') : null;
  return (
    <span className={`turn-badge ${mine ? 'mine' : 'wait'}`} title={mine ? tx({ pl: 'Twój ruch', en: 'Your move' }) : tx({ pl: 'Czekasz na innego gracza', en: 'Waiting for another player' })}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        {mine
          ? <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.4 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" fill="currentColor" />
          : <><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>}
      </svg>
      <small>{mine ? tx({ pl: 'Twój ruch', en: 'Your move' }) : tx({ pl: 'Ruch rywala', en: 'Their move' })}{left && ` · ${left}`}</small>
    </span>
  );
}

/** The multiplayer games the player is in, with the hero played in each, above the server search (Jacob, 2026-12-20). */
function MyOpenGames({ onOpen }: { onOpen: (id: string) => void }) {
  const { t, tx } = useT();
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const [sure, setSure] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(() => { api.games().then((r) => setGames(r.games), () => setGames([])); }, []);
  useEffect(load, [load]);
  const leave = async (id: string) => {
    try { await api.abandon(id); setSure(null); load(); } catch (e) { setErr(errorText(e)); }
  };
  // Oldest game on top, so a hero's games read (1/3), (2/3), (3/3) down the list (Jacob, 2026-12-22).
  const mine = (games?.filter((g) => g.mode === 'multi' && g.status !== 'finished') ?? []).sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''));
  const slotOf = (g: GameSummary) => (g.hero_id ? mine.filter((x) => x.hero_id === g.hero_id).indexOf(g) + 1 : 0);
  if (!mine.length) return null;
  return (
    <>
      <h4>{tx({ pl: 'Twoje otwarte gry', en: 'Your open games' })}</h4>
      <div className="game-list">
        {mine.map((g) => (
          <div key={g.id} className={`game-row ${g.status === 'active' ? 'live' : ''} ${g.your_turn ? 'hot' : ''}`}>
            <button className="game-open" onClick={() => onOpen(g.id)}>
              <strong>{g.status === 'active' && <span className="live-dot" aria-hidden="true" />}{g.name || tx({ pl: 'Gra wieloosobowa', en: 'Multiplayer game' })} · {tx({ pl: 'postać', en: 'hero' })}: {g.hero_race && <HeroArt race={g.hero_race as never} profession={(g.hero_profession ?? undefined) as never} look={g.hero_look as never} size={24} />} <b className="host-nick">{g.hero || '?'}</b>{slotOf(g) > 0 && ` (${slotOf(g)}/3)`}</strong>
              <small>{t(statusLabel(g))} · {g.players} {tx({ pl: 'graczy', en: 'players' })} · {t(g.config.size)} · {t(g.config.difficulty)}</small>
            </button>
            <TurnBadge g={g} />
            {sure === g.id ? (
              <span className="confirm">
                <small>{tx({ pl: 'Opuścić tę grę? Nie wrócisz do niej.', en: 'Leave this game? You cannot come back.' })}</small>
                <button className="ghost small" onClick={() => setSure(null)}>{t('back')}</button>
                <button className="primary small" onClick={() => leave(g.id)}>{tx({ pl: 'Opuść', en: 'Leave' })}</button>
              </span>
            ) : (
              <button className="ghost small" onClick={() => setSure(g.id)}>{tx({ pl: 'Opuść grę', en: 'Leave game' })}</button>
            )}
          </div>
        ))}
      </div>
      {err && <p className="error">{err}</p>}
    </>
  );
}

const serverChannel = pollingChannel(8000);

/** The public list of servers waiting for players (Jacob, 2026-12-18). */
function ServerList({ onJoin, onOpen }: { onJoin: (lobby: LobbyInfo, password: string) => void; onOpen: (id: string) => void }) {
  const { t, tx } = useT();
  const [list, setList] = useState<LobbyInfo[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const load = useCallback(() => {
    api.lobbies().then((r) => { setList(r.lobbies); setError(null); }, (e) => setError(errorText(e)));
  }, []);
  useEffect(() => { load(); return serverChannel.watch('lobbies', load); }, [load]);
  const modeName = (l: LobbyInfo) => t(l.config.winMode as UiKey);
  return (
    <>
      <h4>{tx({ pl: 'Lista serwerów', en: 'Server list' })}</h4>
      {!list && !error && <p className="muted">{t('loading')}</p>}
      {list?.length === 0 && <p className="muted">{tx({ pl: 'Żaden serwer nie czeka. Załóż własny.', en: 'No server is waiting. Host your own.' })}</p>}
      <div className="game-list">
        {list?.map((l) => (
          <div key={l.id} className="game-row server-row">
            <span className="game-open">
              <strong><span className="live-dot" aria-hidden="true" />{l.hasPassword && <span aria-label={tx({ pl: 'Hasło', en: 'Password' })} title={tx({ pl: 'Wymaga hasła', en: 'Needs a password' })}>🔒 </span>}{l.name || tx({ pl: `Serwer: ${l.host || 'Wędrowiec'}`, en: `${l.host || 'Wanderer'}'s server` })}</strong>
              <small>
                {tx({ pl: 'gospodarz', en: 'host' })}: {l.hostRace && <HeroArt race={l.hostRace as never} profession={l.hostProfession as never} look={l.hostLook as never} size={20} />} <b className="host-nick">{l.host || '?'}</b> · {l.players}/{l.maxPlayers} {tx({ pl: 'graczy', en: 'players' })} · {t(l.config.size)} · {t(l.config.difficulty)} · {modeName(l)}
              </small>
            </span>
            {l.joined ? <button className="primary small" onClick={() => onOpen(l.id)}>{tx({ pl: 'Wróć', en: 'Return' })}</button>
              : asking === l.id ? (
                <form className="row" onSubmit={(e) => { e.preventDefault(); onJoin(l, password); }}>
                  <input className="name" type="password" autoFocus maxLength={40} autoComplete="off" placeholder={tx({ pl: 'Hasło', en: 'Password' })} aria-label={tx({ pl: 'Hasło serwera', en: 'Server password' })} value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button className="primary small">{t('join')}</button>
                </form>
              ) : (
                <button className="primary small" onClick={() => (l.hasPassword ? (setPassword(''), setAsking(l.id)) : onJoin(l, ''))}>{t('join')}</button>
              )}
          </div>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
    </>
  );
}

export function AccountScreen({ me, onBack, onSettings, onChange, onSignOut }: { me: Me; onBack: () => void; onSettings: () => void; onChange: (me: Me) => void; onSignOut: () => void }) {
  const { t, locale } = useT();
  const [name, setName] = useState(me.display_name);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await api.updateMe(name, locale);
      onChange(r.user);
      setSaved(true);
    } catch (err) {
      setError(errorText(err));
    }
  };
  return (
    <div className="panel">
      <h2>{t('account')}</h2>
      <p className="muted">{me.email}</p>
      <h3>{t('displayName')}</h3>
      <form className="row" onSubmit={save}>
        <input className="name" maxLength={24} value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} />
        <button className="primary" disabled={!name.trim()}>{saved ? t('saved') : t('save')}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <BackArrow onClick={onBack} />
        <button className="ghost" onClick={onSettings}>{t('settings')}</button>
        <button className="ghost" onClick={onSignOut}>{t('signOut')}</button>
      </div>
    </div>
  );
}

/** A game stored on the server: the lobby while it fills, then the board. */
export function OnlineGame({ id, me, onMenu: onGamesMenu, onMulti, onNew, onWorld }: { id: string; me: Me; onMenu: () => void; onMulti: () => void; onNew: () => void; onWorld?: (heroId: string) => void }) {
  const { t, locale } = useT();
  const [view, setView] = useState<GameView | null>(null);
  /** From a multiplayer game, back goes to the multiplayer menu to switch to another game (Jacob, 2026-12-20). */
  const onMenu = () => (view?.mode === 'multi' ? onMulti() : onGamesMenu());
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(null), 7000);
    return () => clearTimeout(timer);
  }, [flash]);
  // Actions are sent one at a time, in order; the board shows each one at once.
  const queue = useRef(Promise.resolve());
  const pending = useRef(0);

  // The last copy seen, to tell what changed while the game waited in the background.
  const seen = useRef<GameView | null>(null);
  const news = useCallback((v: GameView) => {
    const prev = seen.current;
    seen.current = v;
    if (v.mode === 'multi' && (v.status === 'lobby' || prev?.status === 'lobby')) {
      // The waiting room: told on the page itself, and as a notice when the game is in the background.
      const told = lobbyNotices(prev, v, me.id, locale === 'pl');
      if (told.length) {
        notify(told);
        setFlash(told.map((n) => n.text).join(' '));
      }
      return;
    }
    if (!prev?.state || !v.state || v.mode !== 'multi') return;
    const names = Object.fromEntries(v.players.map((p) => [p.userId, p.name]));
    notify(noticesBetween(prev.state, v.state, me.id, names, locale === 'pl', { prev: prev.chat, next: v.chat }));
  }, [me.id, locale]);

  const load = useCallback(async () => {
    try {
      const v = await api.game(id);
      news(v);
      if (pending.current === 0) setView(v);
      setError(null);
    } catch (e) {
      setError(errorText(e));
    }
  }, [id, news]);
  useEffect(() => { void load(); }, [load]);

  // Once the game has ended, ask the server where the heroes landed (it saves that in the same step as the ending).
  const endedHere = !!view?.state && !!(view.state.winner || view.state.ended);
  const landed = !!view?.arrivals?.[me.id];
  useEffect(() => { if (endedHere && !landed) void load(); }, [endedHere, landed, load]);

  const myTurn = !!view?.state && view.status === 'active' && currentPlayer(view.state).id === me.id;
  useEffect(() => {
    if (!view || view.status === 'finished' || view.status === 'abandoned') return;
    if (!myTurn) return gameChannel.watch(id, () => void load());
    // In the player's own turn the board is theirs; only what others say on the fragment is fetched (Jacob, 2026-12-11).
    if (view.mode !== 'multi') return;
    return gameChannel.watch(id, () => void api.chat(id).then((r) => {
      if (seen.current) news({ ...seen.current, chat: r.chat });
      setView((v) => (v ? { ...v, chat: r.chat } : v));
    }, () => {}));
  }, [id, view, myTurn, load, news]);

  const submit = useCallback((prev: GameState, action: Action) => {
    pending.current++;
    queue.current = queue.current.then(async () => {
      try {
        await api.act(id, prev.version, action);
      } catch (e) {
        setError(errorText(e));
        pending.current = 0;
        await load();
        return;
      }
      if (--pending.current === 0) await load();
    });
    return queue.current;
  }, [id, load]);

  if (!view) {
    return (
      <div className="panel">
        <p className="muted">{error ?? t('loading')}</p>
        {error && <button className="ghost" onClick={() => void load()}>{t('retry')}</button>}
        <div className="actions"><BackArrow onClick={onMenu} /></div>
      </div>
    );
  }
  if (view.status === 'lobby' || !view.state) {
    return (
      <>
        {flash && <p className="toast info" role="status" onClick={() => setFlash(null)}>{flash}</p>}
        <Lobby view={view} me={me} onMenu={onMenu} onChanged={load} />
      </>
    );
  }

  const names = Object.fromEntries(view.players.map((p) => [p.userId, p.name]));
  return (
    <>
      {error && <p className="toast error" onClick={() => setError(null)}>{error}</p>}
      {flash && <p className="toast info" role="status" onClick={() => setFlash(null)}>{flash}</p>}
      <HeldNotices />
      <GameScreen
        game={view.state}
        meId={me.id}
        names={names}
        deadline={view.mode === 'multi' ? view.deadline : null}
        onChange={(g) => setView((v) => (v ? { ...v, state: g } : v))}
        submit={submit}
        onMenu={onMenu}
        onNew={onNew}
        worldKey={id}
        arrivals={view.arrivals}
        onWorld={onWorld}
        chat={view.chat}
        nakama={view.nakama}
        onAddNakama={view.mode === 'multi' ? async (uid) => {
          try { await api.nakamaAdd({ userId: uid }); await load(); } catch (e) { setError(errorText(e)); }
        } : undefined}
        onSay={view.mode === 'multi' ? async (body, to) => {
          try {
            await api.say(id, body, to);
            await load();
          } catch (e) {
            setError(errorText(e));
          }
        } : undefined}
      />
    </>
  );
}

/** The news that came while the game was in the background, shown once the player is back (Jacob, 2026-12-12). */
function HeldNotices() {
  const { tx } = useT();
  const held = useHeldNotices();
  const [away, setAway] = useState(inBackground());
  useEffect(() => {
    const look = () => setAway(inBackground());
    document.addEventListener('visibilitychange', look);
    window.addEventListener('focus', look);
    window.addEventListener('blur', look);
    return () => { document.removeEventListener('visibilitychange', look); window.removeEventListener('focus', look); window.removeEventListener('blur', look); };
  }, []);
  useEffect(() => {
    if (away || !held.length) return;
    const timer = setTimeout(dismissNotices, 10_000);
    return () => clearTimeout(timer);
  }, [away, held]);
  if (away || !held.length) return null;
  return (
    <button type="button" className="held-notices" onClick={dismissNotices} aria-live="polite">
      <small>{tx({ pl: 'Gdy Cię nie było', en: 'While you were away' })}</small>
      {held.map((n, i) => <span key={`${n.at}-${i}`} className={`held-notice ${n.kind}`}>{n.text}</span>)}
    </button>
  );
}

function Lobby({ view, me, onMenu, onChanged }: { view: GameView; me: Me; onMenu: () => void; onChanged: () => Promise<void> }) {
  const { t, tx } = useT();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const link = view.invite ? `${location.origin}/?join=${view.invite}` : '';
  const isHost = view.host === me.id;
  const mine = view.players.find((p) => p.userId === me.id);
  const full = view.players.length >= 2;
  const everyoneReady = view.players.every((p) => p.ready);
  const hostName = view.players.find((p) => p.userId === view.host)?.name;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      /* clipboard can be blocked; the link is shown to copy by hand */
    }
  };
  const run = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      setError(null);
      await onChanged();
    } catch (e) {
      setError(errorText(e));
    }
  };
  const hint = !full
    ? tx({ pl: 'Czekasz na co najmniej jednego gracza (min. 2).', en: 'Waiting for at least one more player (2 minimum).' })
    : !everyoneReady ? tx({ pl: 'Czekasz, aż wszyscy będą gotowi.', en: 'Waiting for everyone to be ready.' }) : tx({ pl: 'Wszyscy gotowi. Możesz zacząć.', en: 'Everyone is ready. You can start.' });

  return (
    <div className="panel">
      <h2>{t('lobby')}: {view.name || tx({ pl: `Serwer: ${hostName ?? ''}`, en: `${hostName ?? ''}'s server` })}</h2>
      <p className="lobby-facts">
        <span>{view.hasPassword ? '🔒 ' + tx({ pl: 'z hasłem', en: 'password' }) : tx({ pl: 'bez hasła', en: 'no password' })}</span>
        <span>{view.players.length}/{view.maxPlayers} {tx({ pl: 'graczy', en: 'players' })}</span>
        <span>{t(view.config.size)}</span>
        <span>{t(view.config.difficulty)}</span>
        <span>{t(view.config.winMode as UiKey)}</span>
      </p>
      <p className="muted">{t('inviteInfo')}</p>
      {view.invite && (
        <>
          <h3>{t('inviteCode')}</h3>
          <p className="invite-code">{view.invite}</p>
          <p className="row">
            <input className="name" readOnly value={link} onFocus={(e) => e.target.select()} />
            <button className="ghost" onClick={copy}>{copied ? t('copied') : t('copyLink')}</button>
          </p>
        </>
      )}
      <h3>{t('players')} · {view.players.length}/{view.maxPlayers}</h3>
      <ul className="lobby-players">
        {view.players.map((p) => (
          <li key={p.userId} className={p.ready ? 'ready' : ''}>
            <HeroArt race={p.race as never} size={32} />
            <span><b>{p.hero}</b> <small className="muted">{p.name}{p.userId === view.host ? ` · ${t('host')}` : ''}</small></span>
            {p.userId !== view.host && <small className={`ready-tag ${p.ready ? 'on' : ''}`}>{p.ready ? tx({ pl: '✓ gotowy', en: '✓ ready' }) : tx({ pl: 'czeka', en: 'not ready' })}</small>}
          </li>
        ))}
        {Array.from({ length: Math.max(0, view.maxPlayers - view.players.length) }, (_, i) => (
          <li key={`free-${i}`} className="free"><span className="muted">{tx({ pl: 'wolne miejsce', en: 'open seat' })}</span></li>
        ))}
      </ul>
      <p className="muted" aria-live="polite">{isHost ? hint : mine?.ready ? tx({ pl: 'Jesteś gotowy. Czekasz, aż gospodarz rozpocznie grę.', en: 'You are ready. Waiting for the host to start.' }) : tx({ pl: 'Gdy będziesz gotowy, kliknij „Gotowy”.', en: 'When you are set, press “Ready”.' })}</p>
      <p className="muted">{t('turnsInfo')}</p>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <BackArrow onClick={onMenu} />
        {isHost ? (
          <button className="primary" disabled={!full || !everyoneReady} onClick={() => run(() => api.start(view.id))} title={!full || !everyoneReady ? hint : undefined}>
            {t('startGame')}
          </button>
        ) : (
          <button className={mine?.ready ? 'ghost' : 'primary'} aria-pressed={!!mine?.ready} onClick={() => run(() => api.ready(view.id, !mine?.ready))}>
            {mine?.ready ? tx({ pl: 'Nie jestem gotowy', en: 'Not ready' }) : tx({ pl: 'Gotowy', en: 'Ready' })}
          </button>
        )}
      </div>
    </div>
  );
}
