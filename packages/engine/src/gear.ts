import { ITEMS } from '@hp/content';
import { log } from './progress';
import type { GameState, PlayerState } from './state';

/**
 * Puts a newly won piece of armour or a shield on at once when that part of the body is bare
 * (Jacob, 2026-11-30). A piece that would push off something already worn waits in the bag,
 * where it can be put on with one tap. The hero always holds a weapon, so a won weapon waits too.
 */
export function wearIfFree(state: GameState, player: PlayerState, id: string): boolean {
  const item = ITEMS[id];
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
  } else return false;
  log(state, { type: 'change', player: player.id, change: { what: 'item', item: id, amount: 0 } });
  return true;
}
