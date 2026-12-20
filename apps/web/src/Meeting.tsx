import { useState } from 'react';
import { attackBlock, companionsHere, offersFor, type Action, type GameState, type Goods, type PlayerState } from '@hp/engine';
import { useT } from './i18n';
import { itemName } from './logText';

/** A line of the in-game chat as the server sends it. */
export interface ChatLine { id: string; from: string; body: string; at: string; cell: number }

/**
 * "Na tym fragmencie" (Jacob, 2026-12-11): when heroes stand on one fragment they can talk and trade.
 * Offers show at once; the one they are made to answers in their own turn. Light: no animation.
 */
export function MeetingPanel({ game, me, names, quiet, act, chat = [], onSay, nakama = [], onAddNakama }: {
  game: GameState;
  me: PlayerState;
  names: Record<string, string>;
  /** The player's own turn with nothing else waiting (no fight, no event). */
  quiet: boolean;
  act: (a: Action) => void;
  chat?: ChatLine[];
  onSay?: (body: string) => Promise<void>;
  /** Players in this game who are already the player's Nakama. */
  nakama?: string[];
  /** Asks a player met here to be Nakama (Jacob 2026-12-20). */
  onAddNakama?: (id: string) => Promise<void>;
}) {
  const { tx, locale } = useT();
  const here = companionsHere(game, me.id);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [trading, setTrading] = useState<string | null>(null);
  const [attacking, setAttacking] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState<string[]>([]);
  if (!here.length) return null;

  const who = (id: string) => {
    const p = game.players.find((x) => x.id === id);
    return names[id] ? `${names[id]} (${p?.character.name})` : p?.character.name ?? '?';
  };
  const goods = (g: Goods) => {
    const parts: string[] = [];
    if (g.gold) parts.push(`${g.gold} ${tx({ pl: 'zł.', en: 'gold' })}`);
    if (g.food) parts.push(`${g.food} ${tx({ pl: 'jedz.', en: 'food' })}`);
    for (const id of g.items ?? []) parts.push(itemName(id, locale));
    for (const [id, n] of Object.entries({ ...g.materials, ...g.herbs })) parts.push(`${n}× ${itemName(id, locale)}`);
    return parts.length ? parts.join(', ') : tx({ pl: 'nic', en: 'nothing' });
  };
  const incoming = offersFor(game, me.id);
  const outgoing = (game.offers ?? []).filter((o) => o.from === me.id);
  const lines = chat.filter((m) => m.cell === me.position).slice(-6);

  const say = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSay || !text.trim()) return;
    setBusy(true);
    try {
      await onSay(text);
      setText('');
    } finally {
      setBusy(false);
    }
  };

  const last = lines[lines.length - 1];
  const addable = onAddNakama ? here.filter((p) => !nakama.includes(p.id) && !asked.includes(p.id)) : [];
  const addNakama = async (id: string) => {
    try { await onAddNakama?.(id); } finally { setAsked((a) => [...a, id]); }
  };

  return (
    <section className="meeting" aria-label={tx({ pl: 'Na tym fragmencie', en: 'On this fragment' })}>
      <small className="meeting-kicker">{tx({ pl: 'Na tym fragmencie', en: 'On this fragment' })}</small>
      <b>{here.map((p) => who(p.id)).join(', ')}</b>

      {incoming.map((o) => (
        <div key={o.id} className="offer in">
          <span>{tx({ pl: `${who(o.from)} proponuje wymianę`, en: `${who(o.from)} offers a trade` })}</span>
          <small>{tx({ pl: 'Daje', en: 'Gives' })}: {goods(o.give)} · {tx({ pl: 'Chce', en: 'Wants' })}: {goods(o.want)}</small>
          {quiet ? (
            <span className="row">
              <button className="ghost small" onClick={() => act({ type: 'answerOffer', offer: o.id, accept: false })}>{tx({ pl: 'Odrzuć', en: 'Decline' })}</button>
              <button className="primary small" onClick={() => act({ type: 'answerOffer', offer: o.id, accept: true })}>{tx({ pl: 'Przyjmij', en: 'Accept' })}</button>
            </span>
          ) : <small className="muted">{tx({ pl: 'Odpowiesz w swojej turze.', en: 'You answer in your turn.' })}</small>}
        </div>
      ))}
      {outgoing.map((o) => (
        <div key={o.id} className="offer out">
          <small>{tx({ pl: `Twoja oferta dla ${who(o.to)}: dajesz ${goods(o.give)}, chcesz ${goods(o.want)}. Czeka na odpowiedź.`, en: `Your offer to ${who(o.to)}: you give ${goods(o.give)}, want ${goods(o.want)}. Waiting for an answer.` })}</small>
        </div>
      ))}

      {/* Only the newest line shows here so the frame never grows; the whole talk opens in its own window. */}
      {onSay && (
        <div className="meeting-chat">
          {last && <p className="meeting-last"><b>{last.from === me.id ? tx({ pl: 'Ty', en: 'You' }) : names[last.from] ?? '?'}:</b> {last.body}</p>}
          <span className="row">
            <button className="ghost small" onClick={() => setOpen(true)}>💬 {tx({ pl: 'Czat', en: 'Chat' })}{lines.length > 1 ? ` (${lines.length})` : ''}</button>
            {addable.map((p) => (
              <button key={`nk-${p.id}`} className="ghost small" onClick={() => void addNakama(p.id)}>＋ {tx({ pl: `Nakama: ${who(p.id)}`, en: `Nakama: ${who(p.id)}` })}</button>
            ))}
          </span>
          {here.filter((p) => asked.includes(p.id) && !nakama.includes(p.id)).map((p) => (
            <small key={`ak-${p.id}`} className="muted">{tx({ pl: `Zaproszenie do Nakama wysłane: ${who(p.id)}.`, en: `Nakama request sent: ${who(p.id)}.` })}</small>
          ))}
        </div>
      )}
      {open && onSay && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={tx({ pl: 'Czat', en: 'Chat' })}>
          <div className="card chat-window">
            <div className="card-head"><small>{tx({ pl: 'Na tym fragmencie', en: 'On this fragment' })}</small><h2>{here.map((p) => who(p.id)).join(', ')}</h2></div>
            <div className="chat-log">
              {lines.length === 0 && <p className="muted">{tx({ pl: 'Jeszcze cicho. Powiedz coś.', en: 'Quiet so far. Say something.' })}</p>}
              {chat.filter((m) => m.cell === me.position).slice(-50).map((m) => <p key={m.id}><b>{m.from === me.id ? tx({ pl: 'Ty', en: 'You' }) : names[m.from] ?? '?'}:</b> {m.body}</p>)}
            </div>
            <form className="row" onSubmit={say}>
              <input className="name" maxLength={300} autoFocus placeholder={tx({ pl: 'Powiedz coś', en: 'Say something' })} value={text} onChange={(e) => setText(e.target.value)} />
              <button className="primary small" disabled={busy || !text.trim()}>{tx({ pl: 'Powiedz', en: 'Say' })}</button>
            </form>
            <span className="row">
              {addable.map((p) => (
                <button key={`nkw-${p.id}`} className="ghost small" onClick={() => void addNakama(p.id)}>＋ {tx({ pl: `Dodaj do Nakama: ${who(p.id)}`, en: `Add to Nakama: ${who(p.id)}` })}</button>
              ))}
              <button className="ghost small" onClick={() => setOpen(false)}>{tx({ pl: 'Zamknij', en: 'Close' })}</button>
            </span>
          </div>
        </div>
      )}

      {quiet && !trading && here.map((p) => (
        <button key={p.id} className="ghost small" onClick={() => setTrading(p.id)}>⇄ {tx({ pl: `Wymiana z ${who(p.id)}`, en: `Trade with ${who(p.id)}` })}</button>
      ))}
      {/* "Zaatakuj gracza" (Jacob, 2026-12-12/15): in every multiplayer game; asked twice, it cannot be undone. */}
      {quiet && !trading && !attacking && here.filter((p) => !attackBlock(game, me, p.id)).map((p) => (
        <button key={`atk-${p.id}`} className="ghost small danger" onClick={() => setAttacking(p.id)}>⚔ {tx({ pl: `Zaatakuj: ${who(p.id)}`, en: `Attack ${who(p.id)}` })}</button>
      ))}
      {quiet && attacking && (
        <div className="offer attack-confirm">
          <span>{tx({ pl: `Zaatakować ${who(attacking)}?`, en: `Attack ${who(attacking)}?` })}</span>
          <small>{tx({ pl: 'Pojedynek na zmianę ruchów, 2 godziny na ruch. Zwycięzca zabiera całe złoto i jedną wybraną rzecz pokonanego, a także jego ostatni Klucz albo Kamień, jeśli go niesie. Pokonany budzi się w najbliższym bezpiecznym miejscu.', en: 'A duel in turns, 2 hours a move. The winner takes all gold and one chosen thing of the loser, and their last Key or the Stone if they carry it. The loser wakes at the nearest safe place.' })}</small>
          <span className="row">
            <button className="ghost small" onClick={() => setAttacking(null)}>{tx({ pl: 'Jednak nie', en: 'No' })}</button>
            <button className="primary small" onClick={() => { act({ type: 'attack', target: attacking }); setAttacking(null); }}>{tx({ pl: 'Atakuj', en: 'Attack' })}</button>
          </span>
        </div>
      )}
      {quiet && trading && (
        <TradeForm me={me} other={game.players.find((p) => p.id === trading)!} otherName={who(trading)}
          onCancel={() => setTrading(null)}
          onOffer={(give, want) => { act({ type: 'offer', to: trading, give, want }); setTrading(null); }} />
      )}
    </section>
  );
}

