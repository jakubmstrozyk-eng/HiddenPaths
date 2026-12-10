import type { Attribute, RaceId, Text } from './types';
import { SCENE_STORIES } from './world-stories';

/**
 * The fixed world (Jacob, 2026-11-28): outside the dark matter lie six territories, one for each race. Each holds
 * six locations and each location three scenes to live through. Unlike the dark matter it never changes: a hero
 * slowly learns it, moving one location a round. The scenes are about story and chance meetings, not hunting.
 *
 * The scene texts here are placeholders: Jacob writes the real stories later. Everything a story needs is in
 * the structure: stages, choices, attribute tests, items to find and quests handed back to the person who asked.
 */

const t = (pl: string, en: string): Text => ({ pl, en });

export interface WorldLocation {
  id: string;
  territory: RaceId;
  name: Text;
  /** Where it sits on the world map: compass degrees clockwise from north, and the share of the way to the coast. */
  deg: number;
  share: number;
  /** The race's main settlement: where a hero of that race begins. */
  home?: boolean;
  /** The location's three scenes, by id. */
  scenes: [string, string, string];
  /** Which picture the location shows above its scenes (a key of the web app's world art; by default its own key). */
  art: string;
}

/**
 * What a scene's picture shows in front of its location's backdrop. A new story can set any of these, or a key
 * added to the web app's world art, without touching the drawings.
 */
export type SceneArt = 'talk' | 'search' | 'trial' | 'sneak' | 'vigil' | 'rest' | 'quest' | 'item';

/** What a choice leads to. `next` names the scene's next stage; without it the scene is done for good. */
export interface SceneOutcome {
  text: Text;
  next?: string;
  /** World items: found (into the hero's satchel) or handed over. */
  gives?: string;
  takes?: string;
  /** A world quest begins or is completed. */
  quest?: { start?: string; finish?: string };
  /** Renown in the scene's territory. */
  renown?: number;
  /** XP and gold (Jacob 2026-11-28: quests pay them; a scene on its own only rarely). Paid into the hero's next game. */
  xp?: number;
  gold?: number;
}

export interface SceneOption {
  label: Text;
  /** Shown only when the hero carries this world item. */
  needs?: string;
  /** A d100 test of a base attribute; `mod` is added to the attribute. */
  test?: { attr: Attribute; mod?: number; what: Text };
  /** The outcome without a test, or after a passed one. */
  success: SceneOutcome;
  /** After a failed test. A failure that is not a total defeat leads to a worse deal, not the end (Jacob 2026-11-28). */
  failure?: SceneOutcome;
}

export interface SceneStage {
  text: Text;
  options: SceneOption[];
}

export interface WorldScene {
  id: string;
  title: Text;
  /** The scene's picture, drawn over its location's backdrop. */
  art: SceneArt;
  /** A drawing made for this scene alone (a key of the web app's MOTIF table); without it the kind's figure is drawn. */
  pic?: string;
  /** The stages of the scene; every scene starts at 'start'. */
  stages: Record<string, SceneStage>;
}

/** Something found in the world and carried between games, usually to hand back to someone. */
export interface WorldItem {
  id: string;
  name: Text;
}

/** A quest from a scene, completed only by bringing its item back to the person who asked. */
export interface WorldQuest {
  id: string;
  title: Text;
  item: string;
  /** The scene that gives it and takes the item back; the scene where the item lies. */
  giver: string;
  finder: string;
}

/** A chance event on the road, drawn on arrival at a location. */
export interface WorldEvent {
  id: string;
  title: Text;
  text: Text;
  options: SceneOption[];
}

/* ------------------------------------------------------------------------------------------ */
/* Locations                                                                                    */
/* ------------------------------------------------------------------------------------------ */

type LocRow = [id: string, pl: string, en: string, deg: number, share: number];

const LOCS: Record<RaceId, LocRow[]> = {
  // Steppes and tundra of the north-east: caravans, dogs, long pine bows, herbs, hides and gems.
  nomads: [
    ['camp', 'Wielki Obóz Plemion', 'Great Camp of the Tribes', 62, 0.55],
    ['steppe', 'Step Szepczących Traw', 'Steppe of Whispering Grass', 77, 0.44],
    ['tundra', 'Białe Pustkowie', 'White Wastes', 52, 0.86],
    ['barrow', 'Kurhan Przodków', 'Barrow of the Ancestors', 41, 0.55],
    ['pines', 'Sosnowy Bór Łuczników', 'Archers\' Pinewood', 84, 0.8],
    ['mine', 'Kopalnia Gwiezdnych Kamieni', 'Starstone Mine', 36, 0.8],
  ],
  // Islands and seas of the south-east: stilt houses, floating halls, pearls, life under water.
  myrmids: [
    ['stilts', 'Miasto na Palach', 'City on Stilts', 112, 0.8],
    ['market', 'Pływający Targ', 'Floating Market', 133, 0.9],
    ['reef', 'Rafa Pereł', 'Pearl Reef', 124, 1.7],
    ['temple', 'Zatopiona Świątynia', 'Sunken Temple', 140, 1.45],
    ['lighthouse', 'Wyspa Latarni', 'Lighthouse Isle', 100, 1.3],
    ['bay', 'Zatoka Rybaków', 'Fishers\' Bay', 97, 0.7],
  ],
  // The south: the great capital full of wonders of technology, fields and timber.
  humans: [
    ['capital', 'Stolica', 'The Capital', 180, 0.5],
    ['quarter', 'Dzielnica Wynalazców', 'Inventors\' Quarter', 166, 0.7],
    ['fields', 'Złote Pola', 'Golden Fields', 156, 0.84],
    ['sawmill', 'Tartak nad Strumieniem', 'Sawmill on the Brook', 204, 0.82],
    ['tower', 'Wieża Sygnałowa', 'Signal Tower', 195, 0.62],
    ['barracks', 'Koszary Odkrywców', 'Explorers\' Barracks', 178, 0.92],
  ],
  // Deserts, canyons, jungle and the wild great river of the south-west; faith and the first trips into the void.
  sunborn: [
    ['sun', 'Świątynia Słońca', 'Temple of the Sun', 244, 0.45],
    ['dunes', 'Morze Wydm', 'Sea of Dunes', 220, 0.7],
    ['fords', 'Brody Wielkiej Rzeki', 'Fords of the Great River', 233, 0.9],
    ['canyons', 'Kaniony Echa', 'Canyons of Echoes', 258, 0.8],
    ['jungle', 'Dżungla Szakali', 'Jackal Jungle', 262, 0.55],
    ['observatory', 'Obserwatorium Pustki', 'Void Observatory', 228, 0.42],
  ],
  // Forests of the west: the Sacred Tree, the fabled lake, herbs and animals.
  keepers: [
    ['tree', 'Święte Drzewo', 'The Sacred Tree', 312, 0.42],
    ['lake', 'Bajeczne Jezioro', 'The Fabled Lake', 290, 0.66],
    ['wilds', 'Puszcza Szeptów', 'Whispering Wilds', 300, 0.9],
    ['glade', 'Polana Zielarzy', 'Herbalists\' Glade', 324, 0.68],
    ['springs', 'Mszyste Źródła', 'Mossy Springs', 279, 0.45],
    ['grove', 'Gaj Duchów', 'Spirit Grove', 320, 0.92],
  ],
  // Endless mountains of the north-west: cities carved in rock, tunnels, forges, feasts and old grudges.
  flintborn: [
    ['citadel', 'Kamienna Cytadela', 'Stone Citadel', 352, 0.55],
    ['tunnels', 'Tunele Głębin', 'Tunnels of the Deep', 10, 0.45],
    ['forge', 'Kuźnia pod Górą', 'Forge under the Mountain', 340, 0.78],
    ['feast', 'Hala Biesiad', 'Feast Hall', 16, 0.72],
    ['peak', 'Szczyt Bez Końca', 'The Endless Peak', 356, 0.9],
    ['grudges', 'Sala Uraz', 'Hall of Grudges', 24, 0.9],
  ],
};

