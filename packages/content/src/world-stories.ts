import type { Text } from './types';
import { MYRMID_STORIES } from './stories/myrmids';
import { HUMAN_STORIES } from './stories/humans';
import { SUNBORN_STORIES } from './stories/sunborn';
import { FLINTBORN_STORIES } from './stories/flintborn';
import { KEEPER_STORIES } from './stories/keepers';

/**
 * Written stories of the fixed world's scenes, in the crime-and-dread tone of docs/styl-opowiesci.md: short, one
 * thing that does not add up, no explanation. A scene listed here replaces the placeholder text built from its
 * kind in world.ts; its test, renown and rewards stay the placeholder's. Scenes not listed keep the placeholder.
 *
 * `pic` picks the drawing of the scene in the web app's world art (a key of its MOTIF table).
 * Territory by territory, in the order the lands were polished: nomads first.
 */
export interface SceneStory {
  /** The scene's picture, a key of the web app's MOTIF table. */
  pic: string;
  text: Text;
  /** The test option's label and what it tests, when the kind's default does not fit; for a rest, its only label. */
  act?: Text;
  what?: Text;
  /** After a passed test (for a rest: the only result). */
  pass: Text;
  /** After a failed test; not needed for a rest. */
  fail?: Text;
}

const t = (pl: string, en: string): Text => ({ pl, en });

