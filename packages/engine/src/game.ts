import { dailyDay, dailyRunBefore, isDailySeed, payDaily } from './daily';
import { ATTRIBUTES, ITEMS, QUIET_CARD, TERRAINS, bookReading, jewelrySlot } from '@hp/content';
import { ensureJewelry, removeJewelry, wearJewelry } from './gear';
import { cardPool, createCharacter, growthOf, keepCards, spendPoints } from './character';
import { bondCompanions, CAMP_CARDS, RESEARCH_STAMINA, campCard, canCampCard, canCook, canSeason, cook, eatMeal, levitating, playCard, playableCards, refreshCards, trimMeals } from './cards';
import { combatMoves, combatTurn, drinkPotion, heroArmour, startCombat, type CombatMove } from './combat';
import { afterJointMove, endJoint, jointMover, jointTurnFor, maybeStartJoint } from './joint';
import { afterPvpMove, attackBlock, pvpTurnFor, registerPvp, startDuel, takeLoot } from './pvp';
import { DIFFICULTIES, isTeamMode, type GameConfig, type WinMode } from './config';
import { EngineError } from './errors';
import { ALL_EVENT_IDS, answerPuzzle, chooseEventOption, drawEvent, drawTownEvent, drawsEvent, eventOptions, giveItem, resetEventXp, runOutcomes, startEvent, tickConditions, winCombat } from './events';
import { EXIT_SPEED, canAfford, canDescend, enterRoom, rememberBoss, retreat, roomMoves, settleRoom, placeDungeon, woundBoss } from './dungeon';
import { generateMap, insideMap, landAt, neighbours, validateMapSetup } from './mapgen';
import { readableScrolls, scrollOf, selfSpell, spendScroll, teleportTargets } from './scrolls';
import { explorationProgress, gainXp, log, respawn, reveal, worldView } from './progress';
import { payUnscathed } from './missions';
import { startBadges } from './badges';
import { beastEnemyFor, beastLair, darkWave, evictDark, fightsBeast, initMode, isKeysMode, keyCardAt, keyCount, keyLeader, modeAfter, openKey, modeArrive, modeWon, openNeighbours, slayBeast, teamOf, trackMode } from './modes';
import { PURSE_MAX } from './world';
import { beginJournal, canWriteJournal, combatJournal, journalOf, noteLog, payVows, startJournal, writeJournal } from './journal';
import { Rng, seedFromString } from './rng';
import { OUTSIDE, SIDES, type Action, type GameState, type NewPlayer, type PlayerState, type Side } from './state';
import type { GameMap } from './mapgen';
import { coverForgotten, deplete, renewForRebirth, DEPLETING_ACTIONS } from './tiles';
import { availableTerrainActions, clearRetry, effectBonus, heroTest, isWater, runTerrainAction } from './terrain';
import { ENDS_ROUND, startSpeed } from './cardsHigh';
import { PARTY_COUNTERS, answerInvite, claimCard, holdsCard, invitable, invite as partyInvite, invitedBy, leave as leaveParty, partyOf, partyRoutes, passTurn as partyPassTurn, planFor, propose as partyPropose, proposeTogether, releaseCard, reportCard, settleParties, shareOutcome, snapshot as partySnapshot, vote as partyVote, type Party } from './party';
import { answerOffer, companionsHere, makeOffer, noteMeetings, offersFor, together } from './meeting';
import { shareQuest, bountyAt, canTakeQuest, dropQuest, handInQuest, offeredQuests, pinBoard, progressQuests, questsToHandIn, takeQuest } from './quests';
import {
  availableServices, buy, buyPrice, canSmelt, mysticStock, portalTargets, reinforce, reinforceSlots, sell, sellPrice, shopStock, smelt, useService, usePortal,
} from './towns';

export type { Action, GameState, LogEntry, NewPlayer, PlayerState } from './state';
export { worldView } from './progress';

/** Log entries kept in the game state. */
export const LOG_LIMIT = 150;

/** XP for winning, from the "Tryby Gry" chapter. */
export const WIN_XP: Record<WinMode, number> = { stone: 40, exploration: 30, beast: 45, caravan: 40, shards: 40, escape: 40, contracts: 35, dungeon: 40, keys: 40, keyHunt: 40 };

/** Did this hero win the game: alone, or with the team in a team mode? */
export const wonBy = (state: Pick<GameState, 'winner' | 'teamWin' | 'winners'>, playerId: string) => state.winner === playerId || (!!state.teamWin && state.winner !== null && (!state.winners || state.winners.includes(playerId)));

/** `teams`: groups of players who are each other's Nakama (Keys game); players in none of them play alone. */
export function createGame(seed: string, config: GameConfig, newPlayers: NewPlayer[], teams?: string[][]): GameState {
  if (newPlayers.length < 1 || newPlayers.length > 4) throw new EngineError('game.players', 'A game has 1 to 4 players.');
  if (!config.multiplayer && newPlayers.length !== 1) throw new EngineError('game.players', 'A single player game has 1 player.');
  const rng = new Rng(seedFromString(seed));
  if (config.map) validateMapSetup(config.map);
  const map = generateMap(config.map ?? config.size, rng);
  // The Stone of Beginnings lies in the middle of the map only in the Stone game; elsewhere it is an ordinary fragment (Jacob, 2026-12-07).
  if (config.winMode !== 'stone') for (const c of map.cells) if (c.terrain === 'core') c.terrain = 'fields';
  const settings = DIFFICULTIES[config.difficulty];
  const taken: number[] = [];
  const players = newPlayers.map((p): PlayerState => {
    const character = createCharacter(p.character, settings.startFood);
    const inventory = p.character.growth?.inventory ? structuredClone(p.character.growth.inventory) : { materials: {}, herbs: {}, items: [] };
    const startGrowth = growthOf(character, inventory);
    // Every hero starts outside the map and chooses a side to step in from (Jacob, 2026-11-24).
    return {
      id: p.id,
      character,
      position: OUTSIDE,
      start: OUTSIDE,
      respawnAt: OUTSIDE,
      revealed: [],
      speedLeft: character.speed + (character.cards.includes('wraith-runner') ? 1 : 0),
      staminaLeft: character.stamina,
      cameFrom: null,
      roundsWithoutFood: 0,
      actionsSinceCamp: 0,
      // A hero from earlier games brings its bag along (Jacob, 2026-11-26).
      inventory,
      startGrowth,
      effects: [],
      conditions: [],
      counters: {},
      crossedRiver: false,
      pendingEvent: null,
      combat: null,
      hasStone: false,
      // The hero journal comes along from earlier games (Jacob, 2026-11-27).
      journal: startJournal(p.character.journal, character.level, character.xp, character.gold),
      // Hero badges: counts carry over from the hero's other games (Jacob, 2026-11-28).
      badges: startBadges(p.character.badges, seed),
    };
  });
  // Initiative: higher Dexterity acts first; seat order breaks ties.
  const turnOrder = players
    .map((p, seat) => ({ id: p.id, dex: p.character.attributes.dex, seat }))
    .sort((a, b) => b.dex - a.dex || a.seat - b.seat)
    .map((p) => p.id);
  const eventDeck = rng.shuffle(ALL_EVENT_IDS);
  // The dungeon has its own rng, so the rest of a seeded game plays out as it did before dungeons.
  const dungeon = placeDungeon(map, config, new Rng(seedFromString(`${seed}:dungeon`)));
  const recentEvents = [...new Set(newPlayers.flatMap((p) => p.character.badges?.seen?.events ?? []))];
  const state: GameState = { seed, rng: rng.state, config, map, players, turnOrder, turnIndex: 0, round: 1, eventDeck, ...(recentEvents.length ? { recentEvents } : {}), winner: null, version: 0, log: [], logSeq: 0, ...(dungeon ? { dungeon } : {}) };
  if (teams && isTeamMode(config.winMode) && newPlayers.length > 1) {
    const ids = new Set(newPlayers.map((p) => p.id));
    const groups = teams.map((t) => t.filter((id) => ids.has(id))).filter((t) => t.length);
    const grouped = new Set(groups.flat());
    state.teams = [...groups, ...newPlayers.filter((p) => !grouped.has(p.id)).map((p) => [p.id])];
  }
  initMode(state);
  // A shared journey: all heroes start as one party, led by the host (the first seat).
  if (config.journey && config.multiplayer && players.length >= 2) {
    state.parties = [{ id: 1, leader: players[0]!.id, members: players.map((p) => p.id), invited: [], cell: OUTSIDE }];
    state.partySeq = 1;
  }
  for (const p of state.players) beginJournal(state, p);
  // The fixed world's purse: XP and gold earned there since the last game come in now (Jacob, 2026-11-28).
  newPlayers.forEach((np, i) => {
    const purse = np.character.purse;
    if (!purse) return;
    const player = state.players[i]!;
    const clamp = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(PURSE_MAX, Math.floor(n))) : 0);
    player.character.gold += clamp(purse.gold);
    if (clamp(purse.xp)) gainXp(state, player, clamp(purse.xp));
  });
  // The Daily Games finished on the days just before this one, for the Blessing of the Day (a Gift).
  if (isDailySeed(seed)) newPlayers.forEach((np, i) => {
    const run = dailyRunBefore(np.character.dailyDays, dailyDay(seed));
    if (run) state.players[i]!.counters.dailyRun = run;
  });
  return state;
}

