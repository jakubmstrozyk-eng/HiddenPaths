import type { Attribute, Text } from './types';

/** Where a blow lands. The d6 hit location table maps onto these four armour slots. */
export type ArmourSlot = 'head' | 'arms' | 'torso' | 'legs';
export const HIT_LOCATIONS: ArmourSlot[] = ['head', 'arms', 'arms', 'torso', 'legs', 'legs'];

/** Kinds of foes, used by bonuses such as "+10 Combat against Beasts". */
export type EnemyKind = 'beast' | 'demon' | 'thug' | 'wraith' | 'human';

/** A lasting bonus an item gives while it is carried or worn. */
export interface ItemBonus {
  /** A base attribute, every attribute, initiative in combat, or damage dealt. */
  target: Attribute | 'all' | 'initiative' | 'damage';
  amount: number;
  /** Only against this kind of foe (combat) or race (talking). */
  vs?: EnemyKind | 'sunborn';
}

interface BaseItem {
  id: string;
  name: Text;
  /** Merchant prices in gold. `buy` is what a trader pays for it. */
  sell: number;
  buy: number;
  rare: boolean;
  /** Sold only in a city. */
  cityOnly?: boolean;
  bonuses?: ItemBonus[];
  /** A one-of-a-kind relic: each hero finds it once, and it is never sold in a shop (Jacob, 2026-12-09). */
  unique?: boolean;
  /** The special effect of a relic, on top of its bonuses. */
  perk?: Perk;
}

/** Once-per-game and lasting effects of the relics. */
export type Perk = 'retry' | 'headshot' | 'huntFood' | 'steady';

export interface WeaponItem extends BaseItem {
  kind: 'weapon';
  /** Damage on top of the wielder's Strength step S (Strength / 10, rounded down). */
  power: number;
  ranged: boolean;
  /** Crossbows reload for a combat turn and allow one shot per turn. */
  reload?: boolean;
  /** "Penetrating": a damage die of 3 or less is rolled again. */
  penetrating?: boolean;
}

export interface ArmourItem extends BaseItem {
  kind: 'armour';
  covers: ArmourSlot[];
  value: number;
}

export interface ShieldItem extends BaseItem {
  kind: 'shield';
  /** Added to the Combat test when parrying. */
  parry: number;
}

export interface PotionItem extends BaseItem {
  kind: 'potion';
  heal?: number;
  effect?: { target: Attribute | 'all' | 'speed' | 'stamina'; amount: number; rounds: number };
  /** More timed effects at once (the Elder's Potion of Might). */
  effects?: { target: Attribute | 'all' | 'speed' | 'stamina'; amount: number; rounds: number }[];
  /** Made by a hero, never sold in a shop. */
  crafted?: boolean;
  /** Ends every ill: poison, bleeding, rot and the like (the Elder's Potion of Life). */
  cureAll?: boolean;
}

/** Where a piece of jewelry is worn; each place holds only so many (Jacob, 2026-12-04). */
export type JewelrySlot = 'ring' | 'amulet' | 'earring' | 'talisman';
export const JEWELRY_SLOTS: JewelrySlot[] = ['ring', 'amulet', 'earring', 'talisman'];
/** How many pieces fit at once: two rings, one amulet, one pair of earrings, two talismans. */
export const JEWELRY_LIMIT: Record<JewelrySlot, number> = { ring: 2, amulet: 1, earring: 1, talisman: 2 };

/** A trinket works only while worn. Without a slot it is just a trophy for a merchant. */
export interface TrinketItem extends BaseItem {
  kind: 'trinket';
  slot?: JewelrySlot;
}

/** A book is read with an Intelligence test once a round; 3 good readings teach its lesson. */
export interface BookItem extends BaseItem {
  kind: 'book';
  teaches: { target: Attribute | 'mine'; amount: number }[];
}

/** Spells on the Mystic's scrolls, from the "Mistyk" table. */
export type Spell = 'fire' | 'teleport' | 'heal' | 'renewal' | 'lightning';

/** A magic scroll from a city's Mystic: read once, then gone. One scroll a round. */
export interface ScrollItem extends BaseItem {
  kind: 'scroll';
  spell: Spell;
  /** Attack scrolls: power on top of the reader's Strength step S. */
  power?: number;
  /** What the scroll does, for its button. */
  effect: Text;
}

export type Item = WeaponItem | ArmourItem | ShieldItem | PotionItem | TrinketItem | BookItem | ScrollItem;

