import { BackArrow } from '../BackArrow';
import { useT } from '../i18n';
import { setSetting, useSettings, type Settings } from '../settings';

/** Sound, vibration and calm mode: small switches saved on this device. */
export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { tx } = useT();
  const s = useSettings();
  const rows: { key: keyof Settings; name: string; note: string }[] = [
    { key: 'sound', name: tx({ pl: 'Dźwięk', en: 'Sound' }), note: tx({ pl: 'Stuk kości i inne krótkie dźwięki.', en: 'Dice clatter and other short sounds.' }) },
    { key: 'vibration', name: tx({ pl: 'Wibracje', en: 'Vibration' }), note: tx({ pl: 'Drgnięcie telefonu przy rzucie i trafieniu.', en: 'A buzz of the phone on throws and hits.' }) },
    { key: 'notices', name: tx({ pl: 'Powiadomienia w grze', en: 'In-game notices' }), note: tx({ pl: 'Gdy gra online jest w tle: wibracja, krótki dźwięk, miganie karty i komunikat po powrocie (Twój ruch, spotkanie, wymiana, Klucz).', en: 'While an online game waits in the background: a buzz, a short sound, a flashing tab and a banner when you are back (your move, a meeting, a trade, a Key).' }) },
    { key: 'calm', name: tx({ pl: 'Mniej animacji', en: 'Fewer animations' }), note: tx({ pl: 'Wyłącza ozdobne ruchy: lżej dla baterii.', en: 'Turns off decorative motion: lighter on the battery.' }) },
  ];
  return (
    <div className="panel">
      <h2>{tx({ pl: 'Ustawienia', en: 'Settings' })}</h2>
      <ul className="settings-list">
        {rows.map((r) => (
          <li key={r.key}>
            <label>
              <input type="checkbox" checked={s[r.key]} onChange={(e) => setSetting(r.key, e.target.checked)} />
              <span><b>{r.name}</b><small>{r.note}</small></span>
            </label>
          </li>
        ))}
      </ul>
      <div className="actions"><BackArrow onClick={onBack} /></div>
    </div>
  );
}
