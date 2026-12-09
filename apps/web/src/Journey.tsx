import { BADGES } from '@hp/content';
import { LEVEL_XP, careerOf, careerProgress, type PlayerState } from '@hp/engine';
import { MISSIONS } from '@hp/content';
import { useState } from 'react';
import { useT } from './i18n';

/** How close a badge must be, as a share of its count, before the journey says something stirs. */
const NEAR = 0.6;

/**
 * "Twoja droga": after a finished game, where the hero stands (Jacob, 2026-12-09). The level bar, the nearest career
 * goal and a hint that badges are close, without saying what they are for.
 */
export function Journey({ me }: { me: PlayerState }) {
  const { tx } = useT();
  const c = me.character;
  const from = LEVEL_XP[c.level] ?? 0;
  const to = LEVEL_XP[c.level + 1];
  const share = to === undefined ? 1 : Math.min(1, Math.max(0, (c.xp - from) / (to - from)));
  const goal = careerProgress([careerOf(me)]).filter((p) => !p.done).sort((a, b) => b.count / b.target - a.count / a.target)[0];
  const mission = goal ? MISSIONS.find((m) => m.id === goal.id) : undefined;
  const b = me.badges;
  const stirring = b
    ? BADGES.filter((x) => {
        if (b.had.includes(x.id) || b.got.includes(x.id)) return false;
        const have = (b.base[x.deed] ?? 0) + (b.deeds[x.deed] ?? 0);
        return x.at > 1 && have >= x.at * NEAR && have < x.at;
      }).length
    : 0;
  return (
    <section className="journey" aria-label={tx({ pl: 'Twoja droga', en: 'Your journey' })}>
      <h3>{tx({ pl: 'Twoja droga', en: 'Your journey' })}</h3>
      <span className="hero-level" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}
        aria-label={to === undefined ? tx({ pl: `Poziom ${c.level}, najwyższy`, en: `Level ${c.level}, the top` }) : tx({ pl: `Poziom ${c.level}, ${Math.round(share * 100)}% drogi do ${c.level + 1}`, en: `Level ${c.level}, ${Math.round(share * 100)}% of the way to ${c.level + 1}` })}>
        <span className="hero-level-chip"><small>{tx({ pl: 'Poziom', en: 'Level' })}</small><b>{c.level}</b></span>
        <span className="xp-track" aria-hidden="true"><span style={{ width: `${share * 100}%` }} /></span>
        {to !== undefined && <span className="hero-level-next" aria-hidden="true">{c.level + 1}</span>}
      </span>
      {goal && mission && <p className="card-text">{tx({ pl: 'Następny cel', en: 'Next goal' })}: <b>{tx(mission.name)}</b> {goal.count}/{goal.target} <CareerGoalHelp /></p>}
      {stirring > 0 && <p className="card-text">{tx({ pl: 'Coś się budzi… Jakaś odznaka jest już blisko.', en: 'Something stirs… a badge is close.' })}</p>}
    </section>
  );
}

/**
 * A small "?" that explains what a career goal is. A tap opens the note, so it works on a phone, where a hover
 * tooltip does not (Jacob, 2026-12-09).
 */
export function CareerGoalHelp() {
  const { tx } = useT();
  const [open, setOpen] = useState(false);
  const text = tx({
    pl: 'Cele kariery to pięć stałych celów na całe życie bohatera (np. 70 w cesze, 20 użyć kart profesji, 5. poziom). Liczą się same, we wszystkich jego grach. Nagrodą jest tytuł i odznaka, bez wpływu na grę.',
    en: 'Career goals are five lifelong goals of a hero (e.g. 70 in an attribute, 20 profession cards used, level 5). They count by themselves across all of its games. The reward is a title and a badge, with no effect on play.',
  });
  return (
    <span className="goal-help">
      <button type="button" className="goal-help-btn" aria-expanded={open} aria-label={tx({ pl: 'Co to jest cel kariery?', en: 'What is a career goal?' })} title={text} onClick={(e) => { e.stopPropagation(); setOpen(!open); }}>?</button>
      {open && <span className="goal-help-text" role="note">{text}</span>}
    </span>
  );
}