/** Roads inside each territory, by location key. */
const ROADS: Record<RaceId, [string, string][]> = {
  nomads: [['camp', 'steppe'], ['camp', 'barrow'], ['camp', 'tundra'], ['steppe', 'pines'], ['barrow', 'mine'], ['tundra', 'mine'], ['tundra', 'pines']],
  myrmids: [['stilts', 'market'], ['stilts', 'bay'], ['stilts', 'reef'], ['bay', 'lighthouse'], ['reef', 'temple'], ['market', 'temple'], ['reef', 'lighthouse']],
  humans: [['capital', 'quarter'], ['capital', 'tower'], ['capital', 'barracks'], ['quarter', 'fields'], ['tower', 'sawmill'], ['barracks', 'fields'], ['barracks', 'sawmill']],
  sunborn: [['sun', 'dunes'], ['sun', 'observatory'], ['sun', 'jungle'], ['dunes', 'fords'], ['dunes', 'observatory'], ['jungle', 'canyons'], ['fords', 'canyons']],
  keepers: [['tree', 'lake'], ['tree', 'glade'], ['tree', 'springs'], ['lake', 'wilds'], ['lake', 'springs'], ['glade', 'grove'], ['wilds', 'grove']],
  flintborn: [['citadel', 'tunnels'], ['citadel', 'forge'], ['citadel', 'peak'], ['tunnels', 'feast'], ['feast', 'grudges'], ['peak', 'grudges'], ['forge', 'peak']],
};

/*
 * No roads cross between territories (Jacob, 2026-11-30): the rifts of dark matter split the lands, and a hero
 * reaches another land only by going through the dark matter and landing there after a game.
 */

/* ------------------------------------------------------------------------------------------ */
/* Scenes: placeholders, three per location                                                     */
/* ------------------------------------------------------------------------------------------ */

/**
 * A placeholder scene's kind decides its choices: a talk tests Charisma, a search Intelligence, a trial Strength,
 * a sneak Dexterity, a vigil Willpower; a rest has no test.
 */
type Kind = 'talk' | 'search' | 'trial' | 'sneak' | 'vigil' | 'rest';
type SceneRow = [kind: Kind, titlePl: string, titleEn: string, textPl: string, textEn: string];

