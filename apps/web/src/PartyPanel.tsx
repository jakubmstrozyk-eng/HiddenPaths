import { SIDES, entryCell, invitedBy, partyOf, planFor, type Action, type GameState, type PlayerState } from '@hp/engine';
import { OUTSIDE } from '@hp/engine';
import { EVENT_BY_ID, QUEST_BY_ID } from '@hp/content';
import { useT } from './i18n';

/**
 * "Wspólna podróż" (Jacob, 2026-12-21): the party of heroes who walk together. Invitations and votes are answered
 * in the hero's own turn; the way on is chosen by tapping a neighbouring fragment on the map. Light: no animation.
 */
export function PartyPanel({ game, me, names, quiet, actions, act }: {
  game: GameState;
  me: PlayerState;
  names: Record<string, string>;
  /** The player's own turn with nothing else waiting. */
  quiet: boolean;
  actions: Action[];
  act: (a: Action) => void;
}) {
  const { tx } = useT();
  const party = partyOf(game, me.id);
  const invite = invitedBy(game, me.id);
  const asks = actions.filter((a): a is Extract<Action, { type: 'partyInvite' }> => a.type === 'partyInvite');
  const lead = game.parties?.find((p) => p.members.includes(me.id) && p.invited.length > 0);
  if (!party && !invite && !asks.length && !lead) return null;

  const who = (id: string) => {
    const p = game.players.find((x) => x.id === id);
    return names[id] ? `${names[id]} (${p?.character.name})` : p?.character.name ?? '?';
  };
  const answer = invite && quiet;
  const open = planFor(game, me.id);
  const plan = party?.plan;

  /** Where a direction leads, in words: by the compass, from the party's fragment, or the side of the map to enter from. */
  const way = (from: number, to: number) => {
    if (from === OUTSIDE) {
      const side = SIDES.find((s) => entryCell(game.map, s) === to);
      return tx({ pl: `wejście od strony: ${side === 'N' ? 'północnej' : side === 'S' ? 'południowej' : side === 'W' ? 'zachodniej' : 'wschodniej'}`, en: `enter from the ${side === 'N' ? 'north' : side === 'S' ? 'south' : side === 'W' ? 'west' : 'east'}` });
    }
    const w = game.map.width;
    const dx = (to % w) - (from % w);
    const dy = Math.floor(to / w) - Math.floor(from / w);
    const ns = dy < 0 ? tx({ pl: 'północ', en: 'north' }) : dy > 0 ? tx({ pl: 'południe', en: 'south' }) : '';
    const ew = dx < 0 ? tx({ pl: 'zachód', en: 'west' }) : dx > 0 ? tx({ pl: 'wschód', en: 'east' }) : '';
    return tx({ pl: `na ${[ns, ew].filter(Boolean).join('-')}`, en: `to the ${[ns, ew].filter(Boolean).join('-')}` });
  };
  const planText = plan && (plan.kind === 'move'
    ? tx({ pl: `${who(plan.by)} proponuje: ${way(party!.cell, plan.to)}.`, en: `${who(plan.by)} proposes: ${way(party!.cell, plan.to)}.` })
    : plan.kind === 'camp'
      ? tx({ pl: `${who(plan.by)} proponuje rozbić tu obóz.`, en: `${who(plan.by)} proposes to camp here.` })
      : tx({ pl: `${who(plan.by)} proponuje zadanie: ${QUEST_BY_ID[plan.quest ?? '']?.title.pl ?? '?'}.`, en: `${who(plan.by)} proposes the quest: ${QUEST_BY_ID[plan.quest ?? '']?.title.en ?? '?'}.` }));
  const waiting = plan ? party!.members.filter((id) => !plan.yes.includes(id)).map(who).join(', ') : '';
  const holder = party?.holder ? game.players.find((p) => p.id === party.holder) : undefined;
  const cardOf = holder?.pendingEvent ?? party?.card;
  const camp = actions.find((a) => a.type === 'partyCamp');

  return (
    <section className="meeting party" aria-label={tx({ pl: 'Wspólna podróż', en: 'Travelling together' })}>
      <small className="meeting-kicker">{tx({ pl: 'Wspólna podróż', en: 'Travelling together' })}</small>
      {party && <b>{party.members.map(who).join(', ')}</b>}

      {invite && (
        <div className="offer in">
          <span>{tx({ pl: `${who(invite.leader)} zaprasza Cię do wspólnej podróży.`, en: `${who(invite.leader)} invites you to travel together.` })}</span>
          {answer ? (
            <span className="row">
              <button className="ghost small" onClick={() => act({ type: 'partyAnswer', accept: false })}>{tx({ pl: 'Odmawiam', en: 'No' })}</button>
              <button className="primary small" onClick={() => act({ type: 'partyAnswer', accept: true })}>{tx({ pl: 'Idę z wami', en: 'I join' })}</button>
            </span>
          ) : <small className="muted">{tx({ pl: 'Odpowiesz w swojej turze (brak odpowiedzi = nie).', en: 'Answer in your turn (no answer = no).' })}</small>}
        </div>
      )}
      {lead && !party && <small className="muted">{tx({ pl: `Czekasz na odpowiedź: ${lead.invited.map(who).join(', ')}.`, en: `Waiting for: ${lead.invited.map(who).join(', ')}.` })}</small>}
      {party && party.invited.length > 0 && <small className="muted">{tx({ pl: `Zaproszeni, bez odpowiedzi: ${party.invited.map(who).join(', ')}.`, en: `Invited, no answer yet: ${party.invited.map(who).join(', ')}.` })}</small>}

      {plan && (
        <div className="offer in">
          <span>{planText}</span>
          {open && quiet ? (
            <span className="row">
              <button className="primary small" onClick={() => act({ type: 'partyVote', yes: true })}>{tx({ pl: 'Tak', en: 'Yes' })}</button>
              {plan.kind !== 'move' && <button className="ghost small" onClick={() => act({ type: 'partyVote', yes: false })}>{tx({ pl: 'Nie', en: 'No' })}</button>}
              {plan.kind === 'move' && actions.some((a) => a.type === 'partyVote' && !a.yes) && (
                <small className="muted">{tx({ pl: 'Nie? Dotknij na mapie innego kierunku.', en: 'No? Tap another way on the map.' })}</small>
              )}
            </span>
          ) : <small className="muted">{open ? tx({ pl: 'Odpowiesz w swojej turze (brak odpowiedzi = tak).', en: 'Answer in your turn (no answer = yes).' }) : tx({ pl: `Czekamy na: ${waiting}.`, en: `Waiting for: ${waiting}.` })}</small>}
        </div>
      )}

      {party && cardOf && (
        <small className="muted">
          {tx({ pl: `Wspólna karta wydarzenia: „${EVENT_BY_ID[cardOf.card]?.title.pl ?? '?'}”. ${holder ? `${who(holder.id)} wybiera dla wszystkich.` : 'Pierwszy w swojej turze wybiera dla wszystkich.'}`,
                en: `Shared event card: "${EVENT_BY_ID[cardOf.card]?.title.en ?? '?'}". ${holder ? `${who(holder.id)} chooses for everyone.` : 'Whoever acts first chooses for everyone.'}` })}
        </small>
      )}
      {party && !plan && !party.invited.length && quiet && !me.pendingEvent && (
        <small className="muted">{party.leader === me.id
          ? tx({ pl: 'Wybierz kierunek: dotknij sąsiedniego fragmentu. Reszta głosuje (12 h).', en: 'Pick a way: tap a neighbouring fragment. The others vote (12 h).' })
          : tx({ pl: `Kierunek wybiera ${who(party.leader)}.`, en: `${who(party.leader)} picks the way.` })}</small>
      )}

      {quiet && (
        <span className="row">
          {asks.map((a) => (
            <button key={a.to.join('+')} className="ghost small" onClick={() => act(a)}>
              {a.to.length > 1 ? tx({ pl: 'Zaproś wszystkich do wspólnej podróży', en: 'Invite everyone to travel together' }) : tx({ pl: `Zaproś do podróży: ${who(a.to[0]!)}`, en: `Invite to travel: ${who(a.to[0]!)}` })}
            </button>
          ))}
          {camp && <button className="ghost small" onClick={() => act(camp)}>⛺ {tx({ pl: 'Zaproponuj wspólny obóz', en: 'Propose a shared camp' })}</button>}
          {party && <button className="ghost small" onClick={() => act({ type: 'partyLeave' })}>{tx({ pl: 'Opuść grupę', en: 'Leave the party' })}</button>}
        </span>
      )}
    </section>
  );
}
