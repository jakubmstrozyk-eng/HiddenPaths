import { useEffect } from 'react';
import { motion } from 'motion/react';
import { playSfx } from './sfx';
import { LEVEL_UP } from '@hp/engine';
import { useT } from './i18n';

/**
 * A level is the best moment of a game (Jacob, 2026-12-09): a short banner naming what the new level gives. One
 * spring-in and nothing that keeps running. It does not block play, so the card choice below it still works.
 */
export function LevelUpBanner({ level, newCards, onDone }: { level: number; newCards: boolean; onDone: () => void }) {
  const { tx } = useT();
  useEffect(() => playSfx('level'), []);
  const stamina = (LEVEL_UP.staminaAt as number[]).includes(level);
  return (
    <motion.div className="levelup" role="status" aria-live="polite" onClick={onDone}
      initial={{ opacity: 0, y: -16, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
      <small>{tx({ pl: 'Nowy poziom!', en: 'Level up!' })}</small>
      <b className="levelup-num">{level}</b>
      <ul>
        <li>{tx({ pl: `+${LEVEL_UP.points} punktów cech do rozdania`, en: `+${LEVEL_UP.points} attribute points to spend` })}</li>
        <li>{tx({ pl: `+${LEVEL_UP.vitality} Żywotności`, en: `+${LEVEL_UP.vitality} Vitality` })}</li>
        {stamina && <li>{tx({ pl: '+1 Wytrzymałości', en: '+1 Stamina' })}</li>}
        {newCards && <li>{tx({ pl: 'Nowe karty umiejętności do wyboru', en: 'New skill cards to choose from' })}</li>}
      </ul>
      <button className="primary small" onClick={(e) => { e.stopPropagation(); onDone(); }}>OK</button>
    </motion.div>
  );
}
