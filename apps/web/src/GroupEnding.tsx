import { RACES, WORLD_LOCATIONS, type RaceId } from '@hp/content';
import { finishGroups, type GameState, type PlayerState } from '@hp/engine';
import { HeroArt } from './HeroArt';
import { useT } from './i18n';

/** The party this hero finished the game with, or null when they finished alone (Jacob, 2026-12-21). */
export function endingGroup(game: GameState, meId: string): PlayerState[] | null {
  const ids = finishGroups(game).find((g) => g.ids.includes(meId))?.ids ?? [];
  if (ids.length < 2) return null;
  return ids.map((id) => game.players.find((p) => p.id === id)!).filter(Boolean);
}

const sum = (group: PlayerState[], pick: (p: PlayerState) => number) => group.reduce((n, p) => n + pick(p), 0);

const list = (names: string[], and: string) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`);

/**
 * The shared ending of a party's game: the group walking out of the dark matter together, with text that names
 * the heroes and counts what they did together. Light on purpose: figures fade and rise one after another (CSS only).
 */
export function GroupEnding({ game, group, landing }: { game: GameState; group: PlayerState[]; landing?: { territory: string; location: string } | null }) {
  const { tx } = useT();
  const names = group.map((p) => p.character.name);
  const spot = landing ? WORLD_LOCATIONS[landing.location] : undefined;
  const land = landing ? RACES[landing.territory as RaceId] : undefined;
  const deeds = (p: PlayerState) => p.badges?.deeds ?? {};
  const fights = sum(group, (p) => deeds(p).fights ?? 0);
  const fragments = sum(group, (p) => deeds(p).fragments ?? 0);
  const quests = sum(group, (p) => deeds(p).quests ?? 0);
  const won = !!game.winner && group.some((p) => p.id === game.winner);
  return (
    <section className="group-ending" aria-label={tx({ pl: 'Wspólne podsumowanie drużyny', en: "The party's shared ending" })}>
      <div className="group-figures">
        {group.map((p, i) => (
          <figure key={p.id} style={{ animationDelay: `${0.15 + i * 0.25}s` }}>
            <HeroArt race={p.character.race} profession={p.character.profession} look={p.character.look} size={72} />
            <figcaption>{p.character.name}</figcaption>
          </figure>
        ))}
      </div>
      <h3>{tx({ pl: 'Wspólna droga dobiegła końca', en: 'The shared road is over' })}</h3>
      <p className="card-text">
        {won
          ? tx({ pl: `${list(names, 'i')} szli ramię w ramię aż do końca. Kamień dotarł do celu dzięki całej drużynie, nie jednemu bohaterowi.`, en: `${list(names, 'and')} walked shoulder to shoulder to the very end. The goal was reached by the whole party, not by one hero.` })
          : tx({ pl: `${list(names, 'i')} szli razem, dopóki wyprawa nie dobiegła końca.`, en: `${list(names, 'and')} walked together until the journey ended.` })}
      </p>
      <ul className="card-lines">
        <li>{tx({ pl: 'Razem rund', en: 'Rounds together' })}: <b>{game.round}</b></li>
        <li>{tx({ pl: 'Odkryte fragmenty (łącznie)', en: 'Fragments found (all)' })}: <b>{fragments}</b></li>
        <li>{tx({ pl: 'Wygrane walki (łącznie)', en: 'Fights won (all)' })}: <b>{fights}</b></li>
        <li>{tx({ pl: 'Zadania (łącznie)', en: 'Quests (all)' })}: <b>{quests}</b></li>
        {group.map((p) => (
          <li key={p.id}>{p.character.name}: <b>{tx({ pl: `poz. ${p.character.level}, ${Math.floor(p.character.xp)} PD, ${p.character.gold} zł`, en: `lvl ${p.character.level}, ${Math.floor(p.character.xp)} XP, ${p.character.gold} gold` })}</b></li>
        ))}
      </ul>
      {landing && spot && land && (
        <p className="card-text landing">
          {tx({
            pl: `Ciemna materia rozstępuje się i wypuszcza was na stały ląd. Budzicie się razem w miejscu: ${spot.name.pl}, w krainie ${land.name.pl}. Ta kraina zostaje na mapie świata każdego z was na zawsze.`,
            en: `The dark matter parts and lets you out onto firm ground. You wake together at ${spot.name.en}, in the land of the ${land.name.en}. This land stays on each of your world maps for good.`,
          })}
        </p>
      )}
    </section>
  );
}