/** Good readings needed to learn a book. */
export const BOOK_READINGS = 3;

const t = (pl: string, en: string): Text => ({ pl, en });

const weapon = (id: string, name: Text, power: number, sell: number, extra: Partial<WeaponItem> = {}): WeaponItem => ({
  id, name, kind: 'weapon', power, ranged: false, sell, buy: sell / 2, rare: false, ...extra,
});

const armour = (tier: 'leather' | 'iron' | 'plate', slot: ArmourSlot, value: number, sell: number): ArmourItem => {
  const names: Record<ArmourSlot, Text> = {
    head: t('Czapa', 'Cap'), arms: t('Naramienniki', 'Pauldrons'), torso: t('Kurta', 'Jerkin'), legs: t('Nagolenniki', 'Greaves'),
  };
  const tiers = { leather: t('skórzana', 'Leather'), iron: t('żelazna', 'Iron'), plate: t('płytowa', 'Plate') };
  return {
    id: `${tier}-${slot}`, kind: 'armour', covers: [slot], value, sell, buy: sell / 2, rare: false,
    cityOnly: tier !== 'leather',
    name: { pl: `${names[slot].pl} ${tiers[tier].pl}`, en: `${tiers[tier].en} ${names[slot].en.toLowerCase()}` },
  };
};

