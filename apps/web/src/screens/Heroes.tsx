import { dailySeed, streakInfo, touchStreak } from '../streak';
import { BackArrow } from '../BackArrow';
import { gearOfEquipment } from '../heroGear';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ATTRIBUTES, GIFT_CARDS, CLOTH_COLOURS, DEFAULT_DICE, DEFAULT_LOOK, DICE_STYLES, HAIR_COLOURS, LEGWEAR_COLOURS, LOOK_OPTIONS, isFemale, lookName, SKIN_TONES, MISSIONS, PROFESSIONS, RACES, ITEMS, STARTING_WEAPON,
  type Attribute, type DiceLook, type HeroLook, type HeroSex, type ProfessionId, type RaceId,
} from '@hp/content';
import { PROFESSION_STORIES, professionWeapon, HEAD_OPTIONS, ACC_OPTIONS, ACCESSORIES, ACCENT_COLOURS, EYE_COLOURS, FACE_MARKS, FACE_OPTIONS, MARK_COLOURS } from '@hp/content';
import {
  BONUS_POINTS, LEVEL_XP, earnedTitles, wornTitle, MISSIONS_KEPT, Rng, careerProgress, heroVows, summarize, drawMissionChoices, missionGoal, type SizePreset, heroFits, seedFromString, validateHero, type Hero,
  dailyGold, dailyXp, dailyConfig, dailyDone,
} from '@hp/engine';
import { heroGamesInPlay, HERO_GAMES } from '../saves';
import { api } from '../api';
import { DieFace, diceStyle } from '../DiceFace';
import type { HeroStore } from '../heroStore';
import { HeroineContext, useT } from '../i18n';
import { CareerGoalHelp } from '../Journey';
import { HeroArt, RACE_DEFAULTS, headTint } from '../HeroArt';
import { DiceWorkshop } from '../DiceWorkshop';
import { WorldMap } from '../WorldMap';
import { Choice } from './Setup';
import { JournalBook } from '../Journal';
import { BadgeRow } from '../Badges';
import { Sheet } from './Sheets';
import { CardArt } from '../CardArt';
import { isPassive } from '../SkillCards';

/** Each attribute in a sentence or two, for new players (Jacob, 2026-11-27). */
const ATTR_HINTS: Record<(typeof ATTRIBUTES)[number], { pl: string; en: string }> = {
  com: { pl: 'Celność ciosów i obrona w walce. Im wyżej, tym częściej trafiasz i parujesz.', en: 'Landing blows and defending in a fight. The higher, the more often you hit and parry.' },
  str: { pl: 'Każde 10 punktów to +1 do obrażeń. Pomaga w próbach siły, np. gdy trzeba przepłynąć rwącą wodę.', en: 'Every 10 points adds 1 to damage. Also helps in trials of strength, such as crossing rough water.' },
  dex: { pl: 'Uniki, polowanie, łowienie ryb, pływanie i kopanie rudy.', en: 'Dodging, hunting, fishing, swimming and mining ore.' },
  int: { pl: 'Zbieranie owoców i ziół, zagadki i wiedza o świecie.', en: 'Gathering fruit and herbs, puzzles and lore.' },
  cha: { pl: 'Rozmowy, handel i przekonywanie ludzi. Najbardziej przydaje się w wioskach i gospodach.', en: 'Talking, trading and persuading people. Most useful in villages and inns.' },
  wil: { pl: 'Opór wobec strachu, ogłuszenia i magii. Pozwala wytrwać, gdy innych by złamało.', en: 'Resisting fear, stuns and magic. Keeps you going when others would break.' },
};

/* ------------------------------------------------------------------------------------------ */
/* The list of heroes                                                                          */
/* ------------------------------------------------------------------------------------------ */