export function currentPlayer(state: GameState): PlayerState {
  // A won duel: the winner picks the loser's thing first.
  if (state.loot) return state.players.find((p) => p.id === state.loot!.winner)!;
  // A joint fight holds the main turn: the hero whose move it is in the fight acts now.
  const mover = jointMover(state);
  if (mover) return mover;
  const id = state.turnOrder[state.turnIndex]!;
  return state.players.find((p) => p.id === id)!;
}

/**
 * A river flows vertically, so it blocks only the vertical way on until the hero swims across: entering from below
 * shuts the way up, entering from above shuts the way down. Sideways and back where they came from stay open
 * (Jacob 2026-12-17).
 */
function blockedByRiver(state: GameState, player: PlayerState, to: number): boolean {
  if (landAt(state.map, player.position) !== 'river' || player.crossedRiver || levitating(state, player)) return false;
  if (to === player.cameFrom || player.cameFrom === null) return false;
  if (landAt(state.map, to) === 'river') return false;
  const w = state.map.width;
  const row = (i: number) => Math.floor(i / w);
  const entered = Math.sign(row(player.position) - row(player.cameFrom)); // +1 came from above, -1 from below, 0 from the side
  const step = Math.sign(row(to) - row(player.position));
  return entered !== 0 && step === entered;
}

/** Jacob's rule (2026-11-23): stepping onto a fragment also costs 1 Stamina, besides its Speed. */
export const MOVE_STAMINA = 1;

/**
 * The fragment in the middle of a side of the map: the first step from the starting place on that side.
 * On a shaped map it is the fragment furthest out on that side, nearest the middle line.
 */
export function entryCell(map: Pick<GameMap, 'width' | 'height'> & { cells?: GameMap['cells'] }, side: Side): number {
  const midX = Math.floor((map.width - 1) / 2);
  const midY = Math.floor((map.height - 1) / 2);
  if (!map.cells) {
    const [x, y] = side === 'N' ? [midX, 0] : side === 'S' ? [midX, map.height - 1] : side === 'W' ? [0, midY] : [map.width - 1, midY];
    return y * map.width + x;
  }
  const land = map.cells.filter(insideMap);
  const vertical = side === 'N' || side === 'S';
  const out = (c: { x: number; y: number }) => (side === 'N' ? -c.y : side === 'S' ? c.y : side === 'W' ? -c.x : c.x);
  const across = (c: { x: number; y: number }) => Math.abs(vertical ? c.x - midX : c.y - midY);
  return [...land].sort((a, b) => out(b) - out(a) || across(a) - across(b) || a.index - b.index)[0]!.index;
}

export const isOutside = (player: Pick<PlayerState, 'position'>) => player.position === OUTSIDE;

/**
 * Speed a step costs. Jacob (2026-11-29): it is set by the fragment the hero stands on and leaves,
 * not by where they go: 2 to leave hard terrain, 1 otherwise; 1 to leave the Stone (Jacob, 2026-11-30)
 * and 1 for the first step onto the map. The Explorer (Sense of Direction) or a levitating Mystic always pay 1 on hard terrain.
 * The same for every direction, so if a hero can step at all, they can step any way.
 */
export function moveCost(state: GameState, from: number, player?: PlayerState): number {
  if (from === OUTSIDE) return 1;
  const terrain = landAt(state.map, from);
  if (terrain === 'core') return 1;
  const light = !!player && (player.character.cards.includes('explorer-direction') || levitating(state, player));
  return TERRAINS[terrain].hard && !light ? 2 : 1;
}

/** Enough Speed and Stamina left for one more step from where the hero stands. */
const canStep = (state: GameState, player: PlayerState) => (player.counters.freeStep && !isOutside(player) ? 0 : moveCost(state, player.position, player)) <= player.speedLeft && player.staminaLeft >= MOVE_STAMINA;

function canCamp(state: GameState, player: PlayerState): { ok: boolean; cost: number } {
  const terrain = landAt(state.map, player.position);
  if (terrain === 'core' || !TERRAINS[terrain].actions.includes('camp')) return { ok: false, cost: 0 };
  // No camp without Stamina, anywhere (Jacob, 2026-12-04): at least 1 must be left; in the open the camp takes it.
  const cost = terrain === 'cave' || TERRAINS[terrain].settlement ? 0 : 1;
  return { ok: player.staminaLeft >= 1, cost };
}

/** Researcher: the Mystic may spend 1 more Stamina at camp to study, for a permanent +1 Intelligence. */
function canResearch(state: GameState, player: PlayerState): boolean {
  const { ok, cost } = canCamp(state, player);
  return ok && player.character.cards.includes('mystic-researcher') && player.staminaLeft >= cost + RESEARCH_STAMINA;
}

const readKey = (state: GameState, item: string) => `read:${item}@${state.round}`;

/** A camp card the hero can use at a camp here: its own Stamina on top of the camp's. */
function canCampWith(state: GameState, player: PlayerState, card: string): boolean {
  const { ok, cost } = canCamp(state, player);
  return ok && canCampCard(player, card) && player.staminaLeft >= cost + CAMP_CARDS[card]!;
}

/** Camouflage: after slipping away unseen the hero may leave, but do nothing else on this fragment (Jacob, 2026-11-26). */
export const hiddenHere = (player: Pick<PlayerState, 'counters' | 'position'>) => !!player.counters[`hiddenAt:${player.position}`];

/** Everything the player may do right now. The app builds its buttons from this list. */
export function legalActions(state: GameState, playerId: string): Action[] {
  if (state.winner || state.ended) return [];
  const player = currentPlayer(state);
  if (player.id !== playerId) return [];
  // A duel's heroes are foes too, also in a state loaded fresh from the database.
  registerPvp(state);
  claimCard(state, player);
  if (state.loot) return state.loot.items.map((item): Action => ({ type: 'loot', item }));
  if (player.combat) return combatMoves(player, player.combat).map((move) => ({ type: 'combat', move }));
  if (player.pendingEvent && (player.character.newCards?.length || player.character.chooseCards)) {
    return [...eventOptions(state, player).filter((o) => o.affordable).map((o): Action => ({ type: 'event', option: o.index })), { type: 'keepCards', cards: [] }, ...gearActions(player)];
  }
  if (player.pendingEvent?.puzzle) return [{ type: 'puzzle', answer: {} }, ...gearActions(player)];
  if (player.pendingEvent) {
    const options = eventOptions(state, player).filter((o) => o.affordable).map((o): Action => ({ type: 'event', option: o.index }));
    // The party's card, still untouched, may be left to the next hero (Jacob, 2026-12-21: first come, first served).
    const pass: Action[] = holdsCard(state, player) && player.pendingEvent.step === 'start' ? [{ type: 'partyPass' }] : [];
    // Quick skill cards may be played before answering the event (a buff for its test, or first aid).
    return [...(hiddenHere(player) ? options : [...options, ...playableCards(state, player).map((card): Action => ({ type: 'card', card }))]), ...pass, ...gearActions(player)];
  }
  const actions: Action[] = [];
  // Trades offered by a hero on this fragment wait for an answer (Jacob, 2026-12-11).
  for (const o of offersFor(state, player.id)) {
    const from = state.players.find((p) => p.id === o.from);
    if (from && together(player, from)) actions.push({ type: 'answerOffer', offer: o.id, accept: true }, { type: 'answerOffer', offer: o.id, accept: false });
  }
  // A party's invitation and direction wait for an answer in the hero's own turn (Jacob, 2026-12-21).
  const inParty = !!partyOf(state, player.id);
  if (!player.delve) {
    if (invitedBy(state, player.id)) actions.push({ type: 'partyAnswer', accept: true }, { type: 'partyAnswer', accept: false });
    const open = planFor(state, player.id);
    if (open) {
      actions.push({ type: 'partyVote', yes: true });
      if (open.plan.kind !== 'move') actions.push({ type: 'partyVote', yes: false });
      else if (open.plan.n < PARTY_COUNTERS) for (const to of routesOf(state, open.party)) if (to !== open.plan.to) actions.push({ type: 'partyVote', yes: false, to });
    }
    const mine = partyOf(state, player.id);
    if (mine?.leader === player.id && !mine.plan && !mine.invited.length) for (const to of routesOf(state, mine)) actions.push({ type: 'partyMove', to });
    // Camping and taking a quest are decided by the party together (Jacob, 2026-12-21).
    if (mine && !isOutside(player) && !mine.plan && !mine.invited.length && !hiddenHere(player)) {
      if (canCamp(state, player).ok) actions.push({ type: 'partyCamp' });
      if (canTakeQuest(player)) for (const q of offeredQuests(state, player)) actions.push({ type: 'partyQuest', id: q.id });
    }
    const ask = invitable(state, player);
    if (ask.length) {
      actions.push({ type: 'partyInvite', to: ask.map((p) => p.id) });
      if (ask.length > 1) for (const p of ask) actions.push({ type: 'partyInvite', to: [p.id] });
    }
    if (mine || state.parties?.some((x) => x.members.includes(player.id))) actions.push({ type: 'partyLeave' });
  }
  // "Zaatakuj gracza": in the rivalry, any hero standing here (Jacob, 2026-12-12).
  for (const other of companionsHere(state, player.id)) if (!attackBlock(state, player, other.id)) actions.push({ type: 'attack', target: other.id });
  if (isOutside(player)) {
    for (const side of SIDES) {
      if (!inParty && canStep(state, player)) actions.push({ type: 'enter', side });
    }
    if (canEat(state, player)) actions.push({ type: 'eat' });
    if (player.character.newCards?.length || player.character.chooseCards) actions.push({ type: 'keepCards', cards: [] });
    actions.push(...gearActions(player));
    actions.push({ type: 'endTurn' });
    return actions;
  }
  if (player.delve) return delveActions(state, player);
  if (!inParty && canDescend(state, player) && canAfford(state, player)) for (const to of state.dungeon!.entry) actions.push({ type: 'dungeon', to });
  if (!inParty) for (const n of openNeighbours(state, player.position)) {
    if (flying(state, player) || (canStep(state, player) && !blockedByRiver(state, player, n))) actions.push({ type: 'move', to: n });
  }
  const hidden = hiddenHere(player);
  if (!hidden) for (const action of availableTerrainActions(worldView(state), player)) actions.push({ type: 'terrain', action });
  if (!hidden && !inParty && canCamp(state, player).ok) {
    actions.push({ type: 'camp' });
    if (canResearch(state, player)) actions.push({ type: 'camp', research: true });
    for (const card of Object.keys(CAMP_CARDS)) if (canCampWith(state, player, card)) actions.push({ type: 'camp', card });
  }
  if (!hidden) for (const card of playableCards(state, player)) actions.push({ type: 'card', card });
  if (canCook(player)) {
    actions.push({ type: 'cook' });
    if (canSeason(state, player)) for (const spice of ATTRIBUTES) actions.push({ type: 'cook', spice });
  }
  for (const item of readableScrolls(player, state.round, false)) {
    if (scrollOf(item)!.spell === 'teleport') { if (!inParty) for (const to of teleportTargets(worldView(state), player.position)) actions.push({ type: 'scroll', item, to }); }
    else actions.push({ type: 'scroll', item });
  }
  if (canSmelt(state, player)) actions.push({ type: 'smelt', into: 'ore' }, { type: 'smelt', into: 'item' });
  for (const service of availableServices(state, player)) actions.push({ type: 'service', service });
  if (!inParty) for (const to of portalTargets(state, player)) actions.push({ type: 'portal', to });
  if (!inParty && canTakeQuest(player)) for (const q of offeredQuests(state, player)) actions.push({ type: 'quest', op: 'take', id: q.id });
  for (const q of questsToHandIn(state, player)) actions.push({ type: 'quest', op: 'handIn', id: q.uid });
  for (const q of player.quests ?? []) actions.push({ type: 'quest', op: 'drop', id: q.uid });
  for (const item of ['food', ...shopStock(state, player), ...mysticStock(state, player)]) {
    const price = buyPrice(state, player, item);
    if (price !== null && price <= player.character.gold) actions.push({ type: 'buy', item });
  }
  const sellable = new Set<string>(['food', ...player.inventory.items, ...Object.keys(player.inventory.materials), ...Object.keys(player.inventory.herbs)]);
  for (const item of sellable) if (sellPrice(state, player, item) !== null) actions.push({ type: 'sell', item });
  for (const id of new Set(player.inventory.items)) {
    const kind = ITEMS[id]?.kind;
    if (kind === 'potion') actions.push({ type: 'use', item: id });
    if (kind === 'book' && !player.counters[readKey(state, id)]) actions.push({ type: 'read', item: id });
  }
  actions.push(...gearActions(player));
  for (const slot of reinforceSlots(state, player, heroArmour(player))) actions.push({ type: 'reinforce', slot });
  if (player.character.unspentPoints > 0) actions.push({ type: 'spend', bonus: {} });
  if (player.character.newCards?.length || player.character.chooseCards) actions.push({ type: 'keepCards', cards: [] });
  if (canEat(state, player)) actions.push({ type: 'eat' });
  actions.push({ type: 'endTurn' });
  return actions;
}

