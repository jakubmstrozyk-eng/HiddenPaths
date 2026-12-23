import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Text } from '@hp/content';
import { storage } from './storage';
import { useT } from './i18n';
import { Icon, type IconName } from './Icons';
import { HeroArt } from './HeroArt';
import { WorldMap } from './WorldMap';

/**
 * Help sliders for newcomers (Jacob, 2026-12-23): a first-visit welcome deck (also behind the "?" in the main menu)
 * and a first-game deck of the basic rules (also behind the "?" in the game's top bar). Lightweight on purpose:
 * still vector pictures, no running animation.
 */
export type HelpDeck = 'welcome' | 'game';

const KEYS: Record<HelpDeck, string> = { welcome: 'hidden-paths.help.welcome', game: 'hidden-paths.help.game' };

export function helpSeen(deck: HelpDeck): boolean {
  try {
    return storage.getItem(KEYS[deck]) === '1';
  } catch {
    return true;
  }
}

function markSeen(deck: HelpDeck) {
  try {
    storage.setItem(KEYS[deck], '1');
  } catch {
    /* storage can be unavailable */
  }
}

interface Slide {
  title: Text;
  text: Text;
  /** Extra lines under the text. */
  points?: Text[];
  art: () => ReactNode;
}

const Frame = ({ children }: { children: ReactNode }) => <div className="help-art">{children}</div>;

const Stars = () => (
  <svg className="help-stars" viewBox="0 0 200 100" aria-hidden="true">
    {[[20, 18], [48, 70], [90, 12], [130, 80], [170, 25], [186, 62], [66, 40], [150, 48], [108, 54]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1} fill="#fff" opacity={0.35 + (i % 4) * 0.15} />
    ))}
  </svg>
);

const IconRow = ({ names, size = 34 }: { names: IconName[]; size?: number }) => (
  <div className="help-icons">
    {names.map((n) => <span key={n}><Icon name={n} size={size} /></span>)}
  </div>
);

const WELCOME: Slide[] = [
  {
    title: { pl: 'Witaj, wędrowcze', en: 'Welcome, wanderer' },
    text: {
      pl: 'Masz okazję przetestować grę RPG, w której wcielisz się w swojego bohatera i wyruszysz, by odkrywać nieznane. Każdy krok może odsłonić nowe miejsce, spotkanie albo niebezpieczeństwo.',
      en: 'You can test an RPG in which you play your own hero and set out to discover the unknown. Every step may reveal a new place, a meeting or a danger.',
    },
    art: () => (
      <Frame>
        <Stars />
        <div className="help-hero"><HeroArt race="humans" profession="warrior" size={120} /></div>
      </Frame>
    ),
  },
  {
    title: { pl: 'Sam albo z innymi', en: 'Alone or together' },
    text: {
      pl: 'Możesz grać samotnie albo w trybie wieloosobowym. W obu rozgrywka jest turowa: gracze ruszają się na zmianę, każdy w swojej kolejce.',
      en: 'Play alone or in multiplayer. Both are turn-based: players move one after another, each in their own turn.',
    },
    art: () => (
      <Frame>
        <div className="help-pair">
          <HeroArt race="humans" profession="warrior" size={96} />
          <svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13l-3-3M20 15H7l3 3" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <HeroArt race="myrmids" profession="diver" size={96} facing={-1} />
        </div>
      </Frame>
    ),
  },
  {
    title: { pl: 'Świat pogrążony w chaosie', en: 'A world sunk in chaos' },
    text: {
      pl: 'Do wyboru jest 6 ras i 12 profesji. Ich ziemie otacza ciemna materia, a świat chwieje się w chaosie. Ty wybierasz, kim będziesz.',
      en: 'There are 6 races and 12 professions to choose from. Their lands are ringed by dark matter and the world reels in chaos. You decide who you become.',
    },
    art: () => (
      <Frame>
        <div className="help-map"><WorldMap focus={null} onFocus={() => {}} /></div>
      </Frame>
    ),
  },
  {
    title: { pl: 'Zagadki i rozwój', en: 'Riddles and growth' },
    text: {
      pl: 'W grze czeka mnóstwo zagadek. Rozwiązując je, Twoja postać rośnie w siłę: odnajduje wyjątkowe przedmioty i zdobywa nowe zdolności, które zostają z nią na kolejne wyprawy.',
      en: 'The game is full of riddles. By solving them your character grows: it finds unique items and learns new abilities that stay with it on later journeys.',
    },
    art: () => (
      <Frame>
        <IconRow names={['cards', 'sword', 'shield', 'bag', 'xp']} size={38} />
      </Frame>
    ),
  },
  {
    title: { pl: 'Od czego zacząć', en: 'Where to begin' },
    text: {
      pl: 'Zacznij od stworzenia nowego bohatera w zakładce „Bohaterowie”. Potem możesz rozpocząć swoją pierwszą grę albo poszukać innych Nakama w trybie wieloosobowym.',
      en: 'Begin by creating a new hero in "Heroes". Then you can start your first game or look for fellow Nakama in multiplayer.',
    },
    points: [
      { pl: '1. Stwórz bohatera', en: '1. Create a hero' },
      { pl: '2. Zacznij pierwszą grę albo znajdź Nakama', en: '2. Start your first game or find Nakama' },
    ],
    art: () => (
      <Frame>
        <div className="help-pair">
          <HeroArt race="humans" profession="warrior" size={96} />
          <IconRow names={['map']} size={44} />
        </div>
      </Frame>
    ),
  },
];