function useHeroes(store: HeroStore) {
  const [heroes, setHeroes] = useState<Hero[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = () => store.list().then(setHeroes, (e) => setError((e as Error).message));
  useEffect(() => {
    reload();
  }, [store]); // eslint-disable-line react-hooks/exhaustive-deps
  return { heroes, error, reload };
}

type HeroCardProps = {
  hero: Hero; active?: boolean; onClick?: () => void;
  /** Open games the hero is in, when the server knows better than this device's saves. */
  inPlay?: number;
  /** The tile on the pick screen before a game: name, race, profession and the level bar only (Jacob, 2026-11-30). */
  compact?: boolean;
  children?: React.ReactNode;
};

/** A hero's card; a heroine's is written in feminine forms (Wojowniczka, Pogromczyni). */
export function HeroCard(props: HeroCardProps) {
  return <HeroineContext.Provider value={isFemale(props.hero.look)}><HeroCardBody {...props} /></HeroineContext.Provider>;
}

function HeroCardBody({ hero, active, onClick, compact, children, inPlay: known }: HeroCardProps) {
  const { t, tx } = useT();
  const inPlay = known ?? heroGamesInPlay(hero.id);
  return (
    <div className={`hero-card ${compact ? 'compact' : ''} ${active ? 'active' : ''} ${onClick ? 'pickable' : ''}`} onClick={onClick} role={onClick ? 'button' : undefined} aria-pressed={onClick ? !!active : undefined}>
      <div className="hero-card-avatar"><HeroArt race={hero.race} profession={hero.profession} look={hero.look} size={compact ? 52 : 108} gear={hero.growth?.equipment ? gearOfEquipment({ ...hero.growth.equipment, weapon: professionWeapon(hero.profession, hero.growth.equipment.weapon) }) : undefined} />
        {!compact && (
          <span className="hero-dice">
            {(['d6', 'd10', 'd100'] as const).map((k) => <DieFace key={k} kind={k} value={k === 'd6' ? 6 : 7} style={diceStyle(hero.dice[k])} size={22} />)}
          </span>
        )}
      </div>
      <div className="hero-card-body">
        <b>{hero.name} <small className="hero-card-sub">{tx(RACES[hero.race].name)} · {tx(PROFESSIONS[hero.profession].name)}</small></b>
        <HeroLevel hero={hero} />
        {inPlay > 0 && <small>{tx({ pl: 'Gry w toku', en: 'Games in play' })}: {inPlay}/{HERO_GAMES}</small>}
        {!compact && (
          <>
            <span className={`mode-badge ${hero.mode}`}>{hero.mode === 'solo' ? t('heroSolo') : t('heroMulti')}</span>
            <CareerBadges hero={hero} />
            <NextGoal hero={hero} />
          </>
        )}
      </div>
      {children && <div className="hero-card-actions">{children}</div>}
      {!compact && <BadgeRow heroId={hero.id} badges={hero.badges} />}
    </div>
  );
}

/**
 * The level, picked out, with a bar filling towards the next one beside it; no raw XP numbers (Jacob, 2026-11-30).
 */
function HeroLevel({ hero }: { hero: Hero }) {
  const { tx } = useT();
  const level = hero.growth?.level ?? 1;
  const xp = Math.floor(hero.growth?.xp ?? 0);
  const from = LEVEL_XP[level] ?? 0;
  const to = LEVEL_XP[level + 1];
  const share = to === undefined ? 1 : Math.min(1, Math.max(0, (xp - from) / (to - from)));
  const label = to === undefined
    ? tx({ pl: `Poziom ${level}, najwyższy`, en: `Level ${level}, the top` })
    : tx({ pl: `Poziom ${level}, ${Math.round(share * 100)}% drogi do poziomu ${level + 1}`, en: `Level ${level}, ${Math.round(share * 100)}% of the way to level ${level + 1}` });
  return (
    <span className="hero-level" role="meter" aria-label={label} title={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
      <span className="hero-level-chip"><small>{tx({ pl: 'Poziom', en: 'Level' })}</small><b>{level}</b></span>
      <span className="xp-track" aria-hidden="true"><span style={{ width: `${share * 100}%` }} /></span>
      {to !== undefined && <span className="hero-level-next" aria-hidden="true">{level + 1}</span>}
    </span>
  );
}

/** The one career title the hero wears, under the name (Jacob, 2026-12-09: the player picks which). */
export function CareerBadges({ hero }: { hero: Hero }) {
  const { tx, locale } = useT();
  const id = wornTitle(hero);
  const m = id ? MISSIONS.find((x) => x.id === id) : undefined;
  if (!m) return null;
  return <span className="career" title={locale === 'pl' ? 'Tytuł' : 'Title'}><span className="career-badge done" title={missionGoal(m, 'short', locale)}>★ {tx(m.title ?? m.name)}</span></span>;
}

/** The closest career goal still ahead, with its counter: a reason to come back to this hero (Jacob, 2026-12-09). */
export function nextGoal(hero: Hero): { id: string; count: number; target: number } | null {
  const open = careerProgress(Object.values(hero.career ?? {})).filter((p) => !p.done);
  open.sort((a, b) => b.count / b.target - a.count / a.target);
  return open[0] ?? null;
}

function NextGoal({ hero }: { hero: Hero }) {
  const { tx } = useT();
  const g = nextGoal(hero);
  const m = g ? MISSIONS.find((x) => x.id === g.id) : undefined;
  if (!g || !m) return null;
  return <small className="next-goal">{tx({ pl: 'Następny cel', en: 'Next goal' })}: {tx(m.name)} {g.count}/{g.target} <CareerGoalHelp /></small>;
}

/** Which earned title the hero wears. Shown only once at least one is earned. */
function TitlePicker({ hero, store, onChanged }: { hero: Hero; store: HeroStore; onChanged: () => void }) {
  const { tx } = useT();
  const earned = earnedTitles(hero);
  if (!earned.length) return null;
  const now = wornTitle(hero) ?? '';
  return (
    <label className="title-picker">
      <small>{tx({ pl: 'Tytuł', en: 'Title' })}</small>
      <select value={now} onChange={async (e) => { await store.setTitle(hero.id, e.target.value || null); onChanged(); }}>
        <option value="">{tx({ pl: 'bez tytułu', en: 'no title' })}</option>
        {earned.map((id) => {
          const m = MISSIONS.find((x) => x.id === id)!;
          return <option key={id} value={id}>{tx(m.title ?? m.name)}</option>;
        })}
      </select>
    </label>
  );
}

function TrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  );
}