const list: Item[] = [
  // Quartermaster weapons.
  weapon('dagger', t('Sztylet', 'Dagger'), -2, 1),
  weapon('shortSword', t('Krótki miecz', 'Short sword'), -1, 2),
  weapon('oneHanded', t('Miecz', 'Sword'), 0, 4),
  weapon('twoHanded', t('Broń dwuręczna', 'Two-handed axe'), 1, 8),
  weapon('bow', t('Łuk', 'Bow'), 0, 3, { ranged: true }),
  weapon('longBow', t('Długi łuk', 'Longbow'), 1, 6, { ranged: true }),
  weapon('crossbow', t('Kusza', 'Crossbow'), 2, 10, { ranged: true, reload: true }),
  // Profession weapons: each hero starts with the weapon of their calling (Jacob, 2026-11-30).
  // The Trapper's own longbow: S+0 like every starting weapon, while the shop's longbow stays S+1 (Jacob, 2026-11-30).
  weapon('trapperLongBow', t('Długi łuk', 'Longbow'), 0, 3, { ranged: true, rare: true }),
  weapon('staff', t('Kostur', 'Staff'), 0, 4),
  weapon('trident', t('Trójząb', 'Trident'), 0, 4),
  weapon('twinDaggers', t('Para sztyletów', 'Twin daggers'), 0, 4),
  weapon('spear', t('Włócznia', 'Spear'), 0, 4),
  weapon('warHammer', t('Młot bojowy', 'War hammer'), 0, 4),
  weapon('handAxe', t('Topór', 'Axe'), 0, 4),
  weapon('minotaurAxe', t('Topór minotaura', "Minotaur's axe"), 0, 12, { penetrating: true, rare: true }),
  // New city goods (Jacob, 2026-12-09): more weapons, armour and jewelry, all sold only in a city.
  weapon('huntingSpear', t('Włócznia myśliwska', 'Hunting spear'), 0, 3, { ranged: true, cityOnly: true }),
  weapon('greatSword', t('Miecz oburęczny', 'Greatsword'), 2, 12, { cityOnly: true }),
  weapon('club', t('Maczuga', 'Club'), 1, 5, { cityOnly: true, bonuses: [{ target: 'damage', amount: 2, vs: 'human' }] }),
  weapon('warScythe', t('Kosa bojowa', 'War scythe'), 1, 9, { cityOnly: true, penetrating: true }),
  weapon('sling', t('Proca', 'Sling'), 0, 1, { ranged: true, cityOnly: true }),
  weapon('silverBlade', t('Srebrne ostrze', 'Silver blade'), 0, 10, { cityOnly: true, bonuses: [{ target: 'damage', amount: 2, vs: 'wraith' }, { target: 'damage', amount: 2, vs: 'demon' }] }),
  { id: 'hornedHelm', kind: 'armour', name: t('Hełm z rogami', 'Horned helm'), covers: ['head'], value: 1, sell: 6, buy: 3, rare: false, cityOnly: true, bonuses: [{ target: 'cha', amount: 5 }] },
  { id: 'mailCoif', kind: 'armour', name: t('Kolczy kaptur', 'Mail coif'), covers: ['head'], value: 2, sell: 8, buy: 4, rare: false, cityOnly: true },
  { id: 'mailGloves', kind: 'armour', name: t('Rękawice kolcze', 'Mail gloves'), covers: ['arms'], value: 2, sell: 7, buy: 3.5, rare: false, cityOnly: true },
  { id: 'travelCloak', kind: 'armour', name: t('Płaszcz podróżny', 'Travelling cloak'), covers: ['torso'], value: 1, sell: 6, buy: 3, rare: false, cityOnly: true, bonuses: [{ target: 'initiative', amount: 5 }] },
  { id: 'ringStrength', kind: 'trinket', slot: 'ring', name: t('Pierścień siły', 'Ring of strength'), sell: 10, buy: 5, rare: false, cityOnly: true, bonuses: [{ target: 'str', amount: 5 }] },
  { id: 'ringDexterity', kind: 'trinket', slot: 'ring', name: t('Pierścień zręczności', 'Ring of dexterity'), sell: 10, buy: 5, rare: false, cityOnly: true, bonuses: [{ target: 'dex', amount: 5 }] },
  { id: 'ringWill', kind: 'trinket', slot: 'ring', name: t('Pierścień woli', 'Ring of will'), sell: 10, buy: 5, rare: false, cityOnly: true, bonuses: [{ target: 'wil', amount: 5 }] },
  { id: 'hunterEarrings', kind: 'trinket', slot: 'earring', name: t('Kolczyki łowcy', "Hunter's earrings"), sell: 12, buy: 6, rare: false, cityOnly: true, bonuses: [{ target: 'dex', amount: 5 }] },
  { id: 'fangAmulet', kind: 'trinket', slot: 'amulet', name: t('Amulet z kłów', 'Fang amulet'), sell: 12, buy: 6, rare: false, cityOnly: true, bonuses: [{ target: 'com', amount: 5, vs: 'beast' }] },
  { id: 'wandererTalisman', kind: 'trinket', slot: 'talisman', name: t('Talizman wędrowca', "Wanderer's talisman"), sell: 20, buy: 10, rare: false, cityOnly: true, bonuses: [{ target: 'all', amount: 3 }] },
  { id: 'fireStone', kind: 'trinket', slot: 'talisman', name: t('Kamień ognisty', 'Fire stone'), sell: 20, buy: 10, rare: false, cityOnly: true, bonuses: [{ target: 'str', amount: 5 }, { target: 'damage', amount: 2 }] },
  // Relics (Jacob, 2026-12-09): one of a kind for each hero, found in the dungeon vaults, never sold.
  weapon('firstBloodBlade', t('Ostrze Pierwszej Krwi', 'Blade of First Blood'), 1, 25, { rare: true, unique: true, bonuses: [{ target: 'damage', amount: 2 }] }),
  weapon('silenceHammer', t('Młot Kowala Ciszy', "Silence Smith's Hammer"), 2, 25, { rare: true, unique: true, penetrating: true }),
  { id: 'thresholdPlate', kind: 'armour', name: t('Napierśnik Strażnika Progu', "Threshold Guardian's Cuirass"), covers: ['torso'], value: 3, sell: 25, buy: 12, rare: true, unique: true, bonuses: [{ target: 'wil', amount: 10, vs: 'demon' }] },
  { id: 'leszyHorns', kind: 'armour', name: t('Rogi Leszego', "Leszy's Horns"), covers: ['head'], value: 3, sell: 25, buy: 12, rare: true, unique: true, bonuses: [{ target: 'com', amount: 10, vs: 'beast' }] },
  { id: 'wandererNecklace', kind: 'trinket', slot: 'amulet', name: t('Naszyjnik Wędrowca', "Wanderer's Necklace"), sell: 25, buy: 12, rare: true, unique: true, bonuses: [{ target: 'all', amount: 3 }] },
  { id: 'memoryRing', kind: 'trinket', slot: 'ring', name: t('Pierścień Pamięci', 'Ring of Memory'), sell: 25, buy: 12, rare: true, unique: true, bonuses: [{ target: 'int', amount: 10 }, { target: 'wil', amount: 5 }] },
  { id: 'wellChalice', kind: 'trinket', slot: 'talisman', name: t('Czara Źródła', "Spring's Chalice"), sell: 25, buy: 12, rare: true, unique: true, bonuses: [{ target: 'wil', amount: 15 }] },
  { id: 'stormMirror', kind: 'trinket', slot: 'talisman', name: t('Zwierciadło Burzy', 'Storm Mirror'), sell: 25, buy: 12, rare: true, unique: true, bonuses: [{ target: 'all', amount: 10, vs: 'wraith' }] },
  { id: 'fortuneCoin', kind: 'trinket', slot: 'talisman', name: t('Moneta Szczęśliwego Trafu', 'Coin of Fortune'), sell: 25, buy: 12, rare: true, unique: true, perk: 'retry' },
  { id: 'hunterEye', kind: 'trinket', slot: 'amulet', name: t('Oko Łowcy', "Hunter's Eye"), sell: 25, buy: 12, rare: true, unique: true, perk: 'headshot' },
  { id: 'hunterBag', kind: 'trinket', slot: 'talisman', name: t('Torba Myśliwego', "Hunter's Bag"), sell: 25, buy: 12, rare: true, unique: true, perk: 'huntFood' },
  { id: 'wandererBoots', kind: 'armour', name: t('Buty Wiecznego Wędrowca', "Eternal Wanderer's Boots"), covers: ['legs'], value: 2, sell: 25, buy: 12, rare: true, unique: true, perk: 'steady' },
  // Quartermaster armour.
  armour('leather', 'head', 1, 5), armour('leather', 'arms', 1, 3), armour('leather', 'torso', 1, 5), armour('leather', 'legs', 1, 3),
  armour('iron', 'head', 3, 10), armour('iron', 'arms', 3, 5), armour('iron', 'torso', 3, 10), armour('iron', 'legs', 3, 5),
  armour('plate', 'head', 5, 20), armour('plate', 'arms', 5, 10), armour('plate', 'torso', 5, 20), armour('plate', 'legs', 5, 10),
  { id: 'shield', kind: 'shield', name: t('Tarcza', 'Shield'), parry: 15, sell: 5, buy: 2.5, rare: false },
  // Event armour.
  { id: 'reinforcedBoots', kind: 'armour', name: t('Wzmocnione buty skórzane', 'Reinforced leather boots'), covers: ['legs'], value: 2, sell: 6, buy: 3, rare: false },
  { id: 'leatherSuit', kind: 'armour', name: t('Skórznia', 'Leather suit'), covers: ['head', 'arms', 'torso', 'legs'], value: 2, sell: 12, buy: 6, rare: true },
  { id: 'chainmail', kind: 'armour', name: t('Kolczuga', 'Chainmail'), covers: ['torso', 'arms'], value: 3, sell: 15, buy: 7.5, rare: true },
  // Herbalist potions.
  { id: 'lifePotion', kind: 'potion', name: t('Mikstura życia', 'Potion of life'), heal: 5, sell: 2, buy: 1, rare: false },
  { id: 'bigLifePotion', kind: 'potion', name: t('Duża mikstura życia', 'Great potion of life'), heal: 10, sell: 4, buy: 2, rare: false },
  { id: 'staminaPotion', kind: 'potion', name: t('Mikstura wytrzymałości', 'Potion of stamina'), effect: { target: 'stamina', amount: 1, rounds: 2 }, sell: 7, buy: 3.5, rare: false },
  { id: 'speedPotion', kind: 'potion', name: t('Mikstura szybkości', 'Potion of speed'), effect: { target: 'speed', amount: 1, rounds: 2 }, sell: 7, buy: 3.5, rare: false },
  {
    id: 'elderPotion', kind: 'potion', name: t('Mikstura Mocy Starszego', "Elder's Potion of Might"), heal: 2, crafted: true, sell: 8, buy: 4, rare: true,
    effects: [{ target: 'dex', amount: 10, rounds: 2 }, { target: 'str', amount: 10, rounds: 2 }, { target: 'com', amount: 10, rounds: 2 }, { target: 'stamina', amount: 1, rounds: 2 }],
  },
  { id: 'elderLifePotion', kind: 'potion', name: t('Mikstura Życia Starszego', "Elder's Potion of Life"), heal: 99, cureAll: true, crafted: true, sell: 15, buy: 7.5, rare: true },
  { id: 'powerPotion', kind: 'potion', name: t('Mikstura mocy', 'Potion of power'), effect: { target: 'all', amount: 5, rounds: 1 }, sell: 5, buy: 2.5, rare: false },
  { id: 'healingElixir', kind: 'potion', name: t('Eliksir zdrowia', 'Elixir of health'), heal: 99, sell: 15, buy: 7.5, rare: true },
  // Trinkets found in events.
  { id: 'sunMedallion', kind: 'trinket', slot: 'amulet', name: t('Medalion Słonecznych', 'Sunborn medallion'), sell: 8, buy: 4, rare: true, bonuses: [{ target: 'cha', amount: 5 }, { target: 'cha', amount: 10, vs: 'sunborn' }] },
  { id: 'protectiveAmulet', kind: 'trinket', slot: 'amulet', name: t('Amulet ochronny', 'Protective amulet'), sell: 8, buy: 4, rare: true, bonuses: [{ target: 'initiative', amount: 5 }] },
  { id: 'pharaohAmulet', kind: 'trinket', slot: 'amulet', name: t('Amulet Faraona', "Pharaoh's amulet"), sell: 10, buy: 5, rare: true, bonuses: [{ target: 'wil', amount: 10 }, { target: 'com', amount: 10, vs: 'wraith' }] },
  { id: 'luckyCoin', kind: 'trinket', slot: 'talisman', name: t('Szczęśliwa moneta', 'Lucky coin'), sell: 5, buy: 2.5, rare: true },
  { id: 'ring', kind: 'trinket', slot: 'ring', name: t('Pierścień', 'Ring'), sell: 10, buy: 5, rare: false, bonuses: [{ target: 'all', amount: 1 }] },
  { id: 'earrings', kind: 'trinket', slot: 'earring', name: t('Kolczyki', 'Earrings'), sell: 12, buy: 6, rare: false, bonuses: [{ target: 'cha', amount: 5 }] },
  { id: 'necklace', kind: 'trinket', slot: 'amulet', name: t('Naszyjnik', 'Necklace'), sell: 20, buy: 10, rare: false, bonuses: [{ target: 'com', amount: 5 }] },
  { id: 'bookKnight', kind: 'book', name: t('Księga Wiedzy Rycerskiej', 'Book of Knightly Lore'), sell: 10, buy: 5, rare: true, teaches: [{ target: 'com', amount: 5 }] },
  { id: 'bookJuggler', kind: 'book', name: t('Księga Magii Kuglarskiej', "Book of Juggler's Magic"), sell: 10, buy: 5, rare: true, teaches: [{ target: 'wil', amount: 5 }, { target: 'cha', amount: 5 }] },
  { id: 'bookStonemason', kind: 'book', name: t('Księga Kamieniarza', "Stonemason's Book"), sell: 10, buy: 5, rare: true, teaches: [{ target: 'mine', amount: 10 }] },
  // Relics from the dungeon vaults: one for each theme, never sold in a shop.
  { id: 'ancestorPick', kind: 'trinket', slot: 'talisman', name: t('Kilof Przodków', "Ancestors' pick"), sell: 25, buy: 12, rare: true, bonuses: [{ target: 'str', amount: 10 }] },
  { id: 'silkCloak', kind: 'trinket', slot: 'talisman', name: t('Płaszcz z Jedwabiu', 'Silk cloak'), sell: 25, buy: 12, rare: true, bonuses: [{ target: 'dex', amount: 10 }] },
  { id: 'deepPearl', kind: 'trinket', slot: 'talisman', name: t('Perła Głębin', 'Pearl of the deep'), sell: 25, buy: 12, rare: true, bonuses: [{ target: 'wil', amount: 10 }, { target: 'str', amount: 5 }] },
  { id: 'kingScepter', kind: 'trinket', slot: 'talisman', name: t('Berło Króla', "King's sceptre"), sell: 25, buy: 12, rare: true, bonuses: [{ target: 'cha', amount: 10 }, { target: 'wil', amount: 5 }] },
  { id: 'riftShard', kind: 'trinket', slot: 'talisman', name: t('Odłamek Szczeliny', 'Rift shard'), sell: 25, buy: 12, rare: true, bonuses: [{ target: 'all', amount: 3 }] },
  { id: 'beastFur', kind: 'trinket', name: t('Futro bestii', 'Beast fur'), sell: 6, buy: 3, rare: false },
  // The Mystic's scrolls, sold only in a city.
  {
    id: 'scrollFire', kind: 'scroll', spell: 'fire', power: 1, name: t('Zwój: Ognisty pocisk', 'Scroll: Fire bolt'), sell: 6, buy: 3, rare: false, cityOnly: true,
    effect: t('W walce: test Walki, siła S+1, trafiony płonie (−1 Żyw. co rundę, 3 nieudane testy Siły = śmierć)', 'In a fight: Combat test, power S+1; the foe hit burns (−1 Vit a round, 3 failed Strength tests = death)'),
  },
  {
    id: 'scrollTeleport', kind: 'scroll', spell: 'teleport', name: t('Zwój: Teleportacja', 'Scroll: Teleport'), sell: 7, buy: 3.5, rare: false, cityOnly: true,
    effect: t('Przenosisz się na wybrany fragment do 2 pól stąd', 'You move to a fragment of your choice up to 2 steps away'),
  },
  {
    id: 'scrollHeal', kind: 'scroll', spell: 'heal', name: t('Zwój: Uzdrowienie', 'Scroll: Healing'), sell: 8, buy: 4, rare: false, cityOnly: true,
    effect: t('W pełni leczy Żywotność', 'Heals Vitality in full'),
  },
  {
    id: 'scrollRenewal', kind: 'scroll', spell: 'renewal', name: t('Zwój: Odnowa', 'Scroll: Renewal'), sell: 7, buy: 3.5, rare: false, cityOnly: true,
    effect: t('Usuwa wszystkie negatywne efekty', 'Removes every negative effect'),
  },
  {
    id: 'scrollLightning', kind: 'scroll', spell: 'lightning', power: 2, name: t('Zwój: Błyskawica', 'Scroll: Lightning'), sell: 10, buy: 5, rare: false, cityOnly: true,
    effect: t('W walce: test Walki, siła S+2; trafiony testuje Siłę, porażka = ogłuszenie na rundę', 'In a fight: Combat test, power S+2; a foe hit tests Strength or is stunned for a round'),
  },
];