const GAME: Slide[] = [
  {
    title: { pl: 'Twoje statystyki', en: 'Your stats' },
    text: {
      pl: 'Szybkość to ile kroków zrobisz w turze. Wytrzymałość zużywasz na działania. Żywotność to Twoje zdrowie, a gdy spadnie do zera, giniesz. Jedzenie chroni przed głodem, a PD (punkty doświadczenia) dają kolejne poziomy.',
      en: 'Speed is how far you can walk in a turn. Stamina is spent on actions. Vitality is your health, and at zero you die. Food keeps hunger away, and XP raises your level.',
    },
    points: [{ pl: 'Cechy (Siła, Zręczność, Inteligencja, Charyzma, Siła Woli, Walka) mówią, w czym jesteś dobry.', en: 'Attributes (Strength, Dexterity, Intelligence, Charisma, Willpower, Combat) tell what you are good at.' }],
    art: () => (
      <Frame>
        <IconRow names={['speed', 'stamina', 'vitality', 'food', 'xp']} />
      </Frame>
    ),
  },
  {
    title: { pl: 'Tury i ruch', en: 'Turns and moving' },
    text: {
      pl: 'Gra jest turowa. W swojej turze dotykasz sąsiedniego fragmentu mapy, by tam pójść; krok kosztuje Szybkość i Wytrzymałość. Gdy nie możesz lub nie chcesz iść dalej, rozbijasz obóz albo kończysz turę, a nowa tura przywraca siły.',
      en: 'The game is turn-based. In your turn tap a neighbouring map fragment to go there; a step costs Speed and Stamina. When you cannot or do not want to go on, camp or end the turn, and a new turn restores your strength.',
    },
    art: () => (
      <Frame>
        <svg viewBox="0 0 220 110" className="help-svg" aria-hidden="true">
          {[[60, 30], [110, 30], [160, 30], [60, 80], [110, 80], [160, 80]].map(([x, y], i) => (
            <rect key={i} x={x! - 22} y={y! - 22} width="44" height="44" rx="5" fill={i === 1 ? '#fff' : 'none'} fillOpacity="0.14" stroke="#fff" strokeOpacity={i === 1 ? 0.9 : 0.4} strokeWidth="1.5" strokeDasharray={i === 4 ? '0' : '3 3'} />
          ))}
          <circle cx="110" cy="80" r="9" fill="#ffd34d" />
          <path d="M110 66 V50" stroke="#fff" strokeWidth="2" strokeLinecap="round" markerEnd="url(#a)" />
          <path d="M104 54 L110 46 L116 54" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Frame>
    ),
  },
  {
    title: { pl: 'Rzuty kośćmi', en: 'Dice rolls' },
    text: {
      pl: 'Gdy próbujesz czegoś niepewnego, na przykład polowania, przekonywania albo walki, rzucasz kośćmi. Im wyższa cecha, tym większa szansa, że wynik zmieści się w celu. Zielony pasek pokazuje, co jest sukcesem.',
      en: 'When you try something uncertain, like hunting, persuading or fighting, you throw dice. The higher the attribute, the better the chance the result fits the target. The green bar shows what counts as success.',
    },
    art: () => (
      <Frame>
        <svg viewBox="0 0 220 110" className="help-svg" aria-hidden="true">
          <g fill="#fff" stroke="#000" strokeWidth="1.5">
            <rect x="52" y="22" width="48" height="48" rx="8" transform="rotate(-10 76 46)" />
            <rect x="116" y="30" width="48" height="48" rx="8" transform="rotate(8 140 54)" />
          </g>
          <g fill="#000">
            {[[64, 34], [88, 34], [64, 58], [88, 58], [76, 46]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" transform="rotate(-10 76 46)" />)}
            {[[130, 42], [150, 66], [140, 54]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" transform="rotate(8 140 54)" />)}
          </g>
          <rect x="30" y="92" width="160" height="8" rx="4" fill="#c0392b" />
          <rect x="30" y="92" width="100" height="8" rx="4" fill="#3fa564" />
        </svg>
      </Frame>
    ),
  },
  {
    title: { pl: 'Nieznane przed Tobą', en: 'The unknown ahead' },
    text: {
      pl: 'Mapa odkrywa się w miarę marszu. Nigdy nie wiesz, na co trafisz: ani jaki będzie teren (las, góry, bagno), ani jakie zdarzenie Cię spotka. Może to być skarb, spotkanie, zagadka albo walka.',
      en: 'The map unveils as you walk. You never know what you will meet: neither the terrain (forest, mountains, swamp) nor the event waiting there. It may be treasure, a meeting, a riddle or a fight.',
    },
    art: () => (
      <Frame>
        <svg viewBox="0 0 220 110" className="help-svg" aria-hidden="true">
          {[[50, 40, '#3a6b3a'], [100, 40, '#6a6a76'], [150, 40, '#2e5a6a'], [75, 80, '#8a7a3a']].map(([x, y, c], i) => (
            <rect key={i} x={(x as number) - 22} y={(y as number) - 22} width="44" height="44" rx="5" fill={c as string} stroke="#fff" strokeOpacity="0.5" />
          ))}
          <rect x="103" y="58" width="44" height="44" rx="5" fill="#111" stroke="#fff" strokeOpacity="0.5" strokeDasharray="3 3" />
          <text x="125" y="89" textAnchor="middle" fontSize="30" fill="#fff" fontFamily="serif">?</text>
        </svg>
      </Frame>
    ),
  },
  {
    title: { pl: 'Jedz i odpoczywaj', en: 'Eat and rest' },
    text: {
      pl: 'Co rundę zjadasz porcję jedzenia, więc poluj, łów i zbieraj. Bez jedzenia przychodzi głód. Zmęczenie rośnie z każdą akcją, a rozbicie obozu (potrzebna jest Wytrzymałość) je zeruje. Bez jedzenia i odpoczynku nie przeżyjesz.',
      en: 'Each round you eat a portion of food, so hunt, fish and gather. Without food hunger sets in. Fatigue grows with every action, and camping (it needs Stamina) clears it. Without food and rest you will not survive.',
    },
    art: () => (
      <Frame>
        <IconRow names={['food', 'hunt', 'camp']} size={42} />
      </Frame>
    ),
  },
];

export const DECKS: Record<HelpDeck, Slide[]> = { welcome: WELCOME, game: GAME };

export function HelpSlider({ deck, onClose }: { deck: HelpDeck; onClose: () => void }) {
  const { tx, t } = useT();
  const slides = DECKS[deck];
  const [i, setI] = useState(0);
  const last = i === slides.length - 1;
  const slide = slides[i]!;
  const close = () => { markSeen(deck); onClose(); };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') setI((n) => Math.min(slides.length - 1, n + 1));
      else if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  return createPortal(
    <div className="overlay help-overlay" role="dialog" aria-modal="true" aria-label={tx({ pl: 'Pomoc', en: 'Help' })}>
      <div className="help-card">
        <button className="help-x" onClick={close} aria-label={t('close')}>×</button>
        {slide.art()}
        <h2>{tx(slide.title)}</h2>
        <p>{tx(slide.text)}</p>
        {slide.points && <ul>{slide.points.map((p, k) => <li key={k}>{tx(p)}</li>)}</ul>}
        <div className="help-dots" aria-hidden="true">
          {slides.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}
        </div>
        <div className="help-nav">
          <button className="ghost small" onClick={() => setI(i - 1)} disabled={i === 0}>{tx({ pl: 'Wstecz', en: 'Back' })}</button>
          <span>{i + 1} / {slides.length}</span>
          {last
            ? <button className="primary small" onClick={close}>{tx({ pl: 'Zaczynamy', en: "Let's go" })}</button>
            : <button className="primary small" onClick={() => setI(i + 1)}>{tx({ pl: 'Dalej', en: 'Next' })}</button>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
