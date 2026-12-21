import { useState } from 'react';
import { motion } from 'motion/react';
import { ATTRIBUTES, ITEMS, JEWELRY_SLOTS, MAX_QUESTS, QUEST_BY_ID, TERRAINS, type Attribute, type Locale, type QuestGoods, type ScrollItem } from '@hp/content';
import {
  buyPrice, canTakeQuest, heroArmour, offeredQuests, questProgress, questReward, servicePrice, type Quest, storyBonus, legalActions, mysticStock, sellPrice, shopStock, successChance, testModifier, TOWN, worldView,
  type Action, type GameState, type PlayerState, type Service,
  landAt, partyOf,
} from '@hp/engine';
import { useT } from '../i18n';
import { itemInfo } from '../itemInfo';
import { attrShort, itemName } from '../logText';
import { Icon } from '../Icons';
import { ItemIcon } from '../ItemIcon';
import { heroGear } from '../heroGear';
import { HeroFigure } from '../ArmouredFigure';
import { SPOT_NAME, SPOTS, TownScene, type Spot } from '../TownScene';

export function Sheet({ title, onClose, children, className = '', headExtra }: { title: string; onClose: () => void; children: React.ReactNode; className?: string; headExtra?: React.ReactNode }) {
  const { t } = useT();
  return (
    <div className="overlay sheet-overlay" onClick={onClose}>
      <motion.aside
        className={`sheet ${className}`}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sheet-head">
          <h2>{title}</h2>
          {headExtra}
          <button className="ghost small" onClick={onClose}>{t('close')}</button>
        </header>
        {children}
      </motion.aside>
    </div>
  );
}

const fmt = (n: number) => (Number.isInteger(n) ? `${n}` : n.toFixed(2).replace(/0$/, ''));

/** What each spot in the picture offers. */
const SPOT_SERVICES: Partial<Record<Spot, Service[]>> = {
  bar: ['meal'], table: ['gossip', 'story'], rooms: ['stay'], tavern: ['meal', 'stay', 'gossip', 'story'], smith: ['sharpen'], yard: ['train'], castle: ['deliver'], gate: ['farewell'],
};

