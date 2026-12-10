import type { Text } from '../types';
import type { SceneStory } from '../world-stories';

const t = (pl: string, en: string): Text => ({ pl, en });

/** Myrmids: the sea forgets its tides, still water shows no reflection of you, something answers lights at night. */
export const MYRMID_STORIES: Record<string, SceneStory> = {
  'myrmids-stilts-1': {
    pic: 'walkways',
    text: t(
      'Kładki kołyszą się nad zielonym morzem. Pod deskami woda stoi zupełnie płasko, choć wiatr szarpie ci płaszcz.',
      'The walkways sway above a green sea. Beneath the boards the water lies perfectly flat, though the wind tugs at your cloak.',
    ),
    act: t('Przejdź się po kładkach', 'Walk the boards'),
    pass: t(
      'Idziesz aż do ostatniego domu. W płaskiej wodzie odbijają się kładki, domy i lampy, ale ciebie w tym odbiciu nie ma. Gdy wracasz, nikt nie chce o tym mówić, tylko ktoś podaje ci miskę ciepłej zupy.',
      'You walk to the last house. The flat water mirrors the walkways, the houses and the lamps, but not you. When you return no one will speak of it; someone just hands you a bowl of warm soup.',
    ),
  },
  'myrmids-stilts-2': {
    pic: 'pile',
    text: t(
      'Fala podmywa pal jednego z domów, choć morze jest spokojne. Fale przychodzą od strony lądu, nie od morza.',
      'A wave is undermining one house\'s pile, though the sea is calm. The waves come from the land, not from the sea.',
    ),
    act: t('Podeprzyj pal', 'Brace the pile'),
    what: t('utrzymanie pala', 'holding the pile'),
    pass: t(
      'Zapierasz się w mule i trzymasz, aż rybacy wbiją nowy klin. Pal wychodzi z wody oblepiony szarym pyłem, który nie chce spłynąć.',
      'You dig into the mud and hold until the fishers drive a new wedge. The pile comes out of the water coated in grey dust that will not wash off.',
    ),
    fail: t(
      'Pal przechyla się mimo twoich wysiłków i dom osiada o łokieć niżej. Mieszkańcy i tak dziękują, ale jeden z nich ukradkiem liczy coś na palcach, patrząc w wodę.',
      'The pile leans despite you and the house settles a forearm lower. The family thanks you anyway, but one of them quietly counts something on his fingers, staring at the water.',
    ),
  },
  'myrmids-market-0': {
    pic: 'haggle',
    text: t(
      'Handlarka muszli przysięga, że to najlepsza cena na morzu. Każda jej muszla szumi, gdy przyłożysz ją do ucha, ale jedna szumi czyimś szeptem.',
      'A shell trader swears it is the best price at sea. Every shell of hers murmurs when held to the ear, but one murmurs in someone\'s whisper.',
    ),
    act: t('Potarguj się', 'Haggle'),
    what: t('dobicie targu', 'striking a bargain'),
    pass: t(
      'Zbijasz cenę i pytasz o szepczącą muszlę. Handlarka blednie i chowa ją głęboko pod ladę. Mówi tylko, że muszla szepcze imiona tych, którzy wypłynęli nocą.',
      'You beat the price down and ask about the whispering shell. The trader pales and hides it deep under the counter. She says only that it whispers the names of those who sailed at night.',
    ),
    fail: t(
      'Płacisz za dużo, a handlarka szybko chowa szepczącą muszlę. Gdy odchodzisz, słyszysz, jak ją przeprasza.',
      'You pay too much, and the trader quickly hides the whispering shell. As you leave you hear her apologise to it.',
    ),
  },
  'myrmids-market-1': {
    pic: 'pickpocket',
    text: t(
      'Ktoś ociera się o twoją sakwę zbyt blisko. Odwracasz się i widzisz tylko dziecko z mokrymi włosami, choć na targu nikt dziś nie pływał.',
      'Someone brushes too close to your satchel. You turn and see only a child with wet hair, though no one swam at the market today.',
    ),
    act: t('Złap złodzieja', 'Catch the thief'),
    what: t('szybki chwyt', 'a quick grab'),
    pass: t(
      'Łapiesz drobny nadgarstek. Dziecko niczego nie ukradło: włożyło ci do sakwy kawałek szarego koralu. Wyrywa się i znika, zanim zdążysz zapytać, kto je przysłał.',
      'You catch a thin wrist. The child stole nothing: it slipped a piece of grey coral into your satchel. It twists free and is gone before you can ask who sent it.',
    ),
    fail: t(
      'Dziecko znika między łodziami. W sakwie niczego nie brakuje, za to na dnie leży mokry, szary koral, którego wcześniej tam nie było.',
      'The child vanishes among the boats. Nothing is missing from your satchel, but at its bottom lies a wet grey piece of coral that was not there before.',
    ),
  },
  'myrmids-market-2': {
    pic: 'boatsong',
    text: t(
      'Z łodzi dobiega wieczorna pieśń. Śpiewają ją wszyscy, ale nikt nie pamięta, kto ją ułożył ani skąd zna ostatnią zwrotkę.',
      'An evening song drifts from the boats. Everyone sings it, yet no one remembers who made it or how they know the last verse.',
    ),
    act: t('Posłuchaj', 'Listen'),
    pass: t(
      'Słuchasz do końca. Ostatnia zwrotka mówi o mieście pod wodą, które co noc zapala światła. Gdy pieśń milknie, przez chwilę widzisz w głębi kilka jasnych punktów.',
      'You listen to the end. The last verse tells of a city under the water that lights its lamps every night. When the song ends, for a moment you see a few bright points in the deep.',
    ),
  },
  'myrmids-reef-0': {
    pic: 'dive',
    text: t(
      'Trzeba zanurkować głęboko i długo nie oddychać. Poławiacze mówią, że od niedawna na dnie słychać dzwon, choć żaden statek tu nie zatonął.',
      'You must dive deep and hold your breath long. The divers say a bell has lately been heard on the bottom, though no ship ever sank here.',
    ),
    act: t('Zanurkuj', 'Dive'),
    what: t('wytrzymanie bez oddechu', 'holding your breath'),
    pass: t(
      'Schodzisz aż na dno i słyszysz dzwon: jeden niski ton, jakby spod piasku. Wypływasz z garścią pereł i pewnością, że dzwon bije w rytm twojego serca.',
      'You reach the bottom and hear the bell: one low tone, as if from under the sand. You surface with a handful of pearls and the certainty that it beats in time with your heart.',
    ),
    fail: t(
      'Brakuje ci tchu w połowie drogi. Wynurzasz się z pustymi rękami, a w uszach dzwoni ci jeszcze długo, choć dzwonu wcale nie słychać.',
      'Your breath gives out halfway. You surface empty-handed, and your ears ring for a long time, though no bell can be heard.',
    ),
  },
  'myrmids-reef-1': {
    pic: 'shoal',
    text: t(
      'Srebrna ławica otacza cię jak żywa zasłona. Ryby krążą w jedną stronę i każda zwraca ku tobie to samo oko.',
      'A silver shoal wraps around you like a living curtain. The fish circle one way, and every one turns the same eye toward you.',
    ),
    act: t('Przepłyń ostrożnie', 'Swim through gently'),
    pass: t(
      'Przepływasz przez ławicę, nie płosząc ani jednej ryby. Po drugiej stronie widzisz, co otaczały: krąg kamieni ułożony na dnie ręką, choć tu nigdy nie mieszkał nikt, kto ma ręce.',
      'You pass through the shoal without startling a single fish. On the far side you see what they circled: a ring of stones laid on the bottom by hand, though no one with hands ever lived here.',
    ),
    fail: t(
      'Ruszasz się zbyt gwałtownie i ławica pęka jak lustro. Przez chwilę w szczelinie widać coś bardzo dużego i nieruchomego, potem ryby zamykają krąg.',
      'You move too sharply and the shoal shatters like a mirror. For an instant the gap shows something very large and very still, then the fish close the ring.',
    ),
  },
  'myrmids-reef-2': {
    pic: 'pearl',
    text: t(
      'Między koralami błyszczy otwarta muszla. Perła w środku jest szara jak popiół i ciepła, choć woda jest zimna.',
      'An open shell gleams among the corals. The pearl inside is grey as ash and warm, though the water is cold.',
    ),
    pass: t(
      'Oglądasz perłę pod światło. W środku coś się porusza, wolno, jak pyłek w promieniu słońca. Odkładasz ją, a muszla sama się zamyka.',
      'You hold the pearl to the light. Something moves inside, slowly, like a mote in a sunbeam. You put it back and the shell closes by itself.',
    ),
    fail: t(
      'Muszla zatrzaskuje się, zanim zdążysz się przyjrzeć. Na palcach zostaje szary nalot, który pachnie jak spalony papier.',
      'The shell snaps shut before you can look closely. A grey film stays on your fingers and smells of burnt paper.',
    ),
  },
  'myrmids-temple-1': {
    pic: 'current',
    text: t(
      'Silny prąd ciągnie w ciemną głąb świątyni, choć korytarz kończy się ślepą ścianą. Woda musi gdzieś odpływać.',
      'A strong current pulls into the dark depth of the temple, though the corridor ends in a blind wall. The water must be going somewhere.',
    ),
    act: t('Opieraj się prądowi', 'Fight the current'),
    what: t('utrzymanie się w miejscu', 'holding your place'),
    pass: t(
      'Przywierasz do kolumny i czekasz, aż prąd osłabnie. W ścianie widzisz szczelinę cienką jak włos, przez którą woda wpływa w miejsce, którego nie ma na żadnej mapie.',
      'You cling to a pillar and wait for the current to ease. In the wall you find a crack thin as a hair, through which the water flows into a place that is on no map.',
    ),
    fail: t(
      'Prąd odrywa cię od kolumny i rzuca na ścianę. Wypływasz z siniakami i dziwnym wrażeniem, że przez chwilę ściana była cieplejsza od wody.',
      'The current tears you from the pillar and throws you at the wall. You swim out bruised, with the strange sense that for a moment the wall was warmer than the water.',
    ),
  },
  'myrmids-temple-2': {
    pic: 'priest',
    text: t(
      'Stary Myrmid modli się do morza, ale od miesiąca morze mu nie odpowiada. Mówi, że fale wracają do brzegu coraz ciszej.',
      'An old Myrmid prays to the sea, but for a month the sea has not answered. He says the waves come back to shore more quietly each time.',
    ),
    pass: t(
      'Słuchasz cierpliwie, aż kapłan wyznaje, czego się boi: przypływ przyszedł ostatnio o godzinę za wcześnie, jakby księżyc zgubił rachubę. Zapisał to w księdze, ale nikt mu nie wierzy.',
      'You listen patiently until the priest confesses his fear: the last tide came an hour early, as if the moon had lost count. He wrote it down, but no one believes him.',
    ),
    fail: t(
      'Kapłan zamyka się w modlitwie i nie mówi już ani słowa. Na odchodnym widzisz, że jego księga przypływów urywa się w połowie, a dalej strony są puste.',
      'The priest withdraws into prayer and says no more. As you leave you see that his book of tides breaks off halfway, and the pages after are blank.',
    ),
  },
  'myrmids-lighthouse-0': {
    pic: 'stairs',
    text: t(
      'Trzysta stopni prowadzi do zgaszonego ognia. Latarnik twierdzi, że ogień gaśnie co noc o tej samej porze, choć oliwy jest pod dostatkiem.',
      'Three hundred steps lead to a dead fire. The keeper says it goes out every night at the same hour, though there is oil enough.',
    ),
    act: t('Wnieś oliwę na szczyt', 'Carry the oil up'),
    what: t('wniesienie beczki', 'hauling the cask'),
    pass: t(
      'Wnosisz beczkę na górę i rozpalasz ogień. Światło bije w morze, a daleko na wodzie coś na nie odpowiada: drugie światło, tam gdzie nie ma żadnej wyspy.',
      'You haul the cask up and light the fire. The beam strikes out to sea, and far on the water something answers: a second light, where there is no island.',
    ),
    fail: t(
      'Na dwusetnym stopniu nogi odmawiają posłuszeństwa. Odpoczywasz i słyszysz z góry kroki, choć latarnik stoi tuż obok.',
      'At the two hundredth step your legs give out. As you rest you hear footsteps above, though the keeper stands right beside you.',
    ),
  },
  'myrmids-lighthouse-1': {
    pic: 'keeperL',
    text: t(
      'Samotny latarnik od lat nie widział gościa. Na stole stoją dwa kubki, a on nie pamięta, dla kogo nalał drugi.',
      'The lonely keeper has not seen a guest in years. Two cups stand on the table, and he cannot recall for whom he poured the second.',
    ),
    pass: t(
      'Rozmawiacie do zmierzchu. Latarnik wyznaje, że co noc zapisuje statki mijające wyspę, a od miesiąca zapisuje też takie, których za dnia nie widać.',
      'You talk till dusk. The keeper admits he logs every ship that passes the isle, and for a month he has also logged ships that cannot be seen by day.',
    ),
    fail: t(
      'Latarnik plącze się w słowach i w końcu milknie. Odprowadza cię do drzwi, nie spuszczając wzroku z drugiego kubka.',
      'The keeper stumbles over his words and falls silent. He sees you to the door without taking his eyes off the second cup.',
    ),
  },
  'myrmids-lighthouse-2': {
    pic: 'ships',
    text: t(
      'Daleko płyną statki innych ras. Żaden nie przybija do brzegu, a wszystkie płyną w tę samą stronę.',
      'Far off sail the ships of other races. None makes for shore, and all of them sail the same way.',
    ),
    act: t('Popatrz chwilę', 'Watch a while'),
    pass: t(
      'Liczysz żagle do zmierzchu. Rano statki stoją tam, gdzie wieczorem, jakby noc nic dla nich nie znaczyła. A jednak ten widok dziwnie pociesza: nie tylko ty szukasz odpowiedzi.',
      'You count sails till dusk. At dawn the ships are where they were at nightfall, as if the night meant nothing to them. Still, the sight is strangely comforting: you are not the only one seeking answers.',
    ),
  },
  'myrmids-bay-0': {
    pic: 'net',
    text: t(
      'Rybacy nie dają rady wyciągnąć sieci. Ciągną od rana, a sieć jest ciężka jak kamień, choć nie widać w niej ani jednej ryby.',
      'The fishers cannot haul in the net. They have pulled since morning, and it is heavy as stone, though not one fish shows in it.',
    ),
    act: t('Pomóż ciągnąć', 'Help haul'),
    what: t('wyciągnięcie sieci', 'landing the net'),
    pass: t(
      'Ciągniecie razem i sieć wychodzi na brzeg. Nie ma w niej ryb, tylko szary piasek, który przesypuje się przez oczka zbyt wolno, jakby był gęstszy, niż powinien.',
      'You haul together and the net comes ashore. There are no fish in it, only grey sand that trickles through the mesh too slowly, as if thicker than it should be.',
    ),
    fail: t(
      'Lina pęka i sieć wraca do morza. Przez chwilę na powierzchni widać wyraźny kształt czegoś, co trzymało ją od spodu.',
      'The rope snaps and the net goes back to the sea. For a moment the surface shows the clear shape of something that held it from below.',
    ),
  },
  'myrmids-bay-1': {
    pic: 'quarrel',
    text: t(
      'Dwie rodziny kłócą się o najlepsze łowisko. Obie twierdzą, że od tygodnia ryby biorą tylko w jednym miejscu: tam, gdzie woda jest najciemniejsza.',
      'Two families quarrel over the best fishing ground. Both say that for a week the fish bite in only one place: where the water is darkest.',
    ),
    pass: t(
      'Godzisz rodziny: będą łowić na zmianę i nigdy po zmroku. Starszy rybak dziękuje i dodaje cicho, że i tak nikt nie chce tam wypływać sam.',
      'You reconcile them: they will fish by turns and never after dark. The elder fisher thanks you and adds quietly that no one wants to row out there alone anyway.',
    ),
    fail: t(
      'Obie rodziny biorą cię za stronnika tej drugiej. Kłótnia trwa, a nad ciemną wodą krążą mewy i żadna nie siada.',
      'Each family takes you for the other\'s ally. The quarrel goes on, and gulls circle over the dark water without once landing.',
    ),
  },
  'myrmids-bay-2': {
    pic: 'wreck',
    text: t(
      'Na piasku leżą resztki dziwnej łodzi. Drewno jest suche, jakby nigdy nie dotknęło wody, a w burcie ktoś wyrył znaki od środka.',
      'The remains of a strange boat lie on the sand. The wood is dry, as if it never touched water, and someone carved marks into the hull from the inside.',
    ),
    pass: t(
      'Składasz znaki w całość: to lista imion, a ostatnie urywa się w pół słowa. Łódź nie ma steru ani wioseł, tylko wytarte miejsce na ławce, gdzie ktoś siedział bardzo długo.',
      'You piece the marks together: a list of names, the last broken off mid-word. The boat has no rudder and no oars, only a worn spot on the bench where someone sat for a very long time.',
    ),
    fail: t(
      'Znaki są zbyt zatarte. Gdy odchodzisz, fala zabiera wrak, choć morze jest spokojne, a przypływ jeszcze daleko.',
      'The marks are too worn. As you walk away a wave takes the wreck, though the sea is calm and the tide still far off.',
    ),
  },
};
