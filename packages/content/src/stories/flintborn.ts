import type { Text } from '../types';
import type { SceneStory } from '../world-stories';

const t = (pl: string, en: string): Text => ({ pl, en });

/** Flintborn: the mountain hums at night, someone digs where no one digs, the book of grudges writes itself. */
export const FLINTBORN_STORIES: Record<string, SceneStory> = {
  'flintborn-citadel-0': {
    pic: 'gate',
    text: t(
      'Strażnicy pytają o cel twojej wizyty, bardzo dokładnie. Każdą odpowiedź zapisują w księdze, a obok, drobniej, godzinę i kolor twoich oczu.',
      'The guards ask your business, very thoroughly. Each answer goes into a ledger, and beside it, smaller, the hour and the colour of your eyes.',
    ),
    act: t('Odpowiadaj cierpliwie', 'Answer patiently'),
    what: t('przekonanie strażników', 'satisfying the guards'),
    pass: t(
      'Wpuszczają cię. Przy bramie starszy strażnik szepcze, że od zimy zapisują każdego, kto wchodzi, bo z Cytadeli zaczęli znikać ludzie, a księga to jedyny dowód, że w ogóle tu byli.',
      'They let you in. At the gate an old guard whispers that since winter they record everyone who enters, because people have started vanishing from the Citadel, and the ledger is the only proof they were ever here.',
    ),
    fail: t(
      'Każą ci czekać do zmiany warty. Nowa zmiana zadaje te same pytania, słowo w słowo, i zapisuje twoje odpowiedzi na stronie, która już jest zapełniona twoim pismem.',
      'They make you wait for the change of watch. The new watch asks the same questions, word for word, and writes your answers on a page already filled in your own hand.',
    ),
  },
  'flintborn-citadel-1': {
    pic: 'armwrestle',
    text: t(
      'Krzemienny gwardzista wyzywa cię na rękę. Jego dłoń jest zimna jak skała w głębi góry, a na przedramieniu ma szarą plamę, która nie schodzi.',
      'A Flintborn guard challenges you to arm wrestling. His hand is cold as rock deep in the mountain, and on his forearm is a grey patch that will not wash off.',
    ),
    act: t('Przyjmij wyzwanie', 'Take the challenge'),
    what: t('przełamanie jego ręki', 'pinning his arm'),
    pass: t(
      'Kładziesz jego rękę na stole. Gwardzista śmieje się głośno, a potem, ciszej, mówi, że szarość rośnie mu od tygodnia i że pierwszy raz od tygodnia czuje w tej ręce cokolwiek.',
      'You pin his arm to the table. The guard laughs aloud, then more quietly says the grey has been spreading for a week and this is the first time in a week he has felt anything in that arm.',
    ),
    fail: t(
      'Twoja ręka uderza o blat. Gwardzista pomaga ci wstać i patrzy na swoją dłoń, jakby była cudza. Mówi, że nigdy nie był aż tak silny, i że to go przeraża.',
      'Your hand hits the table. The guard helps you up and looks at his own hand as if it belonged to someone else. He says he was never this strong, and that it frightens him.',
    ),
  },
  'flintborn-citadel-2': {
    pic: 'walls',
    text: t(
      'Z murów widać pół świata. Krzemienni mówią, że kiedyś widać było cały, i pokazują miejsce, gdzie horyzont się kończy, choć dalej powinny być góry.',
      'Half the world can be seen from the walls. The Flintborn say the whole of it once could, and point to where the horizon stops, though there should be mountains beyond.',
    ),
    act: t('Patrz w dal', 'Look into the distance'),
    pass: t(
      'Patrzysz, aż zachodzi słońce. Tam, gdzie kończy się horyzont, nie zapada noc, tylko robi się szaro, jakby ktoś wytarł ten kawałek świata rękawem.',
      'You watch until the sun goes down. Where the horizon ends, night does not fall; it only turns grey, as if someone had wiped that piece of the world away with a sleeve.',
    ),
  },
  'flintborn-tunnels-0': {
    pic: 'fork',
    text: t(
      'Tunel rozwidla się na trzy, a znaki są zatarte. Krzemienni przysięgają, że jeszcze w zeszłym roku były tu tylko dwa korytarze.',
      'The tunnel splits in three and the signs are worn away. The Flintborn swear that only last year there were just two passages here.',
    ),
    act: t('Odczytaj zatarte znaki', 'Read the worn signs'),
    what: t('odczytanie znaków', 'reading the signs'),
    pass: t(
      'Pod kurzem odczytujesz dwa znaki. Trzeci korytarz nie ma żadnego, a jego ściany są gładkie, jakby nikt go nie kuł, tylko wyrósł od środka.',
      'Under the dust you make out two signs. The third passage has none, and its walls are smooth, as if no one had hewn it and it had grown from within.',
    ),
    fail: t(
      'Wybierasz źle i po godzinie wracasz do tego samego rozwidlenia. Korytarzy jest teraz cztery.',
      'You choose wrong and an hour later come back to the same fork. There are four passages now.',
    ),
  },
  'flintborn-tunnels-1': {
    pic: 'mole',
    text: t(
      'W tunelu śpi ogromny kret. Górnicy mówią, że kopie tylko w jedną stronę, w głąb, jakby od czegoś uciekał albo czegoś szukał.',
      'A huge mole sleeps in the tunnel. The miners say it only digs one way, down, as if fleeing something or seeking it.',
    ),
    act: t('Przemknij obok', 'Slip past'),
    what: t('ciche przejście', 'passing quietly'),
    pass: t(
      'Przechodzisz tuż obok jego pazurów. Kret drży przez sen i mamrocze, ludzkim głosem, jedno słowo, którego górnicy boją się powtarzać.',
      'You pass right by its claws. The mole shivers in its sleep and mutters, in a human voice, one word the miners are afraid to repeat.',
    ),
    fail: t(
      'Kamyk spod buta budzi kreta. Zwierzę nie atakuje, tylko patrzy na ciebie ślepymi oczami, a potem zaczyna kopać jeszcze szybciej, w dół.',
      'A pebble under your boot wakes the mole. It does not attack, only looks at you with blind eyes, then starts digging even faster, downward.',
    ),
  },
  'flintborn-tunnels-2': {
    pic: 'dark',
    text: t(
      'Twoja pochodnia gaśnie, choć nie ma przeciągu. W ciemności słychać kucie, równe i cierpliwe, z miejsca, gdzie nikt nie kopie od stu lat.',
      'Your torch goes out, though there is no draught. In the dark you hear hammering, steady and patient, from a place no one has dug in a hundred years.',
    ),
    act: t('Przeczekaj ciemność', 'Wait out the dark'),
    what: t('opanowanie strachu', 'mastering your fear'),
    pass: t(
      'Liczysz uderzenia, aż oczy przywykną. Kucie ustaje dokładnie wtedy, gdy przestajesz liczyć, jakby ktoś po drugiej stronie skały liczył razem z tobą.',
      'You count the blows until your eyes adjust. The hammering stops exactly when you stop counting, as if someone on the other side of the rock had been counting with you.',
    ),
    fail: t(
      'Ruszasz po omacku i błądzisz do świtu. Wychodzisz z tunelu z szarym pyłem na dłoniach, choć niczego nie dotykasz.',
      'You set off by feel and wander until dawn. You leave the tunnel with grey dust on your palms, though you touch nothing.',
    ),
  },
  'flintborn-forge-0': {
    pic: 'bellows',
    text: t(
      'Kowal prosi o pomoc przy palenisku. Od pęknięcia płomień w palenisku gaśnie co noc o tej samej godzinie, jakby ktoś go zdmuchiwał.',
      'The smith asks for help at the hearth. Since the Rift the flame in the hearth dies every night at the same hour, as if someone blew it out.',
    ),
    act: t('Pracuj miechem', 'Work the bellows'),
    what: t('podtrzymanie ognia', 'keeping the fire going'),
    pass: t(
      'Dmiesz do świtu i ogień nie gaśnie. O północy płomień na chwilę pochyla się ku drzwiom, jakby ktoś stanął w progu, a potem prostuje się, zawiedziony.',
      'You pump till dawn and the fire holds. At midnight the flame leans toward the door for a moment, as if someone stood on the threshold, then straightens, disappointed.',
    ),
    fail: t(
      'O północy ogień gaśnie mimo twoich wysiłków. W popiele zostaje odcisk dłoni, długiej i wąskiej, za małej na Krzemiennego.',
      'At midnight the fire dies despite your efforts. In the ash a handprint remains, long and narrow, too small for a Flintborn.',
    ),
  },
  'flintborn-forge-1': {
    pic: 'mark',
    text: t(
      'Na ostrzu widnieje znak dawnego mistrza. Kowale mówią, że ten mistrz umarł trzysta lat temu, a ostrze wykuto w tym miesiącu.',
      'A blade bears an old master\'s mark. The smiths say that master died three hundred years ago, and the blade was forged this month.',
    ),
    act: t('Zbadaj znak', 'Study the mark'),
    what: t('rozpoznanie znaku', 'reading the mark'),
    pass: t(
      'Pod lupą widzisz, że znak nie jest wybity, tylko wyrósł w stali jak słoje w drewnie. Kowale milkną i odkładają młoty.',
      'Under the glass you see the mark was not struck but grew in the steel like rings in wood. The smiths fall silent and set down their hammers.',
    ),
    fail: t(
      'Nie umiesz nic wyczytać ze znaku. Gdy oddajesz ostrze, kowal zauważa, że znak jest teraz po drugiej stronie klingi.',
      'You can read nothing from the mark. When you hand the blade back, the smith notices the mark is now on the other side.',
    ),
  },
  'flintborn-feast-0': {
    pic: 'duel',
    text: t(
      'Kto wypije więcej i ustoi? Hala bije w stoły, ale przy końcu ławy siedzi gość, którego nikt nie zna, i każdy jego kufel jest pełny, choć pije.',
      'Who can drink more and stay standing? The hall pounds the tables, but at the end of the bench sits a guest no one knows, and every tankard of his is full though he drinks.',
    ),
    act: t('Pij do dna', 'Drink it down'),
    what: t('ustanie na nogach', 'staying on your feet'),
    pass: t(
      'Stoisz, gdy reszta leży pod stołami. Nieznajomy gość unosi kufel w twoją stronę, uśmiecha się i już go nie ma. Na ławie zostaje tylko szary pył.',
      'You stand while the rest lie under the tables. The stranger raises his tankard to you, smiles, and is gone. Only grey dust is left on the bench.',
    ),
    fail: t(
      'Budzisz się pod stołem z głową pełną cudzych wspomnień. Przez chwilę pamiętasz góry, których nie ma na żadnej mapie.',
      'You wake under the table, your head full of someone else\'s memories. For a moment you remember mountains that are on no map.',
    ),
  },
  'flintborn-feast-2': {
    pic: 'song',
    text: t(
      'Cała hala śpiewa o dawnych bohaterach. W każdej zwrotce pada jedno imię mniej, a nikt nie umie powiedzieć, które.',
      'The whole hall sings of old heroes. Each verse has one name fewer, and no one can say which.',
    ),
    act: t('Śpiewaj z nimi', 'Sing along'),
    pass: t(
      'Śpiewasz do ostatniej zwrotki. W ciszy po pieśni ktoś wymienia twoje imię, jakby ktoś chciał je zapamiętać, zanim zniknie i ono.',
      'You sing to the last verse. In the hush after the song someone says your name, as if to remember it before it too disappears.',
    ),
  },
  'flintborn-peak-0': {
    pic: 'ascent',
    text: t(
      'Szczyt jest blisko, ale wiatr chce cię zrzucić. Wieje z dołu, od strony doliny, a w jego szumie słychać słowa.',
      'The top is near, but the wind wants you off. It blows from below, from the valley, and in its roar there are words.',
    ),
    act: t('Wspinaj się dalej', 'Keep climbing'),
    what: t('dotarcie na szczyt', 'reaching the summit'),
    pass: t(
      'Wciągasz się na grań. Z góry widzisz, że wiatr nie wieje z doliny, tylko z czarnej szczeliny w zboczu, której nie ma na mapach Krzemiennych.',
      'You haul yourself onto the ridge. From above you see the wind does not blow from the valley but from a black crack in the slope that is on no Flintborn map.',
    ),
    fail: t(
      'Wiatr zrzuca cię na półkę skalną. Z siniakami schodzisz na dół. Słowa w wietrze układają się w twoje imię, wymówione z obcym akcentem.',
      'The wind throws you onto a ledge. Bruised, you climb down. The words in the wind form your name, spoken with a foreign accent.',
    ),
  },
  'flintborn-peak-1': {
    pic: 'clouds',
    text: t(
      'Powietrze jest rzadkie, a myśli ciężkie. Pod tobą morze chmur, a w nim powolny wir, jakby coś pod spodem oddychało.',
      'The air is thin and thoughts heavy. Below you is a sea of cloud, and in it a slow whirl, as if something beneath were breathing.',
    ),
    act: t('Zostań do zmroku', 'Stay till dusk'),
    what: t('zachowanie jasnych myśli', 'keeping a clear head'),
    pass: t(
      'Wytrzymujesz do zmroku. Wir w chmurach obraca się w stronę pęknięcia na niebie, za każdym razem odrobinę szybciej, jak koło młyńskie, które ktoś puścił.',
      'You hold out till dusk. The whirl in the clouds turns toward the crack in the sky, a little faster each time, like a millwheel someone has let go.',
    ),
    fail: t(
      'Myśli rozpływają się jak mgła. Schodzisz bez pamięci o drodze w dół, a w kieszeni znajdujesz kamień, którego tam nie wkładasz.',
      'Your thoughts dissolve like mist. You come down with no memory of the way, and in your pocket is a stone you never put there.',
    ),
  },
  'flintborn-peak-2': {
    pic: 'cairn',
    text: t(
      'Na szczycie ktoś zostawił kopiec z kamieni. Każdy kamień ma wyryte imię, a najwyższy, świeży i ostry, jest jeszcze pusty.',
      'Someone left a cairn at the top. Each stone bears a carved name, and the highest, fresh and sharp-edged, is still blank.',
    ),
    act: t('Odczytaj imiona', 'Read the names'),
    what: t('odczytanie imion', 'reading the names'),
    pass: t(
      'Odczytujesz imiona Krzemiennych, którzy zaginęli od pęknięcia. Pod ostatnim, wyrytym wczoraj, jest data, która jeszcze nie nadeszła.',
      'You read the names of Flintborn lost since the Rift. Under the last, carved yesterday, is a date that has not yet come.',
    ),
    fail: t(
      'Imiona są zatarte przez wiatr. Gdy odchodzisz, za plecami słychać stuk dłuta o kamień, choć na szczycie nikogo nie ma.',
      'The names are worn by the wind. As you leave, behind you comes the tap of a chisel on stone, though no one is on the summit.',
    ),
  },
  'flintborn-grudges-0': {
    pic: 'clans',
    text: t(
      'Dwa rody od stu lat nie odzywają się do siebie. Nikt już nie pamięta o co, ale od zimy obie głowy rodów śnią ten sam sen.',
      'Two clans have not spoken in a hundred years. No one remembers why, but since winter both clan heads dream the same dream.',
    ),
    act: t('Pośrednicz', 'Mediate'),
    what: t('nakłonienie ich do rozmowy', 'getting them to talk'),
    pass: t(
      'Siadają przy jednym stole po raz pierwszy od stu lat. Każdy opowiada swój sen i oba kończą się tak samo: drzwiami w skale, za którymi ktoś puka od środka.',
      'They sit at one table for the first time in a hundred years. Each tells their dream, and both end the same way: a door in the rock with someone knocking from inside.',
    ),
    fail: t(
      'Głowy rodów wychodzą, każda inną bramą. Na stole, gdzie siedziały, zostają dwa identyczne rysunki tych samych drzwi.',
      'The clan heads leave, each by a different gate. On the table where they sat are two identical drawings of the same door.',
    ),
  },
  'flintborn-grudges-1': {
    pic: 'book',
    text: t(
      'W księdze zapisano każdą obrazę od pęknięcia świata. Strażnik księgi przysięga, że ostatnie strony pojawiły się same, zapisane pismem, którego nikt nie zna.',
      'Every insult since the Rift is written in the book. Its keeper swears the last pages appeared by themselves, written in a hand no one knows.',
    ),
    act: t('Przeczytaj ostatnie strony', 'Read the last pages'),
    what: t('odczytanie obcego pisma', 'reading the strange hand'),
    pass: t(
      'Odczytujesz kilka słów. To nie obrazy, tylko lista: imiona, miejsca i godziny. Twoje imię jest na niej jeszcze nieskreślone.',
      'You make out a few words. They are not insults but a list: names, places and hours. Your name is on it, not yet crossed out.',
    ),
    fail: t(
      'Litery uciekają przed wzrokiem. Gdy zamykasz księgę, czujesz, że strony są ciepłe, jak coś, co przed chwilą ktoś trzymał.',
      'The letters slide away from your eyes. As you close the book you feel the pages are warm, like something someone was just holding.',
    ),
  },
  'flintborn-grudges-2': {
    pic: 'oath',
    text: t(
      'Krzemienni każą ci złożyć przysięgę na honor. Kładziesz dłoń na kamieniu przysiąg, a kamień jest ciepły i lekko drży, jak żywy.',
      'The Flintborn bid you swear on your honour. You lay your palm on the oath stone, and the stone is warm and trembles faintly, as if alive.',
    ),
    act: t('Złóż przysięgę', 'Swear the oath'),
    what: t('wytrwanie przy kamieniu', 'holding your palm to the stone'),
    pass: t(
      'Nie cofasz dłoni do końca słów. Kamień uspokaja się pod twoją ręką, a starsi rodów kiwają głowami: od zimy żaden przysięgający tego nie dokonuje.',
      'You keep your palm there to the last word. The stone calms under your hand, and the clan elders nod: since winter no one swearing has managed that.',
    ),
    fail: t(
      'Cofasz rękę w połowie przysięgi. Na kamieniu zostaje odcisk twojej dłoni, a obok, wyraźny i świeży, drugi, którego nikt nie umie przypisać.',
      'You pull back halfway through the oath. Your handprint stays on the stone, and beside it, clear and fresh, another that no one can account for.',
    ),
  },
};
