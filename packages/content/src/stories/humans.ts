import type { Text } from '../types';
import type { SceneStory } from '../world-stories';

const t = (pl: string, en: string): Text => ({ pl, en });

/** Humans: records lose people overnight, machines run on their own, a circle of six marks that loses its strokes. */
export const HUMAN_STORIES: Record<string, SceneStory> = {
  'humans-capital-0': {
    pic: 'audience',
    text: t(
      'Urzędnik ma dla ciebie dokładnie trzy minuty. Zegar na jego biurku stoi, a mimo to urzędnik co chwilę na niego zerka i coś notuje.',
      'The clerk has exactly three minutes for you. The clock on his desk has stopped, yet he keeps glancing at it and writing something down.',
    ),
    act: t('Przedstaw sprawę', 'State your business'),
    what: t('przekonanie urzędnika', 'winning the clerk over'),
    pass: t(
      'Mówisz zwięźle i urzędnik odkłada pióro. Pokazuje ci rejestr: od miesiąca co dzień znika z akt jedna rodzina, a rano nikt w mieście nie pamięta, że kiedykolwiek tu mieszkała.',
      'You speak briefly and the clerk sets down his pen. He shows you the register: for a month one family a day has vanished from the files, and by morning no one in the city remembers they ever lived here.',
    ),
    fail: t(
      'Trzy minuty mijają, zanim zdążysz skończyć. Urzędnik stempluje coś, nie patrząc, a na twoim wezwaniu widnieje data z przyszłego tygodnia.',
      'Three minutes pass before you can finish. The clerk stamps something without looking, and your summons bears a date from next week.',
    ),
  },
  'humans-capital-1': {
    pic: 'procession',
    text: t(
      'Przez plac przeciska się procesja z pustymi noszami. Ludzie niosą je ostrożnie, jakby coś na nich leżało, i nikt nie umie powiedzieć co.',
      'A procession squeezes across the square carrying an empty stretcher. They carry it carefully, as if something lay on it, and no one can say what.',
    ),
    act: t('Przeciśnij się przez tłum', 'Slip through the crowd'),
    what: t('zwinne przejście', 'a nimble passage'),
    pass: t(
      'Przemykasz między ludźmi aż do noszy. Na płótnie widać wgniecenie w kształcie postaci, a obok leży zapięty płaszcz, wciąż ciepły.',
      'You weave through the people to the stretcher. The canvas bears a dent in the shape of a body, and beside it lies a buttoned coat, still warm.',
    ),
    fail: t(
      'Tłum wypycha cię na skraj placu. Gdy procesja znika w bocznej uliczce, ludzie rozchodzą się, jakby nic się nie stało, i nikt nie pamięta, dokąd szli.',
      'The crowd pushes you to the edge of the square. When the procession disappears down a side street, people scatter as if nothing happened, and no one remembers where they were going.',
    ),
  },
  'humans-quarter-0': {
    pic: 'plan',
    text: t(
      'Na stole leży plan maszyny, której nikt nie rozumie. Wynalazca twierdzi, że go nie rysował, a atrament jest jeszcze mokry.',
      'A plan of a machine nobody understands lies on the table. The inventor says he never drew it, and the ink is still wet.',
    ),
    act: t('Przestudiuj plan', 'Study the plan'),
    what: t('zrozumienie planu', 'making sense of the plan'),
    pass: t(
      'Rozpoznajesz w planie mapę, nie maszynę: koła zębate to krainy, a oś biegnie przez ciemną materię. W rogu ktoś dopisał drobnym pismem: tu się zacina.',
      'You see that the plan is a map, not a machine: the gears are the lands, and the axle runs through the dark matter. In a corner someone has added in a small hand: it jams here.',
    ),
    fail: t(
      'Linie rozmywają się przed oczami, jakby plan nie chciał być czytany. Gdy wynalazca zwija arkusz, atrament wciąż jest mokry.',
      'The lines blur before your eyes, as if the plan did not wish to be read. When the inventor rolls up the sheet, the ink is still wet.',
    ),
  },
  'humans-quarter-1': {
    pic: 'blast',
    text: t(
      'Z pracowni bucha dym i ktoś woła o pomoc. Dym jest szary i zimny, a płomieni nie widać nigdzie.',
      'Smoke pours out of a workshop and someone calls for help. The smoke is grey and cold, and there are no flames anywhere.',
    ),
    act: t('Wejdź w dym', 'Go into the smoke'),
    what: t('wyniesienie rannego', 'carrying the man out'),
    pass: t(
      'Wynosisz z dymu czeladnika. Jest cały, tylko nie pamięta ostatniej godziny. Na stole zostaje urządzenie, które wciąż tyka, choć nikt go nie nakręcał.',
      'You carry the apprentice out of the smoke. He is unhurt, only he cannot remember the last hour. On the table a device keeps ticking, though no one wound it.',
    ),
    fail: t(
      'Dym gryzie w oczy i cofasz się do drzwi. Chwilę później czeladnik wychodzi sam, spokojny, i pyta, kim jesteś, choć rozmawialiście rano.',
      'The smoke stings your eyes and you fall back to the door. A moment later the apprentice walks out on his own, calm, and asks who you are, though you spoke this morning.',
    ),
  },
  'humans-fields-0': {
    pic: 'harvest',
    text: t(
      'Burza nadchodzi, a zboże wciąż stoi. Chmury idą pod wiatr, a w części kłosów nie ma ziarna, tylko szary pył.',
      'A storm is coming and the grain still stands. The clouds move against the wind, and some of the ears hold no grain, only grey dust.',
    ),
    act: t('Pomóż przy żniwach', 'Help with the harvest'),
    what: t('zebranie zboża przed burzą', 'getting the grain in before the storm'),
    pass: t(
      'Kosisz z chłopami do zmierzchu i zdążacie przed deszczem. Z pustych kłosów sypie się pył, ale na dnie wozu leży kilka garści zdrowego ziarna. Gospodarz ściska je jak skarb.',
      'You mow with the farmhands till dusk and beat the rain. Dust pours from the empty ears, but at the bottom of the cart lie a few handfuls of sound grain. The farmer clutches them like treasure.',
    ),
    fail: t(
      'Burza dopada was w połowie pola. Deszcz zmywa pył z kłosów, a pod nim ziarno jest czarne, jakby spalone od środka.',
      'The storm catches you halfway across the field. The rain washes the dust from the ears, and beneath it the grain is black, as if burnt from within.',
    ),
  },
  'humans-fields-1': {
    pic: 'scarecrow',
    text: t(
      'Strach na wróble wygląda, jakby cię obserwował. Gospodarz przysięga, że wbił go plecami do drogi.',
      'The scarecrow seems to be watching you. The farmer swears he set it with its back to the road.',
    ),
    act: t('Odpocznij pod miedzą', 'Rest by the balk'),
    pass: t(
      'Siadasz pod miedzą i odpoczywasz. Gdy wstajesz, strach stoi tam, gdzie stał, ale jego cień pada w złą stronę, ku słońcu. Wróble i tak omijają pole szerokim łukiem.',
      'You sit by the balk and rest. When you rise the scarecrow stands where it stood, but its shadow falls the wrong way, toward the sun. The sparrows still give the field a wide berth.',
    ),
  },
  'humans-fields-2': {
    pic: 'miller',
    text: t(
      'Młynarz narzeka na kupców ze Stolicy, ale bardziej na swój młyn: koło kręci się pod prąd, kiedy nikt nie patrzy.',
      'The miller grumbles about the Capital\'s traders, but more about his mill: the wheel turns against the current when no one is looking.',
    ),
    pass: t(
      'Słuchasz cierpliwie, aż młynarz pokazuje ci znak na kamieniu młyńskim: krąg z sześcioma kreskami, wyryty przez dziadka, by młyn nigdy nie stanął. Teraz kresek jest pięć.',
      'You listen patiently until the miller shows you a mark on the millstone: a circle with six strokes, cut by his grandfather so the mill would never stop. Now there are five strokes.',
    ),
    fail: t(
      'Młynarz macha ręką i wraca do worków. Koło za jego plecami staje na chwilę i rusza znowu, w drugą stronę.',
      'The miller waves you off and goes back to his sacks. Behind him the wheel stops for a moment and starts again, the other way.',
    ),
  },
  'humans-sawmill-0': {
    pic: 'logjam',
    text: t(
      'Pnie zablokowały koło wodne. Ułożyły się w krzyż, równo, jakby ktoś je tak położył, choć nurt jest słaby.',
      'Logs have jammed the water wheel. They lie crossed, neatly, as if someone had laid them so, though the current is weak.',
    ),
    act: t('Rozbij zator', 'Break the jam'),
    what: t('ruszenie pni', 'shifting the logs'),
    pass: t(
      'Podważasz najniższy pień i zator puszcza. Koło rusza, a na spodzie pnia widzisz znak wycięty siekierą: krąg z pięcioma kreskami.',
      'You lever the lowest log and the jam gives. The wheel turns, and on the log\'s underside you see a mark cut with an axe: a circle with five strokes.',
    ),
    fail: t(
      'Pnie ani drgną. Tartacznik mówi, żeby zostawić, rano same odpłyną. Dodaje cicho, że zawsze odpływają pod prąd.',
      'The logs will not move. The sawyer says to leave them; they will float off by morning. He adds quietly that they always float off upstream.',
    ),
  },
  'humans-sawmill-1': {
    pic: 'marks',
    text: t(
      'Ktoś wyciął na pniach tajemnicze znaki. Tartacznicy mówią, że pojawiają się nocą na drewnie złożonym w stos, nigdy na żywych drzewach.',
      'Someone has cut strange marks into the logs. The sawyers say they appear at night on stacked timber, never on living trees.',
    ),
    act: t('Odczytaj znaki', 'Read the marks'),
    what: t('odczytanie znaków', 'reading the marks'),
    pass: t(
      'Znaki to liczby, odliczanie w dół. Na najświeższym pniu jest jedenaście. Tartacznik przyznaje, że wczoraj było dwanaście.',
      'The marks are numbers, a countdown. The freshest log reads eleven. The sawyer admits that yesterday it was twelve.',
    ),
    fail: t(
      'Znaki nie układają się w nic, co znasz. Wieczorem na pniu, przy którym siedzisz cały dzień, pojawia się nowy znak, choć nikt się do niego nie zbliżał.',
      'The marks make nothing you know. In the evening a new mark appears on the very log you sat by all day, though no one came near it.',
    ),
  },
  'humans-sawmill-2': {
    pic: 'resin',
    text: t(
      'Pachnie świeżym drewnem i deszczem. Piła stoi, tartacznicy jedzą chleb na pniach i po raz pierwszy od dawna ktoś się śmieje.',
      'It smells of fresh wood and rain. The saw is still, the sawyers eat bread on the logs, and for the first time in a long while someone laughs.',
    ),
    act: t('Usiądź z nimi', 'Sit with them'),
    pass: t(
      'Dzielą się z tobą chlebem i plotkami. Nikt nie mówi o znakach ani o kole. Przez chwilę świat jest taki, jaki był, zanim zaczął pękać, i warto to zapamiętać.',
      'They share their bread and gossip. No one mentions the marks or the wheel. For a while the world is as it was before it began to crack, and that is worth remembering.',
    ),
  },
  'humans-tower-0': {
    pic: 'cipher',
    text: t(
      'Światła wieży mrugają w kodzie, którego nie znasz. Sygnalista przysięga, że od tygodnia nikt nie siada przy lustrze, a sygnały i tak idą.',
      'The tower lights blink in a code you do not know. The signaller swears no one has sat at the mirror for a week, yet the signals keep going.',
    ),
    act: t('Złam szyfr', 'Break the code'),
    what: t('odczytanie sygnałów', 'reading the signals'),
    pass: t(
      'Zapisujesz błyski i łamiesz kod. To stary wojskowy szyfr, a wiadomość brzmi: wieża siódma milczy, wieża siódma milczy. Wież sygnałowych jest sześć.',
      'You write down the flashes and break the code. It is an old army cipher, and the message reads: tower seven is silent, tower seven is silent. There are six signal towers.',
    ),
    fail: t(
      'Błyski są zbyt szybkie. Przez chwilę masz wrażenie, że lustro mruga do ciebie w rytm twojego oddechu.',
      'The flashes are too quick. For a moment you feel the mirror is blinking at you in time with your breath.',
    ),
  },
  'humans-tower-1': {
    pic: 'signaller',
    text: t(
      'Sygnalista prosi, byś zaniósł wiadomość ustnie, bo nie ufa już własnym światłom. Ręce mu drżą, gdy podaje ci kartkę.',
      'The signaller asks you to carry a message by word of mouth, for he no longer trusts his own lights. His hands shake as he gives you the note.',
    ),
    pass: t(
      'Uspokajasz go i dowiadujesz się, co go dręczy: wysłał w świat zapytanie o zaginionych zwiadowców, a odpowiedź przyszła, zanim skończył nadawać.',
      'You calm him and learn what haunts him: he sent out a query about the missing scouts, and the answer arrived before he had finished sending.',
    ),
    fail: t(
      'Sygnalista zabiera kartkę i mówi, że jednak zaniesie ją sam. Patrzysz, jak schodzi z wieży, ale nie widzisz, żeby doszedł do drogi.',
      'The signaller takes back the note and says he will carry it himself. You watch him go down from the tower, but you never see him reach the road.',
    ),
  },
  'humans-tower-2': {
    pic: 'mirror',
    text: t(
      'Wielkie lustro wieży zacięło się, zwrócone ku ciemnej materii. Zębatki są całe, ale coś trzyma je od środka.',
      'The tower\'s great mirror has jammed, turned toward the dark matter. The gears are whole, but something holds them from within.',
    ),
    act: t('Przekręć lustro', 'Turn the mirror'),
    what: t('ruszenie mechanizmu', 'freeing the gears'),
    pass: t(
      'Zapierasz się o dźwignię i lustro ze zgrzytem obraca się ku miastu. Przez moment widzisz w nim odbicie Stolicy, ale bez jednej wieży.',
      'You throw your weight on the lever and the mirror grinds round toward the city. For a moment it reflects the Capital, but with one tower missing.',
    ),
    fail: t(
      'Dźwignia ani drgnie. Gdy puszczasz, lustro samo przesuwa się o włos, jak wskazówka, która bardzo wolno coś odlicza.',
      'The lever will not move. When you let go, the mirror shifts a hair by itself, like a hand slowly counting something down.',
    ),
  },
  'humans-barracks-0': {
    pic: 'drill',
    text: t(
      'Sierżant każe ci przebiec tor przeszkód. Na tablicy obok wypisano czasy wszystkich rekrutów, a trzy ostatnie rubryki są puste, choć rekruci wystartowali.',
      'The sergeant makes you run the obstacle course. The board beside it lists every recruit\'s time, and the last three lines are blank, though those recruits did start.',
    ),
    act: t('Przebiegnij tor', 'Run the course'),
    what: t('przebiegnięcie toru', 'running the course'),
    pass: t(
      'Biegniesz, skaczesz, wspinasz się i kończysz w dobrym czasie. Sierżant wpisuje go na tablicę, długo patrzy na puste rubryki i każe rozebrać ostatnią przeszkodę.',
      'You run, leap, climb and finish in good time. The sergeant writes it on the board, stares a long while at the blank lines and orders the last obstacle torn down.',
    ),
    fail: t(
      'Spadasz z muru i kończysz w błocie. Sierżant pomaga ci wstać, wpisuje czas i mruczy, że przynajmniej jest kogo wpisać.',
      'You fall off the wall and end in the mud. The sergeant helps you up, writes your time and mutters that at least there is someone to write down.',
    ),
  },
  'humans-barracks-1': {
    pic: 'veterans',
    text: t(
      'Odkrywcy wspominają wyprawy w ciemną materię. Każdy opowiada tę samą historię, ale w każdej wersji wraca z niej ktoś inny.',
      'The explorers recall their trips into the dark matter. Each tells the same story, but in every version someone different comes back.',
    ),
    pass: t(
      'Wypytujesz ich po kolei i składasz wersje w całość. Na każdej wyprawie był ktoś, kogo żaden z nich nie umie opisać, i to on zawsze prowadził.',
      'You question them one by one and fit the versions together. On every expedition there was someone none of them can describe, and that one always led.',
    ),
    fail: t(
      'Weterani milkną, gdy pytasz o szczegóły. Najstarszy dolewa ci piwa i radzi, by w ciemnej materii nigdy nie liczyć towarzyszy na głos.',
      'The veterans fall silent when you ask for details. The eldest refills your mug and advises you never to count your companions aloud in the dark matter.',
    ),
  },
  'humans-barracks-2': {
    pic: 'maps',
    text: t(
      'Na ścianie wiszą mapy pełne skreśleń. Ktoś skreśla na nich całe krainy równym, urzędniczym ruchem pióra.',
      'Maps full of crossings-out hang on the wall. Someone strikes out whole lands with an even, clerkly stroke of the pen.',
    ),
    act: t('Porównaj mapy', 'Compare the maps'),
    what: t('znalezienie wzoru', 'finding the pattern'),
    pass: t(
      'Układasz mapy według dat. Skreślenia przesuwają się od brzegów ku środkowi, ku Stolicy, równo jak przypływ. Na najnowszej mapie skreślono już Złote Pola.',
      'You order the maps by date. The crossings-out move from the coasts toward the centre, toward the Capital, steady as a tide. The newest map has already struck out the Golden Fields.',
    ),
    fail: t(
      'Mapy przeczą sobie nawzajem i nic nie składa się w całość. Gdy odchodzisz, kwatermistrz zdejmuje jedną z nich i wiesza w jej miejsce czystą kartkę.',
      'The maps contradict one another and nothing fits. As you leave, the quartermaster takes one down and hangs a blank sheet in its place.',
    ),
  },
};
