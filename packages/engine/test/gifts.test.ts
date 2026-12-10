import { describe, expect, it } from 'vitest';
import { GIFT_CARDS, VAULT_RELICS, isGift } from '@hp/content';
import {
  GIFTS_BUILT, PLENTY_ROUNDS, Rng, STORM_DAMAGE, MEMORY_SHIELD, STAR_DAMAGE, combatMoves, combatTurn, startCombat, dailyConfig, dailyRunBefore, heroTest, payDaily, worldView, applyAction, cardPool, createGame, currentPlayer, legalActions, neighbours, playableCards, refreshCards, validateGrowth,
  type CharacterInput, type GameConfig, type GameState, type PlayerState,
} from '../src';
import { log } from '../src/progress';
import { onMap } from './helpers';

const hero: CharacterInput = { name: 'Ara', race: 'keepers', profession: 'wraith', bonus: {}, missions: ['hunter'] };
const cfg = (size: GameConfig['size'] = 'short'): GameConfig => ({ size, difficulty: 'normal', winMode: 'exploration', multiplayer: false });
const game = (size?: GameConfig['size'], seed = 'gifts') => onMap(createGame(seed, cfg(size), [{ id: 'p1', character: hero }]));
const won = (s: GameState, p: PlayerState) => log(s, { type: 'won', player: p.id, mode: 'exploration', xp: 0 });

