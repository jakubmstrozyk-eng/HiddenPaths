import type { Attribute, Text } from './types';
import type { EventCard, Outcome } from './eventTypes';

const t = (pl: string, en: string): Text => ({ pl, en });

/** Key cards are numbered from here (Jacob, 2026-12-12), after the town cards (600) and before the bounties (700). */
export const KEY_CARD_BASE = 650;
export const isKeyCard = (id: number) => id >= KEY_CARD_BASE && id < KEY_CARD_BASE + 50;

/**
 * Keys (Jacob, 2026-12-12): the biggest moments of a multiplayer game. A few lie hidden on every map
 * (more on bigger maps); each is an item or a meeting won by a test or a fight. Every key is a piece of
 * one story, "The Seven Seals of the Underneath": read in the order they were found, they tell why the world
 * is falling apart. A failed try leaves the key where it is: the hero may try again in a later round.
 */
export interface KeyInfo {
  card: number;
  /** The key's own name, as the hero keeps it. */
  name: Text;
  /** Its piece of the story, shown when the key is taken and in the chronicle of keys. */
  story: Text;
}

type Way =
  | { label: Text; test: Attribute; modifier?: number; passText: Text; failText: Text; fail?: Outcome[] }
  | { label: Text; fight: string[] };

const leave = { label: t('Odchodzę', 'Walk away'), then: [] as Outcome[] };
const KEY: Outcome = { do: 'key' };

function way(w: Way) {
  if ('fight' in w) return { label: w.label, then: [{ do: 'fight', enemies: w.fight, onWin: [KEY] } as Outcome] };
  return {
    label: w.label,
    then: [{ do: 'test', attribute: w.test, ...(w.modifier ? { modifier: w.modifier } : {}), passText: w.passText, failText: w.failText, pass: [KEY], fail: w.fail ?? [{ do: 'vitality', amount: -2 }] } as Outcome],
  };
}

