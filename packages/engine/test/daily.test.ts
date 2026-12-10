import { describe, expect, it } from 'vitest';
import { dailyGold, dailyXp, createGame, dailyConfig, dailyDay, dailyDone, dailyRelicPool, isDailySeed, payDaily } from '../src';

describe('Daily Game', () => {
  it('knows its seeds, day and fixed setup', () => {
    expect(isDailySeed('daily-2026-12-10')).toBe(true);
    expect(isDailySeed('abc')).toBe(false);
    expect(dailyDay('daily-2026-12-10')).toBe(20261210);
    expect(dailyConfig('daily-2026-12-10')).toEqual(dailyConfig('daily-2026-12-10'));
    expect(dailyConfig('daily-2026-12-10').multiplayer).toBe(false);
  });
  it('varies the day and never drops below normal difficulty', () => {
    const ds = new Set<string>();
    for (let d = 1; d <= 60; d++) { const c = dailyConfig(`daily-2026-12-${d}`); ds.add(c.difficulty); expect(c.difficulty).not.toBe('easy'); }
    expect(ds.size).toBeGreaterThan(1);
    expect(dailyXp({ size: 'medium', difficulty: 'normal', winMode: 'stone', multiplayer: false })).toBe(60);
    expect(dailyXp({ size: 'medium', difficulty: 'hard', winMode: 'stone', multiplayer: false })).toBe(90);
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
    expect(p.character.xp).toBeGreaterThanOrEqual(xp + dailyXp(state.config));
    const relic = dailyRelicPool(state.seed).find((id) => p.inventory.items.includes(id) || JSON.stringify(p.character.equipment).includes(id));
    expect(relic).toBeTruthy();
    payDaily(state, p);
    expect(p.character.gold).toBe(gold + reward);
  });
});
