import { HERBS, ITEMS, MATERIALS, type ItemBonus, type JewelrySlot, type Locale } from '@hp/content';

/** Where each kind of jewelry is worn (Jacob, 2026-12-04). */
export const JEWELRY_NAME: Record<JewelrySlot, { pl: string; en: string }> = {
  ring: { pl: 'Pierścień', en: 'Ring' },
  amulet: { pl: 'Amulet', en: 'Amulet' },
  earring: { pl: 'Kolczyki', en: 'Earrings' },
  talisman: { pl: 'Talizman', en: 'Talisman' },
};
import type { LogEntry } from '@hp/engine';
import { bonusText } from './heroBuffs';

/**
 * What an item does, in one short line (Jacob, 2026-11-29): shown beside its bold name on the
 * reward card after an event and beside the item in the bag. One place for every kind of item.
 */
const PERK_TEXT: Record<string, { pl: string; en: string }> = {
  retry: { pl: 'raz na grę powtarzasz nieudany test', en: 'once per game you may retry a failed test' },
  headshot: { pl: 'pierwszy cios w każdej walce trafia w głowę', en: 'the first blow of every fight hits the head' },
  huntFood: { pl: 'każde polowanie daje +1 jedzenia', en: 'every hunt gives +1 food' },
  steady: { pl: 'zmęczenie przychodzi 6 akcji później', en: 'fatigue comes 6 actions later' },
};