const RAW: { title: Text; text: Text; name: Text; story: Text; ways: Way[]; hostile?: boolean }[] = [
  {
    title: t('Satyr, który nie gra', 'The satyr who does not play'),
    text: t('Na kamieniu siedzi satyr z fletnią przy ustach, ale nie gra. Patrzy na Ciebie, jakby czekał od lat. „Zagadka za fletnię” – mówi. „Albo fletnia za Twoją cierpliwość”.', 'A satyr sits on a stone with a pipe at his lips, but he does not play. He looks at you as if he had waited for years. "A riddle for the pipe," he says. "Or the pipe for your patience."'),
    name: t('Klucz Satyra', "The Satyr's Key"),
    story: t('Satyr pamiętał czasy, gdy pod ziemią grała muzyka. „Siedem pieczęci trzymało Bramę” – szepnął. – „Ktoś zaczął je łamać jedną po drugiej”.', 'The satyr remembered when music played under the earth. "Seven seals held the Gate," he whispered. "Someone began to break them, one by one."'),
    ways: [
      { label: t('Odgaduję zagadkę', 'Answer the riddle'), test: 'int', passText: t('Odpowiedź przychodzi sama. Satyr śmieje się i oddaje Ci fletnię. Jest zimna jak kamień.', 'The answer comes by itself. The satyr laughs and hands you the pipe. It is cold as stone.'), failText: t('Mylisz się. Satyr wzrusza ramionami i czeka dalej.', 'You are wrong. The satyr shrugs and waits on.') },
      { label: t('Przekonuję go rozmową', 'Talk him round'), test: 'cha', modifier: -10, passText: t('Satyr daje się przekonać, choć ciężko wzdycha.', 'The satyr gives in, though he sighs heavily.'), failText: t('Satyr odwraca głowę. Nie dziś.', 'The satyr turns his head away. Not today.') },
    ],
  },
  {
    title: t('Święto w opuszczonej wsi', 'A feast in an empty village'),
    text: t('Wieś jest pusta od lat, a jednak dziś grają tu skrzypce. Na placu tańczy jedna kobieta w czerwonej chuście. Wyciąga do Ciebie rękę, jakby znała Cię od zawsze.', 'The village has been empty for years, yet tonight fiddles play. In the square a single woman in a red shawl is dancing. She holds out her hand as if she had always known you.'),
    name: t('Klucz Tańca', 'The Key of the Dance'),
    story: t('Tańczyliście do świtu. Gdy skrzypce ucichły, szepnęła: „Pierwszą pieczęć złamano tu, w noc wesela. Wszyscy goście zniknęli, zostałam tylko ja”. Rano po wsi nie było śladu, tylko czerwona chusta na studni.', 'You danced till dawn. When the fiddles fell silent she whispered: "The first seal was broken here, on a wedding night. Every guest vanished; only I remained." In the morning the village was gone, only a red shawl left on the well.'),
    ways: [
      { label: t('Tańczę z nią', 'Dance with her'), test: 'dex', passText: t('Krok za krokiem wpadasz w rytm, aż świat wokół przestaje istnieć. Kobieta uśmiecha się po raz pierwszy.', 'Step by step you fall into the rhythm until the world around you is gone. The woman smiles for the first time.'), failText: t('Mylisz krok. Muzyka urywa się, a kobieta znika w mroku między chatami.', 'You miss a step. The music breaks off and the woman vanishes into the dark between the huts.'), fail: [] },
      { label: t('Pytam, na kogo czeka', 'Ask whom she is waiting for'), test: 'cha', passText: t('Kobieta śmieje się cicho. „Na Ciebie. Zawsze na Ciebie”. Rozmawiacie do świtu.', 'She laughs softly. "For you. Always for you." You talk until dawn.'), failText: t('Pytanie ją rani. Odwraca się i odchodzi bez słowa.', 'The question hurts her. She turns and walks away without a word.'), fail: [] },
    ],
  },
  {
    title: t('Strażnik Kamiennej Pieczęci', 'The Warden of the Stone Seal'),
    text: t('Kamienny strażnik zagradza drogę do płyty z wyrytą pieczęcią. Jego oczy żarzą się jak węgle. Nie mówi nic, tylko unosi miecz.', 'A stone warden bars the way to a slab with a carved seal. Its eyes glow like coals. It says nothing, it only raises its sword.'),
    name: t('Klucz Kamiennej Pieczęci', 'The Key of the Stone Seal'),
    story: t('Gdy strażnik runął, z płyty uniosła się mgła i ułożyła w twarz. „Nie wy pierwsi przyszliście po klucze” – powiedziała. – „Ale może ostatni”.', 'When the warden fell, a mist rose from the slab and formed a face. "You are not the first to come for the keys," it said. "But you may be the last."'),
    hostile: true,
    ways: [{ label: t('Walczę ze strażnikiem', 'Fight the warden'), fight: ['stoneWarden'] }],
  },
  {
    title: t('Wędrowny prorok', 'The wandering prophet'),
    text: t('Starzec w łachmanach rysuje patykiem na ziemi mapy miejsc, których już nie ma. Gdy podchodzisz, zakrywa jedną z nich dłonią.', 'An old man in rags draws maps of places that no longer exist in the dirt with a stick. As you come closer, he covers one with his hand.'),
    name: t('Klucz Proroka', "The Prophet's Key"),
    story: t('Prorok przepowiedział Rozłam trzy lata przed nim. Nikt mu nie uwierzył. „Brama otwiera się od środka” – powtarzał. – „Pytanie, kto jest w środku”.', 'The prophet foretold the Rift three years before it came. No one believed him. "The Gate opens from the inside," he kept saying. "The question is who is inside."'),
    ways: [
      { label: t('Słucham go cierpliwie', 'Listen to him patiently'), test: 'cha', passText: t('Prorok ufa Ci na tyle, by wcisnąć Ci w dłoń coś owiniętego w szmatę. „Nie otwieraj przy ludziach”.', 'The prophet trusts you enough to press something wrapped in rags into your hand. "Do not open it among people."'), failText: t('Prorok milknie i odchodzi bez słowa.', 'The prophet falls silent and walks away without a word.'), fail: [] },
      { label: t('Odczytuję jego mapę', 'Read his map'), test: 'int', modifier: -10, passText: t('Mapa wskazuje kamień tuż obok. Pod nim leży zawiniątko, które prorok ukrył przed laty.', 'The map points to a stone close by. Under it lies a bundle the prophet hid years ago.'), failText: t('Linie plączą Ci się w oczach.', 'The lines tangle before your eyes.'), fail: [] },
    ],
  },
  {
    title: t('Gniazdo Królowej Pająków', "The Spider Queen's nest"),
    text: t('Między drzewami wisi kokon wielkości człowieka, a w nim coś błyszczy metalicznie. Sieć drży, choć nie ma wiatru.', 'A cocoon the size of a man hangs between the trees, and something metallic glints inside. The web trembles though there is no wind.'),
    name: t('Klucz z Kokonu', 'The Key from the Cocoon'),
    story: t('W kokonie był list zaadresowany do kogoś, kto nie żyje od stu lat. „Trzecia pieczęć pękła. Uciekajcie na zachód”. Zachodu już nie ma.', 'In the cocoon was a letter to someone dead for a hundred years. "The third seal has cracked. Flee west." There is no west any more.'),
    hostile: true,
    ways: [
      { label: t('Walczę z Królową', 'Fight the Queen'), fight: ['spiderQueen'] },
      { label: t('Przecinam kokon po cichu', 'Cut the cocoon quietly'), test: 'dex', modifier: -10, passText: t('Ostrze przechodzi gładko. To, co błyszczało w kokonie, jest Twoje, zanim sieć zadrży.', 'The blade passes smoothly. What glinted in the cocoon is yours before the web trembles.'), failText: t('Sieć drga. Coś ogromnego budzi się nad Tobą i kąsa.', 'The web twitches. Something huge wakes above you and bites.'), fail: [{ do: 'hit', damage: 4 }] },
    ],
  },
  {
    title: t('Nieznajomy przy ognisku', 'The stranger by the fire'),
    text: t('Przy ognisku siedzi stary żołnierz w zbroi, której nikt nie nosi od stu lat. Mówi, że nie może zasnąć, dopóki ktoś nie posiedzi z nim przez noc.', 'An old soldier sits by a fire in armour no one has worn for a hundred years. He says he cannot sleep until someone keeps watch with him through the night.'),
    name: t('Klucz Warty', 'The Key of the Watch'),
    story: t('Przed świtem żołnierz opowiedział, jak strzegł Bramy, gdy pękła trzecia pieczęć. „Nie byliśmy dość czujni” – powiedział i zasnął. Rano przy ognisku leżał tylko jego hełm, porośnięty mchem.', 'Before dawn the soldier told how he guarded the Gate when the third seal broke. "We were not watchful enough," he said, and fell asleep. In the morning only his helmet lay by the fire, overgrown with moss.'),
    ways: [
      { label: t('Czuwam z nim całą noc', 'Keep watch with him all night'), test: 'wil', passText: t('Nie zamykasz oczu ani na chwilę. Żołnierz patrzy na Ciebie z wdzięcznością.', 'You do not close your eyes once. The soldier looks at you with gratitude.'), failText: t('Sen przychodzi szybciej niż świt. Budzisz się sam, ogień jest zimny.', 'Sleep comes before dawn. You wake alone; the fire is cold.'), fail: [{ do: 'vitality', amount: -1 }] },
      { label: t('Słucham jego opowieści', 'Listen to his stories'), test: 'int', passText: t('Zapamiętujesz każde imię, które wymienia. Żołnierz kiwa głową, jakby tego właśnie potrzebował.', 'You remember every name he speaks. The soldier nods, as if that was exactly what he needed.'), failText: t('Imiona mieszają Ci się w głowie. Żołnierz milknie rozczarowany.', 'The names blur in your head. The soldier falls silent, disappointed.'), fail: [] },
    ],
  },
  {
    title: t('Karczmarz bez cienia', 'The innkeeper without a shadow'),
    text: t('Przy drodze stoi karczma, której nie ma na żadnej mapie. Karczmarz nalewa Ci piwa, a Ty zauważasz, że nie rzuca cienia. Na łańcuszku przy pasie nosi coś, czego nie spuszcza z oka.', 'By the road stands an inn on no map. The innkeeper pours you a beer, and you notice he casts no shadow. On a chain at his belt hangs something he never takes his eyes off.'),
    name: t('Klucz Karczmarza', "The Innkeeper's Key"),
    story: t('Karczmarz przyznał w końcu, że jest martwy od dnia Rozłamu. „Brama zabrała nasze cienie jako zapłatę” – powiedział. – „Wy macie jeszcze swoje. Pilnujcie ich”.', 'The innkeeper finally admitted he had been dead since the day of the Rift. "The Gate took our shadows as payment," he said. "You still have yours. Keep them close."'),
    ways: [
      { label: t('Gram z nim w kości o łańcuszek', 'Play dice with him for the chain'), test: 'dex', passText: t('Wygrywasz. Karczmarz z uśmiechem odpina łańcuszek.', 'You win. The innkeeper smiles and unclasps the chain.'), failText: t('Przegrywasz kilka monet.', 'You lose a few coins.'), fail: [{ do: 'gold', amount: -2 }] },
      { label: t('Pytam go wprost, kim jest', 'Ask him straight what he is'), test: 'cha', passText: t('Karczmarz opowiada swoją historię i bez słowa odpina łańcuszek.', 'The innkeeper tells his story and wordlessly unclasps the chain.'), failText: t('Karczmarz wybucha śmiechem i odchodzi za ladę.', 'The innkeeper bursts out laughing and goes behind the bar.'), fail: [] },
    ],
  },
  {
    title: t('Licho przy drodze', 'Licho by the road'),
    text: t('Jednooka, chuda postać siedzi na kamieniu milowym i obraca w palcach coś, co dzwoni jak dzwonek. „Weź, jeśli umiesz” – chichocze Licho.', 'A gaunt one-eyed figure sits on a milestone, turning something that rings like a bell in its fingers. "Take it if you can," Licho giggles.'),
    name: t('Klucz Licha', "Licho's Key"),
    story: t('Licho zdradziło, umierając: „Rozłam nie był wypadkiem. Ktoś otworzył Bramę, żeby coś wpuścić. Albo wypuścić”.', 'Licho gave it away as it died: "The Rift was no accident. Someone opened the Gate to let something in. Or out."'),
    hostile: true,
    ways: [{ label: t('Walczę z Lichem', 'Fight Licho'), fight: ['licho'] }],
  },
  {
    title: t('Zatopiona kaplica', 'The drowned chapel'),
    text: t('Z wody wystaje tylko dach kaplicy. Przez witraż widać ołtarz, a na nim coś srebrnego. Woda jest zimna i dziwnie gęsta.', 'Only the roof of a chapel shows above the water. Through the stained glass you see an altar with something silver on it. The water is cold and strangely thick.'),
    name: t('Srebrny Klucz Kaplicy', 'The Silver Chapel Key'),
    story: t('Na ołtarzu ktoś wydrapał listę siedmiu imion. Sześć skreślono. Ostatnie jest zatarte, ale pierwsza litera to ta sama, od której zaczyna się Twoje imię.', 'Someone had scratched a list of seven names on the altar. Six were struck out. The last is rubbed away, but its first letter is the one your name begins with.'),
    ways: [
      { label: t('Nurkuję', 'Dive in'), test: 'str', modifier: -10, passText: t('Wynurzasz się bez tchu, ściskając srebro z ołtarza.', 'You surface breathless, clutching the silver from the altar.'), failText: t('Woda wypycha Cię na powierzchnię jak korek.', 'The water pushes you up like a cork.') },
      { label: t('Utopiec go strzeże: walczę', 'A drowner guards it: fight'), fight: ['utopiec'] },
    ],
  },
  {
    title: t('Zegarmistrz z Bezczasu', 'The clockmaker from Nowhen'),
    text: t('W rozbitym wozie pracuje zegarmistrz. Wszystkie jego zegary chodzą do tyłu. „Coś za coś” – mówi, nie podnosząc wzroku.', 'In a broken cart a clockmaker works. All his clocks run backwards. "Something for something," he says, without looking up.'),
    name: t('Klucz Zegarmistrza', "The Clockmaker's Key"),
    story: t('Zegarmistrz zdradził, że czas pod Bramą płynie inaczej. „Ci, którzy weszli tam przed Rozłamem, wciąż tam są. I wciąż czekają”.', 'The clockmaker said that time runs differently beneath the Gate. "Those who went in before the Rift are still there. And still waiting."'),
    ways: [
      { label: t('Naprawiam zegar', 'Mend the clock'), test: 'int', passText: t('Zegar zaczyna tykać do przodu. Zegarmistrz płacze ze szczęścia.', 'The clock begins to tick forwards. The clockmaker weeps with joy.'), failText: t('Sprężyna wyskakuje Ci prosto w twarz.', 'A spring jumps straight into your face.') },
      { label: t('Pomagam mu przy wozie', 'Help him with the cart'), test: 'str', passText: t('Razem stawiacie wóz na koła. Zegarmistrz daje Ci mały mechanizm, który tyka wstecz.', 'Together you set the cart on its wheels. The clockmaker gives you a small mechanism that ticks backwards.'), failText: t('Oś pęka. Zegarmistrz macha ręką.', 'The axle snaps. The clockmaker waves you off.'), fail: [] },
    ],
  },
  {
    title: t('Wilkołak z obrożą', 'The werewolf in a collar'),
    text: t('Ogromny wilk o ludzkich oczach nosi obrożę z dziwnym wisiorem. Warczy, ale nie atakuje. Jakby prosił.', 'A huge wolf with human eyes wears a collar with a strange pendant. It growls, but does not attack. As if it were asking.'),
    name: t('Klucz z Obroży', 'The Key from the Collar'),
    story: t('Gdy obroża spadła, wilk zmienił się w kobietę. „Byłam szóstą strażniczką” – powiedziała. – „Pieczęć złamał ktoś z nas. Ktoś, komu ufaliśmy”.', 'When the collar fell, the wolf became a woman. "I was the sixth warden," she said. "The seal was broken by one of us. Someone we trusted."'),
    hostile: true,
    ways: [
      { label: t('Zdejmuję obrożę łagodnie', 'Take the collar off gently'), test: 'cha', modifier: -10, passText: t('Wilk pochyla łeb i pozwala zdjąć obrożę.', 'The wolf lowers its head and lets you take off the collar.'), failText: t('Wilk kłapie zębami tuż przy Twojej ręce.', 'The wolf snaps its jaws right by your hand.'), fail: [{ do: 'hit', damage: 3 }] },
      { label: t('Walczę z wilkołakiem', 'Fight the werewolf'), fight: ['wilkolak'] },
    ],
  },
  {
    title: t('Pomnik, który mrugnął', 'The statue that blinked'),
    text: t('Pomnik dawnego króla trzyma w kamiennej dłoni coś prawdziwego, z żelaza. Gdy na niego patrzysz, kamienne powieki drgają.', 'A statue of an old king holds something real, made of iron, in its stone hand. As you look at it, the stone eyelids twitch.'),
    name: t('Klucz Kamiennego Króla', "The Stone King's Key"),
    story: t('Król na pomniku był pierwszym, który zszedł pod Bramę. Wrócił po trzech dniach i od tamtej pory nie spał. Kazał się zamienić w kamień, by przestać słyszeć.', 'The king of the statue was the first to go beneath the Gate. He came back after three days and never slept again. He had himself turned to stone to stop hearing.'),
    ways: [
      { label: t('Wspinam się na pomnik', 'Climb the statue'), test: 'dex', passText: t('Wyjmujesz żelazo z dłoni, zanim kamienne palce się zaciśną.', 'You take the iron from the hand before the stone fingers close.'), failText: t('Kamienne palce zaciskają się na Twoim nadgarstku.', 'The stone fingers close on your wrist.'), fail: [{ do: 'hit', damage: 2 }] },
      { label: t('Czytam napis na cokole', 'Read the words on the plinth'), test: 'int', passText: t('Wypowiadasz imię króla. Dłoń otwiera się sama.', 'You speak the king’s name. The hand opens by itself.'), failText: t('Litery są zbyt zatarte.', 'The letters are too worn.'), fail: [] },
    ],
  },
  {
    title: t('Baba Jaga przy chacie', 'Baba Yaga at her hut'),
    text: t('Chata na kurzej stopce obraca się powoli. Na progu stoi Baba Jaga i trzyma coś nad kotłem, coś, czego bardzo chcesz. „Trzy pytania albo do kotła” – skrzeczy.', 'The hut on a chicken leg turns slowly. Baba Yaga stands on the threshold, holding something over her cauldron, something you want badly. "Three questions or into the pot," she croaks.'),
    name: t('Klucz z Kotła', 'The Key from the Cauldron'),
    story: t('Baba Jaga przyznała, że warzyła eliksir dla tego, kto złamał pierwszą pieczęć. „Płacił złotem, które nie rzucało blasku” – mruczała. – „Takie złoto przychodzi tylko spod ziemi”.', 'Baba Yaga admitted she had brewed a potion for the one who broke the first seal. "He paid in gold that gave no gleam," she muttered. "Such gold comes only from below."'),
    hostile: true,
    ways: [
      { label: t('Odpowiadam na pytania', 'Answer her questions'), test: 'int', modifier: -10, passText: t('Trzy odpowiedzi, trzy trafienia. Jaga rzuca Ci to, co trzymała nad kotłem.', 'Three answers, three hits. Yaga throws you what she held over the pot.'), failText: t('Jaga chichocze i wylewa na Ciebie wrzątek.', 'Yaga cackles and pours boiling water on you.'), fail: [{ do: 'hit', damage: 4 }] },
      { label: t('Walczę z wiedźmą', 'Fight the witch'), fight: ['babaJaga'] },
    ],
  },
  {
    title: t('Karawana duchów', 'The ghost caravan'),
    text: t('O zmierzchu przechodzi obok karawana półprzezroczystych wozów. Ostatni woźnica wyciąga do Ciebie zaciśniętą dłoń. Konie nie wydają żadnego dźwięku.', 'At dusk a caravan of half-seen carts passes by. The last driver holds out a closed hand. The horses make no sound.'),
    name: t('Klucz Karawany', 'The Caravan Key'),
    story: t('Woźnica opowiedział, że wiozą towar, którego nikt nie zamówił, do miasta, którego nie ma. „Brama płaci długi” – powiedział. – „A my jesteśmy jej długiem”.', 'The driver said they carry goods no one ordered to a town that does not exist. "The Gate pays its debts," he said. "And we are its debt."'),
    ways: [
      { label: t('Biorę to, co podaje, bez strachu', 'Take what he offers without fear'), test: 'cha', passText: t('Dłoń woźnicy jest zimna, ale to, co w niej było, jest całkiem prawdziwe.', 'The driver’s hand is cold, but what it held is real enough.'), failText: t('Cofasz rękę w ostatniej chwili. Karawana rozwiewa się we mgle.', 'You pull your hand back at the last moment. The caravan fades into the mist.'), fail: [] },
      { label: t('Doganiam ostatni wóz', 'Catch up with the last cart'), test: 'dex', passText: t('Wskakujesz na wóz i wyrywasz woźnicy to, co trzymał.', 'You leap onto the cart and snatch what the driver held.'), failText: t('Wóz przenika przez Ciebie jak lodowaty wiatr.', 'The cart passes through you like an icy wind.'), fail: [{ do: 'vitality', amount: -3 }] },
    ],
  },
  {
    title: t('Kościej w grobowcu', 'Koschei in the tomb'),
    text: t('Za kamiennymi drzwiami grobowca siedzi na tronie Kościej Nieśmiertelny. Na jego szyi wisi żelazny amulet, a obok stoi skrzynia z jajem.', 'Behind the stone doors of a tomb Koschei the Deathless sits on a throne. An iron amulet hangs at his neck, and beside him stands a chest with an egg.'),
    name: t('Klucz Kościeja', "Koschei's Key"),
    story: t('Kościej chciał, by Brama została otwarta. „Śmierć jest po tamtej stronie” – syczał. – „Kto ją wypuści, ten mnie uwolni”. Może więc nie wszyscy walczą o zamknięcie Bramy.', 'Koschei wanted the Gate open. "Death is on the other side," he hissed. "Whoever lets it out sets me free." So perhaps not everyone fights to close the Gate.'),
    hostile: true,
    ways: [{ label: t('Walczę z Kościejem', 'Fight Koschei'), fight: ['koscej'] }],
  },
  {
    title: t('Ogród, w którym rośnie metal', 'The garden where metal grows'),
    text: t('W zdziczałym ogrodzie zamiast owoców na gałęziach wiszą metalowe owoce. Wszystkie są fałszywe oprócz jednego. Ziemia pachnie rdzą.', 'In an overgrown garden metal fruit hangs from the branches. All of it is false but one. The earth smells of rust.'),
    name: t('Klucz z Ogrodu', 'The Garden Key'),
    story: t('Ogród założył ten sam człowiek, który złamał pierwszą pieczęć. Hodował fałszywe klucze, by nikt nie znalazł prawdziwego. Nie przewidział, że ktoś będzie szukał tak uparcie.', 'The garden was planted by the same man who broke the first seal. He grew false keys so no one would find the true one. He did not foresee anyone looking so stubbornly.'),
    ways: [
      { label: t('Szukam prawdziwego owocu', 'Look for the true fruit'), test: 'int', passText: t('Tylko jeden owoc nie ma rdzy. Ten jest prawdziwy.', 'Only one fruit has no rust. That is the real one.'), failText: t('Zrywasz fałszywy owoc, który rozsypuje się w proch i parzy dłoń.', 'You pick a false fruit; it crumbles to dust and burns your hand.') },
      { label: t('Słucham, który dzwoni inaczej', 'Listen for the one that rings differently'), test: 'dex', passText: t('Jeden brzęk jest czystszy od reszty. Masz go.', 'One chime is clearer than the rest. You have it.'), failText: t('Wszystkie brzmią tak samo.', 'They all sound the same.'), fail: [] },
    ],
  },
  {
    title: t('Most z kości', 'The bridge of bones'),
    text: t('Nad przepaścią wisi most z kości. Na środku coś leży, a na drugim brzegu stoi Strzyga i czeka, aż ktoś po to wejdzie.', 'A bridge of bones hangs over a chasm. Something lies in the middle, and on the far side a Strzyga stands, waiting for someone to step on.'),
    name: t('Klucz z Mostu', 'The Bridge Key'),
    story: t('Strzyga przed śmiercią wskazała ręką ku środkowi świata. „Tam, gdzie leżał Kamień Początku. Tam jest Brama. Zawsze tam była”.', 'Before she died, the Strzyga pointed towards the middle of the world. "Where the Stone of Beginnings lay. There is the Gate. It was always there."'),
    hostile: true,
    ways: [
      { label: t('Przebiegam po moście', 'Run across the bridge'), test: 'dex', modifier: -10, passText: t('Kości trzeszczą, ale wytrzymują. To, co leżało na moście, jest Twoje.', 'The bones creak but hold. What lay on the bridge is yours.'), failText: t('Kość pęka pod stopą i ledwo łapiesz się liny.', 'A bone snaps underfoot and you barely catch a rope.'), fail: [{ do: 'hit', damage: 3 }] },
      { label: t('Walczę ze Strzygą', 'Fight the Strzyga'), fight: ['strzyga'] },
    ],
  },
  {
    title: t('List w butelce', 'A letter in a bottle'),
    text: t('W trawie leży butelka zalakowana czarnym woskiem. W środku zwinięty list i coś małego, co grzechocze. Wosk ma odcisk siedmiu kół.', 'A bottle sealed with black wax lies in the grass. Inside are a rolled letter and something small that rattles. The wax bears the print of seven circles.'),
    name: t('Klucz z Butelki', 'The Key in the Bottle'),
    story: t('List był pisany Twoim charakterem pisma. „Jeśli to czytasz, znowu się nie udało. Szukaj ostatniej pieczęci, zanim ona znajdzie Ciebie”. Nie pamiętasz, byś go pisał.', 'The letter was in your own handwriting. "If you are reading this, it failed again. Find the last seal before it finds you." You do not remember writing it.'),
    ways: [
      { label: t('Ostrożnie łamię wosk', 'Break the wax carefully'), test: 'dex', passText: t('Wosk puszcza bez pęknięcia szkła.', 'The wax gives way without cracking the glass.'), failText: t('Butelka pęka, szkło tnie dłoń.', 'The bottle shatters and the glass cuts your hand.') },
      { label: t('Odczytuję pieczęć z wosku', 'Read the seal in the wax'), test: 'int', passText: t('Rozumiesz znak i wosk mięknie sam.', 'You understand the sign and the wax softens by itself.'), failText: t('Znak nic Ci nie mówi.', 'The sign means nothing to you.'), fail: [] },
    ],
  },
  {
    title: t('Leszy i jego zakład', 'The Leshy’s wager'),
    text: t('Drzewa rozstępują się, a spomiędzy nich wychodzi Leszy. „To, czego szukasz, należy do lasu” – dudni. – „Las odda to temu, kto go przegoni”.', 'The trees part and the Leshy steps out. "What you seek belongs to the forest," he booms. "The forest will give it to whoever outruns it."'),
    name: t('Klucz Lasu', 'The Forest Key'),
    story: t('Leszy pamiętał dzień Rozłamu. „Ziemia zawyła, a spod niej wyszedł człowiek w koronie z cienia. Szedł na wschód i liczył na palcach do siedmiu”.', 'The Leshy remembered the day of the Rift. "The earth howled, and out of it came a man in a crown of shadow. He walked east, counting to seven on his fingers."'),
    hostile: true,
    ways: [
      { label: t('Ścigam się z lasem', 'Race the forest'), test: 'dex', passText: t('Wybiegasz z lasu, zanim gałęzie się zamkną.', 'You run out before the branches close.'), failText: t('Korzenie oplatają Ci nogi.', 'Roots wrap round your legs.'), fail: [{ do: 'stuck', rounds: 1 }] },
      { label: t('Walczę z Leszym', 'Fight the Leshy'), fight: ['leszy'] },
    ],
  },
  {
    title: t('Ostatnia pieczęć', 'The last seal'),
    text: t('Na ziemi leży kamienna płyta z wyrytym kołem. Gdy się zbliżasz, płyta zaczyna oddychać. Z jej środka wysuwa się coś czarnego, jakby czekało tylko na Ciebie.', 'A stone slab with a carved circle lies on the ground. As you come near, the slab begins to breathe. Something black slides out of its centre, as if it had waited only for you.'),
    name: t('Czarny Klucz', 'The Black Key'),
    story: t('Czarny Klucz jest ciepły i bije jak serce. Kto zbierze wszystkie, będzie mógł Bramę zamknąć. Albo otworzyć ją na oścież. Klucz nie mówi, którą drogę wybierze jego właściciel.', 'The Black Key is warm and beats like a heart. Whoever gathers them all will be able to close the Gate. Or throw it wide open. The key does not say which way its keeper will choose.'),
    ways: [
      { label: t('Sięgam po to bez wahania', 'Reach for it without doubt'), test: 'cha', modifier: -10, passText: t('Płyta milknie. To, co trzymasz, pulsuje w Twojej dłoni.', 'The slab falls silent. What you hold pulses in your hand.'), failText: t('Płyta wzdycha i czerń chowa się z powrotem.', 'The slab sighs and the black thing slides back in.'), fail: [{ do: 'vitality', amount: -3 }] },
      { label: t('Wyważam to siłą', 'Force it out'), test: 'str', modifier: -10, passText: t('Z trzaskiem wyrywasz to z kamienia.', 'With a crack you tear it from the stone.'), failText: t('Płyta odpycha Cię jak fala.', 'The slab throws you back like a wave.'), fail: [{ do: 'hit', damage: 4 }] },
    ],
  },
];

/** The keys with their cards, in order. */
export const KEYS: KeyInfo[] = RAW.map((k, i) => ({ card: KEY_CARD_BASE + i, name: k.name, story: k.story }));
export const KEY_BY_CARD: Record<number, KeyInfo> = Object.fromEntries(KEYS.map((k) => [k.card, k]));

/** Each key as an event card: approaches that win the key, or leave it for a later round. */
export const KEY_CARDS: EventCard[] = RAW.map((k, i) => ({
  id: KEY_CARD_BASE + i,
  hostile: !!k.hostile,
  title: k.title,
  text: k.text,
  steps: { start: { options: [...k.ways.map(way), leave] } },
}));