/** Fragments the whole party can step to from here: none of its heroes held back by a river. */
function routesOf(state: GameState, party: Party): number[] {
  // Before the first step the party chooses a side of the map to enter from.
  if (party.cell === OUTSIDE) return [...new Set(SIDES.map((side) => entryCell(state.map, side)))];
  return partyRoutes(state, party, (p, to) => blockedByRiver(state, p, to) && !flying(state, p));
}

/**
 * Putting on armour, a weapon or a shield from the bag: any time on the hero's turn outside a fight,
 * also before stepping onto the map and while an event card waits (Jacob, 2026-11-30).
 */
function gearActions(player: PlayerState): Action[] {
  const out: Action[] = [];
  for (const id of new Set(player.inventory.items)) {
    const kind = ITEMS[id]?.kind;
    if (kind === 'weapon' || kind === 'armour' || (kind === 'shield' && !player.character.equipment.shield) || jewelrySlot(id)) out.push({ type: 'equip', item: id });
  }
  for (const id of new Set(player.character.equipment.jewelry ?? [])) out.push({ type: 'unequip', item: id });
  return out;
}

/** What a hero inside the dungeon may do: walk between rooms, climb out, eat, drink, read scrolls and play cards. */
function delveActions(state: GameState, player: PlayerState): Action[] {
  const actions: Action[] = [];
  if (canAfford(state, player)) for (const to of roomMoves(state, player)) actions.push({ type: 'dungeon', to });
  if (state.dungeon!.rooms[player.delve!.room]!.cleared && player.speedLeft >= EXIT_SPEED) actions.push({ type: 'dungeon', to: 'exit' });
  if (canEat(state, player)) actions.push({ type: 'eat' });
  for (const card of playableCards(state, player)) actions.push({ type: 'card', card });
  for (const item of readableScrolls(player, state.round, false)) {
    if (scrollOf(item)!.spell === 'teleport') for (const to of teleportTargets(worldView(state), player.position)) actions.push({ type: 'scroll', item, to });
    else actions.push({ type: 'scroll', item });
  }
  for (const id of new Set(player.inventory.items)) {
    const kind = ITEMS[id]?.kind;
    if (kind === 'potion') actions.push({ type: 'use', item: id });
  }
  actions.push(...gearActions(player));
  if (player.character.unspentPoints > 0) actions.push({ type: 'spend', bonus: {} });
  if (player.character.newCards?.length) actions.push({ type: 'keepCards', cards: [] });
  actions.push({ type: 'endTurn' });
  return actions;
}

/** Actions that need the hero on the map itself, not down in the dungeon. */
const MAP_ONLY = new Set<Action['type']>(['move', 'enter', 'camp', 'terrain', 'service', 'buy', 'sell', 'portal', 'smelt', 'reinforce', 'cook', 'read']);

/** One step onto a fragment: costs Speed and Stamina, reveals it and may draw an event. */
/** Flow: after touching water the Diver has +20 to the base attributes for 2 rounds. */
function flow(state: GameState, player: PlayerState, terrain: string) {
  if (!player.character.cards.includes('diver-flow') || !isWater(terrain)) return;
  player.effects = player.effects.filter((e) => e.id !== 'flow');
  player.effects.push({ id: 'flow', attribute: 'all', amount: 20, untilRound: state.round + 1 });
  log(state, { type: 'card', player: player.id, card: 'diver-flow', ok: true, amount: 20 });
}

/** Raven Form on the map: one flight to a neighbouring fragment this round, free of Speed, Stamina and rivers. */
const flying = (state: GameState, player: PlayerState) => !!player.counters[`raven@${state.round}`];

function step(state: GameState, player: PlayerState, to: number, rng: Rng) {
  const raven = flying(state, player);
  // Shadow of the Path (a Gift): the next step costs no Speed.
  const free = !!player.counters.freeStep && !isOutside(player);
  const cost = raven || free ? 0 : moveCost(state, player.position, player);
  if (cost > player.speedLeft) throw new EngineError('move.noSpeed', 'Not enough Speed left.');
  if (!raven && player.staminaLeft < MOVE_STAMINA) throw new EngineError('move.noStamina', 'Not enough Stamina left.');
  if (raven) {
    delete player.counters[`raven@${state.round}`];
    player.staminaLeft += MOVE_STAMINA;
  }
  if (free) delete player.counters.freeStep;
  player.crossedRiver = false;
  clearRetry(player);
  log(state, { type: 'moved', player: player.id, from: player.position, to, cost });
  delete player.counters[`hiddenAt:${player.position}`];
  player.speedLeft -= cost;
  player.staminaLeft -= MOVE_STAMINA;
  player.cameFrom = isOutside(player) ? null : player.position;
  player.position = to;
  const terrain = landAt(state.map, to);
  flow(state, player, terrain);
  const fresh = reveal(state, player, to, rng);
  // Traveller: every second new fragment found in one turn gives the Explorer +1 XP.
  if (fresh && player.character.cards.includes('explorer-traveller')) {
    const key = `found@${state.round}`;
    player.counters[key] = (player.counters[key] ?? 0) + 1;
    if (player.counters[key] % 2 === 0) {
      gainXp(state, player, 1);
      log(state, { type: 'card', player: player.id, card: 'explorer-traveller', ok: true, amount: 1 });
    }
  }
  // The fragment is shown first; its event card waits for the hero's first action here (Jacob, 2026-11-28).
  if (fresh && drawsEvent(terrain)) player.eventDue = to;
  // A hidden Key's moment: its card waits here like any event, also on a fragment seen before (Jacob, 2026-12-12).
  else if (keyCardAt(state, to) !== null) player.eventDue = to;
  // Cities, villages and inns: a town card waits for the first action of each visit, at most once in TOWN_EVENT_ROUNDS.
  else if (isTownPlace(terrain) && townEventReady(state, player, to)) player.eventDue = to;
  // A notice-board bounty: its foes wait on the marked fragment.
  const bounty = bountyAt(player, to);
  if (bounty !== null && !player.pendingEvent && !player.combat) {
    player.eventDue = null;
    startEvent(state, player, bounty);
  }
  searchForDungeon(state, player, rng);
  // The Beast hunt: stepping onto its lair starts the fight (Jacob, 2026-12-04).
  if (beastLair(state) === to && !player.pendingEvent && !player.combat) {
    player.eventDue = null;
    const beastFoe = beastEnemyFor(state.config.difficulty);
    player.combat = startCombat(worldView(state), [beastFoe], [], to);
    log(state, { type: 'combatStarted', player: player.id, foes: [beastFoe] });
  }
  modeArrive(state, player);
}

