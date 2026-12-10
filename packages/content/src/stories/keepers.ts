import type { Text } from '../types';
import type { SceneStory } from '../world-stories';

const t = (pl: string, en: string): Text => ({ pl, en });

/** Keepers: the Sacred Tree breathes later each time, animals and spirits walk west, the lake forgets faces. */
export const KEEPER_STORIES: Record<string, SceneStory> = {
  'keepers-tree-0': {
    pic: 'crown',
    text: t(
      'Liście Świętego Drzewa szumią jak oddech. Opiekunowie liczą te oddechy od pokoleń, a teraz każdy przychodzi odrobinę później.',
      'The leaves of the Sacred Tree rustle like breath. The Keepers have counted those breaths for generations, and now each comes a little later.',
    ),
    act: t('Czuwaj pod koroną', 'Keep vigil under the crown'),
    what: t('wytrwanie w czuwaniu', 'holding the vigil'),
    pass: t(
      'Czuwasz do świtu i liczysz razem z nimi. Między oddechami Drzewa słychać drugi rytm, cichszy, jakby ktoś oddychał po drugiej stronie kory.',
      'You keep watch till dawn and count with them. Between the Tree\'s breaths a second rhythm can be heard, fainter, as if someone were breathing on the other side of the bark.',
    ),
    fail: t(
      'Rytm usypia cię przed północą. Budzisz się z liściem we włosach. Liść jest szary i kruszy się w palcach jak popiół.',
      'The rhythm lulls you to sleep before midnight. You wake with a leaf in your hair. It is grey and crumbles in your fingers like ash.',
    ),
  },
  'keepers-tree-2': {
    pic: 'fireflies',
    text: t(
      'Wokół pnia tańczą świetliki. Układają się w kształty podobne do liter, ale żaden Opiekun nie zna tego pisma.',
      'Fireflies dance around the trunk. They form shapes like letters, but no Keeper knows the script.',
    ),
    act: t('Patrz na świetliki', 'Watch the fireflies'),
    pass: t(
      'Patrzysz, aż kształty się powtórzą. To jedno słowo, w kółko, jak wołanie. Nie umiesz go przeczytać, ale ciepło tego światła zostaje z tobą jak obietnica.',
      'You watch until the shapes repeat. It is one word, over and over, like a call. You cannot read it, but the warmth of that light stays with you like a promise.',
    ),
  },
  'keepers-lake-0': {
    pic: 'reflection',
    text: t(
      'W wodzie widzisz siebie, ale nie tak, jak teraz wyglądasz. Odbicie jest starsze i ma na szyi bliznę, której nie masz.',
      'In the water you see yourself, but not as you look now. The reflection is older and has a scar on its neck that you do not.',
    ),
    act: t('Patrz w odbicie', 'Hold its gaze'),
    what: t('nieodwracanie wzroku', 'not looking away'),
    pass: t(
      'Patrzysz, aż odbicie pierwsze spuszcza wzrok. Przez chwilę jego usta układają się w jedno słowo: jeszcze. Potem tafla się wygładza i widzisz już tylko siebie.',
      'You stare until the reflection looks down first. For a moment its lips shape one word: not yet. Then the surface smooths and you see only yourself.',
    ),
    fail: t(
      'Odwracasz wzrok pierwszy. Gdy znowu spoglądasz, tafla jest pusta, a na brzegu, obok twoich, odciśnięte są ślady drugiej pary stóp.',
      'You look away first. When you look again the surface is empty, and on the bank, beside your own, a second pair of footprints is pressed into the mud.',
    ),
  },
  'keepers-lake-1': {
    pic: 'driftboat',
    text: t(
      'Ktoś woła z dryfującej łodzi. Wiatr pcha ją od brzegu, choć na jeziorze nie ma fali.',
      'Someone calls from a drifting boat. The wind pushes it from the shore, though there is no wave on the lake.',
    ),
    act: t('Dopłyń do łodzi', 'Swim to the boat'),
    what: t('dopłynięcie na czas', 'reaching it in time'),
    pass: t(
      'Płyniesz i chwytasz burtę. W łodzi siedzi stary rybak. Twierdzi, że wypłynął dziś rano, choć jego sieci są dawno zbutwiałe.',
      'You swim out and grab the side. An old fisher sits in the boat. He says he rowed out this morning, though his nets rotted long ago.',
    ),
    fail: t(
      'Woda jest zimniejsza, niż się wydaje, i zawracasz w pół drogi. Łódź znika we mgle, a wołanie słychać jeszcze długo, zawsze z tej samej odległości.',
      'The water is colder than it looks and you turn back halfway. The boat vanishes into the mist, and the calling goes on a long while, always from the same distance.',
    ),
  },
  'keepers-lake-2': {
    pic: 'lady',
    text: t(
      'Z wody wynurza się postać z sitowia. Mówi głosem jeziora, który brzmi na bardzo zmęczony.',
      'A figure of reeds rises from the water. It speaks with the voice of the lake, and the voice sounds very tired.',
    ),
    pass: t(
      'Rozmawiasz z nią cicho i cierpliwie. Pani jeziora wyznaje, że jej woda pamięta każdego, kto się w niej przejrzał, a ostatnio niektóre twarze znikają z tej pamięci, jakby ktoś je wycierał.',
      'You speak with her quietly and patiently. The Lady confesses that her water remembers everyone who ever looked into it, and lately some faces vanish from that memory, as if someone were wiping them away.',
    ),
    fail: t(
      'Postać z sitowia słucha cię chwilę i zapada się w wodę. Na tafli zostaje kilka bąbli, które pękają kolejno, jak przy liczeniu.',
      'The reed figure listens a moment and sinks into the water. A few bubbles are left on the surface and burst one after another, like counting.',
    ),
  },
  'keepers-wilds-0': {
    pic: 'animals',
    text: t(
      'Ścieżka jest wąska, a zwierzęta płochliwe. Wszystkie idą na zachód, sarny obok wilków, i żadne nie zwraca uwagi na drugie.',
      'The trail is narrow and the animals skittish. All of them walk west, deer beside wolves, and none pays the other any heed.',
    ),
    act: t('Idź z nimi ostrożnie', 'Walk with them carefully'),
    what: t('ciche krycie się', 'staying unnoticed'),
    pass: t(
      'Idziesz pośród zwierząt i nic cię nie płoszy. Na skraju puszczy stado staje, jakby trafiło na ścianę, choć przed wami jest tylko las.',
      'You walk among the animals and nothing startles. At the forest\'s edge the herd stops as if it had met a wall, though there is only forest ahead.',
    ),
    fail: t(
      'Pękająca gałąź rozprasza stado. Zwierzęta uciekają, ale po chwili wracają na tę samą ścieżkę, jak woda do koryta.',
      'A snapping branch scatters the herd. The animals flee, but a moment later they return to the same trail, like water to its bed.',
    ),
  },
  'keepers-wilds-2': {
    pic: 'whispers',
    text: t(
      'Puszcza szepcze twoje imię. Szept dochodzi z każdej strony naraz, a gdy stajesz, milknie jak ktoś przyłapany.',
      'The wilds whisper your name. The whisper comes from every side at once, and when you stop it falls silent, like someone caught out.',
    ),
    act: t('Nie odpowiadaj', 'Do not answer'),
    what: t('zachowanie milczenia', 'keeping silent'),
    pass: t(
      'Nie odpowiadasz i idziesz dalej. Szepty cichną jeden po drugim, a ostatni mówi wyraźnie: jeszcze nie teraz. Brzmi to niemal łagodnie.',
      'You do not answer and walk on. The whispers die one by one, and the last says clearly: not yet. It sounds almost gentle.',
    ),
    fail: t(
      'Odpowiadasz odruchowo. Las milknie na tak długo, że słyszysz bicie własnego serca, a potem ktoś bardzo blisko powtarza twoje słowa.',
      'You answer without thinking. The forest goes silent so long you hear your own heartbeat, and then someone very close repeats your words.',
    ),
  },
  'keepers-glade-0': {
    pic: 'herbs',
    text: t(
      'Zielarka pokazuje zioła, których nie znasz. Twierdzi, że wyrosły same, w miejscach, gdzie ziemia pękła.',
      'An herbalist shows you herbs you do not know. She says they grew by themselves, where the earth cracked.',
    ),
    act: t('Zbadaj zioła', 'Study the herbs'),
    what: t('rozpoznanie ziół', 'identifying the herbs'),
    pass: t(
      'Rozpoznajesz w nich zwykłe zioła, tylko odwrócone: korzeń tam, gdzie liść, a kwiat w ziemi. Zielarka kiwa głową i zapisuje to w księdze.',
      'You recognise ordinary herbs, only inverted: root where the leaf should be, the flower in the soil. The herbalist nods and writes it in her book.',
    ),
    fail: t(
      'Zioła pachną dziwnie słodko i kręci ci się w głowie. Zielarka zabiera je z twoich rąk i mówi, że lepiej ich nie wąchać, bo ziemia nie wie, co nimi mówi.',
      'The herbs smell strangely sweet and your head spins. The herbalist takes them from your hands and says better not to smell them, for the earth does not know what it says through them.',
    ),
  },
  'keepers-glade-1': {
    pic: 'stag',
    text: t(
      'Opiekunowie radzą, jak pomóc rannemu jeleniowi. Rana nie krwawi, tylko szarzeje na brzegach jak pergamin przy ogniu.',
      'Keepers debate how to help a wounded stag. The wound does not bleed; it only greys at the edges, like parchment near a flame.',
    ),
    pass: t(
      'Przekonujesz ich, by przestali się spierać i zrobili okład z mchu. Szarość staje w miejscu. Jeleń wstaje i odchodzi na zachód, ale dwa razy ogląda się na ciebie.',
      'You persuade them to stop arguing and make a moss poultice. The grey stops spreading. The stag rises and walks west, but looks back at you twice.',
    ),
    fail: t(
      'Spór trwa za długo. Jeleń w końcu wstaje sam i odchodzi, a szarość na jego boku wygląda jak mapa krainy, której nie znasz.',
      'The argument runs too long. At last the stag rises on its own and leaves, and the grey on its flank looks like a map of a land you do not know.',
    ),
  },
  'keepers-glade-2': {
    pic: 'tea',
    text: t(
      'Ktoś podaje ci kubek gorącego naparu. Zielarze siedzą w kręgu i po raz pierwszy od dawna nikt nie patrzy w niebo.',
      'Someone hands you a cup of hot brew. The herbalists sit in a circle, and for the first time in a long while no one is looking at the sky.',
    ),
    act: t('Napij się', 'Drink'),
    pass: t(
      'Pijesz powoli. Napar smakuje miętą i dzieciństwem, a rozmowa toczy się o niczym ważnym. Dziwnie dobrze jest, gdy nikt nie mówi o pęknięciach.',
      'You drink slowly. The brew tastes of mint and childhood, and the talk is about nothing that matters. It is strangely good when no one speaks of cracks.',
    ),
  },
  'keepers-springs-0': {
    pic: 'spring',
    text: t(
      'Woda jest lodowata i podobno leczy. Od kiedy świat pękł, źródło bije na zmianę zimną i ciepłą wodą, jakby nie mogło się zdecydować.',
      'The water is icy and said to heal. Since the world cracked, the spring runs cold and warm by turns, as if it cannot decide.',
    ),
    act: t('Zanurz się', 'Go under'),
    what: t('wytrzymanie zimna', 'bearing the cold'),
    pass: t(
      'Zanurzasz się i wytrzymujesz. Zimno wymywa zmęczenie, a gdy wychodzisz, na dnie źródła widzisz przez chwilę światło, jakby ktoś zapalił latarnię głęboko pod ziemią.',
      'You go under and endure it. The cold washes the weariness out, and as you climb out you glimpse a light at the bottom of the spring, as if someone had lit a lantern deep underground.',
    ),
    fail: t(
      'Lodowata woda wyrzuca cię na brzeg po kilku oddechach. Przez resztę dnia twoje dłonie pachną deszczem i mokrym kamieniem.',
      'The icy water drives you out after a few breaths. For the rest of the day your hands smell of rain and wet stone.',
    ),
  },
  'keepers-springs-1': {
    pic: 'otter',
    text: t(
      'Wydra kradnie coś z brzegu i ucieka. W pyszczku niesie błyszczący przedmiot, który dzwoni jak dzwoneczek.',
      'An otter snatches something from the bank and runs. In its mouth it carries something shiny that rings like a little bell.',
    ),
    act: t('Śledź wydrę', 'Follow the otter'),
    what: t('ciche tropienie', 'quiet tracking'),
    pass: t(
      'Śledzisz ją aż do nory w korzeniach. Wydra układa tam błyszczące rzeczy w krąg: guziki, łyżeczki, klucze. W środku kręgu leży mały dzwoneczek, który dzwoni sam.',
      'You follow it to a den among the roots. There the otter lays shiny things in a ring: buttons, spoons, keys. In the middle lies a little bell that rings by itself.',
    ),
    fail: t(
      'Wydra znika pod wodą. Przez chwilę słyszysz jeszcze dzwonienie, ale dobiega spod ziemi, a nie z rzeki.',
      'The otter vanishes under the water. For a moment you still hear the ringing, but it comes from under the ground, not from the stream.',
    ),
  },
  'keepers-springs-2': {
    pic: 'moss',
    text: t(
      'Pod mchem kryje się wyryty znak. Mech rośnie tylko wokół znaku, nigdy na nim.',
      'A carved sign hides under the moss. The moss grows only around the sign, never on it.',
    ),
    act: t('Odsłoń znak', 'Uncover the sign'),
    what: t('odczytanie znaku', 'reading the sign'),
    pass: t(
      'Zdrapujesz mech i rozpoznajesz krąg z sześcioma kreskami, ten sam, który znają młynarze na południu. Tutaj żadna kreska nie zniknęła. Jeszcze.',
      'You scrape off the moss and recognise a circle with six strokes, the same the millers of the south know. Here no stroke is missing. Yet.',
    ),
    fail: t(
      'Znak jest zbyt zatarty. Gdy odchodzisz, mech na kamieniu porusza się lekko, jakby zarastał ślady twoich palców.',
      'The sign is too worn. As you leave, the moss on the stone stirs slightly, as if growing over the marks of your fingers.',
    ),
  },
  'keepers-grove-0': {
    pic: 'spirits',
    text: t(
      'Między drzewami przesuwają się jasne postacie. Zwykle idą ku Świętemu Drzewu, ale dziś idą w przeciwną stronę.',
      'Pale figures drift between the trees. They usually walk toward the Sacred Tree, but today they walk the other way.',
    ),
    act: t('Stój i patrz', 'Stand and watch'),
    what: t('wytrwanie wśród duchów', 'holding firm among the spirits'),
    pass: t(
      'Stoisz w miejscu, a duchy mijają cię jak woda kamień. Jeden zatrzymuje się na chwilę i dotyka twojego ramienia. Dotyk jest zimny i pełen pożegnania.',
      'You hold your ground, and the spirits pass around you like water round a stone. One stops a moment and touches your shoulder. The touch is cold and full of farewell.',
    ),
    fail: t(
      'Cofasz się mimo woli i jeden z duchów przechodzi przez ciebie. Przez resztę dnia pamiętasz rzeczy, których nigdy nie było w twoim życiu.',
      'You step back despite yourself and one of the spirits passes through you. For the rest of the day you remember things that never happened in your life.',
    ),
  },
  'keepers-grove-1': {
    pic: 'lostspirit',
    text: t(
      'Mały duch nie pamięta, skąd przyszedł. Każdego przechodnia pyta o swoje imię.',
      'A small spirit cannot recall where it came from. It asks every passer-by for its name.',
    ),
    pass: t(
      'Wypytujesz go cierpliwie o wszystko, co pamięta: zapach, kolor, dźwięk. Z okruchów składa się imię. Duch powtarza je szeptem i rozwiewa się, spokojny.',
      'You patiently ask it all it remembers: a scent, a colour, a sound. From the crumbs a name comes together. The spirit whispers it and fades away, at peace.',
    ),
    fail: t(
      'Duch nie umie odpowiedzieć na twoje pytania i płacze bezgłośnie. Potem pyta o imię ciebie, a ty przez chwilę też musisz się zastanowić.',
      'The spirit cannot answer your questions and weeps without a sound. Then it asks your name, and for a moment you too have to think.',
    ),
  },
  'keepers-grove-2': {
    pic: 'silence',
    text: t(
      'Tu nawet wiatr milknie. Opiekunowie mówią, że gaj jest ostatnim miejscem, do którego pęknięcie jeszcze nie dotarło.',
      'Here even the wind falls silent. The Keepers say the grove is the last place the cracking has not yet reached.',
    ),
    act: t('Posiedź w ciszy', 'Sit in the silence'),
    pass: t(
      'Siedzisz długo w ciszy. Nic tu nie szepcze, nic nie liczy, nic nie znika. Kiedy wstajesz, czujesz się lżej, jakby ktoś zdjął z ciebie część ciężaru, który nosisz od pierwszej wyprawy.',
      'You sit a long while in the silence. Nothing whispers here, nothing counts, nothing vanishes. When you rise you feel lighter, as if someone had lifted part of the weight you have carried since your first journey.',
    ),
  },
};
