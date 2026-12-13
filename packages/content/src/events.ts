import { DUNGEON_CARDS } from './dungeons';
import { BOUNTY_CARDS, TOWN_EVENTS } from './townEvents';
import { KEY_CARDS } from './keys';
import type { EventCard, EventOption, Outcome, Puzzle, RiddlePool } from './eventTypes';
import type { Attribute, Text } from './types';

const t = (pl: string, en: string): Text => ({ pl, en });
const opt = (label: Text, then: Outcome[], cost?: EventOption['cost']): EventOption => ({ label, then, ...(cost ? { cost } : {}) });

const GO = t('Dalej', 'Continue');
const LEAVE = t('Idę dalej', 'Walk on');
const FIGHT = t('Do walki!', 'Fight!');
const leave = opt(LEAVE, []);
const fightOnly = (enemies: string[], onWin: Outcome[] = []) => ({ start: { options: [opt(FIGHT, [{ do: 'fight', enemies, onWin }])] } });
const single = (then: Outcome[], label = GO) => ({ start: { options: [opt(label, then)] } });

const GHOST_FIGHT: Outcome[] = [{ do: 'fight', enemies: ['giantSpider'], onWin: [{ do: 'gold', amount: 2 }, { do: 'item', item: 'shortSword' }, { do: 'effect', target: 'com', amount: 10, rounds: 0, vs: 'beast' }] }];
const WITCH_SPELL: Outcome[] = [{ do: 'stuck', rounds: 1 }, { do: 'condition', id: 'enthralled', name: t('Zauroczenie', 'Enthralled'), test: 'wil', modifier: -5, worsen: -5, each: [{ do: 'stuck', rounds: 1 }] }];
const WITCH_FIGHT: Outcome[] = [{ do: 'fight', enemies: ['babaJaga'], onWin: [{ do: 'herbs', amount: 4 }, { do: 'item', item: 'bookJuggler' }] }];

/**
 * What a test on an event card means for the story when the card itself says nothing more
 * (Jacob, 2026-11-29: the result should never just stop at "failure").
 */
export const TEST_STORY: Record<Attribute, { pass: Text; fail: Text }> = {
  str: { pass: t('Siła Cię nie zawodzi i dajesz radę.', 'Your strength holds and you manage it.'), fail: t('Tym razem zabrakło Ci siły.', 'This time your strength was not enough.') },
  dex: { pass: t('Zwinny ruch wychodzi bez zarzutu.', 'The quick move goes just as you wanted.'), fail: t('Zabrakło zręczności: ruch był za wolny albo zbyt niezgrabny.', 'Your agility let you down: too slow or too clumsy.') },
  int: { pass: t('Szybko pojmujesz, o co tu chodzi.', 'You quickly see what this is about.'), fail: t('Nie wpadasz na właściwe rozwiązanie: zabrakło wiedzy.', 'You do not hit on the answer: you did not know enough.') },
  wil: { pass: t('Twoja wola okazuje się mocniejsza.', 'Your will proves the stronger.'), fail: t('Twoja wola się ugina.', 'Your will gives way.') },
  cha: { pass: t('Twoje słowa trafiają do celu.', 'Your words hit home.'), fail: t('Twoje słowa nie trafiają do rozmówcy.', 'Your words do not reach them.') },
  com: { pass: t('Wprawa w walce robi swoje.', 'Your fighting skill does the job.'), fail: t('Zabrakło Ci wprawy w walce.', 'You lacked the fighting skill.') },
};

/**
 * The event cards in the MVP, from the "Karty Wydarzeń" chapter. Cards that other players
 * judged at the table (riddles, stories) are multiple choice here, as agreed in the plan.
 */