/** Scrolls the Mystic sells in a city. */
export const SCROLLS = list.filter((i): i is ScrollItem => i.kind === 'scroll').map((i) => i.id);

export const ITEMS: Record<string, Item> = Object.fromEntries(list.map((i) => [i.id, i]));

/** What "a random item" from an event can be. */
export const LOOT_COMMON = ['lifePotion', 'dagger', 'shortSword', 'leather-head', 'leather-arms', 'powerPotion', 'ring', 'bow', 'earrings'];
export const LOOT_RARE = ['bigLifePotion', 'staminaPotion', 'speedPotion', 'necklace', 'longBow', 'iron-head', 'shield', 'twoHanded', 'scrollFire'];

/** What every hero starts with: a sword, a leather jerkin and greaves. */
export const STARTING_KIT = { weapon: 'oneHanded', armour: ['leather-torso', 'leather-legs'] };

/**
 * The weapon each profession starts with (Jacob, 2026-11-30): the Trapper a longbow, the Runemaster a hammer and
 * so on. The Wraith's skill cards shoot arrows, so the Wraith carries a bow.
 */
export const STARTING_WEAPON: Record<string, string> = {
  trapper: 'trapperLongBow', elder: 'staff', diver: 'trident', gourmet: 'twinDaggers', explorer: 'spear', warrior: 'oneHanded',
  mystic: 'staff', guardian: 'spear', wraith: 'bow', druid: 'staff', runemaster: 'warHammer', cavedelver: 'handAxe',
};

