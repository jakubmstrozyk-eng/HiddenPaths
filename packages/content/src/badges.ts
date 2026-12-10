import type { Text } from './types';

/**
 * Hero badges (Jacob, 2026-11-28): purely for fun, they change nothing in play. What earns them is hidden:
 * the player only learns it when a badge comes as a surprise, and can read it again in the Heroes menu.
 * Counts carry over between a hero's games. Thresholds raised on 2026-11-30 so a first game earns about 5, not 10.
 */

/** What a badge counts. `max` deeds keep the highest value reached; the others add up. */
export type DeedId =
  | 'fights' | 'foes' | 'games' | 'wins' | 'stone' | 'hunts' | 'fish' | 'herbs' | 'forage' | 'ores' | 'fragments'
  | 'deaths' | 'hungry' | 'rooms' | 'vaults' | 'quests' | 'camps' | 'entries' | 'puzzles' | 'talks' | 'crits'
  | 'fumbles' | 'trades' | 'tamed' | 'missions' | 'gold' | 'level' | 'dailies';

export const MAX_DEEDS: ReadonlySet<DeedId> = new Set<DeedId>(['gold', 'level']);

/** 1 bronze, 2 silver, 3 gold. */
export type BadgeTier = 1 | 2 | 3;

export type BadgeIcon =
  | 'swords' | 'deerSkull' | 'boot' | 'laurel' | 'gem' | 'fish' | 'leaf' | 'apple' | 'pickaxe' | 'compass' | 'skull'
  | 'bowl' | 'door' | 'chest' | 'scroll' | 'fire' | 'quill' | 'eye' | 'speech' | 'clover' | 'crackedDie' | 'coins'
  | 'star' | 'paw' | 'target' | 'crown';

export interface Badge {
  id: string;
  deed: DeedId;
  /** The count that earns it. */
  at: number;
  tier: BadgeTier;
  icon: BadgeIcon;
  name: Text;
  /** What it was for, shown only once earned. */
  why: Text;
}

const b = (id: string, deed: DeedId, at: number, tier: BadgeTier, icon: BadgeIcon, pl: string, en: string, whyPl: string, whyEn: string): Badge =>
  ({ id, deed, at, tier, icon, name: { pl, en }, why: { pl: whyPl, en: whyEn } });