/** Places with a town deck of their own. */
const isTownPlace = (terrain: string) => terrain === 'city' || terrain === 'village' || terrain === 'inn';
/** A town card comes at most once in this many rounds for the same hero in the same place. */
export const TOWN_EVENT_ROUNDS = 3;
const townKey = (cell: number) => `townEvent:${cell}`;
function townEventReady(state: GameState, player: PlayerState, cell: number): boolean {
  const last = player.counters[townKey(cell)];
  return last === undefined || state.round - last >= TOWN_EVENT_ROUNDS;
}

/** Chance that a new fragment's card is a real event; otherwise it is the quiet card (Jacob, 2026-11-28). */
export const EVENT_CHANCE = 0.7;

/** Draws the card waiting on the hero's fragment: an event 7 times in 10, the quiet card otherwise. */
function drawDueEvent(state: GameState, player: PlayerState, rng: Rng) {
  const cell = player.eventDue;
  player.eventDue = null;
  if (cell === null || cell === undefined || cell !== player.position) return;
  // The Stone handed over at the castle ends the game at once: no card after it (Jacob, 2026-12-04).
  if (state.winner || (state.config.winMode === 'stone' && player.counters.stoneDelivered) || modeWon(state, player)) return;
  // A Key's fragment has the Key's card as its event (Jacob, 2026-12-12); nothing tells it apart.
  const keyCard = keyCardAt(state, cell);
  if (keyCard !== null) {
    startEvent(state, player, keyCard);
    openKey(state, player, cell);
    return;
  }
  const terrain = landAt(state.map, cell);
  if (isTownPlace(terrain)) {
    // The town deck: the same 7 in 10, with the quiet card otherwise (Jacob, 2026-11-28).
    player.counters[townKey(cell)] = state.round;
    const card = rng.next() < EVENT_CHANCE ? drawTownEvent(state, rng, terrain as Exclude<typeof terrain, 'core'>) : QUIET_CARD;
    if (card !== null) startEvent(state, player, card);
    return;
  }
  if (!drawsEvent(terrain)) return;
  const card = rng.next() < EVENT_CHANCE ? drawEvent(state, rng, terrain as Exclude<typeof terrain, 'core'>) : QUIET_CARD;
  if (card !== null) startEvent(state, player, card);
}

/** Is the hero standing on a new fragment whose card has not been drawn yet? */
export const eventDueHere = (player: Pick<PlayerState, 'eventDue' | 'position' | 'delve'>) =>
  player.eventDue !== null && player.eventDue !== undefined && player.eventDue === player.position && !player.delve;

/** Leaving the fragment or ending the round: the waiting card is drawn instead, and the hero stays to face it. */
function leavesFragment(action: Action): boolean {
  if (action.type === 'scroll') return scrollOf(action.item)?.spell === 'teleport';
  return action.type === 'move' || action.type === 'portal' || action.type === 'dungeon' || action.type === 'endTurn' || action.type === 'camp' || action.type === 'reinforce';
}

/** The first action on the fragment itself (not packing the bag): the waiting card is drawn after it. */
const FRAGMENT_ACTIONS = new Set<Action['type']>(['terrain', 'service', 'buy', 'sell', 'cook', 'smelt', 'read', 'card', 'combat', 'quest']);
/**
 * A plain action (hunting, gathering, mining...) ends on its own result, which a failure may try again from:
 * the card waits until that result is closed ('settle'), or until anything else is done on the fragment (Jacob, 2026-12-04).
 */
const SETTLED_LATER = new Set<Action['type']>(['terrain']);

/**
 * The dungeon's entrance is hidden: each time a hero steps onto its fragment they test the better of
 * Intelligence and Dexterity to notice the way down (Jacob, 2026-11-26).
 */
function searchForDungeon(state: GameState, player: PlayerState, rng: Rng) {
  const d = state.dungeon;
  if (!d || d.plundered || player.position !== d.cell || d.foundBy.includes(player.id)) return;
  const a = player.character.attributes;
  const attribute = a.int >= a.dex ? 'int' : 'dex';
  const result = heroTest(worldView(state), player, attribute, rng);
  log(state, { type: 'check', player: player.id, attribute, result });
  if (result.success) d.foundBy.push(player.id);
  log(state, { type: 'dungeonSearch', player: player.id, found: result.success });
}

function busy(player: PlayerState) {
  if (player.combat) throw new EngineError('combat.inProgress', 'Finish the fight first.');
  if (player.pendingEvent) throw new EngineError('event.pending', 'Answer the event first.');
}

/**
 * Applies one action and returns the new state. The input state is never changed,
 * so the server can keep the old version until the new one is saved.
 */
