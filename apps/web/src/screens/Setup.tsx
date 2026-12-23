import { BackArrow } from '../BackArrow';
import { useState } from 'react';
import { DIFFICULTIES, MULTI_MODES, WIN_MODES, sizeForTiles, type Difficulty, type GameConfig, type WinMode } from '@hp/engine';
import { defaultMapChoice, MapSetupPanel, toMapSetup, type MapChoice } from './MapSetup';
import { useT, type UiKey } from '../i18n';
import type { LobbyOptions } from '../api';

export function SetupScreen({ onBack, onNext, multiplayer = false }: {
  onBack: () => void;
  onNext: (c: GameConfig, maxPlayers: number, lobby?: LobbyOptions) => void;
  multiplayer?: boolean;
}) {
  const { t, tx, locale } = useT();
  const [serverName, setServerName] = useState('');
  const [password, setPassword] = useState('');
  const [players, setPlayers] = useState(2);
  /** "Wspólna podróż" (Jacob, 2026-12-21): start as one party; only Nakama may join, and the server is not listed. */
  const [journey, setJourney] = useState(false);
  const [map, setMap] = useState<MapChoice>(defaultMapChoice);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [winMode, setWinMode] = useState<WinMode>(multiplayer ? 'keys' : 'exploration');

  return (
    <div className="panel">
      <h2>{multiplayer ? t('multiplayer') : t('newGame')}</h2>

      {multiplayer && (
        <>
          <h3>{tx({ pl: 'Serwer', en: 'Server' })}</h3>
          <label className="check">
            <input type="checkbox" checked={journey} onChange={(e) => setJourney(e.target.checked)} />{' '}
            {tx({ pl: 'Wspólna podróż: start od razu jako grupa, dołączyć mogą tylko Twoi Nakama', en: 'Shared journey: start as one party, only your Nakama can join' })}
          </label>
          {journey && <p className="muted">{tx({ pl: 'Wybierasz pierwszy kierunek na mapie, a pozostali głosują (12 h). Serwer nie pojawia się na publicznej liście; zaproś Nakama z ich czatu.', en: 'You pick the first way onto the map and the others vote (12 h). The server is not on the public list; invite your Nakama from their chat.' })}</p>}
          <p className="muted">{tx({ pl: 'Serwer jest widoczny publicznie. Hasło jest opcjonalne; kod zaproszenia wpuszcza bez hasła.', en: 'The server is listed publicly. A password is optional; the invite code lets friends in without it.' })}</p>
          <div className="row wrap">
            <input className="name" maxLength={40} placeholder={tx({ pl: 'Nazwa serwera', en: 'Server name' })} aria-label={tx({ pl: 'Nazwa serwera', en: 'Server name' })} value={serverName} onChange={(e) => setServerName(e.target.value)} />
            <input className="name" type="password" maxLength={40} autoComplete="off" placeholder={tx({ pl: 'Hasło (opcjonalnie)', en: 'Password (optional)' })} aria-label={tx({ pl: 'Hasło serwera', en: 'Server password' })} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <h3>{tx({ pl: 'Liczba graczy do startu', en: 'Players needed to start' })}</h3>
          <div className="choices">
            {[2, 3, 4].map((n) => (
              <Choice key={n} active={players === n} onClick={() => setPlayers(n)} title={`${n}`} />
            ))}
          </div>
        </>
      )}

      <MapSetupPanel value={map} onChange={setMap} />

      <h3>{t('difficulty')}</h3>
      <div className="choices">
        {(['easy', 'normal', 'hard', 'nightmare'] as Difficulty[]).map((d) => (
          <Choice key={d} active={difficulty === d} onClick={() => setDifficulty(d)} title={t(d)} className="diff" style={{ ['--diff' as string]: DIFF_COLOUR[d] }}>
            {diffNote(d, locale)}
          </Choice>
        ))}
      </div>

      <h3>{t('winMode')}</h3>
      <div className="choices">
        {(multiplayer ? MULTI_MODES.filter((m) => m !== 'keyHunt') : WIN_MODES).map((m) => {
          const keysTile = multiplayer && m === 'keys';
          const active = keysTile ? winMode === 'keys' || winMode === 'keyHunt' : winMode === m;
          return (
            <Choice key={m} active={active} onClick={() => setWinMode(m)} title={keysTile ? tx({ pl: 'Klucze', en: 'Keys' }) : t(m)}>
              {keysTile
                ? tx({ pl: 'Klucze kryją się w najważniejszych chwilach wyprawy: w spotkaniach, próbach i walkach. Nikt nie wie, która chwila okaże się Kluczem. Wybierz, czy zbieracie je razem, czy się ścigacie.', en: 'Keys hide in the greatest moments of the journey: meetings, trials and fights. No one knows which moment is a Key. Choose whether you gather them together or race.' })
                : t(`${m}Info` as UiKey)}
            </Choice>
          );
        })}
      </div>
      {multiplayer && (winMode === 'keys' || winMode === 'keyHunt') && (
        <div className="choices">
          <Choice active={winMode === 'keys'} onClick={() => setWinMode('keys')} title={tx({ pl: 'Razem', en: 'Together' })}>
            {tx({ pl: 'Wspólna wygrana: Ty i Twoi Nakama zbieracie co najmniej połowę Kluczy, nagroda dzieli się w drużynie. Obcy gracze to rywale i zbierają własne.', en: 'Shared win: you and your Nakama gather at least half of the Keys and split the reward. Strangers are rivals and gather their own.' })}
          </Choice>
          <Choice active={winMode === 'keyHunt'} onClick={() => setWinMode('keyHunt')} title={tx({ pl: 'Wyścig', en: 'Race' })}>
            {tx({ pl: 'Rywalizacja: wygrywa ten, kto zbierze najwięcej Kluczy.', en: 'Rivalry: whoever collects the most Keys wins.' })}
          </Choice>
        </div>
      )}

      <div className="actions">
        <BackArrow onClick={onBack} />
        <button className="primary" onClick={() => onNext({ size: sizeForTiles(map.tiles), map: toMapSetup(map), difficulty, winMode, multiplayer, ...(multiplayer && journey ? { journey: true } : {}) }, multiplayer ? players : 1, multiplayer ? { name: serverName.trim(), password } : undefined)}>
          {t('next')}
        </button>
      </div>
    </div>
  );
}

const DIFF_COLOUR: Record<Difficulty, string> = { easy: '#6ed08a', normal: '#7fb8ff', hard: '#ffb347', nightmare: '#ff5a5a' };

/** What each difficulty changes, read from the engine's own settings. */
function diffNote(d: Difficulty, locale: string) {
  const s = DIFFICULTIES[d];
  const pl = locale === 'pl';
  const parts = [
    s.testModifier ? `${pl ? 'testy' : 'tests'} ${s.testModifier > 0 ? '+' : ''}${s.testModifier}` : null,
    `${pl ? 'wrogowie' : 'foes'} ${Math.round(s.enemyVitality * 100)}% ${pl ? 'Żyw' : 'Vit'}`,
    `${pl ? 'start' : 'start'}: ${s.startFood} ${pl ? 'jedz.' : 'food'}`,
    `PD ×${s.xp}`,
  ];
  return parts.filter(Boolean).join(' · ');
}

export function Choice(props: { active: boolean; onClick: () => void; title: string; children?: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <button className={`choice ${props.className ?? ''} ${props.active ? 'active' : ''}`} style={props.style} aria-pressed={props.active} onClick={props.onClick}>
      <strong>{props.title}</strong>
      {props.children && <small>{props.children}</small>}
    </button>
  );
}
