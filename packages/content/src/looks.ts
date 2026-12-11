import type { RaceId, Text } from './types';

/** How a hero looks: one of a few heads, torsos and legs, drawn to fit the hero's race. */
export interface HeroLook {
  /** 'f' for a heroine; heroes made before the choice existed (and without it) are men. */
  sex?: HeroSex;
  head: number;
  torso: number;
  legs: number;
  /** Colours picked by the player (#rrggbb); without them the race's own colours are used. */
  skin?: string;
  hair?: string;
  cloth?: string;
  /** Trousers, kilt or leg wraps. */
  legwear?: string;
  /** A mark on the face (scar, eye patch, war paint, freckles, rune): index into FACE_MARKS; 0 or none = clean face. */
  face?: number;
  /** Colour of the paint or rune where the chosen mark has one. */
  mark?: string;
  /** Something worn over the clothes (scarf, cape, bandolier, pack, fur mantle): index into ACCESSORIES. */
  acc?: number;
  /** Colour of the accessory where it has one. */
  accent?: string;
  /** Eye colour. */
  eye?: string;
}
export type HeroSex = 'm' | 'f';
export const isFemale = (look?: { sex?: HeroSex } | null) => look?.sex === 'f';
export const LOOK_OPTIONS = 5;
/** Heads come in seven styles per race; torsos and legs in five. */
export const HEAD_OPTIONS = 7;
export const LOOK_COLOURS = ['skin', 'hair', 'cloth', 'legwear', 'mark', 'accent', 'eye'] as const;

/** Face marks every race can wear. `colour` is the default colour of paint or rune (none: the mark has no colour to pick). */
export const FACE_MARKS: { name: Text; colour?: string }[] = [
  { name: { pl: 'Czysta twarz', en: 'Clean face' } },
  { name: { pl: 'Blizna przez oko', en: 'Scar across the eye' } },
  { name: { pl: 'Opaska na oku', en: 'Eye patch' } },
  { name: { pl: 'Barwy wojenne', en: 'War paint' }, colour: '#c0392b' },
  { name: { pl: 'Piegi', en: 'Freckles' } },
  { name: { pl: 'Świecąca runa', en: 'Glowing rune' }, colour: '#7af0ff' },
];
/** Worn things drawn over the clothes. `colour` is the default colour of the cloth or fur (none: nothing to pick). */
export const ACCESSORIES: { name: Text; colour?: string }[] = [
  { name: { pl: 'Brak', en: 'None' } },
  { name: { pl: 'Szalik', en: 'Scarf' }, colour: '#b8402f' },
  { name: { pl: 'Peleryna', en: 'Cape' }, colour: '#6a2a3a' },
  { name: { pl: 'Pas z sakwami', en: 'Pouch bandolier' } },
  { name: { pl: 'Plecak ze zwiniętym kocem', en: 'Pack and bedroll' } },
  { name: { pl: 'Futrzany kołnierz', en: 'Fur mantle' }, colour: '#a89880' },
];
export const FACE_OPTIONS = FACE_MARKS.length;
export const ACC_OPTIONS = ACCESSORIES.length;
/** Colours for war paint, runes and the eyes. */
export const MARK_COLOURS = ['#c0392b', '#7af0ff', '#e8e8f0', '#e2b23a', '#b080ff', '#3a6ad0', '#4a9a3a', '#1a1410'];
export const EYE_COLOURS = ['#17141d', '#3a6ad0', '#4a9a3a', '#c98a1a', '#b03a2a', '#b080ff', '#7af0ff', '#e8e8f0'];
/** Colours for scarves, capes and fur. */
export const ACCENT_COLOURS = ['#b8402f', '#6a2a3a', '#2f5d7c', '#3f6b3a', '#d8b040', '#5a3a7a', '#3a3a48', '#e8e0d0', '#a89880', '#5a3a1a'];