const SCENES: Record<RaceId, Record<string, SceneRow[]>> = {
  nomads: {
    camp: [
      ['talk', 'Rada przy ognisku', 'Council by the fire', 'Starszyzna plemion spiera się o szlak na zimę.', 'The tribal elders argue over the winter route.'],
      ['rest', 'Psy pasterskie', 'Herding dogs', 'Szczenięta stepowych psów obwąchują twoje buty.', 'Steppe-dog puppies sniff your boots.'],
      ['trial', 'Zawody łuczników', 'Archery contest', 'Młodzi łucznicy wyzywają cię na strzał do odległego celu.', 'Young archers challenge you to a far shot.'],
    ],
    steppe: [
      ['sneak', 'Stado dzikich koni', 'Wild horse herd', 'Na horyzoncie pasie się stado, które nie lubi obcych.', 'A herd grazes on the horizon and dislikes strangers.'],
      ['search', 'Szepczące trawy', 'Whispering grass', 'Wiatr w trawach układa się w słowa.', 'The wind in the grass forms words.'],
      ['talk', 'Zbłąkana karawana', 'Lost caravan', 'Kupiec karawany zgubił drogę i pyta o kierunek.', 'A caravan trader lost the way and asks for directions.'],
    ],
    tundra: [
      ['vigil', 'Zamieć', 'Blizzard', 'Biała ściana śniegu zbliża się szybciej niż myślisz.', 'A white wall of snow comes faster than you think.'],
      ['search', 'Ślady w szronie', 'Tracks in the frost', 'Ogromne ślady prowadzą w stronę lodowych wzgórz.', 'Huge tracks lead towards the ice hills.'],
      ['rest', 'Zorza', 'Aurora', 'Niebo nad tundrą płonie zielenią.', 'The sky above the tundra burns green.'],
    ],
    barrow: [
      ['vigil', 'Głos z kurhanu', 'A voice from the barrow', 'Spod ziemi dobiega cichy śpiew przodków.', 'A quiet song of the ancestors rises from below.'],
      ['search', 'Kamienne runy', 'Stone runes', 'Na głazach wyryto imiona dawnych wodzów.', 'Old chieftains\' names are carved in the stones.'],
      ['talk', 'Strażniczka kurhanu', 'Barrow keeper', 'Stara kobieta pilnuje, by nikt nie zakłócał spokoju zmarłych.', 'An old woman makes sure no one disturbs the dead.'],
    ],
    pines: [
      ['trial', 'Złamana sosna', 'Fallen pine', 'Powalone drzewo zagradza ścieżkę.', 'A fallen tree blocks the path.'],
      ['sneak', 'Głuszec', 'Wood grouse', 'Wielki ptak tańczy na polanie.', 'A great bird dances in the clearing.'],
      ['talk', 'Łuczarz', 'The bowyer', 'Mistrz łuków szuka idealnego drewna.', 'A master bowyer looks for perfect wood.'],
    ],
    mine: [
      ['search', 'Żyła gwiezdnego kamienia', 'Starstone vein', 'W ścianie lśni coś jak zamknięte światło.', 'Something like trapped light glitters in the wall.'],
      ['trial', 'Zawał', 'Cave-in', 'Strop chodnika trzeszczy złowrogo.', 'The tunnel roof creaks ominously.'],
      ['talk', 'Górnicy z dwóch ras', 'Miners of two races', 'Nomadzi i Krzemienni kłócą się o prawo do złoża.', 'Nomads and Flintborn quarrel over the seam.'],
    ],
  },
  myrmids: {
    stilts: [
      ['talk', 'Wielka rodzina', 'The great family', 'Cała rodzina zaprasza cię na wspólny posiłek.', 'A whole family invites you to share a meal.'],
      ['rest', 'Kładki nad wodą', 'Walkways over water', 'Kładki kołyszą się nad zielonym morzem.', 'The walkways sway over a green sea.'],
      ['trial', 'Pal pod naporem fali', 'A pile against the waves', 'Fala podmywa pal jednego z domów.', 'A wave undermines a house pile.'],
    ],
    market: [
      ['talk', 'Targowanie się', 'Haggling', 'Handlarka muszli przysięga, że to najlepsza cena na morzu.', 'A shell trader swears it is the best price at sea.'],
      ['sneak', 'Kieszonkowiec', 'Pickpocket', 'Ktoś zbyt blisko ociera się o twoją sakwę.', 'Someone brushes too close to your pouch.'],
      ['rest', 'Pieśń rybaków', 'Fishers\' song', 'Z łodzi dobiega wieczorna pieśń.', 'An evening song drifts from the boats.'],
    ],
    reef: [
      ['vigil', 'Pod wodą', 'Below the surface', 'Trzeba zanurkować głęboko i długo nie oddychać.', 'You must dive deep and hold your breath long.'],
      ['sneak', 'Ławica', 'The shoal', 'Srebrna ławica otacza cię jak żywa zasłona.', 'A silver shoal wraps you like a living curtain.'],
      ['search', 'Perła w muszli', 'Pearl in a shell', 'Między koralami błyszczy otwarta muszla.', 'An open shell gleams between the corals.'],
    ],
    temple: [
      ['search', 'Mozaiki głębin', 'Mosaics of the deep', 'Ściany świątyni opowiadają o czasach przed pęknięciem.', 'The temple walls tell of the time before the Rift.'],
      ['vigil', 'Prąd w korytarzu', 'Current in the corridor', 'Silny prąd ciągnie w ciemną głąb.', 'A strong current pulls into the dark.'],
      ['talk', 'Kapłan fal', 'Priest of the waves', 'Stary Myrmid modli się do morza.', 'An old Myrmid prays to the sea.'],
    ],
    lighthouse: [
      ['trial', 'Schody latarni', 'Lighthouse stairs', 'Trzysta stopni prowadzi do zgaszonego ognia.', 'Three hundred steps lead to a dead fire.'],
      ['talk', 'Latarnik', 'The keeper', 'Samotny latarnik od lat nie widział gościa.', 'The lonely keeper has not seen a guest in years.'],
      ['rest', 'Statki na horyzoncie', 'Ships on the horizon', 'Daleko płyną statki innych ras.', 'Ships of other races sail far away.'],
    ],
    bay: [
      ['trial', 'Sieć pełna ryb', 'A net full of fish', 'Rybacy nie dają rady wyciągnąć sieci.', 'The fishers cannot haul the net in.'],
      ['talk', 'Spór o łowisko', 'Fishing ground quarrel', 'Dwie rodziny kłócą się o najlepsze łowisko.', 'Two families quarrel over the best spot.'],
      ['search', 'Wyrzucone przez morze', 'Washed ashore', 'Na piasku leżą resztki dziwnej łodzi.', 'Remains of a strange boat lie on the sand.'],
    ],
  },
  humans: {
    capital: [
      ['talk', 'Audiencja w ratuszu', 'Audience at the town hall', 'Urzędnik ma dla ciebie dokładnie trzy minuty.', 'A clerk has exactly three minutes for you.'],
      ['sneak', 'Tłum na placu', 'Crowd in the square', 'Przez plac przeciska się procesja.', 'A procession squeezes across the square.'],
      ['search', 'Lombard', 'The pawnshop', 'Na półkach lombardu leżą rzeczy z całego świata.', 'The pawnshop shelves hold things from all over the world.'],
    ],
    quarter: [
      ['search', 'Warsztat wynalazcy', 'Inventor\'s workshop', 'Na stole leży plan maszyny, której nikt nie rozumie.', 'A machine plan nobody understands lies on the table.'],
      ['trial', 'Wybuch w pracowni', 'Workshop blast', 'Z pracowni bucha dym i ktoś woła o pomoc.', 'Smoke billows out and someone calls for help.'],
      ['talk', 'Mechaniczny ptak', 'The clockwork bird', 'Wynalazczyni rozpacza nad pustą klatką.', 'An inventor despairs over an empty cage.'],
    ],
    fields: [
      ['trial', 'Żniwa', 'Harvest', 'Burza nadchodzi, a zboże wciąż stoi.', 'A storm is coming and the grain still stands.'],
      ['rest', 'Strach na wróble', 'Scarecrow', 'Strach na wróble wygląda, jakby cię obserwował.', 'The scarecrow seems to watch you.'],
      ['talk', 'Młynarz', 'The miller', 'Młynarz narzeka na kupców ze Stolicy.', 'The miller grumbles about the Capital\'s traders.'],
    ],
    sawmill: [
      ['trial', 'Pnie w strumieniu', 'Logs in the brook', 'Pnie zablokowały koło wodne.', 'Logs have jammed the water wheel.'],
      ['search', 'Znaki na drewnie', 'Marks on the wood', 'Ktoś wyciął na pniach tajemnicze znaki.', 'Someone carved strange marks into the logs.'],
      ['rest', 'Zapach żywicy', 'Scent of resin', 'Pachnie świeżym drewnem i deszczem.', 'It smells of fresh wood and rain.'],
    ],
    tower: [
      ['search', 'Szyfr sygnałów', 'Signal cipher', 'Światła wieży mrugają w kodzie, którego nie znasz.', 'The tower lights blink in a code you do not know.'],
      ['talk', 'Sygnalista', 'The signaller', 'Sygnalista prosi, byś zaniósł wiadomość ustnie.', 'The signaller asks you to carry a message by word.'],
      ['trial', 'Zepsuty mechanizm', 'Broken gear', 'Wielkie lustro wieży zacięło się.', 'The tower\'s great mirror has jammed.'],
    ],
    barracks: [
      ['trial', 'Musztra', 'The drill', 'Sierżant każe ci przebiec tor przeszkód.', 'The sergeant makes you run the obstacle course.'],
      ['talk', 'Weterani pustki', 'Void veterans', 'Odkrywcy wspominają wyprawy w ciemną materię.', 'Explorers recall trips into the dark matter.'],
      ['search', 'Mapy wypraw', 'Expedition maps', 'Na ścianie wiszą mapy pełne skreśleń.', 'Maps full of crossings-out hang on the wall.'],
    ],
  },
  sunborn: {
    sun: [
      ['vigil', 'Modlitwa w południe', 'Noon prayer', 'Kapłani każą stać w pełnym słońcu do końca modlitwy.', 'Priests bid you stand in full sun till the prayer ends.'],
      ['search', 'Złote zwoje', 'Golden scrolls', 'W bibliotece świątyni leżą zwoje o mocy magicznej.', 'Scrolls on magic power lie in the temple library.'],
      ['talk', 'Arcykapłanka', 'High priestess', 'Arcykapłanka szuka świętego skarabeusza.', 'The high priestess seeks the holy scarab.'],
    ],
    dunes: [
      ['vigil', 'Upał', 'The heat', 'Słońce pali, a do studni daleko.', 'The sun burns and the well is far.'],
      ['search', 'Ruchome piaski', 'Shifting sands', 'Piasek odsłania szczyt zasypanej wieży.', 'The sand uncovers the top of a buried tower.'],
      ['sneak', 'Pustynny skorpion', 'Desert scorpion', 'Coś porusza się pod piaskiem tuż obok.', 'Something moves under the sand nearby.'],
    ],
    fords: [
      ['trial', 'Przeprawa', 'The crossing', 'Rzeka jest dziś dzika i szybka.', 'The river is wild and fast today.'],
      ['talk', 'Przewoźnik', 'The ferryman', 'Przewoźnik chce zapłaty w opowieściach.', 'The ferryman wants paying in stories.'],
      ['rest', 'Krokodyle w słońcu', 'Basking crocodiles', 'Na mieliźnie wygrzewają się krokodyle.', 'Crocodiles bask on the sandbank.'],
    ],
    canyons: [
      ['search', 'Echo odpowiada', 'The echo answers', 'Echo powtarza słowa, których nie wypowiedziałeś.', 'The echo repeats words you never said.'],
      ['trial', 'Wspinaczka', 'The climb', 'Jedyna droga prowadzi po stromej ścianie.', 'The only way runs up a steep wall.'],
      ['sneak', 'Gniazdo sępów', 'Vulture nest', 'Na półce skalnej siedzą sępy.', 'Vultures sit on a ledge.'],
    ],
    jungle: [
      ['sneak', 'Patrol szakali', 'Jackal patrol', 'Szakalowi wojownicy nie lubią obcych na swoich ścieżkach.', 'Jackal warriors dislike strangers on their paths.'],
      ['search', 'Kwiat półmroku', 'Twilight flower', 'Rzadki kwiat otwiera się tylko o zmierzchu.', 'A rare flower opens only at dusk.'],
      ['vigil', 'Bębny w nocy', 'Drums at night', 'Całą noc słychać bębny.', 'Drums sound all night long.'],
    ],
    observatory: [
      ['search', 'Lunety ku pustce', 'Telescopes to the void', 'Uczeni patrzą w ciemną materię przez wielkie lunety.', 'Scholars watch the dark matter through great telescopes.'],
      ['talk', 'Pierwszy odkrywca', 'The first explorer', 'Stary jaszczuroczłek pamięta pierwszą wyprawę w pustkę.', 'An old lizardfolk remembers the first trip into the void.'],
      ['vigil', 'Szept z pustki', 'Whisper from the void', 'Z ciemności dochodzi coś na kształt głosu.', 'Something like a voice comes from the dark.'],
    ],
  },
  keepers: {
    tree: [
      ['vigil', 'Pod koroną', 'Beneath the crown', 'Liście Świętego Drzewa szumią jak oddech.', 'The Sacred Tree\'s leaves rustle like breath.'],
      ['talk', 'Strażnik nasion', 'Seed warden', 'Opiekun pilnuje gałęzi, z której zniknęło nasiono.', 'A Keeper guards a branch whose seed has vanished.'],
      ['rest', 'Świetliki', 'Fireflies', 'Wokół pnia tańczą świetliki.', 'Fireflies dance around the trunk.'],
    ],
    lake: [
      ['vigil', 'Odbicie w tafli', 'Reflection', 'W wodzie widzisz siebie, ale nie takiego, jakim jesteś.', 'In the water you see yourself, but not as you are.'],
      ['trial', 'Łódź na środku jeziora', 'A boat mid-lake', 'Ktoś woła z dryfującej łodzi.', 'Someone calls from a drifting boat.'],
      ['talk', 'Pani jeziora', 'Lady of the lake', 'Z wody wynurza się postać z sitowia.', 'A figure of reeds rises from the water.'],
    ],
    wilds: [
      ['sneak', 'Ścieżka zwierząt', 'Animal trail', 'Ścieżka jest wąska, a zwierzęta płochliwe.', 'The trail is narrow and the animals shy.'],
      ['search', 'Coś w gałęziach', 'Something in the branches', 'Wysoko w gałęziach błyszczy metal.', 'Metal glints high in the branches.'],
      ['vigil', 'Szepty', 'The whispers', 'Puszcza szepcze twoje imię.', 'The wilds whisper your name.'],
    ],
    glade: [
      ['search', 'Rzadkie zioła', 'Rare herbs', 'Zielarka pokazuje zioła, których nie znasz.', 'An herbalist shows you herbs you do not know.'],
      ['talk', 'Chory jeleń', 'The sick stag', 'Opiekunowie radzą, jak pomóc rannemu jeleniowi.', 'Keepers debate how to help a wounded stag.'],
      ['rest', 'Herbata z mięty', 'Mint tea', 'Ktoś podaje ci kubek gorącego naparu.', 'Someone hands you a cup of hot brew.'],
    ],
    springs: [
      ['vigil', 'Zimne źródło', 'The cold spring', 'Woda jest lodowata i podobno leczy.', 'The water is icy and said to heal.'],
      ['sneak', 'Wydra', 'The otter', 'Wydra kradnie coś z brzegu i ucieka.', 'An otter steals something from the bank and runs.'],
      ['search', 'Kamień z mchem', 'Mossy stone', 'Pod mchem kryje się wyryty znak.', 'A carved sign hides under the moss.'],
    ],
    grove: [
      ['vigil', 'Duchy przodków', 'Ancestor spirits', 'Między drzewami przesuwają się jasne postacie.', 'Pale figures drift between the trees.'],
      ['talk', 'Zagubiony duch', 'The lost spirit', 'Mały duch nie pamięta, skąd przyszedł.', 'A small spirit cannot recall where it came from.'],
      ['rest', 'Cisza gaju', 'Silence of the grove', 'Tu nawet wiatr milknie.', 'Here even the wind falls silent.'],
    ],
  },
  flintborn: {
    citadel: [
      ['talk', 'Brama Cytadeli', 'Citadel gate', 'Strażnicy pytają o cel twojej wizyty, bardzo dokładnie.', 'The guards ask your business, very thoroughly.'],
      ['trial', 'Siłowanie na rękę', 'Arm wrestling', 'Krzemienny gwardzista wyzywa cię na rękę.', 'A Flintborn guard challenges you to arm wrestling.'],
      ['rest', 'Widok z murów', 'View from the walls', 'Z murów widać pół świata.', 'Half the world is visible from the walls.'],
    ],
    tunnels: [
      ['search', 'Rozwidlenie', 'The fork', 'Tunel rozwidla się na trzy, a znaki są zatarte.', 'The tunnel splits in three and the signs are worn.'],
      ['sneak', 'Śpiący kret', 'The sleeping mole', 'W tunelu śpi ogromny kret.', 'A huge mole sleeps in the tunnel.'],
      ['vigil', 'Ciemność', 'Darkness', 'Twoja pochodnia gaśnie.', 'Your torch goes out.'],
    ],
    forge: [
      ['trial', 'Miech', 'The bellows', 'Kowal prosi, byś potrzymał ogień przy życiu.', 'The smith asks you to keep the fire alive.'],
      ['search', 'Znak mistrza', 'Master\'s mark', 'Na ostrzu widnieje znak dawnego mistrza.', 'A blade bears an old master\'s mark.'],
      ['talk', 'Kowalka', 'The smith', 'Kowalka ma na stole przedmioty do naprawy z całego świata.', 'The smith\'s table holds things to mend from all over.'],
    ],
    feast: [
      ['trial', 'Pojedynek kufli', 'Tankard duel', 'Kto wypije więcej i ustoi?', 'Who can drink more and stay standing?'],
      ['talk', 'Kufel Przodka', 'The Ancestor\'s Tankard', 'Gospodarz hali nie może świętować bez rodowego kufla.', 'The hall\'s host cannot feast without the family tankard.'],
      ['rest', 'Pieśń biesiadna', 'Feast song', 'Cała hala śpiewa o dawnych bohaterach.', 'The whole hall sings of old heroes.'],
    ],
    peak: [
      ['trial', 'Ostatnie podejście', 'The last ascent', 'Szczyt jest blisko, ale wiatr chce cię zrzucić.', 'The top is near, but the wind wants you off.'],
      ['vigil', 'Ponad chmurami', 'Above the clouds', 'Powietrze jest rzadkie, a myśli ciężkie.', 'The air is thin and thoughts heavy.'],
      ['search', 'Kopiec na szczycie', 'Summit cairn', 'Na szczycie ktoś zostawił kopiec z kamieni.', 'Someone left a cairn at the top.'],
    ],
    grudges: [
      ['talk', 'Stara uraza', 'An old grudge', 'Dwa rody od stu lat nie odzywają się do siebie.', 'Two clans have not spoken in a hundred years.'],
      ['search', 'Księga uraz', 'Book of grudges', 'W księdze zapisano każdą obrazę od pęknięcia świata.', 'Every insult since the Rift is written in the book.'],
      ['vigil', 'Przysięga', 'The oath', 'Krzemienni każą ci złożyć przysięgę na honor.', 'The Flintborn bid you swear on your honour.'],
    ],
  },
};

