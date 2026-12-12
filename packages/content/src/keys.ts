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

const leave = { label: t('Na razie odchodzę', 'Leave it for now'), then: [] as Outcome[] };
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
    text: t('Na kamieniu siedzi satyr z fletnią przy ustach, ale nie gra. Patrzy na Ciebie, jakby czekał od lat. „Zagadka za klucz” – mówi. „Albo flet za Twoją cierpliwość”.', 'A satyr sits on a stone with a pipe at his lips, but he does not play. He looks at you as if he had waited for years. "A riddle for a key," he says. "Or the pipe for your patience."'),
    name: t('Klucz Satyra', "The Satyr's Key"),
    story: t('Satyr pamiętał czasy, gdy pod ziemią grała muzyka. „Siedem pieczęci trzymało Bramę” – szepnął. – „Ktoś zaczął je łamać jedną po drugiej”.', 'The satyr remembered when music played under the earth. "Seven seals held the Gate," he whispered. "Someone began to break them, one by one."'),
    ways: [
      { label: t('Odgaduję zagadkę', 'Answer the riddle'), test: 'int', passText: t('Odpowiedź przychodzi sama. Satyr śmieje się i oddaje klucz.', 'The answer comes by itself. The satyr laughs and hands over the key.'), failText: t('Mylisz się. Satyr wzrusza ramionami i czeka dalej.', 'You are wrong. The satyr shrugs and waits on.') },
      { label: t('Przekonuję go rozmową', 'Talk him round'), test: 'cha', modifier: -10, passText: t('Satyr daje się przekonać, choć ciężko wzdycha.', 'The satyr gives in, though he sighs heavily.'), failText: t('Satyr odwraca głowę. Nie dziś.', 'The satyr turns his head away. Not today.') },
    ],
  },
  {
    title: t('Studnia bez dna', 'The bottomless well'),
    text: t('Z cembrowiny studni dobiega miarowe pukanie, jakby ktoś na dole stukał kluczem o kamień. Lina jest stara, ale wciąż trzyma.', 'From the well comes a steady knocking, as if someone below were tapping a key on stone. The rope is old but still holds.'),
    name: t('Klucz ze Studni', 'The Key from the Well'),
    story: t('Na dnie studni leżał szkielet strażnika z kluczem w zaciśniętej dłoni. Na ścianie wyrył jedno słowo: „Wracają”.', 'At the bottom of the well lay a warden’s skeleton, a key in his clenched hand. On the wall he had carved one word: "They return."'),
    ways: [
      { label: t('Schodzę po linie', 'Climb down the rope'), test: 'dex', passText: t('Schodzisz bezpiecznie i wracasz z kluczem.', 'You climb down safely and come back with the key.'), failText: t('Lina wyślizguje się z rąk. Spadasz kawałek i obijasz się o kamień.', 'The rope slips from your hands. You fall a little way and hit the stone.'), fail: [{ do: 'hit', damage: 3 }] },
      { label: t('Wyciągam go hakiem na sile', 'Haul it up with a hook'), test: 'str', passText: t('Hak zaczepia o coś ciężkiego. Wyciągasz klucz razem z kośćmi.', 'The hook catches something heavy. You pull up the key with the bones.'), failText: t('Hak się urywa i znika w ciemności.', 'The hook breaks off and vanishes into the dark.') },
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
      { label: t('Słucham go cierpliwie', 'Listen to him patiently'), test: 'cha', passText: t('Prorok ufa Ci na tyle, by oddać klucz.', 'The prophet trusts you enough to give you the key.'), failText: t('Prorok milknie i odchodzi bez słowa.', 'The prophet falls silent and walks away without a word.'), fail: [] },
      { label: t('Odczytuję jego mapę', 'Read his map'), test: 'int', modifier: -10, passText: t('Mapa wskazuje kryjówkę klucza tuż obok.', 'The map points to the key’s hiding place close by.'), failText: t('Linie plączą Ci się w oczach.', 'The lines tangle before your eyes.'), fail: [] },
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
      { label: t('Przecinam kokon po cichu', 'Cut the cocoon quietly'), test: 'dex', modifier: -10, passText: t('Ostrze przechodzi gładko. Klucz jest Twój, zanim sieć zadrży.', 'The blade passes smoothly. The key is yours before the web trembles.'), failText: t('Sieć drga. Coś ogromnego budzi się nad Tobą i kąsa.', 'The web twitches. Something huge wakes above you and bites.'), fail: [{ do: 'hit', damage: 4 }] },
    ],
  },
  {
    title: t('Zamarznięty dzwon', 'The frozen bell'),
    text: t('Na pustym polu stoi dzwonnica bez kościoła. Dzwon skuty jest lodem, choć dookoła lato. W lodzie widać kształt klucza.', 'In an empty field stands a bell tower without a church. The bell is bound in ice, though it is summer all around. The shape of a key shows in the ice.'),
    name: t('Klucz Dzwonu', 'The Key of the Bell'),
    story: t('Gdy lód stopniał, dzwon uderzył sam raz jeden. W oddali odpowiedziało mu sześć innych. Ktoś wciąż strzeże pozostałych pieczęci.', 'When the ice melted, the bell rang once by itself. Six others answered from afar. Someone still guards the other seals.'),
    ways: [
      { label: t('Rozbijam lód', 'Break the ice'), test: 'str', passText: t('Lód pęka z hukiem i klucz wpada Ci w dłoń.', 'The ice cracks with a boom and the key drops into your hand.'), failText: t('Lód jest twardy jak stal. Ręce masz odrętwiałe.', 'The ice is as hard as steel. Your hands go numb.') },
      { label: t('Rozpalam ogień pod dzwonem', 'Light a fire under the bell'), test: 'int', passText: t('Lód topnieje powoli, ale skutecznie.', 'The ice melts slowly but surely.'), failText: t('Ogień gaśnie, jakby coś go zdmuchnęło.', 'The fire dies as if something blew it out.'), fail: [] },
    ],
  },
  {
    title: t('Karczmarz bez cienia', 'The innkeeper without a shadow'),
    text: t('Przy drodze stoi karczma, której nie ma na żadnej mapie. Karczmarz nalewa Ci piwa, a Ty zauważasz, że nie rzuca cienia. Na łańcuszku przy pasie nosi klucz.', 'By the road stands an inn on no map. The innkeeper pours you a beer, and you notice he casts no shadow. He wears a key on a chain at his belt.'),
    name: t('Klucz Karczmarza', "The Innkeeper's Key"),
    story: t('Karczmarz przyznał w końcu, że jest martwy od dnia Rozłamu. „Brama zabrała nasze cienie jako zapłatę” – powiedział. – „Wy macie jeszcze swoje. Pilnujcie ich”.', 'The innkeeper finally admitted he had been dead since the day of the Rift. "The Gate took our shadows as payment," he said. "You still have yours. Keep them close."'),
    ways: [
      { label: t('Gram z nim w kości o klucz', 'Play dice with him for the key'), test: 'dex', passText: t('Wygrywasz. Karczmarz z uśmiechem odpina łańcuszek.', 'You win. The innkeeper smiles and unclasps the chain.'), failText: t('Przegrywasz kilka monet.', 'You lose a few coins.'), fail: [{ do: 'gold', amount: -2 }] },
      { label: t('Pytam go wprost, kim jest', 'Ask him straight what he is'), test: 'cha', passText: t('Karczmarz opowiada swoją historię i oddaje klucz.', 'The innkeeper tells his story and hands over the key.'), failText: t('Karczmarz wybucha śmiechem i odchodzi za ladę.', 'The innkeeper bursts out laughing and goes behind the bar.'), fail: [] },
    ],
  },
  {
    title: t('Licho przy drodze', 'Licho by the road'),
    text: t('Jednooka, chuda postać siedzi na kamieniu milowym i bawi się kluczem. „Weź go, jeśli umiesz” – chichocze Licho.', 'A gaunt one-eyed figure sits on a milestone, playing with a key. "Take it if you can," Licho giggles.'),
    name: t('Klucz Licha', "Licho's Key"),
    story: t('Licho zdradziło, umierając: „Rozłam nie był wypadkiem. Ktoś otworzył Bramę, żeby coś wpuścić. Albo wypuścić”.', 'Licho gave it away as it died: "The Rift was no accident. Someone opened the Gate to let something in. Or out."'),
    hostile: true,
    ways: [{ label: t('Walczę z Lichem', 'Fight Licho'), fight: ['licho'] }],
  },
  {
    title: t('Zatopiona kaplica', 'The drowned chapel'),
    text: t('Z wody wystaje tylko dach kaplicy. Przez witraż widać ołtarz, a na nim srebrny klucz. Woda jest zimna i dziwnie gęsta.', 'Only the roof of a chapel shows above the water. Through the stained glass you see an altar with a silver key on it. The water is cold and strangely thick.'),
    name: t('Srebrny Klucz Kaplicy', 'The Silver Chapel Key'),
    story: t('Na ołtarzu ktoś wydrapał listę siedmiu imion. Sześć skreślono. Ostatnie jest zatarte, ale pierwsza litera to ta sama, od której zaczyna się Twoje imię.', 'Someone had scratched a list of seven names on the altar. Six were struck out. The last is rubbed away, but its first letter is the one your name begins with.'),
    ways: [
      { label: t('Nurkuję', 'Dive in'), test: 'str', modifier: -10, passText: t('Wynurzasz się bez tchu, ale z kluczem.', 'You surface breathless, but with the key.'), failText: t('Woda wypycha Cię na powierzchnię jak korek.', 'The water pushes you up like a cork.') },
      { label: t('Utopiec go strzeże: walczę', 'A drowner guards it: fight'), fight: ['utopiec'] },
    ],
  },
  {
    title: t('Zegarmistrz z Bezczasu', 'The clockmaker from Nowhen'),
    text: t('W rozbitym wozie pracuje zegarmistrz. Wszystkie jego zegary chodzą do tyłu. „Klucz za naprawę” – mówi, nie podnosząc wzroku.', 'In a broken cart a clockmaker works. All his clocks run backwards. "A key for a repair," he says, without looking up.'),
    name: t('Klucz Zegarmistrza', "The Clockmaker's Key"),
    story: t('Zegarmistrz zdradził, że czas pod Bramą płynie inaczej. „Ci, którzy weszli tam przed Rozłamem, wciąż tam są. I wciąż czekają”.', 'The clockmaker said that time runs differently beneath the Gate. "Those who went in before the Rift are still there. And still waiting."'),
    ways: [
      { label: t('Naprawiam zegar', 'Mend the clock'), test: 'int', passText: t('Zegar zaczyna tykać do przodu. Zegarmistrz płacze ze szczęścia.', 'The clock begins to tick forwards. The clockmaker weeps with joy.'), failText: t('Sprężyna wyskakuje Ci prosto w twarz.', 'A spring jumps straight into your face.') },
      { label: t('Pomagam mu przy wozie', 'Help him with the cart'), test: 'str', passText: t('Razem stawiacie wóz na koła. Klucz jest Twój.', 'Together you set the cart on its wheels. The key is yours.'), failText: t('Oś pęka. Zegarmistrz macha ręką.', 'The axle snaps. The clockmaker waves you off.'), fail: [] },
    ],
  },
  {
    title: t('Wilkołak z obrożą', 'The werewolf in a collar'),
    text: t('Ogromny wilk o ludzkich oczach nosi obrożę, a na niej wisi klucz. Warczy, ale nie atakuje. Jakby prosił.', 'A huge wolf with human eyes wears a collar with a key hanging from it. It growls, but does not attack. As if it were asking.'),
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
    text: t('Pomnik dawnego króla trzyma w kamiennej dłoni prawdziwy, żelazny klucz. Gdy na niego patrzysz, kamienne powieki drgają.', 'A statue of an old king holds a real iron key in its stone hand. As you look at it, the stone eyelids twitch.'),
    name: t('Klucz Kamiennego Króla', "The Stone King's Key"),
    story: t('Król na pomniku był pierwszym, który zszedł pod Bramę. Wrócił po trzech dniach i od tamtej pory nie spał. Kazał się zamienić w kamień, by przestać słyszeć.', 'The king of the statue was the first to go beneath the Gate. He came back after three days and never slept again. He had himself turned to stone to stop hearing.'),
    ways: [
      { label: t('Wspinam się po klucz', 'Climb up for the key'), test: 'dex', passText: t('Wyjmujesz klucz z dłoni, zanim palce się zaciśną.', 'You take the key from the hand before the fingers close.'), failText: t('Kamienne palce zaciskają się na Twoim nadgarstku.', 'The stone fingers close on your wrist.'), fail: [{ do: 'hit', damage: 2 }] },
      { label: t('Czytam napis na cokole', 'Read the words on the plinth'), test: 'int', passText: t('Wypowiadasz imię króla. Dłoń otwiera się sama.', 'You speak the king’s name. The hand opens by itself.'), failText: t('Litery są zbyt zatarte.', 'The letters are too worn.'), fail: [] },
    ],
  },
  {
    title: t('Baba Jaga przy chacie', 'Baba Yaga at her hut'),
    text: t('Chata na kurzej stopce obraca się powoli. Na progu stoi Baba Jaga i trzyma klucz nad kotłem. „Trzy pytania albo do kotła” – skrzeczy.', 'The hut on a chicken leg turns slowly. Baba Yaga stands on the threshold, holding a key over her cauldron. "Three questions or into the pot," she croaks.'),
    name: t('Klucz z Kotła', 'The Key from the Cauldron'),
    story: t('Baba Jaga przyznała, że warzyła eliksir dla tego, kto złamał pierwszą pieczęć. „Płacił złotem, które nie rzucało blasku” – mruczała. – „Takie złoto przychodzi tylko spod ziemi”.', 'Baba Yaga admitted she had brewed a potion for the one who broke the first seal. "He paid in gold that gave no gleam," she muttered. "Such gold comes only from below."'),
    hostile: true,
    ways: [
      { label: t('Odpowiadam na pytania', 'Answer her questions'), test: 'int', modifier: -10, passText: t('Trzy odpowiedzi, trzy trafienia. Jaga rzuca Ci klucz.', 'Three answers, three hits. Yaga throws you the key.'), failText: t('Jaga chichocze i wylewa na Ciebie wrzątek.', 'Yaga cackles and pours boiling water on you.'), fail: [{ do: 'hit', damage: 4 }] },
      { label: t('Walczę z wiedźmą', 'Fight the witch'), fight: ['babaJaga'] },
    ],
  },
  {
    title: t('Karawana duchów', 'The ghost caravan'),
    text: t('O zmierzchu przechodzi obok karawana półprzezroczystych wozów. Ostatni woźnica wyciąga do Ciebie rękę z kluczem. Konie nie wydają żadnego dźwięku.', 'At dusk a caravan of half-seen carts passes by. The last driver holds out a hand with a key. The horses make no sound.'),
    name: t('Klucz Karawany', 'The Caravan Key'),
    story: t('Woźnica opowiedział, że wiozą towar, którego nikt nie zamówił, do miasta, którego nie ma. „Brama płaci długi” – powiedział. – „A my jesteśmy jej długiem”.', 'The driver said they carry goods no one ordered to a town that does not exist. "The Gate pays its debts," he said. "And we are its debt."'),
    ways: [
      { label: t('Biorę klucz bez strachu', 'Take the key without fear'), test: 'cha', passText: t('Dłoń woźnicy jest zimna, ale klucz prawdziwy.', 'The driver’s hand is cold, but the key is real.'), failText: t('Cofasz rękę w ostatniej chwili. Karawana rozwiewa się we mgle.', 'You pull your hand back at the last moment. The caravan fades into the mist.'), fail: [] },
      { label: t('Doganiam ostatni wóz', 'Catch up with the last cart'), test: 'dex', passText: t('Wskakujesz na wóz i chwytasz klucz.', 'You leap onto the cart and grab the key.'), failText: t('Wóz przenika przez Ciebie jak lodowaty wiatr.', 'The cart passes through you like an icy wind.'), fail: [{ do: 'vitality', amount: -3 }] },
    ],
  },
  {
    title: t('Kościej w grobowcu', 'Koschei in the tomb'),
    text: t('Za kamiennymi drzwiami grobowca siedzi na tronie Kościej Nieśmiertelny. Na jego szyi wisi klucz, a obok skrzynia z jajem.', 'Behind the stone doors of a tomb Koschei the Deathless sits on a throne. A key hangs at his neck, and beside him stands a chest with an egg.'),
    name: t('Klucz Kościeja', "Koschei's Key"),
    story: t('Kościej chciał, by Brama została otwarta. „Śmierć jest po tamtej stronie” – syczał. – „Kto ją wypuści, ten mnie uwolni”. Może więc nie wszyscy walczą o zamknięcie Bramy.', 'Koschei wanted the Gate open. "Death is on the other side," he hissed. "Whoever lets it out sets me free." So perhaps not everyone fights to close the Gate.'),
    hostile: true,
    ways: [{ label: t('Walczę z Kościejem', 'Fight Koschei'), fight: ['koscej'] }],
  },
  {
    title: t('Ogród, w którym rośnie metal', 'The garden where metal grows'),
    text: t('W zdziczałym ogrodzie zamiast owoców na gałęziach wiszą klucze. Wszystkie są fałszywe oprócz jednego. Ziemia pachnie rdzą.', 'In an overgrown garden keys hang from the branches instead of fruit. All of them are false but one. The earth smells of rust.'),
    name: t('Klucz z Ogrodu', 'The Garden Key'),
    story: t('Ogród założył ten sam człowiek, który złamał pierwszą pieczęć. Hodował fałszywe klucze, by nikt nie znalazł prawdziwego. Nie przewidział, że ktoś będzie szukał tak uparcie.', 'The garden was planted by the same man who broke the first seal. He grew false keys so no one would find the true one. He did not foresee anyone looking so stubbornly.'),
    ways: [
      { label: t('Szukam prawdziwego klucza', 'Look for the true key'), test: 'int', passText: t('Tylko jeden klucz nie ma rdzy na zębach. Ten jest prawdziwy.', 'Only one key has no rust on its teeth. That is the real one.'), failText: t('Zrywasz fałszywy klucz, który rozsypuje się w proch i parzy dłoń.', 'You pick a false key; it crumbles to dust and burns your hand.') },
      { label: t('Słucham, który dzwoni inaczej', 'Listen for the one that rings differently'), test: 'dex', passText: t('Jeden brzęk jest czystszy od reszty. Masz go.', 'One chime is clearer than the rest. You have it.'), failText: t('Wszystkie brzmią tak samo.', 'They all sound the same.'), fail: [] },
    ],
  },
  {
    title: t('Most z kości', 'The bridge of bones'),
    text: t('Nad przepaścią wisi most z kości. Na środku leży klucz, a na drugim brzegu stoi Strzyga i czeka, aż ktoś po niego wejdzie.', 'A bridge of bones hangs over a chasm. A key lies in the middle, and on the far side a Strzyga stands, waiting for someone to step on.'),
    name: t('Klucz z Mostu', 'The Bridge Key'),
    story: t('Strzyga przed śmiercią wskazała ręką ku środkowi świata. „Tam, gdzie leżał Kamień Początku. Tam jest Brama. Zawsze tam była”.', 'Before she died, the Strzyga pointed towards the middle of the world. "Where the Stone of Beginnings lay. There is the Gate. It was always there."'),
    hostile: true,
    ways: [
      { label: t('Przebiegam po moście', 'Run across the bridge'), test: 'dex', modifier: -10, passText: t('Kości trzeszczą, ale wytrzymują. Klucz jest Twój.', 'The bones creak but hold. The key is yours.'), failText: t('Kość pęka pod stopą i ledwo łapiesz się liny.', 'A bone snaps underfoot and you barely catch a rope.'), fail: [{ do: 'hit', damage: 3 }] },
      { label: t('Walczę ze Strzygą', 'Fight the Strzyga'), fight: ['strzyga'] },
    ],
  },
  {
    title: t('List w butelce', 'A letter in a bottle'),
    text: t('W trawie leży butelka zalakowana czarnym woskiem. W środku zwinięty list i mały klucz. Wosk ma odcisk siedmiu kół.', 'A bottle sealed with black wax lies in the grass. Inside are a rolled letter and a small key. The wax bears the print of seven circles.'),
    name: t('Klucz z Butelki', 'The Key in the Bottle'),
    story: t('List był pisany Twoim charakterem pisma. „Jeśli to czytasz, znowu się nie udało. Szukaj ostatniej pieczęci, zanim ona znajdzie Ciebie”. Nie pamiętasz, byś go pisał.', 'The letter was in your own handwriting. "If you are reading this, it failed again. Find the last seal before it finds you." You do not remember writing it.'),
    ways: [
      { label: t('Ostrożnie łamię wosk', 'Break the wax carefully'), test: 'dex', passText: t('Wosk puszcza bez pęknięcia szkła.', 'The wax gives way without cracking the glass.'), failText: t('Butelka pęka, szkło tnie dłoń.', 'The bottle shatters and the glass cuts your hand.') },
      { label: t('Odczytuję pieczęć z wosku', 'Read the seal in the wax'), test: 'int', passText: t('Rozumiesz znak i wosk mięknie sam.', 'You understand the sign and the wax softens by itself.'), failText: t('Znak nic Ci nie mówi.', 'The sign means nothing to you.'), fail: [] },
    ],
  },
  {
    title: t('Leszy i jego zakład', 'The Leshy’s wager'),
    text: t('Drzewa rozstępują się, a spomiędzy nich wychodzi Leszy. „Klucz należy do lasu” – dudni. – „Las odda go temu, kto go przegoni albo przekona”.', 'The trees part and the Leshy steps out. "The key belongs to the forest," he booms. "The forest will give it to whoever outruns it or wins it over."'),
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
    text: t('Na ziemi leży kamienna płyta z wyrytym kołem. Gdy się zbliżasz, płyta zaczyna oddychać. Z jej środka wysuwa się czarny klucz, jakby czekał tylko na Ciebie.', 'A stone slab with a carved circle lies on the ground. As you come near, the slab begins to breathe. A black key slides out of its centre, as if it had waited only for you.'),
    name: t('Czarny Klucz', 'The Black Key'),
    story: t('Czarny Klucz jest ciepły i bije jak serce. Kto zbierze wszystkie, będzie mógł Bramę zamknąć. Albo otworzyć ją na oścież. Klucz nie mówi, którą drogę wybierze jego właściciel.', 'The Black Key is warm and beats like a heart. Whoever gathers them all will be able to close the Gate. Or throw it wide open. The key does not say which way its keeper will choose.'),
    ways: [
      { label: t('Sięgam po klucz bez wahania', 'Reach for the key without doubt'), test: 'cha', modifier: -10, passText: t('Płyta milknie. Klucz pulsuje w Twojej dłoni.', 'The slab falls silent. The key pulses in your hand.'), failText: t('Płyta wzdycha i klucz chowa się z powrotem.', 'The slab sighs and the key slides back in.'), fail: [{ do: 'vitality', amount: -3 }] },
      { label: t('Wyważam klucz siłą', 'Force the key out'), test: 'str', modifier: -10, passText: t('Z trzaskiem wyrywasz klucz z kamienia.', 'With a crack you tear the key from the stone.'), failText: t('Płyta odpycha Cię jak fala.', 'The slab throws you back like a wave.'), fail: [{ do: 'hit', damage: 4 }] },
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
