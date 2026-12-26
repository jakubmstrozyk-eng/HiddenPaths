import { storage } from './storage';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import type { Locale } from '@hp/content';
import { dailyConfig, badgeShare, careerOf, createGame, growthOf, heroCharacter, journalShare, type GameConfig, type GameState, type Hero } from '@hp/engine';
import { api, getSession, serverAvailable, setSession, type LobbyInfo, type LobbyOptions, type Me } from './api';
import { pollingChannel } from './gameChannel';
import { notify } from './notify';
import { DarkMatter } from './DarkMatter';
import { InkFx } from './InkFx';
import { HelpSlider, helpSeen } from './HelpSlider';
import { LocaleContext, useT, type UiKey } from './i18n';
import { SetupScreen } from './screens/Setup';
import { CreateHeroScreen, HeroPickScreen, HeroesScreen } from './screens/Heroes';
import { dailySeed } from './streak';
import { deviceHeroes, landDeviceGame, deviceArrivals, spendDevicePurse, recordDeviceCareer, serverHeroes } from './heroStore';
import { WorldScreen } from './screens/World';
import { GameScreen } from './screens/Game';
import { SavesScreen } from './screens/Saves';
import { SettingsScreen } from './screens/Settings';
import { applySettings, useSettings } from './settings';
import { autosave, heroGamesInPlay, HERO_GAMES, listSaves } from './saves';
import { AccountScreen, GamesScreen, MultiplayerScreen, OnlineGame, SignInScreen } from './screens/Online';
import { NakamaChat, NakamaScreen } from './screens/Nakama';

type Screen =
  | { name: 'menu' }
  | { name: 'setup'; multi: boolean; heroId?: string; invite?: Friend }
  | { name: 'pick'; config: GameConfig; maxPlayers: number; joinCode?: string; joinLobby?: { id: string; password: string }; lobby?: LobbyOptions; heroId?: string; daily?: boolean; invite?: Friend }
  | { name: 'heroes'; multiOnly?: boolean }
  | { name: 'world'; heroId: string }
  | { name: 'createHero'; mode?: 'solo' | 'multi'; then?: Screen }
  | { name: 'game'; game: GameState }
  | { name: 'saves' }
  | { name: 'signin'; then: Screen }
  | { name: 'games' }
  | { name: 'multi'; code?: string }
  | { name: 'online'; id: string }
  | { name: 'account' }
  | { name: 'nakama' }
  | { name: 'nakamaChat'; friend: Friend }
  | { name: 'settings' };

/** A Nakama asked to the game being set up (Jacob, 2026-12-11). */
type Friend = { userId: string; name: string };

/** Where to go after the emailed sign-in link brings the player back. */
const AFTER_KEY = 'hidden-paths.after';
/** The server game on screen, so a refresh brings the player back into it (host's waiting room too). */
const LAST_ONLINE_KEY = 'hidden-paths.last-online';

