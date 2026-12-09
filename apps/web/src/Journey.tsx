import { BADGES } from '@hp/content';
import { LEVEL_XP, careerOf, careerProgress, type PlayerState } from '@hp/engine';
import { MISSIONS } from '@hp/content';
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
      {goal && mission && <p className="card-text">{tx({ pl: 'Następny cel', en: 'Next goal' })}: <b>{tx(mission.name)}</b> {goal.count}/{goal.target}</p>}
      {stirring > 0 && <p className="card-text">{tx({ pl: 'Coś się budzi… Jakaś odznaka jest już blisko.', en: 'Something stirs… a badge is close.' })}</p>}
    </section>
  );
}
