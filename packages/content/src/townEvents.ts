import type { EventCard, EventOption, Outcome } from './eventTypes';
import type { Text } from './types';
import { BOUNTY_CARD_BASE } from './quests';

const t = (pl: string, en: string): Text => ({ pl, en });
const opt = (label: Text, then: Outcome[], cost?: EventOption['cost']): EventOption => ({ label, then, ...(cost ? { cost } : {}) });
const leave = opt(t('Idę dalej', 'Walk on'), []);

/** Town cards are numbered from here; they have a deck of their own (`state.townDeck`). */
export const TOWN_CARD_BASE = 600;
export const isTownCard = (id: number) => id >= TOWN_CARD_BASE && id < TOWN_CARD_BASE + 50; // 650-699 are the Keys

/**
 * Events of cities, villages and inns (Jacob, 2026-11-28): a separate pool about street life, drawn 7 times
 * in 10 after the hero's first action in the settlement. Attributes decide them as often as tests do.
 */
export const TOWN_EVENTS: EventCard[] = [
  {
    id: 600, hostile: true, terrains: ['city', 'village'],
    title: t('Bójka na rynku', 'Brawl in the square'),
    text: t('Na placu dwóch osiłków okłada się pięściami, a gapie obstawiają zakłady. Nikt nie pyta, o co poszło: wszyscy mają ostatnio za krótkie nerwy. Ktoś zaraz oberwie kamieniem z bruku.', 'In the square two brutes trade punches while the crowd shouts its bets. No one asks what it is about: everyone\'s nerves have worn thin lately. Someone is about to get hit by a cobblestone.'),
    steps: { start: { options: [
      opt(t('Rozdzielam bijących', 'Pull them apart'), [{ do: 'test', passText: t('Rozdzielasz bijących, a wdzięczny kupiec wciska Ci kilka monet.', 'You pull them apart and a grateful merchant presses some coins on you.'), failText: t('Zabrakło Ci siły, by ich rozdzielić, i obrywasz łokciem.', 'You lacked the strength to part them and catch an elbow.'), attribute: 'str', pass: [{ do: 'gold', amount: 2 }, { do: 'xp', amount: 1 }], fail: [{ do: 'hit', damage: 3 }] }]),
      opt(t('Uspokajam tłum przemową', 'Calm the crowd with a speech'), [{ do: 'test', passText: t('Tłum milknie i słucha. Ludzie zaczynają Cię szanować.', 'The crowd falls quiet and listens. People start to respect you.'), failText: t('Nikt Cię nie słucha, a w zamieszaniu ktoś Cię popycha.', 'No one listens, and in the scuffle someone shoves you.'), attribute: 'cha', pass: [{ do: 'effect', target: 'cha', amount: 10, rounds: 3 }, { do: 'xp', amount: 1 }], fail: [{ do: 'vitality', amount: -2 }] }]),
      opt(t('Stawiam zakład na wyższego', 'Bet on the taller one'), [{ do: 'roll', die: 6, table: [{ upTo: 3, then: [] }, { upTo: 6, then: [{ do: 'gold', amount: 3 }] }] }], { gold: 1 }),
      leave,
    ] } },
  },
  {
    id: 601, hostile: false, terrains: ['city', 'village', 'inn'],
    title: t('Okazja u kramarza', "A bargain at the pedlar's"),
    text: t('Wąsaty kramarz łapie Cię za rękaw: „Dla ciebie wyjątkowa cena! Ten towar przyszedł z miejsc, których już nie ma”. Zawiniątko pod jego płaszczem coś obiecuje.', 'A moustached pedlar grabs your sleeve: "A special price for you! These goods came from places that no longer exist." The bundle under his cloak promises something.'),
    steps: {
      start: { options: [
        opt(t('Oglądam towar uważnie', 'Look the goods over'), [{ do: 'test', passText: t('Dostrzegasz, które towary są coś warte.', 'You spot which goods are worth something.'), failText: t('Wszystkie towary wyglądają dla Ciebie tak samo.', 'All the goods look the same to you.'), attribute: 'int', pass: [{ do: 'goto', step: 'seen' }], fail: [{ do: 'goto', step: 'blind' }] }]),
        opt(t('Targuję się o cenę', 'Haggle'), [{ do: 'test', passText: t('Kramarz ulega Twojemu urokowi i opuszcza cenę.', 'The pedlar gives in to your charm and drops the price.'), failText: t('Kramarz nie daje się przekonać i jeszcze podnosi cenę.', 'The pedlar will not be swayed and even raises the price.'), attribute: 'cha', pass: [{ do: 'goto', step: 'cheap' }], fail: [{ do: 'goto', step: 'dear' }] }]),
        leave,
      ] },
      seen: {
        text: t('Spod sterty rupieci wyłuskujesz jedyną naprawdę wartościową rzecz. Kramarz krzywi się, ale cena to cena: 3 zł.', 'From under the junk you pick the one truly worthwhile thing. The pedlar winces, but a price is a price: 3 gold.'),
        options: [opt(t('Kupuję za 3 zł', 'Buy it for 3 gold'), [{ do: 'randomItem' }], { gold: 3 }), opt(t('Jednak rezygnuję', 'Change my mind'), [])],
      },
      blind: {
        text: t('Wszystko wygląda tak samo: błyszczy i brzęczy. Kramarz podsuwa zawiniątko: „3 zł i jest twoje”. Kto wie, co w środku.', 'It all looks the same: it shines and jingles. The pedlar pushes a bundle forward: "3 gold and it is yours." Who knows what is inside.'),
        options: [opt(t('Kupuję w ciemno za 3 zł', 'Buy it blind for 3 gold'), [{ do: 'roll', die: 10, table: [{ upTo: 6, then: [] }, { upTo: 10, then: [{ do: 'randomItem' }] }] }], { gold: 3 }), opt(t('Jednak rezygnuję', 'Change my mind'), [])],
      },
      cheap: {
        text: t('„No dobrze, dobrze, dla przyjaciela 2 zł!” – wzdycha kramarz.', '"Fine, fine, 2 gold for a friend!" the pedlar sighs.'),
        options: [opt(t('Kupuję za 2 zł', 'Buy it for 2 gold'), [{ do: 'randomItem' }], { gold: 2 }), opt(t('Jednak rezygnuję', 'Change my mind'), [])],
      },
      dear: {
        text: t('Kramarz obraża się na Twoje targi: „Za taką bezczelność cena rośnie! 4 zł albo idź swoją drogą”.', 'The pedlar takes offence: "For such cheek the price goes up! 4 gold, or go your way."'),
        options: [opt(t('Kupuję za 4 zł', 'Buy it for 4 gold'), [{ do: 'randomItem' }], { gold: 4 }), opt(t('Odchodzę', 'Walk away'), [])],
      },
   },
  },
  {
    id: 602, hostile: true, terrains: ['city'],
    title: t('Postać w zaułku', 'A figure in the alley'),
    text: t('W ciemnym zaułku zakapturzona postać kiwa na Ciebie palcem. Spod kaptura błyskają oczy, w powietrzu czuć siarkę, a Twój cień na ścianie przez chwilę nie robi tego, co Ty.', 'In a dark alley a hooded figure beckons you with a finger. Eyes glint under the hood, the air smells of sulphur, and for a moment your shadow on the wall does not do what you do.'),
    steps: {
      start: { options: [
        opt(t('Podchodzę bez lęku', 'Step closer, unafraid'), [{ do: 'test', passText: t('Nie okazujesz strachu, więc postać zaczyna mówić.', 'You show no fear, so the figure begins to talk.'), failText: t('Lodowate spojrzenie postaci mrozi Ci krew w żyłach.', 'The figure\'s icy stare chills your blood.'), attribute: 'wil', pass: [{ do: 'goto', step: 'offer' }], fail: [{ do: 'effect', target: 'all', amount: -10, rounds: 2 }, { do: 'goto', step: 'shaken' }] }]),
        opt(t('Chwytam za broń', 'Draw my weapon'), [{ do: 'fight', enemies: ['bandit'], onWin: [{ do: 'gold', amount: 3 }] }]),
        opt(t('Szybko się wycofuję', 'Back away quickly'), [{ do: 'test', passText: t('Wycofujesz się szybko i bez straty.', 'You back away quickly and lose nothing.'), failText: t('W pośpiechu potykasz się i gubisz kilka monet.', 'In your haste you stumble and drop a few coins.'), attribute: 'dex', fail: [{ do: 'gold', amount: -2 }] }]),
      ] },
      offer: {
        text: t('„Nie każdy ma odwagę słuchać”, szepcze postać. „Za kilka monet wyryję runę na twoim ostrzu. Albo powiem ci, co kryje okolica. Widziałem więcej, niż chciałbym pamiętać.”', '"Not everyone dares to listen," the figure whispers. "For a few coins I will cut a rune into your blade. Or I will tell you what the land around hides. I have seen more than I care to remember."'),
        options: [
          opt(t('Płacę za runę', 'Pay for the rune'), [{ do: 'rune' }], { gold: 4 }),
          opt(t('Pytam o okolicę', 'Ask about the land'), [{ do: 'peek' }, { do: 'xp', amount: 1 }]),
          opt(t('Odchodzę', 'Walk away'), []),
        ],
      },
      shaken: {
        text: t('Nogi się pod Tobą uginają, a postać śmieje się cicho: „Strach kosztuje, przybyszu. Runa za 6 monet, wieści za 2”.', 'Your knees buckle and the figure laughs softly: "Fear costs, stranger. A rune for 6 coins, news for 2."'),
        options: [
          opt(t('Płacę za runę', 'Pay for the rune'), [{ do: 'rune' }], { gold: 6 }),
          opt(t('Płacę za wieści', 'Pay for the news'), [{ do: 'peek' }], { gold: 2 }),
          opt(t('Odchodzę', 'Walk away'), []),
        ],
      },
    },
  },
  {
    id: 603, hostile: true, terrains: ['city', 'village'],
    title: t('Kieszonkowiec', 'Pickpocket'),
    text: t('Ktoś ociera się o Ciebie w ciżbie na targu. Sakiewka nagle lżejsza, a chudy chłopak w łachmanach znika między straganami. W jego oczach była nie chciwość, lecz głód.', 'Someone brushes past you in the market crowd. Your purse is suddenly lighter, and a thin lad in rags slips away between the stalls. His eyes held hunger, not greed.'),
    steps: { start: { options: [
      opt(t('Łapię go za kołnierz', 'Grab him by the collar'), [{ do: 'test', passText: t('Łapiesz złodzieja za kołnierz i odzyskujesz monety z nawiązką.', 'You grab the thief by the collar and get your coins back with interest.'), failText: t('Złodziej wywija się z Twojego chwytu i znika w tłumie z Twoimi monetami.', 'The thief twists free and vanishes into the crowd with your coins.'), attribute: 'dex', pass: [{ do: 'gold', amount: 2 }, { do: 'xp', amount: 1 }], fail: [{ do: 'gold', amount: -3 }] }]),
      opt(t('Wołam straż', 'Call the guards'), [{ do: 'test', passText: t('Straż Ci wierzy, łapie złodzieja i oddaje część pieniędzy.', 'The guards believe you, catch the thief and return some of the money.'), failText: t('Straż wzrusza ramionami, a złodziej już dawno zniknął.', 'The guards shrug, and the thief is long gone.'), attribute: 'cha', pass: [{ do: 'gold', amount: 1 }], fail: [{ do: 'gold', amount: -3 }] }]),
      opt(t('Machnę ręką', 'Let it go'), [{ do: 'gold', amount: -2 }]),
    ] } },
  },
  {
    id: 604, hostile: false, terrains: ['inn', 'village', 'city'],
    title: t('Siłowanie przy szynku', 'Arm wrestling at the bar'),
    text: t('Skałogrzmot wali pięścią w blat: „Kto mnie przegnie, temu stawiam kolejkę i płacę srebrem!”. Od kiedy świat pęka, w karczmie zostały tylko takie rozrywki. Stawka to 1 zł.', 'A Flintborn bangs his fist on the counter: "Whoever bends my arm gets a round and silver from me!" Since the world began to crack, such games are all the inn has left. The stake is 1 gold.'),
    steps: { start: { options: [
      opt(t('Siłuję się (S: przewaga na starcie i mocniejszy chwyt)', 'Wrestle (Str: a head start and a stronger grip)'), [{ do: 'puzzle', puzzle: {
        kind: 'tug', stat: 'str', win: [{ do: 'gold', amount: 4 }, { do: 'xp', amount: 1 }], lose: [],
      } }], { gold: 1 }),
      leave,
    ] } },
  },
  {
    id: 605, hostile: false, terrains: ['inn', 'city'],
    title: t('Bard szuka głosu', 'A bard needs a voice'),
    text: t('Podchmielony bard wskakuje na ławę i wskazuje na Ciebie lutnią: „Ty! Zaśpiewaj ze mną refren! Cała sala zapomniała, jak się śpiewa, a ja nie chcę zapomnieć!”.', 'A tipsy bard jumps on a bench and points his lute at you: "You! Sing the chorus with me! The whole room has forgotten how to sing and I do not want to forget!"'),
    steps: { start: { options: [
      opt(t('Śpiewam z nim (Ch: wolniejsza melodia)', 'Sing along (Cha: a slower tune)'), [{ do: 'puzzle', puzzle: {
        kind: 'sequence', theme: 'lute', stat: 'cha', length: 5,
        byScore: [[], [], [], [{ do: 'gold', amount: 1 }], [{ do: 'gold', amount: 2 }], [{ do: 'gold', amount: 3 }, { do: 'xp', amount: 1 }, { do: 'effect', target: 'cha', amount: 10, rounds: 3 }]],
      } }]),
      leave,
    ] } },
  },
  {
    id: 606, hostile: false, terrains: ['inn', 'village'],
    title: t('Kości w kącie izby', 'Dice in the corner'),
    text: t('W kącie izby Nomada potrząsa kubkiem. Rzuca, zerka i mówi, ile wyrzucił. Nie zawsze mówi prawdę, a jego uśmiech jest zbyt gładki. Trzy rundy, wygrywasz od dwóch trafień.', 'In the corner a Nomad shakes a cup. He throws, peeks and says what he rolled. He does not always speak truly, and his smile is too smooth. Three rounds; two right calls win.'),
    steps: { start: { options: [
      opt(t('Gram o 2 zł (Ch: zdradza go mina)', 'Play for 2 gold (Cha: his face gives him away)'), [{ do: 'puzzle', puzzle: {
        kind: 'bluff', stat: 'cha', rounds: 3,
        byScore: [[], [], [{ do: 'gold', amount: 4 }], [{ do: 'gold', amount: 6 }, { do: 'xp', amount: 1 }]],
      } }], { gold: 2 }),
      leave,
    ] } },
  },
  {
    id: 607, hostile: true, terrains: ['village'],
    title: t('Pożar stodoły', 'The barn on fire'),
    text: t('Z dachu stodoły bucha czarny dym! Mieszkańcy biegają z wiadrami, a ze środka dobiega rżenie koni. Ktoś szepcze, że ogień pojawił się sam, bez iskry.', 'Black smoke pours from a barn roof! Villagers run about with buckets, and horses scream inside. Someone whispers that the fire came on its own, without a spark.'),
    steps: { start: { options: [
      opt(t('Noszę wiadra z wodą', 'Carry buckets of water'), [{ do: 'test', passText: t('Nosisz wiadro za wiadrem, aż ogień gaśnie. Gospodarz dziękuje Ci jedzeniem.', 'You carry bucket after bucket until the fire dies. The farmer thanks you with food.'), failText: t('Ciężkie wiadra szybko Cię wyczerpują.', 'The heavy buckets soon wear you out.'), attribute: 'str', pass: [{ do: 'food', amount: 2 }, { do: 'xp', amount: 1 }], fail: [{ do: 'effect', target: 'stamina', amount: -1, rounds: 1 }] }]),
      opt(t('Wbiegam po konie', 'Run in for the horses'), [{ do: 'test', passText: t('Wyprowadzasz spłoszone konie z płonącej stodoły. Cała wieś mówi o Twojej odwadze.', 'You lead the panicked horses out of the burning barn. The whole village talks of your courage.'), failText: t('Płonąca belka spada tuż obok i parzy Cię.', 'A burning beam falls right beside you and scorches you.'), attribute: 'dex', modifier: -10, pass: [{ do: 'gold', amount: 4 }, { do: 'xp', amount: 1 }, { do: 'effect', target: 'cha', amount: 10, rounds: 0 }], fail: [{ do: 'hit', damage: 4 }] }]),
      opt(t('Organizuję łańcuch ludzi', 'Organise a bucket chain'), [{ do: 'test', passText: t('Ustawiasz ludzi w sprawny łańcuch i ogień szybko gaśnie.', 'You form the people into a quick chain and the fire is soon out.'), failText: t('Ludzie nie rozumieją Twoich poleceń i wybucha chaos.', 'The people do not follow your orders and chaos breaks out.'), attribute: 'int', pass: [{ do: 'gold', amount: 2 }, { do: 'xp', amount: 1 }], fail: [{ do: 'goto', step: 'chaos' }] }]),
      leave,
    ] },
    chaos: {
      text: t('Nikt Cię nie słucha, ludzie biegają w panice. Ogień szerzy się bez wiatru.', 'Nobody listens, people run about in panic. The fire spreads without any wind.'),
      options: [
        opt(t('Sam noszę wiadra', 'Carry buckets myself'), [{ do: 'test', passText: t('Nosisz wiadro za wiadrem, aż ogień gaśnie. Gospodarz dziękuje Ci jedzeniem.', 'You carry bucket after bucket until the fire dies. The farmer thanks you with food.'), failText: t('Ciężkie wiadra szybko Cię wyczerpują.', 'The heavy buckets soon wear you out.'), attribute: 'str', pass: [{ do: 'food', amount: 2 }, { do: 'xp', amount: 1 }], fail: [{ do: 'effect', target: 'stamina', amount: -1, rounds: 1 }] }]),
        opt(t('Wbiegam po konie', 'Run in for the horses'), [{ do: 'test', passText: t('Wyprowadzasz spłoszone konie z płonącej stodoły. Cała wieś mówi o Twojej odwadze.', 'You lead the panicked horses out of the burning barn. The whole village talks of your courage.'), failText: t('Płonąca belka spada tuż obok i parzy Cię.', 'A burning beam falls right beside you and scorches you.'), attribute: 'dex', modifier: -10, pass: [{ do: 'gold', amount: 4 }, { do: 'xp', amount: 1 }, { do: 'effect', target: 'cha', amount: 10, rounds: 0 }], fail: [{ do: 'hit', damage: 4 }] }]),
        leave,
      ],
    } },
  },
  {
    id: 608, hostile: false, terrains: ['village'],
    title: t('Kot na dachu', 'A cat on the roof'),
    text: t('Staruszka załamuje ręce: jej kot wdrapał się na szczyt dachu i boi się zejść. Od tygodnia, mówi, zwierzęta we wsi zachowują się dziwnie, jakby słyszały coś, czego ludzie nie słyszą.', 'An old woman wrings her hands: her cat has climbed to the very top of the roof and is afraid to come down. For a week now, she says, the animals in the village have acted strangely, as if hearing something people cannot.'),
    steps: { start: { options: [
      opt(t('Wspinam się po kota', 'Climb up for the cat'), [{ do: 'test', passText: t('Zręcznie wspinasz się na dach i znosisz kota. Właścicielka dziękuje Ci.', 'You climb nimbly onto the roof and bring the cat down. Its owner thanks you.'), failText: t('Dachówka usuwa Ci się spod nogi i spadasz na bruk.', 'A tile slips under your foot and you fall onto the cobbles.'), attribute: 'dex', pass: [{ do: 'food', amount: 1 }, { do: 'gold', amount: 1 }, { do: 'xp', amount: 1 }], fail: [{ do: 'vitality', amount: -2 }] }]),
      opt(t('Wabię go jedzeniem', 'Lure it with food'), [{ do: 'gold', amount: 2 }], { food: 1 }),
      leave,
    ] } },
  },
  {
    id: 609, hostile: true, terrains: ['city'],
    title: t('Patrol straży', 'The city watch'),
    text: t('Trzech strażników zastępuje Ci drogę: „Stój! Kim jesteś i skąd? Ostatni obcy, który tu przyszedł, rozmawiał z cieniami”. Dowódca patrolu bawi się pałką.', 'Three guards block your way: "Halt! Who are you and where from? The last stranger who came here talked to shadows." The sergeant toys with his club.'),
    steps: { start: { options: [
      opt(t('Tłumaczę się spokojnie', 'Explain calmly'), [{ do: 'test', passText: t('Strażnicy przyjmują Twoje wyjaśnienia i odchodzą z szacunkiem.', 'The guards accept your words and leave with respect.'), failText: t('Strażnicy nie wierzą w ani jedno słowo.', 'The guards do not believe a word.'), attribute: 'cha', pass: [{ do: 'effect', target: 'cha', amount: 10, rounds: 2 }], fail: [{ do: 'goto', step: 'fine' }] }]),
      opt(t('Pokazuję, że umiem walczyć', 'Show them I can fight'), [{ do: 'test', passText: t('Pokonujesz strażnika w pokazowej walce, a kapitan płaci Ci za lekcję.', 'You beat a guard in a sparring bout and the captain pays you for the lesson.'), failText: t('Strażnik szybko Cię rozbraja, a patrol zatrzymuje Cię na noc.', 'The guard soon disarms you and the patrol holds you for the night.'), attribute: 'com', pass: [{ do: 'gold', amount: 3 }, { do: 'xp', amount: 1 }], fail: [{ do: 'stuck', rounds: 1 }] }]),
      opt(t('Wsuwam im monety', 'Slip them some coins'), [], { gold: 2 }),
    ] },
    fine: {
      text: t('Dowódca nie wierzy w ani jedno słowo: „Mandat, 3 zł. Albo noc w lochu, wybieraj”.', 'The sergeant believes not a word: "A fine, 3 gold. Or a night in the cells, your choice."'),
      options: [
        opt(t('Płacę mandat', 'Pay the fine'), [], { gold: 3 }),
        opt(t('Pokazuję, że umiem walczyć', 'Show them I can fight'), [{ do: 'test', passText: t('Pokonujesz strażnika w pokazowej walce i patrol odchodzi z szacunkiem.', 'You beat a guard in a sparring bout and the patrol leaves with respect.'), failText: t('Strażnik szybko Cię rozbraja, a patrol zatrzymuje Cię na noc.', 'The guard soon disarms you and the patrol holds you for the night.'), attribute: 'com', modifier: -10, pass: [{ do: 'gold', amount: 3 }], fail: [{ do: 'stuck', rounds: 1 }] }]),
        opt(t('Idę do lochu', 'Go to the cells'), [{ do: 'stuck', rounds: 1 }]),
      ],
    } },
  },
  {
    id: 610, hostile: false, terrains: ['city', 'village'],
    title: t('Wróżka z jarmarku', 'The fair fortune-teller'),
    text: t('Stara wróżka rozkłada na beczce wytarte karty: „Za monetę powiem ci, co cię czeka za bramą. Od jakiegoś czasu karty pokazują mi tylko pustkę”.', 'An old fortune-teller lays worn cards out on a barrel: "For a coin I will tell you what awaits you beyond the gate. Lately the cards show me only emptiness."'),
    steps: { start: { options: [
      opt(t('Płacę i słucham', 'Pay and listen'), [{ do: 'roll', die: 6, table: [
        { upTo: 1, then: [{ do: 'effect', target: 'all', amount: -5, rounds: 2 }] },
        { upTo: 4, then: [{ do: 'peek' }] },
        { upTo: 6, then: [{ do: 'effect', target: 'all', amount: 10, rounds: 2 }] },
      ] }], { gold: 1 }),
      opt(t('Przyglądam się jej sztuczkom', 'Watch her tricks closely'), [{ do: 'test', passText: t('Dostrzegasz, jak wróżka podmienia karty. Jej sztuczki nie mają przed Tobą tajemnic.', 'You see how she swaps the cards. Her tricks hold no secrets for you.'), failText: t('Nie widzisz, jak to robi, a Twoje podejrzliwe spojrzenie ją obraża.', 'You cannot see how she does it, and your suspicious stare offends her.'), attribute: 'int', modifier: -10, pass: [{ do: 'xp', amount: 1 }, { do: 'permanent', target: 'int', amount: 1 }], fail: [{ do: 'goto', step: 'offended' }] }]),
      leave,
    ] },
    offended: {
      text: t('Wróżka zauważa, że się jej przyglądasz, i mruży oczy: „Niedowiarkom wróżę drożej. 2 zł”.', 'The fortune-teller sees you watching and narrows her eyes: "For doubters my price is higher. 2 gold."'),
      options: [
        opt(t('Płacę i słucham', 'Pay and listen'), [{ do: 'roll', die: 6, table: [
          { upTo: 1, then: [{ do: 'effect', target: 'all', amount: -5, rounds: 2 }] },
          { upTo: 4, then: [{ do: 'peek' }] },
          { upTo: 6, then: [{ do: 'effect', target: 'all', amount: 10, rounds: 2 }] },
        ] }], { gold: 2 }),
        leave,
      ],
    } },
  },
  {
    id: 611, hostile: false, terrains: ['inn'],
    title: t('Szczury w piwnicy', 'Rats in the cellar'),
    text: t('Karczmarz ociera pot z czoła: „Szczury dobrały się do zapasów! Uciekają z piwnicy stadami, jakby coś je stamtąd wypędzało. Kto je przegoni, ten je dziś za darmo”.', 'The innkeeper wipes his brow: "Rats have got into the stores! They flee the cellar in swarms, as if something drives them out. Whoever clears them eats for free tonight."'),
    steps: { start: { options: [
      opt(t('Schodzę do piwnicy', 'Go down into the cellar'), [{ do: 'test', passText: t('Rozprawiasz się ze szczurami, a karczmarz w podzięce daje Ci jedzenie.', 'You deal with the rats and the innkeeper gives you food in thanks.'), failText: t('Szczury gryzą Cię boleśnie, zanim je przepędzisz.', 'The rats bite you hard before you drive them off.'), attribute: 'com', pass: [{ do: 'food', amount: 2 }, { do: 'xp', amount: 1 }], fail: [{ do: 'vitality', amount: -2 }] }]),
      opt(t('Zastawiam sprytną pułapkę', 'Set a clever trap'), [{ do: 'test', passText: t('Twoja pułapka łapie całe stado szczurów.', 'Your trap catches the whole pack of rats.'), failText: t('Szczury omijają pułapkę i zjadają przynętę.', 'The rats avoid the trap and eat the bait.'), attribute: 'int', pass: [{ do: 'food', amount: 2 }, { do: 'gold', amount: 1 }], fail: [{ do: 'goto', step: 'cellar' }] }]),
      leave,
    ] },
    cellar: {
      text: t('Szczury omijają pułapkę szerokim łukiem. Zostaje zejść do nich osobiście i zobaczyć, co je wystraszyło.', 'The rats give the trap a wide berth. All that is left is to go down yourself and see what scared them.'),
      options: [
        opt(t('Schodzę do piwnicy', 'Go down into the cellar'), [{ do: 'test', passText: t('Rozprawiasz się ze szczurami, a karczmarz w podzięce daje Ci jedzenie.', 'You deal with the rats and the innkeeper gives you food in thanks.'), failText: t('Szczury gryzą Cię boleśnie, zanim je przepędzisz.', 'The rats bite you hard before you drive them off.'), attribute: 'com', pass: [{ do: 'food', amount: 2 }, { do: 'xp', amount: 1 }], fail: [{ do: 'vitality', amount: -2 }] }]),
        leave,
      ],
    } },
  },
  {
    id: 612, hostile: true, terrains: ['inn', 'village'],
    title: t('Pijany awanturnik', 'A drunken brawler'),
    text: t('Rosły pijak potrąca Twój stół i wylewa Ci piwo na kolana. „No i co się gapisz?”, bełkocze. Pije tak, jakby chciał zapomnieć coś, czego już nie umie nazwać.', 'A hulking drunk knocks your table and spills beer in your lap. "What are you staring at?" he slurs. He drinks as if trying to forget something he can no longer name.'),
    steps: { start: { options: [
      opt(t('Uspokajam go słowem', 'Calm him with words'), [{ do: 'test', passText: t('Awanturnik mięknie i kończy wieczór śpiewem.', 'The brawler softens and ends the evening singing.'), failText: t('Twoje słowa tylko go rozjuszają i rzuca się na Ciebie z pięściami.', 'Your words only enrage him and he comes at you with his fists.'), attribute: 'cha', pass: [{ do: 'xp', amount: 1 }], fail: [{ do: 'fight', enemies: ['bandit'] }] }]),
      opt(t('Wyrzucam go za drzwi', 'Throw him out the door'), [{ do: 'test', passText: t('Wyrzucasz awanturnika za drzwi, a karczmarz Ci dziękuje.', 'You throw the brawler out and the innkeeper thanks you.'), failText: t('Awanturnik jest cięższy, niż się wydawał, i oddaje Ci cios.', 'The brawler is heavier than he looked and hits you back.'), attribute: 'str', modifier: -10, pass: [{ do: 'gold', amount: 2 }, { do: 'food', amount: 1 }], fail: [{ do: 'hit', damage: 3 }] }]),
      opt(t('Do walki!', 'Fight!'), [{ do: 'fight', enemies: ['bandit'], onWin: [{ do: 'gold', amount: 2 }] }]),
    ] } },
  },
  {
    id: 613, hostile: false, terrains: ['city'],
    title: t('Turniej łuczniczy', 'Archery contest'),
    text: t('Przy murach miejskich trwa turniej: kto trafi w sam środek tarczy, zgarnia sakiewkę burmistrza. Burmistrz wyznaczył nagrodę, by ludzie choć na chwilę poczuli, że świat ma jeszcze zasady. Wpisowe to 1 zł.', 'By the city walls a contest is on: whoever hits the very centre of the target takes the mayor\'s purse. The mayor set the prize so people could feel for a moment that the world still has rules. The entry fee is 1 gold.'),
    steps: { start: { options: [
      opt(t('Strzelam (Zr: szersze pole trafienia)', 'Shoot (Dex: a wider target)'), [{ do: 'puzzle', puzzle: {
        kind: 'hold', stat: 'dex', seconds: 6,
        byScore: [[], [], [{ do: 'gold', amount: 3 }], [{ do: 'gold', amount: 5 }, { do: 'xp', amount: 1 }]],
      } }], { gold: 1 }),
      leave,
    ] } },
  },
  {
    id: 614, hostile: false, terrains: ['city', 'village', 'inn'],
    title: t('Żebrak prorok', 'The beggar prophet'),
    text: t('Ślepy żebrak chwyta Cię za płaszcz: „Daj grosz, wędrowcze, a powiem ci, gdzie świat jest pęknięty. Widzę to lepiej niż wy wszyscy”.', 'A blind beggar catches your cloak: "Spare a coin, wanderer, and I will tell you where the world is cracked. I see it better than any of you."'),
    steps: { start: { options: [
      opt(t('Daję mu monetę', 'Give him a coin'), [{ do: 'test', passText: t('Wytrzymujesz spojrzenie proroka i rozumiesz jego wizję do końca.', 'You hold the prophet\'s gaze and understand his vision to the end.'), failText: t('Wizja proroka przeraża Cię i zapamiętujesz tylko jej część.', 'The prophet\'s vision frightens you and you remember only part of it.'), attribute: 'wil', pass: [{ do: 'peek' }, { do: 'xp', amount: 1 }], fail: [{ do: 'peek' }] }], { gold: 1 }),
      opt(t('Dzielę się chlebem', 'Share my bread'), [{ do: 'effect', target: 'wil', amount: 10, rounds: 3 }, { do: 'xp', amount: 1 }], { food: 1 }),
      leave,
    ] } },
  },
  {
    id: 615, hostile: false, terrains: ['village', 'city'],
    title: t('Wóz w błocie', 'A cart in the mud'),
    text: t('Przy bramie kupiecki wóz ugrzązł po osie w błocie. Woźnica klnie, że jechał dziś przez trzy opuszczone wsie, a konie parskają bezradnie.', 'By the gate a merchant\'s cart is stuck axle-deep in mud. The driver swears he drove through three empty villages today, and the horses snort helplessly.'),
    steps: { start: { options: [
      opt(t('Pcham wóz z całych sił', 'Push the cart with all my might'), [{ do: 'test', passText: t('Wóz wyskakuje z błota, a woźnica płaci Ci za pomoc.', 'The cart lurches out of the mud and the carter pays you for the help.'), failText: t('Wóz ani drgnie, a Ty tracisz siły.', 'The cart does not move and you wear yourself out.'), attribute: 'str', pass: [{ do: 'gold', amount: 3 }, { do: 'xp', amount: 1 }], fail: [{ do: 'effect', target: 'stamina', amount: -1, rounds: 1 }] }]),
      opt(t('Podkładam deski pod koła', 'Put planks under the wheels'), [{ do: 'test', passText: t('Deski pod kołami robią swoje i wóz rusza. Woźnica dzieli się ładunkiem.', 'The planks do the job and the cart rolls. The carter shares his load.'), failText: t('Deski zapadają się w błoto, a wóz grzęźnie jeszcze głębiej.', 'The planks sink into the mud and the cart sinks deeper.'), attribute: 'int', pass: [{ do: 'gold', amount: 2 }, { do: 'ores', amount: 1 }], fail: [{ do: 'goto', step: 'sunk' }] }]),
      leave,
    ] },
    sunk: {
      text: t('Deski zapadają się w błoto. Woźnica patrzy na Ciebie z nadzieją.', 'The planks sink into the mud. The driver looks at you hopefully.'),
      options: [
        opt(t('Pcham wóz z całych sił', 'Push the cart with all my might'), [{ do: 'test', passText: t('Wóz wyskakuje z błota, a woźnica płaci Ci za pomoc.', 'The cart lurches out of the mud and the carter pays you for the help.'), failText: t('Wóz ani drgnie, a Ty tracisz siły.', 'The cart does not move and you wear yourself out.'), attribute: 'str', pass: [{ do: 'gold', amount: 3 }, { do: 'xp', amount: 1 }], fail: [{ do: 'effect', target: 'stamina', amount: -1, rounds: 1 }] }]),
        leave,
      ],
    } },
  },
];

