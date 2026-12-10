import { describe, expect, it } from 'vitest';
import { dailyGold, DAILY_XP, createGame, dailyConfig, dailyDay, dailyDone, dailyRelicPool, isDailySeed, payDaily } from '../src';

describe('Daily Game', () => {
  it('knows its seeds, day and fixed setup', () => {
    expect(isDailySeed('daily-2026-12-10')).toBe(true);
    expect(isDailySeed('abc')).toBe(false);
    expect(dailyDay('daily-2026-12-10')).toBe(20261210);
    expect(dailyConfig('daily-2026-12-10')).toEqual(dailyConfig('daily-2026-12-10'));
    expect(dailyConfig('daily-2026-12-10').multiplayer).toBe(false);
  });
  it('remembers a finished day per hero', () => {
    expect(dailyDone({ x: { daily: 20261210 } }, 'daily-2026-12-10')).toBe(true);
    expect(dailyDone({ x: { daily: 20261209 } }, 'daily-2026-12-10')).toBe(false);
    expect(dailyDone(undefined, 'daily-2026-12-10')).toBe(false);
  });
  it('pays a relic, gold and XP once', () => {
    const state = createGame('daily-2026-12-10', dailyConfig('daily-2026-12-10'), [{ id: 'p', character: { name: 'A', race: 'humans', profession: 'warrior', bonus: { com: 10 }, missions: ['warrior'] } }]);
    const p = state.players[0]!;
    const gold = p.character.gold;
    const reward = dailyGold(p.character.level);
    const xp = p.character.xp;
    payDaily(state, p);
    expect(p.character.gold).toBe(gold + reward);
    expect(p.character.xp).toBeGreaterThanOrEqual(xp + DAILY_XP);
    const relic = dailyRelicPool(state.seed).find((id) => p.inventory.items.includes(id) || JSON.stringify(p.character.equipment).includes(id));
    expect(relic).toBeTruthy();
    payDaily(state, p);
    expect(p.character.gold).toBe(gold + reward);
  });
});
