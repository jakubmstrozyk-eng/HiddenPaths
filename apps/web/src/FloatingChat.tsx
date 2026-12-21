import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { companionsHere, type GameState, type PlayerState } from '@hp/engine';
import { useT } from './i18n';
import { HeroArt } from './HeroArt';
import type { ChatLine } from './Meeting';

/** A chat line with who heard it; `to` has one name for a private line. */
export type HeardLine = ChatLine & { to?: string[] };

/** Where the bubble sits: the side it clings to and its height as a share of the screen. */
export interface BubbleSpot { side: 'left' | 'right'; y: number }
const DEFAULT_SPOT: BubbleSpot = { side: 'right', y: 0.55 };
const HOLD_MS = 450;
const SIZE = 52;

/** The lines that belong to one tab: a private talk with one hero, or the open talk of everyone here. */
export function linesFor(chat: HeardLine[], cell: number, meId: string, tab: string, hereCount: number): HeardLine[] {
  const here = chat.filter((m) => m.cell === cell);
  if (tab === 'all') return here.filter((m) => (m.to?.length ?? 0) >= 2 || hereCount < 2);
  return here.filter((m) => (m.to?.length ?? 0) === 1 && hereCount >= 2 && ((m.from === tab && m.to![0] === meId) || (m.from === meId && m.to![0] === tab)));
}

function loadSpot(key: string): BubbleSpot {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null') as BubbleSpot | null;
    if (raw && (raw.side === 'left' || raw.side === 'right') && typeof raw.y === 'number') return { side: raw.side, y: Math.min(0.9, Math.max(0.1, raw.y)) };
  } catch { /* ignore */ }
  return DEFAULT_SPOT;
}

/**
 * The chat as a floating bubble (Jacob, 2026-12-21): clings to the right edge, hold it to drag it to any side
 * and height, shows the unread count (and the sender's face), opens a panel with the hero(es) on this fragment.
 * Light on purpose: no animation, one fixed element.
 */
