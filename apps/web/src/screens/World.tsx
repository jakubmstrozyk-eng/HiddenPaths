import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { isFemale, RACES, WORLD_EVENTS, WORLD_ITEMS, WORLD_LOCATIONS, WORLD_QUESTS, WORLD_SCENES, type Attribute, type RaceId, type SceneOption } from '@hp/content';
import { knowsLocation, sceneChoices, sceneStage, worldAttributes, worldOf, worldRoads, type Hero, type HeroWorld, type WorldAction } from '@hp/engine';
import { BackArrow } from '../BackArrow';
import { DiceTray } from '../Dice';
import { HeroineContext, useT, type UiKey } from '../i18n';
import type { HeroStore } from '../heroStore';
import type { DiceRoll } from '../logText';
import { FixedWorldMap } from '../WorldMap';
import { LocationArt, SceneArtPicture } from '../WorldArt';
import { StoryPanel } from './Panels';

const TEST_OF: Record<Attribute, UiKey> = { str: 'testOfStr', dex: 'testOfDex', int: 'testOfInt', wil: 'testOfWil', cha: 'testOfCha', com: 'testOfCom' };

/**
 * The fixed world between games (Jacob, 2026-11-28): the hero's map with the territories it has found, the
 * location it stands at with its three scenes, the roads one round away, and the way back into the dark matter.
 * Opening a hero brings it here, to the last place it reached.
 */