export function applyAction(prev: GameState, playerId: string, action: Action): GameState {
  if (action?.type === 'journal') return journalAction(prev, playerId, action);
  if (prev.winner || prev.ended) throw new EngineError('game.over', 'The game is over.');
  const state = structuredClone(prev);
  for (const p of state.players) ensureJewelry(p);
  registerPvp(state);
  const fromSeq = state.logSeq;
  const rng = new Rng(state.rng);
  const player = currentPlayer(state);
  if (player.id !== playerId) throw new EngineError('turn.notYours', 'It is not your turn.');
  claimCard(state, player);
  // Heroes of a party walk only together (Jacob, 2026-12-21): the way on is proposed to the others.
  if (partyOf(state, player.id) && (action.type === 'camp' || (action.type === 'quest' && action.op === 'take'))) {
    throw new EngineError('party.together', 'Your party decides this together: propose it to the others.');
  }
  if (partyOf(state, player.id) && (action.type === 'move' || action.type === 'enter' || action.type === 'portal' || action.type === 'dungeon' || (action.type === 'scroll' && scrollOf(action.item)?.spell === 'teleport'))) {
    throw new EngineError('party.together', 'Your party walks together: propose a direction to the others.');
  }
  const anytime = action.type === 'spend' || action.type === 'keepCards';
  if (state.loot && action.type !== 'loot' && !anytime) throw new EngineError('pvp.loot', 'Take one of the loser\'s things first.');
  if (action.type === 'loot') {
    if (!state.loot) throw new EngineError('pvp.noLoot', 'Nothing to take.');
    takeLoot(state, player, action.item);
    return finish(state, player, fromSeq, rng);
  }
  // Gear goes on whenever the hero is not fighting: before entering the map and with an event card waiting too.
  const dressing = action.type === 'equip' || action.type === 'unequip';
  if (dressing && player.combat) throw new EngineError('combat.inProgress', 'Finish the fight first.');
  // A card checks for itself whether it may be played now (quick ones also during an event, none in a fight).
  if (action.type !== 'combat' && action.type !== 'event' && action.type !== 'puzzle' && action.type !== 'card' && action.type !== 'partyPass' && !anytime && !dressing) busy(player);
  if (isOutside(player) && action.type !== 'enter' && action.type !== 'endTurn' && action.type !== 'eat' && !action.type.startsWith('party') && !anytime && !dressing) {
    throw new EngineError('enter.first', 'Step onto the map first.');
  }
  if (hiddenHere(player) && ['terrain', 'camp', 'card', 'cook', 'reinforce'].includes(action.type)) {
    throw new EngineError('hidden.here', 'You are hiding here: move on first.');
  }

  if (player.delve && MAP_ONLY.has(action.type)) throw new EngineError('dungeon.inside', 'Climb out of the dungeon first.');
  // The journal is written only at camp (Jacob, 2026-11-27): the campfire stays lit until the hero does something else.
  if (player.journal?.open && action.type !== 'camp' && action.type !== 'eat' && !anytime && !dressing) player.journal.open = false;

  // Any other deed on the fragment, or a camp asked for again, cancels the queued one.
  if (player.campAfter && action.type !== 'event' && action.type !== 'puzzle' && action.type !== 'combat' && action.type !== 'card' && !anytime && !dressing) player.campAfter = null;
  const due = eventDueHere(player) && !player.pendingEvent && !player.combat;
  if (due && leavesFragment(action)) {
    // In a town the card comes only after something done there: walking through or resting draws nothing.
    if (isTownPlace(landAt(state.map, player.position))) player.eventDue = null;
    else {
      // The camp asked for is not lost: it follows by itself once the card is over.
      if ((action.type === 'camp' && canCamp(state, player).ok) || action.type === 'endTurn') player.campAfter = { action: { ...action }, cell: player.position };
      drawDueEvent(state, player, rng);
      return finish(state, player, fromSeq, rng);
    }
  }

  switch (action.type) {
    case 'dungeon':
      walkDungeon(state, player, action.to);
      break;
    case 'move': {
      if (isOutside(player) || !openNeighbours(state, player.position).includes(action.to)) {
        throw new EngineError('move.notAdjacent', 'You can only move to a neighbouring fragment.');
      }
      if (blockedByRiver(state, player, action.to) && !flying(state, player)) throw new EngineError('move.river', 'Swim across the river first.');
      step(state, player, action.to, rng);
      break;
    }
    case 'enter': {
      if (!isOutside(player)) throw new EngineError('enter.onMap', 'You are already on the map.');
      if (!SIDES.includes(action.side)) throw new EngineError('enter.side', 'Choose a side of the map.');
      enterAt(state, player, entryCell(state.map, action.side), rng);
      break;
    }
    case 'camp': {
      const { ok, cost } = canCamp(state, player);
      if (!ok) throw new EngineError('camp.notHere', 'You cannot camp here.');
      if (action.research && !canResearch(state, player)) throw new EngineError('card.notNow', 'You cannot study here.');
      if (action.card && !(action.card in CAMP_CARDS && canCampWith(state, player, action.card))) throw new EngineError('card.notNow', 'You cannot use that card here.');
      player.staminaLeft -= cost;
      if (action.card) {
        player.staminaLeft -= CAMP_CARDS[action.card]!;
        campCard(state, player, action.card, rng, action.target);
      }
      if (action.research) {
        player.staminaLeft -= RESEARCH_STAMINA;
        player.character.attributes.int += 1;
        log(state, { type: 'card', player: player.id, card: 'mystic-researcher', ok: true, amount: 1 });
      }
      restUp(state, player);
      endTurn(state, player, rng);
      break;
    }
    case 'terrain': {
      const outcome = runTerrainAction(worldView(state), player, action.action, rng);
      if (action.action === 'swim' && outcome.gained.includes('crossed')) flow(state, player, 'river');
      log(state, { player: player.id, ...outcome });
      // The animals, fruit, herbs or ore are gone for a while, for every hero.
      if (outcome.result.success && DEPLETING_ACTIONS.includes(action.action)) {
        const until = deplete(state, player.position, action.action, landAt(state.map, player.position));
        if (until !== null) log(state, { type: 'depleted', player: player.id, cell: player.position, action: action.action, until });
      }
      break;
    }
    case 'event': {
      const paid = holdsCard(state, player) ? eventOptions(state, player).find((o) => o.index === action.option)?.option.cost : undefined;
      sharedChoice(state, player, () => {
        chooseEventOption(state, player, rng, action.option);
        woundBoss(state, player);
      }, paid);
      break;
    }
    case 'puzzle':
      sharedChoice(state, player, () => {
        answerPuzzle(state, player, rng, action.answer);
        woundBoss(state, player);
      });
      break;
    case 'partyInvite':
      partyInvite(state, player, Array.isArray(action.to) ? action.to.map(String) : []);
      break;
    case 'partyAnswer':
      answerInvite(state, player, !!action.accept);
      break;
    case 'partyLeave':
      leaveParty(state, player);
      break;
    case 'partyMove': {
      const party = partyOf(state, player.id);
      if (!party || party.leader !== player.id) throw new EngineError('party.leader', 'Only the leader of a party proposes the first direction.');
      if (party.plan) throw new EngineError('party.plan', 'A direction is already waiting for answers.');
      partyPropose(state, player, party, action.to, routesOf(state, party));
      break;
    }
    case 'partyCamp':
    case 'partyQuest': {
      const party = partyOf(state, player.id);
      if (!party) throw new EngineError('party.none', 'You are not in a party.');
      if (action.type === 'partyCamp') {
        if (!canCamp(state, player).ok) throw new EngineError('camp.notHere', 'You cannot camp here.');
        proposeTogether(state, player, party, 'camp');
      } else {
        if (!canTakeQuest(player) || !offeredQuests(state, player).some((q) => q.id === action.id)) throw new EngineError('quest.notOffered', 'That quest is not on this board.');
        proposeTogether(state, player, party, 'quest', action.id);
      }
      break;
    }
    case 'partyVote': {
      const open = planFor(state, player.id);
      if (!open) throw new EngineError('party.noPlan', 'There is no direction to answer.');
      if (partyVote(state, player, open.party, !!action.yes, action.to, routesOf(state, open.party))) {
        const kind = open.party.plan!.kind;
        partyDecide(state, open.party, rng, player);
        if (kind === 'move') claimCard(state, player);
        // A camp takes the rest of the round, for the hero who closed the vote as for the others.
        else if (kind === 'camp') endTurn(state, player, rng);
      }
      break;
    }
    case 'partyPass':
      releaseCard(state, player);
      endTurn(state, player, rng);
      break;
    case 'combat':
      fight(state, player, rng, action.move);
      break;
    case 'card':
      playCard(state, player, action.card, rng, action.target);
      // Helping Hand's work and Shadow Walker's journey take the rest of the round.
      if (ENDS_ROUND.includes(action.card)) endTurn(state, player, rng);
      break;
    case 'keepCards': {
      if (player.combat) throw new EngineError('combat.inProgress', 'Finish the fight first.');
      const before = cardPool(player.character);
      keepCards(player.character, action.cards);
      log(state, { type: 'cardsKept', player: player.id, cards: action.cards, dropped: before.filter((c) => !action.cards.includes(c)) });
      break;
    }
    case 'reinforce':
      reinforce(state, player, action.slot, heroArmour(player));
      // Reinforcing takes the rest of the round.
      endTurn(state, player, rng);
      break;
    case 'cook':
      cook(state, player, rng, action.spice);
      break;
    case 'smelt':
      smelt(state, player, rng, action.into);
      break;
    case 'scroll':
      readScroll(state, player, rng, action.item, action.to);
      break;
    case 'service':
      useService(state, player, rng, action.service);
      break;
    case 'buy':
      buy(state, player, action.item);
      break;
    case 'sell':
      sell(state, player, action.item);
      break;
    case 'portal':
      usePortal(state, player, action.to);
      break;
    case 'quest':
      if (action.op === 'take') takeQuest(state, player, action.id);
      else if (action.op === 'handIn') handInQuest(state, player, action.id);
      else dropQuest(state, player, action.id);
      break;
    case 'use':
      if (!player.inventory.items.includes(action.item)) throw new EngineError('item.missing', 'You do not carry that.');
      drinkPotion(worldView(state), player, action.item);
      player.inventory.items.splice(player.inventory.items.indexOf(action.item), 1);
      log(state, { type: 'change', player: player.id, change: { what: 'item', item: action.item, amount: -1 } });
      break;
    case 'equip':
      equip(state, player, action.item);
      break;
    case 'unequip':
      removeJewelry(player, action.item);
      log(state, { type: 'change', player: player.id, change: { what: 'item', item: action.item, amount: 0 } });
      break;
    case 'read':
      readBook(state, player, rng, action.item);
      break;
    case 'spend':
      if (player.combat) throw new EngineError('combat.inProgress', 'Finish the fight first.');
      spendPoints(player.character, action.bonus);
      break;
    case 'eat':
      if (!canEat(state, player)) throw new EngineError('eat.notNow', mealDue(state, player).left ? 'Not enough food.' : 'You have eaten this round.');
      eat(state, player);
      break;
    case 'endTurn':
      endTurn(state, player, rng);
      break;
    case 'settle':
      if (eventDueHere(player)) drawDueEvent(state, player, rng);
      break;
    case 'offer': {
      const offer = makeOffer(state, player, action.to, action.give, action.want);
      log(state, { type: 'offered', player: player.id, to: offer.to, offer: offer.id });
      break;
    }
    case 'attack':
      startDuel(state, player, action.target);
      break;
    case 'answerOffer': {
      const offer = answerOffer(state, player, action.offer, !!action.accept);
      log(state, { type: 'offerAnswered', player: player.id, from: offer.from, offer: offer.id, accepted: !!action.accept });
      break;
    }
    default:
      throw new EngineError('action.unknown', 'Unknown action.');
  }

  if (eventDueHere(player) && FRAGMENT_ACTIONS.has(action.type) && !SETTLED_LATER.has(action.type) && !player.pendingEvent && !player.combat && currentPlayer(state) === player) {
    drawDueEvent(state, player, rng);
  }
  return finish(state, player, fromSeq, rng);
}

/** The first step onto the map, from outside to the fragment `to`. */
function enterAt(state: GameState, player: PlayerState, to: number, rng: Rng) {
  if (player.counters.rebirth) {
    delete player.counters.rebirth;
    renewForRebirth(state, to, rng);
  }
  // Until the hero finds a city, death brings them back to where they stepped in.
  if (player.start === OUTSIDE) player.start = to;
  if (player.respawnAt === OUTSIDE) player.respawnAt = to;
  step(state, player, to, rng);
}