/** Skin tones offered for each race: the first is the race's own. */
export const SKIN_TONES: Record<RaceId, string[]> = {
  humans: ['#e8b796', '#f3d2b4', '#c98e62', '#9a6440', '#6a4028'],
  nomads: ['#d9a066', '#ecc08a', '#b8804a', '#8e5a30', '#6a4024'],
  myrmids: ['#5fb3b3', '#6ac0a0', '#5a9ad0', '#9ab8d0', '#4a8a7a'],
  sunborn: ['#c98a3a', '#dcac68', '#a86a2a', '#9a9a4a', '#b07850'],
  keepers: ['#b8e0a0', '#a8d0e8', '#ded6a8', '#8ac890', '#cdb0e8'],
  flintborn: ['#8a8f98', '#a69686', '#6a7080', '#b4aea6', '#7e6e8e'],
};
/** Colours for hair, fur, headwear, crests and the like: whatever the chosen head has to colour. */
export const HAIR_COLOURS = ['#1a1410', '#5a3a1a', '#9a6a32', '#e0c070', '#e8e8f0', '#b03a2a', '#e87aa8', '#4a9a3a', '#3a6ad0', '#7af0ff'];
/** Colours for the hero's clothes. */
export const CLOTH_COLOURS = ['#7a3b3b', '#c0502a', '#d8b040', '#3f6b3a', '#2a7a7a', '#2f5d7c', '#5a3a7a', '#3a3a48', '#e8e0d0', '#8a6f3e'];
/** Colours for trousers and kilts. */
export const LEGWEAR_COLOURS = ['#4a3a2e', '#2e2e36', '#6a6a72', '#3a4a6a', '#3f5a3a', '#7a3030', '#8a6a40', '#d8ccb0'];
export const DEFAULT_LOOK: HeroLook = { head: 0, torso: 0, legs: 0 };

/** Names of the look options shown while creating a hero, per race. */
export const LOOK_NAMES: Record<RaceId, Record<'head' | 'torso' | 'legs', Text[]>> = {
  nomads: {
    head: [{ pl: 'Futrzany kaptur', en: 'Fur hood' }, { pl: 'Warkocze', en: 'Braids' }, { pl: 'Opaska zwiadowcy', en: "Scout's headband" }, { pl: 'Czub wojownika', en: "Warrior's topknot" }, { pl: 'Wilcza skóra', en: 'Wolf pelt' }, { pl: 'Pióropusz', en: 'Feather headband' }, { pl: 'Warkocz z boku', en: 'Side braid' }],
    torso: [{ pl: 'Kurtka ze skór', en: 'Hide jacket' }, { pl: 'Płaszcz stepowy', en: 'Steppe cloak' }, { pl: 'Kamizelka z kłami', en: 'Fang vest' }, { pl: 'Szata z pasem', en: 'Belted robe' }, { pl: 'Skórzana kamizelka', en: 'Leather vest' }],
    legs: [{ pl: 'Futrzane buty', en: 'Fur boots' }, { pl: 'Owijacze', en: 'Wraps' }, { pl: 'Wysokie buty', en: 'Tall boots' }, { pl: 'Kilt', en: 'Kilt' }, { pl: 'Spodnie z nakolannikami', en: 'Trousers with knee pads' }],
  },
  myrmids: {
    head: [{ pl: 'Płetwa grzbietowa', en: 'Dorsal fin' }, { pl: 'Wąsy suma', en: 'Catfish barbels' }, { pl: 'Koral we włosach', en: 'Coral crest' }, { pl: 'Latarnia głębin', en: 'Deep-sea lure' }, { pl: 'Skrzela i falbany', en: 'Gills and frills' }, { pl: 'Muszla na głowie', en: 'Shell crown' }, { pl: 'Macki', en: 'Tentacle hair' }],
    torso: [{ pl: 'Łuski', en: 'Scales' }, { pl: 'Sieć rybacka', en: 'Fishing net' }, { pl: 'Pancerz z muszli', en: 'Shell armour' }, { pl: 'Szata z pasem', en: 'Belted robe' }, { pl: 'Skórzana kamizelka', en: 'Leather vest' }],
    legs: [{ pl: 'Płetwy', en: 'Flippers' }, { pl: 'Bose stopy', en: 'Bare feet' }, { pl: 'Owinięte wodorostem', en: 'Kelp wraps' }, { pl: 'Kilt', en: 'Kilt' }, { pl: 'Spodnie z nakolannikami', en: 'Trousers with knee pads' }],
  },
  humans: {
    head: [{ pl: 'Krótkie włosy', en: 'Short hair' }, { pl: 'Długie włosy', en: 'Long hair' }, { pl: 'Kapelusz', en: 'Hat' }, { pl: 'Łysy z brodą', en: 'Bald and bearded' }, { pl: 'Kaptur', en: 'Hood' }, { pl: 'Czapka z piórem', en: 'Feathered cap' }, { pl: 'Rozwichrzone loki', en: 'Wild curls' }],
    torso: [{ pl: 'Tunika', en: 'Tunic' }, { pl: 'Kolczuga', en: 'Mail shirt' }, { pl: 'Płaszcz mieszczanina', en: "Burgher's coat" }, { pl: 'Szata z pasem', en: 'Belted robe' }, { pl: 'Skórzana kamizelka', en: 'Leather vest' }],
    legs: [{ pl: 'Buty podróżne', en: 'Travel boots' }, { pl: 'Nagolenniki', en: 'Greaves' }, { pl: 'Sandały', en: 'Sandals' }, { pl: 'Kilt', en: 'Kilt' }, { pl: 'Spodnie z nakolannikami', en: 'Trousers with knee pads' }],
  },
  sunborn: {
    head: [{ pl: 'Szakal', en: 'Jackal' }, { pl: 'Jaszczur', en: 'Lizard' }, { pl: 'Szakal w nemesie', en: 'Jackal in a headdress' }, { pl: 'Sokół', en: 'Falcon' }, { pl: 'Kobra', en: 'Cobra' }, { pl: 'Szakal w diademie', en: 'Jackal in a diadem' }, { pl: 'Ibis', en: 'Ibis' }],
    torso: [{ pl: 'Szata kapłańska', en: 'Priestly robe' }, { pl: 'Złoty napierśnik', en: 'Gold breastplate' }, { pl: 'Przepaska pustynna', en: 'Desert wrap' }, { pl: 'Szata z pasem', en: 'Belted robe' }, { pl: 'Skórzana kamizelka', en: 'Leather vest' }],
    legs: [{ pl: 'Sandały', en: 'Sandals' }, { pl: 'Ogon jaszczura', en: 'Lizard tail' }, { pl: 'Owijacze', en: 'Wraps' }, { pl: 'Kilt', en: 'Kilt' }, { pl: 'Spodnie z nakolannikami', en: 'Trousers with knee pads' }],
  },
  keepers: {
    head: [{ pl: 'Poroże', en: 'Antlers' }, { pl: 'Wieniec z liści', en: 'Leaf crown' }, { pl: 'Kaptur z mchu', en: 'Moss hood' }, { pl: 'Kapelusz grzyba', en: 'Mushroom cap' }, { pl: 'Wianek kwiatów', en: 'Flower wreath' }, { pl: 'Korona z cierni', en: 'Thorn crown' }, { pl: 'Wielki liść', en: 'Great leaf' }],
    torso: [{ pl: 'Kora', en: 'Bark' }, { pl: 'Płaszcz z liści', en: 'Leaf cloak' }, { pl: 'Pnącza', en: 'Vines' }, { pl: 'Szata z pasem', en: 'Belted robe' }, { pl: 'Skórzana kamizelka', en: 'Leather vest' }],
    legs: [{ pl: 'Korzenie', en: 'Roots' }, { pl: 'Bose stopy', en: 'Bare feet' }, { pl: 'Kopyta', en: 'Hooves' }, { pl: 'Kilt', en: 'Kilt' }, { pl: 'Spodnie z nakolannikami', en: 'Trousers with knee pads' }],
  },
  flintborn: {
    head: [{ pl: 'Kamienne czoło', en: 'Stone brow' }, { pl: 'Hełm górnika', en: "Miner's helmet" }, { pl: 'Kryształowa korona', en: 'Crystal crown' }, { pl: 'Kamienna broda', en: 'Stone beard' }, { pl: 'Rogi i kryształ', en: 'Horns and crystal' }, { pl: 'Kryształowa grzywa', en: 'Crystal mane' }, { pl: 'Hełm kowala z okularami', en: 'Goggled smith helmet' }],
    torso: [{ pl: 'Skórzany fartuch', en: 'Leather apron' }, { pl: 'Kamienne płyty', en: 'Stone plates' }, { pl: 'Pas z narzędziami', en: 'Tool belt' }, { pl: 'Szata z pasem', en: 'Belted robe' }, { pl: 'Skórzana kamizelka', en: 'Leather vest' }],
    legs: [{ pl: 'Ciężkie buty', en: 'Heavy boots' }, { pl: 'Kamienne stopy', en: 'Stone feet' }, { pl: 'Okute buty', en: 'Iron-shod boots' }, { pl: 'Kilt', en: 'Kilt' }, { pl: 'Spodnie z nakolannikami', en: 'Trousers with knee pads' }],
  },
};

