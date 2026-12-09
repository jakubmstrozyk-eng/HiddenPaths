import { ITEMS, JEWELRY_LIMIT, jewelrySlot } from '@hp/content';
import { EngineError } from './errors';
import { log } from './progress';
import type { GameState, PlayerState } from './state';

/**
 * Puts a newly won piece of armour or a shield on at once when that part of the body is bare
 * (Jacob, 2026-11-30). A piece that would push off something already worn waits in the bag,
 * where it can be put on with one tap. The hero always holds a weapon, so a won weapon waits too.
 */
export function wearIfFree(state: GameState, player: PlayerState, id: string): boolean {
  const item = ITEMS[id];
  ensureJewelry(player);
  const eq = player.character.equipment;
  const inv = player.inventory.items;
  const at = inv.lastIndexOf(id);
  if (!item || at < 0) return false;
  if (item.kind === 'armour') {
    const covered = new Set(eq.armour.flatMap((w) => { const it = ITEMS[w]; return it?.kind === 'armour' ? it.covers : []; }));
    if (item.covers.some((s) => covered.has(s))) return false;
    inv.splice(at, 1);
    eq.armour = [...eq.armour, id];
  } else if (item.kind === 'shield') {
    if (eq.shield) return false;
    inv.splice(at, 1);
    eq.shield = true;
  } else if (item.kind === 'weapon') {
    if (eq.weapon && ITEMS[eq.weapon]) return false;
    inv.splice(at, 1);
    eq.weapon = id;
  } else if (jewelrySlot(id)) {
    const worn = eq.jewelry ?? [];
    if (worn.filter((w) => jewelrySlot(w) === jewelrySlot(id)).length >= JEWELRY_LIMIT[jewelrySlot(id)!]) return false;
    inv.splice(at, 1);
    eq.jewelry = [...worn, id];
  } else return false;
  log(state, { type: 'change', player: player.id, change: { what: 'item', item: id, amount: 0 } });
  return true;
}

/** Puts on a piece of jewelry from the bag; when its place is full, the piece worn longest there goes back into the bag. */
export function wearJewelry(player: PlayerState, id: string): void {
  const slot = jewelrySlot(id);
  const inv = player.inventory.items;
  if (!slot || !inv.includes(id)) throw new EngineError('item.notGear', 'That cannot be worn.');
  const eq = player.character.equipment;
  inv.splice(inv.indexOf(id), 1);
  const worn = [...(eq.jewelry ?? [])];
  const same = worn.filter((w) => jewelrySlot(w) === slot);
  if (same.length >= JEWELRY_LIMIT[slot]) {
    const out = same[0]!;
    worn.splice(worn.indexOf(out), 1);
    inv.push(out);
  }
  eq.jewelry = [...worn, id];
}

/** Takes a piece of jewelry off and into the bag. */
export function removeJewelry(player: PlayerState, id: string): void {
  const eq = player.character.equipment;
  const at = (eq.jewelry ?? []).indexOf(id);
  if (at < 0) throw new EngineError('item.missing', 'You do not wear that.');
  eq.jewelry = (eq.jewelry ?? []).filter((_, i) => i !== at);
  player.inventory.items.push(id);
}

/** Heroes saved before jewelry had slots keep what they carried: it goes on, as far as the places allow. */
export function ensureJewelry(player: PlayerState): void {
  const eq = player.character.equipment;
  if (eq.jewelry) return;
  eq.jewelry = [];
  for (const id of [...player.inventory.items]) if (jewelrySlot(id)) wearIfFreeQuiet(player, id);
}

function wearIfFreeQuiet(player: PlayerState, id: string): void {
  const slot = jewelrySlot(id)!;
  const eq = player.character.equipment;
  if ((eq.jewelry ?? []).filter((w) => jewelrySlot(w) === slot).length >= JEWELRY_LIMIT[slot]) return;
  player.inventory.items.splice(player.inventory.items.indexOf(id), 1);
  eq.jewelry = [...(eq.jewelry ?? []), id];
}


/** Gives the first relic of the list this hero has not found yet; each relic is found once per hero for good. */
export function giveRelic(state: GameState, player: PlayerState, pool: string[]): string | undefined {
  const b = (player.badges ??= { base: {}, had: [], deeds: {}, got: [] });
  const seen = (b.seen ??= { foes: [], terrains: [] });
  const next = pool.find((id) => ITEMS[id] && !(seen.uniques ?? []).includes(id));
  if (!next) return undefined;
  (seen.uniques ??= []).push(next);
  player.inventory.items.push(next);
  log(state, { type: 'change', player: player.id, change: { what: 'item', item: next, amount: 1 } });
  wearIfFree(state, player, next);
  return next;
}