/** The rest itself: healing, cards back, the campfire for the journal. */
function restUp(state: GameState, player: PlayerState) {
  refreshCards(player);
  // A camp under the stars (a chapter's lesson): once a game it heals 4 instead of 2.
  const j = journalOf(player);
  const stars = j.summary.lessons.stars && !j.starsUsed;
  if (stars) j.starsUsed = true;
  // Better Camp: the Trapper's camp heals 3 more.
  const better = player.character.cards.includes('trapper-camp') ? 3 : 0;
  const healed = Math.min((stars ? 4 : 2) + better, player.character.maxVitality - player.character.vitality);
  player.character.vitality += healed;
  player.actionsSinceCamp = 0;
  log(state, { type: 'camped', player: player.id, cell: player.position, healed });
  // The campfire: the journal opens for an entry (Jacob, 2026-11-27: at every camp, if the player wants).
  j.open = true;
  // Companions rest too.
  for (const pet of player.companions ?? []) pet.vitality = Math.min(pet.maxVitality, pet.vitality + 2);
}

/** A choice on the party's card is made for the whole party (Jacob, 2026-12-21): the others get their share of what it brought. */
function sharedChoice(state: GameState, player: PlayerState, run: () => void, paid?: { gold?: number; food?: number }) {
  const party = holdsCard(state, player);
  if (!party) return run();
  const before = partySnapshot(player);
  const card = player.pendingEvent?.card ?? 0;
  run();
  shareOutcome(state, party, player, before, paid);
  // The card is over: the others read what the holder chose and what came of it.
  if (!player.pendingEvent && !player.combat) reportCard(state, party, player, card);
  for (const id of party.members) {
    const m = state.players.find((p) => p.id === id);
    if (m && m !== player && m.character.vitality <= 0) respawn(state, m);
  }
}

/** Everyone agreed: the party's decision is carried out. */
function partyDecide(state: GameState, party: Party, rng: Rng, acting?: PlayerState) {
  const plan = party.plan!;
  const members = party.members.map((id) => state.players.find((p) => p.id === id)!).filter(Boolean);
  if (plan.kind === 'move') return partyTravel(state, party, rng, acting);
  party.plan = undefined;
  if (plan.kind === 'camp') {
    // Everyone rests where the party stands; the Stamina of the open air is paid by each.
    const terrain = landAt(state.map, party.cell);
    const cost = terrain === 'core' || terrain === 'cave' || TERRAINS[terrain].settlement ? 0 : 1;
    for (const m of members) {
      m.staminaLeft = Math.max(0, m.staminaLeft - cost);
      restUp(state, m);
    }
    log(state, { type: 'party', player: party.leader, what: 'camped', cell: party.cell });
    return;
  }
  const by = state.players.find((p) => p.id === plan.by)!;
  takeQuest(state, by, plan.quest!);
  for (const m of members) if (m !== by) shareQuest(state, by, m);
  log(state, { type: 'party', player: by.id, what: 'quest', cell: party.cell });
}

/**
 * The party steps onto the fragment all agreed on, together. Each hero pays what they can of the usual Speed and
 * Stamina (nobody is left behind). The fragment is revealed for all, and one card is drawn for the whole party at once.
 */
function partyTravel(state: GameState, party: Party, rng: Rng, acting?: PlayerState) {
  const to = party.plan!.to;
  const from = party.cell;
  party.plan = undefined;
  const members = party.members.map((id) => state.players.find((p) => p.id === id)!).filter(Boolean);
  log(state, { type: 'party', player: party.leader, what: 'moved', cell: to, from });
  for (const m of members) {
    if (!flying(state, m)) {
      const need = m.counters.freeStep ? 0 : moveCost(state, m.position, m);
      if (m.speedLeft < need) m.speedLeft = need;
      if (m.staminaLeft < MOVE_STAMINA) m.staminaLeft = MOVE_STAMINA;
    }
    if (isOutside(m)) enterAt(state, m, to, rng);
    else step(state, m, to, rng);
  }
  party.cell = to;
  // One card for everyone: drawn now for the first hero whose fragment is new, and kept for the party to take up.
  const due = members.filter((m) => eventDueHere(m) && !m.pendingEvent && !m.combat);
  for (const m of members) if (m !== due[0] && eventDueHere(m)) m.eventDue = null;
  if (due[0] && !members.some((m) => m.pendingEvent || m.combat)) {
    drawDueEvent(state, due[0], rng);
    if (due[0].pendingEvent && !due[0].combat) {
      party.card = due[0].pendingEvent;
      due[0].pendingEvent = null;
    }
  }
  for (const m of members) if (m !== acting) afterActionInner(state, m);
  void from;
}

function finish(state: GameState, player: PlayerState, fromSeq: number, rng: Rng): GameState {
  afterAction(state, player);
  // A village's or city's quests are fixed on the first visit (Jacob, 2026-11-30).
  if (!isOutside(player)) pinBoard(state, player.position);
  chronicle(state, fromSeq);
  // The state keeps a short recent log for the app; the server stores the full history.
  if (state.log.length > LOG_LIMIT) state.log.splice(0, state.log.length - LOG_LIMIT);
  state.rng = rng.state;
  state.version++;
  return state;
}

/** A step in the dungeon: into a room (its card plays if nobody has cleared it), or out to the entrance. */
function walkDungeon(state: GameState, player: PlayerState, to: number | 'exit') {
  if (to === 'exit') {
    if (!player.delve) throw new EngineError('dungeon.none', 'You are not in the dungeon.');
    if (!state.dungeon!.rooms[player.delve.room]!.cleared) throw new EngineError('dungeon.room', 'Deal with this room first.');
    if (player.speedLeft < EXIT_SPEED) throw new EngineError('move.noSpeed', 'Not enough Speed left.');
    player.speedLeft -= EXIT_SPEED;
    player.delve = null;
    log(state, { type: 'leftDungeon', player: player.id });
    return;
  }
  // A new trip down: the Prudent's easy first test is ready again.
  if (!player.delve) delete player.counters['journal:prudent'];
  const card = enterRoom(state, player, to);
  log(state, { type: 'room', player: player.id, room: to, ...(card !== null ? { card } : {}) });
  if (card !== null) startEvent(state, player, card);
}

function fight(state: GameState, player: PlayerState, rng: Rng, move: CombatMove) {
  if (!player.combat) throw new EngineError('combat.none', 'You are not in a fight.');
  // The journal's say in this fight, fixed when it starts: character traits.
  if (!player.combat.journal) player.combat.journal = combatJournal(player);
  const joint = state.joint && state.joint.heroes.includes(player.id) ? state.joint : null;
  if (joint?.pvp) {
    // A duel between two heroes (pvp.ts): the other hero is the foe, and strikes only in their own move.
    const { events, result } = combatTurn(worldView(state), player, player.combat, move, rng, pvpTurnFor(state, player));
    for (const event of events) log(state, { type: 'combat', player: player.id, event });
    afterPvpMove(state, player, result);
    return;
  }
  const { events, result } = combatTurn(worldView(state), player, player.combat, move, rng, joint ? jointTurnFor(state, player) : undefined);
  if (result !== 'ongoing' && result !== 'won') rememberBoss(state, player);
  // Jacob's rule (2026-11-23): a fight takes the rest of the round, so the hero is left with no Speed or Stamina.
  if (result !== 'ongoing') {
    player.speedLeft = 0;
    player.staminaLeft = 0;
    // Whetstone: the edge lasts one fight.
    delete player.counters.whetted;
  }
  for (const event of events) log(state, { type: 'combat', player: player.id, event });
  switch (result) {
    case 'won':
      if (joint) {
        // Every foe is down: each hero still fighting wins, with an equal share of the XP. The card's own rewards
        // (a quest's bounty, a Key) belong to the hero whose fight it was, while they are still in it.
        const fighters = joint.heroes.map((id) => state.players.find((p) => p.id === id)!).filter((p) => p.combat);
        // A party shares what the card gives in gold, food and Vitality; special things stay with the owner (Jacob, 2026-12-21).
        const sharable = joint.party ? (fighters.find((f) => f.id === joint.owner)?.combat?.onWin ?? []).filter((o) => o.do === 'gold' || o.do === 'food' || o.do === 'vitality') : [];
        for (const f of fighters) {
          f.combat!.foes = joint.foes;
          if (f.id !== joint.owner) {
            f.combat!.onWin = structuredClone(sharable);
            delete f.combat!.card;
          }
          f.speedLeft = 0;
          f.staminaLeft = 0;
        }
        const owner = fighters.find((f) => f.id === joint.owner);
        if (owner && fightsBeast(state, owner)) slayBeast(state, owner);
        for (const f of fighters) winCombat(state, f, rng, fighters.length);
        endJoint(state, player.id);
        return;
      }
      if (fightsBeast(state, player)) slayBeast(state, player);
      winCombat(state, player, rng);
      break;
    case 'hidden':
      // Camouflage: the Diver slips away unseen and stays where they are, but may do nothing more on this fragment.
      player.counters[`hiddenAt:${player.position}`] = 1;
      log(state, { type: 'combatEnded', player: player.id, result, xp: 0 });
      player.combat = null;
      // In the dungeon the foes still hold the room: the hero slips back the way they came.
      if (player.delve) retreat(player);
      break;
    case 'fled':
    case 'enthralled': {
      const wasDelving = !!player.delve;
      log(state, { type: 'combatEnded', player: player.id, result, xp: 0 });
      player.combat = null;
      // Fleeing in the dungeon goes back to the room before; the foes keep this one.
      if (player.delve) retreat(player);
      if (result === 'enthralled') {
        // Under the witch's spell: she takes the hero's gold and the rest of the round.
        runOutcomes(state, player, rng, [{ do: 'gold', amount: -player.character.gold }, { do: 'loseSpeed' }]);
      } else if (player.cameFrom !== null && !wasDelving) {
        log(state, { type: 'moved', player: player.id, from: player.position, to: player.cameFrom, cost: 0, pushed: true });
        [player.position, player.cameFrom] = [player.cameFrom, player.position];
      }
      break;
    }
    case 'lost':
      log(state, { type: 'combatEnded', player: player.id, result, xp: 0 });
      break;
    case 'ongoing':
      break;
  }
  if (joint) {
    // A hero who fell leaves the fight too: the others fight on.
    afterJointMove(state, player, result !== 'ongoing');
  }
}