/** A heroine's own head options where the man's one would not fit her (a beard). */
export const LOOK_NAMES_F: Partial<Record<RaceId, Partial<Record<'head' | 'torso' | 'legs', Record<number, Text>>>>> = {
  humans: { head: { 0: { pl: 'Kucyk', en: 'Ponytail' }, 3: { pl: 'Kok', en: 'Bun' } } },
  flintborn: { head: { 3: { pl: 'Kamienne warkocze', en: 'Stone braids' } } },
};

/** The name of a look option, the heroine's own where she has one. */
export function lookName(race: RaceId, part: 'head' | 'torso' | 'legs', option: number, sex?: HeroSex): Text {
  return (sex === 'f' ? LOOK_NAMES_F[race]?.[part]?.[option] : undefined) ?? LOOK_NAMES[race][part][option]!;
}

/** A colour scheme for the hero's dice. */
export interface DiceStyle {
  id: string;
  name: Text;
  /** Two colours for a gradient (the same twice for a plain die) and the colour of the pips and numbers. */
  from: string;
  to: string;
  ink: string;
}

export const DICE_STYLES: DiceStyle[] = [
  { id: 'bone', name: { pl: 'Kość', en: 'Bone' }, from: '#f4ecd8', to: '#d9cbaa', ink: '#2a2016' },
  { id: 'obsidian', name: { pl: 'Obsydian', en: 'Obsidian' }, from: '#2b2b35', to: '#0b0b10', ink: '#f4f2ff' },
  { id: 'ruby', name: { pl: 'Rubin', en: 'Ruby' }, from: '#ff5a6e', to: '#8a0f2a', ink: '#fff4f4' },
  { id: 'sapphire', name: { pl: 'Szafir', en: 'Sapphire' }, from: '#5ab4ff', to: '#1a3a8a', ink: '#f0f8ff' },
  { id: 'emerald', name: { pl: 'Szmaragd', en: 'Emerald' }, from: '#5ee0a0', to: '#0f6a44', ink: '#f0fff6' },
  { id: 'gold', name: { pl: 'Złoto', en: 'Gold' }, from: '#ffe27a', to: '#b07a12', ink: '#2a1a00' },
  { id: 'amethyst', name: { pl: 'Ametyst', en: 'Amethyst' }, from: '#c9a0ff', to: '#5a2a9a', ink: '#fff' },
  { id: 'void', name: { pl: 'Pustka', en: 'Void' }, from: '#8f7bff', to: '#1a0a3a', ink: '#e8e0ff' },
  { id: 'ember', name: { pl: 'Żar', en: 'Ember' }, from: '#ffb347', to: '#c2261a', ink: '#fff8e8' },
  { id: 'sea', name: { pl: 'Morska toń', en: 'Deep sea' }, from: '#7af0e0', to: '#0a4a6a', ink: '#f0ffff' },
  { id: 'frost', name: { pl: 'Szron', en: 'Frost' }, from: '#ffffff', to: '#9ec8e8', ink: '#123' },
  { id: 'jade', name: { pl: 'Jadeit', en: 'Jade' }, from: '#b8e8a0', to: '#3a7a3a', ink: '#0a200a' },
];
export const DICE_STYLE_IDS = DICE_STYLES.map((d) => d.id);

