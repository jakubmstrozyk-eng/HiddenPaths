// A rule-of-thumb bot shared by the balance table (`pnpm sim`) and the local multiplayer check (`pnpm multi:local`).
// It is a canary for rule changes, not a model of a strong player. Not part of the game bundle (not exported from index).
import type { Action, GameState, PlayerState } from './index';
import type { Rng } from './rng';
import { keyCells } from './modes';
import { isKeyCard } from '@hp/content';

const has = (acts: Action[], pred: (a: Action) => boolean) => acts.find(pred);

export function botAction(g: GameState, me: PlayerState, acts: Action[], rng: Rng): Action {
  const c = me.character;
  const hpShare = c.vitality / c.maxVitality;

  if (me.combat) {
    const moves = acts.filter((a) => a.type === 'combat');
    const potion = hpShare < 0.35 ? acts.find((a) => a.type === 'use') : undefined;
    if (potion) return potion;
    const attacks = moves.filter((a) => a.type === 'combat' && a.move.move === 'attack');
    const cards = moves.filter((a) => a.type === 'combat' && a.move.move === 'card');
    // Each skill card first thing in a fight (buffs and area attacks pay off early), then plain attacks with an occasional card.
    const used = me.combat.once ?? [];
    const fresh = cards.filter((a) => a.type === 'combat' && a.move.move === 'card' && !used.includes(a.move.card));
    if (fresh.length) return fresh[0]!;
    if (cards.length && rng.next() < 0.25) return cards[rng.int(cards.length)]!;
    if (attacks.length) {
      // The foe with the least vitality first.
      const foes = me.combat.foes.filter((f) => f.vitality > 0).sort((a, b) => a.vitality - b.vitality);
      const best = attacks.find((a) => a.type === 'combat' && a.move.move === 'attack' && a.move.target === foes[0]?.uid);
      return best ?? attacks[rng.int(attacks.length)]!;
    }
    return moves[rng.int(moves.length)] ?? acts[0]!;
  }
  if (me.pendingEvent) {
    const opts = acts.filter((a) => a.type === 'event' || a.type === 'puzzle' || a.type === 'keepCards');
    // A Key: try for it only when fit; its last choice walks away for now.
    if (isKeyCard(me.pendingEvent.card) && opts.length > 1 && !me.pendingEvent.puzzle) {
      const ways = opts.filter((a) => a.type === 'event');
      if (hpShare < 0.6) return ways[ways.length - 1] ?? opts[0]!;
      return ways[rng.int(Math.max(1, ways.length - 1))] ?? opts[0]!;
    }
    return opts[rng.int(opts.length)] ?? acts[0]!;
  }
  // Profession tricks that cost nothing but a turn: the Runemaster reinforces armour in towns.
  // A won duel: take the first thing; attack a rival here who holds a Key or the Stone, when healthy and stronger now.
  const loot = acts.find((a) => a.type === 'loot');
  if (loot) return loot;
  const attack = acts.find((a): a is Extract<Action, { type: 'attack' }> => {
    if (a.type !== 'attack') return false;
    const t = g.players.find((p) => p.id === a.target);
    // A teammate in co-op is never worth it for the bot.
    return !!t && g.config.winMode !== 'keys' && ((t.counters.keys ?? 0) > 0 || t.hasStone) && hpShare > 0.7 && t.character.vitality < c.vitality;
  });
  if (attack) return attack;
  const reinforce = acts.find((a) => a.type === 'reinforce');
  if (reinforce) return reinforce;
  const keep = has(acts, (a) => a.type === 'keepCards');
  if (keep) return keep;
  const eat = has(acts, (a) => a.type === 'eat');
  if (eat) return eat;
  const enter = acts.filter((a) => a.type === 'enter');
  if (enter.length) return enter[rng.int(enter.length)]!;

  const camp = acts.find((a) => a.type === 'camp' && !a.card && !a.research);
  if (camp && (hpShare < 0.55 || me.actionsSinceCamp >= 5)) return camp;
  const terrain = (name: string) => acts.find((a) => a.type === 'terrain' && a.action === name);
  if (c.food <= 2) {
    const buy = acts.find((a) => a.type === 'buy' && a.item === 'food');
    if (buy && c.gold >= 1) return buy;
    const hunt = terrain('hunt') ?? terrain('swim');
    if (hunt) return hunt;
  }
  // Quests posted on a board: take what comes, hand in what is ready.
  const hand = acts.find((a) => a.type === 'quest' && a.op === 'handIn');
  if (hand) return hand;
  // Wear and use what helps.
  const equip = acts.find((a) => a.type === 'equip');
  if (equip && rng.next() < 0.5) return equip;
  const work = ['gather', 'herbalism', 'mine', 'hunt'].map(terrain).filter(Boolean) as Action[];
  if (work.length && rng.next() < 0.3) return work[rng.int(work.length)]!;

  // Walk toward a fragment not seen yet.
  const seen = new Set(me.revealed);
  const moves = acts.filter((a): a is Extract<Action, { type: 'move' }> => a.type === 'move');
  // In a keys game the bot cheats: it knows where the hidden Keys wait (a test tool, not a player).
  const keys = keyCells(g);
  if (keys.length && moves.length && rng.next() < 0.8) {
    const w = g.map.width;
    const d = (a: number, b: number) => Math.abs((a % w) - (b % w)) + Math.abs(Math.floor(a / w) - Math.floor(b / w));
    const near = (to: number) => Math.min(...keys.map((k) => d(to, k)));
    const best = [...moves].sort((x, y) => near(x.to) - near(y.to))[0]!;
    if (near(best.to) < near(me.position)) return best;
  }
  const fresh = moves.filter((a) => !seen.has(a.to));
  if (fresh.length) return fresh[rng.int(fresh.length)]!;
  if (moves.length && rng.next() < 0.8) return moves[rng.int(moves.length)]!;
  const end = acts.find((a) => a.type === 'endTurn');
  return end ?? acts[rng.int(acts.length)]!;
}