function remember(key: string, value: string | null) {
  try {
    if (value) storage.setItem(key, value);
    else storage.removeItem(key);
  } catch {
    /* ignore */
  }
}
function recall(key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

/** A screen to come back to after sign-in, as a short string that survives the emailed link. */
function afterOf(s: Screen): string {
  if (s.name === 'online') return `game:${s.id}`;
  if (s.name === 'multi') return s.code ? `join:${s.code}` : 'multi:';
  if (s.name === 'setup') return s.multi ? 'multi:' : 'new:';
  if (s.name === 'createHero') return 'createHero:';
  if (s.name === 'nakamaChat') return 'nakama:';
  return `${s.name}:`;
}
function screenOf(after: string): Screen {
  const [kind, value = ''] = after.split(':');
  if (kind === 'game') return { name: 'online', id: value };
  if (kind === 'join') return { name: 'multi', code: value };
  if (kind === 'multi') return { name: 'multi' };
  if (kind === 'new') return { name: 'setup', multi: false };
  if (kind === 'games') return { name: 'games' };
  if (kind === 'account') return { name: 'account' };
  if (kind === 'heroes') return { name: 'heroes' };
  if (kind === 'nakama') return { name: 'nakama' };
  if (kind === 'createHero') return { name: 'createHero' };
  return { name: 'menu' };
}

/** Reads ?login, ?game and ?join from the address and clears them. */
function takeParams() {
  const url = new URL(location.href);
  const p = { login: url.searchParams.get('login'), game: url.searchParams.get('game'), join: url.searchParams.get('join') };
  if (p.login || p.game || p.join) history.replaceState(null, '', url.pathname);
  return p;
}

export function App() {
  const [locale, setLocale] = useState<Locale>(() => (navigator.language.startsWith('pl') ? 'pl' : 'en'));
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });
  const [hasSave, setHasSave] = useState(() => listSaves().length > 0);
  /** null while checking; false in a copy without a server, which plays solo games on this device. */
  const [online, setOnline] = useState<boolean | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  /** The welcome slider: opens at the first visit and from the "?" in the main menu (Jacob, 2026-12-23). */
  const [help, setHelp] = useState(() => !helpSeen('welcome'));
  /** Good news in the game itself, such as a new Nakama request (Jacob, 2026-12-18). */
  const [info, setInfo] = useState<string | null>(null);
  useEffect(() => {
    if (!info) return;
    const timer = setTimeout(() => setInfo(null), 8000);
    return () => clearTimeout(timer);
  }, [info]);

  const settings = useSettings();
  useEffect(() => applySettings(), []);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // A refresh returns to the open server game; leaving it by the menu forgets it.
  const wasOnline = useRef(false);
  useEffect(() => {
    if (screen.name === 'online') {
      wasOnline.current = true;
      remember(LAST_ONLINE_KEY, screen.id);
    } else if (wasOnline.current) {
      wasOnline.current = false;
      remember(LAST_ONLINE_KEY, null);
    }
  }, [screen]);

  // Each screen opens at its top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name]);

  useEffect(() => {
    const params = takeParams();
    (async () => {
      if (!(await serverAvailable())) return setOnline(false);
      setOnline(true);
      let user: Me | null = null;
      if (params.login) {
        try {
          const r = await api.verifyLogin(params.login, locale);
          setSession(r.session);
          user = r.user;
        } catch (e) {
          setNotice((e as Error).message);
        }
      } else if (getSession()) {
        user = await api.me().then((r) => r.user, () => (setSession(null), null));
      }
      if (user) {
        setMe(user);
        setLocale(user.locale === 'pl' ? 'pl' : 'en');
      }
      // A link from an email or an invite says where to go; remember it across sign-in.
      const after = params.game ? `game:${params.game}` : params.join ? `join:${params.join}` : recall(AFTER_KEY);
      if (!after) {
        const last = user ? recall(LAST_ONLINE_KEY) : null;
        if (last) setScreen({ name: 'online', id: last });
        return;
      }
      const target = screenOf(after);
      if (user) {
        remember(AFTER_KEY, null);
        setScreen(target);
      } else {
        remember(AFTER_KEY, after);
        setScreen({ name: 'signin', then: target });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Server screens need a signed-in player; otherwise sign in first and come back. */
  const go = (target: Screen) => {
    if (online && !me) {
      remember(AFTER_KEY, afterOf(target));
      setScreen({ name: 'signin', then: target });
    } else setScreen(target);
  };

  const play = (game: GameState) => {
    autosave(game);
    setHasSave(true);
    setScreen({ name: 'game', game });
  };

  /** Heroes live on the server for a signed-in player, and on this device without a server. */
  const heroStore = online && me ? serverHeroes : deviceHeroes;

  const startGame = async (config: GameConfig, maxPlayers: number, joinCode: string | undefined, hero: Hero, missions: string[], seed: string, invite?: Friend, server?: { lobby?: LobbyOptions; joinLobby?: { id: string; password: string } }) => {
    if (!online) {
      const game = createGame(seed, config, [{ id: 'you', character: heroCharacter(hero, missions) }]);
      spendDevicePurse(hero.id);
      return play(game);
    }
    const { id } = server?.joinLobby
      ? await api.joinLobby(server.joinLobby.id, hero.id, missions, server.joinLobby.password)
      : joinCode ? await api.joinWithHero(joinCode, hero.id, missions) : await api.createWithHero(config, hero.id, missions, maxPlayers, seed, server?.lobby);
    // A game suggested to a Nakama: they get the invite in the app and by email.
    if (invite && !joinCode) await api.nakamaInvite(invite.userId, id).catch((e) => setNotice((e as Error).message));
    setScreen({ name: 'online', id });
  };

  const joinServer = async (l: LobbyInfo, password: string) => {
    try {
      await api.checkLobby(l.id, password);
      setScreen({ name: 'pick', config: l.config, maxPlayers: l.maxPlayers, joinLobby: { id: l.id, password } });
    } catch (e) {
      setNotice((e as Error).message);
    }
  };

  // A new Nakama request reaches the player in the game, not only on the Nakama page.
  const knownRequests = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!me) { knownRequests.current = null; return; }
    const look = () => void api.nakama().then((l) => {
      const seen = knownRequests.current;
      knownRequests.current = new Set(l.incoming.map((r) => r.userId));
      if (!seen) return;
      const fresh = l.incoming.filter((r) => !seen.has(r.userId));
      if (!fresh.length) return;
      const who = fresh.map((r) => r.name || (locale === 'pl' ? 'Wędrowiec' : 'A wanderer')).join(', ');
      const text = locale === 'pl' ? `${who} chce być Twoim Nakama. Otwórz Multiplayer › Nakama.` : `${who} wants to be your Nakama. Open Multiplayer › Nakama.`;
      setInfo(text);
      notify([{ kind: 'nakama', text }]);
    }, () => {});
    look();
    return pollingChannel(30_000).watch('nakama-requests', look);
  }, [me, locale]);

  const join = async (code: string) => {
    try {
      const info = await api.invite(code);
      setScreen({ name: 'pick', config: info.config, maxPlayers: info.max_players, joinCode: code });
    } catch (e) {
      setNotice((e as Error).message);
    }
  };

  const changeLocale = () => {
    const next = locale === 'pl' ? 'en' : 'pl';
    setLocale(next);
    if (me) api.updateMe(me.display_name, next).then((r) => setMe(r.user), () => {});
  };

  return (
    <LocaleContext.Provider value={locale}>
      <MotionConfig reducedMotion={settings.calm ? 'always' : 'user'}>
        <DarkMatter still={screen.name !== 'menu' || settings.calm} />
        <InkFx />
        {screen.name === 'menu' && (
          <button className="lang help-btn" onClick={() => setHelp(true)} aria-label={locale === 'pl' ? 'Pomoc' : 'Help'} title={locale === 'pl' ? 'Pomoc' : 'Help'}>?</button>
        )}
        {help && <HelpSlider deck="welcome" onClose={() => setHelp(false)} />}
        <button className={`lang ${screen.name === 'menu' ? 'below-help' : ''}`} onClick={changeLocale}>
          {locale === 'pl' ? 'EN' : 'PL'}
        </button>
        {notice && <p className="toast error" onClick={() => setNotice(null)}>{notice}</p>}
        {info && !notice && <p className="toast info" role="status" onClick={() => { setInfo(null); setScreen({ name: 'nakama' }); }}>{info}</p>}
        <LayoutGroup>
          <AnimatePresence mode="popLayout">
            {screen.name === 'menu' && (
              <MainMenu
                key="menu"
                online={online}
                me={me}
                hasSave={hasSave}
                onNew={() => go({ name: 'setup', multi: false })}
                onContinue={() => (online ? go({ name: 'games' }) : setScreen({ name: 'saves' }))}
                onMulti={() => go({ name: 'multi' })}
                onAccount={() => go({ name: 'account' })}
                onHeroes={() => go({ name: 'heroes' })}
                onDaily={() => go({ name: 'pick', config: dailyConfig(dailySeed()), maxPlayers: 1, daily: true })}
                onSettings={() => setScreen({ name: 'settings' })}
              />
            )}
            {screen.name === 'signin' && (
              <Opened key="signin">
                <SignInScreen onBack={() => { remember(AFTER_KEY, null); setScreen({ name: 'menu' }); }} />
              </Opened>
            )}
            {screen.name === 'setup' && (
              <Opened key={`setup-${screen.multi}`} tile={screen.multi ? undefined : 'newGame'}>
                <SetupScreen
                  multiplayer={screen.multi}
                  onBack={() => setScreen(screen.invite ? { name: 'nakamaChat', friend: screen.invite } : screen.multi ? { name: 'multi' } : { name: 'menu' })}
                  onNext={(config, maxPlayers, lobby) => setScreen({ name: 'pick', config, maxPlayers, lobby, heroId: screen.heroId, invite: screen.invite })}
                />
              </Opened>
            )}
            {screen.name === 'pick' && (
              <Opened key="pick">
                <HeroPickScreen
                  store={heroStore}
                  multiplayer={screen.config.multiplayer}
                  size={screen.config.size}
                  heroId={screen.heroId}
                  daily={screen.daily}
                  onBack={() => setScreen(screen.daily ? { name: 'menu' } : screen.joinCode ? { name: 'multi', code: screen.joinCode } : screen.joinLobby ? { name: 'multi' } : { name: 'setup', multi: screen.config.multiplayer, invite: screen.invite })}
                  onCreate={() => setScreen({ name: 'createHero', mode: screen.config.multiplayer ? 'multi' : 'solo', then: screen })}
                  onStart={(hero, missions, seed) => startGame(screen.config, screen.maxPlayers, screen.joinCode, hero, missions, seed, screen.invite, { lobby: screen.lobby, joinLobby: screen.joinLobby })}
                />
              </Opened>
            )}
            {screen.name === 'heroes' && (
              <Opened key="heroes" tile="heroes">
                <HeroesScreen store={heroStore} mode={screen.multiOnly ? 'multi' : undefined} onBack={() => setScreen(screen.multiOnly ? { name: 'multi' } : { name: 'menu' })} onCreate={() => setScreen({ name: 'createHero', mode: screen.multiOnly ? 'multi' : undefined, then: { name: 'heroes', multiOnly: screen.multiOnly } })} onWorld={(h) => setScreen({ name: 'world', heroId: h.id })} />
              </Opened>
            )}
            {screen.name === 'world' && (
              <Opened key={`world-${screen.heroId}`}>
                <WorldScreen
                  store={heroStore}
                  heroId={screen.heroId}
                  onBack={() => setScreen({ name: 'heroes' })}
                  onDarkMatter={(hero) => go({ name: 'setup', multi: hero.mode === 'multi', heroId: hero.id })}
                />
              </Opened>
            )}
            {screen.name === 'createHero' && (
              <Opened key="createHero">
                <CreateHeroScreen
                  store={heroStore}
                  mode={screen.mode}
                  multiAllowed={!!online}
                  onBack={() => setScreen(screen.then ?? { name: 'menu' })}
                  onSaved={(hero) => setScreen(screen.then?.name === 'pick' ? { ...screen.then, heroId: hero.id } : screen.then ?? { name: 'heroes' })}
                  onPlay={screen.then?.name === 'pick' ? undefined : (hero) => setScreen({ name: 'setup', multi: hero.mode === 'multi', heroId: hero.id })}
                />
              </Opened>
            )}
            {screen.name === 'game' && (
              <Opened key="game" tile="continue">
                <GameScreen
                  game={screen.game}
                  onChange={(g) => {
                    autosave(g);
                    for (const p of g.players) if (p.character.heroId) recordDeviceCareer(p.character.heroId, g.seed, careerOf(p), g.winner || g.ended ? growthOf(p.character, p.inventory) : undefined, journalShare(p), badgeShare(p), p.startGrowth);
                    // The fixed world: a finished game drops each hero in a random territory (Jacob, 2026-11-28).
                    if (g.winner) landDeviceGame(g);
                    setScreen({ name: 'game', game: g });
                  }}
                  canSave
                  worldKey={screen.game.seed}
                  arrivals={deviceArrivals(screen.game)}
                  onWorld={(heroId) => setScreen({ name: 'world', heroId })}
                  onMenu={() => { setHasSave(listSaves().length > 0); setScreen({ name: 'menu' }); }}
                  onNew={() => setScreen({ name: 'setup', multi: false })}
                />
              </Opened>
            )}
            {screen.name === 'settings' && (
              <Opened key="settings" tile="settings">
                <SettingsScreen onBack={() => setScreen({ name: 'menu' })} />
              </Opened>
            )}
            {screen.name === 'saves' && (
              <Opened key="saves" tile="continue">
                <SavesScreen
                  onBack={() => { setHasSave(listSaves().length > 0); setScreen({ name: 'menu' }); }}
                  onOpen={(game) => setScreen({ name: 'game', game })}
                  onNew={() => setScreen({ name: 'setup', multi: false })}
                />
              </Opened>
            )}
            {screen.name === 'games' && me && (
              <Opened key="games" tile="continue">
                <GamesScreen
                  onBack={() => setScreen({ name: 'menu' })}
                  onOpen={(id) => setScreen({ name: 'online', id })}
                  onNew={() => setScreen({ name: 'setup', multi: false })}
                />
              </Opened>
            )}
            {screen.name === 'multi' && (
              <Opened key="multi" tile="multiplayer">
                <MultiplayerScreen
                  initialCode={screen.code}
                  onBack={() => setScreen({ name: 'menu' })}
                  onCreate={() => setScreen({ name: 'setup', multi: true })}
                  onJoin={join}
                  onJoinServer={joinServer}
                  onOpenServer={(id) => setScreen({ name: 'online', id })}
                  onNakama={() => setScreen({ name: 'nakama' })}
                  onHeroes={() => setScreen({ name: 'heroes', multiOnly: true })}
                />
              </Opened>
            )}
            {screen.name === 'online' && me && (
              <Opened key={`online-${screen.id}`}>
                <OnlineGame
                  id={screen.id}
                  me={me}
                  onWorld={(heroId) => setScreen({ name: 'world', heroId })}
                  onMenu={() => setScreen({ name: 'games' })}
                  onMulti={() => setScreen({ name: 'multi' })}
                  onNew={() => setScreen({ name: 'setup', multi: false })}
                />
              </Opened>
            )}
            {screen.name === 'nakama' && me && (
              <Opened key="nakama">
                <NakamaScreen onBack={() => setScreen({ name: 'multi' })} onOpen={(n) => setScreen({ name: 'nakamaChat', friend: { userId: n.userId, name: n.name } })} />
              </Opened>
            )}
            {screen.name === 'nakamaChat' && me && (
              <Opened key={`nakama-${screen.friend.userId}`}>
                <NakamaChat
                  me={me}
                  friend={screen.friend}
                  onBack={() => setScreen({ name: 'nakama' })}
                  onNewGame={() => setScreen({ name: 'setup', multi: true, invite: screen.friend })}
                  onJoin={join}
                />
              </Opened>
            )}
            {screen.name === 'account' && me && (
              <Opened key="account" tile="settings">
                <AccountScreen
                  me={me}
                  onBack={() => setScreen({ name: 'menu' })}
                  onSettings={() => setScreen({ name: 'settings' })}
                  onChange={setMe}
                  onSignOut={async () => {
                    await api.logout().catch(() => {});
                    setSession(null);
                    setMe(null);
                    setScreen({ name: 'menu' });
                  }}
                />
              </Opened>
            )}
          </AnimatePresence>
        </LayoutGroup>
      </MotionConfig>
    </LocaleContext.Provider>
  );
}

/** A screen that grows out of the white menu tile it was opened from. */
function Opened({ tile, children }: { tile?: UiKey; children: React.ReactNode }) {
  return (
    <motion.section
      className="opened"
      layoutId={tile ? `tile-${tile}` : undefined}
      initial={tile ? { backgroundColor: 'rgba(255,255,255,1)' } : { opacity: 0 }}
      animate={{ backgroundColor: 'rgba(255,255,255,0)', opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <motion.div
        className="opened-inner"
        initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
        transition={{ delay: 0.25, duration: 0.45 }}
      >
        {children}
      </motion.div>
    </motion.section>
  );
}

function MainMenu({ online, me, hasSave, onNew, onContinue, onMulti, onAccount, onHeroes, onDaily, onSettings }: {
  online: boolean | null;
  me: Me | null;
  hasSave: boolean;
  onNew: () => void;
  onContinue: () => void;
  onMulti: () => void;
  onAccount: () => void;
  onHeroes: () => void;
  onDaily: () => void;
  onSettings: () => void;
}) {
  const { t } = useT();
  const checking = online === null;
  const tiles: { key: UiKey; onClick?: () => void; note?: string }[] = online
    ? [
        { key: 'newGame', onClick: onNew },
        { key: 'daily', onClick: onDaily },
        { key: 'continue', onClick: onContinue },
        { key: 'multiplayer', onClick: onMulti },
        { key: 'heroes', onClick: onHeroes },
        { key: 'settings', onClick: onAccount, note: me ? me.display_name : t('signIn') },
      ]
    : [
        { key: 'newGame', onClick: checking ? undefined : onNew },
        { key: 'daily', onClick: checking ? undefined : onDaily },
        { key: 'continue', onClick: hasSave && !checking ? onContinue : undefined, note: hasSave ? undefined : t('noGames') },
        { key: 'multiplayer', note: checking ? t('loading') : t('needsServer') },
        { key: 'heroes', onClick: checking ? undefined : onHeroes },
        { key: 'settings', onClick: onSettings },
      ];
  return (
    <motion.main className="menu" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <Title text="Hidden Paths" />
      <motion.svg
        className="title-rule"
        viewBox="0 0 320 20"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.6 }}
      >
        <motion.path d="M4 10 H138" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.1, duration: 0.9, ease: 'easeOut' }} />
        <motion.path d="M316 10 H182" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.1, duration: 0.9, ease: 'easeOut' }} />
        <path className="gem" d="M160 2 L168 10 L160 18 L152 10 Z M146 10 h3 M171 10 h3" />
      </motion.svg>
      <motion.p
        className="tagline"
        initial={{ opacity: 0, filter: 'blur(8px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ delay: 1.4, duration: 1 }}
      >
        {t('tagline')}
      </motion.p>
      <div className="tiles">
        {tiles.map((tile, i) => (
          <motion.button
            key={tile.key}
            layoutId={`tile-${tile.key}`}
            className="tile"
            disabled={!tile.onClick}
            onClick={tile.onClick}
            initial={{ opacity: 0, scale: 0.86, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ delay: 1.5 + i * 0.1, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            whileHover={tile.onClick ? { scale: 1.04 } : undefined}
            whileTap={tile.onClick ? { scale: 0.96 } : undefined}
          >
            <span className="ink-fill" aria-hidden="true"><i /></span>
            <span className="tile-label">{t(tile.key)}</span>
            {tile.note && <small>{tile.note}</small>}
          </motion.button>
        ))}
      </div>
    </motion.main>
  );
}

/**
 * The game's name condenses out of the dark matter letter by letter, in a scattered order,
 * and a letter touched by the pointer dissolves back into smoke for a moment.
 */
function Title({ text }: { text: string }) {
  const order = (i: number) => (i * 7 + 3) % text.length;
  return (
    <h1 className="title" aria-label={text}>
      <span className="title-ink" aria-hidden="true">
        {[...text].map((ch, i) =>
          ch === ' ' ? (
            <span key={i} className="title-gap" />
          ) : (
            <motion.span
              key={i}
              className="title-letter"
              initial={{ opacity: 0, filter: 'blur(16px)', y: 10, scale: 1.35 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0, scale: 1 }}
              transition={{ delay: 0.15 + order(i) * 0.07, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <span className="glyph">{ch}</span>
            </motion.span>
          ),
        )}
      </span>
    </h1>
  );
}