/** The attribute and wording of each kind's test, and its choices. */
const KIND: Record<Exclude<Kind, 'rest'>, { attr: Attribute; act: Text; what: Text }> = {
  talk: { attr: 'cha', act: t('Porozmawiaj', 'Talk'), what: t('przekonanie rozmówcy', 'winning them over') },
  search: { attr: 'int', act: t('Przyjrzyj się', 'Take a closer look'), what: t('odkrycie, co tu się kryje', 'finding what is hidden here') },
  trial: { attr: 'str', act: t('Zmierz się z tym', 'Face it'), what: t('pokonanie przeszkody', 'getting past it') },
  sneak: { attr: 'dex', act: t('Podejdź ostrożnie', 'Approach carefully'), what: t('zręczne podejście', 'a deft approach') },
  vigil: { attr: 'wil', act: t('Wytrwaj', 'Endure'), what: t('wytrwanie do końca', 'holding out to the end') },
};

const PLACEHOLDER = t('(Tu pojawi się dalszy ciąg historii.)', '(The rest of the story goes here.)');
const join = (a: Text, b: Text): Text => t(`${a.pl} ${b.pl}`, `${a.en} ${b.en}`);

/** Only some scenes pay XP or gold on their own (Jacob 2026-11-28: a rarity): about one in six. */
function sceneReward(id: string): { xp?: number; gold?: number } {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  if (h % 6 !== 0) return {};
  return h % 12 === 0 ? { xp: 5 } : { gold: 3 };
}