/** The hero's skill cards: those open at their level, then a teaser of the ones still ahead (Jacob, 2026-12-10). */
function HeroCardsSheet({ hero, onClose }: { hero: Hero; onClose: () => void }) {
  const { tx } = useT();
  const level = hero.growth?.level ?? 1;
  const all = PROFESSIONS[hero.profession].cards;
  // Gifts stay hidden until earned (Jacob, 2026-12-10): an earned one simply joins the list, nothing hints at the rest.
  const gifts = GIFT_CARDS.filter((c) => hero.growth?.cards.includes(c.id));
  const open = [...all.filter((c) => c.level <= level), ...gifts];
  const ahead = all.filter((c) => c.level > level);
  const levels = [...new Set(ahead.map((c) => c.level))];
  const kind = (id: string) => isPassive(id) ? tx({ pl: 'pasywna', en: 'passive' }) : '';
  return (
    <HeroineContext.Provider value={isFemale(hero.look)}>
      <Sheet title={tx({ pl: `Karty: ${hero.name}`, en: `Cards: ${hero.name}` })} onClose={onClose}>
        <h3>{tx({ pl: 'Dostępne', en: 'Available' })} · {open.length}/{all.length + gifts.length}</h3>
        <ul className="hero-cards-list">
          {open.map((c) => (
            <li key={c.id}>
              <CardArt card={c.id} size={44} />
              <div><b>{tx(c.name)}</b> <small>{c.gift ? tx({ pl: 'Dar', en: 'Gift' }) : `${tx({ pl: 'poz.', en: 'lvl' })} ${c.level}`}{kind(c.id) ? ` · ${kind(c.id)}` : ''}</small><p>{tx(c.summary)}</p>{c.gift && c.why && <p className="muted small gift-why">{tx(c.why)}</p>}</div>
            </li>
          ))}
        </ul>
        {levels.map((lv) => (
          <div key={lv}>
            <h3>{tx({ pl: `Na poziomie ${lv}`, en: `At level ${lv}` })}</h3>
            <ul className="hero-cards-list locked">
              {ahead.filter((c) => c.level === lv).map((c) => (
                <li key={c.id}>
                  <CardArt card={c.id} size={44} />
                  <div><b>{tx(c.name)}</b><p>{tx(c.summary)}</p></div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Sheet>
    </HeroineContext.Provider>
  );
}

export function HeroesScreen({ store, mode, onBack, onCreate, onWorld }: { store: HeroStore; mode?: 'solo' | 'multi'; onBack: () => void; onCreate: () => void; onWorld: (hero: Hero) => void }) {
  const { t, tx } = useT();
  const { heroes: all, error, reload } = useHeroes(store);
  const heroes = mode ? all?.filter((h) => h.mode === mode) ?? null : all;
  const [sure, setSure] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [diag, setDiag] = useState<string | null>(null);
  const [reading, setReading] = useState<Hero | null>(null);
  const [cards, setCards] = useState<Hero | null>(null);
  return (
    <div className="panel">
      <h2>{t('heroes')}</h2>
      <p className="muted">{t('heroModeNote')}</p>
      {error && <p className="error">{error}</p>}
      {removeError && <p className="error">{removeError}</p>}
      {heroes && !heroes.length && <p>{t('noHeroes')}</p>}
      <div className="hero-list">
        <button className="hero-card hero-new" onClick={onCreate}>
          <span aria-hidden="true">+</span>
          <b>{t('createNewHero')}</b>
        </button>
        {heroes?.map((h) => (
          <HeroCard key={h.id} hero={h}>
            <TitlePicker hero={h} store={store} onChanged={reload} />
            <button className="ghost small" onClick={() => onWorld(h)}>🗺 {tx({ pl: 'Świat', en: 'World' })}</button>
            <button className="ghost small" onClick={() => setReading(h)}>📖 {tx({ pl: 'Dziennik', en: 'Journal' })}</button>
            <button className="ghost small" onClick={() => setCards(h)}>🃏 {tx({ pl: 'Karty', en: 'Cards' })}</button>
            <button
              className={`ghost small hero-trash ${sure === h.id ? 'danger' : ''}`}
              aria-label={t('deleteHero')} title={t('deleteHero')}
              onClick={async () => {
                if (sure !== h.id) return setSure(h.id);
                try {
                  await store.remove(h.id);
                } catch (e) {
                  setRemoveError((e as Error).message);
                }
                setSure(null);
                reload();
              }}
            >
              {sure === h.id ? t('deleteSure') : <TrashIcon />}
            </button>
          </HeroCard>
        ))}
      </div>
      {diag && <pre className="muted small" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', userSelect: 'all' }}>{diag}</pre>}
      <div className="actions">
        <BackArrow onClick={onBack} />
        <button className="ghost small" onClick={() => api.heroDiagnose().then((d) => setDiag(JSON.stringify(d)), (e) => setDiag((e as Error).message))}>{tx({ pl: 'Diagnostyka', en: 'Diagnostics' })}</button>
      </div>
      <AnimatePresence>
        {cards && <HeroCardsSheet key="cards" hero={cards} onClose={() => setCards(null)} />}
        {reading && (
          <JournalBook
            key="journal"
            hero={reading}
            summary={summarize(reading.journal?.entries ?? [])}
            entries={reading.journal?.entries ?? []}
            inspiration={reading.journal?.inspiration ?? 0}
            vows={heroVows(reading.journal)}
            level={reading.growth?.level ?? 1}
            seen={reading.badges?.seen}
            onClose={() => setReading(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Choosing a hero for a new game                                                              */
/* ------------------------------------------------------------------------------------------ */

export function HeroPickScreen({ store, multiplayer, size, heroId, daily = false, onBack, onCreate, onStart }: {
  store: HeroStore;
  /** A hero to have picked already (the one just created). */
  heroId?: string;
  /** The Daily Game: today's fixed map, once per hero (Jacob, 2026-12-10). */
  daily?: boolean;
  multiplayer: boolean;
  /** Game goals ask for more on a bigger map. */
  size: SizePreset;
  onBack: () => void;
  onCreate: () => void;
  /** Creates the game (locally or on the server). A thrown error is shown under the button. */
  onStart: (hero: Hero, missions: string[], seed: string) => void | Promise<void>;
}) {
  const { t, tx, locale } = useT();
  const { heroes, error: loadError } = useHeroes(store);
  const fitting = (heroes ?? []).filter((h) => heroFits(h, multiplayer));
  const [picked, setPicked] = useState<string | null>(heroId ?? null);
  const hero = fitting.find((h) => h.id === picked) ?? (fitting.length === 1 ? fitting[0] : undefined);
  const randomSeed = useMemo(() => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, []);
  const seed = daily ? dailySeed() : randomSeed;
  const dayConfig = useMemo(() => dailyConfig(seed), [seed]);
  const doneToday = !!hero && daily && dailyDone(hero.career, seed);
  const streak = useMemo(() => streakInfo(), []);
  const offered = useMemo(() => drawMissionChoices(new Rng(seedFromString(`${seed}:missions`))), [seed]);
  const [missions, setMissions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Only a hero's 3-games limit holds it back, and only from starting: it stays on the list (Jacob, 2026-12-05).
  // Online, a hero's open games live on the server: a hero in fewer than 3 of them can always start or join another.
  const [serverOpen, setServerOpen] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!multiplayer) return;
    let alive = true;
    api.games().then(({ games }) => {
      const n: Record<string, number> = {};
      for (const g of games) if (g.hero_id && (g.status === 'lobby' || g.status === 'active')) n[g.hero_id] = (n[g.hero_id] ?? 0) + 1;
      if (alive) setServerOpen(n);
    }, () => {});
    return () => { alive = false; };
  }, [multiplayer]);
  const full = !!hero && (multiplayer ? (serverOpen[hero.id] ?? 0) >= HERO_GAMES : heroGamesInPlay(hero.id) >= HERO_GAMES);

  const toggleMission = (id: string) => {
    if (missions.includes(id)) setMissions(missions.filter((m) => m !== id));
    else if (missions.length < MISSIONS_KEPT) setMissions([...missions, id]);
    // With room for one, tapping the other mission swaps to it.
    else setMissions([...missions.slice(1), id]);
  };
  const start = async () => {
    if (!hero) return;
    setBusy(true);
    try {
      await onStart(hero, missions, seed);
      touchStreak();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel">
      <h2>{t('chooseHero')}</h2>
      {loadError && <p className="error">{loadError}</p>}
      {heroes && !fitting.length && (
        <div className="empty-heroes">
          <p>{t('noFittingHero')}</p>
          <button className="primary" onClick={onCreate}>{t('createHero')}</button>
        </div>
      )}
      <div className="hero-list">
        {fitting.map((h) => (
          <div key={h.id} className={daily && dailyDone(h.career, seed) ? 'daily-done' : undefined}>
            <HeroCard hero={h} compact active={hero?.id === h.id} onClick={() => setPicked(h.id)} inPlay={multiplayer ? serverOpen[h.id] ?? 0 : undefined} />
            {daily && dailyDone(h.career, seed) && <p className="muted small">✓ {locale === 'pl' ? 'Dzisiejsza Gra dnia ukończona' : "Today's Daily Game finished"}</p>}
          </div>
        ))}
      </div>
      {fitting.length > 0 && daily && (
        <div className="daily-row">
          <p className="muted small">
            {streak.away >= 3
              ? (locale === 'pl' ? `Witaj z powrotem! Nie było cię ${streak.away} dni.` : `Welcome back! You were away ${streak.away} days.`)
              : streak.days > 1
                ? (locale === 'pl' ? `Passa: ${streak.days} dni z rzędu.` : `Streak: ${streak.days} days in a row.`)
                : ''}
          </p>
          <p className="daily-note">
            {locale === 'pl'
              ? `Mapa jest dziś taka sama dla wszystkich graczy. Każdy bohater może ją ukończyć raz. Nagroda za zwycięstwo (PD zależą od trudności i wielkości dnia): rzadka pamiątka (relikt), ${hero ? dailyGold(hero.growth?.level ?? 1) : 10} złota i ${dailyXp(dayConfig)} PD, a także odznaka.`
              : `Today's map is the same for every player. Each hero can finish it once. Reward for winning: a rare relic, ${hero ? dailyGold(hero.growth?.level ?? 1) : 10} gold, ${dailyXp(dayConfig)} XP and a badge.`}
          </p>
        </div>
      )}
      {fitting.length > 0 && (
        <button className="ghost small add-hero" onClick={onCreate}>+ {t('createHero')}</button>
      )}

      {hero && (
        <>
          <h3>{t('missions')} <span className="muted">· {missions.length}/{MISSIONS_KEPT}</span></h3>
          <div className="choices">
            {offered.map((id) => {
              const m = MISSIONS.find((x) => x.id === id)!;
              return (
                <Choice key={id} active={missions.includes(id)} onClick={() => toggleMission(id)} title={`${tx(m.name)} · +${m.xp} ${t('xp')}`}>
                  {missionGoal(m, size, locale)}
                </Choice>
              );
            })}
          </div>
        </>
      )}

      {full && hero && <p className="error">{locale === 'pl' ? `${hero.name} gra już w ${HERO_GAMES} grach. Dokończ lub usuń jedną z nich.` : `${hero.name} is already in ${HERO_GAMES} games. Finish or delete one first.`}</p>}
      {doneToday && hero && <p className="error">{locale === 'pl' ? `${hero.name} ma już za sobą dzisiejszą Grę dnia. Wybierz innego bohatera albo wróć jutro.` : `${hero.name} has already finished today's Daily Game. Pick another hero or come back tomorrow.`}</p>}
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <BackArrow onClick={onBack} />
        <button className="primary embark" disabled={!hero || full || doneToday || missions.length !== MISSIONS_KEPT || busy} onClick={start}>{t('embark')}</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Creating a hero                                                                             */
/* ------------------------------------------------------------------------------------------ */

const INTRO = {
  pl: [
    'Dawno temu Utopia była rajem. Różne rasy żyły tu w zgodzie i szczęściu, pracując ramię w ramię i dzieląc się swoimi zasobami, skarbami i wiedzą.',
    'Wszystko zmienił kataklizm nazwany Rozłamem. Ziemia zatrzęsła się w posadach, a ze środka świata wypłynęła ciemna materia, która rozdzieliła krainy zamieszkane przez różne rasy.',
    'Dziś nieliczni śmiałkowie próbują przebrnąć przez ciemną materię. Nigdy nie wiadomo, czy wrócą i gdzie wylądują, wkraczając w ciemność.',
  ],
  en: [
    'Long ago Utopia was a paradise. Many races lived there in harmony and joy, working side by side and sharing their resources, treasures and knowledge.',
    'Then came the cataclysm called the Rift. The earth shook to its roots, and from the heart of the world welled a dark matter that split apart the lands of the races.',
    'Now a daring few try to wade through the dark matter. No one knows whether they will come back, or where they will land once they step into the dark.',
  ],
};

/** The story of the world, written out on parchment as if by hand. */
function Parchment({ onDone }: { onDone: () => void }) {
  const { t, locale } = useT();
  const text = INTRO[locale];
  const full = text.join('\n\n');
  const [shown, setShown] = useState(0);
  const done = shown >= full.length;
  useEffect(() => {
    if (done) return;
    const ch = full[shown];
    const timer = setTimeout(() => setShown((n) => n + 1), ch === '\n' ? 260 : ch === '.' || ch === ',' ? 140 : 24);
    return () => clearTimeout(timer);
  }, [shown, done, full]);
  return (
    <div className="parchment-wrap">
      <motion.div className="parchment" initial={{ scaleY: 0.05, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>
        <h2 className="parchment-title">Utopia</h2>
        <div className="parchment-text">
          {full.slice(0, shown).split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
          {!done && <span className="quill" aria-hidden="true">✒</span>}
        </div>
      </motion.div>
      <div className="actions centred">
        {!done && <button className="ghost" onClick={() => setShown(full.length)}>{t('skip')}</button>}
        {done && <button className="primary" onClick={onDone}>{t('next')}</button>}
      </div>
    </div>
  );
}

const PART_KEY = { head: 'lookHead', torso: 'lookTorso', legs: 'lookLegs' } as const;

type ColourKey = 'skin' | 'hair' | 'cloth' | 'legwear' | 'mark' | 'accent' | 'eye';
/** The look with this colour, or without it (back to the race's own) when it is the race's own. */
function withColour(look: HeroLook, key: ColourKey, colour: string | null): HeroLook {
  const { [key]: _drop, ...rest } = look;
  return colour ? { ...rest, [key]: colour } : rest;
}

/** One line of the appearance: the part's name, its option and, beside it, its colour. */
function LookPart({ label, children, shut, summary, onToggle }: { label: string; children: React.ReactNode; shut?: boolean; summary?: React.ReactNode; onToggle?: () => void }) {
  const { tx } = useT();
  return (
    <div className={`look-part ${shut ? 'look-part-shut' : ''}`}>
      <button type="button" className="look-head" aria-expanded={!shut} aria-label={`${label}: ${shut ? tx({ pl: 'rozwiń', en: 'expand' }) : tx({ pl: 'zwiń', en: 'collapse' })}`} onClick={onToggle}>
        <span className="look-label">{label}</span>
        {shut && <span className="look-summary">{summary}</span>}
        <span className="look-chevron" aria-hidden="true">{shut ? '▾' : '▴'}</span>
      </button>
      {!shut && <div className="look-body">{children}</div>}
    </div>
  );
}
/** A small round chip showing a chosen colour in a collapsed section. */
const Dot = ({ colour }: { colour: string }) => <i className="look-dot" style={{ background: colour }} />;

/** A row of colours, the first being the race's (or the part's) own. */
function Swatches({ colours, base, value, onPick, label }: { colours: string[]; base: string; value?: string; onPick: (c: string | null) => void; label: string }) {
  const { tx } = useT();
  const list = colours.filter((c) => c.toLowerCase() !== base.toLowerCase());
  return (
    <div className="swatches" role="group" aria-label={label}>
      <button className={`swatch swatch-base ${!value ? 'active' : ''}`} style={{ background: base }} title={tx({ pl: 'Domyślny', en: 'Default' })} aria-label={tx({ pl: 'Domyślny', en: 'Default' })} aria-pressed={!value} onClick={() => onPick(null)} />
      {list.map((c) => (
        <button key={c} className={`swatch ${value === c ? 'active' : ''}`} style={{ background: c }} aria-label={c} aria-pressed={value === c} onClick={() => onPick(c)} />
      ))}
    </div>
  );
}

type Step = 'intro' | 'world' | 'look' | 'attrs' | 'dice' | 'name';
const STEPS: Step[] = ['intro', 'world', 'look', 'attrs', 'dice', 'name'];

type CreateHeroProps = {
  store: HeroStore;
  /** When creating a hero for a particular game, its mode is fixed. */
  mode?: 'solo' | 'multi';
  multiAllowed: boolean;
  onBack: () => void;
  onSaved: (hero: Hero) => void;
  /** Given, a finished hero is offered a new game right away instead of leaving the screen. */
  onPlay?: (hero: Hero) => void;
};

/** Hero creation; once a woman is picked the texts speak of a heroine (Jacob, 2026-11-30). */
export function CreateHeroScreen(props: CreateHeroProps) {
  const [female, setFemale] = useState(false);
  return <HeroineContext.Provider value={female}><CreateHero {...props} onFemale={setFemale} /></HeroineContext.Provider>;
}

const SEXES: { id: HeroSex; name: { pl: string; en: string } }[] = [
  { id: 'm', name: { pl: 'Mężczyzna', en: 'Man' } },
  { id: 'f', name: { pl: 'Kobieta', en: 'Woman' } },
];

function CreateHero({ store, mode: presetMode, multiAllowed, onBack, onSaved, onPlay, onFemale }: CreateHeroProps & { onFemale: (female: boolean) => void }) {
  const { t, tx } = useT();
  const [made, setMade] = useState<Hero | null>(null);
  const [step, setStep] = useState<Step>('intro');
  const [focus, setFocus] = useState<RaceId | null>(null);
  const [race, setRace] = useState<RaceId>('keepers');
  const [profession, setProfession] = useState<ProfessionId>('wraith');
  const [look, setLook] = useState<HeroLook>(DEFAULT_LOOK);
  /** Appearance sections the player has settled on: they fold to one line and open again on tap. */
  const [shut, setShut] = useState<Record<string, boolean>>({});
  const fold = (id: string, v = true) => setShut((o) => ({ ...o, [id]: v }));
  const female = isFemale(look);
  useEffect(() => onFemale(female), [female, onFemale]);
  const [bonus, setBonus] = useState<Record<Attribute, number>>({ dex: 0, cha: 0, str: 0, wil: 0, int: 0, com: 0 });
  const [dice, setDice] = useState<DiceLook>(DEFAULT_DICE);
  const [name, setName] = useState('');
  const [mode, setMode] = useState<'solo' | 'multi'>(presetMode ?? 'solo');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const at = STEPS.indexOf(step);
  const back = () => (at === 0 ? onBack() : setStep(STEPS[at - 1]!));
  const next = () => setStep(STEPS[at + 1]!);
  const left = BONUS_POINTS - Object.values(bonus).reduce((a, b) => a + b, 0);
  const r = RACES[race];

  const chooseRace = (id: RaceId) => {
    setRace(id);
    setProfession(Object.values(PROFESSIONS).find((p) => p.race === id && p.mvp)!.id);
    setLook(female ? { ...DEFAULT_LOOK, sex: 'f' } : DEFAULT_LOOK);
    setStep('look');
  };
  const adjust = (a: Attribute, delta: number) => {
    const n = bonus[a] + delta;
    if (n < 0 || (delta > 0 && left < delta)) return;
    setBonus({ ...bonus, [a]: n });
  };
  const save = async () => {
    setBusy(true);
    try {
      const input = { mode, name: name.trim(), race, profession, bonus, look, dice };
      validateHero(input);
      const hero = await store.create(input);
      if (onPlay) setMade(hero);
      else onSaved(hero);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (made && onPlay) {
    return (
      <div className="panel hero-ready">
        <h2>{t('heroReady')}</h2>
        <div className="hero-ready-art"><HeroArt race={made.race} profession={made.profession} look={made.look} size={150} /></div>
        <p className="hero-ready-name"><b>{made.name}</b> <span className="muted">· {tx(RACES[made.race].name)} · {tx(PROFESSIONS[made.profession].name)}</span></p>
        <p>{t('heroReadyAsk')}</p>
        <div className="hero-ready-actions">
          <button className="primary big" onClick={() => onPlay(made)}>{t('startWithHero')}</button>
          <button className="ghost" onClick={() => onSaved(made)}>{t('later')}</button>
        </div>
      </div>
    );
  }

  if (step === 'intro') {
    return (
      <div className="panel wide">
        <Parchment onDone={next} />
        <div className="actions"><BackArrow onClick={onBack} /></div>
      </div>
    );
  }

  const focused = focus ? RACES[focus] : null;
  return (
    <div className={`panel ${step === 'world' ? 'wide' : ''}`}>
      <ol className="steps">
        {STEPS.slice(1).map((s, i) => <li key={s} className={i + 1 < at ? 'done' : i + 1 === at ? 'now' : ''} />)}
      </ol>

      {step === 'world' && (
        <>
          <h2>{t('worldMap')}</h2>
          <p className="muted">{t('worldMapHint')}</p>
          <div className="world">
            <WorldMap focus={focus} onFocus={setFocus} onChoose={chooseRace} />
            <AnimatePresence mode="wait">
              {focused && (
                <motion.aside key={focused.id} className="race-info" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div className="race-info-head">
                    <HeroArt race={focused.id} profession={Object.values(PROFESSIONS).find((p) => p.race === focused.id && p.mvp)!.id} size={88} />
                    <h3>{tx(focused.name)}</h3>
                  </div>
                  <p>{tx(focused.blurb)}</p>
                  <p className="muted">
                    {t('professions')}: {Object.values(PROFESSIONS).filter((p) => p.race === focused.id).map((p) => `${tx(p.name)}${p.mvp ? '' : ` (${t('soon')})`}`).join(', ')}
                  </p>
                  <ul className="passives">{focused.passives.map((p, i) => <li key={i}>{tx(p)}</li>)}</ul>
                  <button className="primary" onClick={() => chooseRace(focused.id)}>{t('chooseRace')}: {tx(focused.name)}</button>
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        </>
      )}

      {step === 'look' && (
        <>
          <h2>{tx(r.name)}</h2>
          <div className="look">
            <div className="look-preview">
              <HeroArt race={race} profession={profession} look={look} size={220} />
            </div>
            <div className="look-options">
              <LookPart label={tx({ pl: 'Płeć', en: 'Sex' })} shut={shut.sex} onToggle={() => fold('sex', !shut.sex)} summary={tx(SEXES.find((x) => x.id === (look.sex ?? 'm'))!.name)}>
                <div className="choices sex-choice" role="group" aria-label={tx({ pl: 'Płeć', en: 'Sex' })}>
                  {SEXES.map((x) => (
                    <button key={x.id} className={`choice ${(look.sex ?? 'm') === x.id ? 'active' : ''}`} aria-pressed={(look.sex ?? 'm') === x.id}
                      onClick={() => { const { sex: _s, ...rest } = look; setLook(x.id === 'f' ? { ...rest, sex: 'f' } : rest); }}>
                      <strong>{tx(x.name)}</strong>
                    </button>
                  ))}
                </div>
              </LookPart>
              <h3>{t('profession')}</h3>
              <div className="choices">
                {Object.values(PROFESSIONS).filter((p) => p.race === race).map((p) => (
                  <button key={p.id} className={`choice ${profession === p.id ? 'active' : ''}`} disabled={!p.mvp} aria-pressed={profession === p.id} onClick={() => setProfession(p.id)}>
                    <strong>{tx(p.name)}</strong>
                    <small>{p.mvp ? tx(PROFESSION_STORIES[p.id]) : t('soon')}</small>
                  </button>
                ))}
              </div>
              <h3>{t('looks')}</h3>
              <LookPart label={tx({ pl: 'Skóra', en: 'Skin' })} shut={shut.skin} onToggle={() => fold('skin', !shut['skin'])} summary={<Dot colour={look.skin ?? RACE_DEFAULTS[race].skin} />}>
                <Swatches colours={SKIN_TONES[race]} base={RACE_DEFAULTS[race].skin} value={look.skin} onPick={(c) => { setLook(withColour(look, 'skin', c)); }} label={tx({ pl: 'Kolor skóry', en: 'Skin colour' })} />
              </LookPart>
              {(['head', 'torso', 'legs'] as const).map((part) => {
                const colour = part === 'head' ? headTint(race, look.head, female) : part === 'torso'
                  ? { label: { pl: 'Kolor stroju', en: 'Clothes colour' }, colour: RACE_DEFAULTS[race].cloth }
                  : { label: { pl: 'Kolor spodni', en: 'Trousers colour' }, colour: RACE_DEFAULTS[race].legwear };
                const key = part === 'head' ? 'hair' : part === 'torso' ? 'cloth' : 'legwear';
                const count = part === 'head' ? HEAD_OPTIONS : LOOK_OPTIONS;
                const list = part === 'head' ? HAIR_COLOURS : part === 'torso' ? CLOTH_COLOURS : LEGWEAR_COLOURS;
                return (
                  <LookPart key={part} label={t(PART_KEY[part])} shut={shut[part]} onToggle={() => fold(part, !shut[part])} summary={<>{tx(lookName(race, part, look[part], look.sex))}{colour && <Dot colour={look[key] ?? colour.colour} />}</>}>
                    <div className="look-cycle">
                      <button aria-label={`← ${t(PART_KEY[part])}`} onClick={() => setLook({ ...look, [part]: (look[part] + count - 1) % count })}>‹</button>
                      <b>{tx(lookName(race, part, look[part], look.sex))} <small className="look-count">{look[part] + 1}/{count}</small></b>
                      <button aria-label={`→ ${t(PART_KEY[part])}`} onClick={() => setLook({ ...look, [part]: (look[part] + 1) % count })}>›</button>
                    </div>
                    {colour && (
                      <div className="look-tint">
                        <small>{tx(colour.label)}</small>
                        <Swatches colours={list} base={colour.colour} value={look[key]} onPick={(c) => { setLook(withColour(look, key, c)); }} label={tx(colour.label)} />
                      </div>
                    )}
                  </LookPart>
                );
              })}
              <h3>{tx({ pl: 'Twarz i dodatki', en: 'Face and extras' })}</h3>
              <LookPart label={tx({ pl: 'Oczy', en: 'Eyes' })} shut={shut.eye} onToggle={() => fold('eye', !shut['eye'])} summary={<Dot colour={look.eye ?? RACE_DEFAULTS[race].eye} />}>
                <Swatches colours={EYE_COLOURS} base={RACE_DEFAULTS[race].eye} value={look.eye} onPick={(c) => { setLook(withColour(look, 'eye', c)); }} label={tx({ pl: 'Kolor oczu', en: 'Eye colour' })} />
              </LookPart>
              {([
                { key: 'face', label: { pl: 'Znak na twarzy', en: 'Face mark' }, list: FACE_MARKS, count: FACE_OPTIONS, colourKey: 'mark', colours: MARK_COLOURS, colourLabel: { pl: 'Kolor zarostu lub oprawek', en: 'Beard or frame colour' } },
                { key: 'acc', label: { pl: 'Dodatek', en: 'Extra' }, list: ACCESSORIES, count: ACC_OPTIONS, colourKey: 'accent', colours: ACCENT_COLOURS, colourLabel: { pl: 'Kolor dodatku', en: 'Extra colour' } },
              ] as const).map((o) => {
                const at = look[o.key] ?? 0;
                const bigEyes = female && o.key === 'face' && at === 3;
                const name = bigEyes ? { pl: 'Duże oczy', en: 'Big eyes' } : o.list[at]!.name;
                // big eyes are painted in the eye colour chosen above, so they have no colour of their own
                const def = bigEyes ? undefined : o.list[at]!.colour;
                return (
                  <LookPart key={o.key} label={tx(o.label)} shut={shut[o.key]} onToggle={() => fold(o.key, !shut[o.key])} summary={<>{tx(name)}{def && <Dot colour={look[o.colourKey] ?? def} />}</>}>
                    <div className="look-cycle">
                      <button aria-label={`← ${tx(o.label)}`} onClick={() => setLook({ ...look, [o.key]: (at + o.count - 1) % o.count })}>‹</button>
                      <b>{tx(name)} <small className="look-count">{at + 1}/{o.count}</small></b>
                      <button aria-label={`→ ${tx(o.label)}`} onClick={() => setLook({ ...look, [o.key]: (at + 1) % o.count })}>›</button>
                    </div>
                    {def && (
                      <div className="look-tint">
                        <small>{tx(o.colourLabel)}</small>
                        <Swatches colours={[...o.colours]} base={def} value={look[o.colourKey]} onPick={(c) => { setLook(withColour(look, o.colourKey, c)); }} label={tx(o.colourLabel)} />
                      </div>
                    )}
                  </LookPart>
                );
              })}
            </div>
          </div>
        </>
      )}

      {step === 'attrs' && (
        <>
          <h2>{t('attributes')}</h2>
          <p className="muted">{t('pointsLeft')}: {left}</p>
          <div className="attrs">
            {ATTRIBUTES.map((a) => (
              <div key={a} className="attr">
                <span className="attr-name">{t(a)}<small className="attr-hint">{tx(ATTR_HINTS[a])}</small></span>
                <button aria-label={`- ${t(a)}`} onClick={() => adjust(a, -5)} disabled={bonus[a] === 0}>−</button>
                <b>{r.attributes[a] + bonus[a]}</b>
                <button aria-label={`+ ${t(a)}`} onClick={() => adjust(a, 5)} disabled={left < 5}>+</button>
              </div>
            ))}
          </div>
          <ul className="passives">
            {r.passives.map((p, i) => <li key={i}>{tx(p)}</li>)}
            <li>{t('speed')} {r.speed} · {t('stamina')} {r.stamina} · {t('vitality')} {r.vitality}</li>
            {profession && ITEMS[STARTING_WEAPON[profession] ?? ''] && <li>{t('weapon')}: {tx(ITEMS[STARTING_WEAPON[profession]!]!.name)}</li>}
          </ul>
        </>
      )}

      {step === 'dice' && <DiceWorkshop dice={dice} onChange={setDice} />}

      {step === 'name' && (
        <>
          <div className="look-preview single"><HeroArt race={race} profession={profession} look={look} size={128} /></div>
          <h3>{t('name')}</h3>
          <input className="name" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="Ara" autoFocus />
          <h3>{t('heroMode')}</h3>
          <div className="choices">
            <Choice active={mode === 'solo'} onClick={() => !presetMode && setMode('solo')} title={t('heroSolo')} />
            <button className={`choice ${mode === 'multi' ? 'active' : ''}`} aria-pressed={mode === 'multi'} disabled={!multiAllowed || (!!presetMode && presetMode !== 'multi')} onClick={() => setMode('multi')}>
              <strong>{t('heroMulti')}</strong>
              {!multiAllowed && <small>{t('heroMultiNeedsServer')}</small>}
            </button>
          </div>
          <p className="muted">{t('heroModeNote')}</p>
        </>
      )}

      {error && <p className="error">{error}</p>}
      <div className="actions">
        <BackArrow onClick={back} />
        {step === 'world' ? null : step === 'name' ? (
          <button className="primary" disabled={!name.trim() || busy} onClick={save}>{t('saveHero')}</button>
        ) : (
          <button className="primary" onClick={next}>{t('next')}</button>
        )}
      </div>
    </div>
  );
}
