import { useCallback, useEffect, useRef, useState } from 'react';
import { KEY_BY_CARD, PROFESSIONS, RACES, type ProfessionId, type RaceId } from '@hp/content';
import { api, ApiError, type Me, type NakamaEntry, type NakamaList, type NakamaMessage, type NakamaWeek } from '../api';
import { BackArrow } from '../BackArrow';
import { useT } from '../i18n';
import { pollingChannel } from '../gameChannel';

/**
 * Nakama (Jacob, 2026-12-11): companions outside games. A list with who is about, their heroes' levels
 * and how many games they play; requests to accept; a chat with each Nakama with a "new game together" button.
 */

const errorText = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : String(e));
/** The list and an open chat refresh like a game does: every few seconds while the page is visible. */
const channel = pollingChannel(10_000);

function useAgo() {
  const { locale } = useT();
  return (iso: string | null) => {
    if (!iso) return locale === 'pl' ? 'jeszcze nie grał' : 'not seen yet';
    const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
    if (locale === 'pl') {
      if (min < 60) return `${min} min temu`;
      if (min < 48 * 60) return `${Math.round(min / 60)} godz. temu`;
      return `${Math.round(min / 1440)} dni temu`;
    }
    if (min < 60) return `${min} min ago`;
    if (min < 48 * 60) return `${Math.round(min / 60)} h ago`;
    return `${Math.round(min / 1440)} days ago`;
  };
}

export function NakamaScreen({ onBack, onOpen }: { onBack: () => void; onOpen: (n: NakamaEntry) => void }) {
  const { tx } = useT();
  const ago = useAgo();
  const [list, setList] = useState<NakamaList | null>(null);
  const [code, setCode] = useState('');
  const [who, setWho] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [week, setWeek] = useState<NakamaWeek | null>(null);
  const load = useCallback(() => Promise.all([
    api.nakama().then((l) => { setList(l); setError(null); }, (e) => setError(errorText(e))),
    api.nakamaWeek().then(setWeek, () => {}),
  ]), []);
  useEffect(() => { void load(); return channel.watch('nakama', () => void load()); }, [load]);

  const act = async (fn: () => Promise<unknown>, done?: string) => {
    try {
      await fn();
      setNote(done ?? null);
      await load();
    } catch (e) {
      setError(errorText(e));
    }
  };
  const add = (by: { code?: string; userId?: string; name?: string }) => act(async () => {
    const r = await api.nakamaAdd(by);
    setCode('');
    setWho('');
    setNote(r.status === 'accepted' ? tx({ pl: 'Jesteście teraz Nakama.', en: 'You are Nakama now.' }) : tx({ pl: 'Prośba wysłana. Czeka na zgodę.', en: 'Request sent. Waiting for consent.' }));
  }, undefined);

  return (
    <div className="panel nakama">
      <h2>Nakama</h2>
      <p className="muted">{tx({ pl: 'Towarzysze spoza gry: piszecie do siebie, widzisz, kto jest w pobliżu ognia, i zapraszasz do wspólnej wyprawy.', en: 'Companions outside games: write to each other, see who is by the fire, and ask them on a journey together.' })}</p>
      {!list && !error && <p className="muted">{tx({ pl: 'Wczytuję…', en: 'Loading…' })}</p>}
      {list && (
        <>
          {list.incoming.length > 0 && (
            <>
              <h3>{tx({ pl: 'Chcą być Twoimi Nakama', en: 'Want to be your Nakama' })}</h3>
              <div className="game-list">
                {list.incoming.map((r) => (
                  <div key={r.userId} className="game-row hot">
                    <span className="nakama-name">{r.name || tx({ pl: 'Wędrowiec', en: 'Wanderer' })}</span>
                    <button className="ghost small" onClick={() => act(() => api.nakamaRemove(r.userId))}>{tx({ pl: 'Odrzuć', en: 'Decline' })}</button>
                    <button className="primary small" onClick={() => act(() => api.nakamaAccept(r.userId))}>{tx({ pl: 'Przyjmij', en: 'Accept' })}</button>
                  </div>
                ))}
              </div>
            </>
          )}
          {week && <WeekCard week={week} />}
          <h3>{tx({ pl: 'Twoi Nakama', en: 'Your Nakama' })}</h3>
          {list.nakama.length === 0 && <p className="muted">{tx({ pl: 'Nie masz jeszcze Nakama. Podaj komuś swój kod albo wpisz jego.', en: 'No Nakama yet. Give someone your code or enter theirs.' })}</p>}
          <div className="game-list">
            {list.nakama.map((n) => (
              <div key={n.userId} className={`game-row ${n.unread ? 'hot' : ''}`}>
                <button className="game-open" onClick={() => onOpen(n)}>
                  <strong>
                    <span className={`presence ${n.active ? 'on' : ''}`} aria-hidden="true" />
                    {n.name || tx({ pl: 'Wędrowiec', en: 'Wanderer' })}
                    {n.unread > 0 && <span className="unread">{n.unread}</span>}
                  </strong>
                  <small>
                    {n.active ? tx({ pl: 'aktywny teraz', en: 'here now' }) : `${tx({ pl: 'ostatnio', en: 'last seen' })} ${ago(n.lastSeen)}`}
                    {' · '}{tx({ pl: `gier w toku: ${n.games}`, en: `games in play: ${n.games}` })}
                  </small>
                  {n.heroes.length > 0 && (
                    <small>{n.heroes.slice(0, 4).map((h) => `${h.name} (${tx({ pl: 'poz.', en: 'lvl' })} ${h.level}, ${tx(RACES[h.race as RaceId]?.name ?? { pl: h.race, en: h.race })}, ${tx(PROFESSIONS[h.profession as ProfessionId]?.name ?? { pl: h.profession, en: h.profession })})`).join(' · ')}</small>
                  )}
                </button>
              </div>
            ))}
          </div>
          {list.outgoing.length > 0 && (
            <p className="muted">
              {tx({ pl: 'Czekają na zgodę: ', en: 'Waiting for consent: ' })}
              {list.outgoing.map((o, i) => (
                <span key={o.userId}>{i > 0 && ', '}{o.name || '?'} <button className="ghost small" onClick={() => act(() => api.nakamaRemove(o.userId))}>{tx({ pl: 'cofnij', en: 'cancel' })}</button></span>
              ))}
            </p>
          )}
          <h3>{tx({ pl: 'Dodaj Nakama', en: 'Add a Nakama' })}</h3>
          <p>{tx({ pl: 'Twój kod: ', en: 'Your code: ' })}<strong className="invite-code inline">{list.code}</strong></p>
          <form className="row" onSubmit={(e) => { e.preventDefault(); void add({ name: who.trim() }); }}>
            <input className="name" maxLength={24} placeholder={tx({ pl: 'Imię gracza', en: 'Player name' })} aria-label={tx({ pl: 'Imię gracza do dodania', en: 'Name of the player to add' })} value={who} onChange={(e) => setWho(e.target.value)} />
            <button className="primary" disabled={!who.trim()}>{tx({ pl: 'Wyślij zaproszenie', en: 'Send invite' })}</button>
          </form>
          <p className="muted">{tx({ pl: 'Albo wpisz kod Nakama:', en: 'Or enter a Nakama code:' })}</p>
          <form className="row" onSubmit={(e) => { e.preventDefault(); void add({ code: code.trim().toUpperCase() }); }}>
            <input className="name code" maxLength={6} placeholder={tx({ pl: 'Kod Nakama', en: 'Nakama code' })} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
            <button className="primary" disabled={code.trim().length !== 6}>{tx({ pl: 'Poproś', en: 'Ask' })}</button>
          </form>
          {list.met.length > 0 && (
            <>
              <p className="muted">{tx({ pl: 'Gracze, których spotkałeś w grach:', en: 'Players you met in games:' })}</p>
              <div className="row wrap">
                {list.met.map((m) => <button key={m.userId} className="ghost small" onClick={() => void add({ userId: m.userId })}>+ {m.name || '?'}</button>)}
              </div>
            </>
          )}
        </>
      )}
      {note && <p className="muted">{note}</p>}
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <BackArrow onClick={onBack} />
      </div>
    </div>
  );
}

