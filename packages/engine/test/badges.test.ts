import { describe, expect, it } from 'vitest';
import { BADGES, DEFAULT_DICE, DEFAULT_LOOK } from '@hp/content';
import { badgeShare, badgesReached, createGame, heroCharacter, startBadges, withBadges, type GameState, type HeroBadges, type LogEntry } from '../src/index';
import { log } from '../src/progress';
import { onMap } from './helpers';

const character = (name: string, badges?: HeroBadges) =>
  ({ name, race: 'humans' as const, profession: 'warrior' as const, bonus: { com: 10 }, missions: ['hunter'], ...(badges ? { badges } : {}) });

const solo = (badges?: HeroBadges): GameState =>
  onMap(createGame('badges', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false }, [{ id: 'p', character: character('A', badges) }]));

const got = (g: GameState, id = 'p') => g.players.find((p) => p.id === id)!.badges!.got;
const badgeLogs = (g: GameState) => g.log.filter((e): e is Extract<LogEntry, { type: 'badge' }> => e.type === 'badge').map((e) => `${e.player}:${e.badge}`);
const hunt = (g: GameState, success = true): LogEntry =>
  ({ type: 'test', player: 'p', action: 'hunt', attribute: 'dex', result: { roll: 30, target: 50, success, margin: 20 }, gained: success ? ['food:1'] : [] });

describe('hero badges', () => {
  it('ids are unique and every badge has a name and a reason in both languages', () => {
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    for (const b of BADGES) expect(b.name.pl && b.name.en && b.why.pl && b.why.en).toBeTruthy();
  });

  it('the first fight always earns a badge, with a log entry for the reveal', () => {
    const g = solo();
    log(g, { type: 'combatStarted', player: 'p', foes: ['wolf'] });
    expect(got(g)).toContain('first-fight');
    expect(badgeLogs(g)).toContain('p:first-fight');
    log(g, { type: 'combatStarted', player: 'p', foes: ['wolf'] });
    expect(badgeLogs(g).filter((b) => b === 'p:first-fight')).toHaveLength(1);
  });

  it('finishing a game earns a badge for every hero in it, the win only for the winner', () => {
    const g = onMap(createGame('badges-multi', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: true }, [
      { id: 'a', character: character('A') }, { id: 'b', character: character('B') },
    ]));
    log(g, { type: 'won', player: 'a', mode: 'exploration', xp: 30 });
    expect(got(g, 'a')).toEqual(expect.arrayContaining(['first-journey', 'victor']));
    expect(got(g, 'b')).toContain('first-journey');
    expect(got(g, 'b')).not.toContain('victor');
  });

  it('hunts count up through the tiers and failed hunts do not count', () => {
    const g = solo();
    for (let i = 0; i < 14; i++) log(g, hunt(g));
    log(g, hunt(g, false));
    expect(got(g)).not.toContain('tracker');
    log(g, hunt(g));
    expect(got(g)).toContain('tracker');
    expect(got(g)).not.toContain('huntsman');
  });

  it('counts carry over from the hero’s earlier games, and an earned badge is not given again', () => {
    const kept: HeroBadges = { earned: { tracker: { at: '2026-11-01T00:00:00.000Z', game: 'old' } }, games: { old: { hunts: 29 } } };
    const g = solo(kept);
    log(g, hunt(g));
    expect(got(g)).toEqual(['huntsman']);
  });

  it('the hero keeps each game’s deeds and the badges with when they were earned', () => {
    const g = solo();
    log(g, { type: 'combatStarted', player: 'p', foes: ['wolf'] });
    const hero = withBadges(undefined, 'badges', badgeShare(g.players[0]!)!, '2026-11-28T10:00:00.000Z');
    expect(hero.earned['first-fight']).toEqual({ at: '2026-11-28T10:00:00.000Z', game: 'badges' });
    expect(hero.games.badges?.fights).toBe(1);
    // Writing the same share again changes nothing.
    expect(withBadges(hero, 'badges', badgeShare(g.players[0]!)!, '2026-11-29T10:00:00.000Z')).toEqual(hero);
  });

  it('deeds split over games played at the same time still earn the badge on the hero', () => {
    let hero = withBadges(undefined, 'g1', { deeds: { hunts: 9 }, got: [] }, '2026-11-28T10:00:00.000Z');
    hero = withBadges(hero, 'g2', { deeds: { hunts: 6 }, got: [] }, '2026-11-28T11:00:00.000Z');
    expect(hero.earned.tracker?.game).toBe('g2');
    // A new game starts from the totals of the others.
    expect(startBadges(hero, 'g3').base.hunts).toBe(15);
    expect(startBadges(hero, 'g2').base.hunts).toBe(9);
  });

  it('the hero brings its badges into a new game', () => {
    const badges: HeroBadges = { earned: {}, games: { old: { fights: 4 } } };
    const input = heroCharacter({ ...character('A'), look: DEFAULT_LOOK, dice: DEFAULT_DICE, badges }, ['hunter']);
    expect(input.badges).toEqual(badges);
  });

  it('a typical first game earns about five badges, not ten (Jacob, 2026-11-30)', () => {
    const firstGame = {
      fights: 8, foes: 12, games: 1, wins: 1, hunts: 8, fish: 4, herbs: 6, forage: 5, ores: 4, fragments: 45, deaths: 1,
      hungry: 2, rooms: 3, quests: 2, camps: 8, entries: 4, puzzles: 3, talks: 8, crits: 1, trades: 6, missions: 2,
      gold: 120, level: 3,
    };
    const earned = badgesReached(firstGame);
    expect(earned).toEqual(expect.arrayContaining(['first-fight', 'first-journey']));
    expect(earned.length).toBeGreaterThanOrEqual(3);
    expect(earned.length).toBeLessThanOrEqual(6);
  });
});