function TradeForm({ me, other, otherName, onOffer, onCancel }: {
  me: PlayerState;
  other: PlayerState;
  otherName: string;
  onOffer: (give: Goods, want: Goods) => void;
  onCancel: () => void;
}) {
  const { tx, locale } = useT();
  const [give, setGive] = useState<{ gold: number; food: number; items: number[] }>({ gold: 0, food: 0, items: [] });
  const [want, setWant] = useState<{ gold: number; food: number; items: number[] }>({ gold: 0, food: 0, items: [] });
  const pack = (g: typeof give, from: PlayerState): Goods => ({
    ...(g.gold ? { gold: g.gold } : {}),
    ...(g.food ? { food: g.food } : {}),
    ...(g.items.length ? { items: g.items.map((i) => from.inventory.items[i]!) } : {}),
  });
  const empty = !give.gold && !give.food && !give.items.length && !want.gold && !want.food && !want.items.length;
  const side = (label: string, g: typeof give, set: (g: typeof give) => void, owner: PlayerState) => (
    <fieldset className="trade-side">
      <legend>{label}</legend>
      <label>{tx({ pl: 'Złoto', en: 'Gold' })} <input type="number" min={0} max={owner.character.gold} value={g.gold} onChange={(e) => set({ ...g, gold: Math.max(0, Math.min(owner.character.gold, Number(e.target.value) || 0)) })} /></label>
      <label>{tx({ pl: 'Jedzenie', en: 'Food' })} <input type="number" min={0} max={owner.character.food} value={g.food} onChange={(e) => set({ ...g, food: Math.max(0, Math.min(owner.character.food, Number(e.target.value) || 0)) })} /></label>
      {owner.inventory.items.map((id, i) => (
        <label key={`${id}-${i}`} className="trade-item">
          <input type="checkbox" checked={g.items.includes(i)} onChange={(e) => set({ ...g, items: e.target.checked ? [...g.items, i] : g.items.filter((x) => x !== i) })} />
          {itemName(id, locale)}
        </label>
      ))}
    </fieldset>
  );
  return (
    <div className="trade-form">
      {side(tx({ pl: 'Dajesz', en: 'You give' }), give, setGive, me)}
      {side(tx({ pl: `Chcesz od ${otherName}`, en: `You want from ${otherName}` }), want, setWant, other)}
      <span className="row">
        <button className="ghost small" onClick={onCancel}>{tx({ pl: 'Anuluj', en: 'Cancel' })}</button>
        <button className="primary small" disabled={empty} onClick={() => onOffer(pack(give, me), pack(want, other))}>{tx({ pl: 'Zaproponuj', en: 'Offer' })}</button>
      </span>
    </div>
  );
}