/**
 * Wyprawa tygodnia (Jacob, 2026-12-14): the Keys the player and their Nakama win this week. The goal is not fixed:
 * half of every Key moment in the week's Keys games (at least 3). The Keys' stories make the week's chapter.
 */
function WeekCard({ week }: { week: NakamaWeek }) {
  const { tx, locale } = useT();
  const day = (iso: string) => new Date(iso).toLocaleDateString(locale === 'pl' ? 'pl-PL' : 'en-GB', { day: 'numeric', month: 'long' });
  const last = new Date(new Date(week.end).getTime() - 1).toISOString();
  const name = (id: string) => week.board.find((b) => b.userId === id)?.name || tx({ pl: 'Wędrowiec', en: 'Wanderer' });
  const done = week.found >= week.goal;
  return (
    <section className="week-card">
      <h3>{tx({ pl: 'Wyprawa tygodnia', en: 'Expedition of the week' })} <small className="muted">{day(week.start)} – {day(last)}</small></h3>
      <p className="muted">{week.games
        ? tx({ pl: `Ty i Twoi Nakama: ${week.found} z ${week.goal} Kluczy. Cel to połowa chwil Kluczy z waszych gier w tym tygodniu (gier: ${week.games}).`, en: `You and your Nakama: ${week.found} of ${week.goal} Keys. The goal is half the Key moments of your games this week (games: ${week.games}).` })
        : tx({ pl: `Cel: ${week.goal} Klucze. Rośnie z każdą grą o Klucze, w którą zagracie w tym tygodniu.`, en: `Goal: ${week.goal} Keys. It grows with every Keys game you play this week.` })}</p>
      <span className="bar week-bar"><span style={{ width: `${Math.min(100, (week.found / week.goal) * 100)}%` }} /></span>
      {done && <p><b>{tx({ pl: 'Cel tygodnia osiągnięty!', en: 'The week\'s goal is reached!' })}</b></p>}
      {week.board.length > 1 && (
        <ol className="week-board">
          {week.board.map((b) => (
            <li key={b.userId} className={b.me ? 'me' : ''}>
              <b>{b.me ? tx({ pl: 'Ty', en: 'You' }) : b.name || tx({ pl: 'Wędrowiec', en: 'Wanderer' })}</b>
              <small>{tx({ pl: `Klucze: ${b.keys}`, en: `Keys: ${b.keys}` })}{b.duels ? tx({ pl: ` · wygrane pojedynki: ${b.duels}`, en: ` · duels won: ${b.duels}` }) : ''}</small>
            </li>
          ))}
        </ol>
      )}
      {week.keys.length > 0 && (
        <details className="key-chronicle">
          <summary>{tx({ pl: 'Rozdział tygodnia', en: 'Chapter of the week' })} ({week.keys.length})</summary>
          <ol>{week.keys.map((k, i) => {
            const key = KEY_BY_CARD[k.card];
            if (!key) return null;
            // The same Key won in another game: its story is told once.
            const told = week.keys.slice(0, i).some((x) => x.card === k.card);
            return <li key={`${k.card}-${i}`}><b>{tx(key.name)}</b> <small>{name(k.userId)}{k.duel ? tx({ pl: ' (odebrany w pojedynku)', en: ' (taken in a duel)' }) : ''}</small>{!told && <p>{tx(key.story)}</p>}</li>;
          })}</ol>
        </details>
      )}
    </section>
  );
}