export const NOMAD_STORIES: Record<string, SceneStory> = {
  'nomads-camp-0': {
    pic: 'council',
    text: t(
      'Starszyzna spiera się o zimowy szlak, ale nikt nie wskazuje północy, gdzie stada chodziły od pokoleń. Przy ognisku jest jedno puste miejsce i nikt nie pamięta, czyje. Radni milkną i patrzą na ciebie, jakby czekali na twoje słowo.',
      'The elders argue over the winter route, yet no one points north, where the herds went for generations. One place by the fire stands empty and nobody remembers whose it was. The council falls silent and looks at you, as if waiting for your word.',
    ),
    act: t('Zabierz głos', 'Speak up'),
    what: t('przekonanie starszyzny', 'winning the elders'),
    pass: t(
      'Mówisz krótko i rzeczowo. Najstarsza z rady kiwa głową i po raz pierwszy ktoś nazywa puste miejsce na głos: należało do zwiadowcy, który poszedł na północ i nie wrócił.',
      'You speak briefly and to the point. The eldest nods, and for the first time someone names the empty place aloud: it was a scout\'s, who went north and never returned.',
    ),
    fail: t(
      'Radni słuchają uprzejmie i wracają do kłótni. Zostaje ci puste miejsce przy ogniu i wrażenie, że ktoś przygląda ci się z drugiej strony płomieni.',
      'The council listens politely and goes back to the quarrel. You are left with the empty place by the fire and the feeling that someone watches you from the far side of the flames.',
    ),
  },
  'nomads-camp-1': {
    pic: 'dogs',
    text: t(
      'Szczenięta obwąchują twoje buty, ale gdy wiatr zawiewa z północy, wszystkie unoszą łby i skomlą w tę samą stronę. Stara suka kładzie się między nimi a stepem.',
      'The puppies sniff your boots, but when the wind turns north every head lifts and they whine the same way. The old bitch lies down between them and the steppe.',
    ),
    act: t('Zostań chwilę', 'Stay a while'),
    pass: t(
      'Siadasz między psami. Uspokajają się dopiero, gdy wiatr cichnie. Pasterz mówi, że od dwóch tygodni robią tak o świcie i że żaden nie chce spać pyskiem ku północy.',
      'You sit among the dogs. They settle only when the wind drops. The herder says they have done this at dawn for two weeks, and not one will sleep with its muzzle to the north.',
    ),
  },
  'nomads-camp-2': {
    pic: 'archery',
    text: t(
      'Młodzi łucznicy stawiają cel na samym skraju widoczności. Najmłodsza mówi, że strzały wypuszczone ku północy spadają krótko, jakby powietrze za obozem gęstniało.',
      'The young archers set a target at the very edge of sight. The youngest says arrows loosed north fall short, as if the air beyond the camp were thickening.',
    ),
    act: t('Naciągnij cięciwę', 'Draw the string'),
    what: t('daleki, czysty strzał', 'a long, clean shot'),
    pass: t(
      'Strzała leci daleko i trafia. Łucznicy milkną, bo od tygodni nikt nie doleciał tak daleko na północ.',
      'The arrow flies far and strikes. The archers fall quiet; no one has shot so far north in weeks.',
    ),
    fail: t(
      'Strzała spada krótko, w trawę. Dziewczyna odnajduje ją po chwili: grot jest szary, jakby oprószony popiołem, a w pobliżu nie płonął żaden ogień.',
      'The arrow drops short into the grass. The girl finds it soon after: the head is grey, dusted with ash, though no fire burned anywhere near.',
    ),
  },
  'nomads-steppe-0': {
    pic: 'horses',
    text: t(
      'Stado stoi nieruchomo na horyzoncie, wszystkie łby zwrócone w tę samą stronę. Nie pasą się. Najbliższy koń ma w grzywie szary pył, choć deszcz padał dziś rano.',
      'The herd stands still on the horizon, every head turned the same way. They are not grazing. The nearest horse has grey dust in its mane, though it rained this morning.',
    ),
    pass: t(
      'Podchodzisz pod wiatr i kładziesz dłoń na szyi ogiera. Jest zimna jak kamień, ale koń oddycha. Gdy cofasz rękę, całe stado rusza w drugą stronę, jakby tylko czekało na pozwolenie.',
      'You come in upwind and lay a hand on the stallion\'s neck. It is cold as stone, yet it breathes. When you lift your hand the whole herd turns away, as if it had only waited for leave.',
    ),
    fail: t(
      'Szeleszczący pod stopą kłos zdradza cię i stado rusza galopem. Ślady kopyt biegną tylko w jedną stronę: od ciebie. Ani jeden koń nie ucieka na północ.',
      'A rustling stalk gives you away and the herd bolts. The hoofprints run one way only: from you. Not a single horse flees north.',
    ),
  },
  'nomads-steppe-1': {
    pic: 'grass',
    text: t(
      'Wiatr w trawie układa się w słowa, ale tylko gdy nikt na nie nie patrzy. Pasterze mówią, że to liczby: ktoś liczy w kółko tych, którzy odeszli.',
      'The wind in the grass shapes words, but only when no one looks. The herders say it is counting: someone tallies, again and again, those who left.',
    ),
    act: t('Wsłuchaj się', 'Listen closely'),
    what: t('odczytanie szeptu', 'making out the whisper'),
    pass: t(
      'Łapiesz rytm i zapisujesz znaki na dłoni. Szept liczy do dziewięciu, a przy dziewiątym milknie. Dziewięciu wojowników wyruszyło na zwiad dwa miesiące temu.',
      'You catch the rhythm and mark it on your palm. The whisper counts to nine and falls silent on nine. Nine warriors rode out to scout two months ago.',
    ),
    fail: t(
      'Za każdym razem, gdy spojrzysz na trawę, wiatr cichnie. Odchodzisz z niemiłym przeczuciem, że szept doliczył także ciebie.',
      'Each time you look at the grass the wind stops. You walk away with the uneasy sense that the whisper has counted you too.',
    ),
  },
  'nomads-tundra-0': {
    pic: 'blizzard',
    text: t(
      'Biała ściana śniegu zbliża się szybciej, niż pozwala wiatr. Z zawiei ktoś woła cię po imieniu głosem, który znasz, choć nie wiesz skąd.',
      'A white wall of snow comes faster than the wind allows. From the storm someone calls you by name in a voice you know, though you cannot say from where.',
    ),
    act: t('Nie ruszaj się z miejsca', 'Hold your ground'),
    pass: t(
      'Zaciskasz zęby i nie idziesz za głosem. Zamieć opada nagle, jakby ją odcięto nożem. Tam, skąd wołano, na śniegu nie ma żadnych śladów.',
      'You grit your teeth and do not follow the voice. The storm drops all at once, as if cut with a knife. Where the calling came from, the snow bears no tracks.',
    ),
    fail: t(
      'Robisz dwa kroki ku głosowi, zanim się opamiętasz. Wracasz po własnych śladach i okazuje się, że biegły dokładnie w kółko.',
      'You take two steps toward the voice before you stop yourself. You follow your own tracks back and find they ran in a perfect circle.',
    ),
  },
  'nomads-tundra-1': {
    pic: 'tracks',
    text: t(
      'Ogromne ślady prowadzą ku lodowym wzgórzom. Szron wokół nich nie topnieje pod dłonią, a sam ślad urywa się nagle, jakby to, co go zostawiło, zabrano z ziemi.',
      'Huge tracks lead toward the ice hills. The frost around them does not melt under your hand, and the trail ends abruptly, as if whatever made it were lifted from the ground.',
    ),
    pass: t(
      'Mierzysz ślady piędzią. Nie ma w nich pazurów ani palców, tylko gładkie, okrągłe zagłębienia, jakby ktoś stawiał ziemi pieczęć. Na końcu szron układa się w kształt dłoni.',
      'You measure the prints by hand-spans. There are no claws or toes, only smooth, round hollows, as if someone were stamping a seal on the earth. At the end the frost forms the shape of a hand.',
    ),
    fail: t(
      'Szron kłuje palce, a twoje ciepło zaciera ślad. Zostaje ci tylko wrażenie rozmiaru i to wystarcza, by mocniej zacisnąć pas.',
      'The frost bites your fingers and your warmth blurs the print. All you keep is a sense of its size, and it is enough to make you cinch your belt tighter.',
    ),
  },
  'nomads-tundra-2': {
    pic: 'aurora',
    text: t(
      'Niebo nad tundrą płonie zielenią, ale bez wiatru i bez dźwięku. Kolory układają się w kształt, który prawie rozpoznajesz.',
      'The sky over the tundra burns green, with no wind and no sound. The colours gather into a shape you almost recognise.',
    ),
    act: t('Patrz do świtu', 'Watch till dawn'),
    pass: t(
      'Zielone wstęgi układają się raz po raz w tę samą linię, wskazującą północ. Z tego patrzenia wynosisz dziwny spokój, jakby ktoś zostawił dla ciebie światło w oknie.',
      'The green ribbons form the same line again and again, pointing north. You carry away a strange calm, as if someone had left a light in a window for you.',
    ),
  },
  'nomads-barrow-0': {
    pic: 'barrowsong',
    text: t(
      'Spod ziemi dobiega cichy śpiew przodków. Zawsze milczeli, a dziś śpiewają i brzmi to jak ostrzeżenie.',
      'A low song of the ancestors rises from under the earth. They were always silent; today they sing, and it sounds like a warning.',
    ),
    act: t('Wysłuchaj do końca', 'Hear it out'),
    pass: t(
      'Stoisz do końca pieśni. Ostatnia fraza powraca trzy razy: nie wołajcie nas. Potem kurhan cichnie, a ziemia pod stopami jest ciepła jak ciało.',
      'You stand to the end of the song. The last phrase comes three times: do not call us. Then the barrow falls quiet, and the ground under your feet is warm as flesh.',
    ),
    fail: t(
      'Śpiew wsącza się w głowę jak wilgoć. Cofasz się po omacku, a gdy ktoś w końcu potrząsa twoim ramieniem, okazuje się, że minęła połowa nocy.',
      'The song seeps into your head like damp. You back away blindly, and when someone finally shakes your shoulder you find half the night has passed.',
    ),
  },
  'nomads-barrow-1': {
    pic: 'runes',
    text: t(
      'Na głazach wyryto imiona dawnych wodzów, a ostatnia runa jest jeszcze świeża. Nikt w obozie nie przyznaje się do jej wykucia.',
      'The stones bear the names of old chieftains, and the last rune is still fresh. No one in the camp admits to cutting it.',
    ),
    pass: t(
      'Rozpoznajesz porządek: imiona stoją w kolejności zniknięcia, nie panowania. Następny kamień w rzędzie nie jest pusty, tylko czeka.',
      'You see the order: the names stand in the sequence of vanishing, not of rule. The next stone in the row is not blank; it is waiting.',
    ),
    fail: t(
      'Mech zatarł większość run i nie składasz ich w sens. Dotykasz tej ostatniej, a palce zostają szare, jakby od popiołu.',
      'Moss has worn most of the runes and they will not add up to sense. You touch the last, and your fingers come away grey, as if from ash.',
    ),
  },
  'nomads-barrow-2': {
    pic: 'keeper',
    text: t(
      'Stara kobieta pilnuje, by nikt nie zakłócał spokoju zmarłych. Mówi, że od pęknięcia nie musi już nikogo odpędzać, bo zmarli sami odwracają się od żywych.',
      'An old woman makes sure no one disturbs the dead. Since the Rift, she says, she need turn no one away, for the dead themselves turn from the living.',
    ),
    pass: t(
      'Siadasz obok i milczysz tak długo, aż sama zaczyna mówić. Opowiada, że zmarli przestali przychodzić we śnie. To znaczy, że nie ma ich już tam, gdzie powinni.',
      'You sit beside her and stay silent until she begins to speak. She says the dead have stopped coming in dreams. That means they are no longer where they should be.',
    ),
    fail: t(
      'Strażniczka zbywa cię krótkim spojrzeniem. Na odchodnym rzuca, że odpowiedzi nie ma tam, gdzie pytają żywi.',
      'The keeper dismisses you with a glance. As you leave she remarks that answers are not found where the living ask.',
    ),
  },
  'nomads-pines-0': {
    pic: 'fallenpine',
    text: t(
      'Powalone drzewo zagradza ścieżkę. Pień przełamany jest czysto, a żywica na przełomie szara i sucha, choć sosna upadła dziś rano.',
      'A fallen tree bars the path. The trunk is snapped cleanly and the resin at the break is grey and dry, though the pine fell only this morning.',
    ),
    pass: t(
      'Napierasz ramieniem i pień ustępuje. W środku drewno jest puste jak kość, a we wnętrzu leży garść szarego pyłu, który drży, gdy go dotykasz.',
      'You put your shoulder to it and the trunk gives. Inside, the wood is hollow as bone, and in the hollow lies a handful of grey dust that trembles at your touch.',
    ),
    fail: t(
      'Pień ani drgnie. Gdy odpoczywasz, szary pył z przełomu osiada ci na rękawach i nie daje się zetrzeć.',
      'The trunk will not budge. While you rest, grey dust from the break settles on your sleeves and will not brush away.',
    ),
  },
  'nomads-pines-1': {
    pic: 'grouse',
    text: t(
      'Wielki ptak tańczy na polanie, lecz do rytmu, którego nie słychać. Sosny wokół pochylają się ku niemu, jakby słuchały.',
      'A great bird dances in the clearing, to a rhythm you cannot hear. The pines all around lean toward it, as if listening.',
    ),
    pass: t(
      'Zakradasz się na skraj polany. Ptak kończy taniec, zastyga i patrzy dokładnie na ciebie. Potem odlatuje, zostawiając w mchu wydeptany krąg i jedno białe pióro.',
      'You creep to the edge of the clearing. The bird ends its dance, freezes and looks straight at you. Then it flies off, leaving a trodden ring in the moss and a single white feather.',
    ),
    fail: t(
      'Gałązka trzaska pod stopą i taniec urywa się w pół kroku. Ptak odlatuje, a sosny prostują się z jękiem, jakby ktoś puścił napięte liny.',
      'A twig cracks underfoot and the dance breaks mid-step. The bird flies off and the pines straighten with a groan, like ropes let go.',
    ),
  },
  'nomads-mine-0': {
    pic: 'vein',
    text: t(
      'W ścianie lśni coś jak zamknięte światło, zimne i bijące w rytmie pulsu. Górnicy go nie dotykają, tylko prosą nawzajem, by nie patrzeć zbyt długo.',
      'Something like trapped light gleams in the wall, cold and beating like a pulse. The miners do not touch it; they only ask each other not to look too long.',
    ),
    pass: t(
      'Odsuwasz zbitą skałę i widzisz, że żyła nie wchodzi w głąb, tylko z niej wychodzi. Jej koniec jest ostry, jakby coś wbiło ją w świat od drugiej strony.',
      'You clear the packed rock and see that the vein does not run into the depth but out of it. Its end is sharp, as though something had driven it into the world from the other side.',
    ),
    fail: t(
      'Patrzysz zbyt długo i w oczach zostają ci jasne plamy. Gdy mrugasz, układają się w drobne znaki, które bledną, zanim zdołasz je zapamiętać.',
      'You stare too long and bright spots stay in your eyes. As you blink they form small marks that fade before you can memorise them.',
    ),
  },
  'nomads-mine-1': {
    pic: 'cavein',
    text: t(
      'Strop chodnika trzeszczy, a pył z niego nie opada, lecz unosi się ku górze. Zza zawału woła ktoś, a głos brzmi, jakby szedł z bardzo daleka.',
      'The tunnel roof creaks, and dust from it does not fall but drifts upward. Someone calls from beyond the cave-in, and the voice sounds as if it came from very far.',
    ),
    pass: t(
      'Podpierasz strop i wyciągasz zasypanego. Jest cały i wściekle zdrowy. Opowiada, że po drugiej stronie ściany słyszał stukanie, które nie było niczyje.',
      'You prop the roof and pull the buried man out. He is whole and furiously healthy. He says that from the far side of the wall he heard knocking that belonged to no one.',
    ),
    fail: t(
      'Strop siada i ledwo unikasz lawiny odłamków. Ratownicy docierają po godzinie. Zasypany milczy i patrzy w ścianę, jakby wciąż czegoś słuchał.',
      'The roof settles and you barely escape the rockfall. Rescuers reach him after an hour. The buried man says nothing and stares at the wall, as if still listening.',
    ),
  },
  'nomads-mine-2': {
    pic: 'miners',
    text: t(
      'Nomadzi i Krzemienni kłócą się o prawo do złoża, ale kłótnia jest dziwnie cicha, jakby bali się, że ktoś ich usłyszy. Jedni i drudzy mają na rękach ten sam szary pył.',
      'Nomads and Flintborn quarrel over the seam, but the quarrel is oddly quiet, as if they feared being overheard. Both sides have the same grey dust on their hands.',
    ),
    pass: t(
      'Zauważasz, że obie strony chcą tego samego: nie kamienia, tylko cudzych świadków. Mówisz to na głos i spór gaśnie. Umawiają się na wspólną zmianę, by w tunelu nikt nigdy nie został sam.',
      'You notice that both sides want the same thing: not the stone, but one another\'s witness. You say it aloud and the quarrel dies. They agree on a shared shift so that no one is ever alone in the tunnel.',
    ),
    fail: t(
      'Obie strony patrzą na ciebie z niechęcią. Ktoś szepcze, że obcy w kopalni przynoszą pecha, a ktoś inny, że to nie pech, tylko rachunek.',
      'Both sides glare at you. One whispers that strangers in a mine bring bad luck, another that it is not luck at all, but a reckoning.',
    ),
  },
};

export const SCENE_STORIES: Record<string, SceneStory> = { ...NOMAD_STORIES, ...MYRMID_STORIES, ...HUMAN_STORIES, ...SUNBORN_STORIES, ...KEEPER_STORIES, ...FLINTBORN_STORIES };