/** The fights waiting on a bounty's marked fragment (notice-board quests). Never in a deck. */
export const BOUNTY_CARDS: EventCard[] = [
  {
    id: BOUNTY_CARD_BASE, hostile: true,
    title: t('Obóz rozbójników', "The robbers' camp"),
    text: t('Przy dogasającym ognisku siedzą rozbójnicy z listu gończego. Niektórzy noszą ubrania z wsi, których już nie ma. Zrywają się na Twój widok i sięgają po miecze.', 'The robbers from the wanted poster sit by a dying fire. Some wear clothes from villages that no longer exist. They leap up at the sight of you and reach for their swords.'),
    steps: { start: { options: [opt(t('Do walki!', 'Fight!'), [{ do: 'fight', enemies: ['bandit', 'bandit'] }])] } },
  },
  {
    id: BOUNTY_CARD_BASE + 1, hostile: true,
    title: t('Legowisko wilkołaka', "The werewolf's lair"),
    text: t('Wśród ogryzionych kości stoi wilkołak z listu gończego. Na ścianie legowiska ktoś wydrapał kreski: dni, a może ofiary. Wyje i rusza na Ciebie.', 'Among gnawed bones stands the werewolf from the poster. Someone scratched tally marks on the lair wall: days, or perhaps victims. It howls and charges.'),
    steps: { start: { options: [opt(t('Do walki!', 'Fight!'), [{ do: 'fight', enemies: ['wilkolak'] }])] } },
  },
  {
    id: BOUNTY_CARD_BASE + 2, hostile: true,
    title: t('Chata Baby Jagi', "Baba Yaga's hut"),
    text: t('Z komina krzywej chaty unosi się zielony dym. Baba Jaga z listu gończego stoi w progu: „Czekałam. Wszyscy w końcu przychodzą po odpowiedzi”.', 'Green smoke rises from the chimney of a crooked hut. Baba Yaga from the poster stands in the doorway: "I was waiting. Everyone comes for answers in the end."'),
    steps: { start: { options: [opt(t('Do walki!', 'Fight!'), [{ do: 'fight', enemies: ['babaJaga'] }])] } },
  },
];
export const isBountyCard = (id: number | undefined) => id !== undefined && id >= BOUNTY_CARD_BASE && id < BOUNTY_CARD_BASE + 50;