export function itemInfo(id: string, locale: Locale): string {
  const base = itemInfoBase(id, locale);
  const perk = ITEMS[id]?.perk;
  if (!perk) return base;
  const text = PERK_TEXT[perk]![locale === 'pl' ? 'pl' : 'en'];
  return `${base} ${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

function itemInfoBase(id: string, locale: Locale): string {
  const pl = locale === 'pl';
  const item = ITEMS[id];
  if (!item) {
    const m = MATERIALS[id as keyof typeof MATERIALS];
    if (m) {
      return pl
        ? `Surowiec: z drewna i zwykłych rud wzmocnisz pancerz, kupiec zapłaci ${fmt(m.buy)} zł${m.rare ? ' (tylko w mieście)' : ''}.`
        : `Material: wood and common ores reinforce armour; a merchant pays ${fmt(m.buy)} gold${m.rare ? ' (city only)' : ''}.`;
    }
    const h = HERBS[id as keyof typeof HERBS];
    if (h) return pl ? `Zioło do mikstur i zadań, zielarz zapłaci ${fmt(h.buy)} zł.` : `A herb for potions and quests; a herbalist pays ${fmt(h.buy)} gold.`;
    return '';
  }
  switch (item.kind) {
    case 'weapon': {
      const bits = [pl ? `Broń: obrażenia S${signed(item.power)} (S = Siła / 10)` : `Weapon: damage S${signed(item.power)} (S = Strength / 10)`];
      if (item.ranged) bits.push(pl ? 'strzela z dystansu' : 'shoots from afar');
      if (item.reload) bits.push(pl ? '1 strzał na turę' : '1 shot a turn');
      if (item.penetrating) bits.push(pl ? 'przebijająca: kość obrażeń 3 lub mniej rzucasz ponownie' : 'penetrating: a damage die of 3 or less is thrown again');
      if (item.bonuses?.length) bits.push(bonuses(item.bonuses, locale));
      return `${bits.join(', ')}.`;
    }
    case 'armour': {
      const where = item.covers.map((s) => (pl ? SLOT_PL[s] : s)).join(', ');
      const extra = item.bonuses?.length ? ` ${bonuses(item.bonuses, locale)}${pl ? ', gdy założony.' : ' while worn.'}` : '';
      return (pl ? `Pancerz ${item.value} na: ${where}. Odejmuje ${item.value} od obrażeń trafienia w to miejsce.` : `Armour ${item.value} on: ${where}. Takes ${item.value} off the damage of a hit there.`) + extra;
    }
    case 'shield':
      return pl ? `Tarcza: +${item.parry} do testu Walki przy parowaniu.` : `Shield: +${item.parry} to the Combat test when parrying.`;
    case 'potion': {
      const bits: string[] = [];
      if (item.heal) bits.push(item.heal >= 99 ? (pl ? 'leczy całą Żywotność' : 'heals all Vitality') : (pl ? `leczy ${item.heal} Żyw.` : `heals ${item.heal} Vitality`));
      for (const e of item.effects ?? (item.effect ? [item.effect] : [])) {
        bits.push(`${bonusText([{ attribute: e.target, amount: e.amount }], locale)} ${pl ? `na ${e.rounds} ${e.rounds === 1 ? 'rundę' : 'rundy'}` : `for ${e.rounds} round${e.rounds === 1 ? '' : 's'}`}`);
      }
      if (item.cureAll) bits.push(pl ? 'usuwa trucizny, krwawienie i inne dolegliwości' : 'ends poison, bleeding and every other ill');
      return `${pl ? 'Mikstura' : 'Potion'}: ${bits.join(', ')}. ${pl ? 'Jednorazowa.' : 'Used once.'}`;
    }
    case 'trinket': {
      if (!item.slot) return pl ? `Trofeum: kupiec zapłaci ${fmt(item.buy)} zł.` : `A trophy: a merchant pays ${fmt(item.buy)} gold.`;
      const place = JEWELRY_NAME[item.slot][pl ? 'pl' : 'en'];
      const effect = id === 'luckyCoin'
        ? (pl ? '+1 złota po każdej wygranej walce' : '+1 gold after every fight won')
        : bonuses(item.bonuses ?? [], locale);
      return pl ? `${place}: ${effect}, dopóki jest założony.` : `${place}: ${effect} while worn.`;
    }
    case 'book': {
      const lesson = item.teaches.map((x) => (x.target === 'mine'
        ? (pl ? `+${x.amount} do wydobycia rud` : `+${x.amount} to mining`)
        : bonusText([{ attribute: x.target, amount: x.amount }], locale))).join(', ');
      return pl ? `Księga: 3 udane czytania (test Inteligencji, raz na rundę) dają ${lesson} na zawsze.` : `Book: 3 good readings (an Intelligence test, once a round) give ${lesson} for good.`;
    }
    case 'scroll':
      return `${item.effect[locale]}. ${pl ? 'Jednorazowy.' : 'Used once.'}`;
  }
}

/** Something the hero just won, for the reward list on the result card. */
export type Reward = { kind: 'item'; id: string; n: number; /** Put on at once, on a bare spot. */ worn?: boolean } | { kind: 'gold'; amount: number };

/**
 * The items and gold the hero won in these log entries. Bought goods are not won, and a test of
 * a plain action names its ores and herbs in `gained`.
 */
export function rewardsOf(entries: LogEntry[], player: string): Reward[] {
  const items = new Map<string, number>();
  let gold = 0;
  const add = (id: string, n = 1) => items.set(id, (items.get(id) ?? 0) + n);
  const bought = new Set(entries.filter((e) => e.type === 'traded' && e.player === player && e.bought).map((e) => (e as { item: string }).item));
  for (const e of entries) {
    if (!('player' in e) || e.player !== player) continue;
    if (e.type === 'change' && e.change.what === 'item' && e.change.amount > 0 && !bought.has(e.change.item)) add(e.change.item, e.change.amount);
    else if (e.type === 'change' && e.change.what === 'gold' && e.change.amount > 0) gold += e.change.amount;
    else if (e.type === 'change' && e.change.what === 'herbs' && e.change.amount > 0) for (const h of e.change.ids ?? []) add(h);
    else if (e.type === 'crafted') add(e.item);
    else if (e.type === 'smelted') add(e.into);
    else if (e.type === 'test') {
      for (const g of e.gained) {
        const [kind, what] = g.split(':');
        if ((kind === 'material' || kind === 'herb') && what) add(what);
      }
    }
  }
  const worn = new Set(entries.filter((e) => 'player' in e && e.player === player && e.type === 'change' && e.change.what === 'item' && e.change.amount === 0)
    .map((e) => (e as { change: { item: string } }).change.item));
  const out: Reward[] = [...items].map(([id, n]) => ({ kind: 'item' as const, id, n, ...(worn.has(id) ? { worn: true } : {}) }));
  if (gold > 0) out.push({ kind: 'gold', amount: Math.round(gold * 100) / 100 });
  return out;
}

/** Rewards from two parts of a scene, put together. */
export function mergeRewards(a: Reward[], b: Reward[]): Reward[] {
  const out: Reward[] = a.map((r) => ({ ...r }));
  for (const r of b) {
    const same = out.find((x) => x.kind === r.kind && (x.kind === 'gold' || (r.kind === 'item' && x.kind === 'item' && x.id === r.id)));
    if (!same) out.push({ ...r });
    else if (same.kind === 'gold' && r.kind === 'gold') same.amount = Math.round((same.amount + r.amount) * 100) / 100;
    else if (same.kind === 'item' && r.kind === 'item') { same.n += r.n; if (r.worn) same.worn = true; }
  }
  return out;
}

/** A log entry the reward list says better, so the story lines leave it out. */
export function isRewardEntry(e: LogEntry): boolean {
  return e.type === 'change' && ((e.change.what === 'item' && e.change.amount >= 0) || (e.change.what === 'gold' && e.change.amount > 0)
    || (e.change.what === 'herbs' && e.change.amount > 0 && !!e.change.ids?.length));
}

const SLOT_PL: Record<string, string> = { head: 'głowa', arms: 'ręce', torso: 'tułów', legs: 'nogi' };
const VS_PL: Record<string, string> = { beast: 'bestii', demon: 'demonów', thug: 'zbirów', wraith: 'upiorów', human: 'ludzi', sunborn: 'Słonecznych' };
const VS_EN: Record<string, string> = { beast: 'beasts', demon: 'demons', thug: 'thugs', wraith: 'wraiths', human: 'people', sunborn: 'the Sunborn' };

function bonuses(list: ItemBonus[], locale: Locale): string {
  const pl = locale === 'pl';
  return list.map((b) => {
    const base = b.target === 'initiative'
      ? (pl ? `${signed(b.amount)} do inicjatywy w walce` : `${signed(b.amount)} initiative in a fight`)
      : bonusText([{ attribute: b.target, amount: b.amount }], locale);
    return b.vs ? `${base} ${pl ? `wobec ${VS_PL[b.vs] ?? b.vs}` : `against ${VS_EN[b.vs] ?? b.vs}`}` : base;
  }).join(', ');
}

const signed = (n: number) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : String(n).replace('.', ','));

/** Marks a story line that the reward list repeats, so the result card can leave it out. It shows as nothing. */
export const GAIN_MARK = '⁣';