/** Inn, village and city as a picture: click a building or a corner and its services, wares or portals open below. */
export function TownSheet({ game, me, act, onClose, start }: { game: GameState; me: PlayerState; act: (a: Action) => void; onClose: () => void; start?: Spot }) {
  const { t, tx, locale } = useT();
  const legal = legalActions(game, me.id);
  const services = legal.flatMap((a) => (a.type === 'service' ? [a.service] : []));
  const portals = legal.flatMap((a) => (a.type === 'portal' ? [a.to] : []));
  const terrain = landAt(game.map, me.position);
  const place = terrain === 'inn' || terrain === 'city' ? terrain : 'village';
  // The driver's farewell: in a city, once the caravan has come in, the gate joins the places to visit (Jacob, 2026-12-06).
  const extra: Spot[] = services.includes('farewell') ? ['gate'] : [];
  const [chosen, setChosen] = useState<Spot>(start && (SPOTS[place].includes(start) || extra.includes(start)) ? start : SPOTS[place][0]!);
  const name = (s: Spot) => tx(SPOT_NAME[s]);
  const stock = shopStock(game, me);
  const atSmith = stock.filter((id) => ['weapon', 'armour', 'shield'].includes(ITEMS[id]?.kind ?? ''));
  const atShop = stock.filter((id) => !atSmith.includes(id));
  const atMystic = mysticStock(game, me);
  const inv = me.inventory;
  const sellable = [
    ...(me.character.food > 0 ? ['food'] : []),
    ...Object.entries(inv.materials).filter(([, n]) => (n ?? 0) > 0).map(([id]) => id),
    ...Object.entries(inv.herbs).filter(([, n]) => (n ?? 0) > 0).map(([id]) => id),
    ...new Set(inv.items),
  ].filter((id) => sellPrice(game, me, id) !== null);
  const gold = `${fmt(me.character.gold)} ${t('gold').toLowerCase()}`;

  const serviceButtons = (list: Service[]) => (
    <div className="choices">
      {list.filter((s) => (s !== 'deliver' && s !== 'farewell') || services.includes(s)).map((s) => (
        <button key={s} className="choice" disabled={!services.includes(s)} onClick={() => act({ type: 'service', service: s })}>
          <span>{t(s)}</span>
          <small className="act-test">{serviceTest(s, game, me, locale)}</small>
          <small className="act-reward">{serviceReward(s, terrain === 'inn', locale, me)}</small>
        </button>
      ))}
    </div>
  );
  const wares = (ids: string[]) => (
    <>
      <h3>{t('shop')} · {gold}</h3>
      <div className="choices">
        {ids.map((id) => {
          const price = buyPrice(game, me, id);
          return (
            <button key={id} className="choice" disabled={price === null || price > me.character.gold} onClick={() => act({ type: 'buy', item: id })}>
              <span>{itemName(id, locale)}</span>
              <small className="act-test">{price === null ? '—' : `${fmt(price)} ${t('gold').toLowerCase()}`}</small>
              {itemNote(id, t) && <small className="act-reward">{itemNote(id, t).replace(/^ · /, '')}</small>}
              {ITEMS[id]?.kind === 'scroll' && <small className="act-reward">{tx((ITEMS[id] as ScrollItem).effect)}</small>}
            </button>
          );
        })}
      </div>
    </>
  );

  return (
    <Sheet className="town-sheet" title={terrain === 'core' ? t('town') : tx(TERRAINS[terrain].name)} onClose={onClose} headExtra={<span className="sheet-gold" role="status" aria-label={gold} title={gold}><Icon name="gold" /><b>{fmt(me.character.gold)}</b></span>}>
      <TownScene place={place} chosen={chosen} onPick={setChosen} name={name} extra={extra} />
      <p className="muted scene-hint">{tx({ pl: 'Dotknij budynku albo jego podpisu, żeby tam wejść.', en: 'Tap a building or its label to go there.' })}</p>
      <h3 className="spot-title">{name(chosen)}</h3>
      {SPOT_SERVICES[chosen] && serviceButtons(SPOT_SERVICES[chosen]!)}
      {chosen === 'castle' && !services.includes('deliver') && (
        <p className="muted">{game.config.winMode === 'stone'
          ? tx({ pl: 'Strażnicy czekają na Kamień początku. Przynieś go ze środka świata.', en: 'The guards await the Stone of Beginnings. Bring it from the centre of the world.' })
          : tx({ pl: 'W tej grze zamek nie czeka na Kamień: ma on inny cel (sprawdź cele gry).', en: 'In this game the castle awaits no Stone: the goal is a different one (see the game goals).' })}</p>
      )}
      {chosen === 'board' && <NoticeBoard game={game} me={me} act={act} />}
      {chosen === 'smith' && wares(atSmith)}
      {chosen === 'shop' && wares(atShop)}
      {chosen === 'mystic' && (
        <>
          {wares(atMystic)}
          <p className="muted">{tx({ pl: 'Zwój czyta się raz; w jednej rundzie możesz przeczytać jeden zwój.', en: 'A scroll is read once; you can read one scroll a round.' })}</p>
        </>
      )}
      {chosen === 'market' && (
        <>
          {wares(['food'])}
          <h3>{t('sellTitle')}</h3>
          {sellable.length === 0 ? <p className="muted">{t('nothingToSell')}</p> : (
            <div className="choices">
              {sellable.map((id) => (
                <button key={id} className="choice" onClick={() => act({ type: 'sell', item: id })}>
                  <span>{itemName(id, locale)}{countOf(me, id) > 1 ? ` ×${countOf(me, id)}` : ''}</span>
                  <small className="act-reward">+{fmt(sellPrice(game, me, id)!)} {t('gold').toLowerCase()}</small>
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {chosen === 'portal' && (portals.length === 0 ? <p className="muted">{tx({ pl: 'Portal milczy: nie znasz innego miasta albo był już użyty w tej rundzie.', en: 'The portal is silent: you know no other city, or it was used this round.' })}</p> : (
        <div className="choices">
          {portals.map((to) => (
            <button key={to} className="choice" onClick={() => { act({ type: 'portal', to }); onClose(); }}>
              <span>{tx(TERRAINS.city.name)} ({to % game.map.width + 1}, {Math.floor(to / game.map.width) + 1})</span>
            </button>
          ))}
        </div>
      ))}
    </Sheet>
  );
}

/** The goods a quest asks for, in words. */
function goodsName(what: QuestGoods, locale: Locale): string {
  const pl = locale === 'pl';
  if (what === 'food') return pl ? 'jedzenie' : 'food';
  if (what === 'herb') return pl ? 'dowolne zioła' : 'herbs of any kind';
  if (what === 'ore') return pl ? 'zwykła ruda' : 'common ore';
  if (what === 'rareOre') return pl ? 'rzadki kruszec' : 'a rare metal';
  return itemName(what, locale);
}

/** What a quest has reached so far, in words. */
export function questLine(game: GameState, me: PlayerState, q: Quest, locale: Locale): string {
  const pl = locale === 'pl';
  const t = QUEST_BY_ID[q.id]!;
  const { have, need, ready } = questProgress(me, q);
  const n = `${have}/${need}`;
  const tail = ready ? (q.town === me.position || (boardGone(game, q) && !boardGone(game, { ...q, town: me.position })) ? (pl ? ' · gotowe do oddania' : ' · ready to hand in') : (pl ? ` · wróć do tablicy (${questTown(game, q, locale)})` : ` · back to the board (${questTown(game, q, locale)})`)) : '';
  switch (t.kind) {
    case 'scout': return `${pl ? 'Zbadane fragmenty wokół' : 'Fragments around checked'}: ${n}${ready ? tail : pl ? ' · oznaczone „!” na mapie' : ' · marked "!" on the map'}`;
    case 'discover': return `${pl ? 'Nowe fragmenty' : 'New fragments'}: ${n}${tail}`;
    case 'hunt': return `${pl ? 'Udane polowania' : 'Successful hunts'}: ${n}${tail}`;
    case 'fights': return `${pl ? 'Wygrane walki' : 'Fights won'}: ${n}${tail}`;
    case 'events': return `${pl ? 'Przeżyte przygody' : 'Adventures lived'}: ${n}${tail}`;
    case 'bring': return `${pl ? 'Masz przy sobie' : 'You carry'}: ${n} (${goodsName(t.what!, locale)})${tail}`;
    case 'bounty': return ready ? `${pl ? 'Przeciwnicy pokonani' : 'Foes beaten'}${tail}` : (pl ? 'Przeciwnicy czekają na fragmencie oznaczonym ⚔ na mapie' : 'The foes wait on the fragment marked ⚔ on the map');
  }
}

/** A quest's reward in words: XP after the difficulty, gold and maybe an item. */
export function questRewardText(game: GameState, id: string, locale: Locale): string {
  const pl = locale === 'pl';
  const r = questReward(game, id);
  return `+${r.xp} ${pl ? 'PD' : 'XP'} · +${r.gold} ${pl ? 'zł' : 'gold'}${r.item ? ` · ${itemName(r.item, locale)}` : ''}`;
}

/** The board's town went dark (Jacob, 2026-12-04): its quest is handed in at any notice board. */
export const boardGone = (game: GameState, q: Quest) => !['village', 'city'].includes(landAt(game.map, q.town));

/** Where the quest is handed in: the settlement whose board posted it, or any board once that one is gone. */
export const questTown = (game: GameState, q: Quest, locale: Locale) =>
  boardGone(game, q) ? (locale === 'pl' ? 'dowolna tablica w wiosce lub mieście' : 'any board in a village or city') : cellName(game, q.town, locale).trim();

const cellName = (game: GameState, cell: number, locale: Locale) => {
  const land = landAt(game.map, cell);
  return `${land === 'core' ? '' : TERRAINS[land].name[locale === 'pl' ? 'pl' : 'en']} ${cell % game.map.width + 1},${Math.floor(cell / game.map.width) + 1}`;
};

/**
 * The notice board of a village or city (Jacob, 2026-11-28): postings to take, with their reward, and the hero's
 * own quests with how far they are; a finished one is handed in at the board that posted it.
 */
function NoticeBoard({ game, me, act }: { game: GameState; me: PlayerState; act: (a: Action) => void }) {
  const { tx, locale } = useT();
  const pl = locale === 'pl';
  const offered = offeredQuests(game, me);
  const mine = me.quests ?? [];
  const full = !canTakeQuest(me);
  const reward = (id: string) => `${pl ? 'Nagroda' : 'Reward'}: ${questRewardText(game, id, locale)}`;
  const text = (id: string, need: number) => tx(QUEST_BY_ID[id]!.text).replace('{n}', String(need));
  return (
    <>
      <p className="muted">{pl
        ? `Zadanie bierzesz z tablicy i oddajesz przy tej samej tablicy. Naraz możesz mieć ${MAX_QUESTS} zadania.`
        : `Take a quest from the board and hand it in at the same board. You can carry ${MAX_QUESTS} at once.`}</p>
      {mine.length > 0 && (
        <>
          <h3>{pl ? 'Twoje zadania' : 'Your quests'}</h3>
          <div className="qb-list">
            {mine.map((q) => {
              const t = QUEST_BY_ID[q.id]!;
              const p = questProgress(me, q);
              const here = q.town === me.position || boardGone(game, q);
              return (
                <article key={q.uid} className={`qb-note ${t.hard ? 'hard' : ''}`}>
                  <h4>{tx(t.title)}{t.hard && <small>{pl ? 'trudne' : 'hard'}</small>}</h4>
                  <div className={`qb-progress ${p.ready ? 'ready' : ''}`}>{questLine(game, me, q, locale)}</div>
                  <div className="qb-reward">{reward(q.id)}</div>
                  <div className="qb-actions">
                    {here && p.ready && <button className="primary" onClick={() => act({ type: 'quest', op: 'handIn', id: q.uid })}>{pl ? 'Oddaj zadanie' : 'Hand it in'}</button>}
                    <button className="ghost small" onClick={() => act({ type: 'quest', op: 'drop', id: q.uid })}>{pl ? 'Porzuć' : 'Drop'}</button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
      <h3>{pl ? 'Ogłoszenia' : 'Postings'}</h3>
      {offered.length === 0 ? <p className="muted">{pl ? 'Pusto. Tutejsze zlecenia zostały już rozebrane, nowych nie będzie.' : 'The board is empty. All of this place\'s quests are taken and no new ones will go up.'}</p> : (
        <div className="qb-list">
          {offered.map((o) => {
            const t = QUEST_BY_ID[o.id]!;
            const need = o.cells ? o.cells.length : t.need;
            return (
              <article key={o.id} className={`qb-note ${t.hard ? 'hard' : ''}`}>
                <h4>{tx(t.title)}{t.hard && <small>{pl ? 'trudne' : 'hard'}</small>}</h4>
                <p>{text(o.id, need)}</p>
                <div className="qb-reward">{reward(o.id)}</div>
                <div className="qb-actions">
                  <button className="primary" disabled={full} onClick={() => act(partyOf(game, me.id) ? { type: 'partyQuest', id: o.id } : { type: 'quest', op: 'take', id: o.id })}>
                    {full ? (pl ? `Masz już ${MAX_QUESTS} zadania` : `You carry ${MAX_QUESTS} already`) : partyOf(game, me.id) ? (pl ? 'Zaproponuj grupie' : 'Propose to the party') : (pl ? 'Biorę zadanie' : 'Take the quest')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

/** The test a service asks for, with its odds, or that it needs none. */
function serviceTest(s: Service, game: GameState, me: PlayerState, locale: string): string {
  const pl = locale === 'pl';
  if (s !== 'gossip' && s !== 'story') return pl ? 'Bez testu' : 'No test';
  const odds = Math.round(successChance(me.character.attributes.cha, testModifier(worldView(game), me, 'cha', s === 'story' ? storyBonus(me) : 0)) * 100);
  return `${pl ? 'Test: Charyzma' : 'Test: Charisma'} · ${odds}%`;
}

/** What a service costs and gives. Mirrors useService in the engine. */
function serviceReward(s: Service, inn: boolean, locale: string, me: PlayerState): string {
  const pl = locale === 'pl';
  const meal = servicePrice(me, 'meal');
  const stay = servicePrice(me, 'stay');
  switch (s) {
    case 'meal': return pl ? `${meal} zł → +1 jedzenia` : `${meal} gold → +1 food`;
    case 'story': return pl ? `historia z dziennika (+${storyBonus(me)} Ch.) · sukces: +1 jedzenia i +2 zł` : `a tale from the journal (+${storyBonus(me)} Cha) · success: +1 food and +2 gold`;
    case 'stay': return (pl ? `${stay} zł → odpoczynek jak w obozie i +10 do wszystkich cech na 2 rundy` : `${stay} gold → rest as at a camp and +10 to all attributes for 2 rounds`)
      + (inn ? (pl ? ' · w gospodzie bywają kłopoty' : ' · inns can bring trouble') : '');
    case 'gossip': return pl ? 'sukces: +10 Charyzmy na 2 rundy' : 'success: +10 Charisma for 2 rounds';
    case 'train': return pl ? `−${TOWN.train.stamina} Wt → +1 Walki na stałe` : `−${TOWN.train.stamina} Sta → +1 Combat for good`;
    case 'sharpen': return pl ? `${TOWN.sharpen} zł → +1 obrażeń na 2 rundy` : `${TOWN.sharpen} gold → +1 damage for 2 rounds`;
    case 'deliver': return pl ? 'oddajesz Kamień i kończysz grę zwycięstwem · najpierw skorzystaj z miasta, jeśli chcesz' : 'hand the Stone over and win the game · use the town first if you like';
    case 'farewell': return pl ? 'żegnasz woźnicę i kończysz grę zwycięstwem · najpierw skorzystaj z miasta, jeśli chcesz' : 'say goodbye to the driver and win the game · use the town first if you like';
    case 'portalStep': return pl ? 'wchodzisz w portal i uciekasz przed mrokiem' : 'step into the portal and escape the Dark';
    default: return '';
  }
}

function countOf(me: PlayerState, id: string): number {
  if (id === 'food') return me.character.food;
  return (me.inventory.materials as Record<string, number>)[id] ?? (me.inventory.herbs as Record<string, number>)[id] ?? me.inventory.items.filter((x) => x === id).length;
}

function itemNote(id: string, t: ReturnType<typeof useT>['t']): string {
  const item = ITEMS[id];
  if (!item) return '';
  if (item.kind === 'weapon') return ` · S${item.power >= 0 ? '+' : ''}${item.power}`;
  if (item.kind === 'armour') return ` · ${t('armour')} ${item.value}`;
  if (item.kind === 'potion' && item.heal) return ` · +${item.heal} ${t('vitalityShort')}`;
  return '';
}

/** The hero drawn in what they wear, with each piece and what it does beside them. */
export function HeroDoll({ me }: { me: PlayerState }) {
  const { t, tx, locale } = useT();
  const c = me.character;
  const armour = heroArmour(me);
  const pieceOn = (slot: 'head' | 'arms' | 'torso' | 'legs') => {
    let best: string | null = null;
    for (const id of c.equipment.armour) {
      const it = ITEMS[id];
      if (it?.kind === 'armour' && it.covers.includes(slot) && (!best || (ITEMS[best] as { value: number }).value < it.value)) best = id;
    }
    return best;
  };
  const weapon = ITEMS[c.equipment.weapon];
  const w = weapon?.kind === 'weapon' ? weapon : null;
  const pl = locale === 'pl';
  const slot = (key: 'head' | 'arms' | 'torso' | 'legs') => {
    const id = pieceOn(key);
    return (
      <li key={key} className={`doll-slot doll-${key} ${id ? '' : 'bare'}`}>
        {id && <ItemIcon id={id} size={30} />}
        <small>{t(key)}</small>
        <b>{id ? itemName(id, locale) : (pl ? 'nic' : 'nothing')}</b>
        <span>{t('armour')} {armour[key]}</span>
      </li>
    );
  };
  return (
    <div className="doll">
      <ul className="doll-side">
        {slot('head')}
        {slot('arms')}
        <li className={`doll-slot doll-shield ${c.equipment.shield ? '' : 'bare'}`}>
          {c.equipment.shield && <ItemIcon id="shield" size={30} />}
          <small>{t('shield')}</small>
          <b>{c.equipment.shield ? itemName('shield', locale) : (pl ? 'brak' : 'none')}</b>
          {c.equipment.shield && <span>+15 {t('parry').toLowerCase()}</span>}
        </li>
      </ul>
      <div className="doll-figure">
        <HeroFigure
          race={c.race} profession={c.profession} look={c.look} size={150} className="plain"
          armour={armour}
          gear={heroGear(me)}
          title={t('armour')}
        />
      </div>
      <ul className="doll-side">
        <li className="doll-slot doll-weapon">
          <ItemIcon id={c.equipment.weapon} size={30} />
          <small>{t('weapon')}</small>
          <b>{itemName(c.equipment.weapon, locale)}</b>
          {w && (
            <span>
              {t('damage')}: S{w.power >= 0 ? '+' : ''}{w.power}
              {w.ranged ? (pl ? ' · dystansowa' : ' · ranged') : ''}
              {w.reload ? (pl ? ' · 1 strzał na turę' : ' · 1 shot a turn') : ''}
              {w.penetrating ? (pl ? ' · przebijająca' : ' · penetrating') : ''}
            </span>
          )}
          {c.equipment.rune && <span>{t('rune')}: {c.equipment.rune}</span>}
        </li>
        {slot('torso')}
        {slot('legs')}
      </ul>
      <p className="doll-note muted">{tx({
        pl: 'Liczba przy części ciała to pancerz: o tyle mniej obrażeń zadaje cios w to miejsce. Gdzie trafi cios, zwykle decyduje rzut kością; po bardzo celnym ciosie atakujący sam wybiera miejsce.',
        en: 'The number by each body part is its armour: a blow there deals that much less damage. Where a blow lands is usually up to a die; after a very good hit the attacker picks the spot.',
      })}</p>
    </div>
  );
}

/**
 * The hero (Jacob, 2026-11-30): one sheet in place of the old character window and bag. Who the hero is and
 * what they carry: purse and level, worn gear on the figure, attributes with level points to spend, what is
 * working on them now, then the backpack, materials and herbs.
 */
export function HeroSheet({ game, me, act, onClose, onAim, fresh }: {
  game: GameState; me: PlayerState; act: (a: Action) => void; onClose: () => void; onAim?: (scroll: string) => void;
  /** What came in since the bag was last opened: tagged "Nowe". */
  fresh?: Set<string>;
}) {
  const { t, tx, locale } = useT();
  const c = me.character;
  const legal = legalActions(game, me.id);
  const can = (type: string, item: string) => legal.some((a) => a.type === type && 'item' in a && a.item === item);
  const items = [...new Set(me.inventory.items)];
  const materials = Object.entries(me.inventory.materials).filter(([, n]) => (n ?? 0) > 0);
  const herbs = Object.entries(me.inventory.herbs).filter(([, n]) => (n ?? 0) > 0);
  const [bonus, setBonus] = useState<Partial<Record<Attribute, number>>>({});
  const spent = Object.values(bonus).reduce((a, b) => a + (b ?? 0), 0);
  const effects = me.effects.filter((e) => e.untilRound >= game.round && e.id !== 'stuck');
  const wornJewelry = c.equipment.jewelry ?? me.inventory.items.filter((i) => ITEMS[i]?.kind === 'trinket' && (ITEMS[i] as { slot?: string }).slot && (ITEMS[i] as { slot?: string }).slot !== 'none');

  return (
    <Sheet title={t('heroSheet')} onClose={onClose}>
      <ul className="kit purse hero-purse">
        <li className="hero-name"><span>{c.name}</span><b>{t('level')} {c.level}</b></li>
        <li><span><Icon name="gold" size={14} /> {t('gold')}</span><b>{Number.isInteger(c.gold) ? c.gold : c.gold.toFixed(2)}</b></li>
        <li><span><Icon name="food" size={14} /> {t('food')}</span><b>{c.food}</b></li>
      </ul>

      <HeroDoll me={me} />

      {wornJewelry.length > 0 && <h3>{t('jewelry')}</h3>}
      {wornJewelry.length > 0 && <ul className="kit jewelry">
        {JEWELRY_SLOTS.flatMap((slot) => {
          const worn = (c.equipment.jewelry ?? me.inventory.items.filter((i) => ITEMS[i]?.kind === 'trinket' && ITEMS[i].slot === slot)).filter((i) => (ITEMS[i] as { slot?: string }).slot === slot);
          const rows = worn.map((id, n) => (
            <li key={`${slot}${n}`} className="kit-item">
              <ItemIcon id={id} size={32} />
              <span>
                <b className="kit-name">{itemName(id, locale)}</b>
                <small className="muted kit-note">{itemInfo(id, locale)}</small>
              </span>
              <span className="kit-actions">
                {can('unequip', id) && <button className="ghost small" onClick={() => act({ type: 'unequip', item: id })}>{t('unequip')}</button>}
              </span>
            </li>
          ));
          return rows;
        })}
      </ul>}

      <h3>{t('attributes')}{c.unspentPoints > 0 ? ` · ${t('levelPoints')}: ${c.unspentPoints - spent}` : ''}</h3>
      <div className="attrs">
        {ATTRIBUTES.map((a) => (
          <div key={a} className="attr">
            <span>{t(a)}</span>
            {c.unspentPoints > 0 ? (
              <>
                <button disabled={!bonus[a]} onClick={() => setBonus({ ...bonus, [a]: (bonus[a] ?? 0) - 5 })}>−</button>
                <b>{c.attributes[a] + (bonus[a] ?? 0)}</b>
                <button disabled={spent + 5 > c.unspentPoints} onClick={() => setBonus({ ...bonus, [a]: (bonus[a] ?? 0) + 5 })}>+</button>
              </>
            ) : (
              <b style={{ gridColumn: '2 / span 3' }}>{c.attributes[a]}</b>
            )}
          </div>
        ))}
      </div>
      {c.unspentPoints > 0 && (
        <button className="primary" style={{ marginTop: 10 }} disabled={spent === 0} onClick={() => { act({ type: 'spend', bonus }); setBonus({}); }}>
          {t('confirm')}
        </button>
      )}

      {(effects.length > 0 || me.conditions.length > 0) && (
        <>
          <h3>{t('effects')}</h3>
          <ul className="kit">
            {me.conditions.map((cd) => <li key={cd.id}><span>{tx(cd.name)}</span><b>{attrShort(cd.test, locale)}</b></li>)}
            {effects.map((e, i) => (
              <li key={i}>
                <span>{e.attribute === 'all' ? t('attributes') : e.attribute === 'speed' ? t('speed') : e.attribute === 'stamina' ? t('stamina') : e.attribute === 'damage' ? t('damage') : t(e.attribute)}{e.vs ? ` (${e.vs})` : ''}</span>
                <b>{e.amount > 0 ? '+' : ''}{e.amount} · {e.untilRound > 100_000 ? t('forever') : `${e.untilRound - game.round + 1} ${t('rounds')}`}</b>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>{t('carried')}</h3>
      {items.length === 0 ? <p className="muted">{t('empty')}</p> : (
        <ul className="kit">
          {items.map((id) => (
            <li key={id} className={`kit-item ${fresh?.has(id) ? 'kit-new' : ''}`}>
              <ItemIcon id={id} size={32} />
              <span>
                <b className="kit-name">{itemName(id, locale)}</b>{me.inventory.items.filter((x) => x === id).length > 1 ? ` ×${me.inventory.items.filter((x) => x === id).length}` : ''}
                {fresh?.has(id) && <em className="new-tag">{tx({ pl: 'Nowe', en: 'New' })}</em>}
                <small className="muted kit-note">{itemInfo(id, locale)}</small>
              </span>
              <span className="kit-actions">
                {ITEMS[id]?.kind === 'scroll' && (ITEMS[id] as ScrollItem).spell !== 'teleport' && (
                  <button className="ghost small" disabled={!legal.some((a) => a.type === 'scroll' && a.item === id)} onClick={() => act({ type: 'scroll', item: id })}>
                    {tx({ pl: 'Czytaj', en: 'Read' })}
                  </button>
                )}
                {ITEMS[id]?.kind === 'scroll' && (ITEMS[id] as ScrollItem).spell === 'teleport' && onAim && (
                  <button className="ghost small" disabled={!legal.some((a) => a.type === 'scroll' && a.item === id)} onClick={() => onAim(id)}>
                    {tx({ pl: 'Wybierz cel na mapie', en: 'Pick the place on the map' })}
                  </button>
                )}
                {can('use', id) && <button className="ghost small" onClick={() => act({ type: 'use', item: id })}>{t('use')}</button>}
                {can('equip', id) && <button className="ghost small" onClick={() => act({ type: 'equip', item: id })}>{t('equip')}</button>}
                {ITEMS[id]?.kind === 'book' && (
                  <button className="ghost small" disabled={!can('read', id)} onClick={() => act({ type: 'read', item: id })}>
                    {t('read')} {me.counters[`book:${id}`] ?? 0}/3
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {(materials.length > 0 || herbs.length > 0) && (
        <>
          <h3>{t('materials')} · {t('herbs')}</h3>
          <ul className="kit">
            {[...materials, ...herbs].map(([id, n]) => (
              <li key={id} className={`kit-item ${fresh?.has(id) ? 'kit-new' : ''}`}>
                <ItemIcon id={id} size={28} />
                <span>
                  <b className="kit-name">{itemName(id, locale)}</b> ×{n}
                  {fresh?.has(id) && <em className="new-tag">{tx({ pl: 'Nowe', en: 'New' })}</em>}
                  <small className="muted kit-note">{itemInfo(id, locale)}</small>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

    </Sheet>
  );
}
