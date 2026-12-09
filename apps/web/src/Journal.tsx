import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AXIS_LIMIT, AXIS_NAMES, MAX_GAME_VOWS, MAX_VOWS, ENEMIES, EVENT_BY_ID, JOURNAL_AXES, JOURNAL_COVERS, JOURNAL_PEOPLE, JOURNAL_PROMPTS, LESSON_NAMES, LESSONS, MISSIONS,
  PERSON_MARKS, TERRAINS, TRAIT_AT, TRAITS, VOWS, type Locale, type PersonMark, type Text,
} from '@hp/content';
import {
  activeVows, campfireOffer, vowsThisGame, inspirationCap, notableCount, journalOf,
  type GameState, type JournalEntry, type JournalFact, type JournalSummary, type JournalWrite, type PlayerState, type Vow,
} from '@hp/engine';
import { useT } from './i18n';
import { attrShort } from './logText';
import { HeroArt } from './HeroArt';
import { FoeArt } from './FoeArt';
import { TerrainMotif } from './TerrainArt';
import { TERRAIN_IDS } from '@hp/content';
import type { Seen } from '@hp/engine';

/**
 * The hero journal (Jacob, 2026-11-27): the campfire where an entry is written, and the book with every page.
 */

const CONDITION_NAMES: Record<string, Text> = {
  nightmare: { pl: 'Koszmar', en: 'Nightmare' }, plague: { pl: 'Zaraza', en: 'Plague' }, enthralled: { pl: 'Zauroczenie', en: 'Enthralled' },
};
const conditionName = (id: string, l: Locale) => CONDITION_NAMES[id]?.[l] ?? id;
const enemyName = (id: string, l: Locale) => ENEMIES[id]?.name[l] ?? id;
const personName = (id: string, l: Locale) => JOURNAL_PEOPLE.find((p) => p.id === id)?.name[l] ?? id;
const plural = (n: number, one: string, few: string, many: string) => (n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);

/** The chronicle as lines of the journal: written without "I did" so it fits every hero. */
export function chronicleLines(facts: JournalFact[], l: Locale): string[] {
  const pl = l === 'pl';
  const lines: string[] = [];
  const add = (s: string) => {
    const last = lines[lines.length - 1];
    const m = last?.match(/^(.*?)(?: ×(\d+))?$/);
    if (m && m[1] === s) lines[lines.length - 1] = `${s} ×${Number(m[2] ?? 1) + 1}`;
    else lines.push(s);
  };
  for (const f of facts) {
    switch (f.k) {
      case 'explore': add(pl ? `${f.n} ${plural(f.n, 'nowy fragment', 'nowe fragmenty', 'nowych fragmentów')} mapy` : `${f.n} new ${f.n === 1 ? 'fragment' : 'fragments'} of the map`); break;
      case 'fight': {
        const foes = [...new Set(f.foes)].map((x) => enemyName(x, l)).join(', ') || (pl ? 'wróg' : 'a foe');
        const how = { won: pl ? 'zwycięstwo' : 'victory', lost: pl ? 'porażka' : 'defeat', fled: pl ? 'ucieczka' : 'fled', hidden: pl ? 'ukrycie się' : 'hid', enthralled: pl ? 'urok odebrał wolę' : 'spellbound', ongoing: '' }[f.result];
        add(`${pl ? 'Walka' : 'Fight'}: ${foes} · ${how}`);
        break;
      }
      case 'event': add(`${pl ? 'Przygoda' : 'Adventure'}: ${EVENT_BY_ID[f.card]?.title[l] ?? f.card}`); break;
      case 'cond': add(`${pl ? 'Dopadł stan' : 'Caught'}: ${conditionName(f.id, l)}`); break;
      case 'cured': add(`${pl ? 'Stan minął' : 'Shaken off'}: ${conditionName(f.id, l)}`); break;
      case 'room': add(pl ? 'Zejście do komnaty lochu' : 'Down into a dungeon room'); break;
      case 'town': add(`${pl ? 'Postój' : 'Stop'}: ${TERRAINS[f.terrain as 'village']?.name[l] ?? f.terrain}`); break;
      case 'level': add(pl ? `Poziom ${f.level}!` : `Level ${f.level}!`); break;
      case 'hunt': add(pl ? 'Udane polowanie' : 'A good hunt'); break;
      case 'died': add(pl ? 'Upadek i przebudzenie w innym miejscu' : 'Fell, and woke elsewhere'); break;
      case 'mission': add(`${pl ? 'Cel gry' : 'Goal'}: ${MISSIONS.find((m) => m.id === f.id)?.name[l] ?? f.id}`); break;
      case 'vow': add(`${pl ? 'Dotrzymane postanowienie' : 'Vow kept'}: ${VOWS.find((v) => v.kind === f.kind)?.text[l] ?? f.kind}`); break;
      case 'story': break;
    }
  }
  return lines;
}