function placeholderScene(id: string, [kind, tPl, tEn, xPl, xEn]: SceneRow): WorldScene {
  const leave: SceneOption = { label: t('Odejdź', 'Leave'), success: { text: t('Odchodzisz. Możesz tu jeszcze wrócić.', 'You walk away. You can come back.'), next: 'start' } };
  const story = SCENE_STORIES[id];
  const stay = story?.act ?? t('Zostań chwilę', 'Stay a while');
  const options: SceneOption[] = kind === 'rest'
    ? [{ label: stay, success: { text: story?.pass ?? join(t('Chwila spokoju zostaje z tobą.', 'The quiet moment stays with you.'), PLACEHOLDER), renown: 1 } }]
    : [
        {
          label: story?.act ?? KIND[kind].act,
          test: { attr: KIND[kind].attr, what: story?.what ?? KIND[kind].what },
          success: { text: story?.pass ?? join(t('Udało się.', 'You succeed.'), PLACEHOLDER), renown: 2, ...sceneReward(id) },
          failure: { text: story?.fail ?? join(t('Nie poszło zgodnie z planem, ale coś z tego wynosisz.', 'It did not go as hoped, but you learn something.'), PLACEHOLDER), renown: 1 },
        },
        leave,
      ];
  return { id, title: t(tPl, tEn), art: kind, ...(story ? { pic: story.pic } : {}), stages: { start: { text: story?.text ?? join(t(xPl, xEn), PLACEHOLDER), options } } };
}

/* ------------------------------------------------------------------------------------------ */
/* Quests: given in one scene, finished only by bringing the item back                         */
/* ------------------------------------------------------------------------------------------ */

type QuestRow = {
  id: string; item: Text; title: Text;
  giver: string; ask: Text; waiting: Text; thanks: Text;
  finder: string; found: Text;
  /** Drawings made for the two scenes (keys of the web app's MOTIF table). */
  giverPic?: string; finderPic?: string;
};