/** The style chosen for each kind of die. */
export interface DiceLook {
  d6: string;
  d10: string;
  d100: string;
  /** How the dice are finished: matte, polished, pearl or metal. */
  finish?: DiceFinish;
  /** What is cut into them: plain numbers, gold-inked numbers, runes on the sides, or a filigree edge. */
  engrave?: DiceEngraving;
  /** The box the dice are thrown into. */
  box?: string;
}

export type DiceFinish = 'matte' | 'gloss' | 'pearl' | 'metal';
export type DiceEngraving = 'plain' | 'inked' | 'runes' | 'filigree';
export const DICE_FINISHES: { id: DiceFinish; name: Text }[] = [
  { id: 'gloss', name: { pl: 'Połysk', en: 'Polished' } },
  { id: 'matte', name: { pl: 'Mat', en: 'Matte' } },
  { id: 'pearl', name: { pl: 'Perłowe', en: 'Pearl' } },
  { id: 'metal', name: { pl: 'Metaliczne', en: 'Metal' } },
];
export const DICE_ENGRAVINGS: { id: DiceEngraving; name: Text }[] = [
  { id: 'plain', name: { pl: 'Zwykłe cyfry', en: 'Plain numbers' } },
  { id: 'inked', name: { pl: 'Złocone żłobienia', en: 'Gold-inked engraving' } },
  { id: 'runes', name: { pl: 'Runy na ściankach', en: 'Runes on the sides' } },
  { id: 'filigree', name: { pl: 'Filigranowe krawędzie', en: 'Filigree edges' } },
];
/** Dice boxes: a frame of wood, leather, stone or crystal around a lining of felt or velvet. */
export const DICE_BOXES: { id: string; name: Text }[] = [
  { id: 'oak', name: { pl: 'Dębowa skrzynka, zielone sukno', en: 'Oak box, green baize' } },
  { id: 'ebony', name: { pl: 'Heban i srebro, karmazynowy aksamit', en: 'Ebony and silver, crimson velvet' } },
  { id: 'leather', name: { pl: 'Skóra podróżnika, granatowy filc', en: "Traveller's leather, navy felt" } },
  { id: 'stone', name: { pl: 'Kamień z Rozłamu, fioletowy aksamit', en: 'Rift stone, violet velvet' } },
  { id: 'bone', name: { pl: 'Kość i miedź, piaskowe płótno', en: 'Bone and copper, sand linen' } },
];
export const DEFAULT_DICE: DiceLook = { d6: 'bone', d10: 'obsidian', d100: 'void' };