function aboutName(about: string | undefined, l: Locale): string {
  if (!about) return '';
  const [kind, id] = about.split(':');
  if (kind === 'enemy') return enemyName(id!, l);
  if (kind === 'person') return personName(id!, l);
  if (kind === 'card') return EVENT_BY_ID[Number(id)]?.title[l] ?? '';
  return conditionName(about, l);
}

/** The campfire: what happened, a question, a vow, a dream, people to mark and maybe a chapter to close. */
export function Campfire({ game, me, leaving, onWrite, onSkip }: {
  game: GameState; me: PlayerState; leaving?: boolean;
  onWrite: (entry: JournalWrite) => void; onSkip: () => void;
}) {
  const { tx, locale } = useT();
  const pl = locale === 'pl';
  const j = journalOf(me);
  const offer = campfireOffer(game, me);
  const prompt = offer.prompt ? JOURNAL_PROMPTS.find((p) => p.id === offer.prompt!.id) : undefined;
  const [answer, setAnswer] = useState<number | undefined>();
  const [text, setText] = useState('');
  const [vow, setVow] = useState<string | undefined>();
  const [dream, setDream] = useState(false);
  const [dreamText, setDreamText] = useState('');
  const [marks, setMarks] = useState<Record<string, PersonMark>>({});
  const [title, setTitle] = useState('');
  const [lesson, setLesson] = useState(offer.chapter?.lessons[0]);
  const lines = chronicleLines(j.facts, locale);
  const [chronOpen, setChronOpen] = useState(false);
  const made = vowsThisGame(j);
  const xp = Math.max(0, Math.round(me.character.xp - j.xpAt));
  const gold = Math.round((me.character.gold - j.goldAt) * 100) / 100;
  const axisPreview = (axis: (typeof JOURNAL_AXES)[number], delta: number) => (pl ? `${delta < 0 ? AXIS_NAMES[axis].low.pl : AXIS_NAMES[axis].high.pl}` : `${delta < 0 ? AXIS_NAMES[axis].low.en : AXIS_NAMES[axis].high.en}`);
  const write = () => onWrite({
    ...(answer !== undefined ? { answer } : {}),
    ...(text.trim() ? { text } : {}),
    ...(vow ? { vow: vow as JournalWrite['vow'] } : {}),
    ...(dream ? { dream: true, ...(dreamText.trim() ? { dreamText } : {}) } : {}),
    ...(Object.keys(marks).length ? { marks } : {}),
    ...(offer.chapter ? { title, lesson } : {}),
  });

  return (
    <div className="overlay jr-overlay">
      <motion.div className="jr-camp" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} role="dialog" aria-label={pl ? 'Dziennik przy ognisku' : 'Journal by the fire'}>
        <div className="jr-fire" aria-hidden="true"><span /><span /><span /></div>
        <header className="jr-head">
          <small>{leaving ? (pl ? 'Zanim odejdziesz' : 'Before you go') : (pl ? 'Przy ognisku' : 'By the fire')}</small>
          <h2>{pl ? 'Dziennik Wędrowca' : "Wanderer's Journal"}</h2>
          <span className="jr-date">{pl ? `Dzień ${game.round}` : `Day ${game.round}`}{me.position >= 0 && game.map.cells[me.position] ? ` · ${tx(TERRAINS[game.map.cells[me.position]!.terrain as 'forest']?.name ?? { pl: '', en: '' })}` : ''}</span>
        </header>

        <section className="jr-page">
          <h3>I. {pl ? 'Kronika' : 'Chronicle'}</h3>
          {lines.length ? (
            <>
              <ul className="jr-chron">{(chronOpen ? lines : lines.slice(-CHRONICLE_FOLDED)).map((l, i) => <li key={i}>{l}</li>)}</ul>
              {lines.length > CHRONICLE_FOLDED && (
                <button className="ghost small jr-more" aria-expanded={chronOpen} onClick={() => setChronOpen(!chronOpen)}>
                  {chronOpen ? (pl ? 'Zwiń kronikę' : 'Fold the chronicle') : (pl ? `Pokaż wcześniejsze (${lines.length - CHRONICLE_FOLDED})` : `Show earlier (${lines.length - CHRONICLE_FOLDED})`)}
                </button>
              )}
            </>
          ) : <p className="jr-muted">{pl ? 'Spokojny dzień. Nic nowego.' : 'A quiet day. Nothing new.'}</p>}
          {(xp > 0 || gold !== 0) && <p className="jr-sum">{xp > 0 ? `+${xp} ${pl ? 'Punktów Doświadczenia' : 'Experience Points'}` : ''}{xp > 0 && gold ? ' · ' : ''}{gold ? `${gold > 0 ? '+' : ''}${gold} ${pl ? 'złota' : 'gold'}` : ''}</p>}
          <p className={`jr-reward ${offer.rewarded && !vow ? 'ok' : ''}`}>
            {offer.rewarded && vow
              ? (pl ? 'Wpis z postanowieniem nie daje Natchnienia. Natchnienie przyjdzie, gdy spełnisz postanowienie w grze.' : 'An entry with a vow gives no Inspiration. It comes once you keep the vow in play.')
              : offer.rewarded
              ? (j.inspiration >= inspirationCap(me.character.level)
                ? (pl ? 'Ten wpis jest pełny, ale Natchnienie masz już w zapasie.' : 'A full entry, but you already hold all the Inspiration you can.')
                : (pl ? '✒ Ten wpis da Natchnienie: jedno przerzucenie nieudanego testu.' : '✒ This entry gives Inspiration: one failed test thrown again.'))
              : (pl ? `Krótki wpis bez nagrody. Do Natchnienia brakuje ${offer.need - offer.notable} ${plural(offer.need - offer.notable, 'nowego zdarzenia', 'nowych zdarzeń', 'nowych zdarzeń')}.` : `A short entry with no reward. ${offer.need - offer.notable} more new things for Inspiration.`)}
          </p>
        </section>

        {prompt && (
          <section className="jr-page">
            <h3>II. {pl ? 'Pytanie ogniska' : 'The campfire question'}</h3>
            <p className="jr-q">{tx(prompt.question).replace('{name}', aboutName(offer.prompt?.about, locale))}</p>
            <div className="jr-opts">
              {prompt.answers.map((a, i) => (
                <button key={i} className={`jr-opt ${answer === i ? 'on' : ''}`} aria-pressed={answer === i} onClick={() => setAnswer(answer === i ? undefined : i)}>
                  <span>{tx(a.text)}</span><small>{axisPreview(a.axis, a.delta)}</small>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="jr-page">
          <h3>{prompt ? 'III.' : 'II.'} {pl ? 'Własne słowa' : 'In your own words'}</h3>
          <textarea id="jr-text" className="jr-text" maxLength={400} rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={pl ? 'Nieobowiązkowe. Tylko dla ciebie, nikt tego nie ocenia.' : 'Optional. Only for you; nobody judges it.'} />
        </section>

        {offer.people.length > 0 && (
          <section className="jr-page">
            <h3>{pl ? 'Znajomi i wrogowie' : 'Friends and foes'}</h3>
            {offer.people.map((id) => (
              <div key={id} className="jr-person">
                <span>{personName(id, locale)}</span>
                <span className="jr-marks">
                  {(Object.keys(PERSON_MARKS) as PersonMark[]).map((m) => (
                    <button key={m} className={`jr-mark ${marks[id] === m ? 'on' : ''} m-${m}`} aria-pressed={marks[id] === m}
                      onClick={() => setMarks((x) => { const n = { ...x }; if (n[id] === m) delete n[id]; else n[id] = m; return n; })}>
                      {tx(PERSON_MARKS[m])}
                    </button>
                  ))}
                </span>
              </div>
            ))}
            <p className="jr-muted">{pl ? 'Kogo zapiszesz, tego rozpoznasz przy kolejnym spotkaniu: +10 do testów na jego karcie.' : 'Whoever you write down you will know next time: +10 to the tests on their card.'}</p>
          </section>
        )}

        {offer.dream && (
          <section className="jr-page">
            <h3>{pl ? 'Sen' : 'A dream'}</h3>
            <label className="jr-check"><input id="jr-dream" type="checkbox" checked={dream} onChange={(e) => setDream(e.target.checked)} /> {pl ? 'Zapisuję sen. Może coś znaczy…' : 'I write the dream down. It may mean something…'}</label>
            {dream && <input id="jr-dream-text" className="jr-line" maxLength={400} value={dreamText} onChange={(e) => setDreamText(e.target.value)} placeholder={pl ? '„Śniła mi się wieża bez drzwi…”' : '"I dreamt of a tower with no door…"'} />}
            <p className="jr-muted">{pl ? 'Zapisany sen zaznacza na mapie ukryty loch (w tej albo w następnej grze).' : 'A dream written down marks the hidden dungeon on the map (in this game or the next).'}</p>
          </section>
        )}

        {offer.vows.length > 0 && (
          <section className="jr-page">
            <h3>{pl ? 'Postanowienie' : 'A vow'} <small className="jr-vow-count">{activeVows(j).length}/{MAX_VOWS} · {pl ? `w tej grze ${made}/${MAX_GAME_VOWS}` : `this game ${made}/${MAX_GAME_VOWS}`}</small></h3>
            {activeVows(j).map((v) => (
              <p key={v.kind} className={`jr-muted ${offer.replaces === v.kind ? 'jr-replaced' : ''}`}>
                {offer.replaces === v.kind ? (pl ? 'Nowe zastąpi: ' : 'A new one replaces: ') : (pl ? 'Trwa: ' : 'Open: ')}
                {tx(VOWS.find((d) => d.kind === v.kind)!.text)} ({v.have}/{v.need})
              </p>
            ))}
            <p className="jr-muted">{pl ? `Najwyżej ${MAX_VOWS} postanowienia jednocześnie i ${MAX_GAME_VOWS} w jednej grze.` : `At most ${MAX_VOWS} vows at once and ${MAX_GAME_VOWS} in one game.`}</p>
            <div className="jr-opts">
              {offer.vows.map((k) => (
                <button key={k} className={`jr-opt ${vow === k ? 'on' : ''}`} aria-pressed={vow === k} onClick={() => setVow(vow === k ? undefined : k)}>
                  <span>„{tx(VOWS.find((v) => v.kind === k)!.text)}”</span>
                </button>
              ))}
            </div>
            <p className="jr-muted">{pl ? 'Złożenie nic nie daje. Gdy je spełnisz w grze: +2 Punkty Doświadczenia i Natchnienie.' : 'Making it gives nothing. Once you keep it in play: +2 Experience Points and Inspiration.'}</p>
          </section>
        )}
        {offer.vows.length === 0 && made >= MAX_GAME_VOWS && (
          <section className="jr-page">
            <h3>{pl ? 'Postanowienia' : 'Vows'} <small className="jr-vow-count">{pl ? `w tej grze ${made}/${MAX_GAME_VOWS}` : `this game ${made}/${MAX_GAME_VOWS}`}</small></h3>
            <p className="jr-muted">{pl ? `W tej grze złożono już ${MAX_GAME_VOWS} postanowienia. Kolejne złożysz w następnej grze.` : `You have made ${MAX_GAME_VOWS} vows this game. Make more in the next game.`}</p>
          </section>
        )}
        {offer.vows.length === 0 && made < MAX_GAME_VOWS && activeVows(j).length >= MAX_VOWS && (
          <section className="jr-page">
            <h3>{pl ? 'Postanowienia' : 'Vows'} <small className="jr-vow-count">{MAX_VOWS}/{MAX_VOWS}</small></h3>
            <p className="jr-muted">{pl ? `Masz już ${MAX_VOWS} postanowienia. Nowe złożysz, gdy spełnisz któreś z nich albo następnego dnia (zastąpi najstarsze).` : `You already hold ${MAX_VOWS} vows. Make a new one once you keep one, or on a later day (it replaces the oldest).`}</p>
          </section>
        )}

        {offer.chapter && (
          <section className="jr-page jr-chapter">
            <h3>{pl ? `Koniec rozdziału ${offer.chapter.number}` : `End of chapter ${offer.chapter.number}`}</h3>
            <input id="jr-title" className="jr-line" maxLength={48} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={pl ? 'Tytuł rozdziału, np. „Ta, która kierowała moimi krokami”' : 'Chapter title, e.g. "The one who steered my steps"'} />
            <div className="jr-opts">
              {offer.chapter.lessons.map((ls) => (
                <button key={ls} className={`jr-opt ${lesson === ls ? 'on' : ''}`} aria-pressed={lesson === ls} onClick={() => setLesson(ls)}>
                  <span>{ls === 'attribute' ? `${tx(LESSON_NAMES[offer.chapter!.attribute] ?? LESSONS.attribute.name)}: +2 ${attrShort(offer.chapter!.attribute, locale)}` : tx(LESSONS[ls].name)}</span>
                  <small>{ls === 'attribute' ? (pl ? 'cecha używana najczęściej w tym rozdziale' : 'the attribute you used most this chapter') : tx(LESSONS[ls].text)}</small>
                </button>
              ))}
            </div>
          </section>
        )}

        <footer className="jr-foot">
          <button className="ghost" onClick={onSkip}>{pl ? 'Nie teraz' : 'Not now'}</button>
          <button className="primary" onClick={write}>{pl ? 'Zapisz wpis' : 'Write the entry'}</button>
        </footer>
      </motion.div>
    </div>
  );
}

/** Folded, the chronicle shows only this many of the newest entries or lines (Jacob, 2026-11-30: "2-3 ostatnie"). */
const CHRONICLE_FOLDED = 3;

type Tab = 'chronicle' | 'character' | 'people' | 'seen' | 'vow' | 'chapters';

/** The book: every page the hero has written, the character, people, the vows and the chapters. */
export function JournalBook({ hero, summary, entries, inspiration, vows, gameVows, level, seen, onClose, note, onWrite, campNote }: {
  hero: { name: string; race: PlayerState['character']['race']; profession: PlayerState['character']['profession']; look?: PlayerState['character']['look'] };
  summary: JournalSummary; entries: JournalEntry[]; inspiration: number; vows: Vow[]; level: number;
  /** Foes met and terrains entered, for the 'Odkryte' tab. */
  seen?: Seen;
  /** Vows made in the game being played (none outside a game). */
  gameVows?: number;
  onClose: () => void; note?: string;
  /** Opens a new entry: only at camp (Jacob, 2026-11-27). */
  onWrite?: () => void;
  /** Shown in play when no entry can be written here. */
  campNote?: boolean;
}) {
  const { t, tx, locale } = useT();
  const pl = locale === 'pl';
  const [tab, setTab] = useState<Tab>('chronicle');
  // Jacob, 2026-11-30: the chronicle opens folded, showing only the latest entries.
  const [chronOpen, setChronOpen] = useState(false);
  const newest = [...entries].reverse().map((e) => ({ e, lines: chronicleLines(e.facts, locale) }));
  // Folded: the newest pages, cut to the last CHRONICLE_FOLDED lines of the chronicle in all.
  const shown: typeof newest = [];
  if (chronOpen) shown.push(...newest);
  else {
    let left = CHRONICLE_FOLDED;
    for (const x of newest) {
      if (left <= 0) break;
      const lines = x.lines.slice(-left);
      shown.push({ e: x.e, lines });
      left -= Math.max(1, lines.length);
    }
  }
  const hidden = newest.reduce((n, x) => n + x.lines.length, 0) - shown.reduce((n, x) => n + x.lines.length, 0);
  const cover = [...JOURNAL_COVERS].reverse().find((c) => summary.entries >= c.from)!;
  const tabs: { id: Tab; name: string }[] = [
    { id: 'chronicle', name: pl ? 'Kronika' : 'Chronicle' },
    { id: 'character', name: pl ? 'Charakter' : 'Character' },
    { id: 'people', name: pl ? 'Znajomi i wrogowie' : 'Friends and foes' },
    { id: 'seen', name: pl ? 'Odkryte' : 'Discovered' },
    { id: 'vow', name: pl ? `Postanowienia ${vows.length}/${MAX_VOWS}` : `Vows ${vows.length}/${MAX_VOWS}` },
    { id: 'chapters', name: pl ? 'Rozdziały' : 'Chapters' },
  ];
  return (
    <div className="overlay sheet-overlay" onClick={onClose}>
      <motion.aside className={`sheet jr-book cover-${JOURNAL_COVERS.indexOf(cover)}`} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 32 }} onClick={(e) => e.stopPropagation()}>
        <header className="sheet-head">
          <h2>{pl ? 'Dziennik' : 'Journal'}: {hero.name}</h2>
          <button className="ghost small" onClick={onClose}>{t('close')}</button>
        </header>
        <div className="jr-front">
          <HeroArt race={hero.race} profession={hero.profession} look={hero.look} size={56} />
          <div>
            <b>{tx(cover.name)}</b> · {summary.entries} {pl ? plural(summary.entries, 'wpis', 'wpisy', 'wpisów') : summary.entries === 1 ? 'entry' : 'entries'}
            {summary.chapters.length > 0 && <div className="jr-muted">{pl ? 'Ostatni rozdział' : 'Last chapter'}: „{summary.chapters[summary.chapters.length - 1]!.title}”</div>}
            <div className="jr-insp" title={pl ? 'Natchnienie: jedno przerzucenie nieudanego testu' : 'Inspiration: one failed test thrown again'}>
              ✒ {pl ? 'Natchnienie' : 'Inspiration'}: <b>{inspiration}/{inspirationCap(level)}</b>
            </div>
          </div>
        </div>
        <nav className="jr-tabs" role="tablist">
          {tabs.map((x) => <button key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? 'on' : ''} onClick={() => setTab(x.id)}>{x.name}</button>)}
        </nav>
        {onWrite && <button className="primary jr-write-now" onClick={onWrite}>✒ {pl ? 'Napisz nowy wpis' : 'Write a new entry'}</button>}
        {!onWrite && campNote && <p className="jr-muted jr-camp-only">🔥 {pl ? 'Wpisy dodasz tylko w obozowisku. Rozbij obóz, by zapisać, co się wydarzyło.' : 'Entries are written only at camp. Make camp to write down what happened.'}</p>}
        {note && <p className="jr-muted">{note}</p>}

        {tab === 'chronicle' && (
          entries.length ? (
            <ol className="jr-entries">
              {shown.map(({ e, lines }) => (
                <li key={e.id} className="jr-entry">
                  <span className="jr-date">{pl ? `Dzień ${e.round}` : `Day ${e.round}`}{e.terrain && TERRAINS[e.terrain as 'forest'] ? ` · ${tx(TERRAINS[e.terrain as 'forest'].name)}` : ''}{e.rewarded ? ' · ✒' : ''}</span>
                  {lines.length > 0 && <ul className="jr-chron">{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>}
                  {e.prompt && (() => {
                    const p = JOURNAL_PROMPTS.find((x) => x.id === e.prompt!.id);
                    return p ? <p className="jr-answer">{tx(p.answers[e.prompt.answer]!.text)}</p> : null;
                  })()}
                  {e.text && <p className="jr-own">{e.text}</p>}
                  {e.dream && <p className="jr-own">☾ {e.dream.text || (pl ? 'Zapisany sen' : 'A dream written down')}</p>}
                  {e.chapter && <p className="jr-chapter-mark">{pl ? 'Koniec rozdziału' : 'End of chapter'}: „{e.chapter.title}”</p>}
                </li>
              ))}
              {(chronOpen || hidden > 0 || shown.length < newest.length) && (
                <li className="jr-more-row">
                  <button className="ghost small jr-more" aria-expanded={chronOpen} onClick={() => setChronOpen(!chronOpen)}>
                    {chronOpen ? (pl ? 'Zwiń kronikę' : 'Fold the chronicle') : (pl ? `Rozwiń całą kronikę (${newest.length} ${plural(newest.length, 'wpis', 'wpisy', 'wpisów')})` : `Show the whole chronicle (${newest.length} ${newest.length === 1 ? 'entry' : 'entries'})`)}
                  </button>
                </li>
              )}
            </ol>
          ) : <p className="jr-muted">{pl ? 'Puste strony. Pierwszy wpis zrobisz przy ognisku, na obozowisku.' : 'Empty pages. Write the first entry by the fire, at a camp.'}</p>
        )}

        {tab === 'character' && (
          <div className="jr-axes">
            {JOURNAL_AXES.map((axis) => {
              const v = summary.axes[axis];
              const pos = 50 + (v / AXIS_LIMIT) * 44;
              return (
                <div key={axis} className="jr-axis">
                  <span>{tx(AXIS_NAMES[axis].low)}</span>
                  <div className="jr-track"><i style={{ left: `${pos}%` }} /><em style={{ left: `${50 - (TRAIT_AT / AXIS_LIMIT) * 44}%` }} /><em style={{ left: `${50 + (TRAIT_AT / AXIS_LIMIT) * 44}%` }} /></div>
                  <span>{tx(AXIS_NAMES[axis].high)}</span>
                </div>
              );
            })}
            {summary.traits.length ? summary.traits.map((id) => (
              <div key={id} className="jr-trait">
                <b>{tx(TRAITS[id].name)}</b>
                <small className="plus">+ {tx(TRAITS[id].plus)}</small>
                <small className="minus">− {tx(TRAITS[id].minus)}</small>
              </div>
            )) : <p className="jr-muted">{pl ? `Cecha charakteru pojawia się, gdy wskazówka przejdzie za kreskę (${TRAIT_AT} odpowiedzi w jedną stronę).` : `A trait appears when the marker passes the line (${TRAIT_AT} answers one way).`}</p>}
          </div>
        )}

        {tab === 'people' && (
          Object.keys(summary.people).length ? (
            <ul className="jr-list">
              {Object.entries(summary.people).map(([id, mark]) => (
                <li key={id}><span>{personName(id, locale)}</span><small className={`jr-mark on m-${mark}`}>{mark === 'met' ? (pl ? 'Spotkany' : 'Met') : tx(PERSON_MARKS[mark])}</small></li>
              ))}
            </ul>
          ) : <p className="jr-muted">{pl ? 'Nikogo jeszcze nie zapisano. Postacie z kart wydarzeń trafią tutaj.' : 'Nobody yet. People from event cards will appear here.'}</p>
        )}

        {tab === 'seen' && <SeenTab seen={seen} />}

        {tab === 'vow' && (
          <>
            {vows.map((vow) => {
              const def = VOWS.find((v) => v.kind === vow.kind);
              return def ? (
                <div key={vow.kind} className="jr-vow">
                  <p className="jr-q">„{tx(def.text)}”</p>
                  <div className="jr-bar"><i style={{ width: `${(vow.have / vow.need) * 100}%` }} /></div>
                  <small>{vow.have}/{vow.need} · {pl ? 'spełnione da +2 Punkty Doświadczenia i Natchnienie' : 'keeping it gives +2 Experience Points and Inspiration'}</small>
                </div>
              ) : null;
            })}
            <p className="jr-muted">{vows.length
              ? (pl ? `Najwyżej ${MAX_VOWS} postanowienia jednocześnie (${vows.length}/${MAX_VOWS}).` : `At most ${MAX_VOWS} vows at once (${vows.length}/${MAX_VOWS}).`)
              : (pl ? `Brak postanowień. Złożysz je przy ognisku (najwyżej ${MAX_VOWS} jednocześnie).` : `No vows. Make them by the fire (at most ${MAX_VOWS} at once).`)}
              {' '}{pl ? `W jednej grze najwyżej ${MAX_GAME_VOWS}` : `At most ${MAX_GAME_VOWS} in one game`}{gameVows !== undefined ? ` (${gameVows}/${MAX_GAME_VOWS})` : ''}.</p>
          </>
        )}

        {tab === 'chapters' && (
          summary.chapters.length ? (
            <ol className="jr-list">
              {summary.chapters.map((c, i) => (
                <li key={i}><span><b>{pl ? 'Rozdział' : 'Chapter'} {i + 1}</b>: „{c.title}”</span><small>{c.lesson === 'attribute' && c.attribute ? `${tx(LESSON_NAMES[c.attribute] ?? LESSONS.attribute.name)} +2 ${attrShort(c.attribute, locale)}` : tx(LESSONS[c.lesson].name)}</small></li>
              ))}
              <li className="jr-muted">{pl ? `W gospodzie przy stole podróżnych: „Opowiedz historię” z +${Math.min(15, 5 * summary.chapters.length)} Ch.` : `In the inn at the travellers' table: "Tell a story" with +${Math.min(15, 5 * summary.chapters.length)} Cha.`}</li>
            </ol>
          ) : <p className="jr-muted">{pl ? 'Co piąty wpis zamyka rozdział: nadasz mu tytuł i wybierzesz lekcję.' : 'Every fifth entry closes a chapter: you name it and pick a lesson.'}</p>
        )}
      </motion.aside>
    </div>
  );
}

/** Inspiration and the vow, for the bar at the top of the game. */
export function JournalChip({ me, onOpen }: { me: PlayerState; onOpen: () => void }) {
  const { locale } = useT();
  const pl = locale === 'pl';
  const j = me.journal;
  if (!j) return null;
  const pending = notableCount(j);
  return (
    <button className="jr-chip ghost small" onClick={onOpen} title={pl ? 'Dziennik' : 'Journal'}>
      <span aria-hidden="true">📖</span>
      <span className={j.inspiration ? 'lit' : ''} title={pl ? 'Natchnienie: jedno przerzucenie nieudanego testu' : 'Inspiration: one failed test thrown again'}>✒{j.inspiration}</span>
      {j.open && <small className="jr-chip-camp">{pl ? 'wpis przy ognisku' : 'entry by the fire'}</small>}
      {!j.open && pending > 0 && <small>{pl ? `${pending} nowe` : `${pending} new`}</small>}
    </button>
  );
}

/** The collection: every kind of foe and terrain as a slot, a silhouette until the hero has met or entered it (Jacob, 2026-12-09). */
function SeenTab({ seen }: { seen?: Seen }) {
  const { tx } = useT();
  const foes = Object.values(ENEMIES);
  const gotFoes = foes.filter((e) => seen?.foes.includes(e.id)).length;
  const gotTerrains = TERRAIN_IDS.filter((t) => seen?.terrains.includes(t)).length;
  return (
    <div className="jr-seen">
      <h4>{tx({ pl: 'Tereny', en: 'Terrains' })} {gotTerrains}/{TERRAIN_IDS.length}</h4>
      <ul className="seen-grid">
        {TERRAIN_IDS.map((id) => {
          const got = !!seen?.terrains.includes(id);
          return (
            <li key={id} className={got ? 'got' : 'unseen'}>
              <span className="seen-pic"><TerrainMotif terrain={id} /></span>
              <small>{got ? tx(TERRAINS[id].name) : '???'}</small>
            </li>
          );
        })}
      </ul>
      <h4>{tx({ pl: 'Wrogowie', en: 'Foes' })} {gotFoes}/{foes.length}</h4>
      <ul className="seen-grid">
        {foes.map((e) => {
          const got = !!seen?.foes.includes(e.id);
          return (
            <li key={e.id} className={got ? 'got' : 'unseen'}>
              <span className="seen-pic"><FoeArt enemy={e.id} size={44} /></span>
              <small>{got ? tx(e.name) : '???'}</small>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