const QUEST_ROWS: QuestRow[] = [
  {
    id: 'necklace', item: t('Perłowy naszyjnik', 'Pearl necklace'), title: t('Naszyjnik babki Ilmy', 'Grandmother Ilma\'s necklace'),
    giver: 'myrmids-stilts-0', giverPic: 'family',
    ask: t('Cała rodzina zaprasza cię do stołu, ale jest przy nim o jedno nakrycie za dużo i nikt go nie sprząta. Babka Ilma wspomina zgubiony perłowy naszyjnik: podobno kupiec karawany wymienił go za sól daleko na stepie, choć ona przysięga, że nigdy nie zeszła z palów.', 'The whole family invites you to the table, but one place too many is laid and no one clears it. Grandmother Ilma speaks of her lost pearl necklace: a caravan trader supposedly swapped it for salt far on the steppe, though she swears she never left the stilts.'),
    waiting: t('Babka Ilma patrzy na twoje dłonie, zanim spojrzy ci w oczy.', 'Grandmother Ilma looks at your hands before she looks you in the eye.'),
    thanks: t('Babka Ilma zakłada naszyjnik i pierwszy raz od miesięcy siada przy pustym nakryciu. Mówi, że teraz już wie, dla kogo było.', 'Grandmother Ilma puts on the necklace and, for the first time in months, sits at the empty place. She says she knows now whom it was for.'),
    finder: 'nomads-steppe-2', found: t('Karawana tkwi w jednym miejscu od rana. Kupiec przysięga, że jedzie na wschód, choć koła wozów zataczają koło. Gdy wskazujesz mu kierunek, oddaje ci w podzięce perłowy naszyjnik, który kiedyś wymienił za sól. Nie pamięta już, od kogo.', 'The caravan has stood in one place since morning. The trader swears he is heading east, though the wagon wheels run in a circle. When you point him the way he gives you a pearl necklace he once swapped for salt. He no longer remembers from whom.'),
    finderPic: 'caravan',
  },
  {
    id: 'bow', item: t('Sosnowy łuk przodka', 'Ancestor\'s pine bow'), title: t('Łuk przodka', 'The ancestor\'s bow'),
    giver: 'nomads-pines-2', giverPic: 'bowyer',
    ask: t('Mistrz łuków chodzi od sosny do sosny i opukuje pnie, ale żadna nie brzmi jak trzeba. Łuk jego dziadka zniknął z kołka w wieczór, gdy las zamilkł. Ostatnio widziano go w kuźni Krzemiennych i łuczarz prosi, byś go odnalazł.', 'The master bowyer goes from pine to pine, tapping the trunks, and none rings true. His grandfather\'s bow vanished from its peg the evening the forest fell silent. It was last seen in a Flintborn forge, and he asks you to find it.'),
    waiting: t('Łuczarz pyta, czy wiesz coś o łuku, nie odrywając dłoni od pnia.', 'The bowyer asks whether you have word of the bow, his palm never leaving the trunk.'),
    thanks: t('Łuczarz napina cięciwę, a las po raz pierwszy od tygodni odpowiada cichym brzmieniem. Uśmiecha się, jakby ktoś zdjął mu z ramion zimę.', 'The bowyer draws the string, and for the first time in weeks the forest answers with a low note. He smiles as if someone had lifted winter from his shoulders.'),
    finder: 'flintborn-forge-2', finderPic: 'smith', found: t('Kowalka ma na stole przedmioty do naprawy z całego świata. Nikt ich nie przyniósł: pojawiają się rano na stole, jakby same szukały pomocy. Wśród nich leży stary sosnowy łuk, a kowalka oddaje go bez słowa, z ulgą.', 'The smith\'s table holds things to mend from all over the world. No one brought them: they appear on the table each morning, as if seeking help on their own. Among them lies an old pine bow, and the smith hands it over without a word, relieved.'),
  },
  {
    id: 'bird', item: t('Mechaniczny ptak', 'Clockwork bird'), title: t('Ptak, który odleciał', 'The bird that flew away'),
    giver: 'humans-quarter-2', giverPic: 'bird',
    ask: t('Wynalazczyni rozpacza nad pustą klatką. Jej mechaniczny ptak sam nauczył się otwierać zamek i odleciał na zachód, nad lasy Opiekunów, jakby coś go wołało.', 'The inventor despairs over an empty cage. Her clockwork bird taught itself to open the lock and flew west, over the Keepers\' forests, as if something were calling it.'),
    waiting: t('Wynalazczyni dłubie w pustej klatce i nasłuchuje, czy nie usłyszy znajomego tykania.', 'The inventor tinkers with the empty cage, listening for a familiar ticking.'),
    thanks: t('Ptak wraca do klatki i natychmiast odwraca łebek na zachód. Wynalazczyni obiecuje nazwać po tobie następny wynalazek, ale najpierw zakłada na zamek drugi zatrzask.', 'The bird returns to its cage and at once turns its head west. The inventor promises to name her next invention after you, but first she fits a second latch to the lock.'),
    finder: 'keepers-wilds-1', finderPic: 'birdtree', found: t('Wysoko w gałęziach błyszczy metal. Zaplątał się tam mechaniczny ptak, wciąż tykający, z łebkiem zwróconym na zachód, jakby czegoś nasłuchiwał. Zdejmujesz go ostrożnie.', 'Metal glints high in the branches. A clockwork bird is tangled there, still ticking, its head turned west as if listening for something. You take it down carefully.'),
  },
  {
    id: 'scarab', item: t('Święty skarabeusz', 'Holy scarab'), title: t('Święty skarabeusz', 'The holy scarab'),
    giver: 'sunborn-sun-2', giverPic: 'priestess',
    ask: t('Arcykapłanka czuwa przy pustym ołtarzu. Święty skarabeusz, który co rano budził słońce, zniknął, a od tamtej pory świt przychodzi coraz później. Mówi, że skarabeusz spoczywa teraz w zatopionej świątyni Myrmidów, choć nie wie, kto go tam zaniósł.', 'The high priestess keeps vigil by an empty altar. The holy scarab that woke the sun each morning is gone, and since then dawn comes later and later. She says the scarab now rests in the Myrmids\' sunken temple, though she does not know who carried it there.'),
    waiting: t('Arcykapłanka czeka w milczeniu przy pustym ołtarzu i liczy minuty spóźnionego świtu.', 'The high priestess waits in silence by the empty altar, counting the minutes of a late dawn.'),
    thanks: t('Skarabeusz wraca na ołtarz i następnego ranka słońce wschodzi o czasie. Świątynia rozbrzmiewa śpiewem, a arcykapłanka po raz pierwszy od tygodni zasypia.', 'The scarab returns to the altar and next morning the sun rises on time. The temple rings with song, and for the first time in weeks the high priestess sleeps.'),
    finder: 'myrmids-temple-0', finderPic: 'mosaic', found: t('Mozaika opowiada o czasach przed pęknięciem: sześć ludów wokół jednego ognia. Ktoś wyłupał kamień w miejscu ognia, a pod ścianą leży złoty skarabeusz, jakby upuszczony w pośpiechu.', 'The mosaic tells of the time before the Rift: six peoples around one fire. Someone has prised out the stone where the fire was, and by the wall lies a golden scarab, as if dropped in haste.'),
  },
  {
    id: 'seed', item: t('Nasiono Świętego Drzewa', 'Seed of the Sacred Tree'), title: t('Zaginione nasiono', 'The lost seed'),
    giver: 'keepers-tree-1', giverPic: 'seedwarden',
    ask: t('Opiekun pilnuje gałęzi, z której zniknęło nasiono. Mówi, że Drzewo rodzi jedno nasiono na sto lat i że bez niego zaczyna zapominać. Nasiono zabrali uczeni Słonecznych, by badać jego moc, i nigdy go nie oddali.', 'A Keeper guards the branch whose seed has vanished. The Tree, he says, bears one seed a century, and without it it begins to forget. Sunborn scholars took the seed to study its power and never returned it.'),
    waiting: t('Strażnik nasion nie odchodzi od gałęzi. Liczy liście, które spadły od twojej ostatniej wizyty.', 'The seed warden will not leave the branch. He counts the leaves that have fallen since your last visit.'),
    thanks: t('Nasiono wraca na gałąź i Drzewo rozbłyska słabym światłem. Strażnik po raz pierwszy od miesięcy siada i mówi, że Drzewo znów pamięta twoje imię.', 'The seed returns to the branch and the Tree glows faintly. For the first time in months the warden sits down, and says the Tree remembers your name again.'),
    finder: 'sunborn-observatory-0', finderPic: 'telescope', found: t('Uczeni patrzą przez wielkie lunety w ciemną materię i zapisują każdą zmianę. Ciemność rośnie, a oni nie umieją powiedzieć dlaczego. Pod jedną z lunet leży zielone, ciepłe nasiono, wzięte do badań i zapomniane, gdy ciemność zajęła wszystkie notatki.', 'The scholars watch the dark matter through great telescopes and record every change. The darkness is growing and they cannot say why. Under one telescope lies a warm green seed, taken for study and forgotten once the darkness filled every notebook.'),
  },
  {
    id: 'tankard', item: t('Kufel Przodka', 'Ancestor\'s Tankard'), title: t('Kufel Przodka', 'The Ancestor\'s Tankard'),
    giver: 'flintborn-feast-1', giverPic: 'host', ask: t('Gospodarz hali nie może świętować bez rodowego kufla. Kufel zniknął w noc, gdy po raz pierwszy zgasł ogień w kuźni, a teraz stoi podobno w lombardzie w Stolicy Ludzi. Nikt nie wie, kto go tam zaniósł, a gospodarz przysięga, że kufel sam by nie odszedł.', 'The hall\'s host cannot feast without the family tankard. It vanished the night the forge fire first went out, and now, they say, it stands in a pawnshop in the Humans\' Capital. No one knows who carried it there, and the host swears the tankard would never have left on its own.'),
    waiting: t('Gospodarz siedzi przy pustym stole i nalewa piwo do zwykłego kubka. Nie pije, tylko patrzy, jak piana opada.', 'The host sits at an empty table pouring ale into a plain cup. He does not drink, only watches the foam settle.'),
    thanks: t('Kufel wraca na stół i hala wybucha wiwatami. Gospodarz pije pierwszy łyk i nagle milknie: piwo smakuje tak jak przed pęknięciem. Twoje imię trafia do pieśni biesiadnej.', 'The tankard returns to the table and the hall erupts in cheers. The host takes the first sip and suddenly falls silent: the ale tastes as it did before the Rift. Your name enters the feast song.'),
    finder: 'humans-capital-2', finderPic: 'pawn', found: t('Na półkach lombardu leżą rzeczy z całego świata, każda z karteczką, a na każdej ten sam dopisek: nie odebrano. Wśród nich stoi kamienny kufel z runami. Lombardzista oddaje go za opowieść, byle ktoś go wreszcie zabrał.', 'The pawnshop shelves hold things from all over the world, each with a tag, and every tag bears the same note: unclaimed. Among them stands a runed stone tankard. The pawnbroker gives it up for a story, if only someone will finally take it.'),
  },
];

/** What bringing a quest item back pays, like a hard notice-board quest. */
export const QUEST_XP = 15;
export const QUEST_GOLD = 8;

