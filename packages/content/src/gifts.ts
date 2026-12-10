import type { ActionCard } from './types';
import { PROFESSIONS } from './professions';

/**
 * Gifts ("Dary", Jacob 2026-12-10): universal skill cards any hero can earn whatever the profession, like new magic
 * learned. Each comes for one rare deed, once per hero for good. They are ordinary cards in the hero's collection
 * and count toward the 5 cards a game. Until earned they are hidden: no list, section or hint shows they exist.
 * Most renew at camp; Whisper of the Old Ones and Blessing of the Day work once a game.
 */
const g = (id: string, combat: boolean, plName: string, enName: string, pl: string, en: string, whyPl: string, whyEn: string, storyPl: string, storyEn: string): ActionCard =>
  ({ id, level: 1, gift: true, ...(combat ? { combat: true } : {}), name: { pl: plName, en: enName }, summary: { pl, en }, why: { pl: whyPl, en: whyEn }, story: { pl: storyPl, en: storyEn } });

export const GIFT_CARDS: ActionCard[] = [
  g('gift-breath', false, 'Oddech Świata', 'Breath of the World',
    'Przywracasz 4 życia i zdejmujesz jeden zły stan, który trwa kilka rund. Odnawia się po obozowisku.',
    'You restore 4 Vitality and lift one ill that lasts several rounds. Renews at camp.',
    'Za ukończenie gry na dużej mapie.', 'For finishing a game on a large map.',
    'Kto przeszedł cały świat, nauczył się oddychać razem z nim.', 'Whoever has crossed the whole world has learned to breathe with it.'),
  g('gift-path', false, 'Cień Ścieżki', 'Shadow of the Path',
    'Twój następny krok na mapie nie kosztuje szybkości, nawet z trudnego terenu. Odnawia się po obozowisku.',
    'Your next step on the map costs no Speed, even from hard ground. Renews at camp.',
    'Za ukończenie 7 Gier dnia.', 'For finishing 7 Daily Games.',
    'Dzień po dniu ścieżki zaczęły same prowadzić twoje stopy.', 'Day after day the paths began to lead your feet on their own.'),
  g('gift-stone-eye', false, 'Oko Kamienia', 'Eye of the Stone',
    'Odsłaniasz do 3 sąsiednich, nieodkrytych fragmentów. Nie losują zdarzeń, a doświadczenie dostajesz, gdy na nie wejdziesz. Odnawia się po obozowisku.',
    'You reveal up to 3 unexplored fragments next to you. They draw no events; you get their XP when you step there. Renews at camp.',
    'Za zwycięstwo w grze o Kamień Początku bez ani jednej śmierci.', 'For winning a Stone game without dying once.',
    'Kamień Początku zostawił w twoich oczach odrobinę swojego światła.', 'The Stone of Beginnings left a little of its light in your eyes.'),
  g('gift-storm', true, 'Gniew Burzy', 'Wrath of the Storm',
    'W walce (zajmuje rundę): piorun zadaje wybranemu wrogowi 8 obrażeń i ogłusza go na rundę. Odnawia się po obozowisku.',
    'In a fight (your round): lightning deals 8 damage to the foe you pick and stuns it for a round. Renews at camp.',
    'Za pokonanie 25 wrogów w jednej grze.', 'For defeating 25 foes in one game.',
    'Po tylu bitwach niebo zaczęło walczyć po twojej stronie.', 'After so many battles the sky began to fight on your side.'),
  g('gift-shield', true, 'Tarcza Wspomnień', 'Shield of Memories',
    'W walce (zajmuje rundę): tarcza pochłania następne 6 obrażeń. Odnawia się po obozowisku.',
    'In a fight (your round): a shield takes the next 6 damage. Renews at camp.',
    'Za ukończenie gry, w której życie ani razu nie spadło poniżej 30%.', 'For finishing a game in which your Vitality never fell below 30%.',
    'Każda rana, której uniknąłeś, stała się częścią twojej osłony.', 'Every wound you dodged became part of your guard.'),
  g('gift-whisper', false, 'Szept Starych', 'Whisper of the Old Ones',
    'Raz na grę: pierwszy test cechy, który ci nie wyjdzie, liczy się jako udany (bez krytycznego sukcesu).',
    'Once a game: the first attribute test you fail counts as passed (not a critical success).',
    'Za znalezienie wszystkich reliktów ze skarbców lochów.', 'For finding every relic from the dungeon vaults.',
    'Relikty pamiętają dawnych właścicieli, a ci czasem podpowiadają.', 'The relics remember their old owners, and those sometimes whisper advice.'),
  g('gift-plenty', false, 'Dar Obfitości', 'Gift of Plenty',
    'Zamieniasz 1 rację jedzenia w 3 racje. Odnawia się po obozowisku.',
    'You turn 1 ration of food into 3. Renews at camp.',
    'Za przetrwanie 20 rund jednej gry bez głodu.', 'For lasting 20 rounds of one game without going hungry.',
    'Kto nigdy nie zaznał głodu w drodze, umie dzielić chleb tak, by starczył na długo.', 'Whoever never went hungry on the road knows how to share bread so it lasts.'),
  g('gift-echo', true, 'Echo Mistrza', 'Echo of the Master',
    'W walce: powtarzasz za darmo ostatnio zagraną kartę profesji. Odnawia się po obozowisku.',
    'In a fight: you repeat the profession card you played last, for free. Renews at camp.',
    'Za wygraną grę z 3 wykonanymi zadaniami z tablicy, bez ucieczki z walki.', 'For a won game with 3 notice-board quests done and no fleeing from a fight.',
    'Twoje ręce pamiętają ruch, zanim głowa zdąży o nim pomyśleć.', 'Your hands remember the move before your head has thought of it.'),
  g('gift-star', true, 'Zew Dzikiej Gwiazdy', 'Call of the Wild Star',
    'W walce (zajmuje rundę): przywołujesz cień zwierzęcia, który do końca walki co rundę zadaje wrogowi 3 obrażenia. Odnawia się po obozowisku.',
    'In a fight (your round): you call the shade of a beast that deals 3 damage to a foe every round until the fight ends. Renews at camp.',
    'Za oswojenie 5 towarzyszy.', 'For taming 5 companions.',
    'Zwierzęta, które szły z tobą, zostawiły ci gwiazdę, która wyje w ciemności.', 'The beasts that walked with you left you a star that howls in the dark.'),
  g('gift-blessing', false, 'Błogosławieństwo Dnia', 'Blessing of the Day',
    'Raz na grę: +10 do wszystkich testów przez 6 rund.',
    'Once a game: +10 to every test for 6 rounds.',
    'Za Grę dnia ukończoną 7 dni z rzędu.', 'For finishing the Daily Game 7 days in a row.',
    'Słońce każdego kolejnego dnia zapamiętało twoje imię.', 'The sun of each new day has learned your name.'),
];

export const GIFT_BY_ID: Record<string, ActionCard> = Object.fromEntries(GIFT_CARDS.map((c) => [c.id, c]));
export const isGift = (id: string): boolean => !!GIFT_BY_ID[id];

/** Any skill card by id: a profession's or a Gift. */
export function cardInfo(id: string): ActionCard | undefined {
  if (GIFT_BY_ID[id]) return GIFT_BY_ID[id];
  for (const p of Object.values(PROFESSIONS)) {
    const card = p.cards.find((c) => c.id === id);
    if (card) return card;
  }
  return undefined;
}