export const EVENTS: EventCard[] = [
  {
    id: 1, hostile: true,
    title: t('Posłaniec z zaświatów', 'Messenger from beyond'),
    text: t('Nad ścieżką unosi się niewyraźna postać i zawodzi wciąż tę samą melodię, jakby próbowała sobie coś przypomnieć. Dośpiewaj ją, a duch się uspokoi i zdradzi sekret okolicy.', 'A blurred shape hangs over the path, wailing the same tune again and again, as if trying to remember something. Finish the song and the ghost will calm and tell you a secret of the land.'),
    steps: { start: { options: [
      opt(t('Powtarzam melodię (SW: wolniejsza melodia)', 'Sing the tune back (Wil: a slower tune)'), [{ do: 'puzzle', puzzle: {
        kind: 'sequence', theme: 'ghost', stat: 'wil', length: 4,
        byScore: [GHOST_FIGHT, GHOST_FIGHT, GHOST_FIGHT, GHOST_FIGHT, [{ do: 'peek' }, { do: 'xp', amount: 1 }, { do: 'gold', amount: 2 }]],
      } }]),
      opt(t('Opieram się zawodzeniu (SW +10)', 'Resist the wailing (Wil +10)'), [{
        do: 'test', passText: t('Nie ulegasz zawodzeniu. Zjawa wyje z wściekłości, jej kształt pęcznieje i zmienia się w olbrzymiego pająka!', 'You do not give in to the wailing. The ghost howls in fury, its shape swells and becomes a giant spider!'), failText: t('Melodia wsącza się w Ciebie i przez chwilę nie pamiętasz własnego imienia. Odzyskujesz je, ale myśli wciąż się plączą, a siły ubywa.', 'The tune seeps into you and for a moment you cannot recall your own name. You find it again, but your thoughts stay tangled and your strength drains.'), attribute: 'wil', modifier: 10,
        fail: [{ do: 'effect', target: 'all', amount: -10, rounds: 2 }, { do: 'effect', target: 'stamina', amount: -1, rounds: 2 }],
        pass: GHOST_FIGHT,
      }]),
    ] } },
  },
  {
    id: 2, hostile: false,
    title: t('Mędrzec', 'The sage'),
    text: t('Mędrzec Opiekun siedzi przy drodze i zapisuje coś w grubej księdze. Mówi, że spisuje rzeczy, które świat już zapomniał. Za drobną ofiarę podzieli się tym, co jeszcze pamięta.', 'A Keeper sage sits by the road, writing in a thick ledger. He says he records what the world has already forgotten. For a small offering he will share what he still remembers.'),
    steps: { start: { options: [
      opt(t('Daję 1 zł.', 'Give 1 gold'), [{ do: 'ifRace', race: 'keepers', then: [{ do: 'permanent', target: 'int', amount: 10 }], else: [{ do: 'permanent', target: 'int', amount: 5 }] }], { gold: 1 }),
      opt(t('Daję 3 pożywienia', 'Give 3 food'), [{ do: 'ifRace', race: 'keepers', then: [{ do: 'permanent', target: 'int', amount: 10 }], else: [{ do: 'permanent', target: 'int', amount: 5 }] }], { food: 3 }),
      opt(t('Rozmawiam z mędrcem (quiz, Int: więcej czasu)', 'Talk with the sage (quiz, Int: more time)'), [{ do: 'puzzle', puzzle: {
        kind: 'quiz', helper: { attribute: 'int', modifier: -10 }, stat: 'int', questions: 5, seconds: 15,
        byScore: [[], [], [], [{ do: 'xp', amount: 1 }], [{ do: 'xp', amount: 1 }], [{ do: 'xp', amount: 1 }, { do: 'permanent', target: 'int', amount: 5 }]],
      } }]),
      leave,
    ] } },
  },
  {
    id: 3, hostile: true,
    title: t('Wataha wilków', 'Wolf pack'),
    text: t('Wilki idą za Tobą od dawna, bezszelestnie. Są wychudzone, a ich oczy mówią, że coś wygnało je z lasu. Teraz Ty jesteś najbliższym posiłkiem. Szykuj się do walki!', 'The wolves have followed you for a long time, without a sound. They are gaunt, and their eyes say something drove them from the forest. Now you are the nearest meal. Get ready to fight!'),
    steps: fightOnly(['wolf', 'wolf', 'wolf']),
  },
  {
    id: 4, hostile: true,
    title: t('Mistral', 'Mistral'),
    text: t('Wiatr wzbiera znikąd, bez chmur i bez ostrzeżenia. Niesie szary, zimny pył, który nie pochodzi z tej ziemi. Wszystko, co żywe, szuka schronienia.', 'The wind swells from nowhere, with no clouds and no warning. It carries a grey, cold dust that is not from this land. Every living thing takes cover.'),
    steps: single([{ do: 'test', passText: t('Zapierasz się nogami i przeczekujesz wichurę. Gdy cichnie, szary pył osiada i znika, jakby nigdy go tu nie było.', 'You dig your heels in and wait out the gale. When it dies down, the grey dust settles and vanishes as if it was never here.'), failText: t('Wicher jest silniejszy: przewraca Cię i ciska o ziemię. Długo łapiesz oddech, a w ustach czujesz zimny, szary pył.', 'The wind is stronger: it knocks you down and hurls you to the ground. You fight for breath with a cold, grey dust in your mouth.'), attribute: 'str', fail: [{ do: 'vitality', amount: -6 }, { do: 'effect', target: 'stamina', amount: -1, rounds: 2 }] }], t('Stawiam czoła wichrowi (S)', 'Brace against the wind (Str)')),
  },
  {
    id: 5, hostile: false,
    title: t('Zagadka satyra', "The satyr's riddle"),
    text: t('Sędziwy satyr przeciąga się na kamieniu. Obok stoi klepsydra, w której piasek płynie w górę. „Odgadnij zagadkę, nim się przesypie, a dostaniesz błogosławieństwo szczęścia. Mało już pamiętam i nic nie chcę stracić.” Pomyłka kosztuje 1 zł.', 'An ancient satyr stretches on a rock. Beside him stands an hourglass whose sand flows upward. "Solve my riddle before it runs out and you earn a blessing of luck. I remember little now and want to lose nothing." A wrong answer costs 1 gold.'),
    steps: { start: { options: [
      opt(t('Przyjmuję wyzwanie', 'Take the challenge'), [{ do: 'puzzle', puzzle: {
        kind: 'riddle', helper: { attribute: 'int' }, stat: 'int', seconds: 45, fastSeconds: 20,
        win: [{ do: 'effect', target: 'com', amount: 10, rounds: 5 }], fast: [{ do: 'xp', amount: 1 }], lose: [{ do: 'gold', amount: -1 }],
      } }]),
      leave,
    ] } },
  },
  {
    id: 6, hostile: false,
    title: t('Zaginiony kwiat Nomadów', 'Lost flower of the Nomads'),
    text: t('Wśród szarej trawy rośnie jeden brunatny kwiat, jedyna żywa barwa w okolicy. Wygląda, jakby ktoś zasadził go tu celowo.', 'Among the grey grass grows one russet flower, the only living colour around. It looks as if someone planted it here on purpose.'),
    steps: single([{
      do: 'test', passText: t('Rozpoznajesz kwiat z opowieści Nomadów i zrywasz go ostrożnie u nasady. Jego zapach dodaje Ci lekkości i sił.', 'You know the flower from the Nomads\' tales and pick it carefully at the stem. Its scent makes you light and strong.'), failText: t('Nie wiesz, jak go zerwać: płatki sypią Ci się w palce i zostaje zwiędła łodyga. Trawa wokół szarzeje o ton bardziej.', 'You do not know how to pick it: the petals crumble in your fingers and a withered stem is all that is left. The grass around greys a shade further.'), attribute: 'int', raceBonus: { race: 'nomads', amount: 10 },
      pass: [{ do: 'effect', target: 'dex', amount: 10, rounds: 2 }, { do: 'effect', target: 'speed', amount: 1, rounds: 2 }, { do: 'vitality', amount: 2 }],
    }], t('Zrywam kwiat (Int)', 'Pick the flower (Int)')),
  },
  {
    id: 7, hostile: true,
    title: t('Ciemna materia', 'Dark matter'),
    text: t('Krawędź świata drży. Pola wokół zapadają się w ciemność jedno po drugim, bez dźwięku, jakby ktoś gasił je jak świece. Biegnij do stabilnego brzegu!', 'The edge of the world trembles. The ground around you falls into darkness square by square, without a sound, like candles being snuffed. Run for the stable edge!'),
    steps: single([{ do: 'loseSpeed' }, { do: 'puzzle', puzzle: {
      kind: 'escape', theme: 'void', stat: 'dex',
      win: [{ do: 'move', direction: 'forward', distance: 1 }],
      lose: [{ do: 'stuck', rounds: 2 }],
    } }], t('Uciekam (Zr: ziemia zapada się wolniej)', 'Run (Dex: the ground falls slower)')),
  },
  {
    id: 8, hostile: false,
    title: t('Pomocna dłoń', 'A helping hand'),
    text: t('Młoda Słoneczna odpiera biesiątka, drobne sługi ciemności. Na jej płaszczu błyszczy ślad po drodze w mrok, którą też obrała. Pomożesz jej?', 'A young Sunborn fends off biesiatka, lesser servants of the darkness. Her cloak bears the mark of the same dark road you walk. Will you help her?'),
    steps: { start: { options: [
      opt(t('Pomagam', 'Help her'), [{ do: 'fight', enemies: ['biesiatko', 'biesiatko'], allies: ['sunbornHeroine'], onWin: [{ do: 'item', item: 'sunMedallion' }] }]),
      leave,
    ] } },
  },
  {
    id: 9, hostile: false,
    title: t('Portal', 'Portal'),
    text: t('Na ziemi leży czarna plama, gładka jak kałuża, a nie odbija nieba. Na jej brzegu żarzą się runy: ułożone we właściwej kolejności wybiorą cel podróży.', 'A black patch lies on the ground, smooth as a puddle, yet it reflects no sky. Runes glow on its rim: set in the right order, they choose where it leads.'),
    steps: { start: { options: [
      opt(t('Układam runy na brzegu (zamek, Int: dodatkowa próba)', 'Set the runes on the rim (lock, Int: an extra try)'), [{ do: 'puzzle', puzzle: {
        kind: 'lock', helper: { attribute: 'int' }, stat: 'int', length: 3, symbols: 5, tries: 4,
        win: [{ do: 'goto', step: 'aim' }], lose: [{ do: 'move', direction: 'random', distance: 'd10' }],
      } }]),
      opt(t('Dotykam materii', 'Touch the matter'), [{ do: 'move', direction: 'forward', distance: 'd10' }]),
      leave,
    ] }, aim: {
      text: t('Tafla wygładza się i pokazuje okolicę jak w lustrze, także miejsca, które jeszcze nie rozsypały się w nicość. Wskaż, dokąd chcesz trafić.', 'The surface smooths out and shows the land like a mirror, including the places not yet crumbled into nothing. Point to where you want to go.'),
      options: [
        opt(t('3 pola przed siebie', '3 squares ahead'), [{ do: 'move', direction: 'forward', distance: 3 }]),
        opt(t('6 pól przed siebie', '6 squares ahead'), [{ do: 'move', direction: 'forward', distance: 6 }]),
        opt(t('3 pola w lewo', '3 squares left'), [{ do: 'move', direction: 'left', distance: 3 }]),
        opt(t('3 pola w prawo', '3 squares right'), [{ do: 'move', direction: 'right', distance: 3 }]),
      ],
    } },
  },
  {
    id: 10, hostile: true,
    title: t('Nawałnica', 'Tempest'),
    text: t('Niebo czernieje, jakby ktoś zarzucił na nie koc. Błyskawice biją bez grzmotu, a ulewa spada bokiem i nie chce się skończyć.', 'The sky blackens as if someone threw a blanket over it. Lightning strikes without thunder and rain falls sideways, with no end in sight.'),
    steps: single([{ do: 'test', passText: t('Kulisz się pod skałą i wytrzymujesz nawałnicę do końca.', 'You huddle under a rock and sit out the whole tempest.'), failText: t('Ulewa i wiatr są silniejsze od Ciebie. Woda leje się po Tobie strugami, a wiatr obija Tobą o skały.', 'Rain and wind are stronger than you. Soaked through and battered, you can barely go on.'), attribute: 'str', fail: [{ do: 'vitality', amount: -4 }, { do: 'effect', target: 'stamina', amount: -1, rounds: 1 }, { do: 'effect', target: 'all', amount: -10, rounds: 1 }] }], t('Przetrwam (S)', 'Endure it (Str)')),
  },
  {
    id: 11, hostile: true,
    title: t('Lawina', 'Landslide'),
    text: t('Ziemia osuwa się Ci spod stóp, jakby coś pod nią ściągało ją w dół. Chwyć się półek skalnych, zanim przelecą obok!', 'The ground slides from under your feet as if something beneath is pulling it down. Grab the rock ledges before they rush past!'),
    steps: single([{ do: 'puzzle', puzzle: {
      kind: 'climb', theme: 'ledge', stat: 'dex', strikes: 2,
      byScore: [[{ do: 'halfVitality' }, { do: 'stuck', rounds: 1 }], [{ do: 'vitality', amount: -3 }], [{ do: 'xp', amount: 1 }]],
    } }], t('Łapię się półek (Zr: szersza strefa)', 'Grab the ledges (Dex: a wider zone)')),
  },
  {
    id: 12, hostile: false,
    title: t('Karawana', 'The caravan'),
    text: t('Na horyzoncie bandyci napadają na małą karawanę. Kupcy uciekali z dalekiego miasta i wieźli wszystko, co z niego zostało. Co robisz?', 'On the horizon bandits attack a small caravan. The merchants fled a distant city and carry all that is left of it. What do you do?'),
    steps: { start: { options: [
      opt(t('Pomagam karawanie', 'Help the caravan'), [{ do: 'fight', enemies: ['bandit', 'bandit', 'bandit'], allies: ['caravanGuard'], onWin: [{ do: 'gold', amount: 2 }, { do: 'item', item: 'protectiveAmulet' }, { do: 'xp', amount: 1 }] }]),
      opt(t('Pomagam bandytom', 'Help the bandits'), [{ do: 'fight', enemies: ['caravanDriver', 'caravanGuard'], allies: ['bandit', 'bandit'], onWin: [{ do: 'gold', amount: 2 }] }]),
      leave,
    ] } },
  },
  {
    id: 13, hostile: false,
    title: t('Magiczny staw', 'The magic pond'),
    text: t('Mały staw ma czarną jak smoła toń. Twoje odbicie nie jest do końca Tobą: stoi pół kroku za blisko. Znajdź trzy różnice, zanim tafla zmętnieje.', 'A small pond lies black as pitch. Your reflection is not quite you: it stands half a step too close. Find the three differences before the water clouds over.'),
    steps: { start: { options: [
      opt(t('Wpatruję się w odbicie (różnice, Int: więcej czasu)', 'Gaze at the reflection (differences, Int: more time)'), [{ do: 'puzzle', puzzle: {
        kind: 'differences', helper: { attribute: 'wil' }, stat: 'int', seconds: 25,
        byScore: [
          [{ do: 'effect', target: 'com', amount: -10, rounds: 2 }, { do: 'effect', target: 'dex', amount: -10, rounds: 2 }],
          [],
          [{ do: 'effect', target: 'com', amount: 10, rounds: 2 }, { do: 'effect', target: 'dex', amount: 10, rounds: 2 }],
          [{ do: 'effect', target: 'com', amount: 10, rounds: 3 }, { do: 'effect', target: 'dex', amount: 10, rounds: 3 }, { do: 'xp', amount: 1 }],
        ],
      } }]),
      opt(t('Wchodzę do stawu (S -20)', 'Wade in (Str -20)'), [{
        do: 'test', passText: t('Przedzierasz się przez gęstą czarną toń aż na środek stawu. Woda wzmacnia Twoje ciało.', 'You force your way through the thick black water to the middle of the pond. It strengthens your body.'), failText: t('Gęsta czarna woda wciąga Cię w głąb, a brakuje Ci sił, by się przez nią przebić. Wyczołgujesz się na brzeg, krztusząc się.', 'The thick black water drags you down and you lack the strength to push through. You crawl back to the shore, choking.'), attribute: 'str', modifier: -20,
        pass: [{ do: 'permanent', target: 'maxVitality', amount: 2 }],
        fail: [{ do: 'vitality', amount: -4 }],
      }]),
      opt(t('Nie podchodzę', 'Keep away'), []),
    ] } },
  },
  {
    id: 14, hostile: false,
    title: t('Powidoki', 'Afterimages'),
    text: t('Między drzewami majaczy sylwetka młodej niewiasty, która nie zostawia śladów w mchu. Nagle znika za jednym z trzech drzew, a drzewa zaczynają się przesuwać.', 'Between the trees looms the shape of a young woman who leaves no prints in the moss. Suddenly she vanishes behind one of three trees, and the trees begin to move.'),
    steps: { start: { options: [
      opt(t('Śledzę ją między drzewami (Zr: wolniej się przesuwają)', 'Follow her between the trees (Dex: they move slower)'), [{ do: 'puzzle', puzzle: {
        kind: 'cups', theme: 'trees', stat: 'dex',
        win: [{ do: 'randomItem', rare: true }, { do: 'xp', amount: 1 }],
        lose: [{ do: 'fight', enemies: ['kikimora'], onWin: [{ do: 'randomItem', rare: true }] }],
      } }]),
      opt(t('Zatrzymuję się (SW +10)', 'Stand still (Wil +10)'), [{
        do: 'test', passText: t('Stoisz nieruchomo, aż drzewa się zatrzymują. Zjawa rozwiewa się: to był tylko omam. Ale kto go tu zostawił?', 'You stand still until the trees stop. The figure fades: only an illusion. But who left it here?'), failText: t('Wzrok sam podąża za zjawą i umysł ugina się pod omamem. Długo nie możesz zebrać myśli.', 'Your eyes follow the figure on their own and your mind gives way to the illusion. It takes long to gather your thoughts.'), attribute: 'wil', modifier: 10,
        fail: [{ do: 'effect', target: 'wil', amount: -10, rounds: 3 }, { do: 'effect', target: 'int', amount: -10, rounds: 3 }, { do: 'effect', target: 'cha', amount: -10, rounds: 3 }],
      }]),
      leave,
    ] } },
  },
  {
    id: 15, hostile: false,
    title: t('Wędrowny kupiec', 'The wandering merchant'),
    text: t('Kupiec wygląda, jakby wpadł tu przez szczelinę w świecie: na płaszczu ma rosę z innej pory roku. Za 3 porcje prowiantu oferuje Ci wzmocnione buty skórzane (pancerz 2 na nogi).', 'The merchant looks as if he fell through a crack in the world: his cloak carries dew from another season. For 3 food he offers you reinforced leather boots (armour 2 on the legs).'),
    steps: {
      start: { options: [
        opt(t('Dzielę się prowiantem (3)', 'Share 3 food'), [{ do: 'item', item: 'reinforcedBoots' }], { food: 3 }),
        opt(t('Gram z nim w kości o cenę', 'Dice with him over the price'), [{ do: 'puzzle', puzzle: {
          kind: 'higherLower', helper: { attribute: 'cha', modifier: -10 }, stat: 'cha', rounds: 4,
          byScore: [[{ do: 'goto', step: 'full' }], [{ do: 'goto', step: 'full' }], [{ do: 'goto', step: 'cheap' }], [{ do: 'goto', step: 'cheap' }], [{ do: 'goto', step: 'gift' }]],
        } }]),
        leave,
      ] },
      cheap: { text: t('Kupiec zgadza się na 2 porcje.', 'The merchant agrees to 2 food.'), options: [opt(t('Daję 2 pożywienia', 'Give 2 food'), [{ do: 'item', item: 'reinforcedBoots' }], { food: 2 }), leave] },
      gift: { text: t('Kupiec śmieje się do łez. „Masz szczęście jak sam Opiekun! Bierz je za jedną porcję.”', 'The merchant laughs till he cries. "You have the luck of a Keeper! Take them for one portion."'), options: [opt(t('Daję 1 pożywienie', 'Give 1 food'), [{ do: 'item', item: 'reinforcedBoots' }], { food: 1 }), leave] },
      full: { text: t('Kupiec nie ustępuje.', 'The merchant will not budge.'), options: [opt(t('Daję 3 pożywienia', 'Give 3 food'), [{ do: 'item', item: 'reinforcedBoots' }], { food: 3 }), leave] },
    },
  },
  {
    id: 16, hostile: false,
    title: t('Owoc życia', 'Fruit of life'),
    text: t('Na szczycie stromego wzniesienia rośnie drzewo o złotych liściach i szkarłatnych owocach. Wokół niego trawa jest zielona, a reszta okolicy szara. Co je karmi?', 'On top of a steep rise grows a tree with golden leaves and crimson fruit. Around it the grass is green, while the rest of the land is grey. What feeds it?'),
    steps: {
      start: { options: [
        opt(t('Wspinam się chwyt po chwycie', 'Climb hold by hold'), [{ do: 'puzzle', puzzle: {
          kind: 'climb', helper: { attribute: 'dex', modifier: -10 }, stat: 'dex', strikes: 4,
          byScore: [
            ...[0, 1, 2].map((): Outcome[] => [{ do: 'vitality', amount: -4 }, { do: 'effect', target: 'dex', amount: -10, rounds: 1 }, { do: 'effect', target: 'str', amount: -10, rounds: 1 }, { do: 'effect', target: 'com', amount: -10, rounds: 1 }, { do: 'goto', step: 'again' }]),
            [{ do: 'vitality', amount: -2 }, { do: 'permanent', target: 'maxVitality', amount: 2 }, { do: 'vitality', amount: 2 }, { do: 'move', direction: 'random', distance: 1 }],
            [{ do: 'permanent', target: 'maxVitality', amount: 2 }, { do: 'vitality', amount: 2 }, { do: 'move', direction: 'random', distance: 1 }],
          ],
        } }]),
        leave,
      ] },
      again: { text: t('Spadasz. Spróbujesz jeszcze raz?', 'You fall. Try again?'), options: [
        opt(t('Jeszcze raz (Zr -20)', 'Once more (Dex -20)'), [{
          do: 'test', passText: t('Tym razem chwyt jest pewny. Zrywasz szkarłatny owoc i zjadasz go, a życie w Tobie rośnie. Schodząc, lądujesz po innej stronie wzgórza.', 'This time your grip is sure. You pick the crimson fruit and eat it, and life grows in you. Climbing down, you land on another side of the hill.'), failText: t('Gałąź pęka Ci pod dłonią i spadasz z dużej wysokości. Upadek boleśnie Cię łamie.', 'The branch snaps under your hand and you fall from high up. The fall hurts you badly.'), attribute: 'dex', modifier: -20,
          pass: [{ do: 'permanent', target: 'maxVitality', amount: 2 }, { do: 'vitality', amount: 2 }, { do: 'move', direction: 'random', distance: 1 }],
          fail: [{ do: 'vitality', amount: -6 }, { do: 'effect', target: 'str', amount: -20, rounds: 3 }, { do: 'effect', target: 'dex', amount: -20, rounds: 3 }, { do: 'effect', target: 'com', amount: -20, rounds: 3 }, { do: 'effect', target: 'speed', amount: -1, rounds: 3 }],
        }]),
        leave,
      ] },
    },
  },
  {
    id: 17, hostile: false,
    title: t('Posąg spragniony wiedzy', 'The statue hungry for knowledge'),
    text: t('Przy drodze stoi posąg zamyślonego starca. Napis głosi: „wiedza jest moim pokarmem”, a niżej ktoś dopisał: „bo nic innego nie zostało”. Kamienne oczy otwierają się i zadają Ci trzy pytania o ten świat.', 'By the road stands a statue of a thoughtful old man. The plaque says: "knowledge is my food", and below someone scratched: "for nothing else is left". Its stone eyes open and ask you three questions about this world.'),
    steps: { start: { options: [
      opt(t('Odpowiadam posągowi', 'Answer the statue'), [{ do: 'puzzle', puzzle: {
        kind: 'quiz', helper: { attribute: 'int' }, stat: 'int', questions: 3, seconds: 15,
        byScore: [[], [], [{ do: 'permanent', target: 'int', amount: 5 }], [{ do: 'permanent', target: 'int', amount: 5 }, { do: 'xp', amount: 1 }]],
      } }]),
      leave,
    ] } },
  },
  {
    id: 18, hostile: false,
    title: t('Sarkofag', 'Sarcophagus'),
    text: t('Potykasz się o wieko sarkofagu wystające z ziemi. Ktoś porysował je od spodu: raz, drugi, dziesiąty. Od środka.', 'You trip over a sarcophagus lid sticking out of the ground. Someone scratched it from below: once, twice, a dozen times. From the inside.'),
    steps: {
      open: {
        text: t('Wieko zsuwa się z hukiem. Ciała nie ma, są tylko warstwy bandaży, a pod nimi coś połyskuje. Im głębiej sięgniesz, tym więcej znajdziesz, ale gdzieś czai się klątwa. Obudź ją, a stracisz łup i wstanie strzyga.', 'The lid slides off with a crash. There is no body, only layers of wrappings with something glinting below. The deeper you reach the more you find, but a curse lurks somewhere. Wake it and you lose the loot as the strzyga rises.'),
        options: [opt(t('Sięgam do środka', 'Reach inside'), [{ do: 'puzzle', puzzle: {
          kind: 'dig', theme: 'tomb', helper: { attribute: 'str' }, stat: 'int', layers: 5, curses: 1,
          bottom: [{ do: 'item', item: 'pharaohAmulet' }],
          bust: [{ do: 'fight', enemies: ['strzyga'], onWin: [{ do: 'randomItem' }] }],
        } }])],
      },
      start: { options: [
      opt(t('Otwieram (S)', 'Open it (Str)'), [{
        do: 'test', passText: t('Napierasz ramieniem i ciężkie wieko ustępuje.', 'You push with your shoulder and the heavy lid gives way.'), failText: t('Zabrakło Ci siły, by zepchnąć ciężkie wieko.', 'You lacked the strength to push the heavy lid.'), attribute: 'str',
        pass: [{ do: 'goto', step: 'open' }],
        fail: [{ do: 'goto', step: 'stuck' }],
      }]),
      leave,
    ] },
      stuck: {
        text: t('Wieko drgnęło, ale nie ustąpiło. Możesz spróbować jeszcze raz, z całych sił, albo podważyć je czymś.', 'The lid shifted but did not give. You can try once more with all your might, or pry it open.'),
        options: [
          opt(t('Napieram jeszcze raz', 'Push once more'), [{ do: 'test', passText: t('Z całych sił napierasz i wieko z hukiem się zsuwa.', 'You push with all your might and the lid slides off with a crash.'), failText: t('Wieko ani drgnie, a ręce drżą Ci z wysiłku. Sarkofag zostaje zamknięty.', 'The lid does not budge and your arms shake with effort. The sarcophagus stays shut.'), attribute: 'str', modifier: -10, pass: [{ do: 'goto', step: 'open' }] }]),
          opt(t('Podważam wieko', 'Pry the lid'), [{ do: 'test', passText: t('Znajdujesz szczelinę, wsuwasz w nią ostrze jak dźwignię i wieko ustępuje.', 'You find a gap, slide a blade in as a lever and the lid gives way.'), failText: t('Nie znajdujesz punktu podparcia: wieko jest spasowane zbyt dokładnie. Sarkofag zostaje zamknięty.', 'You find nowhere to lever it: the lid fits too tightly. The sarcophagus stays shut.'), attribute: 'int', pass: [{ do: 'goto', step: 'open' }] }]),
          leave,
        ],
      },
    },
  },
  {
    id: 19, hostile: false,
    title: t('Szczęśliwa moneta', 'The lucky coin'),
    text: t('Myrmid tasuje trzy karty na pniu. Poza nimi nie ma przy sobie nic: mówi, że resztę zabrał mu świat. „Znajdź Królową albo spróbuj mnie oszukać, a dostaniesz szczęśliwą monetę. Stawka: 1 zł.”', 'A Myrmid shuffles three cards on a stump. He owns nothing else: the world took the rest, he says. "Find the Queen or try to fool me and my lucky coin is yours. The stake is 1 gold."'),
    steps: { start: { options: [
      opt(t('Gram uczciwie: śledzę Królową', 'Play fair: follow the Queen'), [{ do: 'puzzle', puzzle: {
        kind: 'cups', helper: { attribute: 'dex' }, stat: 'dex', win: [{ do: 'item', item: 'luckyCoin' }], lose: [{ do: 'gold', amount: -1 }],
      } }], { gold: 1 }),
      opt(t('Podmieniam kartę w rękawie (Zr -10)', 'Swap a card up my sleeve (Dex -10)'), [{
        do: 'test', passText: t('Karta znika w rękawie tak zręcznie, że Myrmid niczego nie zauważa. Z grymasem oddaje Ci szczęśliwą monetę.', 'The card vanishes up your sleeve so smoothly the Myrmid sees nothing. With a grimace he hands you the lucky coin.'), failText: t('Ręka była za wolna: Myrmid łapie Cię za nadgarstek i karta wysuwa się z rękawa. Za oszustwo musisz zapłacić.', 'Your hand was too slow: the Myrmid grabs your wrist and the card slips out of your sleeve. You pay for cheating.'), attribute: 'dex', modifier: -10,
        pass: [{ do: 'item', item: 'luckyCoin' }],
        fail: [{ do: 'gold', amount: -3 }, { do: 'roll', die: 6, table: [{ upTo: 1, then: [{ do: 'fight', enemies: ['bandit'] }] }, { upTo: 6, then: [] }] }],
      }]),
      leave,
    ] } },
  },
  {
    id: 20, hostile: true,
    title: t('Pułapka', 'Ambush'),
    text: t('W ziemię przed Tobą wbija się strzała. Głos z ukrycia, drżący i zmęczony, woła: rzuć broń i nie ruszaj się! Ci ludzie czegoś się boją.', 'An arrow thuds into the ground before you. A hidden voice, shaking and weary, calls: drop your weapon and stand still! These people are afraid of something.'),
    steps: { start: { options: [
      opt(t('Rzucam broń', 'Drop my weapon'), [{ do: 'loseAll' }, { do: 'stuck', rounds: 1 }]),
      opt(t('Uciekam (Zr -10, potem Zr)', 'Run (Dex -10, then Dex)'), [{
        do: 'test', passText: t('Rzucasz się w bok, zanim padnie druga strzała...', 'You throw yourself aside before the second arrow flies...'), failText: t('Za wolno: strzała trafia Cię, zanim zrobisz krok, a bandyci wychodzą z ukrycia.', 'Too slow: an arrow hits you before you take a step, and the bandits come out of hiding.'), attribute: 'dex', modifier: -10,
        pass: [{ do: 'test', passText: t('...i znikasz w zaroślach. Bandyci zostają w tyle.', '...and vanish into the bushes. The bandits are left behind.'), failText: t('...ale bandyci są szybsi. Strzała Cię drasnęła i już Cię otaczają.', '...but the bandits are faster. An arrow grazes you and they close in.'), attribute: 'dex', pass: [{ do: 'move', direction: 'back', distance: 1 }], fail: [{ do: 'vitality', amount: -3 }, { do: 'fight', enemies: ['bandit', 'bandit', 'bandit'], onWin: [{ do: 'gold', amount: 5 }, { do: 'randomItem' }] }] }],
        fail: [{ do: 'vitality', amount: -3 }, { do: 'fight', enemies: ['bandit', 'bandit', 'bandit'], onWin: [{ do: 'gold', amount: 5 }, { do: 'randomItem' }] }],
      }]),
      opt(t('Walczę (Zr -10)', 'Fight (Dex -10)'), [{ do: 'test', passText: t('Uskakujesz przed strzałą i dobywasz broni.', 'You dodge the arrow and draw your weapon.'), failText: t('Zanim dobędziesz broni, strzała wbija Ci się w ramię.', 'Before you can draw, an arrow sinks into your arm.'), attribute: 'dex', modifier: -10, fail: [{ do: 'vitality', amount: -3 }] }, { do: 'fight', enemies: ['bandit', 'bandit', 'bandit'], onWin: [{ do: 'gold', amount: 5 }, { do: 'randomItem' }] }]),
    ] } },
  },
  {
    id: 21, hostile: true,
    title: t('Licho', 'Licho'),
    text: t('Z mgły wynurza się Licho, jednooki zwiastun nieszczęścia. Patrzy na Ciebie tak, jakby już wiedział, jak to się skończy. Szykuj się do walki!', 'Licho, the one-eyed herald of misfortune, steps out of the mist. It looks at you as if it already knows how this ends. Get ready to fight!'),
    steps: fightOnly(['licho']),
  },
  {
    id: 22, hostile: false,
    title: t('Księga I', 'Book I'),
    text: t('Wśród wraków karawany leży zdobiona księga, jedyna rzecz, której rabusie nie ruszyli. To Księga Wiedzy Rycerskiej. Czytaj ją raz na rundę: każda lektura to słowo do odszyfrowania z rozsypanych liter. 3 udane lektury dają +5 do Walki.', 'Among the wrecks of a caravan lies an ornate book, the one thing the robbers left alone. It is the Book of Knightly Lore. Read it once a round: each reading is a word to decode from scattered letters. 3 good readings give +5 Combat.'),
    steps: single([{ do: 'item', item: 'bookKnight' }], t('Zabieram księgę', 'Take the book')),
  },
  {
    id: 23, hostile: false, terrains: ['cave'],
    title: t('Jaskinia', 'The cave'),
    text: t('W oddali widać wejście do jaskini. Z jej wnętrza wieje ciepłe powietrze, jakby coś tam oddychało.', 'In the distance you see the mouth of a cave. Warm air drifts out of it, as if something breathes inside.'),
    steps: { start: { options: [
      opt(t('Wchodzę', 'Go in'), [{ do: 'roll', die: 10, table: [
        { upTo: 2, then: [{ do: 'fightRandom' }] },
        { upTo: 4, then: [{ do: 'camp' }] },
        { upTo: 6, then: [] },
        { upTo: 8, then: [{ do: 'camp' }, { do: 'test', passText: t('Zręcznie schodzisz po śliskich skałach do kępy rzadkich ziół.', 'You climb nimbly down the slippery rocks to a patch of rare herbs.'), failText: t('Skały są zbyt śliskie, by zejść do ziół. Rezygnujesz i odpoczywasz.', 'The rocks are too slippery to reach the herbs. You give up and rest.'), attribute: 'dex', pass: [{ do: 'herbs', amount: 2 }] }] },
        { upTo: 10, then: [{ do: 'camp' }, { do: 'test', passText: t('W ciemności rozpoznajesz znaki dawnych mieszkańców i trafiasz na ich skrytkę. Zostawili ją w pośpiechu.', 'In the dark you read the marks of the old dwellers and find their hiding place. They left it in a hurry.'), failText: t('Znaki na ścianach powtarzają się, ale nie umiesz ich odczytać. Ktoś próbował je zeskrobać. Odpoczywasz i wychodzisz z pustymi rękami.', 'The marks on the walls repeat, but you cannot read them. Someone tried to scrape them off. You rest and leave empty-handed.'), attribute: 'int', pass: [{ do: 'randomItem' }, { do: 'gold', amount: 5 }] }] },
      ] }]),
      leave,
    ] } },
  },
  {
    id: 24, hostile: true,
    title: t('Śpiew czarownicy', "The witch's song"),
    text: t('Z mgły dobiega głęboki, przejmujący śpiew kobiety, a w nim Twoje imię. Nuć kontrmelodię: każdy dobry ton osłabia urok.', 'From the mist comes a deep, haunting woman\'s song, and in it your name. Hum a counter-tune: every right note weakens the spell.'),
    steps: single([{ do: 'puzzle', puzzle: {
      kind: 'sequence', theme: 'witch', stat: 'wil', length: 5,
      byScore: [WITCH_SPELL, WITCH_SPELL, WITCH_SPELL, [{ do: 'stuck', rounds: 1 }], [{ do: 'stuck', rounds: 1 }], WITCH_FIGHT],
    } }], t('Nucę kontrmelodię (SW: wolniejszy śpiew)', 'Hum a counter-tune (Wil: a slower song)')),
  },
  {
    id: 25, hostile: false,
    title: t('Banda', 'The band'),
    text: t('Widzisz blask ogniska i słyszysz ściszone głosy. Ktoś siedzi tu tak, jakby od dawna nie spał.', 'You see firelight and hear hushed voices. Whoever sits there looks like they have not slept in a long time.'),
    steps: {
      start: { options: [
        opt(t('Zakradam się (Zr)', 'Sneak closer (Dex)'), [{ do: 'test', passText: t('Bezszelestnie podchodzisz do samego ogniska.', 'You creep right up to the fire without a sound.'), failText: t('Pod Twoją stopą trzaska gałąź. Ktoś przy ognisku zrywa się na nogi.', 'A twig snaps under your foot. Someone at the fire jumps up.'), attribute: 'dex', pass: [{ do: 'goto', step: 'camp' }], fail: [{ do: 'goto', step: 'spotted' }] }]),
        opt(t('Podchodzę otwarcie', 'Walk up openly'), [{ do: 'goto', step: 'camp' }]),
        leave,
      ] },
      camp: {
        text: t('Pięciu Nomadów siedzi przy ognisku, nad którym smaży się dziczyzna. Rozmawiają o drogach, które zniknęły z map.', 'Five Nomads sit by a fire with game roasting over it. They talk about roads that vanished from the maps.'),
        options: [
          opt(t('Zagaduję (Ch)', 'Talk to them (Cha)'), [{ do: 'test', passText: t('Nomadzi śmieją się z Twojej opowieści i zapraszają Cię do ognia.', 'The Nomads laugh at your story and invite you to the fire.'), failText: t('Twoje słowa brzmią podejrzanie i Nomadzi sięgają po łuki.', 'Your words sound suspicious and the Nomads reach for their bows.'), attribute: 'cha', raceBonus: { race: 'nomads', amount: 10 }, pass: [{ do: 'camp' }, { do: 'food', amount: 1 }, { do: 'effect', target: 'all', amount: 5, rounds: 1 }, { do: 'goto', step: 'learn' }], fail: [{ do: 'goto', step: 'spotted' }] }]),
          leave,
        ],
      },
      spotted: {
        text: t('Nomadzi celują do Ciebie z łuków. W ostatnich dniach zbyt wielu obcych okazało się czymś gorszym, niż się wydawało.', 'The Nomads aim their bows at you. In recent days too many strangers have proved worse than they seemed.'),
        options: [
          opt(FIGHT, [{ do: 'fight', enemies: ['nomadWarrior', 'nomadWarrior', 'nomadWarrior', 'nomadWarrior', 'nomadWarrior'], onWin: [{ do: 'gold', amount: 10 }, { do: 'item', item: 'longBow' }, { do: 'food', amount: 5 }] }]),
          opt(t('Odchodzę', 'Back away'), []),
        ],
      },
      learn: {
        text: t('Dołączasz do ogniska. Możesz spróbować nauczyć się czegoś od Nomadów, którzy widzieli więcej dróg niż ktokolwiek.', 'You join the fire. You could try to learn something from the Nomads, who have seen more roads than anyone.'),
        options: [opt(t('Słucham opowieści łowców (Ch)', 'Listen to the hunters (Cha)'), [{ do: 'test', passText: t('Łowcy chętnie dzielą się z Tobą sekretami tropienia.', 'The hunters gladly share their tracking secrets with you.'), failText: t('Łowcy szybko tracą ochotę na rozmowę z obcym i milkną.', 'The hunters soon lose interest in talking to a stranger and fall silent.'), attribute: 'cha', pass: [{ do: 'skill', skill: 'hunt', amount: 5 }] }]), opt(GO, [])],
      },
    },
  },
  {
    id: 26, hostile: false,
    title: t('Księga II', 'Book II'),
    text: t('Pod korzeniami starego drzewa leży Księga Magii Kuglarskiej, owinięta w tłuszczoną skórę, jakby ktoś miał po nią wrócić. Czytaj ją raz na rundę: każda lektura to słowo do odszyfrowania z rozsypanych liter. 3 udane lektury dają +5 do Siły Woli i Charyzmy.', 'Under the roots of an old tree lies the Book of Juggler\'s Magic, wrapped in oiled leather as if someone meant to come back for it. Read it once a round: each reading is a word to decode from scattered letters. 3 good readings give +5 Willpower and Charisma.'),
    steps: single([{ do: 'item', item: 'bookJuggler' }], t('Zabieram księgę', 'Take the book')),
  },
  {
    id: 27, hostile: true,
    title: t('Koszmar', 'Nightmare'),
    text: t('We śnie widzisz wędrowca, który wygląda jak Ty. Idzie w ciemność i nie wraca. Sen kończy się Twoją śmiercią.', 'In your sleep you see a wanderer who looks like you. They walk into the dark and do not return. The dream ends with your death.'),
    steps: single([{
      do: 'test', passText: t('Siłą woli wyrywasz się ze snu, zanim ciemność zamknie się nad Tobą.', 'By force of will you tear yourself out of the dream before the dark closes over you.'), failText: t('Nie potrafisz się obudzić i koszmar dobiega końca. Budzisz się z lękiem, który nie chce odejść.', 'You cannot wake and the nightmare plays out. You wake with a fear that will not leave.'), attribute: 'wil',
      fail: [{ do: 'effect', target: 'all', amount: -10, rounds: 1 }, { do: 'condition', id: 'nightmare', name: t('Koszmar', 'Nightmare'), test: 'wil', each: [{ do: 'effect', target: 'all', amount: -10, rounds: 1 }] }],
    }], t('Budzę się (SW)', 'Wake up (Wil)')),
  },
  {
    id: 28, hostile: true,
    title: t('Zaraza', 'Plague'),
    text: t('Wkraczasz w ruiny katakumb. Na ścianach widnieją setki odcisków dłoni, wszystkie na tej samej wysokości. Powietrze jest ciężkie od zarazy.', 'You walk into the ruins of catacombs. Hundreds of handprints cover the walls, all at the same height. The air is heavy with plague.'),
    steps: single([{
      do: 'test', passText: t('Twój organizm jest silny i zaraza Cię omija.', 'Your body is strong and the plague passes you by.'), failText: t('Organizm nie daje rady: zaraza wnika w Twoje ciało.', 'Your body cannot fight it: the plague gets into you.'), attribute: 'str',
      fail: [{ do: 'vitality', amount: -4 }, { do: 'effect', target: 'stamina', amount: -1, rounds: 1 }, { do: 'condition', id: 'plague', name: t('Zaraza', 'Plague'), test: 'str', each: [{ do: 'vitality', amount: -4 }, { do: 'effect', target: 'stamina', amount: -1, rounds: 1 }] }],
    }], t('Opieram się zarazie (S)', 'Fight off the sickness (Str)')),
  },
  {
    id: 29, hostile: false,
    title: t('Runiczny kowal', 'The runic smith'),
    text: t('Skałogrzmot w kowalskim fartuchu oferuje nałożenie runy na Twoją broń za 6 zł. Najpierw pyta, po co idziesz w ciemność, bo coraz mniej ludzi wraca z odpowiedzią.', 'A Flintborn in a smith\'s apron offers to set a rune on your weapon for 6 gold. First he asks why you walk into the dark, for fewer and fewer come back with an answer.'),
    steps: {
      start: { options: [
        opt(t('„Chronić swoich bliskich”', '"To protect the ones I love"'), [{ do: 'goto', step: 'forge' }]),
        opt(t('„Zdobyć władzę nad światem”', '"To rule the world"'), [{ do: 'goto', step: 'refused' }]),
        leave,
      ] },
      refused: { text: t('Kowal odwraca się do paleniska. „Nie kuję dla tyranów.”', 'The smith turns back to his forge. "I do not forge for tyrants."'), options: [leave] },
      forge: {
        text: t('Kowal kiwa głową i podaje Ci młot. „Runę wykuwamy razem. Uderzaj, gdy stal rozbłyśnie. Trzy celne ciosy i sam wybierzesz runę.”', 'The smith nods and hands you a hammer. "We forge the rune together. Strike when the steel flares. Three true blows and you choose the rune yourself."'),
        options: [
          opt(t('Płacę i kuję', 'Pay and forge'), [{ do: 'puzzle', puzzle: {
            kind: 'forge', helper: { attribute: 'str' }, stat: 'str', strikes: 3,
            byScore: [
              [{ do: 'gold', amount: 3 }],
              [{ do: 'roll', die: 10, table: [{ upTo: 4, then: [{ do: 'gold', amount: 3 }] }, { upTo: 10, then: [{ do: 'rune' }] }] }],
              [{ do: 'rune' }],
              [{ do: 'goto', step: 'choose' }],
            ],
          } }], { gold: 6 }),
          leave,
        ],
      },
      choose: {
        text: t('Stal śpiewa pod młotem. „Mistrzowska robota! Którą runę wykuć?”', 'The steel sings under the hammer. "Masterly work! Which rune shall it be?"'),
        options: [
          opt(t('Zatruta: przeciwnik traci 1 Żyw. co rundę', 'Venom: the foe loses 1 Vitality each round'), [{ do: 'rune', rune: 'venom' }]),
          opt(t('Ostra: +1 obrażeń na pancerz', 'Sharp: +1 damage against armour'), [{ do: 'rune', rune: 'sharp' }]),
          opt(t('Precyzyjna: +5 do Walki tą bronią', 'Precise: +5 Combat with this weapon'), [{ do: 'rune', rune: 'precise' }]),
          opt(t('Porażająca: ogłusza przy 3. trafieniu', 'Stunning: stuns on the 3rd hit'), [{ do: 'rune', rune: 'stunning' }]),
          opt(t('Przebijająca: omija pancerz', 'Piercing: goes through armour'), [{ do: 'rune', rune: 'piercing' }]),
        ],
      },
    },
  },
  {
    id: 30, hostile: true,
    title: t('Leszy', 'Leshy'),
    text: t('Drogę zastępuje Ci Leszy, pół-człowiek, pół-byk, z gałęziami zamiast rogów. Strażnik lasu, który stracił las: w jego oczach został sam szał. Szykuj się do walki!', 'Leshy bars your way, half man, half bull, with branches for horns. A guardian who lost his forest: only fury is left in his eyes. Get ready to fight!'),
    steps: fightOnly(['leszy'], [{ do: 'item', item: 'minotaurAxe' }]),
  },
  {
    id: 31, hostile: false,
    title: t('Rozpadająca się chata', 'The crumbling hut'),
    text: t('Przed Tobą stoi rozpadająca się chata. W oknie pali się światło, ale kurz na progu leży nietknięty od lat.', 'A crumbling hut stands before you. A light burns in the window, but the dust on the threshold has lain untouched for years.'),
    steps: { start: { options: [
      opt(t('Przeszukuję półkę po półce (Int: słyszysz trzeszczenie stropu)', 'Search shelf by shelf (Int: you hear the roof creak)'), [{ do: 'puzzle', puzzle: {
        kind: 'dig', theme: 'hut', helper: { attribute: 'dex' }, stat: 'int', layers: 5, curses: 1,
        bust: [{ do: 'vitality', amount: -6 }, { do: 'effect', target: 'all', amount: -10, rounds: 2 }],
        bottom: [{ do: 'randomItem' }, { do: 'gold', amount: 2 }],
      } }]),
      leave,
    ] } },
  },
  {
    id: 33, hostile: false, terrains: ['mountains'],
    title: t('Dolina nieskończoności', 'Valley of infinity'),
    text: t('Dolina jest bujna i cicha, jakby rozpad świata ominął ją szerokim łukiem. Wodospad wpada do niewielkiego zbiornika. Warto się zastanowić, dlaczego akurat to miejsce przetrwało.', 'The valley is lush and quiet, as if the unravelling of the world passed it by. A waterfall pours into a small pool. It is worth wondering why this place of all places survived.'),
    steps: { start: { options: [
      opt(t('Rozbijam obóz', 'Make camp'), [{ do: 'camp' }, { do: 'effect', target: 'all', amount: 10, rounds: 1 }]),
      opt(t('Zbieram prowiant (1 Wt.)', 'Gather food (1 Stamina)'), [{ do: 'effect', target: 'stamina', amount: -1, rounds: 1 }, { do: 'food', amount: 2 }]),
      leave,
    ] } },
  },
  {
    id: 34, hostile: false,
    title: t('Opuszczona wieża', 'The abandoned tower'),
    text: t('Przed Tobą stoi opuszczona kamienna wieża. W oknach nie ma szkła, ale też nie czuć w nich wiatru. Na szczycie podobno stoi zamknięty skarbiec.', 'An abandoned stone tower stands before you. The windows hold no glass, yet no wind comes through them. They say a locked vault stands at the top.'),
    steps: { start: { options: [
      opt(t('Wchodzę na szczyt (Zr +10)', 'Climb to the top (Dex +10)'), [{
        do: 'test', passText: t('Zwinnie wspinasz się po kruszących się schodach. Ze szczytu widzisz całą okolicę.', 'You climb the crumbling stairs nimbly. From the top you see the whole land around.'), failText: t('Stopień kruszy się pod nogą i spadasz kilka pięter w dół.', 'A step crumbles under your foot and you fall several floors.'), attribute: 'dex', modifier: 10,
        pass: [{ do: 'peek' }, { do: 'goto', step: 'top' }],
        fail: [{ do: 'halfVitality' }, { do: 'effect', target: 'all', amount: -20, rounds: 1 }],
      }]),
      leave,
    ] }, top: {
      text: t('Ze szczytu widzisz całą okolicę i pustki między jej fragmentami. Obok stoją okute drzwi skarbca z zamkiem z sześciu run.', 'From the top you see the whole land and the voids between its fragments. Beside you stands the iron-bound vault door with a lock of six runes.'),
      options: [
        opt(t('Łamię szyfr skarbca (zamek, Int: dodatkowa próba)', 'Crack the vault (lock, Int: an extra try)'), [{ do: 'puzzle', puzzle: {
          kind: 'lock', helper: { attribute: 'int' }, stat: 'int', length: 3, symbols: 6, tries: 5,
          win: [{ do: 'randomItem', rare: true }, { do: 'gold', amount: 5 }],
          lose: [{ do: 'hit', damage: 3 }],
        } }]),
        opt(t('Schodzę na dół', 'Climb down'), []),
      ],
    } },
  },
  {
    id: 35, hostile: true,
    title: t('Inferno', 'Inferno'),
    text: t('Płomienie biegną po ziemi bez dymu i bez drewna: pożerają samą materię świata. Uciekaj do bezpiecznego brzegu! Każde zetknięcie z ogniem kosztuje 2 Żyw.', 'Flames race across the ground with no smoke and no fuel: they eat the very matter of the world. Run for the safe edge! Every touch of the flames costs 2 Vit.'),
    steps: single([{ do: 'loseSpeed' }, { do: 'puzzle', puzzle: {
      kind: 'escape', theme: 'fire', stat: 'dex',
      win: [], lose: [{ do: 'vitality', amount: -4 }], burn: [{ do: 'vitality', amount: -2 }],
    } }], t('Uciekam przed ogniem (Zr: ogień wolniej się szerzy)', 'Outrun the fire (Dex: it spreads slower)')),
  },
  {
    id: 36, hostile: false, terrains: ['fields'],
    title: t('Kamień skupienia', 'The focus stone'),
    text: t('Na środku polany leży idealnie gładki kamień. Trawa rośnie wokół niego w ciasny krąg, jakby ktoś siadał tu przez lata i myślał.', 'In the middle of a meadow lies a perfectly smooth stone. The grass grows around it in a tight ring, as if someone sat here for years, thinking.'),
    steps: { start: { options: [
      opt(t('Medytuję (Int: szersza strefa skupienia)', 'Meditate (Int: a wider zone of focus)'), [{ do: 'puzzle', puzzle: {
        kind: 'hold', stat: 'int', seconds: 10,
        byScore: [[], [{ do: 'effect', target: 'all', amount: 5, rounds: 2 }], [{ do: 'effect', target: 'all', amount: 10, rounds: 2 }], [{ do: 'effect', target: 'all', amount: 10, rounds: 3 }, { do: 'xp', amount: 1 }]],
      } }]),
      leave,
    ] } },
  },
  {
    id: 37, hostile: false,
    title: t('Siłowanie na rękę', 'Arm wrestling'),
    text: t('Skałogrzmot siedzący na pniu proponuje siłowanie na rękę o tajemniczą nagrodę. Mówi, że wygrywał z każdym, ale ostatnio nikt nie przychodzi. Przegrany płaci 2 zł.', 'A Flintborn on a stump offers an arm-wrestling match for a mystery prize. He says he beat everyone, but lately no one comes. The loser pays 2 gold.'),
    steps: { start: { options: [
      opt(t('Siłuję się (S: przewaga na starcie i mocniejszy chwyt)', 'Wrestle (Str: a head start and a stronger grip)'), [{ do: 'puzzle', puzzle: {
        kind: 'tug', stat: 'str', win: [{ do: 'item', item: 'bookStonemason' }], lose: [{ do: 'gold', amount: -2 }],
      } }]),
      leave,
    ] } },
  },
  {
    id: 38, hostile: false, terrains: ['cave'],
    title: t('Niedostępna jaskinia', 'The sealed cave'),
    text: t('Jeden olbrzymi kamień w skale wygląda nienaturalnie: ktoś go tu zatoczył. Obok wyryto pięć run, a pod nimi trzy puste wgłębienia. Co chciano ukryć?', 'One huge boulder in the rock looks out of place: someone rolled it here. Beside it five runes are carved, with three empty hollows below. What was meant to stay hidden?'),
    steps: {
      start: { options: [
        opt(t('Przesuwam kamień (S -20)', 'Push the boulder (Str -20)'), [{ do: 'test', passText: t('Głaz z jękiem przesuwa się w bok.', 'The boulder groans and slides aside.'), failText: t('Napierasz, ale głaz jest dla Ciebie zbyt ciężki.', 'You push, but the boulder is too heavy for you.'), attribute: 'str', modifier: -20, pass: [{ do: 'goto', step: 'treasure' }], fail: [{ do: 'goto', step: 'again' }] }]),
        opt(t('Badam runy wyryte w skale', 'Study the runes carved in the rock'), [{ do: 'puzzle', puzzle: {
          kind: 'lock', helper: { attribute: 'int' }, stat: 'int', length: 3, symbols: 5, tries: 5,
          win: [{ do: 'goto', step: 'treasure' }], lose: [{ do: 'goto', step: 'again' }],
        } }]),
        leave,
      ] },
      again: { text: t('Kamień ani drgnie.', 'The boulder does not move.'), options: [
        opt(t('Jeszcze raz (S -30)', 'Again (Str -30)'), [{ do: 'test', passText: t('Ostatkiem sił przesuwasz głaz!', 'With the last of your strength you move the boulder!'), failText: t('Głaz nie ruszył się ani o palec. Odchodzisz z niczym.', 'The boulder did not move an inch. You leave with nothing.'), attribute: 'str', modifier: -30, pass: [{ do: 'goto', step: 'treasure' }] }]),
        leave,
      ] },
      treasure: { text: t('Za kamieniem kryje się skarb, zostawiony przez kogoś, kto liczył, że wróci!', 'Behind the boulder lies a treasure, left by someone who hoped to return!'), options: [
        opt(t('Zabieram wszystko', 'Take it all'), [{ do: 'gold', amount: 10 }, { do: 'item', item: 'chainmail' }, { do: 'item', item: 'healingElixir' }]),
      ] },
    },
  },
  {
    id: 39, hostile: true,
    title: t('Złośliwe skrzaty', 'Spiteful skrzaty'),
    text: t('Drobne, włochate skrzaty wpadają na Ciebie z piskiem, jakby uciekały przed czymś, czego nie widzisz. Krążą dookoła i szarpią Cię za płaszcz.', 'Small, hairy skrzaty burst upon you squealing, as if fleeing something you cannot see. They run circles around you and tug at your cloak.'),
    steps: single([{ do: 'test', passText: t('Krzyczysz groźnie, a skrzaty rozbiegają się z piskiem.', 'You roar at them and the skrzaty scatter squealing.'), failText: t('Skrzaty śmieją się z Twoich gróźb i rzucają się na Ciebie całą gromadą.', 'The imps laugh at your threats and pounce on you all at once.'), attribute: 'cha', fail: [{ do: 'fight', enemies: ['skrzat', 'skrzat', 'skrzat', 'skrzat', 'skrzat', 'skrzat'] }] }], t('Straszę je (Ch)', 'Scare them off (Cha)')),
  },
  {
    id: 40, hostile: true,
    title: t('Wilkołaki na tropie', 'Werewolves on the trail'),
    text: t('Dwa wilkołaki o rozjarzonych ślepiach idą po Twoich śladach. Idą tak, jakby wiedziały, dokąd zmierzasz.', 'Two werewolves with glowing eyes follow your tracks. They walk as if they know where you are headed.'),
    steps: fightOnly(['wilkolak', 'wilkolak'], [{ do: 'randomItem' }, { do: 'gold', amount: 4 }]),
  },
  {
    id: 42, hostile: true,
    title: t('Przepaść', 'The chasm'),
    text: t('Przed Tobą uskok szerokości dziesięciu metrów, zbyt równy, by powstał sam. Krawędzie są ostre jak cięcie nożem. Prosto nie przejdziesz.', 'A rift ten metres wide opens before you, too even to be natural. Its edges are sharp as a knife cut. You cannot go straight on.'),
    steps: { start: { options: [
      opt(t('Skaczę: rozbieg, wybicie, lądowanie (Zr: szersza strefa)', 'Jump: run-up, take-off, landing (Dex: a wider zone)'), [{ do: 'puzzle', puzzle: {
        kind: 'climb', theme: 'leap', stat: 'dex', strikes: 3,
        byScore: [[{ do: 'death' }], [{ do: 'halfVitality' }, { do: 'move', direction: 'back', distance: 1 }], [{ do: 'move', direction: 'forward', distance: 1 }], [{ do: 'move', direction: 'forward', distance: 1 }, { do: 'xp', amount: 1 }]],
      } }]),
      opt(t('Zawracam', 'Turn back'), [{ do: 'move', direction: 'back', distance: 1 }]),
    ] } },
  },
  {
    id: 44, hostile: true,
    title: t('Niestabilny teren', 'Unstable ground'),
    text: t('Ziemia zaczyna się chybotać i po chwili cały fragment dryfuje, jakby świat próbował Cię przestawić w inne miejsce.', 'The ground begins to sway and the whole fragment drifts, as if the world were trying to move you elsewhere.'),
    steps: single([{ do: 'roll', die: 10, table: [
      { upTo: 2, then: [{ do: 'move', direction: 'left', distance: 'd6half' }] },
      { upTo: 5, then: [{ do: 'move', direction: 'forward', distance: 'd6half' }] },
      { upTo: 8, then: [{ do: 'move', direction: 'back', distance: 'd6half' }] },
      { upTo: 10, then: [{ do: 'move', direction: 'right', distance: 'd6half' }] },
    ] }], t('Trzymam się!', 'Hold on!')),
  },
  {
    id: 45, hostile: true,
    title: t('Bies', 'The Bies'),
    text: t('Z mroku dochodzi ryk, a potem wyskakuje Bies, kudłaty i rogaty, pół człowiek, pół kozioł. Jest wygłodzony i wystraszony, więc tym groźniejszy!', 'A roar sounds from the dark, then a shaggy, horned Bies leaps out, half man, half goat. It is starved and frightened, and so all the more dangerous!'),
    steps: fightOnly(['bies'], [{ do: 'item', item: 'beastFur' }]),
  },
  {
    id: 46, hostile: true,
    title: t('Jadowity wąż', 'Venomous snake'),
    text: t('Wąż wysuwa się z szarej trawy, długi i błyszczący, wcale nie płochliwy. Atakuje!', 'A snake slides out of the grey grass, long and glistening, not shy at all. It strikes!'),
    steps: single([{
      do: 'test', passText: t('Odskakujesz w ostatniej chwili i kły zamykają się w powietrzu.', 'You leap aside at the last moment and the fangs snap shut on air.'), failText: t('Wąż był szybszy: kły wbijają Ci się w łydkę.', 'The snake was faster: its fangs sink into your leg.'), attribute: 'dex',
      fail: [{ do: 'vitality', amount: -3 }, { do: 'test', passText: t('Twój organizm zwalcza jad.', 'Your body fights off the venom.'), failText: t('Jad rozchodzi się po ciele i słabniesz.', 'The venom spreads through you and you weaken.'), attribute: 'str', modifier: -10, fail: [{ do: 'effect', target: 'all', amount: -15, rounds: 2 }, { do: 'effect', target: 'stamina', amount: -1, rounds: 1 }] }],
    }], t('Unikam (Zr)', 'Dodge (Dex)')),
  },
  {
    id: 47, hostile: false,
    title: t('Opiekun', 'The keeper'),
    text: t('Opiekun niesie pęk ziół i leśnych owoców. Zbiera tylko rośliny, które jeszcze rosną: nie wie, na jak długo. Za 2 zł. sprzeda Ci 2 losowe zioła.', 'A Keeper carries a bundle of herbs and forest fruit. He gathers only what still grows: he does not know for how long. For 2 gold he will sell you 2 random herbs.'),
    steps: { start: { options: [
      opt(t('Kupuję zioła (2 zł.)', 'Buy herbs (2 gold)'), [{ do: 'herbs', amount: 2 }], { gold: 2 }),
      opt(t('Proszę o naukę (Ogł -10)', 'Ask him to teach me (Cha -10)'), [{ do: 'ifRace', race: 'keepers',
        then: [{ do: 'test', passText: t('Opiekun dostrzega w Tobie zapał i uczy Cię rozpoznawać rośliny.', 'The Keeper sees your eagerness and teaches you to know the plants.'), failText: t('Opiekun nie jest przekonany, że warto Cię uczyć.', 'The Keeper is not convinced you are worth teaching.'), attribute: 'cha', pass: [{ do: 'skill', skill: 'gather', amount: 10 }], fail: [{ do: 'goto', step: 'refused' }] }],
        else: [{ do: 'test', passText: t('Opiekun dostrzega w Tobie zapał i uczy Cię rozpoznawać rośliny.', 'The Keeper sees your eagerness and teaches you to know the plants.'), failText: t('Opiekun nie jest przekonany, że warto Cię uczyć.', 'The Keeper is not convinced you are worth teaching.'), attribute: 'cha', modifier: -10, pass: [{ do: 'skill', skill: 'gather', amount: 10 }], fail: [{ do: 'goto', step: 'refused' }] }] }]),
      opt(t('Gram z nim w pary ziół (1 zł, Int: dłużej widzisz karty)', 'Play herb pairs with him (1 gold, Int: a longer look)'), [{ do: 'puzzle', puzzle: {
        kind: 'pairs', helper: { attribute: 'int' }, stat: 'int', pairs: 6, moves: 8,
        byScore: [[], ...[1, 2, 3, 4, 5, 6].map((n): Outcome[] => [{ do: 'herbs', amount: n }])],
      } }], { gold: 1 }),
      leave,
    ] },
    refused: {
      text: t('Opiekun kręci głową: „Nie dziś, wędrowcze”. Zioła wciąż chętnie sprzeda, a na partyjkę też się zgodzi.', '"Not today, wanderer," the Keeper says, shaking his head. He will still sell you herbs, and play a round.'),
      options: [
        opt(t('Kupuję zioła (2 zł.)', 'Buy herbs (2 gold)'), [{ do: 'herbs', amount: 2 }], { gold: 2 }),
        opt(t('Gram z nim w pary ziół (1 zł, Int: dłużej widzisz karty)', 'Play herb pairs with him (1 gold, Int: a longer look)'), [{ do: 'puzzle', puzzle: {
          kind: 'pairs', helper: { attribute: 'int' }, stat: 'int', pairs: 6, moves: 8,
          byScore: [[], ...[1, 2, 3, 4, 5, 6].map((n): Outcome[] => [{ do: 'herbs', amount: n }])],
        } }], { gold: 1 }),
        leave,
      ],
    } },
  },
  {
    id: 48, hostile: true,
    title: t('Zastawiona pułapka', 'Trapped ground'),
    text: t('Ktoś gęsto usiał teren pułapkami, starannie, jakby czekał na kogoś konkretnego. Gdy słońce wychodzi zza chmur, w trawie błyskają ostrza.', 'Someone has riddled the ground with traps, carefully, as if waiting for someone in particular. When the sun comes out, blades glint in the grass.'),
    steps: { start: { options: [
      opt(t('Wypatruję pułapek i przechodzę', 'Spot the traps and cross'), [{ do: 'puzzle', puzzle: {
        kind: 'traps', helper: { attribute: 'dex' }, stat: 'dex', traps: 6,
        win: [{ do: 'xp', amount: 1 }],
        hit: [{ do: 'hit', damage: 4 }, { do: 'effect', target: 'stamina', amount: -1, rounds: 1 }],
      } }]),
      opt(t('Cofam się', 'Step back'), [{ do: 'move', direction: 'back', distance: 1 }]),
      opt(t('Obchodzę w lewo', 'Go around to the left'), [{ do: 'move', direction: 'left', distance: 1 }]),
    ] } },
  },
  {
    id: 49, hostile: true,
    title: t('Żmij', 'The Zmij'),
    text: t('Z nieba opada kreatura: lew, człowiek i skrzydlaty nietoperz w jednym, zlepiona z odłamków kilku stworzeń. Nie masz dokąd uciec!', 'A creature drops from the sky: lion, man and winged bat in one, stitched from the shards of several beasts. There is nowhere to run!'),
    steps: fightOnly(['zmij'], [{ do: 'permanent', target: 'com', amount: 5 }]),
  },
  {
    id: 50, hostile: false,
    title: t('Ruletka', 'Roulette'),
    text: t('Trzy skrzynie stoją pośrodku ścieżki, jakby ktoś je tu zostawił specjalnie dla Ciebie. Jedna kryje skarb, jedna jest pusta, jedna wybucha. Na każdej wyryto napis, ale tylko jeden mówi prawdę. Otworzysz jedną, reszta zniknie.', 'Three chests stand in the middle of the path as if left here just for you. One holds treasure, one is empty, one explodes. Each bears an inscription, but only one tells the truth. Open one and the rest vanish.'),
    steps: { start: { options: [
      opt(t('Czytam napisy', 'Read the inscriptions'), [{ do: 'puzzle', puzzle: {
        kind: 'chests', helper: { attribute: 'int', modifier: -10 },
        treasure: [{ do: 'randomItem' }, { do: 'randomItem' }, { do: 'gold', amount: 10 }],
        empty: [],
        blast: [{ do: 'vitality', amount: -10 }, { do: 'stuck', rounds: 1 }],
      } }]),
      leave,
    ] } },
  },
  {
    id: 51, hostile: true,
    title: t('Złodziejaszek', 'The pickpocket'),
    text: t('Zwinny skrzat wyskakuje z krzaków, przetrząsa Twój plecak i coś z niego wyciąga. Chowa to za plecami z bezczelnym uśmiechem: powiedz, czego brakuje, a ze wstydu odda zgubę.', 'A nimble skrzat jumps out of the bushes, rummages through your pack and pulls something out. He hides it behind his back with a cheeky grin: say what is missing and he will give it back in shame.'),
    steps: { start: { options: [
      opt(t('Mówię, czego brakuje (Int: dłużej widzisz plecak)', 'Say what is missing (Int: a longer look at the pack)'), [{ do: 'puzzle', puzzle: {
        kind: 'missing', stat: 'int', win: [{ do: 'xp', amount: 1 }, { do: 'gold', amount: 2 }], lose: [],
      } }]),
      opt(t('Gonię go (Zr -10)', 'Chase him (Dex -10)'), [{ do: 'test', passText: t('Doganiasz złodziejaszka, a w ucieczce gubi on kilka monet.', 'You catch up with the thief and he drops a few coins as he flees.'), failText: t('Chochlik jest szybszy, a w pogoni gubisz kilka własnych monet.', 'The imp is faster, and in the chase you drop a few coins of your own.'), attribute: 'dex', modifier: -10, pass: [{ do: 'gold', amount: 2 }], fail: [{ do: 'gold', amount: -3 }] }]),
    ] } },
  },
  {
    id: 52, hostile: false, terrains: ['river', 'lake', 'mountains', 'cave'],
    title: t('Most z kości', 'The bone bridge'),
    text: t('Nad przepaścią wisi most z kości. Między nimi tkwią monety, a po drugiej stronie błyszczy skrzynia. Ktoś zbudował to jako przynętę albo ostrzeżenie. Któreś przęsło jest kruche.', 'A bridge of bones hangs over the gorge. Coins are wedged between the bones, and a chest glints on the far side. Someone built it as bait or as a warning. One of the spans is brittle.'),
    steps: { start: { options: [
      opt(t('Idę po kościach (Zr: słyszysz trzask kruchego przęsła)', 'Walk the bones (Dex: you hear the brittle span crack)'), [{ do: 'puzzle', puzzle: {
        kind: 'dig', theme: 'bridge', helper: { attribute: 'str' }, stat: 'dex', layers: 5, curses: 1,
        loot: [{ do: 'gold', amount: 2 }],
        bottom: [{ do: 'randomItem' }, { do: 'gold', amount: 3 }],
        bust: [{ do: 'hit', damage: 5 }, { do: 'stuck', rounds: 1 }],
      } }]),
      leave,
    ] } },
  },
  {
    id: 53, hostile: false,
    title: t('Wędrowny bard', 'The wandering bard'),
    text: t('Przy drodze siedzi bard z lutnią i gra pieśń, której nikt nie dokończył. Zaprasza Cię do duetu: zagra frazę, a Ty ją powtórz. Z każdą nutą gra szybciej.', 'A bard with a lute sits by the road playing a song no one ever finished. He invites you to a duet: he plays a phrase and you play it back. With every note he plays faster.'),
    steps: { start: { options: [
      opt(t('Gram z nim duet (Ch: wolniejsze tempo)', 'Play a duet (Cha: a slower tempo)'), [{ do: 'puzzle', puzzle: {
        kind: 'sequence', theme: 'lute', stat: 'cha', length: 6, speedUp: true,
        byScore: [[], [], [], [{ do: 'effect', target: 'cha', amount: 10, rounds: 3 }], [{ do: 'effect', target: 'cha', amount: 10, rounds: 3 }],
          [{ do: 'effect', target: 'cha', amount: 10, rounds: 3 }, { do: 'peek' }],
          [{ do: 'effect', target: 'cha', amount: 10, rounds: 5 }, { do: 'peek' }, { do: 'xp', amount: 1 }]],
      } }]),
      leave,
    ] } },
  },
  {
    id: 54, hostile: false,
    title: t('Waga Opiekuna', "The keeper's scales"),
    text: t('Stary Opiekun kładzie przed Tobą sześć monet i wagę. Jedna jest fałszywa i odrobinę cięższa. „Ktoś podmienił już wiele rzeczy w tym świecie”, mruczy. Znajdź ją w dwóch ważeniach, a odda Ci coś cennego.', 'An old Keeper sets six coins and a pair of scales before you. One is false and a little heavier. "Someone has already swapped many things in this world," he mutters. Find it in two weighings and he will give you something precious.'),
    steps: { start: { options: [
      opt(t('Ważę monety (1 zł, Int 40+: trzecie ważenie)', 'Weigh the coins (1 gold, Int 40+: a third weighing)'), [{ do: 'puzzle', puzzle: {
        kind: 'scale', stat: 'int', coins: 6, weighings: 2, win: [{ do: 'randomItem', rare: true }], lose: [],
      } }], { gold: 1 }),
      leave,
    ] } },
  },
  {
    id: 55, hostile: false, terrains: ['fields', 'mountains', 'desert', 'lake'],
    title: t('Gwiazdozbiór', 'The constellation'),
    text: t('Noc jest niezwykle jasna. Na niebie na chwilę rozbłyska znak Twojego ludu, a potem blednie wśród gwiazd, których wczoraj tu nie było. Wskaż jego gwiazdy, a niebo pokaże Ci drogę.', 'The night is unusually clear. The sign of your people flares in the sky for a moment, then fades among stars that were not there yesterday. Point out its stars and the sky will show you the way.'),
    steps: { start: { options: [
      opt(t('Odczytuję gwiazdy (Int: znak blednie wolniej)', 'Read the stars (Int: the sign fades slower)'), [{ do: 'puzzle', puzzle: {
        kind: 'stars', stat: 'int',
        byScore: [[], [{ do: 'peek' }], [{ do: 'peek' }, { do: 'xp', amount: 1 }, { do: 'effect', target: 'int', amount: 10, rounds: 3 }]],
      } }]),
      leave,
    ] } },
  },
  {
    id: 56, hostile: false,
    title: t('Kości Nomady', "The Nomad's dice"),
    text: t('Nomada przy ognisku potrząsa kubkiem z dwiema kośćmi. Rzuca, zerka i mówi, ile wyrzucił, ale nie zawsze mówi prawdę, a jego spojrzenie zdradza, że wie więcej, niż mówi. Wierzysz mu czy krzyczysz „kłamiesz!”? Trzy rundy, wygrywasz od dwóch trafień.', 'A Nomad by the fire shakes a cup with two dice. He throws, peeks and says what he rolled, but not always truly, and his eyes say he knows more than he tells. Do you believe him or shout "liar!"? Three rounds; two right calls win.'),
    steps: { start: { options: [
      opt(t('Gram o 1 zł (Ch: zdradza go mina)', 'Play for 1 gold (Cha: his face gives him away)'), [{ do: 'puzzle', puzzle: {
        kind: 'bluff', stat: 'cha', rounds: 3,
        byScore: [[], [], [{ do: 'gold', amount: 2 }], [{ do: 'gold', amount: 3 }, { do: 'xp', amount: 1 }]],
      } }], { gold: 1 }),
      opt(t('Gram o 3 zł (Ch: zdradza go mina)', 'Play for 3 gold (Cha: his face gives him away)'), [{ do: 'puzzle', puzzle: {
        kind: 'bluff', stat: 'cha', rounds: 3,
        byScore: [[], [], [{ do: 'gold', amount: 6 }], [{ do: 'gold', amount: 9 }, { do: 'xp', amount: 1 }]],
      } }], { gold: 3 }),
      leave,
    ] } },
  },
  {
    id: 57, hostile: false, terrains: ['forest', 'river', 'lake', 'cave'],
    title: t('Świetliki', 'Fireflies'),
    text: t('Zmierzch zapada, a wokół zapalają się setki świetlików. Tylko one nie boją się ciemności. Złapane do słoika rozjaśnią każdy mrok.', 'Dusk falls and hundreds of fireflies light up around you. They alone do not fear the dark. Caught in a jar, they will brighten any gloom.'),
    steps: { start: { options: [
      opt(t('Łapię świetliki (Zr: dłużej świecą)', 'Catch fireflies (Dex: they glow longer)'), [{ do: 'puzzle', puzzle: {
        kind: 'catch', stat: 'dex', seconds: 10, per: 4,
        byScore: [[], [{ do: 'herbs', amount: 1 }], [{ do: 'effect', target: 'int', amount: 10, rounds: 5 }],
          [{ do: 'effect', target: 'int', amount: 10, rounds: 5 }, { do: 'herbs', amount: 1 }],
          [{ do: 'effect', target: 'int', amount: 10, rounds: 5 }, { do: 'herbs', amount: 2 }, { do: 'xp', amount: 1 }]],
      } }]),
      leave,
    ] } },
  },
  {
    id: 58, hostile: false,
    title: t('Przesuwana mozaika', 'The sliding mosaic'),
    text: t('W ruinach kaplicy leży fresk z kamiennych płytek, które dają się przesuwać. Ktoś pomieszał je w pośpiechu. Ułożony obraz podobno odsłania runę, a może i to, kto zbudował tę kaplicę.', 'In the ruins of a chapel lies a fresco of stone tiles that slide. Someone jumbled them in a hurry. They say the finished picture reveals a rune, and perhaps who built the chapel.'),
    steps: { start: { options: [
      opt(t('Układam fresk (Int: mniej pomieszany)', 'Restore the fresco (Int: less jumbled)'), [{ do: 'puzzle', puzzle: {
        kind: 'slider', helper: { attribute: 'int' }, stat: 'int', seconds: 90, win: [{ do: 'rune' }, { do: 'xp', amount: 1 }], lose: [],
      } }]),
      leave,
    ] } },
  },
];
/** Reading a book plays a word puzzle on a card of its own; these cards are never drawn. */
export const BOOK_CARD_BASE = 900;
const BOOKS: { item: string; pool: RiddlePool; title: Text }[] = [
  { item: 'bookKnight', pool: 'knight', title: t('Księga Wiedzy Rycerskiej', 'Book of Knightly Lore') },
  { item: 'bookJuggler', pool: 'juggler', title: t('Księga Magii Kuglarskiej', "Book of Juggler's Magic") },
  { item: 'bookStonemason', pool: 'stonemason', title: t('Księga Kamieniarza', "Stonemason's Book") },
];
export const BOOK_CARDS: EventCard[] = BOOKS.map((b, i) => ({
  id: BOOK_CARD_BASE + i, hostile: false, title: b.title,
  text: t('Litery na stronie rozsypują się pod Twoim wzrokiem. Ułóż słowo z podpowiedzi, a lektura się uda.', 'The letters on the page scatter as you look. Spell the word from the clue and the reading counts.'),
  steps: { start: { options: [opt(t('Zamykam księgę', 'Close the book'), [])] } },
}));
/** The card and the word puzzle of one reading of a book. */
export function bookReading(item: string): { card: number; puzzle: Puzzle } | null {
  const i = BOOKS.findIndex((b) => b.item === item);
  if (i < 0) return null;
  return {
    card: BOOK_CARD_BASE + i,
    puzzle: { kind: 'riddle', pool: BOOKS[i]!.pool, helper: { attribute: 'int' }, stat: 'int', seconds: 40, fastSeconds: 15, win: [{ do: 'bookRead', item }], fast: [], lose: [] },
  };
}

/**
 * The quiet card: a new fragment always draws a card, but 3 draws in 10 bring no event (Jacob, 2026-11-28).
 * It is one plain card that says nothing happens, with the wind over the fragment, closed by one tap (Jacob, 2026-12-04).
 * It is never in the deck: the engine picks it before the deck is drawn from.
 */
export const QUIET_CARD = 800;
const QUIET: EventCard = {
  id: QUIET_CARD, hostile: false,
  title: t('Nic się nie dzieje', 'Nothing happens'),
  text: t('', ''),
  steps: { start: { options: [opt(t('Dalej', 'Continue'), [])] } },
};

/** Every card by id: the event deck, the town deck and bounties, the dungeon rooms, the book readings and the quiet card. */
export const EVENT_BY_ID: Record<number, EventCard> = Object.fromEntries([...EVENTS, ...TOWN_EVENTS, ...BOUNTY_CARDS, ...DUNGEON_CARDS, ...BOOK_CARDS, ...KEY_CARDS, QUIET].map((e) => [e.id, e]));