function questScenes(q: QuestRow, giverTitle: Text, finderTitle: Text): [WorldScene, WorldScene] {
  const giver: WorldScene = {
    id: q.giver, title: giverTitle, art: 'quest', ...(q.giverPic ? { pic: q.giverPic } : {}),
    stages: {
      start: {
        text: q.ask,
        options: [
          { label: t('Obiecaj pomoc', 'Promise to help'), success: { text: t(`Zadanie: ${q.title.pl}. Znajdź przedmiot i wróć tutaj.`, `Quest: ${q.title.en}. Find the item and come back here.`), next: 'waiting', quest: { start: q.id } } },
          { label: t('Nie teraz', 'Not now'), success: { text: t('Może wrócisz tu później.', 'Perhaps you will come back later.'), next: 'start' } },
        ],
      },
      waiting: {
        text: q.waiting,
        options: [
          { label: t(`Oddaj: ${q.item.pl}`, `Hand over: ${q.item.en}`), needs: q.id, success: { text: q.thanks, takes: q.id, quest: { finish: q.id }, renown: 5, xp: QUEST_XP, gold: QUEST_GOLD } },
          { label: t('Wciąż szukam', 'Still looking'), success: { text: t('Ruszasz dalej na poszukiwania.', 'You go on searching.'), next: 'waiting' } },
        ],
      },
    },
  };
  const finder: WorldScene = {
    id: q.finder, title: finderTitle, art: 'item', ...(q.finderPic ? { pic: q.finderPic } : {}),
    stages: { start: { text: q.found, options: [{ label: t(`Weź: ${q.item.pl}`, `Take: ${q.item.en}`), success: { text: t(`${q.item.pl} trafia do twojej sakwy.`, `${q.item.en} goes into your satchel.`), gives: q.id, renown: 1 } }] } },
  };
  return [giver, finder];
}

/* ------------------------------------------------------------------------------------------ */
/* Chance events on the road                                                                    */
/* ------------------------------------------------------------------------------------------ */

/** A road event: a short mystery, one test, and what happens either way (Jacob 2026-12-10, docs/styl-opowiesci.md). */
const ev = (id: string, title: Text, text: Text, attr: Attribute, act: Text, what: Text, pass: Text, fail: Text): WorldEvent => ({
  id, title, text,
  options: [
    { label: act, test: { attr, what }, success: { text: pass, renown: 1 }, failure: { text: fail } },
    { label: t('Omiń to', 'Avoid it'), success: { text: t('Wybierasz inną drogę. Przez resztę dnia masz wrażenie, że coś idzie twoim śladem.', 'You take another way. For the rest of the day you feel something is following your tracks.') } },
  ],
});

export const WORLD_EVENTS: WorldEvent[] = [
  ev('pedlar', t('Wędrowny handlarz', 'Wandering pedlar'),
    t('Na drodze stoi wóz handlarza z połamanym kołem. Handlarz siedzi obok i liczy towar, choć wóz jest pusty.', 'A pedlar\'s cart with a broken wheel stands on the road. The pedlar sits beside it counting his wares, though the cart is empty.'),
    'str', t('Pomóż podnieść wóz', 'Help lift the cart'), t('podniesienie wozu', 'lifting the cart'),
    t('Podnosicie wóz razem. Handlarz dziękuje i mówi, że jedzie na północ, bo tam podobno ktoś skupuje rzeczy, których już nikt nie pamięta. Odjeżdża, wciąż licząc.', 'You lift the cart together. The pedlar thanks you and says he is heading north, where someone is said to buy things nobody remembers any more. He drives off, still counting.'),
    t('Wóz nie drgnie. Handlarz macha ręką, że poczeka, aż ktoś inny przejdzie. Mówi, że czeka tak już od trzech dni i że nikt nie przechodzi.', 'The cart will not budge. The pedlar waves it off: he will wait for someone else to come by. He says he has been waiting three days and no one comes by.')),
  ev('storm', t('Nagła burza', 'Sudden storm'),
    t('Niebo ciemnieje w kilka chwil. Krople spadają szare i suche, jak popiół, a grzmot dochodzi z dołu, spod ziemi.', 'The sky darkens in moments. The drops fall grey and dry, like ash, and the thunder comes from below, under the ground.'),
    'wil', t('Idź mimo burzy', 'Walk through the storm'), t('przetrwanie burzy', 'weathering the storm'),
    t('Idziesz z głową w dół, aż burza przechodzi. Za tobą droga jest czysta, a przed tobą każdy kamień przykrywa cienka warstwa szarego pyłu.', 'You walk head down until the storm passes. Behind you the road is clean, and ahead every stone wears a thin coat of grey dust.'),
    t('Chowasz się pod skałą i czekasz. Gdy burza mija, twój płaszcz jest suchy, ale na dłoniach zostaje szary pył, który nie chce zejść aż do wieczora.', 'You shelter under a rock and wait. When the storm passes your cloak is dry, but grey dust stays on your hands and will not come off until evening.')),
  ev('stranger', t('Nieznajomy', 'A stranger'),
    t('Zakapturzona postać pyta o drogę do miejsca, którego nazwę znasz. Słyszysz ją co noc, we śnie.', 'A hooded figure asks the way to a place whose name you know. You hear it every night, in your sleep.'),
    'cha', t('Wypytaj nieznajomego', 'Question the stranger'), t('wyciągnięcie z niego prawdy', 'getting the truth out of them'),
    t('Nieznajomy w końcu odsłania twarz. Jest bardzo zmęczona i bardzo zwyczajna. Mówi, że idzie tam, bo ktoś go wezwał po imieniu, a nikt w jego wiosce nie zna już jego imienia.', 'The stranger at last uncovers his face. It is very tired and very ordinary. He says he is going there because someone called him by name, and no one in his village knows his name any more.'),
    t('Nieznajomy milknie i odchodzi bez słowa. Na drodze zostają tylko jedne ślady: twoje.', 'The stranger falls silent and walks off without a word. Only one set of tracks is left on the road: yours.')),
  ev('ruin', t('Stare ruiny', 'Old ruins'),
    t('Przy drodze stoją resztki budowli z czasów Utopii. Na ścianie ktoś wyrył listę imion, a ostatnie wygląda na świeże.', 'Remains of a building from Utopia\'s days stand by the road. Someone has carved a list of names on the wall, and the last one looks fresh.'),
    'int', t('Zbadaj ruiny', 'Study the ruins'), t('odczytanie napisów', 'reading the inscriptions'),
    t('Odczytujesz napis nad listą: tych, którzy poszli sprawdzić. Ostatnie imię wyryto ręką, która drżała, i przerwano w połowie.', 'You read the line above the list: those who went to look. The last name was carved by a shaking hand and broken off halfway.'),
    t('Litery są zbyt zatarte. Gdy odchodzisz, za plecami słychać stuk dłuta o kamień, równy i cierpliwy.', 'The letters are too worn. As you leave, behind you comes the tap of a chisel on stone, steady and patient.')),
  ev('tracks', t('Świeże tropy', 'Fresh tracks'),
    t('Na ścieżce widać tropy dużego zwierzęcia. Idą prosto przez krzaki i strumień, nie omijając niczego, i urywają się w pół kroku.', 'Tracks of a large animal mark the path. They go straight through bushes and stream, avoiding nothing, and stop mid-stride.'),
    'dex', t('Idź śladem', 'Follow the tracks'), t('ciche tropienie', 'quiet tracking'),
    t('Dochodzisz do miejsca, gdzie tropy się kończą. Trawa wokół jest szara i krucha, a w powietrzu wisi zapach jak po zgaszonej świecy.', 'You reach the place where the tracks end. The grass around is grey and brittle, and the air smells like a candle just put out.'),
    t('Gubisz trop w zaroślach. Wieczorem przy obozie widzisz te same ślady, świeże, krążące wokół twojego ogniska.', 'You lose the trail in the undergrowth. That evening by your camp you see the same tracks, fresh, circling your fire.')),
  ev('song', t('Pieśń w nocy', 'Song in the night'),
    t('W nocy z oddali niesie się pieśń w nieznanym języku. Melodię znasz, choć nie wiesz skąd.', 'At night a song in an unknown tongue carries from afar. You know the tune, though you cannot say from where.'),
    'wil', t('Słuchaj do końca', 'Listen to the end'), t('zrozumienie pieśni', 'understanding the song'),
    t('Słuchasz do świtu. Ostatnia zwrotka jest w twoim języku i powtarza tylko jedno: liczcie tych, którzy odeszli. Potem zapada cisza.', 'You listen until dawn. The last verse is in your own tongue and repeats one thing only: count those who left. Then silence falls.'),
    t('Zasypiasz w połowie pieśni. Rano nucisz ją bez przerwy i nie możesz przestać aż do południa.', 'You fall asleep halfway through the song. In the morning you hum it endlessly and cannot stop until noon.')),
  ev('bell', t('Dzwon bez wieży', 'A bell with no tower'),
    t('Gdzieś blisko bije dzwon, choć w okolicy nie ma wieży ani kaplicy. Liczysz uderzenia: o jedno więcej, niż powinno.', 'Somewhere close a bell tolls, though there is no tower or chapel for miles. You count the strokes: one more than there should be.'),
    'int', t('Znajdź źródło dźwięku', 'Find the sound\'s source'), t('namierzenie dzwonu', 'locating the bell'),
    t('Dźwięk prowadzi cię do studni. Na dnie, pod wodą, kołysze się mały dzwonek na sznurku, którego drugi koniec ginie w ciemności.', 'The sound leads you to a well. At the bottom, under the water, a small bell sways on a cord whose other end vanishes into the dark.'),
    t('Dźwięk dochodzi naraz ze wszystkich stron. Gdy milknie, w uszach zostaje ci dzwonienie aż do wieczora.', 'The sound comes from every side at once. When it stops, your ears ring until evening.')),
  ev('camp', t('Opuszczony obóz', 'An abandoned camp'),
    t('Przy drodze stoi obóz: ognisko jeszcze ciepłe, garnek z zupą, rozłożone posłania. Nikogo nie ma, a wszystkie buty stoją równo przy wejściu.', 'A camp stands by the road: the fire still warm, a pot of soup, bedrolls laid out. No one is there, and every pair of boots stands neatly at the entrance.'),
    'dex', t('Przeszukaj obóz cicho', 'Search the camp quietly'), t('przeszukanie bez śladów', 'searching without a trace'),
    t('W jednym z posłań znajdujesz dziennik. Ostatni wpis to tylko godzina i trzy słowa: ktoś nas woła. Zostawiasz wszystko, tak jak było.', 'In one bedroll you find a diary. The last entry is only an hour and three words: someone is calling. You leave everything as it was.'),
    t('Potrącasz garnek. W ciszy, która zapada potem, masz wrażenie, że ktoś za namiotem wstrzymuje oddech.', 'You knock the pot. In the silence that follows you feel that someone behind the tent is holding their breath.')),
  ev('crossroads', t('Rozstaje', 'The crossroads'),
    t('Na rozstajach stoi drogowskaz, ale wszystkie ramiona pokazują w tę samą stronę: w głąb pęknięcia.', 'A signpost stands at the crossroads, but every arm points the same way: into the Rift.'),
    'wil', t('Nie ulegaj', 'Resist it'), t('utrzymanie własnej drogi', 'keeping to your own way'),
    t('Odwracasz się od drogowskazu i idziesz swoją drogą. Po kilku krokach słyszysz za sobą skrzypnięcie: ramiona wracają na swoje miejsca, jakby nic się nie stało.', 'You turn from the signpost and go your own way. A few steps on you hear a creak behind you: the arms swing back into place as if nothing happened.'),
    t('Idziesz za drogowskazem przez pół godziny, zanim się orientujesz. Wracasz, a nogi bolą cię od drogi, której nie pamiętasz.', 'You follow the signpost for half an hour before you notice. You come back, legs aching from a road you do not remember.')),
  ev('mirror', t('Kałuża', 'The puddle'),
    t('W kałuży na drodze odbija się niebo, ale inne niż nad tobą: jasne i bez pęknięcia.', 'A puddle on the road reflects the sky, but not the one above you: clear and without the Rift.'),
    'int', t('Przyjrzyj się odbiciu', 'Study the reflection'), t('zrozumienie, co widzisz', 'understanding what you see'),
    t('Patrzysz dość długo, by zobaczyć w odbiciu ptaka lecącego na południe. Nad tobą żaden ptak nie leci. Gdy podnosisz głowę, kałuża paruje do sucha.', 'You look long enough to see a bird in the reflection flying south. No bird flies above you. When you raise your head the puddle steams dry.'),
    t('Dotykasz tafli i odbicie pęka jak lód. Pod spodem jest zwykłe błoto, a w nim odcisk dłoni, mniejszej niż twoja.', 'You touch the surface and the reflection cracks like ice. Underneath is ordinary mud, and in it the print of a hand smaller than yours.')),
];

