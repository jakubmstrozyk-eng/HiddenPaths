import type { Text } from '../types';
import type { SceneStory } from '../world-stories';

const t = (pl: string, en: string): Text => ({ pl, en });

/** Sunborn: noon lasts too long, sand and water flow the wrong way, the void grows and someone counts the lands. */
export const SUNBORN_STORIES: Record<string, SceneStory> = {
  'sunborn-sun-0': {
    pic: 'noon',
    text: t(
      'Kapłani każą stać w pełnym słońcu do końca modlitwy. Od tygodnia południe trwa dłużej, niż powinno, a cienie nie chcą się skrócić do zera.',
      'The priests bid you stand in full sun until the prayer ends. For a week noon has lasted longer than it should, and shadows refuse to shrink to nothing.',
    ),
    act: t('Stój do końca modlitwy', 'Stand till the prayer ends'),
    what: t('wytrwanie w upale', 'enduring the heat'),
    pass: t(
      'Stoisz, aż ostatni kapłan opuści ręce. Gdy modlitwa się kończy, twój cień wciąż leży na kamieniach, choć słońce stoi dokładnie nad głową.',
      'You stand until the last priest lowers his hands. When the prayer ends your shadow still lies on the stones, though the sun stands directly overhead.',
    ),
    fail: t(
      'Upał zwala cię z nóg przed końcem. Budzisz się w cieniu kolumnady, a kapłan mówi spokojnie, że dziś modlitwa trwała o kwadrans dłużej niż wczoraj.',
      'The heat fells you before the end. You wake in the shade of the colonnade, and a priest says calmly that today the prayer lasted a quarter hour longer than yesterday.',
    ),
  },
  'sunborn-sun-1': {
    pic: 'scrolls',
    text: t(
      'W bibliotece świątyni leżą zwoje o mocy magicznej. Jeden z nich jest pusty, a mimo to bibliotekarz trzyma go pod kluczem.',
      'Scrolls of magical power lie in the temple library. One of them is blank, yet the librarian keeps it under lock and key.',
    ),
    act: t('Przejrzyj zwoje', 'Examine the scrolls'),
    pass: t(
      'Pod światło widać, że zwój nie jest pusty: tekst wyblakł od końca, słowo po słowie. Zostało tylko jedno, imię Słońca. Bibliotekarz prosi cię o milczenie.',
      'Held to the light, the scroll is not blank: the text has faded from the end, word by word. Only one word remains, the name of the Sun. The librarian begs your silence.',
    ),
    fail: t(
      'Zwoje są spisane starym pismem, którego nie znasz. Gdy oddajesz pusty zwój, bibliotekarz ogląda go pod światło, jakby się bał, że coś z niego ubyło.',
      'The scrolls are in an old script you cannot read. When you hand back the blank one, the librarian checks it against the light, as if afraid something had gone missing from it.',
    ),
  },
  'sunborn-dunes-0': {
    pic: 'heat',
    text: t(
      'Słońce pali, a do studni daleko. Wydmy przesuwają się wokół ciebie, choć nie czujesz wiatru.',
      'The sun burns and the well is far. The dunes shift around you, though you feel no wind.',
    ),
    act: t('Idź dalej', 'Keep walking'),
    what: t('przetrwanie upału', 'surviving the heat'),
    pass: t(
      'Idziesz od cienia do cienia i docierasz do studni. Wiadro wraca pełne wody, ale na dnie leży garść piasku, który powoli unosi się ku powierzchni.',
      'You go from shade to shade and reach the well. The bucket comes up full, but at its bottom lies a handful of sand that slowly rises toward the surface.',
    ),
    fail: t(
      'Upał cię pokonuje i siadasz w piasku. Gdy odzyskujesz siły, ślady za tobą już zniknęły, a ślady przed tobą prowadzą do studni, choć nikt jeszcze tamtędy nie szedł.',
      'The heat beats you and you sit down in the sand. When your strength returns, the tracks behind you are gone, and tracks ahead lead to the well, though no one has walked there yet.',
    ),
  },
  'sunborn-dunes-1': {
    pic: 'buried',
    text: t(
      'Piasek odsłania szczyt zasypanej wieży. Wczoraj nikt jej tu nie widział, a w jej oknie pali się światło.',
      'The sand uncovers the top of a buried tower. No one saw it here yesterday, and a light burns in its window.',
    ),
    act: t('Zajrzyj przez okno', 'Look through the window'),
    pass: t(
      'Zaglądasz do środka. Na stole stoją dwa kielichy i świeca, która się nie topi. Z sufitu sypie się piasek, ale w górę.',
      'You look inside. On a table stand two goblets and a candle that does not melt. Sand trickles from the ceiling, but upward.',
    ),
    fail: t(
      'Piasek osuwa się pod nogami i wieża znika, zanim podejdziesz bliżej. Światło w oknie gaśnie ostatnie, jakby ktoś je zdmuchnął.',
      'The sand slides under your feet and the tower sinks before you can get close. The light in the window goes out last, as if someone blew it out.',
    ),
  },
  'sunborn-dunes-2': {
    pic: 'scorpion',
    text: t(
      'Coś porusza się pod piaskiem tuż obok. Ślad pod powierzchnią układa się w krąg, a ty stoisz w jego środku.',
      'Something moves under the sand close by. The trail beneath the surface forms a ring, and you stand at its centre.',
    ),
    act: t('Wyjdź z kręgu', 'Step out of the ring'),
    what: t('ciche wyjście', 'a silent exit'),
    pass: t(
      'Stawiasz kroki tak lekko, że piasek ich nie czuje. Za tobą wynurza się wielki skorpion, szary jak popiół, i patrzy, jak odchodzisz, nie ruszając się z miejsca.',
      'You step so lightly the sand does not feel it. Behind you a huge scorpion surfaces, grey as ash, and watches you go without moving.',
    ),
    fail: t(
      'Piasek zdradza twój ruch i skorpion atakuje. Uciekasz z zadrapaniem, a ślad pod piaskiem idzie za tobą jeszcze długo, aż nagle znika.',
      'The sand betrays you and the scorpion strikes. You escape with a scratch, and the trail under the sand follows you a long way before suddenly vanishing.',
    ),
  },
  'sunborn-fords-0': {
    pic: 'crossing',
    text: t(
      'Rzeka jest dziś dzika i szybka. Woda niesie gałęzie pod prąd, w stronę gór.',
      'The river is wild and fast today. The water carries branches upstream, toward the mountains.',
    ),
    act: t('Przejdź w bród', 'Wade across'),
    what: t('przejście przez nurt', 'crossing the current'),
    pass: t(
      'Przechodzisz, zapierając się o kamienie. Na drugim brzegu woda ścieka z ciebie nie w dół, ale w bok, ku rzece, jakby chciała wrócić.',
      'You cross, bracing on the stones. On the far bank the water runs off you not downward but sideways, toward the river, as if it wanted to go back.',
    ),
    fail: t(
      'Nurt cię porywa i wyrzuca dalej na mieliznę. Nic ci się nie stało, tylko w sakwie zamiast wody masz suchy, szary piasek.',
      'The current sweeps you away and throws you onto a sandbank. You are unhurt, only instead of water your satchel holds dry grey sand.',
    ),
  },
  'sunborn-fords-1': {
    pic: 'ferryman',
    text: t(
      'Przewoźnik chce zapłaty w opowieściach. Mówi, że je zbiera, bo ostatnio ludzie zapominają je zaraz po opowiedzeniu.',
      'The ferryman wants paying in stories. He says he collects them, for lately people forget them as soon as they are told.',
    ),
    act: t('Opowiedz historię', 'Tell a story'),
    what: t('dobra opowieść', 'a good tale'),
    pass: t(
      'Opowiadasz mu dobrą historię i przewozi cię za darmo. Na drugim brzegu prosi o jej powtórzenie, a potem zapisuje ją na ścianie przystani obok setek innych.',
      'You tell him a good story and he carries you free. On the far bank he asks to hear it again, then writes it on the landing wall beside hundreds of others.',
    ),
    fail: t(
      'Twoja opowieść mu nie wystarcza i płacisz monetą. Gdy odpływa, słyszysz, jak powtarza twoje słowa szeptem, żeby ich nie zgubić.',
      'Your story is not enough and you pay in coin. As he poles away you hear him repeat your words in a whisper, so as not to lose them.',
    ),
  },
  'sunborn-fords-2': {
    pic: 'crocs',
    text: t(
      'Na mieliźnie wygrzewają się krokodyle. Leżą w równym rzędzie, łbami ku północy, nieruchome jak kamienie.',
      'Crocodiles bask on the sandbank. They lie in a straight row, heads to the north, still as stones.',
    ),
    act: t('Odpocznij na brzegu', 'Rest on the bank'),
    pass: t(
      'Siadasz w cieniu akacji i patrzysz. Krokodyle nie ruszają się do zmierzchu, a gdy słońce gaśnie, wszystkie naraz zanurzają się w wodzie bez jednego plusku. Spokój tej chwili zostaje z tobą.',
      'You sit in the shade of an acacia and watch. The crocodiles do not stir till dusk, and as the sun goes down they all slip into the water at once, without a single splash. The calm of that moment stays with you.',
    ),
  },
  'sunborn-canyons-0': {
    pic: 'echo',
    text: t(
      'Echo powtarza słowa, których nie wypowiadasz. Głos jest twój, ale mówi wolniej, jakby się namyślał.',
      'The echo repeats words you never speak. The voice is yours, but slower, as if it were thinking.',
    ),
    act: t('Wsłuchaj się w echo', 'Listen to the echo'),
    what: t('zrozumienie echa', 'understanding the echo'),
    pass: t(
      'Odpowiadasz pytaniem i echo długo milczy. Potem wraca jedno słowo, wyraźne: zawróć. Nie wiesz, czy to rada, czy prośba.',
      'You answer with a question and the echo stays silent a long while. Then one word comes back, clear: turn back. You cannot tell if it is advice or a plea.',
    ),
    fail: t(
      'Echa nakładają się na siebie, aż kanion huczy. Gdy cichnie, ktoś w oddali woła twoje imię twoim własnym głosem.',
      'The echoes pile on each other until the canyon roars. When it fades, someone far off calls your name in your own voice.',
    ),
  },
  'sunborn-canyons-1': {
    pic: 'climb',
    text: t(
      'Jedyna droga prowadzi po stromej ścianie. W skale wykuto uchwyty dla rąk, ale są za małe dla każdej znanej ci rasy.',
      'The only way runs up a sheer wall. Handholds are cut into the rock, but they are too small for any race you know.',
    ),
    act: t('Wspinaj się', 'Climb'),
    what: t('wspinaczka', 'the climb'),
    pass: t(
      'Wspinasz się aż na półkę. Na górze leży plecak odkrywcy, a w nim mapa, na której ten kanion narysowano jako morze.',
      'You climb to the ledge. At the top lies an explorer\'s pack, and in it a map that shows this canyon as a sea.',
    ),
    fail: t(
      'Dłoń zsuwa się z uchwytu i lądujesz w piasku. Uchwyty w ścianie wydają się teraz większe niż przed chwilą.',
      'Your hand slips from a hold and you land in the sand. The holds in the wall now seem larger than they were.',
    ),
  },
  'sunborn-canyons-2': {
    pic: 'vultures',
    text: t(
      'Na półce skalnej siedzą sępy. Od tygodnia krążą nad kanionem, choć nic tu nie padło, a one wciąż czekają.',
      'Vultures sit on a ledge. For a week they have circled the canyon, though nothing has died here, and still they wait.',
    ),
    act: t('Zakradnij się do gniazda', 'Creep up to the nest'),
    what: t('ciche podejście', 'a quiet approach'),
    pass: t(
      'Podchodzisz pod półkę, nie płosząc ptaków. W gnieździe zamiast kości leżą błyszczące drobiazgi: guziki, sprzączki, okulary. Wszystkie należały do odkrywców, którzy nie wrócili.',
      'You reach the ledge without startling the birds. Instead of bones the nest holds shiny trifles: buttons, buckles, spectacles. All belonged to explorers who never came back.',
    ),
    fail: t(
      'Sępy zrywają się z krzykiem. Krążą nad tobą trzy razy, nisko, jakby cię liczyły, i wracają na półkę.',
      'The vultures burst up shrieking. They circle you three times, low, as if counting you, and return to the ledge.',
    ),
  },
  'sunborn-jungle-0': {
    pic: 'jackals',
    text: t(
      'Szakalowi wojownicy nie lubią obcych na swoich ścieżkach. Dziś idą bez pochodni i bez słowa, jakby czegoś szukali w ciemności.',
      'The jackal warriors dislike strangers on their paths. Tonight they walk without torches and without a word, as if searching for something in the dark.',
    ),
    act: t('Prześlizgnij się obok', 'Slip past'),
    what: t('niezauważone przejście', 'passing unseen'),
    pass: t(
      'Przemykasz za ich plecami i słyszysz urywek rozmowy: zwiadowcy od trzech nocy znajdują ślady własnych stóp tam, gdzie jeszcze nie byli.',
      'You slip behind them and catch a scrap of talk: for three nights the scouts have found their own footprints in places they have not yet been.',
    ),
    fail: t(
      'Patrol cię zauważa i otacza. Dowódca długo cię obwąchuje, a potem puszcza wolno i mówi, że nie pachniesz tak jak tamci drudzy.',
      'The patrol spots you and closes in. The leader sniffs you for a long time, then lets you go, saying you do not smell like the others.',
    ),
  },
  'sunborn-jungle-1': {
    pic: 'flower',
    text: t(
      'Rzadki kwiat otwiera się tylko o zmierzchu. Od miesiąca otwiera się dwa razy dziennie, także o świcie, jakby nie odróżniał już jednego od drugiego.',
      'A rare flower opens only at dusk. For a month it has opened twice a day, at dawn as well, as if it could no longer tell one from the other.',
    ),
    act: t('Zbadaj kwiat', 'Study the flower'),
    pass: t(
      'Czekasz do zmierzchu i oglądasz płatki. W środku zamiast pyłku leży szary pył, a kwiat pachnie deszczem, choć nie padało od tygodni. Zielarze mówią, że roślina się broni, i to dobry znak.',
      'You wait for dusk and study the petals. Instead of pollen there is grey dust inside, and the flower smells of rain, though none has fallen for weeks. The herbalists say the plant is fighting back, and that is a good sign.',
    ),
    fail: t(
      'Kwiat zamyka się, gdy tylko podchodzisz. Na liściach zostaje szary nalot, który słabo świeci w ciemności.',
      'The flower closes as soon as you approach. A grey film stays on the leaves and glows faintly in the dark.',
    ),
  },
  'sunborn-jungle-2': {
    pic: 'drums',
    text: t(
      'Całą noc słychać bębny. Szakale twierdzą, że to nie ich bębny, i dokładają drewna do ognia.',
      'Drums sound all night. The jackals say they are not their drums, and put more wood on the fire.',
    ),
    act: t('Czuwaj do świtu', 'Keep watch till dawn'),
    what: t('wytrwanie do świtu', 'holding out till dawn'),
    pass: t(
      'Czuwasz przy ogniu do świtu. Bębny milkną dokładnie o wschodzie słońca, a rano na polanie znajdujecie krąg wydeptanej trawy, większy niż jakakolwiek wioska.',
      'You keep watch by the fire until dawn. The drums stop at the very moment of sunrise, and in the morning you find a ring of trampled grass in the clearing, larger than any village.',
    ),
    fail: t(
      'Rytm wchodzi w ciało i przysypiasz z głową na kolanach. Budzi cię cisza i poczucie, że ktoś stał tuż za tobą.',
      'The rhythm seeps into your body and you doze with your head on your knees. Silence wakes you, and the feeling that someone stood right behind you.',
    ),
  },
  'sunborn-observatory-1': {
    pic: 'elder',
    text: t(
      'Stary jaszczuroczłek pamięta pierwszą wyprawę w pustkę. Mówi, że ciemność była wtedy mała, jak plama atramentu na mapie.',
      'An old lizardfolk remembers the first journey into the void. Back then, he says, the darkness was small, like an ink blot on a map.',
    ),
    pass: t(
      'Słuchasz go do nocy. W końcu wyznaje, że z pierwszej wyprawy wróciło ich więcej, niż wyruszyło, i do dziś nie wie, który z nich nie był jednym z nich.',
      'You listen until night. At last he confesses that more came back from the first expedition than set out, and to this day he does not know which of them was not one of them.',
    ),
    fail: t(
      'Starzec gubi wątek i opowiada tę samą historię od nowa. Za każdym razem kończy ją w innym miejscu.',
      'The old one loses the thread and starts the same story again. Each time he ends it in a different place.',
    ),
  },
  'sunborn-observatory-2': {
    pic: 'whisper',
    text: t(
      'Z ciemności dochodzi coś na kształt głosu. Uczeni zatykają uszy woskiem, ale jeden zostawił notatnik otwarty, a pióro wciąż się porusza.',
      'Something like a voice comes out of the dark. The scholars stop their ears with wax, but one has left a notebook open, and the pen is still moving.',
    ),
    act: t('Wysłuchaj szeptu', 'Hear the whisper'),
    what: t('zachowanie zmysłów', 'keeping your wits'),
    pass: t(
      'Słuchasz, nie dając się ponieść. Szept wymienia nazwy krain, jedną po drugiej, jakby sprawdzał je na liście. Przy twojej robi pauzę.',
      'You listen without being carried off. The whisper names the lands one by one, as if checking them off a list. At yours it pauses.',
    ),
    fail: t(
      'Szept wchodzi w głowę i przez chwilę nie pamiętasz, skąd jesteś. Uczony podaje ci kubek wody i mówi, że to minie. Nie patrzy ci przy tym w oczy.',
      'The whisper gets into your head and for a moment you cannot remember where you are from. A scholar hands you a cup of water and says it will pass. He does not meet your eyes.',
    ),
  },
};
