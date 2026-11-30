import { ITEMS, type ArmourSlot } from '@hp/content';
import { armourPiece, heroArmour, type Equipment, type PlayerState } from '@hp/engine';
import type { Gear } from './HeroArt';

const SLOTS: ArmourSlot[] = ['head', 'arms', 'torso', 'legs'];

/** What the hero wears, piece by piece, so the figure shows each item in its own shape (Jacob, 2026-11-30). */
export function gearOfEquipment(eq: Equipment): Gear {
  const actor = { character: { equipment: eq } } as Parameters<typeof armourPiece>[0];
  const values = { head: 0, arms: 0, torso: 0, legs: 0 };
  const pieces: Gear['pieces'] = {};
  for (const slot of SLOTS) {
    const id = armourPiece(actor, slot);
    if (!id) continue;
    pieces[slot] = id;
    const item = ITEMS[id];
    values[slot] = item?.kind === 'armour' ? item.value : 0;
  }
  return { ...values, pieces, shield: eq.shield, weapon: eq.weapon };
}

/** The same, with the armour values a fight counts (cards, spells and reinforcement included). */
export function heroGear(me: PlayerState, weapon = me.character.equipment.weapon): Gear {
  return { ...gearOfEquipment(me.character.equipment), ...heroArmour(me), weapon };
}