/** The chance of a road event on arrival at a location. */
export const WORLD_EVENT_CHANCE = 0.35;

/* ------------------------------------------------------------------------------------------ */
/* Built tables                                                                                 */
/* ------------------------------------------------------------------------------------------ */

export const WORLD_TERRITORIES: RaceId[] = ['nomads', 'myrmids', 'humans', 'sunborn', 'keepers', 'flintborn'];

export const WORLD_LOCATIONS: Record<string, WorldLocation> = {};
export const WORLD_SCENES: Record<string, WorldScene> = {};
/** Location → the locations a hero can walk to in one round. */
export const WORLD_ROADS: Record<string, string[]> = {};
export const WORLD_QUESTS: Record<string, WorldQuest> = {};
export const WORLD_ITEMS: Record<string, WorldItem> = {};

for (const race of WORLD_TERRITORIES) {
  LOCS[race].forEach(([key, pl, en, deg, share], i) => {
    const id = `${race}-${key}`;
    const scenes = SCENES[race][key]!.map((row, n) => {
      const sid = `${id}-${n}`;
      WORLD_SCENES[sid] = placeholderScene(sid, row);
      return sid;
    }) as [string, string, string];
    WORLD_LOCATIONS[id] = { id, territory: race, name: t(pl, en), deg, share, scenes, art: key, ...(i === 0 ? { home: true } : {}) };
    WORLD_ROADS[id] = [];
  });
  for (const [a, b] of ROADS[race]) {
    WORLD_ROADS[`${race}-${a}`]!.push(`${race}-${b}`);
    WORLD_ROADS[`${race}-${b}`]!.push(`${race}-${a}`);
  }
}
for (const q of QUEST_ROWS) {
  const [giver, finder] = questScenes(q, WORLD_SCENES[q.giver]!.title, WORLD_SCENES[q.finder]!.title);
  WORLD_SCENES[q.giver] = giver;
  WORLD_SCENES[q.finder] = finder;
  WORLD_ITEMS[q.id] = { id: q.id, name: q.item };
  WORLD_QUESTS[q.id] = { id: q.id, title: q.title, item: q.id, giver: q.giver, finder: q.finder };
}

/** The locations of a territory, its main settlement first. */
export const territoryLocations = (race: RaceId): WorldLocation[] => Object.values(WORLD_LOCATIONS).filter((l) => l.territory === race);
export const homeLocation = (race: RaceId): WorldLocation => territoryLocations(race).find((l) => l.home)!;
