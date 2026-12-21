import { describe, expect, it } from 'vitest';
import { SCENE_STORIES } from '../../content/src/world-stories';
import { QUEST_GOLD, QUEST_XP, RACES, WORLD_EVENTS, WORLD_LOCATIONS, WORLD_QUESTS, WORLD_ROADS, WORLD_SCENES, WORLD_TERRITORIES, territoryLocations } from '@hp/content';
import { applyWorld, finishGroups, groupLanding, landingOf, createGame, heroCharacter, knowsLocation, landAfterGame, newWorld, sceneChoices, worldRoads, type HeroWorld } from '../src/index';

const attrs = { ...RACES.humans.attributes };

describe('fixed world', () => {
  it('has 6 territories of 6 locations, 3 scenes each, all roads two-way, each territory connected and none crossing to another', () => {
    expect(WORLD_TERRITORIES).toHaveLength(6);
    for (const r of WORLD_TERRITORIES) expect(territoryLocations(r)).toHaveLength(6);
    const locs = Object.values(WORLD_LOCATIONS);
    expect(locs).toHaveLength(36);
    for (const l of locs) {
      expect(new Set(l.scenes).size).toBe(3);
      for (const s of l.scenes) expect(WORLD_SCENES[s]?.stages.start).toBeTruthy();
      for (const to of WORLD_ROADS[l.id]!) expect(WORLD_ROADS[to]).toContain(l.id);
    }
    for (const l of locs) for (const to of WORLD_ROADS[l.id]!) expect(WORLD_LOCATIONS[to]!.territory).toBe(l.territory);
    for (const r of WORLD_TERRITORIES) {
      const start = territoryLocations(r)[0]!.id;
      const seen = new Set([start]);
      const queue = [start];
      while (queue.length) for (const to of WORLD_ROADS[queue.shift()!]!) if (!seen.has(to)) (seen.add(to), queue.push(to));
      expect(seen.size).toBe(6);
    }
  });

  it('every location can be landed on and, from wherever the hero stands, walked to by roads of its own land', () => {
    const landed = new Set<string>();
    for (let i = 0; i < 2000; i++) landed.add(landingOf(`game-${i}`, `hero-${i % 5}`).location);
    expect([...landed].sort()).toEqual(Object.keys(WORLD_LOCATIONS).sort());
    for (const from of Object.values(WORLD_LOCATIONS)) {
      const seen = new Set([from.id]);
      const queue = [from.id];
      while (queue.length) for (const to of WORLD_ROADS[queue.shift()!]!) if (!seen.has(to)) (seen.add(to), queue.push(to));
      expect([...seen].sort()).toEqual(territoryLocations(from.territory).map((l) => l.id).sort());
    }
  });

  it('a hero cannot walk to a place of another land, even a land it has found', () => {
    const w: HeroWorld = { ...newWorld('humans', 'x'), territories: ['humans', 'myrmids'] };
    for (const l of territoryLocations('myrmids')) expect(() => applyWorld(w, attrs, { type: 'move', to: l.id })).toThrow();
  });

  it('starts at home with every home location known and no scene done', () => {
    const w = newWorld('keepers', 'h1');
    expect(w.location).toBe('keepers-tree');
    expect(w.known).toHaveLength(6);
    expect(w.territories).toEqual(['keepers']);
    expect(w.scenes).toEqual({});
  });

  it('moves one road a round and cannot walk into another territory', () => {
    let w = newWorld('keepers', 'h1');
    expect(() => applyWorld(w, attrs, { type: 'move', to: 'keepers-grove' })).toThrow();
    w = applyWorld(w, attrs, { type: 'move', to: 'keepers-glade' });
    expect(w.round).toBe(2);
    w = { ...w, event: undefined };
    w = applyWorld(w, attrs, { type: 'move', to: 'keepers-grove' });
    w = { ...w, event: undefined };
    expect(() => applyWorld(w, attrs, { type: 'move', to: 'flintborn-forge' })).toThrow();
    expect(w.territories).toEqual(['keepers']);
  });

  it('a road event must be answered before anything else', () => {
    let w: HeroWorld = newWorld('humans', 'h2');
    for (let i = 0; i < 40 && !w.event; i++) w = applyWorld(w, attrs, { type: 'move', to: worldRoads(w)[0]! });
    expect(w.event).toBeTruthy();
    expect(() => applyWorld(w, attrs, { type: 'move', to: worldRoads(w)[0]! })).toThrow();
    w = applyWorld(w, attrs, { type: 'event', option: 1 });
    expect(w.event).toBeUndefined();
    expect(w.last?.kind).toBe('event');
  });

  it('a scene is lived through once and its result tells the gains', () => {
    let w = newWorld('humans', 'h3');
    const scene = WORLD_LOCATIONS['humans-capital']!.scenes[0];
    w = applyWorld(w, attrs, { type: 'scene', scene, option: 0 });
    expect(w.scenes[scene]).toBe('done');
    expect(w.last?.roll).toBeTruthy();
    expect(w.last?.gains.length).toBeGreaterThan(0);
    expect(() => applyWorld(w, attrs, { type: 'scene', scene, option: 0 })).toThrow();
    expect(() => applyWorld(w, attrs, { type: 'scene', scene: WORLD_LOCATIONS['humans-fields']!.scenes[0], option: 0 })).toThrow();
  });

  it('a quest ends only by bringing its item back to the giver', () => {
    const q = WORLD_QUESTS.tankard!;
    let w: HeroWorld = { ...newWorld('flintborn', 'h4'), location: 'flintborn-feast' };
    w = applyWorld(w, attrs, { type: 'scene', scene: q.giver, option: 0 });
    expect(w.quests.tankard).toBe('active');
    expect(sceneChoices(w, q.giver).map((c) => c.index)).toEqual([1]);
    w = { ...w, location: 'humans-capital', territory: 'humans' };
    w = applyWorld(w, attrs, { type: 'scene', scene: q.finder, option: 0 });
    expect(w.items).toContain('tankard');
    w = { ...w, location: 'flintborn-feast', territory: 'flintborn' };
    expect(sceneChoices(w, q.giver).map((c) => c.index)).toEqual([0, 1]);
    w = applyWorld(w, attrs, { type: 'scene', scene: q.giver, option: 0 });
    expect(w.quests.tankard).toBe('done');
    expect(w.items).not.toContain('tankard');
    expect(w.scenes[q.giver]).toBe('done');
    expect(w.purse).toEqual({ xp: QUEST_XP, gold: QUEST_GOLD });
  });

  it('only a few scenes pay XP or gold on their own', () => {
    const paying = Object.values(WORLD_SCENES).filter((s) => s.stages.start!.options.some((o) => o.success.xp || o.success.gold) && !Object.values(WORLD_QUESTS).some((q) => q.giver === s.id));
    expect(paying.length).toBeGreaterThan(5);
    expect(paying.length).toBeLessThan(36);
  });

  it('the purse is paid into the next game', () => {
    const hero = { name: 'Ara', race: 'humans' as const, profession: 'warrior' as const, bonus: { com: 10 }, look: { head: 0, torso: 0, legs: 0 }, dice: { d6: 'ruby', d10: 'gold', d100: 'void' } as never,
      world: { ...newWorld('humans', 'h6'), purse: { xp: 120, gold: 8 } } };
    const plain = createGame('p1', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false }, [{ id: 'a', character: heroCharacter({ ...hero, world: undefined }, ['hunter']) }]);
    const paid = createGame('p1', { size: 'short', difficulty: 'normal', winMode: 'exploration', multiplayer: false }, [{ id: 'a', character: heroCharacter(hero, ['hunter']) }]);
    expect(paid.players[0]!.character.gold).toBe(plain.players[0]!.character.gold + 8);
    expect(paid.players[0]!.character.xp).toBe(plain.players[0]!.character.xp + 120);
    expect(paid.players[0]!.character.level).toBe(2);
  });

  it('lands once per game in a territory that stays on the map', () => {
    const w = newWorld('nomads', 'h5');
    const a = landAfterGame(w, 'game-1', 'h5');
    expect(a.arrival?.game).toBe('game-1');
    expect(a.territories).toContain(a.territory);
    expect(WORLD_LOCATIONS[a.location]!.territory).toBe(a.territory);
    expect(landAfterGame(a, 'game-1', 'h5')).toBe(a);
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) seen.add(landAfterGame(w, `g${i}`, 'h5').territory);
    expect(seen.size).toBe(6);
  });

  it('names only the landing place of a new territory; the rest stay unknown until visited', () => {
    const start = newWorld('keepers');
    for (const l of territoryLocations('keepers')) expect(knowsLocation(start, l.id)).toBe(true);
    let game = 0;
    let w = start;
    while (w.territory === 'keepers' && game < 50) w = landAfterGame(start, `g${game++}`, 'h');
    expect(w.territory).not.toBe('keepers');
    for (const l of territoryLocations(w.territory)) expect(knowsLocation(w, l.id)).toBe(l.id === w.location);
  });

  it('written scene stories have both languages, a drawing key, no placeholder line and no shouting', () => {
    for (const [id, story] of Object.entries(SCENE_STORIES)) {
      const scene = WORLD_SCENES[id]!;
      expect(scene, id).toBeTruthy();
      const texts = [story.text, story.pass, ...(story.fail ? [story.fail] : []), ...(story.act ? [story.act] : [])];
      for (const x of texts) {
        expect(x.pl.length, id).toBeGreaterThan(3);
        expect(x.en.length, id).toBeGreaterThan(3);
        expect(x.pl + x.en, id).not.toMatch(/Tu pojawi|goes here|!/);
      }
      expect(story.pic, id).toBeTruthy();
      if (scene.stages.start!.options[0]!.test) expect(story.fail, id).toBeTruthy();
    }
    expect(Object.keys(SCENE_STORIES).length).toBeGreaterThanOrEqual(16);
  });

  it('every scene and road event has a written story, with no placeholder line or shouting', () => {
    const all = (o: unknown): string[] => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(all) : []);
    for (const scene of Object.values(WORLD_SCENES)) for (const x of all(scene)) expect(x, scene.id).not.toMatch(/Tu pojawi|goes here|!/);
    for (const e of WORLD_EVENTS) {
      for (const x of all(e)) expect(x, e.id).not.toMatch(/Tu pojawi|goes here|!/);
      const tested = e.options.find((o) => o.test)!;
      expect(tested.success.text.pl.length + tested.failure!.text.pl.length, e.id).toBeGreaterThan(60);
    }
    expect(WORLD_EVENTS.length).toBeGreaterThanOrEqual(10);
  });

  it('lands games finished within 24 hours in the same place, and later ones anew', () => {
    const w = newWorld('nomads', 'h7');
    const t0 = '2026-12-21T08:00:00.000Z';
    const a = landAfterGame(w, 'g1', 'h7', { at: t0 });
    const b = landAfterGame(a, 'g2', 'h7', { at: '2026-12-22T07:00:00.000Z' });
    expect([b.territory, b.location]).toEqual([a.territory, a.location]);
    expect(b.arrival?.at).toBe(t0);
    expect(b.landed).toEqual(['g1', 'g2']);
    const places = new Set<string>();
    for (let i = 0; i < 40; i++) places.add(landAfterGame({ ...a, landed: [] }, `late-${i}`, 'h7', { at: '2026-12-22T09:00:00.000Z' }).location);
    expect(places.size).toBeGreaterThan(1);
  });

  it('puts a group that ends together in one place, following a member who landed within a day', () => {
    const fresh = newWorld('nomads', 'x');
    const other = newWorld('keepers', 'y');
    const at = '2026-12-21T10:00:00.000Z';
    const spot = groupLanding([fresh, other], 'g', 'g:party:1', at);
    const x = landAfterGame(fresh, 'g', 'x', { spot });
    const y = landAfterGame(other, 'g', 'y', { spot });
    expect([x.territory, x.location]).toEqual([y.territory, y.location]);
    const earlier = landAfterGame(newWorld('myrmids', 'z'), 'old', 'z', { at: '2026-12-21T01:00:00.000Z' });
    const follow = groupLanding([fresh, earlier], 'g2', 'g2:party:1', at);
    expect(follow).toMatchObject({ territory: earlier.territory, location: earlier.location });
  });

  it('groups heroes by party at the end, the rest alone', () => {
    const groups = finishGroups({ players: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] as never, parties: [{ id: 1, leader: 'a', members: ['a', 'b'], invited: [], cell: 0 }] });
    expect(groups).toEqual([{ key: 'party:1', ids: ['a', 'b'] }, { key: 'solo:c', ids: ['c'] }]);
  });
});