export function NakamaChat({ me, friend, onBack, onNewGame, onJoin }: {
  me: Me;
  friend: { userId: string; name: string };
  onBack: () => void;
  onNewGame: () => void;
  onJoin: (code: string) => void;
}) {
  const { tx, locale } = useT();
  const [msgs, setMsgs] = useState<NakamaMessage[] | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sure, setSure] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  const load = useCallback(() => api.nakamaMessages(friend.userId).then((r) => { setMsgs(r.messages); setError(null); }, (e) => setError(errorText(e))), [friend.userId]);
  useEffect(() => { void load(); return channel.watch(friend.userId, () => void load()); }, [load, friend.userId]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs?.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      await api.nakamaSend(friend.userId, text);
      setText('');
      await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };
  const name = friend.name || tx({ pl: 'Wędrowiec', en: 'Wanderer' });
  const time = (iso: string) => new Date(iso).toLocaleString(locale, { weekday: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="panel nakama">
      <h2>{name}</h2>
      <button className="primary" onClick={onNewGame}>{tx({ pl: 'Zaproponuj wspólną grę', en: 'Suggest a game together' })}</button>
      <div className="chat" aria-live="polite">
        {msgs?.length === 0 && <p className="muted">{tx({ pl: 'Napisz pierwszy.', en: 'Write first.' })}</p>}
        {msgs?.map((m) => (
          <div key={m.id} className={`bubble ${m.from === me.id ? 'mine' : ''}`}>
            {m.kind === 'invite' ? (
              <>
                <strong>{m.from === me.id ? tx({ pl: 'Zaprosiłeś do gry', en: 'You asked to a game' }) : tx({ pl: 'Zaproszenie do wspólnej gry', en: 'An invitation to a game together' })}</strong>
                {m.from !== me.id && <button className="primary small" onClick={() => onJoin(m.body)}>{tx({ pl: 'Dołącz', en: 'Join' })}</button>}
              </>
            ) : <span>{m.body}</span>}
            <small>{time(m.at)}</small>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="row" onSubmit={send}>
        <input className="name" maxLength={500} placeholder={tx({ pl: 'Wiadomość', en: 'Message' })} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="primary" disabled={busy || !text.trim()}>{tx({ pl: 'Wyślij', en: 'Send' })}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <BackArrow onClick={onBack} />
        {sure ? (
          <span className="confirm">
            <small>{tx({ pl: 'Zakończyć więź Nakama?', en: 'End the Nakama bond?' })}</small>
            <button className="ghost small" onClick={() => setSure(false)}>{tx({ pl: 'Nie', en: 'No' })}</button>
            <button className="primary small" onClick={async () => { await api.nakamaRemove(friend.userId).catch(() => {}); onBack(); }}>{tx({ pl: 'Tak', en: 'Yes' })}</button>
          </span>
        ) : <button className="ghost small" onClick={() => setSure(true)}>{tx({ pl: 'Usuń z Nakama', en: 'Remove Nakama' })}</button>}
      </div>
    </div>
  );
}