function equip(state: GameState, player: PlayerState, id: string) {
  const inv = player.inventory.items;
  if (!inv.includes(id)) throw new EngineError('item.missing', 'You do not carry that.');
  const item = ITEMS[id]!;
  const eq = player.character.equipment;
  const take = () => inv.splice(inv.indexOf(id), 1);
  if (item.kind === 'weapon') {
    take();
    inv.push(eq.weapon);
    eq.weapon = id;
    eq.rune = null; // a rune belongs to the blade it was set on
    eq.rune2 = null;
  } else if (item.kind === 'armour') {
    take();
    const keep: string[] = [];
    for (const worn of eq.armour) {
      const w = ITEMS[worn];
      if (w?.kind === 'armour' && w.covers.some((s) => item.covers.includes(s))) inv.push(worn);
      else keep.push(worn);
    }
    eq.armour = [...keep, id];
  } else if (item.kind === 'shield') {
    if (eq.shield) throw new EngineError('item.worn', 'You already carry a shield.');
    take();
    eq.shield = true;
  } else if (jewelrySlot(id)) {
    wearJewelry(player, id);
  } else {
    throw new EngineError('item.notGear', 'That cannot be worn.');
  }
  log(state, { type: 'change', player: player.id, change: { what: 'item', item: id, amount: 0 } });
}

/** Reads a magic scroll on the map: Healing and Renewal on the hero, Teleport up to 2 fragments away. */
function readScroll(state: GameState, player: PlayerState, rng: Rng, item: string, to?: number) {
  if (!readableScrolls(player, state.round, false).includes(item)) throw new EngineError('scroll.notNow', 'You cannot read that scroll now.');
  const spell = scrollOf(item)!.spell;
  if (spell === 'teleport') {
    if (to === undefined || !teleportTargets(worldView(state), player.position).includes(to)) throw new EngineError('scroll.target', 'The scroll cannot take you there.');
    spendScroll(player, state.round, item);
    log(state, { type: 'scroll', player: player.id, item, to });
    // Teleport also carries a hero out of the dungeon.
    player.delve = null;
    log(state, { type: 'moved', player: player.id, from: player.position, to, cost: 0, pushed: true });
    player.cameFrom = null;
    player.position = to;
    player.crossedRiver = false;
    // A new fragment opens as if walked into: XP, and its card waits for the first action there.
    const terrain = landAt(state.map, to);
    if (reveal(state, player, to, rng) && drawsEvent(terrain)) player.eventDue = to;
    return;
  }
  const scroll = spendScroll(player, state.round, item);
  log(state, { type: 'scroll', player: player.id, item, amount: selfSpell(player, scroll) });
}

/** Reading a book, once a round: a word from the book to spell from scattered letters; the 3rd good reading teaches its lesson. */
function readBook(state: GameState, player: PlayerState, rng: Rng, id: string) {
  const item = ITEMS[id];
  if (item?.kind !== 'book' || !player.inventory.items.includes(id)) throw new EngineError('item.missing', 'You have no such book.');
  const key = readKey(state, id);
  if (player.counters[key]) throw new EngineError('book.once', 'You can read this book once a round.');
  player.counters[key] = 1;
  const reading = bookReading(id);
  if (!reading) return;
  resetEventXp(player);
  runOutcomes(state, player, rng, [{ do: 'puzzle', puzzle: reading.puzzle }], reading.card);
}

/** Death, the Stone of Beginnings, the Fountain of rebirth and the win conditions. */
function afterAction(state: GameState, player: PlayerState) {
  afterActionInner(state, player);
  // The duel that ended the game: its winner takes the first of the loser's things, as the clock would.
  if ((state.winner || state.ended) && state.loot) takeLoot(state, state.players.find((p) => p.id === state.loot!.winner)!, state.loot.items[0]!);
  // Teammates on the fragment join a fight that has just broken out (Jacob, 2026-12-12).
  maybeStartJoint(state, player);
  // Meetings and lapsed trades, once the hero is where the step left them (Jacob, 2026-12-11).
  noteMeetings(state);
  settleParties(state);
}

function afterActionInner(state: GameState, player: PlayerState) {
  trimMeals(player);
  if (player.character.vitality <= 0) respawn(state, player);
  // Carried off the fragment (death, a push, a portal): its card is not drawn any more.
  if (player.eventDue !== null && player.eventDue !== undefined && (player.eventDue !== player.position || isOutside(player))) player.eventDue = null;
  // A queued camp only waits on the fragment it was asked for, and only while the hero can still camp (no fight, death or push).
  if (player.campAfter && (player.campAfter.cell !== player.position || isOutside(player) || player.delve || state.winner || (player.campAfter.action.type === 'camp' && !canCamp(state, player).ok))) player.campAfter = null;
  if (settleRoom(state, player)) {
    const room = state.dungeon!.rooms[player.delve!.room]!;
    log(state, { type: 'roomCleared', player: player.id, room: player.delve!.room, vault: room.kind === 'vault' });
    if (room.kind === 'vault') player.counters.vaultOpened = 1;
  }
  evictDark(state, player);
  modeAfter(state, player);
  if (isOutside(player)) return;
  const cell = state.map.cells[player.position]!;
  if (cell.terrain === 'city') player.respawnAt = player.position;
  if (cell.terrain === 'core' && !state.players.some((p) => p.hasStone)) {
    player.hasStone = true;
    log(state, { type: 'stoneTaken', player: player.id, cell: player.position });
  }
  if (state.winner || player.combat || player.pendingEvent) return;
  const won =
    (state.config.winMode === 'stone' && player.hasStone && !!player.counters.stoneDelivered)
    || (state.config.winMode === 'exploration' && explorationDone(state, player))
    || modeWon(state, player);
  // Keys: the team wins together and shares the reward (Jacob, 2026-12-11: co-op XP is split).
  if (isTeamMode(state.config.winMode) && state.players.some((p) => modeWon(state, p))) {
    // Every hero of the winning team (or teams, on a tie) wins and splits the reward within their team.
    const winners = state.players.filter((p) => modeWon(state, p));
    for (const p of winners) gainXp(state, p, Math.ceil(WIN_XP[state.config.winMode] / teamOf(state, p.id).length));
    const xp = Math.ceil(WIN_XP[state.config.winMode] / teamOf(state, player.id).length);
    state.winner = (winners.find((p) => p.id === player.id) ?? winners[0]!).id;
    state.teamWin = true;
    if (winners.length < state.players.length) state.winners = winners.map((p) => p.id);
    log(state, { type: 'won', player: state.winner, mode: state.config.winMode, xp, team: true });
    payUnscathed(state);
    return;
  }
  // Every Key's moment has passed, won or missed, and the team did not gather enough: the game ends without a win.
  // The rivalry likewise ends when no Key moment is left; the hero with most Keys wins, if anyone won one.
  const keysOver = isKeysMode(state.config.winMode) && keyCount(state).settled;
  if (!won && keysOver && (state.config.winMode === 'keys' || !keyLeader(state))) {
    state.ended = true;
    log(state, { type: 'gameEnded', player: player.id, mode: state.config.winMode });
    return;
  }
  const leader = !won && state.config.winMode === 'keyHunt' && keysOver ? keyLeader(state) : null;
  const winner = won ? player : leader ? state.players.find((p) => p.id === leader) : undefined;
  if (winner) {
    const xp = WIN_XP[state.config.winMode];
    gainXp(state, winner, xp);
    state.winner = winner.id;
    log(state, { type: 'won', player: winner.id, mode: state.config.winMode, xp });
    payUnscathed(state);
    if (isDailySeed(state.seed)) payDaily(state, winner);
  }
}

/** Vitality a meal restores on top of feeding the hero. */
export const MEAL_HEAL = 1;

const ateKey = (state: GameState) => `ate@${state.round}`;

/**
 * This round's meal: how many rations the hero needs (0 for the Sunborn on an even round,
 * 2 in the desert, else 1), how many they have eaten so far and how many are still to eat.
 */
export function mealDue(state: GameState, player: PlayerState): { needed: number; eaten: number; left: number } {
  const c = player.character;
  // Sunborn need food only every second round.
  const needsFood = c.race !== 'sunborn' || state.round % 2 === 1;
  // Staying in the desert costs double food.
  const needed = !needsFood ? 0 : !isOutside(player) && landAt(state.map, player.position) === 'desert' ? 2 : 1;
  const eaten = player.counters[ateKey(state)] ?? 0;
  // Healthy Eating: the dish keeps the Gourmet fed this round and the next.
  if (player.counters[`sated@${state.round}`]) return { needed: 0, eaten, left: 0 };
  return { needed, eaten, left: Math.max(0, needed - eaten) };
}