export function WorldScreen({ store, heroId, onBack, onDarkMatter }: {
  store: HeroStore;
  heroId: string;
  onBack: () => void;
  onDarkMatter: (hero: Hero) => void;
}) {
  const { t, tx, locale } = useT();
  const pl = locale === 'pl';
  const [hero, setHero] = useState<Hero | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'world' | RaceId | null>(null);
  const [scene, setScene] = useState<string | null>(null);
  const [roll, setRoll] = useState<DiceRoll[] | null>(null);
  const [result, setResult] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    store.list().then((list) => setHero(list.find((h) => h.id === heroId) ?? null), (e) => setError((e as Error).message));
  }, [store, heroId]);

  if (!hero) return <div className="panel">{error ? <p className="error">{error}</p> : <p className="muted">{t('loading')}</p>}<div className="actions"><BackArrow onClick={onBack} /></div></div>;

  const w = worldOf(hero);
  const here = WORLD_LOCATIONS[w.location]!;
  const shownView = view ?? w.territory;
  const attrs = worldAttributes(hero);

  const act = async (action: WorldAction) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const world: HeroWorld = await store.world(hero.id, action);
      setHero({ ...hero, world });
      if (action.type === 'move') setView(world.territory);
      if (world.last) {
        setScene(null);
        const r = world.last.roll;
        // A tested choice throws the dice first; the result card follows (Jacob, 2026-11-28).
        if (r) setRoll([{ kind: 'd100', value: r.value, target: r.target, success: r.success, attr: r.attr, label: t(TEST_OF[r.attr]) }]);
        setResult(true);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const event = w.event ? WORLD_EVENTS.find((e) => e.id === w.event) : undefined;
  const openScene = scene ? WORLD_SCENES[scene] : undefined;
  const quests = Object.entries(w.quests);

  return (
    <HeroineContext.Provider value={isFemale(hero.look)}>
    <div className="panel world-panel">
      <header className="world-head">
        <div>
          <small className="muted">{hero.name} · {pl ? 'Runda' : 'Round'} {w.round}</small>
          <h2>{tx(here.name)}</h2>
          <small className="muted">{tx(RACES[here.territory].name)} · {pl ? 'krainy odkryte' : 'lands found'}: {w.territories.length}/6</small>
        </div>
        <button className="ghost small" onClick={() => setView(shownView === 'world' ? w.territory : 'world')}>
          {shownView === 'world' ? (pl ? '🔍 Kraina' : '🔍 Land') : (pl ? '🗺 Cały świat' : '🗺 Whole world')}
        </button>
      </header>

      {w.purse && (w.purse.xp > 0 || w.purse.gold > 0) && (
        <p className="world-purse">🎒 {pl ? 'Na start następnej wyprawy' : 'For your next journey'}: {[w.purse.xp ? `+${w.purse.xp} ${pl ? 'PD' : 'XP'}` : '', w.purse.gold ? `+${w.purse.gold} ${pl ? 'złota' : 'gold'}` : ''].filter(Boolean).join(', ')}</p>
      )}
      {/* The place the hero stands at, above the map (Jacob, 2026-11-29): where it landed after a game or walked to. */}
      <LocationArt location={here.id} className="world-loc-art" />
      <FixedWorldMap
        world={w}
        view={shownView}
        onTerritory={(r) => setView(w.territories.includes(r) ? r : shownView)}
        onLocation={(id) => (worldRoads(w).includes(id) ? act({ type: 'move', to: id }) : id === w.location ? undefined : setView(WORLD_LOCATIONS[id]!.territory))}
      />
      {error && <p className="error">{error}</p>}

      <h3 className="world-roads-head">{pl ? 'Drogi stąd (1 runda)' : 'Roads from here (1 round)'}</h3>
      <div className="world-roads">
        {worldRoads(w).map((id) => {
          const l = WORLD_LOCATIONS[id]!;
          const known = knowsLocation(w, id);
          return (
            <button key={id} className="ghost small" disabled={busy || !!event} onClick={() => act({ type: 'move', to: id })}>
              → {known ? tx(l.name) : (pl ? 'Nieznane miejsce' : 'Unknown place')}{l.territory !== here.territory ? ` · ${w.territories.includes(l.territory) ? tx(RACES[l.territory].name) : '?'}` : ''}
            </button>
          );
        })}
      </div>

      <h3>{pl ? 'Scenki w tym miejscu' : 'Scenes here'}</h3>
      <div className="world-scenes">
        {here.scenes.map((id) => {
          const stage = sceneStage(w, id);
          const done = stage === 'done';
          return (
            <button key={id} className={`ghost world-scene ${done ? 'done' : ''}`} disabled={done || !!event} onClick={() => setScene(id)}>
              <SceneArtPicture scene={id} thumb className="world-scene-thumb" />
              <span className="world-scene-text">
                <b><span className="world-scene-mark">{done ? '✓' : stage !== 'start' ? '!' : '✦'}</span> {tx(WORLD_SCENES[id]!.title)}</b>
                {stage !== 'start' && !done && <small>{pl ? 'czeka na twój powrót' : 'awaits your return'}</small>}
              </span>
            </button>
          );
        })}
      </div>

      {(w.items.length > 0 || quests.length > 0) && (
        <>
          <h3>{pl ? 'Sakwa i zadania' : 'Satchel and quests'}</h3>
          <ul className="world-bag">
            {w.items.map((i) => <li key={i}>🎒 {tx(WORLD_ITEMS[i]!.name)}</li>)}
            {quests.map(([id, state]) => (
              <li key={id} className={state}>
                {state === 'done' ? '✓' : '📜'} {tx(WORLD_QUESTS[id]!.title)}
                {state === 'active' && <small> · {pl ? 'oddaj w: ' : 'hand in at: '}{tx(WORLD_LOCATIONS[WORLD_SCENES[WORLD_QUESTS[id]!.giver]!.id.replace(/-\d$/, '')]!.name)}</small>}
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="actions world-actions">
        <BackArrow onClick={onBack} />
        <button className="primary" disabled={!!event} onClick={() => onDarkMatter(hero)}>{pl ? 'Wejdź w ciemną materię' : 'Enter the dark matter'}</button>
      </div>

      <AnimatePresence>
        {(openScene || event) && !roll && !result && (
          <SceneCard
            key={openScene?.id ?? event!.id}
            scene={openScene?.id}
            tag={event ? (pl ? 'Na drodze' : 'On the road') : tx(here.name)}
            title={tx(openScene?.title ?? event!.title)}
            text={tx(openScene ? openScene.stages[sceneStage(w, openScene.id)]!.text : event!.text)}
            choices={openScene ? sceneChoices(w, openScene.id) : event!.options.map((option, index) => ({ option, index }))}
            busy={busy}
            onChoose={(index) => act(openScene ? { type: 'scene', scene: openScene.id, option: index } : { type: 'event', option: index })}
            onClose={openScene ? () => setScene(null) : undefined}
          />
        )}
        {result && !roll && w.last && (
          <StoryPanel key="world-result" title={tx(w.last.title)} lines={[tx(w.last.text), ...w.last.gains.map((g) => tx(g))]} onClose={() => setResult(false)} />
        )}
      </AnimatePresence>
      {roll && <DiceTray rolls={roll} heading={w.last ? tx(w.last.title) : ''} base={attrs} dice={hero.dice} onDone={() => setRoll(null)} />}
    </div>
    </HeroineContext.Provider>
  );
}

/** A scene or road event as a card: its text and the choices; a test says only which attribute and for what. */
function SceneCard({ scene, tag, title, text, choices, busy, onChoose, onClose }: {
  scene?: string;
  tag: string;
  title: string;
  text: string;
  choices: { option: SceneOption; index: number }[];
  busy: boolean;
  onChoose: (index: number) => void;
  onClose?: () => void;
}) {
  const { t, tx, locale } = useT();
  return (
    <div className="overlay" onClick={onClose}>
      <motion.article className="card world-card" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
        {scene && <SceneArtPicture scene={scene} className="world-card-art" />}
        <header className="card-head">
          <small>{tag}</small>
          <h2>{title}</h2>
        </header>
        <p className="card-text">{text}</p>
        <div className="card-options">
          {choices.map(({ option, index }) => (
            <button key={index} className="choice" disabled={busy} onClick={() => onChoose(index)}>
              <b>{tx(option.label)}</b>
              {option.test && <small className="world-test">🎲 {t(TEST_OF[option.test.attr])}: {tx(option.test.what)}</small>}
            </button>
          ))}
          {onClose && <button className="ghost world-close" onClick={onClose}>{locale === 'pl' ? 'Zamknij' : 'Close'}</button>}
        </div>
      </motion.article>
    </div>
  );
}