/** A hero's weapon, with the old common starting sword swapped for the profession's own one. */
export const professionWeapon = (profession: string, weapon: string | undefined): string =>
  !weapon || weapon === STARTING_KIT.weapon ? STARTING_WEAPON[profession] ?? STARTING_KIT.weapon : weapon;

/** The slot a piece of jewelry is worn in, or null for anything else. */
export const jewelrySlot = (id: string): JewelrySlot | null => {
  const it = ITEMS[id];
  return it?.kind === 'trinket' ? it.slot ?? null : null;
};

/** The relics each kind of dungeon vault holds, in the order a hero finds them (Jacob, 2026-12-09). */
export const VAULT_RELICS: Record<string, string[]> = {
  mine: ['silenceHammer', 'fortuneCoin'],
  nest: ['leszyHorns', 'hunterEye'],
  crypt: ['wellChalice', 'hunterBag'],
  tomb: ['stormMirror', 'wandererBoots'],
  rift: ['firstBloodBlade', 'thresholdPlate', 'wandererNecklace', 'memoryRing'],
};

/** Relics a hard notice-board quest may hand over, the first one the hero has not found (Jacob, 2026-12-09). */
export const QUEST_RELICS = ['fortuneCoin', 'hunterBag', 'hunterEye', 'wandererBoots', 'memoryRing', 'wellChalice'];