export function FloatingChat({ game, me, names, chat, onSay, gameKey, open, setOpen }: {
  game: GameState;
  me: PlayerState;
  names: Record<string, string>;
  chat: HeardLine[];
  onSay: (body: string, to?: string) => Promise<void>;
  gameKey: string;
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const { tx } = useT();
  const here = companionsHere(game, me.id);
  const spotKey = 'hp-chat-spot';
  const seenKey = `hp-chat-seen-${gameKey}`;
  const [spot, setSpot] = useState<BubbleSpot>(() => loadSpot(spotKey));
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [tab, setTab] = useState('all');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState<string>(() => { try { return localStorage.getItem(seenKey) ?? ''; } catch { return ''; } });
  const hold = useRef<{ timer: number; id: number; moved: boolean; live: boolean } | null>(null);

  const people = here.map((p) => p.id);
  const activeTab = tab === 'all' || people.includes(tab) ? tab : 'all';
  const lines = useMemo(() => linesFor(chat, me.position, me.id, activeTab, here.length), [chat, me.position, me.id, activeTab, here.length]);
  const mine = chat.filter((m) => m.cell === me.position && m.from !== me.id);
  const unreadFor = (t: string) => linesFor(chat, me.position, me.id, t, here.length).filter((m) => m.from !== me.id && m.at > seen).length;
  const unread = mine.filter((m) => m.at > seen).length;
  const lastUnread = [...mine].reverse().find((m) => m.at > seen);
  const sender = lastUnread ? game.players.find((p) => p.id === lastUnread.from) : undefined;

  // Reading the open tab marks it read.
  useEffect(() => {
    if (!open || !lines.length) return;
    const newest = lines[lines.length - 1]!.at;
    if (newest > seen) { setSeen(newest); try { localStorage.setItem(seenKey, newest); } catch { /* ignore */ } }
  }, [open, lines, seen, seenKey]);
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [open, lines.length, activeTab]);

  if (!here.length) return null;

  const nameOf = (id: string) => names[id] ?? game.players.find((p) => p.id === id)?.character.name ?? '?';
  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    const h = { timer: 0, id: e.pointerId, moved: false, live: false };
    h.timer = window.setTimeout(() => { h.live = true; setDrag({ x: e.clientX, y: e.clientY }); navigator.vibrate?.(15); }, HOLD_MS);
    hold.current = h;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e: React.PointerEvent<HTMLButtonElement>) => {
    const h = hold.current;
    if (!h) return;
    if (h.live) setDrag({ x: e.clientX, y: e.clientY });
  };
  const up = (e: React.PointerEvent<HTMLButtonElement>) => {
    const h = hold.current;
    hold.current = null;
    if (!h) return;
    window.clearTimeout(h.timer);
    if (h.live) {
      const next: BubbleSpot = { side: e.clientX < window.innerWidth / 2 ? 'left' : 'right', y: Math.min(0.9, Math.max(0.1, e.clientY / window.innerHeight)) };
      setSpot(next);
      setDrag(null);
      try { localStorage.setItem(spotKey, JSON.stringify(next)); } catch { /* ignore */ }
    } else {
      setOpen(!open);
    }
  };
  const cancel = () => { if (hold.current) window.clearTimeout(hold.current.timer); hold.current = null; setDrag(null); };

  const style: React.CSSProperties = drag
    ? { left: drag.x - SIZE / 2, top: drag.y - SIZE / 2 }
    : { [spot.side]: 8, top: `calc(${spot.y * 100}dvh - ${SIZE / 2}px)` };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      await onSay(text, activeTab === 'all' ? undefined : activeTab);
      setText('');
    } finally { setBusy(false); }
  };
  const label = tx({ pl: 'Czat', en: 'Chat' });

  return createPortal(
    <>
      <button
        className={`chat-bubble ${drag ? 'dragging' : ''}`}
        style={style}
        aria-label={`${label}${unread ? ` (${unread})` : ''}`}
        title={tx({ pl: 'Czat: dotknij, przytrzymaj by przesunąć', en: 'Chat: tap, hold to move' })}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
        onContextMenu={(e) => e.preventDefault()}
      >
        {sender ? <HeroArt race={sender.character.race} profession={sender.character.profession} look={sender.character.look} size={34} /> : <span aria-hidden="true">💬</span>}
        {unread > 0 && <span className="chat-badge">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className={`chat-sheet ${spot.side}`} role="dialog" aria-label={label}>
          <div className="chat-tabs" role="tablist">
            {here.length > 1 && (
              <button role="tab" aria-selected={activeTab === 'all'} className={activeTab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>
                {tx({ pl: 'Wszyscy', en: 'All' })}{unreadFor('all') ? ` (${unreadFor('all')})` : ''}
              </button>
            )}
            {here.map((p) => (
              <button key={p.id} role="tab" aria-selected={activeTab === p.id || here.length === 1} className={activeTab === p.id || here.length === 1 ? 'on' : ''} onClick={() => setTab(here.length === 1 ? 'all' : p.id)}>
                {nameOf(p.id)}{unreadFor(here.length === 1 ? 'all' : p.id) ? ` (${unreadFor(here.length === 1 ? 'all' : p.id)})` : ''}
              </button>
            ))}
            <button className="ghost small chat-close" aria-label={tx({ pl: 'Zamknij czat', en: 'Close chat' })} onClick={() => setOpen(false)}>×</button>
          </div>
          <div className="chat-log" ref={logRef}>
            {lines.length === 0 && <p className="muted">{tx({ pl: 'Jeszcze cicho. Powiedz coś.', en: 'Quiet so far. Say something.' })}</p>}
            {lines.slice(-50).map((m) => <p key={m.id}><b>{m.from === me.id ? tx({ pl: 'Ty', en: 'You' }) : nameOf(m.from)}:</b> {m.body}</p>)}
          </div>
          <form className="row" onSubmit={send}>
            <input className="name" maxLength={300} placeholder={tx({ pl: 'Powiedz coś', en: 'Say something' })} value={text} onChange={(e) => setText(e.target.value)} />
            <button className="primary small" disabled={busy || !text.trim()}>{tx({ pl: 'Wyślij', en: 'Send' })}</button>
          </form>
        </div>
      )}
    </>,
    document.body,
  );
}