describe('Gifts (Jacob, 2026-12-10)', () => {
  it('has 10 universal cards, each with its deed in both languages', () => {
    expect(GIFT_CARDS).toHaveLength(10);
    for (const c of GIFT_CARDS) {
      expect(c.gift).toBe(true);
      expect(c.why?.pl && c.why.en).toBeTruthy();
    }
    for (const id of GIFTS_BUILT) expect(isGift(id)).toBe(true);
  });

  it('a won game on a large map earns the Breath of the World, once', () => {
    const s = game('long');
    const p = currentPlayer(s);
    won(s, p);
    const breaths = () => s.log.filter((e) => e.type === 'gift' && e.card === 'gift-breath').length;
    expect(cardPool(p.character)).toContain('gift-breath');
    expect(breaths()).toBe(1);
    won(s, p);
    expect(breaths()).toBe(1);
  });

  it('a small map earns nothing', () => {
    const s = game('short');
    const p = currentPlayer(s);
    won(s, p);
    expect(cardPool(p.character)).not.toContain('gift-breath');
  });

  it('the 7th Daily Game finished earns the Shadow of the Path', () => {
    const s = onMap(createGame('daily-2026-12-10', cfg('medium'), [{ id: 'p1', character: hero }]));
    const p = currentPlayer(s);
    p.badges = { base: { dailies: 6 }, had: [], deeds: {}, got: [] };
    won(s, p);
    expect(cardPool(p.character)).toContain('gift-path');
  });

  it(`${PLENTY_ROUNDS} rounds without hunger earn the Gift of Plenty, hunger spoils it`, () => {
    const s = game();
    const p = currentPlayer(s);
    s.round = PLENTY_ROUNDS;
    log(s, { type: 'turnEnded', player: p.id, next: p.id, round: s.round });
    expect(cardPool(p.character)).not.toContain('gift-plenty');
    s.round = PLENTY_ROUNDS + 1;
    const hungry = game(undefined, 'gifts-hungry');
    const h = currentPlayer(hungry);
    log(hungry, { type: 'hungry', player: h.id, rounds: 1, vitalityLost: 1 });
    hungry.round = PLENTY_ROUNDS + 1;
    log(hungry, { type: 'turnEnded', player: h.id, next: h.id, round: hungry.round });
    expect(cardPool(h.character)).not.toContain('gift-plenty');
    log(s, { type: 'turnEnded', player: p.id, next: p.id, round: s.round });
    expect(cardPool(p.character)).toContain('gift-plenty');
  });

  it('a full hand gets the Gift to choose, like a new level', () => {
    const s = game('long');
    const p = currentPlayer(s);
    p.character.cards = ['a', 'b', 'c', 'd', 'e'];
    won(s, p);
    expect(p.character.cards).not.toContain('gift-breath');
    expect(p.character.newCards).toContain('gift-breath');
  });

  it('Breath of the World heals 4, lifts the longest ill and rests until camp', () => {
    let s = game();
    const p = currentPlayer(s);
    p.character.cards.push('gift-breath');
    p.character.vitality = p.character.maxVitality - 6;
    p.effects.push({ id: 'storm', attribute: 'all', amount: -10, untilRound: s.round + 3 });
    const before = p.character.vitality;
    s = applyAction(s, 'p1', { type: 'card', card: 'gift-breath' });
    const me = currentPlayer(s);
    expect(me.character.vitality).toBe(before + 4);
    expect(me.effects.some((e) => e.id === 'storm')).toBe(false);
    expect(playableCards(s, me)).not.toContain('gift-breath');
    me.character.vitality -= 2;
    refreshCards(me);
    expect(playableCards(s, me)).toContain('gift-breath');
  });

  it('Gift of Plenty turns 1 ration into 3', () => {
    let s = game();
    const p = currentPlayer(s);
    p.character.cards.push('gift-plenty');
    p.character.food = 1;
    s = applyAction(s, 'p1', { type: 'card', card: 'gift-plenty' });
    expect(currentPlayer(s).character.food).toBe(3);
  });

  it('Shadow of the Path makes the next step cost no Speed', () => {
    for (let i = 0; i < 40; i++) {
      let s = game('short', `path-${i}`);
      const p = currentPlayer(s);
      const to = neighbours(s.map, p.position).find((n) => legalActions(s, p.id).some((a) => a.type === 'move' && a.to === n));
      if (to === undefined) continue;
      p.character.cards.push('gift-path');
      s = applyAction(s, 'p1', { type: 'card', card: 'gift-path' });
      const speed = currentPlayer(s).speedLeft;
      s = applyAction(s, 'p1', { type: 'move', to });
      const me = currentPlayer(s);
      expect(me.position).toBe(to);
      expect(me.speedLeft).toBe(speed);
      expect(me.counters.freeStep).toBeUndefined();
      return;
    }
    throw new Error('no map to step on');
  });

  it('a carried Gift is a valid card of any profession', () => {
    expect(() => validateGrowth({ ...hero, growth: { level: 1, xp: 0, attributes: { str: 30, dex: 30, int: 30, wil: 30, cha: 30, com: 30 } as never, maxVitality: 10, stamina: 3, unspentPoints: 0, skills: {}, cards: ['gift-breath'] } })).not.toThrow();
  });

  it('a Stone game won without dying earns the Eye of the Stone; a death spoils it', () => {
    const s = game();
    const p = currentPlayer(s);
    log(s, { type: 'won', player: p.id, mode: 'stone', xp: 0 });
    expect(cardPool(p.character)).toContain('gift-stone-eye');
    const d = game(undefined, 'gifts-died');
    const q = currentPlayer(d);
    q.counters.deaths = 1;
    log(d, { type: 'won', player: q.id, mode: 'stone', xp: 0 });
    expect(cardPool(q.character)).not.toContain('gift-stone-eye');
  });

  it('Eye of the Stone peeks at up to 3 fragments around, then rests until camp', () => {
    let s = game('long');
    const p = currentPlayer(s);
    p.character.cards.push('gift-stone-eye');
    const before = p.revealed.length;
    s = applyAction(s, 'p1', { type: 'card', card: 'gift-stone-eye' });
    const me = currentPlayer(s);
    const seen = me.revealed.length - before;
    expect(seen).toBeGreaterThan(0);
    expect(seen).toBeLessThanOrEqual(3);
    expect(playableCards(s, me)).not.toContain('gift-stone-eye');
  });

  it('the last vault relic found earns the Whisper of the Old Ones', () => {
    const s = game();
    const p = currentPlayer(s);
    const all = [...new Set(Object.values(VAULT_RELICS).flat())];
    p.badges = { base: {}, had: [], deeds: {}, got: [], seen: { foes: [], terrains: [], uniques: all } };
    log(s, { type: 'change', player: p.id, change: { what: 'item', item: all[0]!, amount: 1 } });
    expect(cardPool(p.character)).toContain('gift-whisper');
  });

  it('Whisper of the Old Ones turns one failed test into a pass, once a game', () => {
    const s = game();
    const p = currentPlayer(s);
    p.character.cards.push('gift-whisper');
    p.character.attributes.str = -500;
    const rng = new Rng(7);
    const first = heroTest(worldView(s), p, 'str', rng);
    expect(first.success).toBe(true);
    expect(first.rerolled).toBe('gift-whisper');
    expect(heroTest(worldView(s), p, 'str', rng).success).toBe(false);
  });

  it('counts Daily Games finished day after day', () => {
    expect(dailyRunBefore([20261204, 20261205, 20261206, 20261207, 20261208, 20261209], 20261210)).toBe(6);
    expect(dailyRunBefore([20261208], 20261210)).toBe(0);
    expect(dailyRunBefore([20261130, 20261201], 20261202)).toBe(2);
  });

  it('the 7th Daily Game in a row earns the Blessing of the Day, which gives +10 for 6 rounds once a game', () => {
    const seed = 'daily-2026-12-10';
    let s = onMap(createGame(seed, dailyConfig(seed), [{ id: 'p1', character: { ...hero, dailyDays: [20261204, 20261205, 20261206, 20261207, 20261208, 20261209] } }]));
    const p = currentPlayer(s);
    expect(p.counters.dailyRun).toBe(6);
    payDaily(s, p);
    expect(cardPool(p.character)).toContain('gift-blessing');
    if (!p.character.cards.includes('gift-blessing')) p.character.cards.push('gift-blessing');
    s = applyAction(s, 'p1', { type: 'card', card: 'gift-blessing' });
    const me = currentPlayer(s);
    expect(me.effects.find((e) => e.id === 'blessing')).toMatchObject({ amount: 10, untilRound: s.round + 6 });
    refreshCards(me);
    expect(playableCards(s, me)).not.toContain('gift-blessing');
  });

  describe('in a fight', () => {
    const fighter = () => {
      const s = game();
      const p = currentPlayer(s);
      p.character.vitality = p.character.maxVitality = 40;
      return { s, p };
    };

    it('Wrath of the Storm deals 8 past armour, stuns, and rests until camp', () => {
      const { s, p } = fighter();
      p.character.cards.push('gift-storm');
      const combat = startCombat(worldView(s), ['bear']);
      const before = combat.foes[0]!.vitality;
      const { events } = combatTurn(worldView(s), p, combat, { move: 'card', card: 'gift-storm', target: 'bear-1' }, new Rng(3));
      expect(events.some((e) => e.type === 'status' && e.what === 'storm' && e.amount === STORM_DAMAGE)).toBe(true);
      expect(before - combat.foes[0]!.vitality).toBeGreaterThanOrEqual(STORM_DAMAGE);
      expect(combatMoves(p, combat).some((m) => m.move === 'card' && m.card === 'gift-storm')).toBe(false);
    });

    it('Shield of Memories takes the next 6 damage', () => {
      for (let seed = 1; seed < 60; seed++) {
        const { s, p } = fighter();
        p.character.cards.push('gift-shield');
        const combat = startCombat(worldView(s), ['bear']);
        const { events } = combatTurn(worldView(s), p, combat, { move: 'card', card: 'gift-shield' }, new Rng(seed));
        const took = events.filter((e) => e.type === 'status' && e.what === 'memoryHit').reduce((n, e) => n + ((e as { amount?: number }).amount ?? 0), 0);
        if (!took) continue;
        expect(took + (combat.memoryShield ?? 0)).toBe(MEMORY_SHIELD);
        return;
      }
      throw new Error('the bear never landed a blow');
    });

    it('Call of the Wild Star bites a foe for 3 every round', () => {
      const { s, p } = fighter();
      p.character.cards.push('gift-star');
      const combat = startCombat(worldView(s), ['bear']);
      combatTurn(worldView(s), p, combat, { move: 'card', card: 'gift-star' }, new Rng(4));
      expect(combat.starShade).toBe(true);
      const { events } = combatTurn(worldView(s), p, combat, { move: 'parry' }, new Rng(5));
      expect(events.some((e) => e.type === 'status' && e.what === 'starHit' && e.amount === STAR_DAMAGE)).toBe(true);
    });

    it('Echo of the Master repeats the last profession card without spending its use', () => {
      const s = onMap(createGame('echo', cfg(), [{ id: 'p1', character: { name: 'A', race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['hunter'] } }]));
      const p = currentPlayer(s);
      p.character.vitality = p.character.maxVitality = 60;
      p.character.cards.push('gift-echo');
      const combat = startCombat(worldView(s), ['bear']);
      expect(combatMoves(p, combat).some((m) => m.move === 'card' && m.card === 'gift-echo')).toBe(false);
      combatTurn(worldView(s), p, combat, { move: 'card', card: 'warrior-rations' }, new Rng(2));
      const left = p.counters['spent:warrior-rations'];
      expect(combat.lastCard?.card).toBe('warrior-rations');
      const { events } = combatTurn(worldView(s), p, combat, { move: 'card', card: 'gift-echo' }, new Rng(3));
      expect(events.some((e) => e.type === 'status' && e.what === 'echo')).toBe(true);
      expect(p.counters['spent:warrior-rations']).toBe(left);
      expect(p.counters['used:gift-echo']).toBe(1);
    });
  });

  it('25 foes in one game earn the Wrath of the Storm; 5 tamed beasts the Call of the Wild Star', () => {
    const s = game();
    const p = currentPlayer(s);
    p.badges = { base: { tamed: 4 }, had: [], deeds: { foes: 24 }, got: [] };
    log(s, { type: 'combat', player: p.id, event: { type: 'foeDown', uid: 'wolf-1', enemy: 'wolf' } });
    expect(cardPool(p.character)).toContain('gift-storm');
    log(s, { type: 'companion', player: p.id, uid: 'pet-wolf-1', tame: true, bond: 3 } as never);
    expect(cardPool(p.character)).toContain('gift-star');
  });

  it('a won game with life never under 30% earns the Shield; with 3 quests and no flight the Echo', () => {
    const s = game();
    const p = currentPlayer(s);
    p.badges = { base: {}, had: [], deeds: { quests: 3 }, got: [] };
    won(s, p);
    expect(cardPool(p.character)).toEqual(expect.arrayContaining(['gift-shield', 'gift-echo']));
    const low = game(undefined, 'gifts-low');
    const q = currentPlayer(low);
    q.badges = { base: {}, had: [], deeds: { quests: 3 }, got: [] };
    q.character.vitality = 1;
    log(low, { type: 'combatEnded', player: q.id, result: 'fled', xp: 0 });
    q.character.vitality = q.character.maxVitality;
    won(low, q);
    expect(cardPool(q.character)).not.toContain('gift-shield');
    expect(cardPool(q.character)).not.toContain('gift-echo');
  });
});