export const BADGES: Badge[] = [
  b('first-fight', 'fights', 1, 1, 'swords', 'Pierwsza krew', 'First Blood', 'Za pierwszą stoczoną walkę.', 'For the first fight.'),
  b('slayer', 'foes', 25, 1, 'swords', 'Pogromca', 'Slayer', 'Za 25 pokonanych wrogów.', 'For 25 foes beaten.'),
  b('terror', 'foes', 80, 2, 'swords', 'Postrach traktów', 'Terror of the Roads', 'Za 80 pokonanych wrogów.', 'For 80 foes beaten.'),
  b('blade-legend', 'foes', 200, 3, 'swords', 'Legenda ostrza', 'Legend of the Blade', 'Za 200 pokonanych wrogów.', 'For 200 foes beaten.'),
  b('first-journey', 'games', 1, 1, 'boot', 'Pierwsza wyprawa', 'First Journey', 'Za ukończenie pierwszej rozgrywki.', 'For finishing the first game.'),
  b('wanderer', 'games', 5, 2, 'boot', 'Wędrowiec', 'Wanderer', 'Za ukończenie 5 rozgrywek.', 'For finishing 5 games.'),
  b('trail-veteran', 'games', 20, 3, 'boot', 'Weteran szlaków', 'Trail Veteran', 'Za ukończenie 20 rozgrywek.', 'For finishing 20 games.'),
  b('victor', 'wins', 1, 2, 'laurel', 'Zwycięzca', 'Victor', 'Za pierwsze zwycięstwo w grze.', 'For the first game won.'),
  b('daily-first', 'dailies', 1, 2, 'star', 'Zdobywca dnia', 'Winner of the Day', 'Za ukończenie Gry dnia.', 'For finishing a Daily Game.'),
  b('daily-week', 'dailies', 7, 3, 'crown', 'Wierny dniowi', 'Faithful to the Day', 'Za ukończenie 7 Gier dnia.', 'For finishing 7 Daily Games.'),
  b('champion', 'wins', 10, 3, 'crown', 'Czempion', 'Champion', 'Za 10 zwycięstw.', 'For 10 games won.'),
  b('stone-keeper', 'stone', 1, 2, 'gem', 'Strażnik Kamienia', 'Keeper of the Stone', 'Za oddanie Kamienia Początku na zamku.', 'For handing the Stone of Beginnings to a castle.'),
  b('tracker', 'hunts', 15, 1, 'deerSkull', 'Tropiciel', 'Tracker', 'Za 15 udanych polowań.', 'For 15 successful hunts.'),
  b('huntsman', 'hunts', 30, 2, 'deerSkull', 'Myśliwy', 'Huntsman', 'Za 30 udanych polowań.', 'For 30 successful hunts.'),
  b('hunter', 'hunts', 50, 3, 'deerSkull', 'Łowca', 'Hunter', 'Za 50 udanych polowań.', 'For 50 successful hunts.'),
  b('angler', 'fish', 12, 1, 'fish', 'Wędkarz', 'Angler', 'Za 12 złowionych ryb.', 'For 12 fish caught.'),
  b('lord-of-lakes', 'fish', 40, 2, 'fish', 'Pan jezior', 'Lord of the Lakes', 'Za 40 złowionych ryb.', 'For 40 fish caught.'),
  b('herbalist', 'herbs', 20, 1, 'leaf', 'Zielarz', 'Herbalist', 'Za 20 zebranych ziół.', 'For 20 herbs gathered.'),
  b('herb-sage', 'herbs', 60, 2, 'leaf', 'Znawca ziół', 'Herb Sage', 'Za 60 zebranych ziół.', 'For 60 herbs gathered.'),
  b('forager', 'forage', 25, 1, 'apple', 'Zbieracz', 'Forager', 'Za 25 udanych zbiorów owoców.', 'For 25 fruit gatherings.'),
  b('miner', 'ores', 20, 1, 'pickaxe', 'Górnik', 'Miner', 'Za 20 udanych wypraw po rudę lub drewno.', 'For 20 successful mining trips.'),
  b('pick-master', 'ores', 60, 2, 'pickaxe', 'Mistrz kilofa', 'Master of the Pick', 'Za 60 udanych wypraw po rudę lub drewno.', 'For 60 successful mining trips.'),
  b('explorer', 'fragments', 60, 1, 'compass', 'Odkrywca', 'Explorer', 'Za 60 odkrytych fragmentów świata.', 'For 60 fragments discovered.'),
  b('cartographer', 'fragments', 200, 2, 'compass', 'Kartograf', 'Cartographer', 'Za 200 odkrytych fragmentów świata.', 'For 200 fragments discovered.'),
  b('dark-breaker', 'fragments', 500, 3, 'compass', 'Pogromca mroku', 'Breaker of the Dark', 'Za 500 odkrytych fragmentów świata.', 'For 500 fragments discovered.'),
  b('back-from-grave', 'deaths', 3, 1, 'skull', 'Powrót zza grobu', 'Back from the Grave', 'Za 3 powroty zza grobu.', 'For coming back from death 3 times.'),
  b('undying', 'deaths', 15, 2, 'skull', 'Nieśmiertelny', 'Undying', 'Za 15 powrotów zza grobu.', 'For coming back from death 15 times.'),
  b('empty-belly', 'hungry', 5, 1, 'bowl', 'Pusty brzuch', 'Empty Belly', 'Za 5 głodnych dni na szlaku.', 'For going hungry 5 times on the road.'),
  b('into-dark', 'rooms', 5, 1, 'door', 'W głąb ciemności', 'Into the Dark', 'Za 5 oczyszczonych komnat lochu.', 'For 5 dungeon rooms cleared.'),
  b('vault-raider', 'vaults', 1, 2, 'chest', 'Łupieżca skarbca', 'Vault Raider', 'Za otwarcie skarbca lochu.', 'For opening a dungeon vault.'),
  b('for-hire', 'quests', 3, 1, 'scroll', 'Na zlecenie', 'For Hire', 'Za 3 wykonane zlecenia z tablicy ogłoszeń.', 'For 3 notice-board quests done.'),
  b('folk-hero', 'quests', 15, 2, 'scroll', 'Bohater ludu', 'Folk Hero', 'Za 15 wykonanych zleceń.', 'For 15 quests done.'),
  b('by-the-fire', 'camps', 40, 1, 'fire', 'Przy ognisku', 'By the Fire', 'Za 40 obozowisk.', 'For 40 camps.'),
  b('chronicler', 'entries', 15, 1, 'quill', 'Kronikarz', 'Chronicler', 'Za 15 wpisów w dzienniku.', 'For 15 journal entries.'),
  b('sharp-mind', 'puzzles', 10, 1, 'eye', 'Bystry umysł', 'Sharp Mind', 'Za 10 wygranych mini-gier.', 'For 10 mini-games won.'),
  b('sage', 'puzzles', 40, 2, 'eye', 'Mędrzec', 'Sage', 'Za 40 wygranych mini-gier.', 'For 40 mini-games won.'),
  b('silver-tongue', 'talks', 20, 1, 'speech', 'Złotousty', 'Silver Tongue', 'Za 20 udanych testów Charyzmy.', 'For 20 Charisma tests passed.'),
  b('diplomat', 'talks', 60, 2, 'speech', 'Dyplomata', 'Diplomat', 'Za 60 udanych testów Charyzmy.', 'For 60 Charisma tests passed.'),
  b('lucky', 'crits', 1, 1, 'clover', 'Szczęściarz', 'Lucky One', 'Za wyrzucenie 01 na k100.', 'For rolling 01 on a d100.'),
  b('fates-favourite', 'crits', 10, 2, 'clover', 'Ulubieniec losu', "Fate's Favourite", 'Za 10 rzutów 01 na k100.', 'For rolling 01 on a d100 ten times.'),
  b('jinxed', 'fumbles', 1, 1, 'crackedDie', 'Pechowiec', 'Jinxed', 'Za wyrzucenie 100 na k100.', 'For rolling 100 on a d100.'),
  b('merchant', 'trades', 20, 1, 'coins', 'Kupiec', 'Merchant', 'Za 20 transakcji na targu.', 'For 20 trades at a market.'),
  b('magnate', 'trades', 80, 2, 'coins', 'Magnat', 'Magnate', 'Za 80 transakcji na targu.', 'For 80 trades at a market.'),
  b('full-purse', 'gold', 200, 1, 'coins', 'Pełna sakiewka', 'Full Purse', 'Za 200 sztuk złota naraz w sakiewce.', 'For carrying 200 gold at once.'),
  b('treasurer', 'gold', 750, 2, 'crown', 'Skarbnik', 'Treasurer', 'Za 750 sztuk złota naraz w sakiewce.', 'For carrying 750 gold at once.'),
  b('beast-friend', 'tamed', 1, 2, 'paw', 'Przyjaciel bestii', 'Beast Friend', 'Za oswojenie zwierzęcia na stałe.', 'For taming a beast for good.'),
  b('goal-reached', 'missions', 3, 1, 'target', 'Cel osiągnięty', 'Goal Reached', 'Za 3 wypełnione cele gry.', 'For 3 game goals reached.'),
  b('reliable', 'missions', 15, 2, 'target', 'Niezawodny', 'Reliable', 'Za 15 wypełnionych celów gry.', 'For 15 game goals reached.'),
  b('adept', 'level', 4, 1, 'star', 'Adept', 'Adept', 'Za osiągnięcie 4. poziomu.', 'For reaching level 4.'),
  b('seasoned', 'level', 6, 2, 'star', 'Doświadczony', 'Seasoned', 'Za osiągnięcie 6. poziomu.', 'For reaching level 6.'),
  b('master', 'level', 9, 3, 'star', 'Mistrz', 'Master', 'Za osiągnięcie 9. poziomu.', 'For reaching level 9.'),
];

export const BADGE_BY_ID: Record<string, Badge> = Object.fromEntries(BADGES.map((x) => [x.id, x]));