/** Any food helps: with 1 portion where the desert asks for 2, the hero still eats it (and is still hungry). */
function canEat(state: GameState, player: PlayerState): boolean {
  const { left } = mealDue(state, player);
  return left > 0 && player.character.food > 0;
}

/** The hero eats what this round still asks for, or all the food left when that is less. */
function eat(state: GameState, player: PlayerState) {
  const c = player.character;
  const { left, eaten } = mealDue(state, player);
  const portions = Math.min(left, c.food);
  eatMeal(state, player, portions);
  // Sign of Strength: while it lasts a meal heals 2 Vitality.
  if (portions > 0 && player.effects.some((e) => e.id === 'sign')) {
    const healed = Math.min(2, c.maxVitality - c.vitality);
    c.vitality += healed;
    if (healed) log(state, { type: 'card', player: player.id, card: 'guardian-sign', ok: true, amount: healed });
  }
  c.food -= portions;
  trimMeals(player);
  if (portions === left) player.roundsWithoutFood = 0;
  player.counters[ateKey(state)] = eaten + portions;
  // A meal also restores 1 Vitality (never above the maximum), Jacob 2026-12-09.
  const mealHeal = portions > 0 ? Math.min(MEAL_HEAL, c.maxVitality - c.vitality) : 0;
  c.vitality += mealHeal;
  log(state, { type: 'ate', player: player.id, foodLeft: c.food, healed: mealHeal });
}

/** End-of-turn upkeep for one player, then the turn passes on. A hero who has not eaten goes hungry. */
function endTurn(state: GameState, player: PlayerState, rng: Rng) {
  const c = player.character;
  // A party's invitation or direction left unanswered: no to the invitation, yes to the direction (Jacob, 2026-12-21).
  const agreed = partyPassTurn(state, player, (party) => routesOf(state, party));
  if (agreed) partyDecide(state, agreed.party, rng);
  player.eventDue = null;
  if (mealDue(state, player).left > 0) {
    player.roundsWithoutFood++;
    const lost = player.roundsWithoutFood === 3 ? 5 : player.roundsWithoutFood === 6 ? 10 : 0;
    if (player.roundsWithoutFood >= 9) c.vitality = 0;
    else c.vitality -= lost;
    log(state, { type: 'hungry', player: player.id, rounds: player.roundsWithoutFood, vitalityLost: lost });
  }
  if (c.vitality <= 0) respawn(state, player);

  state.turnIndex++;
  if (state.turnIndex >= state.turnOrder.length) {
    state.turnIndex = 0;
    state.round++;
    for (const p of state.players) {
      p.effects = p.effects.filter((e) => e.untilRound >= state.round);
      // Per-round limits (market, gossip, reading) are keyed by round; drop the old ones.
      for (const key of Object.keys(p.counters)) if (key.includes('@') && Number(key.split('@')[1]) < state.round) delete p.counters[key];
    }
    const covered = coverForgotten(state, rng);
    if (covered.length) log(state, { type: 'covered', player: player.id, cells: covered });
    darkWave(state);
  }
  const next = currentPlayer(state);
  next.speedLeft = startSpeed(state, next);
  next.staminaLeft = Math.max(0, next.character.stamina + effectBonus(next, state.round, 'stamina'));
  // Shadow Walker: a round still on the road underground; the hero cannot act this round.
  if (next.counters.travelling) {
    next.counters.travelling--;
    if (!next.counters.travelling) delete next.counters.travelling;
    next.speedLeft = 0;
    next.staminaLeft = 0;
    log(state, { type: 'card', player: next.id, card: 'cavedelver-shadow', ok: true, amount: 0 });
  }
  log(state, { type: 'turnEnded', player: player.id, next: next.id, round: state.round });
  // Poison, nightmares and the like strike at the start of the hero's turn.
  tickConditions(state, next, rng);
  bondCompanions(state, next, rng);
  if (next.character.vitality <= 0) respawn(state, next);
  // The party's card goes to the hero whose turn it is.
  settleParties(state);
  claimCard(state, next);
}

/**
 * The 12-hour deadline passed: the hero's turn ends for them. A pending event is walked away from
 * (or its first free choice taken) and a fight is fled, so the game never waits on an absent player.
 */
export function timeoutTurn(prev: GameState): GameState {
  if (prev.winner || prev.ended) return prev;
  const state = structuredClone(prev);
  registerPvp(state);
  const fromSeq = state.logSeq;
  const rng = new Rng(state.rng);
  const player = currentPlayer(state);
  // A won duel: an absent winner takes the first of the loser's things.
  if (state.loot) {
    log(state, { type: 'timedOut', player: player.id });
    takeLoot(state, player, state.loot.items[0]!);
    afterAction(state, player);
    chronicle(state, fromSeq);
    state.rng = rng.state;
    state.version++;
    return state;
  }
  // A joint fight: a hero who did not move in time defends themselves with a plain blow (Jacob, 2026-12-12),
  // and the fight goes on; the main turn is not lost.
  if (state.joint && player.combat) {
    const foe = player.combat.foes.find((f) => f.vitality > 0 && !f.tamed && !f.gone);
    log(state, { type: 'timedOut', player: player.id });
    fight(state, player, rng, foe ? { move: 'attack', target: foe.uid } : { move: 'parry' });
    afterAction(state, player);
    chronicle(state, fromSeq);
    state.rng = rng.state;
    state.version++;
    return state;
  }
  // In the dungeon an absent hero backs out of an unfinished room, so no room is cleared by the clock.
  if (player.delve && state.dungeon && !state.dungeon.rooms[player.delve.room]!.cleared) {
    rememberBoss(state, player);
    if (player.combat) log(state, { type: 'combatEnded', player: player.id, result: 'fled', xp: 0 });
    player.combat = null;
    player.pendingEvent = null;
    retreat(player);
  }
  if (player.combat) {
    log(state, { type: 'combatEnded', player: player.id, result: 'fled', xp: 0 });
    player.combat = null;
  }
  // An unanswered mini-game counts as given up.
  if (player.pendingEvent?.puzzle) answerPuzzle(state, player, rng, {});
  player.combat = null;
  player.eventDue = null;
  if (player.pendingEvent) {
    const free = eventOptions(state, player).filter((o) => !o.option.cost);
    // Prefer a choice that does nothing (walking on); otherwise the last free one.
    const pick = free.find((o) => o.option.then.length === 0) ?? free[free.length - 1];
    if (pick && pick.option.then.length === 0) {
      log(state, { type: 'eventEnded', player: player.id, card: player.pendingEvent.card });
      player.pendingEvent = null;
    } else if (pick) {
      sharedChoice(state, player, () => {
        chooseEventOption(state, player, rng, pick.index);
        player.combat = null;
        player.pendingEvent = null;
      }, pick.option.cost);
    }
  }
  log(state, { type: 'timedOut', player: player.id });
  // An absent player is not starved for being away: the hero eats if there is food.
  if (canEat(state, player)) eat(state, player);
  afterAction(state, player);
  endTurn(state, player, rng);
  chronicle(state, fromSeq);
  state.rng = rng.state;
  state.version++;
  return state;
}

/** Reads what an action wrote to the log into the heroes' journals, and pays the vows it kept. */
function chronicle(state: GameState, fromSeq: number) {
  let seq = fromSeq;
  for (let pass = 0; pass < 3 && state.logSeq > seq; pass++) {
    const added = Math.min(state.logSeq - seq, state.log.length);
    seq = state.logSeq;
    const entries = state.log.slice(-added);
    progressQuests(state, entries);
    trackMode(state, entries);
    const kept = noteLog(state, entries);
    payVows(kept, (e) => log(state, e), (p, xp) => gainXp(state, p, xp), state.round);
  }
}

/** The campfire: an entry in the journal, or closing it unwritten. Any player may write, even out of turn. */
function journalAction(prev: GameState, playerId: string, action: Extract<Action, { type: 'journal' }>): GameState {
  const state = structuredClone(prev);
  const player = state.players.find((p) => p.id === playerId);
  if (!player) throw new EngineError('game.player', 'No such player.');
  if (action.entry && !canWriteJournal(player)) throw new EngineError('journal.camp', 'The journal is written only at camp.');
  writeJournal(state, player, action.entry, (e) => log(state, e));
  if (state.log.length > LOG_LIMIT) state.log.splice(0, state.log.length - LOG_LIMIT);
  state.version++;
  return state;
}

/** Adds XP from outside the rules (quick-reply rewards in multiplayer). */
export function grantXp(prev: GameState, playerId: string, xp: number): GameState {
  const state = structuredClone(prev);
  const player = state.players.find((p) => p.id === playerId);
  if (!player) throw new EngineError('game.player', 'No such player.');
  gainXp(state, player, xp);
  state.version++;
  return state;
}

/** True once the hero has a reason to stop: no Speed for any move. */
export function isStuck(state: GameState): boolean {
  return !legalActions(state, currentPlayer(state).id).some((a) => a.type === 'move');
}

export { giveItem };

/** The log entries that the last action added. */
export function newEntries(prev: GameState, next: GameState): GameState['log'] {
  const added = next.logSeq - prev.logSeq;
  return added > 0 ? next.log.slice(-Math.min(added, next.log.length)) : [];
}

/** Exploration: every fragment of the map seen at least once, even those the dark matter took back (Jacob, 2026-12-04). */
function explorationDone(state: GameState, player: PlayerState): boolean {
  const { count, target } = explorationProgress(state, player);
  return count >= target;
}
