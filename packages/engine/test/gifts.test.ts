import { describe, expect, it } from 'vitest';
import { GIFT_CARDS, isGift } from '@hp/content';
import {
  GIFTS_BUILT, PLENTY_ROUNDS, applyAction, cardPool, createGame, currentPlayer, legalActions, neighbours, playableCards, refreshCards, validateGrowth,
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
    expect(cardPool(p.character)).toContain('gift-breath');
    expect(s.log.filter((e) => e.type === 'gift')).toHaveLength(1);
    won(s, p);
    expect(s.log.filter((e) => e.type === 'gift')).toHaveLength(1);
  });

  it('a small map earns nothing', () => {
    const s = game('short');
    const p = currentPlayer(s);
    won(s, p);
    expect(cardPool(p.character).some(isGift)).toBe(false);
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
});
