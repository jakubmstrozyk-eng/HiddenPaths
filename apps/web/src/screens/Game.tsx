import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MeetingPanel, type ChatLine } from '../Meeting';
import { PartyPanel } from '../PartyPanel';
import { MeetGreeting, greetedBefore, markGreeted } from '../MeetGreeting';
import { FloatingChat } from '../FloatingChat';
import { gearOfEquipment } from '../heroGear';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { createPortal } from 'react-dom';
import { ATTRIBUTES, isFemale, isGift, DUNGEON_THEMES, EVENT_BY_ID, MAX_GAME_VOWS, MAX_QUESTS, MAX_VOWS, QUEST_BY_ID, KEY_BY_CARD, MISSIONS, PROFESSIONS, QUIET_CARD, RACES, TERRAINS, WORLD_LOCATIONS, VOWS, VOW_XP, type RaceId, type TerrainAction } from '@hp/content';
import {
  ACTION_COST, activeVows, cardPool, applyAction, canWriteJournal, eventDueHere, currentPlayer, depletedActions, resourceLeft, eventOptions, entryCell, mealDue, missionGoal, missionProgress, isOutside, legalActions, newEntries, OUTSIDE, SIDES, successChance, testModifier, vowsThisGame, worldView,
  LEVEL_XP, type Action, type GameMap, type GameState, type JournalWrite, type LogEntry, type PlayerState, type Side,
  beastLair, keyCount, keysNeeded, keysOfTeam, teamOf, wonBy, explorationProgress, isDark, merchantStatus, modeProgress, landAt, modifierParts, fatigueMeter, fatigueActions, neighbours, questProgress, seenFragments, type ModifierPart, roomSpeed, TANNERY_HIDES, tannerySlots, distance, shadowRounds, spyTargets, travelTargets, landingOf,
  visibleTo,
} from '@hp/engine';
import { Discovery } from '../Discovery';
import { TerrainArt, TerrainMotif } from '../TerrainArt';
import { actionInfo, huntName } from '../actionInfo';
import { DiceTray } from '../Dice';
import { HeroineContext, useT, type UiKey } from '../i18n';
import { attrShort, cardName, checkLines, combatLine, describe, diceOf, foeName, itemName, type DiceRoll } from '../logText';
import { HeroArt } from '../HeroArt';
import { VictoryScene } from '../VictoryScene';
import { SaveImage } from '../Memento';
import { ConfirmTestPanel, EventPanel, RetryPanel, StoryPanel } from './Panels';
import { GAIN_MARK, isRewardEntry, mergeRewards, rewardsOf, type Reward } from '../itemInfo';
import { useNewInBag } from '../bagNews';
import { Duel } from './Duel';
import { HeroSheet, TownSheet, boardGone, questLine, questRewardText, questTown } from './Sheets';
import { SaveDialog } from './Saves';
import { Tip, type TipId } from '../Tips';
import { Journey } from '../Journey';
import { GroupEnding, endingGroup } from '../GroupEnding';
import { LevelUpBanner } from '../LevelUp';
import { Icon, type IconName } from '../Icons';
import { ActionIcon, actionGlyph, type ActionGlyph } from '../ActionIcons';
import { GiftReveal, KeepCards, SkillHand } from '../SkillCards';
import { Afflictions } from '../Afflictions';
import { eventTestHeading, testOf } from '../outcomeText';

/** Tannery: the parts of the body, as the card sheet names them (arms and legs are made as a pair here). */
const TANNERY_LABEL = {
  head: { pl: 'Głowa', en: 'Head' }, torso: { pl: 'Korpus', en: 'Torso' }, arms: { pl: 'Ręce', en: 'Arms' }, legs: { pl: 'Nogi', en: 'Legs' },
};
import { CardCastHost } from '../CardArt';

/** Cards played at a fragment the player picks. */
const PICKED = ['gourmet-groundwater', 'cavedelver-shadow', 'explorer-spyglass'];
import { HelpSlider, helpSeen } from '../HelpSlider';
import { HurtFlash, hurtSound, munch } from '../Feedback';
import { DungeonBoard } from '../Dungeon';
import { BadgeReveal } from '../Badges';
import { Campfire, JournalBook } from '../Journal';

/** Which side a hero first stands at, before the player picks one: the side nearest their homeland. */
const HOME_SIDE: Record<RaceId, Side> = { humans: 'S', sunborn: 'W', keepers: 'W', flintborn: 'N', nomads: 'N', myrmids: 'E' };

/** How far outside the board the starting places sit, in fragments. */
const GATE_OUT = 0.9;

/** Keys game won: says truthfully how many Keys the winners hold, and speaks to one hero or to a team (Jacob, 2026-12-23). */
function keysVictoryText(game: GameState, meId: string, pl: boolean): string {
  const team = teamOf(game, meId);
  const mine = keysOfTeam(game, team);
  const { total } = keyCount(game);
  const need = keysNeeded(total);
  const many = team.length > 1;
  if (mine >= total) return pl ? `Wszystkie ${total} Klucze trafiły w ${many ? 'Wasze' : 'Twoje'} ręce. Pieczęcie Podziemia znów milczą, przynajmniej na razie.` : `All ${total} Keys are in your hands. The Seals of the Underneath are silent again, for now.`;
  return pl
    ? `${many ? 'Zdobyliście' : 'Zdobyłeś'} ${mine} z ${total} Kluczy, a do wygranej trzeba było ${need}. Reszta przepadła na zawsze. Pieczęcie Podziemia milkną, na razie.`
    : `You won ${mine} of ${total} Keys; ${need} were needed. The rest are lost for good. The Seals of the Underneath fall quiet, for now.`;
}

function keysEndedText(game: GameState, meId: string, pl: boolean): string {
  const team = teamOf(game, meId);
  const mine = keysOfTeam(game, team);
  const { total } = keyCount(game);
  const many = team.length > 1;
  return pl
    ? `Wszystkie chwile Kluczy minęły. ${many ? 'Zdobyliście' : 'Zdobyłeś'} ${mine} z ${total}, a do wygranej trzeba było ${keysNeeded(total)}. Pieczęcie wciąż pękają.`
    : `Every Key's moment has passed. ${many ? 'Your team won' : 'You won'} ${mine} of ${total}; ${keysNeeded(total)} were needed. The seals keep breaking.`;
}

/** Where a fragment (or a starting place outside the map) sits, in fragments from the board's top-left corner. */
function spot(map: GameMap, position: number, gate: Side) {
  if (position !== OUTSIDE) return { x: position % map.width, y: Math.floor(position / map.width) };
  // Just outside the fragment a hero steps onto from that side (on shaped maps it need not be the board's edge).
  const e = entryCell(map, gate);
  const x = e % map.width;
  const y = Math.floor(e / map.width);
  if (gate === 'N') return { x, y: y - GATE_OUT };
  if (gate === 'S') return { x, y: y + GATE_OUT };
  if (gate === 'W') return { x: x - GATE_OUT, y };
  return { x: x + GATE_OUT, y };
}

/** The icon shown on a fragment for each thing the hero can do there (a town shows its gate, an inn its meal). */
const tileGlyph = (action: string, terrain: string): ActionGlyph | null =>
  action === 'market' ? 'town' : ['hunt', 'gather', 'herbalism', 'mine', 'swim', 'meditate', 'camp', 'meal'].includes(action) ? actionGlyph(action, terrain) : null;

/**
 * The action icons at the bottom of a fragment. An icon is greyed out while every action behind it is used up
 * there (Jacob, 2026-11-29: after a successful hunt the hunt icon goes dark for the 3 rounds); `gone` is the round it comes back.
 */
function tileIcons(game: Parameters<typeof depletedActions>[0], cell: number, terrain: string): { icon: ActionGlyph; gone: number | null }[] {
  const used = new Map(depletedActions(game, cell).map((d) => [d.action as string, d.until]));
  const byIcon = new Map<ActionGlyph, number | null>();
  for (const a of TERRAINS[terrain as keyof typeof TERRAINS].actions) {
    const icon = tileGlyph(a, terrain);
    if (!icon) continue;
    const until = used.get(a) ?? null;
    if (!byIcon.has(icon)) byIcon.set(icon, until);
    else if (until === null || byIcon.get(icon) === null) byIcon.set(icon, null);
    else byIcon.set(icon, Math.min(until, byIcon.get(icon)!));
  }
  return [...byIcon].slice(0, 4).map(([icon, gone]) => ({ icon, gone }));
}

/** How long the hero takes to walk to the next fragment. */
const WALK_MS = 750;

const TERRAIN_ACTIONS = ['hunt', 'gather', 'herbalism', 'mine', 'swim', 'meditate'] as const satisfies TerrainAction[];
/** Why a used-up action is greyed out on this fragment. */
const DEPLETED_NOTE: Partial<Record<TerrainAction, { pl: string; en: string }>> = {
  hunt: { pl: 'Brak zwierzyny', en: 'No game left' },
  gather: { pl: 'Brak owoców', en: 'No fruit left' },
  herbalism: { pl: 'Brak ziół', en: 'No herbs left' },
  mine: { pl: 'Złoża wyczerpane', en: 'Nothing left to dig' },
};

/** Odds shown on each terrain action button, using the same modifiers as the engine. */
function actionChance(game: GameState, me: PlayerState, action: TerrainAction): number {
  const world = worldView(game);
  const a = me.character.attributes;
  const s = me.character.skills;
  const odds = (attr: keyof typeof a, extra = 0) => successChance(a[attr], testModifier(world, me, attr, extra));
  switch (action) {
    case 'hunt': return odds('dex', s.hunt ?? 0);
    case 'gather': return odds('int', 10 + (s.gather ?? 0));
    case 'herbalism': return odds('int', s.herbalism ?? 0);
    case 'mine': return odds('dex', s.mine ?? 0);
    case 'swim': return odds('dex') * odds('str');
    default: return 1;
  }
}

/** The game seen by its player: a heroine's screens speak to her in feminine forms. */
export function GameScreen(props: Parameters<typeof GameView>[0]) {
  const me = (props.meId && props.game.players.find((p) => p.id === props.meId)) || currentPlayer(props.game);
  return <HeroineContext.Provider value={isFemale(me.character.look)}><GameView {...props} /></HeroineContext.Provider>;
}

/** True on a phone-sized screen (the bottom bar layout), following the window as it turns or resizes. */
function usePhone(): boolean {
  const q = '(max-width: 900px)';
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches);
  useEffect(() => {
    const m = window.matchMedia?.(q);
    if (!m) return;
    const on = () => setPhone(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return phone;
}

/** Shown to a player waiting for their turn in place of the interaction box: whose move it is and how long they have left. */
function TurnWait({ who, deadline, locale }: { who: string; deadline?: string | null; locale: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!deadline) return;
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [deadline]);
  const pl = locale === 'pl';
  let left = '';
  if (deadline) {
    const mins = Math.max(0, Math.floor((new Date(deadline).getTime() - now) / 60_000));
    const h = Math.floor(mins / 60);
    left = h > 0 ? `${h} h ${String(mins % 60).padStart(2, '0')} min` : `${mins} min`;
  }
  return (
    <section className="turn-wait" role="status" aria-live="polite">
      <small>{pl ? 'Teraz ruch gracza' : 'Now moving'}</small>
      <b className="turn-wait-who">{who}</b>
      {deadline && (
        <span className="turn-wait-time">
          <small>{pl ? 'Pozostały czas' : 'Time left'}</small>
          <b>{left}</b>
        </span>
      )}
      <small className="turn-wait-note">{pl ? 'Czekasz na swoją turę. Możesz oglądać postać i karty.' : 'Waiting for your turn. You can look at your hero and cards.'}</small>
    </section>
  );
}

function GameView({ game, onChange, onMenu, onNew, meId, submit, names = {}, deadline, canSave = false, worldKey, onWorld, arrivals, chat, onSay, onAddNakama, nakama = [] }: {
  game: GameState;
  /** Other players who are the player's Nakama: seen on the map wherever they are, with their route. */
  nakama?: string[];
  /** In-game chat between heroes on one fragment (server games only). */
  chat?: ChatLine[];
  onSay?: (body: string, to?: string) => Promise<void>;
  onAddNakama?: (id: string) => Promise<void>;
  /** The game's id as the hero's world knows it, for where the ending drops the hero; and the way to its world map. */
  worldKey?: string;
  /** Where each hero of a finished game landed, by player id (the server's answer, or the device hero's world). */
  arrivals?: Record<string, { territory: string; location: string }>;
  onWorld?: (heroId: string) => void;
  onChange: (g: GameState) => void;
  onMenu: () => void;
  onNew: () => void;
  /** The signed-in player in a server game; a local game plays as whoever's turn it is. */
  meId?: string;
  /** Sends the action to the server. The state is already updated locally; the server's copy replaces it. */
  submit?: (prev: GameState, action: Action) => Promise<void>;
  names?: Record<string, string>;
  deadline?: string | null;
  /** A game kept on this device shows the floppy button for named saves. */
  canSave?: boolean;
}) {
  const phone = usePhone();
  const T = useT();
  const { t, tx, locale } = T;
  const turnOf = currentPlayer(game);
  const me = (meId && game.players.find((p) => p.id === meId)) || turnOf;
  const myTurn = turnOf.id === me.id;
  const c = me.character;
  const { width, height, cells } = game.map;
  const actions = useMemo(() => legalActions(game, me.id), [game, me.id]);
  // A Teleport scroll being aimed: its targets take the place of ordinary moves on the board.
  const [chatOpen, setChatOpen] = useState(false);
  const [aim, setAim] = useState<string | null>(null);
  /** Tannery played from the hand: the player picks the part of the body for the leather piece. */
  const [tannery, setTannery] = useState(false);
  /** A card that goes somewhere (Groundwater, Shadow Walker, Spyglass): the player picks the fragment. */
  const [picker, setPicker] = useState<string | null>(null);
  const moves = new Map<number, Action>(aim
    ? actions.flatMap((a) => (a.type === 'scroll' && a.item === aim && a.to !== undefined ? [[a.to, a] as const] : []))
    : actions.flatMap((a) => (a.type === 'move' || a.type === 'partyMove' ? [[a.to, a] as [number, Action]] : a.type === 'partyVote' && !a.yes && a.to !== undefined ? [[a.to, a] as [number, Action]] : [])));
  const outside = isOutside(me);
  // The board leaves a margin of about one fragment on each side for the starting places outside the map.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => e && setRoom({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Room around the board for heroes still waiting outside it; once everyone is in, the board takes it.
  const rim = game.players.some((p) => isOutside(p)) ? 1.8 : 0.5;
  const boardWidth = Math.max(160, Math.min(room.w * width / (width + rim), room.h * width / (height + rim), 1100));
  const [gate, setGate] = useState<Side>(HOME_SIDE[c.race]);
  const enterable = new Set(actions.flatMap((a) => (a.type === 'enter' ? [a.side] : [])));
  // A party outside the map proposes the side to enter from; the others vote on it (Jacob, 2026-12-21).
  const partySides = new Map<Side, Action>();
  for (const a of actions) {
    const to = a.type === 'partyMove' ? a.to : a.type === 'partyVote' && !a.yes ? a.to : undefined;
    if (to !== undefined) for (const side of SIDES) if (entryCell(game.map, side) === to && !partySides.has(side)) partySides.set(side, a);
  }
  // The dungeon: shown instead of the map while the hero is below, or when they look down the entrance.
  const delving = !!me.delve;
  const [peekDungeon, setPeekDungeon] = useState(false);
  const canGoDown = !delving && actions.some((a) => a.type === 'dungeon');
  const dungeonTheme = game.dungeon ? DUNGEON_THEMES[game.dungeon.theme] : null;
  const showDungeon = !!game.dungeon && (delving || (peekDungeon && me.position === game.dungeon.cell));
  const dungeonExit = actions.find((a) => a.type === 'dungeon' && a.to === 'exit');

  const [last, setLast] = useState<LogEntry[]>([]);
  const [dice, setDice] = useState<{ rolls: DiceRoll[]; heading: string | null; parts?: ModifierPart[]; round?: number } | null>(null);
  const [lines, setLines] = useState<string[]>([]);
  /** `fight`: the outcome of a fight, which closes only by its own button, never by a tap beside it. */
  /** `lead`: the result of the action after which a new fragment's card was drawn; it shows before the card. */
  const [story, setStory] = useState<{ title: string; lines: string[]; xp: number; fight?: boolean; lead?: boolean; gains?: Reward[] } | null>(null);
  /** Items and gold won since the card (or fight) began, listed on its result card (Jacob, 2026-11-29). */
  const [sceneGains, setSceneGains] = useState<Reward[]>([]);
  /** Experience gained since the card (or fight) began, shown at the foot of the card. */
  const [sceneXp, setSceneXp] = useState(0);
  const [sheet, setSheet] = useState<'town' | 'hero' | 'save' | 'journal' | null>(null);
  const [townStart, setTownStart] = useState<'gate' | undefined>(undefined);
  /** A dot on the bag while something new is in it; opening the bag clears it and tags the new things (Jacob, 2026-11-29). */
  const bagNews = useNewInBag(`${game.seed}:${me.id}`, me.inventory);
  const [bagFresh, setBagFresh] = useState<Set<string>>(() => new Set());
  /** The hero sheet holds the bag too (Jacob, 2026-11-30): opening it clears the dot. */
  const openHero = () => { setBagFresh(bagNews.fresh); bagNews.markSeen(); setSheet('hero'); };
  /** The campfire of the hero journal: after a camp, or before leaving the game (Jacob, 2026-11-27). */
  const [campfire, setCampfire] = useState<{ leaving: boolean } | null>(null);
  /** The campfire opens by itself once per camp; after "Not now" the journal button still writes while the fire burns. */
  const campShown = useRef(false);
  const [storyTitle, setStoryTitle] = useState('');
  /**
   * A plain action that just failed and can be tried again at once, for its Stamina and with the same difficulty
   * (Jacob, 2026-11-29): the tries so far wait here, and 'Co się stało' shows them all once the hero stops or succeeds.
   */
  // A plain action asks before it spends Stamina: a stray tap can be given up with no cost (Jacob, 2026-12-28).
  const [askAct, setAskAct] = useState<{ action: TerrainAction; title: string; test: string; cost: number } | null>(null);
  // Nakama whose route is hidden: tap the figure to show or hide it (Jacob, 2026-12-28).
  const [hiddenTrails, setHiddenTrails] = useState<string[]>([]);
  const [retry, setRetry] = useState<{ action: TerrainAction; at: number; title: string; lines: string[]; xp: number; tries: number; gains: Reward[] } | null>(null);
  const retryLegal = !!retry && retry.at === me.position && actions.some((x) => x.type === 'terrain' && x.action === retry.action);
  // A retry the hero can no longer make (no Stamina left after a card, the turn is over, carried off the fragment) is dropped.
  useEffect(() => {
    if (retry && !retryLegal && !me.pendingEvent && !me.combat) setRetry(null);
  }, [retry, retryLegal, me.pendingEvent, me.combat]);
  /**
   * A plain action on a new fragment left its card waiting: the card is drawn only once the action's result
   * (and any try again) is closed (Jacob, 2026-12-04).
   */
  const [settleDue, setSettleDue] = useState(false);
  /** A new fragment just found: the short reveal with its name, motif, actions, Speed and XP (Jacob, 2026-11-28). */
  const [discovery, setDiscovery] = useState<{ terrain: Exclude<ReturnType<typeof landAt>, 'core'>; xp: number; speed: number } | null>(null);
  /** The rules slider: opens by itself the first time a game is played, then from the "?" in the top bar (Jacob, 2026-12-23). */
  const [help, setHelp] = useState(() => !helpSeen('game'));
  const endDiscovery = useCallback(() => setDiscovery(null), []);
  /** A fight round playing back; `walkFirst` when the fight broke out on a step, so the hero walks there before it shows. */
  // Hero badges (Jacob, 2026-11-28): each one earned in this game is revealed once, by surprise.
  const badgesShown = useRef<{ player: string; count: number } | null>(null);
  const [badgeQueue, setBadgeQueue] = useState<string[]>([]);
  useEffect(() => {
    const got = me.badges?.got ?? [];
    const was = badgesShown.current;
    badgesShown.current = { player: me.id, count: got.length };
    if (was && was.player === me.id && got.length > was.count) setBadgeQueue((q) => [...q, ...got.slice(was.count)]);
  }, [game.version, me.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Gifts (Jacob, 2026-12-10): a Gift earned in this game is revealed once, by surprise, in the same queue as badges.
  const giftsShown = useRef<{ player: string; gifts: string[] } | null>(null);
  useEffect(() => {
    const gifts = cardPool(me.character).filter(isGift);
    const was = giftsShown.current;
    giftsShown.current = { player: me.id, gifts };
    const fresh = was && was.player === me.id ? gifts.filter((g) => !was.gifts.includes(g)) : [];
    if (fresh.length) setBadgeQueue((q) => [...q, ...fresh.map((g) => `gift:${g}`)]);
  }, [game.version, me.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // A new level gets its own short banner (Jacob, 2026-12-09).
  const levelSeen = useRef<{ player: string; level: number } | null>(null);
  const [levelUp, setLevelUp] = useState<{ level: number; newCards: boolean } | null>(null);
  useEffect(() => {
    const was = levelSeen.current;
    levelSeen.current = { player: me.id, level: me.character.level };
    if (was && was.player === me.id && me.character.level > was.level) setLevelUp({ level: me.character.level, newCards: !!me.character.newCards?.length || !!me.character.chooseCards });
  }, [game.version, me.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [replay, setReplay] = useState<{ before: GameState; after?: GameState; entries: LogEntry[]; walkFirst?: boolean } | null>(null);
  const endReplay = useCallback(() => setReplay(null), []);
  /** The fight window put away with its X (Jacob, 2026-11-27: the only way to close it early); a button brings it back. */
  const [fightHidden, setFightHidden] = useState(false);
  const closeFight = useCallback(() => { setReplay(null); setFightHidden(true); }, []);
  useEffect(() => { if (!me.combat) setFightHidden(false); }, [me.combat]);

  // The hero walks to a new fragment instead of jumping: legs move while the sprite slides across.
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState<1 | -1>(1);
  const lastPos = useRef(me.position);
  useEffect(() => {
    const from = lastPos.current;
    lastPos.current = me.position;
    if (from === me.position) return;
    const dx = spot(game.map, me.position, gate).x - spot(game.map, from, gate).x;
    if (dx !== 0) setFacing(dx > 0 ? 1 : -1);
    setWalking(true);
    const timer = setTimeout(() => setWalking(false), WALK_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.position, width]);
  // True from the very render in which the hero changes fragment, before the effect above runs.
  const onTheWay = walking || lastPos.current !== me.position;

  // Losing Vitality outside a fight (a fall, a trap on a card, hunger, poison) is felt: a red flash,
  // a thump and a shudder, once the dice for it have landed. Fights show their own blows.
  const prevVit = useRef({ v: c.vitality, id: me.id });
  const [queuedHurt, setQueuedHurt] = useState<{ amount: number; fatal: boolean; cause?: string } | null>(null);
  const [hurt, setHurt] = useState<{ amount: number; fatal: boolean; cause?: string; key: number } | null>(null);
  const [shaking, setShaking] = useState(false);
  useEffect(() => {
    const prev = prevVit.current;
    prevVit.current = { v: c.vitality, id: me.id };
    if (prev.id !== me.id || me.combat || replay) return;
    const died = last.some((e) => e.type === 'died' && e.player === me.id);
    const lost = prev.v - c.vitality;
    if (lost <= 0 && !died) return;
    const hungry = last.some((e) => e.type === 'hungry' && e.player === me.id && e.vitalityLost > 0);
    setQueuedHurt({ amount: died ? Math.max(1, prev.v) : lost, fatal: died, cause: hungry ? tx({ pl: 'Głód!', en: 'Hunger!' }) : undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.version]);
  useEffect(() => {
    if (!queuedHurt || dice || onTheWay) return;
    setHurt({ ...queuedHurt, key: Date.now() });
    setQueuedHurt(null);
    hurtSound(queuedHurt.fatal || queuedHurt.amount >= 5);
    setShaking(true);
    const stop = setTimeout(() => setShaking(false), 460);
    const clear = setTimeout(() => setHurt(null), 2000);
    return () => { clearTimeout(stop); clearTimeout(clear); };
  }, [queuedHurt, dice, onTheWay]);

  /** What a throw is for, shown above the dice: the action, the service or the event that asked for it. */
  const rollHeading = (a: Action, who: PlayerState, entries: LogEntry[]): string | null => {
    const drawn = entries.find((e) => e.type === 'eventDrawn');
    if (drawn && drawn.type === 'eventDrawn') return tx(EVENT_BY_ID[drawn.card]!.title);
    if (who.pendingEvent) {
      // A test on the card: say plainly what is tested and why (Jacob, 2026-11-27), e.g. "Test: Siła Woli +10 · Opieram się zawodzeniu".
      const chosen = a.type === 'event' ? eventOptions(game, who).find((o) => o.index === a.option)?.option : undefined;
      const test = chosen && testOf(chosen.then);
      if (chosen && test) return eventTestHeading(test, tx(chosen.label), locale);
      return tx(EVENT_BY_ID[who.pendingEvent.card]!.title);
    }
    if (entries.some((e) => e.type === 'dungeonSearch')) return tx({ pl: 'Coś tu jest? · szukasz ukrytego przejścia', en: 'Is something here? · looking for a hidden way' });
    if (a.type === 'terrain' && a.action === 'hunt') return tx(huntName(landAt(game.map, who.position)));
    if (a.type === 'terrain') return t(a.action as (typeof TERRAIN_ACTIONS)[number]);
    if (a.type === 'service') return t(a.service);
    if (a.type === 'camp') return a.research ? t('campResearch') : t('camp');
    if (a.type === 'read') return t('read');
    if (a.type === 'scroll') return itemName(a.item, locale);
    if (a.type === 'cook') return tx({ pl: 'Przyrządzanie pożywienia · Zręczność', en: 'Preparing food · Dexterity' });
    if (a.type === 'card') return `${cardName(a.card, locale)}${a.card === 'gourmet-stew' ? ` · ${tx({ pl: 'Inteligencja', en: 'Intelligence' })}` : ''}`;
    // At the start of a turn each lasting condition (plague, nightmare...) is tested again: a pass ends it.
    if (a.type === 'endTurn' && who.conditions.length) {
      return `${who.conditions.map((cd) => tx(cd.name)).join(', ')} · ${tx({ pl: 'próba pozbycia się stanu', en: 'trying to shake it off' })}`;
    }
    return null;
  };

  /**
   * A card that carries the hero off (Unstable ground and the like) throws the dice first: the new state waits
   * here, with the new fragment's reveal, until the dice have landed, and only then does the hero move (Jacob, 2026-11-30).
   */
  const held = useRef<{ next: GameState; discovery: typeof discovery; afterStory?: boolean } | null>(null);
  /**
   * An event that ends in a push (the climb of the Fruit of life) shows its result card first; the hero is carried
   * off only when that card is closed (Jacob, 2026-12-16). The new state waits here until then.
   */
  const [storyHold, setStoryHold] = useState<{ next: GameState; discovery: typeof discovery } | null>(null);
  const diceDone = useCallback(() => {
    setDice(null);
    const h = held.current;
    held.current = null;
    if (!h) return;
    if (h.afterStory) { setStoryHold({ next: h.next, discovery: h.discovery }); return; }
    if (h.next.version >= game.version) onChange(h.next);
    if (h.discovery) setDiscovery(h.discovery);
  }, [game.version, onChange]);
  const closeStory = useCallback(() => {
    setStory(null);
    const h = storyHold;
    if (!h) return;
    setStoryHold(null);
    if (h.next.version >= game.version) onChange(h.next);
    if (h.discovery) setDiscovery(h.discovery);
  }, [storyHold, game.version, onChange]);

  const act = useCallback((a: Action) => {
    if (currentPlayer(game).id !== me.id) return;
    // A carried-away state waits for the dice; with no dice on screen nothing is waiting, so a stale hold never blocks a choice.
    if (held.current && dice) return;
    held.current = null;
    // The engine is deterministic, so playing the action here gives the same result the server will save.
    const next = applyAction(game, me.id, a);
    const entries = newEntries(game, next);
    setLast(entries);
    // Fight rounds play back throw by throw on the duel screen; other rolls use the dice tray.
    const nextMe0 = next.players.find((p) => p.id === me.id)!;
    // The scene ends here and carries the hero off: its result card comes before the move.
    const sceneEndsPushed = !!me.pendingEvent && !me.combat && !nextMe0.pendingEvent && !nextMe0.combat && me.pendingEvent.card !== QUIET_CARD
      && entries.some((e) => e.type === 'moved' && e.pushed && e.player === me.id);
    if (me.combat) setReplay({ before: game, after: next, entries });
    else if (nextMe0.combat && entries.some((e) => e.type === 'combat' && e.event.type === 'trap')) {
      // A trap sprang as the fight broke out: play its throws on the duel screen, from the foes' state before it.
      const before = structuredClone(next);
      const foes = before.players.find((p) => p.id === me.id)!.combat!.foes;
      for (const e of entries) if (e.type === 'combat' && e.event.type === 'trap') foes.find((f) => f.uid === (e.event as { uid: string }).uid)!.vitality += (e.event as { damage: number }).damage;
      setReplay({ before, entries: entries.filter((e) => e.type === 'combat'), walkFirst: true });
    } else {
      // Only this hero's own throws: another player's rolls at the turn change are not ours to watch.
      const rolls = diceOf(entries.filter((e) => !('player' in e) || e.player === me.id), T);
      // A new fragment's card drawn after this action is not what the dice were thrown for.
      const cut = entries.findIndex((e) => e.type === 'eventDrawn');
      if (rolls.length) {
        // Where the target's modifiers come from, read before the action so fatigue or an effect that ends with it still shows.
        const firstAttr = rolls.find((r): r is Extract<DiceRoll, { kind: 'd100' }> => r.kind === 'd100' && !!r.attr)?.attr;
        const parts = firstAttr && firstAttr !== 'com' ? modifierParts(worldView(game), me, firstAttr) : undefined;
        setDice({ rolls, heading: rollHeading(a, me, cut >= 0 && !me.pendingEvent ? entries.slice(0, cut) : entries), parts, round: game.round });
        if (entries.some((e) => ((e.type === 'moved' && e.pushed) || e.type === 'respawned') && e.player === me.id)) held.current = { next, discovery: null, afterStory: sceneEndsPushed };
      }
    }

    const nextMe = next.players.find((p) => p.id === me.id)!;
    const inScene = !!(me.pendingEvent || me.combat);
    const drawnAt = entries.findIndex((e) => e.type === 'eventDrawn');
    const drawn = drawnAt >= 0 ? entries[drawnAt] : undefined;
    const started = entries.find((e) => e.type === 'combatStarted');
    // Finding a fragment has its own reveal, apart from any card (Jacob, 2026-11-28): its XP is not counted on a card.
    let holdNow: { next: GameState; discovery: typeof discovery } | null = null;
    const found = entries.find((e): e is Extract<LogEntry, { type: 'revealed' }> => e.type === 'revealed' && e.player === me.id && e.xp > 0 && e.cell === nextMe.position);
    const foundXp = entries.reduce((sum, e) => sum + (e.type === 'revealed' && e.player === me.id ? e.xp : 0), 0);
    if (found && !isOutside(nextMe)) {
      const land = landAt(next.map, found.cell);
      const moved = entries.find((e) => e.type === 'moved' && e.player === me.id && e.to === found.cell);
      const reveal = land === 'core' ? null : { terrain: land, xp: found.xp, speed: moved && moved.type === 'moved' ? moved.cost : 0 };
      if (held.current) held.current.discovery = reveal;
      else if (sceneEndsPushed) holdNow = { next, discovery: reveal };
      else if (reveal) setDiscovery(reveal);
    }
    let title = storyTitle;
    let acc = inScene ? [...lines] : [];
    const gained = nextMe.character.xp - me.character.xp - foundXp;
    let xpAcc = inScene ? sceneXp + gained : gained;
    // Experience is not a line of the story: the card shows it at its foot, in full words.
    // Items and gold won go on the card's reward list with what they give; their plain lines are marked so the card can leave them out.
    const say = (list: LogEntry[]) => list.filter((e) => !(e.type === 'revealed' || (e.type === 'change' && e.change.what === 'xp')))
      .map((e) => (e.type === 'test' ? { ...e, gained: e.gained.filter((g) => g.startsWith('food')) } : e))
      .flatMap((e) => (nextMe.combat || me.combat ? [combatLine(e, T)] : e.type === 'check' ? checkLines(e, T) : [describe(e, T)]).map((l) => (l && isRewardEntry(e) ? GAIN_MARK + l : l)))
      .filter((l): l is string => !!l);
    const won = (list: LogEntry[]) => rewardsOf(list, me.id);
    let gainsAcc = inScene ? mergeRewards(sceneGains, won(entries)) : won(entries);
    let fresh = say(entries);
    if (drawn && drawn.type === 'eventDrawn') {
      // The card comes after the first action on a new fragment: that action's result shows first, then the card.
      const before = entries.slice(0, drawnAt);
      const tested = !inScene && before.some((e) => (e.type === 'test' || e.type === 'check') && 'player' in e && e.player === me.id);
      if (tested) {
        const xpBefore = before.reduce((sum, e) => sum + (e.type === 'change' && e.change.what === 'xp' && e.player === me.id ? e.change.amount : 0), 0) - foundXp;
        const saidBefore = say(before);
        const ok = before.some((e) => (e.type === 'test' || e.type === 'check') && e.result.success);
        const onIt = cells[nextMe.position]?.terrain;
        const land = !onIt || onIt === 'void' ? 'core' : onIt;
        const leadTitle = rollHeading(a, me, before) ?? (land === 'core' ? tx({ pl: 'Kamień początku', en: 'Stone of Beginnings' }) : tx(TERRAINS[land].name));
        const leadLines = saidBefore.length ? saidBefore : [ok ? t('success') : t('failure')];
        setStory({ title: leadTitle, lines: leadLines, xp: xpBefore, lead: true, gains: won(before) });
        xpAcc = gained - xpBefore;
        gainsAcc = won(entries.slice(drawnAt + 1));
      } else {
        xpAcc = inScene ? xpAcc : gained;
        if (!inScene) gainsAcc = won(entries.slice(drawnAt + 1));
      }
      title = tx(EVENT_BY_ID[drawn.card]!.title);
      acc = [];
      fresh = say(entries.slice(drawnAt + 1));
    } else if (started && !inScene) {
      title = t('fight');
    }
    acc = [...acc, ...fresh];
    const stillInScene = !!(nextMe.pendingEvent || nextMe.combat);
    // The quiet card says all it has to say itself: no summary after it (Jacob, 2026-12-04).
    const quietOver = inScene && me.pendingEvent?.card === QUIET_CARD && !started && !acc.length && !gainsAcc.length && xpAcc <= 0;
    if (quietOver && !stillInScene) {
      setLines([]);
      xpAcc = 0;
      gainsAcc = [];
    } else if ((inScene || drawn || started) && !stillInScene) {
      setStory({ title, lines: acc, xp: xpAcc, fight: !!(me.combat || started), gains: gainsAcc });
      setLines([]);
      xpAcc = 0;
      gainsAcc = [];
    } else if (stillInScene) {
      setLines(acc);
    } else if (entries.some((e) => (e.type === 'test' || e.type === 'check') && 'player' in e && e.player === me.id)) {
      // Every test of a plain action (hunting, gathering, mining, a service...) ends on a card with what it brought (Jacob, 2026-11-27).
      const onIt = cells[nextMe.position]?.terrain;
      const terrain = !onIt || onIt === 'void' ? 'core' : onIt;
      const heading = rollHeading(a, me, entries) ?? (terrain === 'core' ? tx({ pl: 'Kamień początku', en: 'Stone of Beginnings' }) : tx(TERRAINS[terrain].name));
      const ok = entries.some((e) => (e.type === 'test' || e.type === 'check') && e.result.success);
      const said = fresh.length ? fresh : [ok ? t('success') : t('failure')];
      const prior = a.type === 'terrain' && retry?.action === a.action ? retry : null;
      const tries = (prior?.tries ?? 0) + 1;
      const numbered = (n: number, list: string[]) => list.map((l, i) => (i ? l : `${tx({ pl: 'Próba', en: 'Try' })} ${n} · ${l}`));
      const all = prior ? [...(prior.tries === 1 ? numbered(1, prior.lines) : prior.lines), ...numbered(tries, said)] : said;
      const xpAll = (prior?.xp ?? 0) + gained;
      const gainsAll = mergeRewards(prior?.gains ?? [], gainsAcc);
      // A failure that is not the end: the same action can be tried again right away, while Stamina lasts.
      const again = a.type === 'terrain' && !ok && !nextMe.pendingEvent && !game.winner && !next.winner && nextMe.character.vitality > 0
        && legalActions(next, me.id).some((x) => x.type === 'terrain' && x.action === a.action);
      if (again) setRetry({ action: a.action, at: nextMe.position, title: heading, lines: all, xp: xpAll, tries, gains: gainsAll });
      else {
        setRetry(null);
        setStory({ title: heading, lines: all, xp: xpAll, gains: gainsAll });
      }
    } else if (next.winner && !game.winner && !me.pendingEvent && !me.combat) {
      // The game is won (the Stone handed over at the castle): straight to the end with its summary (Jacob, 2026-12-04).
      setStory(null);
      setRetry(null);
    } else if (entries.some((e) => e.type === 'died' || e.type === 'levelUp' || e.type === 'stoneTaken' || e.type === 'mission')) {
      // Plain actions only open a card for big moments: death, a new level, the Stone.
      const onIt = cells[nextMe.position]?.terrain;
      const terrain = !onIt || onIt === 'void' ? 'core' : onIt;
      setStory({ title: terrain === 'core' ? tx({ pl: 'Kamień początku', en: 'Stone of Beginnings' }) : tx(TERRAINS[terrain].name), lines: fresh, xp: gained, gains: gainsAcc });
    } else if (a.type === 'eat') {
      // A meal ends on a small result card: food left and the Vitality it restored (Jacob, 2026-12-09).
      const meal = entries.find((e) => e.type === 'ate' && e.player === me.id);
      if (meal && meal.type === 'ate') {
        setStory({
          title: tx({ pl: 'Posiłek', en: 'Meal' }),
          lines: [
            tx({ pl: `Zjadasz posiłek. Zostało Ci ${meal.foodLeft} jedzenia.`, en: `You eat a meal. ${meal.foodLeft} food left.` }),
            meal.healed ? tx({ pl: `+${meal.healed} Żywotność`, en: `+${meal.healed} Vitality` }) : '',
          ].filter(Boolean),
          xp: 0,
          gains: [],
        });
      }
    } else if (a.type === 'buy' || a.type === 'sell') {
      // A purchase or sale ends on a small result card: what changed hands and what is left (Jacob, 2026-12-08).
      const deal = entries.find((e) => e.type === 'traded' && e.player === me.id);
      if (deal && deal.type === 'traded') {
        const left = nextMe.character.gold;
        const leftLine = tx({ pl: `Zostało Ci ${left} zł.`, en: `You have ${left} gold left.` });
        setStory({
          title: deal.bought ? tx({ pl: 'Zakup', en: 'Purchase' }) : tx({ pl: 'Sprzedaż', en: 'Sale' }),
          lines: [describe(deal, T) ?? '', leftLine].filter(Boolean),
          xp: 0,
          gains: deal.bought ? [{ kind: 'item', id: deal.item, n: 1 }] : [],
        });
      }
    } else if ((gainsAcc.length || (gained > 0 && a.type !== 'move'))) {
      // Anything else that brought an item, gold or experience (a quest handed in, a skill card that made
      // something, a smelting) ends on the same summary, with what it gives (Jacob, 2026-11-29). A step's own
      // experience shows on the new fragment's reveal instead.
      const quest = entries.find((e) => e.type === 'quest' && e.player === me.id && e.what === 'done');
      const made = entries.find((e) => e.type === 'crafted' && e.player === me.id);
      const onIt = cells[nextMe.position]?.terrain;
      const terrain = !onIt || onIt === 'void' ? 'core' : onIt;
      const heading = quest && quest.type === 'quest' ? tx(QUEST_BY_ID[quest.quest]?.title ?? { pl: 'Zadanie', en: 'Quest' })
        : made && made.type === 'crafted' ? cardName(made.card, locale)
        : terrain === 'core' ? tx({ pl: 'Kamień początku', en: 'Stone of Beginnings' }) : tx(TERRAINS[terrain].name);
      setSheet(null);
      setStory({ title: heading, lines: fresh.length ? fresh : [t('success')], xp: gained, gains: gainsAcc });
    }
    setSettleDue(a.type === 'terrain' && eventDueHere(nextMe) && !stillInScene && !next.winner);
    setSceneXp(stillInScene ? xpAcc : 0);
    setSceneGains(stillInScene ? gainsAcc : []);
    setStoryTitle(title);
    if (sceneEndsPushed && !held.current) {
      holdNow ??= { next, discovery: null };
      setStoryHold(holdNow);
    } else if (!held.current) onChange(next);
    void submit?.(game, a);
  }, [game, me, lines, sceneXp, sceneGains, storyTitle, retry, T, t, tx, locale, cells, onChange, submit, dice]);

  // The result is closed (no try again, no dice, no reveal): now the fragment's waiting card comes.
  useEffect(() => {
    if (!settleDue || story || retry || dice || discovery || replay || held.current || me.pendingEvent || me.combat) return;
    setSettleDue(false);
    if (eventDueHere(me) && currentPlayer(game).id === me.id && !game.winner) act({ type: 'settle' });
  }, [settleDue, story, retry, dice, discovery, replay, me, game, act]);

  // The camp asked for as the first action on a new fragment: the card came instead, and once its result window
  // is closed the camp happens by itself (Jacob, 2026-12-11). The engine drops it if the hero cannot camp any more.
  useEffect(() => {
    const queued = me.campAfter;
    if (!queued || story || retry || dice || discovery || replay || held.current || me.pendingEvent || me.combat || game.winner) return;
    if (currentPlayer(game).id !== me.id) return;
    if (queued.action.type === 'camp' && !legalActions(game, me.id).some((a) => a.type === 'camp')) return;
    act(queued.action);
  }, [me, story, retry, dice, discovery, replay, game, act]);

  /** A journal entry: written by this player, even when it is not their turn (camping ends the turn). */
  const writeJournal = useCallback((entry?: JournalWrite) => {
    const a: Action = { type: 'journal', ...(entry ? { entry } : {}) };
    const next = applyAction(game, me.id, a);
    const entries = newEntries(game, next).filter((e) => !('player' in e) || e.player === me.id);
    setLast(entries);
    const said = entries.filter((e) => e.type !== 'check').map((e) => describe(e, T)).filter((l): l is string => !!l);
    if (entry && said.length) setStory({ title: tx({ pl: 'Dziennik Wędrowca', en: "Wanderer's Journal" }), lines: said, xp: 0 });
    onChange(next);
    void submit?.(game, a);
  }, [game, me.id, T, tx, onChange, submit]);
  useEffect(() => {
    if (!me.journal?.open) campShown.current = false;
    else if (!campShown.current && !campfire && !me.pendingEvent && !me.combat) {
      campShown.current = true;
      if (wantEntry.current) setCampfire({ leaving: false });
      wantEntry.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.version, me.id]);
  /** Leaving the game from a camp: a last chance to write what happened (only at camp, Jacob 2026-11-27). */
  const leave = () => {
    if (canWriteJournal(me) && (me.journal?.facts.length ?? 0) > 0) setCampfire({ leaving: true });
    else onMenu();
  };

  // Eating is the player's own move. Ending the turn (or camping, which ends it) without having eaten
  // asks first: eat now and go on, or go on hungry.
  const meal = mealDue(game, me);
  const canEat = actions.some((a) => a.type === 'eat');
  const [mealAsk, setMealAsk] = useState<Action | null>(null);
  const afterEat = useRef<Action | null>(null);
  const eat = useCallback(() => { munch(); act({ type: 'eat' }); }, [act]);
  const endWith = (a: Action) => {
    if (canEat) setMealAsk(a);
    else act(a);
  };
  useEffect(() => {
    const a = afterEat.current;
    afterEat.current = null;
    // Go on with the move that asked, even when the food ran short of the whole meal (the desert asks for 2).
    if (a) act(a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.version]);
  /**
   * Camping asks first whether to write in the journal (Jacob, 2026-11-30): only a yes opens the campfire
   * after the camp; a no just rests. The journal button can still write while the fire burns.
   */
  const [campAsk, setCampAsk] = useState<Action | null>(null);
  const wantEntry = useRef(false);
  const camp = (a: Action) => {
    if (me.journal) setCampAsk(a);
    else endWith(a);
  };
  const noMovesLeft = !actions.some((a) => a.type === 'move' || a.type === 'enter' || a.type === 'partyMove' || a.type === 'partyVote');

  // Fragments revealed by the last action dissolve from the side the hero came in.
  const revealedNow = new Set(last.flatMap((e) => (e.type === 'revealed' ? [e.cell] : [])));
  const exploring = game.config.winMode === 'exploration';
  const everSeen = exploring ? seenFragments(game, me) : new Set<number>();
  const steppedIn = last.some((e) => e.type === 'moved' && e.player === me.id && e.from === OUTSIDE);
  const origin = (cell: number) => {
    if (cell !== me.position || (me.cameFrom === null && !steppedIn)) return { x: '50%', y: '50%' };
    const from = me.cameFrom ?? OUTSIDE;
    const a = spot(game.map, from, gate);
    const b = spot(game.map, cell, gate);
    const dx = Math.sign(a.x - b.x);
    const dy = Math.sign(a.y - b.y);
    return { x: `${50 + dx * 50}%`, y: `${50 + dy * 50}%` };
  };

  const here = outside ? null : { ...cells[me.position]!, terrain: landAt(game.map, me.position) };
  const hereTerrain = !here || here.terrain === 'core' ? null : TERRAINS[here.terrain];
  const terrainActs = actions.flatMap((a) => (a.type === 'terrain' ? [a.action] : []));
  const inTown = !!here && (here.terrain === 'inn' || here.terrain === 'village' || here.terrain === 'city');
  const quiet = myTurn && !me.pendingEvent && !me.combat && !game.winner;
  // The hero sheet can be opened while waiting for one's turn in multiplayer (Jacob, 2026-12-21); its actions stay gated by legalActions.
  const calm = !me.pendingEvent && !me.combat && !game.winner;
  // Round banner (Jacob, 2026-12-06): a new round is easy to miss on a phone, so its number flashes briefly on the map.
  // It waits until nothing is open over the map, then shows for ~4.4s and never takes taps.
  const seenRound = useRef(game.round);
  const [roundDue, setRoundDue] = useState<number | null>(null);
  const [roundShown, setRoundShown] = useState<number | null>(null);
  useEffect(() => {
    if (game.round > seenRound.current) setRoundDue(game.round);
    seenRound.current = game.round;
  }, [game.round]);
  // The result of the party's card, for the heroes who did not hold it: what the holder chose and what it brought (Jacob, 2026-12-21).
  const report = me.eventReport;
  const reportKey = `hp-report:${game.seed}:${me.id}`;
  const [reportSeen, setReportSeen] = useState(() => { try { return Number(localStorage.getItem(reportKey) ?? -1); } catch { return -1; } });
  const showReport = report && report.id > reportSeen && !discovery && !dice && !story && !storyHold && !me.pendingEvent && !me.combat && !onTheWay ? report : null;
  const closeReport = () => {
    if (!report) return;
    try { localStorage.setItem(reportKey, String(report.id)); } catch { /* storage may be blocked */ }
    setReportSeen(report.id);
  };
  const reportLines = useMemo(() => {
    if (!showReport) return [];
    const by = names[showReport.by] ?? game.players.find((p) => p.id === showReport.by)?.character.name ?? '';
    const pick = showReport.option !== undefined ? EVENT_BY_ID[showReport.card]?.steps[showReport.step ?? 'start']?.options[showReport.option]?.label : undefined;
    const lines = [pick ? tx({ pl: `${by} wybiera: ${tx(pick)}`, en: `${by} chooses: ${tx(pick)}` }) : tx({ pl: `${by} rozstrzyga kartę za całą grupę.`, en: `${by} decides the card for the whole group.` })];
    for (const e of showReport.entries) {
      if (e.type === 'eventChoice' || e.type === 'eventEnded' || e.type === 'eventDrawn') continue;
      const said = e.type === 'check' ? checkLines(e, T) : [describe(e, T)];
      const who = 'player' in e && e.player === me.id ? tx({ pl: 'Ty', en: 'You' }) : by;
      for (const l of said) if (l) lines.push(`${who}: ${l}`);
    }
    return lines;
  }, [showReport, names, game.players, tx, T, me.id]);
  // The first meeting with another hero on a fragment: their figure and name once, after the fragment's own reveal.
  const [greet, setGreet] = useState<string | null>(null);
  useEffect(() => {
    if (!game.config.multiplayer || greet || discovery || dice || story || storyHold || onTheWay || outside || delving || me.pendingEvent || me.combat) return;
    const known = greetedBefore(game.seed, me.id);
    const next = game.players.find((p) => p.id !== me.id && p.position === me.position && !p.delve && p.character.vitality > 0 && !known.includes(p.id));
    if (next) { markGreeted(game.seed, me.id, [next.id]); setGreet(next.id); }
  }, [game.config.multiplayer, game.seed, game.players, greet, discovery, dice, story, storyHold, onTheWay, outside, delving, me.id, me.position, me.pendingEvent, me.combat]);
  const mapFree = !storyHold && !me.pendingEvent && !me.combat && !game.winner && !story && !dice && !discovery && !sheet && !settleDue && !showDungeon && !campfire && !campAsk;
  useEffect(() => {
    if (roundDue !== null && mapFree) { setRoundShown(roundDue); setRoundDue(null); }
  }, [roundDue, mapFree]);
  useEffect(() => {
    if (roundShown === null) return;
    const id = window.setTimeout(() => setRoundShown(null), 4400);
    return () => window.clearTimeout(id);
  }, [roundShown]);
  /**
   * Anything about the dungeon goes first in the list, in its own stone frame, so it is not missed
   * (Jacob, 2026-11-28): the way down here, a way down not found yet, or a known entrance or a dream's hunch next door.
   */
  const dungeonNote = ((): { kind: 'entrance' | 'below' | 'hidden' | 'near'; kicker: string; title: string; text?: string } | null => {
    const d = game.dungeon;
    if (!d || !dungeonTheme || outside) return null;
    const name = tx(dungeonTheme.name);
    if (delving) return dungeonExit && quiet ? { kind: 'below', kicker: tx({ pl: 'Jesteś w lochu', en: 'You are below' }), title: name } : null;
    if (d.plundered) return null;
    const found = d.foundBy.includes(me.id);
    if (me.position === d.cell) {
      // Seen as soon as it is found, even with no Speed or Stamina left to go down this turn (Jacob, 2026-12-07).
      if (found && quiet && !showDungeon) return { kind: 'entrance', kicker: tx({ pl: 'Ukryte zejście do lochu', en: 'A hidden way down' }), title: name, text: canGoDown ? undefined : tx({ pl: 'Brak Szybkości lub Wytrzymałości, by zejść teraz: zejdziesz w następnej turze.', en: 'Not enough Speed or Stamina to go down now: you can descend next turn.' }) };
      if (!found) return { kind: 'hidden', kicker: tx({ pl: 'Coś tu jest ukryte', en: 'Something is hidden here' }), title: tx({ pl: 'Czujesz chłód spod ziemi', en: 'A chill rises from below' }), text: tx({ pl: 'Nie dostrzegasz przejścia. Wróć tu później i poszukaj jeszcze raz (Int. albo Zr.).', en: 'You cannot see the way. Come back later and search again (Int or Dex).' }) };
      return null;
    }
    const near = new Set(neighbours(game.map, me.position));
    if (found && near.has(d.cell)) return { kind: 'near', kicker: tx({ pl: 'Loch w pobliżu', en: 'A dungeon nearby' }), title: name, text: tx({ pl: 'Wejście jest na sąsiednim fragmencie.', en: 'The entrance is on the next fragment.' }) };
    const hunch = (me.hints ?? []).find((h) => h === me.position || near.has(h));
    if (!found && hunch !== undefined) return { kind: 'near', kicker: tx({ pl: 'Przeczucie ze snu', en: 'A hunch from a dream' }), title: tx({ pl: 'Ukryty loch w pobliżu', en: 'A hidden dungeon nearby' }), text: tx({ pl: 'Fragment ze znakiem „?” kryje zejście pod ziemię.', en: 'The fragment marked “?” hides a way down.' }) };
    return null;
  })();
  const others = game.players.filter((p) => p.id !== me.id);
    const tipsFor = (): TipId[] => {
    if (me.combat) return ['combat'];
    if (me.pendingEvent) return ['event'];
    if (sheet) return [];
    if (outside) return [];
    const out: TipId[] = ['move'];
    if (c.unspentPoints > 0) out.push('points');
    if (meal.needed > meal.eaten && c.food > 0 && !outside) out.push('meal');
    if (c.cards.length > 0) out.push('cards');
    if (actions.some((a) => a.type === 'camp')) out.push('camp');
    if (inTown) out.push('town');
    if (!actions.some((a) => a.type === 'move')) out.push('endTurn');
    return out;
  };
  const lastNote = last.map((e) => describe(e, T)).filter(Boolean).slice(-3).join(' · ');
  // Experience is shown elsewhere; the panel header only tells what just happened.
  const hereNote = lastNote.split(' · ').filter((x) => !/[+−-]\s?\d+\s*(PD|XP)\b/i.test(x)).join(' · ');
  // On a phone the bar lives on <body>, outside the screen's own animated box, so it stays pinned to the bottom
  // of the screen whatever the page does (Jacob, 2026-12-04).
  const nav = (
    <nav className="game-nav" aria-label={tx({ pl: 'Bohater', en: 'Hero' })}>
      <button className={`ghost with-icon ${c.unspentPoints > 0 ? 'badge' : ''}`} disabled={!calm} onClick={openHero} aria-label={bagNews.fresh.size ? tx({ pl: 'Bohater: coś nowego w plecaku', en: 'Hero: something new in the bag' }) : undefined}><span className={`icon-dot ${bagNews.fresh.size ? 'new-dot' : ''}`}><Icon name="xp" /></span><span>{t('heroSheet')}</span></button>
      {me.journal && <JournalNav me={me} onOpen={() => (canWriteJournal(me) ? setCampfire({ leaving: false }) : setSheet('journal'))} />}
      {canSave && <button className="ghost with-icon nav-save" onClick={() => setSheet('save')}><Icon name="save" /><span>{tx({ pl: 'Zapisz grę', en: 'Save game' })}</span></button>}
    </nav>
  );

  const goldEl = (
<span className="who-gold" title={t('gold')} aria-label={`${t('gold')}: ${Number.isInteger(c.gold) ? c.gold : c.gold.toFixed(2)}`}><Icon name="gold" size={16} /><small>{t('gold')}</small><b>{Number.isInteger(c.gold) ? c.gold : c.gold.toFixed(2)}</b></span>
  );

  // On a computer the gauges stand in a quiet column left of the map and look like readouts, not buttons (Jacob, 2026-12-08).
  const statsEl = (
    <div className={`${phone ? 'stats' : 'stats stats-side'} ${!myTurn && !game.winner ? 'stats-idle' : ''}`}>
              <MoveBar icon="speed" label={t('speed')} left={me.speedLeft} max={c.speed} kind="speed" />
              <MoveBar icon="stamina" label={t('stamina')} left={me.staminaLeft} max={c.stamina} kind="stamina" />
              <Stat key={hurt?.key ?? 'vit'} icon="vitality" label={t('vitality')} value={`${c.vitality}/${c.maxVitality}`} warn={c.vitality <= c.maxVitality / 3} hit={!!hurt} />
              <FoodBar food={c.food} meals={outside ? 0 : meal.needed} eaten={meal.eaten} idle={outside} label={t('food')} canEat={canEat && quiet && !outside} urgent={noMovesLeft} onEat={eat} />
              {myTurn && quiet && !outside && noMovesLeft && !game.winner && (
                <p className="stuck-hint" role="status">
                  {meal.needed > meal.eaten && c.food > 0
                    ? tx({ pl: 'Najpierw zjedz posiłek, potem rozbij obóz albo zakończ turę.', en: 'Eat first, then camp or end your turn.' })
                    : tx({ pl: 'Brak Szybkości lub Wytrzymałości: rozbij obóz albo zakończ turę.', en: 'Out of Speed or Stamina: camp or end your turn.' })}
                </p>
              )}
              <FatigueBar actions={fatigueActions(me)} onCamp={myTurn && quiet && !outside && actions.some((a) => a.type === 'camp' && !a.card && !a.research) ? () => camp({ type: 'camp' }) : null} />
            </div>
  );

  return (
    <div className={`game ${shaking ? 'shaking' : ''}`}>
      {onSay && <FloatingChat game={game} me={me} names={names} chat={chat ?? []} onSay={onSay} gameKey={worldKey ?? 'local'} open={chatOpen} setOpen={setChatOpen} />}
      <header className="hud">
        <button className="ghost small with-icon hud-back" onClick={leave} aria-label={t('back')} title={t('menu')}><Icon name="back" /><span>{t('menu')}</span></button>
        <button className="ghost small hud-help" onClick={() => setHelp(true)} aria-label={tx({ pl: 'Pomoc: zasady gry', en: 'Help: how to play' })} title={tx({ pl: 'Pomoc', en: 'Help' })}>?</button>
        {/* Save, hero and journal sit side by side right after the back arrow on a computer; on a phone the same bar is pinned to the bottom (Jacob, 2026-12-08). */}
        {phone ? createPortal(nav, document.body) : nav}
        <div className="who">
          <HeroArt race={c.race} profession={c.profession} look={c.look} size={28} />
          <span className="who-text">
            <span className="who-line"><b>{c.name}</b> · {t('round')} {game.round}{!phone && goldEl}</span>
            <XpBar xp={c.xp} level={c.level} />
          </span>
          {phone && goldEl}
        </div>
        {phone && statsEl}
      </header>

      {help && <HelpSlider deck="game" onClose={() => setHelp(false)} />}
      <Afflictions game={game} me={me} compact className="top" />

      <div className="play-area" style={{ ['--board-col' as string]: `${Math.round(room.h * (width + rim) / (height + rim))}px` }}>
        {!phone && statsEl}
        <div className="board-wrap" ref={wrapRef}>
          {showDungeon && <DungeonBoard game={game} me={me} actions={quiet ? actions : []} act={act} onClose={() => setPeekDungeon(false)} />}
          {/* Exploration (Jacob, 2026-12-04): a fragment not seen yet carries a magnifier; once seen it counts for good, even if it goes dark again. */}
          <div className="board" hidden={showDungeon} style={{ gridTemplateColumns: `repeat(${width}, 1fr)`, aspectRatio: `${width} / ${height}`, width: boardWidth }}>
            {cells.map((cell) => {
              // A square outside the map's outline: an empty gap in the board.
              if (cell.terrain === 'void') return <span key={cell.index} className="frag-hole" aria-hidden="true" />;
              const seen = me.revealed.includes(cell.index);
              const move = quiet ? moves.get(cell.index) : undefined;
              const name = cell.terrain === 'core' ? (me.hasStone ? '◇' : '◆') : tx(TERRAINS[cell.terrain].name);
              const o = origin(cell.index);
              const isHere = seen && cell.index === me.position;
              const icons = seen && cell.terrain !== 'core' ? tileIcons(game, cell.index, cell.terrain) : [];
              const dark = isDark(game, cell.index);
              const shard = game.mode?.shards?.cells.includes(cell.index) && !game.mode.shards.taken[cell.index];
              return (
                <button
                  key={cell.index}
                  className={`frag ${game.parties?.some((p) => p.members.includes(me.id) && p.plan?.kind === 'move' && p.plan.to === cell.index) ? 'proposed' : ''} ${move ? 'reachable' : ''} ${move && aim ? 'aim' : ''} ${isHere ? 'here-tile' : ''} ${seen ? 'seen' : ''} ${dark ? 'consumed' : ''}`}
                  disabled={!move}
                  onClick={() => { if (!move) return; setAim(null); act(move); }}
                  aria-label={seen ? name : move ? `${t('tapToMove')}` : undefined}
                >
                  {seen && <TerrainArt terrain={cell.terrain} seed={cell.index} />}
                  {seen && <span className="frag-name">{name}</span>}
                  {icons.length > 0 && (
                    <span className="frag-icons">{icons.map((i) => (
                      <span key={i.icon} className={i.gone ? 'gone' : undefined} title={i.gone ? tx({ pl: `Wraca w rundzie ${i.gone}`, en: `Back in round ${i.gone}` }) : undefined}>
                        <ActionIcon name={i.icon} size={16} />
                      </span>
                    ))}</span>
                  )}
                  {seen && game.dungeon?.cell === cell.index && game.dungeon.foundBy.includes(me.id) && (
                    <span className={`frag-dungeon ${game.dungeon.plundered ? 'plundered' : ''}`} title={dungeonTheme ? tx(dungeonTheme.name) : ''}>
                      ⛬<small>{game.dungeon.plundered ? tx({ pl: 'Oczyszczony', en: 'Cleared' }) : tx({ pl: 'Loch', en: 'Dungeon' })}</small>
                    </span>
                  )}
                  {dark && <span className="frag-dark" title={tx({ pl: 'Ciemna materia pochłonęła ten fragment', en: 'The dark matter has swallowed this fragment' })}>✕</span>}
                  {!dark && beastLair(game) === cell.index && <span className="frag-mode beast" title={tx({ pl: 'Legowisko Bestii', en: 'The Beast\'s lair' })}>☠</span>}
                  {!dark && seen && shard && <span className="frag-mode shard" title={tx({ pl: 'Odłamek: stań tu, żeby go wziąć', en: 'A shard: stand here to take it' })}>◈</span>}
                  {!dark && seen && game.mode?.escape?.portal === cell.index && <span className="frag-mode portal" title={tx({ pl: 'Portal: wejdź, żeby uciec', en: 'The Portal: step in to escape' })}>◎</span>}
                  {exploring && !everSeen.has(cell.index) && !me.hints?.includes(cell.index) && (
                    <span className="frag-unseen" title={tx({ pl: 'Jeszcze nie widziany: odkryj go albo podejrzyj', en: 'Not seen yet: reveal or peek at it' })}>
                      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M9.6 9.6 14 14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
                    </span>
                  )}
                  {me.hints?.includes(cell.index) && !game.dungeon?.foundBy.includes(me.id) && (
                    <span className="frag-hint" title={tx({ pl: 'Przeczucie ze snu: coś tu jest ukryte', en: 'A hunch from a dream: something is hidden here' })}>?</span>
                  )}
                  {(() => {
                    // Notice-board quests on the map: the bounty's marked fragment, unchecked fragments of a scouting job, a board with a reward waiting.
                    const qs = me.quests ?? [];
                    if (qs.some((q) => q.target === cell.index && !q.done)) return <span className="frag-quest bounty" title={tx({ pl: 'List gończy: tu czekają przeciwnicy', en: 'Bounty: the foes wait here' })}>⚔</span>;
                    if (qs.some((q) => q.cells?.includes(cell.index) && !q.seen?.includes(cell.index))) return <span className="frag-quest scout" title={tx({ pl: 'Zwiad: stań na tym fragmencie', en: 'Scouting: stand on this fragment' })}>!</span>;
                    if (qs.some((q) => q.town === cell.index && questProgress(me, q).ready)) return <span className="frag-quest ready" title={tx({ pl: 'Zadanie wykonane: oddaj je przy tablicy ogłoszeń', en: 'Quest done: hand it in at the notice board' })}>📜</span>;
                    return null;
                  })()}
                  {seen && cell.terrain !== 'core' && TERRAINS[cell.terrain].hard && <span className="frag-hard" title={t('speed')}><Icon name="speed" size={10} />2</span>}
                  {!seen && (
                    <span className="void-wrap">
                      <span className="void" />
                    </span>
                  )}
                  {revealedNow.has(cell.index) && (
                    <span key={game.version} className="void-wrap dissolving" style={{ ['--ox' as string]: o.x, ['--oy' as string]: o.y }}>
                      <span className="void" />
                    </span>
                  )}
                </button>
              );
            })}
            {outside && SIDES.map((side) => {
              const p = spot(game.map, OUTSIDE, side);
              const open = quiet && (enterable.has(side) || partySides.has(side));
              return (
                <button
                  key={side}
                  className={`gate gate-${side} ${gate === side ? 'chosen' : ''}`}
                  style={{ left: `${(p.x / width) * 100}%`, top: `${(p.y / height) * 100}%`, width: `${100 / width}%`, height: `${100 / height}%` }}
                  disabled={!open}
                  onMouseEnter={() => setGate(side)}
                  onFocus={() => setGate(side)}
                  onClick={() => {
                    setGate(side);
                    const a = actions.find((x) => x.type === 'enter' && x.side === side) ?? partySides.get(side);
                    if (a) act(a);
                  }}
                  aria-label={`${t('enterFrom')} ${t(`side${side}` as const)}`}
                >
                  <span className="gate-arrow" aria-hidden="true">{side === 'N' ? '▼' : side === 'S' ? '▲' : side === 'W' ? '▶' : '◀'}</span>
                  <small>{t(`side${side}` as const)}</small>
                </button>
              );
            })}
            {/* Other heroes are seen only on the same fragment, or anywhere when they are Nakama, with their route (Jacob, 2026-12-11). */}
            {others.filter((p) => nakama.includes(p.id) && (p.trail?.length ?? 0) > 1 && !hiddenTrails.includes(p.id)).map((p) => {
              const pts = p.trail!.map((c) => ({ x: (c % width) + 0.5, y: Math.floor(c / width) + 0.5 }));
              const last = pts[pts.length - 1]!;
              const prev = pts[pts.length - 2]!;
              // Right-angled route (across, then down) ending in an arrow head that points at the Nakama.
              const path = pts.map((q, i) => (i === 0 ? `M${q.x},${q.y}` : `L${q.x},${pts[i - 1]!.y}L${q.x},${q.y}`)).join('');
              // The route runs across first, then down: the last leg decides which way the head points.
              const endDir = last.y !== prev.y ? { x: 0, y: Math.sign(last.y - prev.y) } : { x: Math.sign(last.x - prev.x) || 1, y: 0 };
              const tip = { x: last.x - endDir.x * 0.28, y: last.y - endDir.y * 0.28 };
              const nx = -endDir.y, ny = endDir.x;
              const head = `M${tip.x},${tip.y}L${tip.x - endDir.x * 0.2 + nx * 0.12},${tip.y - endDir.y * 0.2 + ny * 0.12}M${tip.x},${tip.y}L${tip.x - endDir.x * 0.2 - nx * 0.12},${tip.y - endDir.y * 0.2 - ny * 0.12}`;
              return (
                <svg key={`trail-${p.id}`} className="nakama-trail" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
                  <path className="trail-line" d={path} />
                  <path className="trail-head" d={head} />
                </svg>
              );
            })}
            {others.filter((p) => !isOutside(p) && visibleTo(game, me.id, p.id, nakama)).map((p) => (
              <motion.div
                key={p.id}
                className="hero other"
                initial={false}
                animate={{ left: `${((p.position % width) / width) * 100}%`, top: `${(Math.floor(p.position / width) / height) * 100}%` }}
                transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                style={{ width: `${100 / width}%`, height: `${100 / height}%` }}
                title={names[p.id] ?? p.character.name}
              >
                <span
                  className={`figurine ${nakama.includes(p.id) ? 'nakama-toggle' : ''}`}
                  onClick={nakama.includes(p.id) ? () => setHiddenTrails((h) => (h.includes(p.id) ? h.filter((x) => x !== p.id) : [...h, p.id])) : undefined}
                >
                  <HeroArt race={p.character.race} profession={p.character.profession} look={p.character.look} size={28} />
                </span>
                <small className="hero-tag">{p.character.name}</small>
              </motion.div>
            ))}
            <motion.div
              className={`hero ${outside ? 'waiting-outside' : ''}`}
              initial={false}
              animate={{
                left: `${(spot(game.map, me.position, gate).x / width) * 100}%`,
                top: `${(spot(game.map, me.position, gate).y / height) * 100}%`,
              }}
              transition={{ duration: (outside ? 0.35 : WALK_MS / 1000), ease: outside ? 'easeOut' : 'linear' }}
              style={{ width: `${100 / width}%`, height: `${100 / height}%` }}
            >
              <span className="figurine">
                <HeroArt race={c.race} profession={c.profession} look={c.look} size={40} walking={walking} facing={facing} gear={gearOfEquipment(c.equipment)} />
              </span>
            </motion.div>
          </div>
        </div>
        <div className="play-side">
        <aside className={`frag-panel ${!myTurn && !game.winner ? 'is-waiting' : ''}`} aria-label={tx({ pl: 'Na tym fragmencie', en: 'On this fragment' })}>
          {!myTurn && !game.winner && <TurnWait who={names[turnOf.id] ?? turnOf.character.name} deadline={deadline} locale={locale} />}
          <header className="here-card">
            <span className="here-medal" aria-hidden="true">
              {!outside && !delving && hereTerrain ? <TerrainMotif terrain={hereTerrain.id} /> : <Icon name="map" size={26} />}
            </span>
            <span className="here-text">
              <b className="here-name">{delving && dungeonTheme ? tx(dungeonTheme.name) : outside ? t('beforeMap') : hereTerrain ? tx(hereTerrain.name) : tx({ pl: 'Kamień początku', en: 'Stone of Beginnings' })}</b>
              <small className="here-note">
                {outside ? t('pickSide') : delving ? tx({ pl: 'Wybierz korytarz albo wyjdź z lochu', en: 'Pick a corridor or climb out' }) : me.hasStone ? t('stoneCarried') : hereNote || t('tapToMove')}
              </small>
            </span>
          </header>
          <Afflictions game={game} me={me} compact className="aff-side" />
          {aim && (
            <p className="conditions-note aim-note">
              {tx({ pl: 'Teleportacja: wybierz fragment do 2 pól stąd.', en: 'Teleport: pick a fragment up to 2 steps away.' })}{' '}
              <button className="ghost small" onClick={() => setAim(null)}>{t('back')}</button>
            </p>
          )}
          {(me.companions?.length ?? 0) > 0 && (
            <p className="companions-note">
              🐾 {me.companions!.map((pet) => `${foeName(pet.uid, locale)} ${pet.vitality}/${pet.maxVitality}${pet.tame ? '' : ` · ${tx({ pl: 'więź', en: 'bond' })} ${pet.bond}/3`}`).join(' · ')}
            </p>
          )}
          {(me.meals?.length ?? 0) > 0 && (
            <p className="companions-note">
              {tx({ pl: 'Przyrządzone porcje', en: 'Prepared portions' })}: {me.meals!.map((m) => (m.kind === 'stew' ? tx({ pl: 'potrawka (+2 Żyw.)', en: 'stew (+2 Vit)' }) : m.spice ? `${tx({ pl: 'przyprawiona', en: 'seasoned' })} ${attrShort(m.spice, locale)}` : tx({ pl: 'przyrządzona', en: 'prepared' }))).join(', ')}
            </p>
          )}
          {!delving && <PartyPanel game={game} me={me} names={names} quiet={quiet} actions={actions} act={act} />}
          {!outside && !delving && <MeetingPanel game={game} me={me} names={names} quiet={quiet} act={act} chat={chat} onSay={onSay} nakama={nakama} onAddNakama={onAddNakama} onOpenChat={() => setChatOpen(true)} />}
          {!outside && myTurn && <h3 className="frag-panel-head">{tx({ pl: 'Twój ruch:', en: 'Your move:' })}</h3>}
          <div className="frag-actions">
            {dungeonNote && (
              <section className={`dungeon-frame ${dungeonNote.kind}`} aria-label={tx({ pl: 'Lochy', en: 'Dungeons' })}>
                <span className="dungeon-frame-arch" aria-hidden="true">⛬</span>
                <small className="dungeon-frame-kicker">{dungeonNote.kicker}</small>
                <b className="dungeon-frame-title">{dungeonNote.title}</b>
                {dungeonNote.text && <small className="dungeon-frame-text">{dungeonNote.text}</small>}
                {dungeonNote.kind === 'entrance' && dungeonTheme && (
                  <button className="ghost act-btn dungeon-btn" onClick={() => setPeekDungeon(true)}>
                    <span className="act-title">⇣ {tx({ pl: 'Zejdź do lochu', en: 'Go down into the dungeon' })}</span>
                    <small className="act-test">{tx({ pl: 'Komnaty, pułapki i pan lochu; na końcu skarbiec z reliktem', en: 'Rooms, traps and a lord; a vault with a relic at the end' })}</small>
                    <small className="act-reward">
                      {tx({ pl: `Każda komnata: −${roomSpeed(game)} Sz., −1 Wt.`, en: `Each room: −${roomSpeed(game)} Speed, −1 Stamina` })}
                      {c.level < 3 ? ` · ${tx({ pl: 'Uwaga: niebezpieczne przed 3. poziomem', en: 'Careful: dangerous before level 3' })}` : ''}
                    </small>
                  </button>
                )}
                {dungeonNote.kind === 'below' && dungeonExit && (
                  <button className="ghost act-btn dungeon-btn" onClick={() => act(dungeonExit)}>
                    <span className="act-title">⇡ {tx({ pl: 'Wyjdź z lochu', en: 'Climb out of the dungeon' })}</span>
                    <small className="act-reward">{tx({ pl: 'Wracasz przez przebyte komnaty · −1 Sz. · oczyszczone komnaty zostają oczyszczone', en: 'Back through the rooms you walked · −1 Speed · cleared rooms stay cleared' })}</small>
                  </button>
                )}
              </section>
            )}
            {quiet && actions.some((a) => a.type === 'service' && a.service === 'portalStep') && (
              <section className="mode-frame portal" aria-label={t('portalStep')}>
                <small className="mode-frame-kicker">{tx({ pl: 'Ucieczka przed mrokiem', en: 'Escape from the Dark' })}</small>
                <b className="mode-frame-title">◎ {tx({ pl: 'Stoisz przed Portalem', en: 'You stand before the Portal' })}</b>
                <small className="mode-frame-text">{tx({ pl: 'Przejście przez niego kończy grę zwycięstwem. Zrób wcześniej, co masz do zrobienia.', en: 'Going through it ends the game in victory. Do what you still need to first.' })}</small>
                <button className="ghost act-btn" onClick={() => act({ type: 'service', service: 'portalStep' })}>
                  <span className="act-title"><ActionIcon name="portal" size={18} />{t('portalStep')}</span>
                  <small className="act-reward">{tx({ pl: 'Bez testu · koniec gry', en: 'No test · ends the game' })}</small>
                </button>
              </section>
            )}
            {quiet && inTown && actions.some((a) => a.type === 'service' && a.service === 'farewell') && (
              <section className="mode-frame farewell" aria-label={t('farewell')}>
                <small className="mode-frame-kicker">{tx({ pl: 'Eskorta', en: 'Escort' })}</small>
                <b className="mode-frame-title">{tx({ pl: 'Woźnica dotarł do celu', en: 'The driver has arrived' })}</b>
                <small className="mode-frame-text">{tx({ pl: 'Skorzystaj z dobroci miasta, jeśli chcesz. Pożegnanie z woźnicą kończy grę.', en: 'Make use of the town first if you like. Saying goodbye to the driver ends the game.' })}</small>
                <button className="ghost act-btn" onClick={() => { setTownStart('gate'); setSheet('town'); }}>
                  <span className="act-title"><ActionIcon name="town" size={18} />{t('farewell')}</span>
                  <small className="act-reward">{tx({ pl: 'Otwiera miasto: brama przy woźnicy', en: 'Opens the town: the gate by the driver' })}</small>
                </button>
              </section>
            )}
            {here && TERRAIN_ACTIONS.filter((a) => terrainActs.includes(a)).map((a) => {
              const land = here.terrain as Exclude<typeof here.terrain, 'core'>;
              const info = actionInfo(a, land, resourceLeft(game, me.position, land, a));
              return (
                <button key={a} className="ghost act-btn" onClick={() => setAskAct({ action: a, title: a === 'hunt' ? tx(huntName(land)) : t(a), test: info.test ? `${tx(info.test)} · ${Math.round(actionChance(game, me, a) * 100)}%` : '', cost: info.cost ?? 0 })}>
                  <span className="act-title"><ActionIcon name={actionGlyph(a, land)!} size={18} />{a === 'hunt' ? tx(huntName(land)) : t(a)}</span>
                  <small className="act-test">
                    {info.test ? `${tx({ pl: 'Test', en: 'Test' })}: ${tx(info.test)} · ${Math.round(actionChance(game, me, a) * 100)}%` : tx({ pl: 'Bez testu', en: 'No test' })}
                  </small>
                  <small className="act-reward">
                    {tx(info.reward)}{info.risk ? ` · ${tx(info.risk)}` : ''}{info.cost ? ` · −${info.cost} ${t('staminaShort')}` : ''}
                  </small>
                </button>
              );
            })}
            {here && hereTerrain && depletedActions(game, me.position).filter((d) => hereTerrain.actions.includes(d.action)).map((d) => (
              <button key={`gone-${d.action}`} className="ghost act-btn depleted" disabled title={tx({ pl: 'Surowiec wyczerpany po udanej akcji', en: 'Used up by a successful action' })}>
                <span className="act-title"><ActionIcon name={actionGlyph(d.action, hereTerrain.id)!} size={18} />{d.action === 'hunt' && hereTerrain ? tx(huntName(hereTerrain.id)) : t(d.action as (typeof TERRAIN_ACTIONS)[number])}</span>
                <small className="act-test">{tx(DEPLETED_NOTE[d.action] ?? { pl: 'Wyczerpane', en: 'Used up' })}</small>
                <small className="act-reward">{tx({ pl: `Wróci w rundzie ${d.until}`, en: `Back in round ${d.until}` })}</small>
              </button>
            ))}
            {inTown && quiet && (
              <button className="ghost act-btn town-btn" onClick={() => setSheet('town')}>
                <span className="act-title"><ActionIcon name="town" size={18} />{tx({ pl: 'Wejdź', en: 'Go in' })}: {hereTerrain ? tx(hereTerrain.name) : t('town')}</span>
                <small className="act-reward">{here?.terrain === 'inn' ? tx({ pl: 'szynk, stół podróżnych, pokoje', en: 'bar, travellers\' table, rooms' }) : here?.terrain === 'city' ? tx({ pl: 'tablica ogłoszeń, karczma, kuźnia, plac, targ, kupiec, wieża mistyka', en: 'notice board, tavern, smithy, yard, market, merchant, mystic' }) : tx({ pl: 'tablica ogłoszeń, karczma, kuźnia, plac, targ, kupiec', en: 'notice board, tavern, smithy, yard, market, merchant' })}
                  {(me.quests ?? []).some((q) => (q.town === me.position || (boardGone(game, q) && ['village', 'city'].includes(landAt(game.map, me.position)))) && questProgress(me, q).ready) && <b>{tx({ pl: ' · 📜 zadanie do oddania!', en: ' · 📜 a quest to hand in!' })}</b>}</small>
              </button>
            )}
            {myTurn && actions.some((a) => a.type === 'camp') && (
              <button className="ghost with-icon" onClick={() => camp({ type: 'camp' })}><ActionIcon name="camp" size={18} />{t('camp')}</button>
            )}
            {myTurn && actions.some((a) => a.type === 'camp' && a.research) && (
              <button className="ghost with-icon" onClick={() => camp({ type: 'camp', research: true })}><Icon name="cards" />{t('campResearch')} <small className="odds">{tx({ pl: '+1 Int · −1 Wt', en: '+1 Int · −1 Stamina' })}</small></button>
            )}
            {myTurn && quiet && actions.some((a) => a.type === 'cook') && (
              <div className="cook-box">
                <button className="ghost act-btn" onClick={() => act({ type: 'cook' })}>
                  <span className="act-title"><Icon name="food" size={14} />{tx({ pl: 'Przyrządź pożywienie', en: 'Prepare food' })}</span>
                  <small className="act-test">{tx({ pl: 'Test', en: 'Test' })}: {tx({ pl: 'Zręczność', en: 'Dexterity' })} · {Math.round(successChance(c.attributes.dex, testModifier(worldView(game), me, 'dex')) * 100)}%</small>
                  <small className="act-reward">{tx({ pl: 'zjedzona porcja: +2 do cech na rundę', en: 'the portion eaten: +2 to attributes for a round' })} · −1 {t('staminaShort')}</small>
                </button>
                {actions.some((a) => a.type === 'cook' && a.spice) && (
                  <span className="cook-spices">
                    <small>{cardName('gourmet-seasoning', locale)} (+5):</small>
                    {ATTRIBUTES.map((attr) => (
                      <button key={attr} className="ghost small" onClick={() => act({ type: 'cook', spice: attr })}>{attrShort(attr, locale)}</button>
                    ))}
                  </span>
                )}
              </div>
            )}
            {myTurn && quiet && actions.some((a) => a.type === 'smelt') && (
              <button className="ghost act-btn" onClick={() => act({ type: 'smelt', into: 'ore' })}>
                <span className="act-title"><Icon name="mine" size={14} />{cardName('runemaster-smelt', locale)}</span>
                <small className="act-reward">{tx({ pl: '3 sztuki broni lub zbroi → 1 żelazo', en: '3 weapons or armour pieces → 1 iron' })}</small>
              </button>
            )}
            {myTurn && quiet && actions.some((a) => a.type === 'smelt') && (
              <button className="ghost act-btn" onClick={() => act({ type: 'smelt', into: 'item' })}>
                <span className="act-title"><Icon name="mine" size={14} />{cardName('runemaster-smelt', locale)}</span>
                <small className="act-reward">{tx({ pl: '3 sztuki broni lub zbroi → nowy zwykły przedmiot', en: '3 weapons or armour pieces → a new common item' })}</small>
              </button>
            )}
            {myTurn && quiet && !!me.counters[`hiddenAt:${me.position}`] && (
              <small className="act-reward">{tx({ pl: 'Ukrywasz się tutaj (Kamuflaż): możesz tylko odejść z tego fragmentu.', en: 'You are hiding here (Camouflage): you can only move on from this fragment.' })}</small>
            )}
            {myTurn && quiet && tannery && actions.some((a) => a.type === 'card' && a.card === 'trapper-tannery') && (
              <div className="cook-box">
                <span className="act-btn">
                  <span className="act-title"><Icon name="cards" size={14} />{cardName('trapper-tannery', locale)}</span>
                  <small className="act-reward">
                    {tx({ pl: `Skóry: ${me.counters.hides ?? 0} · wybierz część ciała (ile skór) · test Int · −1 Wt`, en: `Hides: ${me.counters.hides ?? 0} · pick the part of the body (hides needed) · Int test · −1 Stamina` })}
                  </small>
                </span>
                <span className="cook-spices">
                  {(Object.keys(TANNERY_HIDES) as (keyof typeof TANNERY_HIDES)[]).map((slot) => (
                    <button key={slot} className="ghost small" disabled={!tannerySlots(me).includes(slot)} onClick={() => { setTannery(false); act({ type: 'card', card: 'trapper-tannery', target: slot }); }}>
                      {tx(TANNERY_LABEL[slot])} ({TANNERY_HIDES[slot]})
                    </button>
                  ))}
                  <button className="ghost small" onClick={() => setTannery(false)}>{tx({ pl: 'Anuluj', en: 'Cancel' })}</button>
                </span>
              </div>
            )}
            {myTurn && quiet && picker && actions.some((a) => a.type === 'card' && a.card === picker) && (
              <div className="cook-box">
                <span className="act-btn">
                  <span className="act-title"><Icon name="cards" size={14} />{cardName(picker, locale)}</span>
                  <small className="act-reward">{picker === 'explorer-spyglass' ? tx({ pl: 'Wybierz kierunek · −1 Wt', en: 'Pick a direction · −1 Stamina' }) : tx({ pl: 'Wybierz, dokąd idziesz', en: 'Pick where to go' })}</small>
                </span>
                <span className="cook-spices">
                  {(picker === 'explorer-spyglass' ? spyTargets(game, me) : travelTargets(game, me, picker)).map((cell) => {
                    const land = landAt(game.map, cell);
                    const w = game.map.width;
                    const dir = cell === me.position - w ? tx({ pl: 'Północ', en: 'North' }) : cell === me.position + w ? tx({ pl: 'Południe', en: 'South' }) : cell === me.position + 1 ? tx({ pl: 'Wschód', en: 'East' }) : tx({ pl: 'Zachód', en: 'West' });
                    const label = picker === 'explorer-spyglass' ? dir
                      : `${land === 'core' ? '' : tx(TERRAINS[land].name)} · ${distance(game, me.position, cell)} ${tx({ pl: 'fr.', en: 'tiles' })}${picker === 'cavedelver-shadow' ? ` · ${shadowRounds(game, me.position, cell)} ${tx({ pl: 'r.', en: 'rd' })}` : ''}`;
                    return (
                      <button key={cell} className="ghost small" onClick={() => { const card = picker; setPicker(null); act({ type: 'card', card, target: String(cell) }); }}>{label}</button>
                    );
                  })}
                  <button className="ghost small" onClick={() => setPicker(null)}>{tx({ pl: 'Anuluj', en: 'Cancel' })}</button>
                </span>
              </div>
            )}
            {myTurn && actions.some((a) => a.type === 'camp' && a.card) && actions.flatMap((a) => (a.type === 'camp' && a.card ? [a.card] : [])).map((card) => (
              <button key={card} className="ghost with-icon" onClick={() => camp({ type: 'camp', card, ...(card === 'druid-teacher' && me.companions?.[0] ? { target: me.companions[0].uid } : {}) })}>
                <Icon name="camp" />{tx({ pl: 'Obóz', en: 'Camp' })} + {cardName(card, locale)} <small className="odds">{card === 'warrior-way' ? tx({ pl: '+1 Walki · −1 Wt', en: '+1 Combat · −1 Stamina' })
                  : card === 'elder-fill' ? tx({ pl: 'ładunek: Sz. i Wt. na później', en: 'a charge: Speed and Stamina for later' })
                  : card === 'cavedelver-stew' ? tx({ pl: '−2 jedzenia · +6 Żyw. · +10 S. i Zr. · −1 Wt', en: '−2 food · +6 Vit · +10 Str and Dex · −1 Stamina' })
                  : tx({ pl: 'test SW · towarzysz +1 · −1 Wt', en: 'Wil test · companion +1 · −1 Stamina' })}</small>
              </button>
            ))}
            {myTurn && quiet && actions.some((a) => a.type === 'reinforce') && (
              <div className="cook-box">
                <span className="act-btn">
                  <span className="act-title"><Icon name="shield" size={14} />{cardName('runemaster-reinforce', locale)}</span>
                  <small className="act-reward">{tx({ pl: '3 podstawowe surowce → +1 pancerza · kończy rundę', en: '3 basic materials → +1 armour · ends the round' })}</small>
                </span>
                <span className="cook-spices">
                  {actions.flatMap((a) => (a.type === 'reinforce' ? [a.slot] : [])).map((slot) => (
                    <button key={slot} className="ghost small" onClick={() => endWith({ type: 'reinforce', slot })}>{t(slot)}</button>
                  ))}
                </span>
              </div>
            )}
            {/* Before the map the hero steps in from a side; with no Speed or Stamina left to do it, ending the turn is the way on (Jacob, 2026-12-07). */}
            {(!outside || !actions.some((a) => a.type === 'enter')) && (
              <button className="primary end-turn" disabled={!quiet} onClick={() => endWith({ type: 'endTurn' })}>
                {t('endTurn')}
                <small>{mealNote(meal, c.food, locale)}</small>
              </button>
            )}
          </div>
        </aside>
        <SkillHand
          profession={c.profession}
          owned={c.cards}
          actor={me}
          playable={quiet ? actions.flatMap((a) => (a.type === 'card' ? [a.card] : [])) : []}
          onPlay={(card) => (card === 'trapper-tannery' ? setTannery(true) : PICKED.includes(card) ? setPicker(card) : act({ type: 'card', card }))}
          round={game.round}
          dock
        />
        {phone && <GoalsPanel game={game} me={me} />}
        {createPortal(<AnimatePresence>{roundShown !== null && <RoundBanner key={roundShown} game={game} me={me} round={roundShown} />}</AnimatePresence>, document.body)}
        </div>
        {/* On a computer the goals, quests and vows stand in their own column right of the panel (Jacob, 2026-12-08). */}
        {!phone && <div className="play-goals"><GoalsPanel game={game} me={me} /></div>}
      </div>


      <AnimatePresence>
        {!onTheWay && !discovery && !story?.lead && !storyHold && me.pendingEvent && !me.combat && <EventPanel key="event" game={game} me={me} lines={lines} xp={sceneXp} act={act} hold={!!dice} />}
        {/* A round playing back stays on screen even when it moves the hero (a death, a flight): unmounting
            here closed the fight mid-round and played it again from the start once the walk ended. */}
        {!fightHidden && (replay ? !(replay.walkFirst && onTheWay) : !onTheWay && !!me.combat) && (
          <Duel
            key="combat"
            game={replay ? replay.before : game}
            me={(replay ? replay.before : game).players.find((p) => p.id === me.id)!}
            after={replay?.after}
            entries={replay?.entries ?? null}
            act={act}
            onReplayDone={endReplay}
            onClose={closeFight}
          />
        )}
        {fightHidden && me.combat && !onTheWay && (
          <button key="back-to-fight" className="primary back-to-fight with-icon" onClick={() => setFightHidden(false)}>
            <Icon name="sword" />{tx({ pl: 'Wróć do walki', en: 'Back to the fight' })}
          </button>
        )}
        {!onTheWay && !replay && !discovery && story && (!me.pendingEvent || story.lead || !!storyHold) && !me.combat && <StoryPanel key="story" title={story.title} lines={story.lines} xp={story.xp} level={c.level} xpNow={c.xp} gains={story.gains} goldNow={c.gold} locked={story.fight} onClose={closeStory} />}
        {!onTheWay && !replay && !discovery && !story && retry && !me.pendingEvent && !me.combat && retryLegal && (
          <RetryPanel
            key="retry"
            title={retry.title}
            lines={retry.lines}
            cost={ACTION_COST[retry.action] ?? 1}
            staminaLeft={me.staminaLeft}
            onRetry={() => act({ type: 'terrain', action: retry.action })}
            onStop={() => { setStory({ title: retry.title, lines: retry.lines, xp: retry.xp, gains: retry.gains }); setRetry(null); }}
          />
        )}
        {askAct && quiet && !story && !retry && !dice && (
          <ConfirmTestPanel
            key="ask-act"
            title={askAct.title}
            test={askAct.test}
            cost={askAct.cost}
            staminaLeft={me.staminaLeft}
            onGo={() => { const a = askAct.action; setAskAct(null); act({ type: 'terrain', action: a }); }}
            onCancel={() => setAskAct(null)}
          />
        )}
        {sheet === 'town' && quiet&& !story && <TownSheet key="town" game={game} me={me} act={act} start={townStart} onClose={() => { setSheet(null); setTownStart(undefined); }} />}
        {sheet === 'save' && <SaveDialog key="save" game={game} onClose={() => setSheet(null)} />}
        {sheet === 'hero' && calm && !story && <HeroSheet key="hero" game={game} me={me} act={act} fresh={bagFresh} onClose={() => setSheet(null)} onAim={(item) => { setAim(item); setSheet(null); }} />}
        {sheet === 'journal' && me.journal && (
          <JournalBook
            key="journal"
            hero={c}
            summary={me.journal.summary}
            entries={me.journal.written}
            inspiration={me.journal.inspiration}
            vows={activeVows(me.journal)}
            gameVows={vowsThisGame(me.journal)}
            seen={me.badges?.seen}
            campNote
            level={c.level}
            note={me.journal.summary.entries > me.journal.written.length ? tx({ pl: 'Kronika pokazuje wpisy z tej gry. Cały dziennik znajdziesz w ekranie Bohaterowie.', en: 'The chronicle shows entries from this game. The whole journal is on the Heroes screen.' }) : undefined}
            onClose={() => setSheet(null)}
            onWrite={canWriteJournal(me) ? () => { setSheet(null); setCampfire({ leaving: false }); } : undefined}
          />
        )}
        {campfire && !dice && !onTheWay && !replay && !me.pendingEvent && !me.combat && (
          <Campfire
            key="campfire"
            game={game}
            me={me}
            leaving={campfire.leaving}
            onWrite={(entry) => { const leaving = campfire.leaving; setCampfire(null); writeJournal(entry); if (leaving) onMenu(); }}
            onSkip={() => { const leaving = campfire.leaving; setCampfire(null); if (leaving) onMenu(); }}
          />
        )}
        {game.loot && game.loot.winner === me.id && !game.winner && (
          <div className="overlay" key="loot">
            <motion.article className="card loot-pick" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <h2>{tx({ pl: 'Pojedynek wygrany', en: 'Duel won' })}</h2>
              <p className="card-text">{tx({
                pl: `${game.players.find((p) => p.id === game.loot!.loser)?.character.name ?? '?'} przegrywa pojedynek. Całe złoto pokonanego jest już Twoje. Weź jeszcze jedną rzecz:`,
                en: `${game.players.find((p) => p.id === game.loot!.loser)?.character.name ?? '?'} loses the duel. All their gold is yours already. Take one more thing:`,
              })}</p>
              <div className="card-options">
                {game.loot.items.map((id, i) => (
                  <button key={`${id}-${i}`} className="ghost" onClick={() => act({ type: 'loot', item: id })}>{itemName(id, locale)}</button>
                ))}
              </div>
            </motion.article>
          </div>
        )}
        {game.ended && !game.winner && !story && (
          <div className="overlay" key="ended">
            <motion.article className="card victory ended" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <h2>{tx({ pl: 'Koniec wyprawy', en: 'The journey is over' })}</h2>
              <p className="card-text">{game.config.winMode === 'keys'
                ? keysEndedText(game, me.id, locale === 'pl')
                : tx({ pl: 'Wszystkie chwile Kluczy minęły i nikt nie zdobył żadnego.', en: "Every Key's moment has passed and nobody won one." })}</p>
              <GameSummary game={game} me={me} worldKey={worldKey} arrivals={arrivals} />
              <div className="card-options">
                <button className="primary" onClick={onNew}>{t('newGameShort')}</button>
                <button className="ghost" onClick={onMenu}>{t('menu')}</button>
              </div>
            </motion.article>
          </div>
        )}
        {game.winner && !story && (
          <div className="overlay" key="won">
            <motion.article className="card victory" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {(() => {
                const w = game.players.find((p) => p.id === game.winner)?.character;
                return w ? <VictoryScene mode={game.config.winMode} race={w.race} profession={w.profession} look={w.look} /> : null;
              })()}
              <h2>{wonBy(game, me.id) ? t('victory') : `${names[game.winner] ?? game.players.find((p) => p.id === game.winner)?.character.name} ${locale === 'pl' ? 'wygrywa' : 'wins'}`}</h2>
              <p className="card-text">{game.config.winMode === 'keys' ? keysVictoryText(game, me.id, locale === 'pl') : t(`victory${game.config.winMode[0]!.toUpperCase()}${game.config.winMode.slice(1)}` as UiKey)}</p>
              <GameSummary game={game} me={me} worldKey={worldKey} arrivals={arrivals} />
              {wonBy(game, me.id) && <Journey me={me} />}
              <div className="card-options">
                {onWorld && c.heroId && worldKey && <button className="primary" onClick={() => onWorld(c.heroId!)}>🗺 {tx({ pl: 'Zobacz mapę świata', en: 'See the world map' })}</button>}
                {wonBy(game, me.id) && <SaveImage name={c.name} sub={`${RACES[c.race].name[locale]} · ${PROFESSIONS[c.profession].name[locale]}`} rows={summaryRows(game, me, locale === 'pl')} />}
                <button className={onWorld && c.heroId && worldKey ? 'ghost' : 'primary'} onClick={onNew}>{t('newGameShort')}</button>
                <button className="ghost" onClick={onMenu}>{t('menu')}</button>
              </div>
            </motion.article>
          </div>
        )}
        {myTurn && !onTheWay && !replay && !me.combat && !dice && (!!c.newCards?.length || !!c.chooseCards) && (
          <KeepCards key="keep" profession={c.profession} held={[...c.cards, ...(c.benched ?? [])]} fresh={c.newCards ?? []} start={!!c.chooseCards && !c.newCards?.length} onKeep={(cards) => act({ type: 'keepCards', cards })} />
        )}
        {campAsk && (
          <CampJournalAsk
            key="camp-ask"
            onYes={() => { const a = campAsk; wantEntry.current = true; setCampAsk(null); endWith(a); }}
            onNo={() => { const a = campAsk; wantEntry.current = false; setCampAsk(null); endWith(a); }}
            onBack={() => setCampAsk(null)}
          />
        )}
        {mealAsk && (
          <MealReminder
            key="meal"
            left={meal.left}
            food={c.food}
            hungerRounds={me.roundsWithoutFood + 1}
            onEat={() => { afterEat.current = mealAsk; setMealAsk(null); eat(); }}
            onSkip={() => { const a = mealAsk; setMealAsk(null); act(a); }}
            onBack={() => setMealAsk(null)}
          />
        )}
        {showReport && !greet && <StoryPanel key={`report-${showReport.id}`} title={EVENT_BY_ID[showReport.card] ? tx(EVENT_BY_ID[showReport.card]!.title) : ''} lines={reportLines} onClose={closeReport} />}
        {greet && !discovery && game.players.find((p) => p.id === greet) && <MeetGreeting key={`greet-${greet}`} other={game.players.find((p) => p.id === greet)!} name={names[greet] ?? game.players.find((p) => p.id === greet)!.character.name} onDone={() => setGreet(null)} />}
        {discovery && !onTheWay && <Discovery key={`disc-${game.version}`} terrain={discovery.terrain} xp={discovery.xp} speed={discovery.speed} onDone={endDiscovery} />}
        {dice && !discovery && <DiceTray key={`dice-${game.version}`} rolls={dice.rolls} heading={dice.heading} base={c.attributes} parts={dice.parts} round={dice.round} dice={c.dice} onDone={diceDone} />}
      </AnimatePresence>
      <AnimatePresence>
        {badgeQueue[0] && !dice && !replay && !discovery && (
          badgeQueue[0].startsWith('gift:')
            ? <GiftReveal key={badgeQueue[0]} id={badgeQueue[0].slice(5)} onDone={() => setBadgeQueue((q) => q.slice(1))} />
            : <BadgeReveal key={`badge-${badgeQueue[0]}`} id={badgeQueue[0]} onDone={() => setBadgeQueue((q) => q.slice(1))} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {levelUp && !dice && !replay && !discovery && !badgeQueue[0] && !game.winner && <LevelUpBanner key={`lvl-${levelUp.level}`} level={levelUp.level} newCards={levelUp.newCards} onDone={() => setLevelUp(null)} />}
      </AnimatePresence>
      {myTurn && !game.winner && !dice && !story && !campfire && <Tip candidates={tipsFor()} />}
      <CardCastHost />
      <AnimatePresence>{hurt && <HurtFlash key={hurt.key} amount={hurt.amount} fatal={hurt.fatal} cause={hurt.cause} />}</AnimatePresence>
    </div>
  );
}

/**
 * The summary at the end of a game (Jacob, 2026-11-28): what the hero did, and an ending telling where in the
 * fixed world the dark matter let it out.
 */
/** The numbers of a finished game, shown on the victory card and written on the saved picture. */
function summaryRows(game: GameState, me: PlayerState, pl: boolean): [string, number | string][] {
  const c = me.character;
  const deeds = me.badges?.deeds ?? {};
  return [
    [pl ? 'Rundy' : 'Rounds', game.round],
    [pl ? 'Poziom' : 'Level', `${c.level} · ${Math.floor(c.xp)} ${pl ? 'PD' : 'XP'}`],
    [pl ? 'Odkryte fragmenty' : 'Fragments found', deeds.fragments ?? 0],
    [pl ? 'Wygrane walki' : 'Fights won', deeds.fights ?? 0],
    [pl ? 'Zadania' : 'Quests', deeds.quests ?? 0],
    [pl ? 'Złoto' : 'Gold', c.gold],
  ];
}

function GameSummary({ game, me, worldKey, arrivals }: { game: GameState; me: PlayerState; worldKey?: string; arrivals?: Record<string, { territory: string; location: string }> }) {
  const { tx, locale } = useT();
  const pl = locale === 'pl';
  const c = me.character;
  const rows = summaryRows(game, me, pl);
  // The place the server (or the device hero's world) says the hero landed; a guess from the game's key only before that arrives.
  const land = arrivals?.[me.id] ?? (worldKey && c.heroId ? landingOf(worldKey, c.heroId) : null);
  const spot = land ? WORLD_LOCATIONS[land.location] : undefined;
  const group = endingGroup(game, me.id);
  return (
    <div className="game-summary">
      <ul className="card-lines">
        {rows.map(([k, v]) => <li key={k}>{k}: <b>{v}</b></li>)}
      </ul>
      {group && <GroupEnding game={game} group={group} landing={arrivals?.[me.id] ?? null} />}
      {!group && land && spot && (
        <p className="card-text landing">
          {pl
            ? `Ciemna materia rozstępuje się i wypuszcza cię na stały ląd. Budzisz się w miejscu: ${spot.name.pl}, w krainie ${RACES[land.territory as RaceId].name.pl}. Ta kraina zostaje na twojej mapie świata na zawsze.`
            : `The dark matter parts and lets you out onto firm ground. You wake at ${spot.name.en}, in the land of the ${RACES[land.territory as RaceId].name.en}. This land stays on your world map for good.`}
        </p>
      )}
    </div>
  );
}

function Stat({ icon, label, value, warn, hit }: { icon: IconName; label: string; value: string | number; warn?: boolean; hit?: boolean }) {
  return (
    <span className={`stat ${warn ? 'warn' : ''} ${hit ? 'hit' : ''}`}>
      <small>{label}</small>
      <b><Icon name={icon} size={14} /> {value}</b>
    </span>
  );
}

/**
 * Experience, always in sight: the level, a bar filling towards the next one, the points gained
 * and how many are still missing.
 */
function XpBar({ xp, level }: { xp: number; level: number }) {
  const { tx } = useT();
  const from = LEVEL_XP[level] ?? 0;
  const to = LEVEL_XP[level + 1];
  const have = Math.floor(xp);
  const share = to === undefined ? 1 : Math.min(1, Math.max(0, (xp - from) / (to - from)));
  const label = tx({ pl: `Doświadczenie, poziom ${level}`, en: `Experience, level ${level}` });
  return (
    <span className="xpbar" role="meter" aria-label={label} title={label} aria-valuemin={from} aria-valuemax={to ?? from} aria-valuenow={Math.floor(xp)}>
      <span className="lvl-chip">{level} lvl</span>
      <span className="xp-count"><Icon name="xp" size={13} /> <b>{have}{to !== undefined ? ` / ${to}` : ''}</b> {tx({ pl: 'PD', en: 'XP' })}</span>
      <span className="xp-track" aria-hidden="true"><span style={{ width: `${share * 100}%` }} /></span>
      <span className="xp-left">
        {to === undefined
          ? tx({ pl: 'najwyższy poziom', en: 'top level' })
          : tx({ pl: `brakuje ${Math.max(1, Math.ceil(to - xp))} do poziomu ${level + 1}`, en: `${Math.max(1, Math.ceil(to - xp))} to level ${level + 1}` })}
      </span>
    </span>
  );
}

/** What this round's meal still asks of the player, in words, under the end-turn button. */
function mealNote(meal: { needed: number; left: number }, food: number, locale: string): string {
  const pl = locale === 'pl';
  if (meal.needed === 0) return pl ? 'dziś bez posiłku' : 'no meal today';
  if (meal.left === 0) return pl ? 'posiłek zjedzony' : 'meal eaten';
  if (food < meal.left) return pl ? 'brak jedzenia: głód!' : 'no food: hunger!';
  return pl ? 'najpierw zjedz posiłek!' : 'eat your meal first!';
}

/**
 * Food as a row of rations, with the bread button: the player eats this round's meal themselves.
 * The button glows until they do, and pulses red once the hero has nowhere left to walk this turn.
 */
function FoodBar({ food, meals, eaten, idle = false, label, canEat, urgent, onEat }: {
  idle?: boolean; food: number; meals: number; eaten: number; label: string; canEat: boolean; urgent: boolean; onEat: () => void;
}) {
  const { locale } = useT();
  const pl = locale === 'pl';
  const left = Math.max(0, meals - eaten);
  const shown = Math.min(food, 12);
  const days = meals === 0 ? null : Math.floor(food / Math.max(1, meals));
  return (
    <span className={`stat movebar food food-stat ${left > 0 ? 'due' : ''} ${left > 0 && food < left ? 'warn' : ''}`} role="meter" aria-label={label} aria-valuemin={0} aria-valuenow={food}>
      <small>{label} · {idle ? (pl ? 'przed wyruszeniem' : 'before setting out') : meals === 0 ? (pl ? 'dziś bez posiłku' : 'no meal today') : `${meals}/${pl ? 'runda' : 'round'}`}</small>
      <b><Icon name="food" size={14} /> {food}{days !== null ? <em className="food-days">{pl ? ` · na ${days} ${days === 1 ? 'rundę' : 'rund'}` : ` · ${days} ${days === 1 ? 'round' : 'rounds'}`}</em> : null}</b>
      <span className="pips" aria-hidden="true">
        {food === 0 && <i className="empty" />}
        {Array.from({ length: shown }, (_, i) => (
          <motion.i key={i} className={`on ${i >= shown - left ? 'eaten' : ''}`} initial={false} animate={{ scaleY: 1, opacity: 1 }} />
        ))}
        {food > shown && <small className="more">+{food - shown}</small>}
      </span>
      {canEat ? (
        <button className={`eat-btn due ${urgent ? 'urgent' : ''}`} onClick={onEat} title={pl ? 'Zjedz posiłek na tę rundę' : 'Eat this round\'s meal'}>
          <Icon name="food" size={14} />{pl ? 'Zjedz' : 'Eat'}
        </button>
      ) : meals > 0 && left === 0 ? (
        <span className="eat-done">✓ {pl ? 'najedzony' : 'fed'}</span>
      ) : meals > 0 && food < left ? (
        <span className="eat-hungry">{pl ? 'brak jedzenia!' : 'no food!'}</span>
      ) : null}
    </span>
  );
}

/**
 * Capsules until fatigue, beside the food (Jacob, 2026-12-04): each action that tires uses one up, so the player knows
 * to make camp before the penalty comes. Matches the engine's count (6 actions = -10, 12 = -20); camp refills it.
 * The last capsule left glows with a warning. Still, no animation beyond a slow pulse.
 */
function FatigueBar({ actions, onCamp }: { actions: number; onCamp: (() => void) | null }) {
  const { tx } = useT();
  const m = fatigueMeter(actions);
  const last = m.left === 1 && m.next !== null;
  const title = m.next === null
    ? tx({ pl: 'Zmęczenie −20 do testów. Rozbij obóz!', en: 'Fatigue −20 to tests. Make camp!' })
    : last
      ? tx({ pl: `Uwaga: jeszcze jedna akcja i Zmęczenie ${m.next} do testów. Rozbij obóz!`, en: `Careful: one more action and Fatigue ${m.next} to tests. Make camp!` })
      : tx({ pl: `${m.left} akcji do Zmęczenia ${m.next} (obóz zeruje licznik; wymaga 1 Wt)`, en: `${m.left} actions until Fatigue ${m.next} (camp resets it; needs 1 Stamina)` });
  // Every capsule has its own shade, one step further along green, yellow, orange, red than the one before
  // (Jacob, 2026-12-05): the first stage runs green to yellow, the second yellow to red.
  const stage = actions >= 6 ? 1 : 0;
  const hueOf = (i: number) => Math.round(120 - (120 * (stage * m.max + i)) / (2 * m.max - 1));
  return (
    <span className={`stat movebar fatigue ${last ? 'last' : ''} ${m.next === null ? 'spent' : ''} ${m.tired ? 'tired' : ''}`} role="meter" aria-label={tx({ pl: 'Do zmęczenia', en: 'Until fatigue' })} aria-valuemin={0} aria-valuemax={m.max} aria-valuenow={m.left} title={title}>
      <small>{tx({ pl: 'Do zmęczenia', en: 'Until fatigue' })}{m.tired ? ' · −' + (m.next === null ? 20 : 10) : ''}
      </small>
      <b><Icon name="camp" size={14} /> {m.next === null ? '0' : m.left}</b>
      <span className="pips" aria-hidden="true">
        {Array.from({ length: m.max }, (_, i) => <i key={i} style={{ '--fat-hue': hueOf(i) } as CSSProperties} className={i < m.left ? 'on' : ''} />)}
      </span>
      {onCamp && (last || m.next === null) && (
          <button className="camp-pill" onClick={onCamp} title={tx({ pl: 'Rozbij obóz', en: 'Make camp' })} aria-label={tx({ pl: 'Rozbij obóz', en: 'Make camp' })}>
            <ActionIcon name="camp" size={14} />{tx({ pl: 'Obóz', en: 'Camp' })}
          </button>
        )}
      {(last || m.next === null) && <span className="fatigue-warn">{m.next === null ? tx({ pl: 'rozbij obóz!', en: 'make camp!' }) : tx({ pl: 'ostatnia akcja, potem zmęczenie', en: 'last action before fatigue' })}</span>}
    </span>
  );
}

/** Asked when the hero makes camp: write in the journal by the fire, or only rest (Jacob, 2026-11-30). */
function CampJournalAsk({ onYes, onNo, onBack }: { onYes: () => void; onNo: () => void; onBack: () => void }) {
  const { tx } = useT();
  return (
    <div className="overlay" onClick={onBack}>
      <motion.article className="card meal-card" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} role="alertdialog">
        <span className="camp-ask-icon"><ActionIcon name="camp" size={48} /></span>
        <header className="card-head">
          <small>{tx({ pl: 'Obozowisko', en: 'Camp' })}</small>
          <h2>{tx({ pl: 'Dodać wpis do dziennika?', en: 'Write in the journal?' })}</h2>
        </header>
        <p className="card-text">{tx({ pl: 'Przy ognisku możesz zapisać, co się wydarzyło od ostatniego wpisu, i złożyć postanowienie.', en: 'By the fire you can write what happened since the last entry and make a vow.' })}</p>
        <div className="card-options">
          <button className="primary" onClick={onYes}>{tx({ pl: 'Tak, dodaj wpis', en: 'Yes, write an entry' })}</button>
          <button className="ghost" onClick={onNo}>{tx({ pl: 'Nie, tylko odpocznij', en: 'No, just rest' })}</button>
        </div>
      </motion.article>
    </div>
  );
}

/** The journal in the hero bar: the inspiration left, and a dot while an entry can be written by the fire. */
function JournalNav({ me, onOpen }: { me: PlayerState; onOpen: () => void }) {
  const { tx } = useT();
  const j = me.journal!;
  const fire = canWriteJournal(me);
  return (
    <button className="ghost with-icon" onClick={onOpen} aria-label={fire ? tx({ pl: 'Dziennik: możesz dodać wpis przy ognisku', en: 'Journal: you can write by the fire' }) : undefined}>
      <span className={`icon-dot ${fire ? 'new-dot' : ''}`}><span aria-hidden="true" className="nav-emoji">📖</span></span>
      <span>{tx({ pl: 'Dziennik', en: 'Journal' })}{j.inspiration > 0 && <small className="nav-ink" title={tx({ pl: 'Natchnienie: jedno przerzucenie nieudanego testu', en: 'Inspiration: one failed test thrown again' })}> ✒{j.inspiration}</small>}</span>
    </button>
  );
}

/** Asked when the turn would end before the hero has eaten: eat and go on, or go on hungry. */
function MealReminder({ left, food, hungerRounds, onEat, onSkip, onBack }: {
  left: number; food: number; hungerRounds: number; onEat: () => void; onSkip: () => void; onBack: () => void;
}) {
  const { tx } = useT();
  const penalty = hungerRounds >= 9
    ? tx({ pl: 'To już 9. runda głodu: bohater umrze z wycieńczenia!', en: 'The 9th hungry round: the hero will die of starvation!' })
    : hungerRounds === 3 || hungerRounds === 6
      ? tx({ pl: `To będzie ${hungerRounds}. runda bez jedzenia: stracisz ${hungerRounds === 3 ? 5 : 10} Żyw.!`, en: `That will be round ${hungerRounds} without food: you lose ${hungerRounds === 3 ? 5 : 10} Vitality!` })
      : tx({ pl: `To będzie ${hungerRounds}. runda bez jedzenia. Po 3 rundach głód odbiera 5 Żyw., po 6 kolejne 10.`, en: `That will be round ${hungerRounds} without food. After 3 rounds hunger takes 5 Vitality, after 6 another 10.` });
  return (
    <div className="overlay" onClick={onBack}>
      <motion.article className="card meal-card" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} role="alertdialog">
        <motion.span className="meal-bread" animate={{ rotate: [0, -8, 8, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 0.8 }}>
          <Icon name="food" size={56} />
        </motion.span>
        <header className="card-head">
          <small>{tx({ pl: 'Koniec rundy', en: 'End of the round' })}</small>
          <h2>{tx({ pl: 'Musisz się posilić', en: 'You need to eat' })}</h2>
        </header>
        <p className="card-text">
          {tx({ pl: `Twój bohater nie zjadł jeszcze posiłku w tej rundzie. Zjedz ${left} ${left === 1 ? 'porcję' : 'porcje'} jedzenia (masz ${food}), żeby nie tracić Żywotności.`, en: `You have not eaten this round. Eat ${left} food (you have ${food}) so you do not lose Vitality.` })}
        </p>
        <p className="card-text"><small>{penalty}</small></p>
        <div className="card-options">
          <button className="eat-big" onClick={onEat}>{tx({ pl: `Zjedz (−${Math.min(left, food)}) i kontynuuj`, en: `Eat (−${Math.min(left, food)}) and go on` })}</button>
          <button className="ghost" onClick={onSkip}>{tx({ pl: 'Kontynuuj bez jedzenia', en: 'Go on without eating' })}</button>
        </div>
      </motion.article>
    </div>
  );
}

/** Speed or Stamina as a row of blocks: lit blocks are what the hero has left this turn. */
function MoveBar({ icon, label, left, max, kind }: { icon: IconName; label: string; left: number; max: number; kind: 'speed' | 'stamina' }) {
  const total = Math.max(max, left);
  return (
    <span className={`stat movebar ${kind} ${left === 0 ? 'warn' : ''}`} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={left}>
      <small>{label}</small>
      <b><Icon name={icon} size={14} /> {left}/{max}</b>
      <span className="pips" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <motion.i key={i} className={i < left ? 'on' : ''} initial={false} animate={{ scaleY: i < left ? 1 : 0.55, opacity: i < left ? 1 : 0.35 }} transition={{ type: 'spring', stiffness: 400, damping: 22 }} />
        ))}
      </span>
    </span>
  );
}

/** A short banner at a new round's start: the number big, under it a reminder of the goal, its progress, quests and vows. */
function RoundBanner({ game, me, round }: { game: GameState; me: PlayerState; round: number }) {
  const { t, tx, locale } = useT();
  const pl = locale === 'pl';
  const calm = useReducedMotion();
  const mode = modeProgress(game, me);
  const merchant = merchantStatus(game, me);
  const lines: { text: string; frac?: number }[] = [];
  if (game.config.winMode === 'stone') lines.push({ text: pl ? (me.hasStone ? 'Zanieś Kamień do miasta i oddaj go w zamku.' : 'Znajdź Kamień początku w sercu mapy.') : (me.hasStone ? 'Carry the Stone to a city and hand it over at the castle.' : 'Find the Stone of Beginnings at the heart of the map.') });
  if (mode) lines.push({ text: `${t(game.config.winMode as UiKey)}: ${modeLine(game.config.winMode, mode, merchant, pl)}`, frac: mode.target > 1 ? mode.count / mode.target : undefined });
  if (game.config.winMode === 'exploration') {
    const p = explorationProgress(game, me);
    lines.push({ text: `${pl ? 'Odkryj cały świat' : 'Reveal the whole world'} ${p.count}/${p.target}`, frac: p.count / p.target });
  }
  for (const id of me.character.missions) {
    const m = MISSIONS.find((x) => x.id === id);
    const p = missionProgress(game, me, id);
    if (m && p && !p.done) lines.push({ text: `${tx(m.name)} ${p.count}/${p.target}`, frac: p.count / p.target });
  }
  const quests = (me.quests ?? []).filter((q) => QUEST_BY_ID[q.id]);
  if (quests.length) lines.push({ text: `📜 ${pl ? 'Zadania' : 'Quests'}: ${quests.map((q) => tx(QUEST_BY_ID[q.id]!.title)).join(', ')}` });
  const vows = me.journal ? activeVows(me.journal) : [];
  for (const v of vows) {
    const def = VOWS.find((d) => d.kind === v.kind);
    if (def) lines.push({ text: `✒ ${tx(def.text)} ${v.have}/${v.need}`, frac: v.have / v.need });
  }
  return (
    <motion.div
      className="round-banner" role="status" aria-live="polite"
      initial={{ opacity: 0, scale: calm ? 1 : 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: calm ? 1 : 1.04 }}
      transition={{ duration: calm ? 0.15 : 0.28, ease: 'easeOut' }}
    >
      <small>{pl ? 'Nowa runda' : 'New round'}</small>
      <b>{pl ? 'Runda' : 'Round'} {round}</b>
      <ul>{lines.slice(0, 6).map((l, i) => (
        <li key={i}>{l.text}{l.frac !== undefined && <span className="rb-bar"><span style={{ width: `${Math.min(100, Math.round(l.frac * 100))}%` }} /></span>}</li>
      ))}</ul>
    </motion.div>
  );
}

/** The line under the game mode's name in the goals: what is left to do, from the engine's progress. */
function modeLine(
  winMode: string,
  m: NonNullable<ReturnType<typeof modeProgress>>,
  merchant: ReturnType<typeof merchantStatus>,
  pl: boolean,
): string {
  const say = (a: string, b: string) => (pl ? a : b);
  switch (winMode) {
    case 'beast':
      return m.lair !== null && m.lair !== undefined
        ? say('Bestia pokazała się na mapie (☠). Wejdź na jej fragment i walcz.', 'The Beast has shown itself on the map (☠). Step onto its fragment and fight.')
        : m.count >= m.target ? say('Bestia padła.', 'The Beast is down.') : say(`Tropy: ${m.count} z ${m.target}. Odkrywaj fragmenty i kończ wydarzenia.`, `Traces: ${m.count} of ${m.target}. Reveal fragments and finish events.`);
    case 'keys': return say(`Klucze drużyny: ${m.count} z ${m.target} (Twoje: ${m.mine ?? 0}${m.lost ? `, przepadło: ${m.lost}` : ''}). Do wygranej trzeba ${m.needed}. Kryją się w najważniejszych chwilach wyprawy i każda zdarza się tylko raz.`, `Team Keys: ${m.count} of ${m.target} (yours: ${m.mine ?? 0}${m.lost ? `, lost: ${m.lost}` : ''}). ${m.needed} needed to win. They hide in the greatest moments of the journey, and each comes only once.`);
    case 'keyHunt': return say(`Twoje Klucze: ${m.mine ?? 0}. W grze odkryto ${m.count} z ${m.target}. Kryją się w najważniejszych chwilach wyprawy. Najwięcej Kluczy na koniec wygrywa.`, `Your Keys: ${m.mine ?? 0}. Found in this game: ${m.count} of ${m.target}. They hide in the greatest moments of the journey. Most Keys at the end wins.`);
    case 'shards': return say(`Odłamki: ${m.count} z ${m.target}. Szukaj ich w jaskiniach i na monumentach (◈).`, `Shards: ${m.count} of ${m.target}. Look in caves and at monuments (◈).`);
    case 'contracts': return say(`Oddane zadania: ${m.count} z ${m.target}. Bierz je z tablic w wioskach i miastach.`, `Quests handed in: ${m.count} of ${m.target}. Take them from boards in villages and cities.`);
    case 'dungeon': return m.count ? say('Skarbiec otwarty.', 'The vault is open.') : say('Znajdź wejście do lochu, przejdź go i otwórz skarbiec.', 'Find the dungeon entrance, fight through it and open the vault.');
    case 'caravan':
      return !merchant?.met ? say('Znajdź woźnicę w wiosce lub karczmie.', 'Find the driver at a village or inn.')
        : say(`Woźnica idzie z Tobą (Żyw. ${merchant.vitality}/${merchant.max}). Doprowadź go do innego miasta.`, `The driver travels with you (Vit. ${merchant.vitality}/${merchant.max}). Bring him to another city.`);
    case 'escape': {
      const dark = m.dark !== null && m.dark !== undefined;
      return say(`Znajdź ukryty Portal w sercu mapy (◎) i przejdź przez niego.${dark ? ' Mrok już zjada mapę!' : m.next ? ` Mrok nadejdzie w rundzie ${m.next}.` : ''}`, `Find the hidden Portal in the heart of the map (◎) and step through it.${dark ? ' The Dark is eating the map!' : m.next ? ` The Dark comes in round ${m.next}.` : ''}`);
    }
    default: return '';
  }
}

/** What counts towards each game goal, in words, for the goal's detail card (the rules in engine missions.ts). */
const GOAL_HOW: Record<string, { pl: string; en: string }> = {
  warrior: { pl: 'Liczy się każdy przeciwnik pokonany w walce: z kart wydarzeń, w lochu i na drodze.', en: 'Every foe beaten in a fight counts: on event cards, in a dungeon and on the road.' },
  discoverer: { pl: 'Wchodź w ciemną materię i odsłaniaj nowe fragmenty mapy. Liczy się każdy fragment odkryty w tej grze.', en: 'Step into the dark matter and reveal new map fragments. Every fragment revealed this game counts.' },
  scout: { pl: 'Odkryj fragment z jaskinią, monumentem, karczmą, wioską lub miastem. Liczy się w chwili odkrycia.', en: 'Reveal a fragment with a cave, monument, inn, village or city. It counts when it is revealed.' },
  hunter: { pl: 'Poluj lub łów ryby na fragmentach z lasem, polami, rzeką, jeziorem albo morzem. Liczy się każde udane polowanie.', en: 'Hunt or fish on forest, field, river, lake or sea fragments. Every successful hunt counts.' },
  gatherer: { pl: 'Poluj, zbieraj, wydobywaj surowce i zioła. Liczy się każde jedzenie, surowiec i zioło zdobyte w tej grze, także z kart wydarzeń.', en: 'Hunt, gather, mine materials and herbs. Every food, material and herb gained this game counts, event cards too.' },
  collector: { pl: 'Otwieraj skrzynie i szukaj skarbów: w lochach, na kartach wydarzeń i w miejscach opuszczonych. Liczy się każdy zdobyty przedmiot.', en: 'Open chests and look for treasure: in dungeons, on event cards and in abandoned places. Every item gained counts.' },
  magician: { pl: 'Odczytaj zwój magii: w walce na przeciwnika albo na mapie na siebie. Liczy się każde użycie zwoju.', en: 'Read a magic scroll: at a foe in a fight or on yourself on the map. Every scroll used counts.' },
  merchant: { pl: 'Kupuj towary i korzystaj z usług w wioskach, karczmach i miastach. Liczy się każda wydana moneta (sprzedaż się nie liczy).', en: 'Buy goods and use services in villages, inns and cities. Every coin spent counts (selling does not).' },
  friend: { pl: 'Weź zadanie z tablicy ogłoszeń, wykonaj je i oddaj przy tej samej tablicy. Liczy się każde oddane zadanie.', en: 'Take a quest from a notice board, finish it and hand it in at the same board. Every quest handed in counts.' },
  unscathed: { pl: 'Nagroda przychodzi na końcu: gdy wygrasz grę, nie umierając ani razu. Pełny pasek znaczy, że do tej pory się udaje.', en: 'The reward comes at the end: when you win the game without dying once. A full bar means you are still clean.' },
  orator: { pl: 'Zdawaj testy Charyzmy: plotkowanie w karczmie, przekonywanie i targowanie na kartach wydarzeń.', en: 'Pass Charisma tests: gossip at the inn, persuading and haggling on event cards.' },
};

/** This game's goals, always in sight: what to do, how far along, and the XP each pays. A tap opens the details. */
function GoalsPanel({ game, me }: { game: GameState; me: PlayerState }) {
  const { t, tx, locale } = useT();
  const pl = locale === 'pl';
  /** The tile whose detail card is open: `m:<mission>` for a goal, `q:<uid>` for a quest. */
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (key: string) => setOpen(open === key ? null : key);
  const openMission = open?.startsWith('m:') ? MISSIONS.find((x) => x.id === open.slice(2)) : undefined;
  const openProgress = openMission ? missionProgress(game, me, openMission.id) : undefined;
  const quests = (me.quests ?? []).filter((q) => QUEST_BY_ID[q.id]);
  const openQuest = open?.startsWith('q:') ? quests.find((q) => q.uid === open.slice(2)) : undefined;
  const close = <button type="button" className="ghost small" onClick={() => setOpen(null)} aria-label={pl ? 'Zamknij' : 'Close'}>×</button>;
  const mode = modeProgress(game, me);
  const merchant = merchantStatus(game, me);
  return (
    <section className="goals" aria-label={pl ? 'Cele gry' : 'Game goals'}>
      <small className="goals-head">{pl ? 'Cele gry' : 'Game goals'}</small>
      {game.config.winMode === 'exploration' && (() => {
        const p = explorationProgress(game, me);
        const key = 'x:explore';
        return (
          <button type="button" className={`goal ${open === key ? 'open' : ''}`} aria-expanded={open === key} onClick={() => toggle(key)}>
            <span className="goal-title"><b>{pl ? 'Odkryj cały świat' : 'Reveal the whole world'}</b></span>
            <small className="goal-text">{t('explorationInfo')}</small>
            <span className="goal-bar"><motion.span initial={false} animate={{ width: `${(p.count / p.target) * 100}%` }} /></span>
            <small className="goal-count">{p.count}/{p.target}</small>
          </button>
        );
      })()}
      {open === 'x:explore' && (() => {
        const p = explorationProgress(game, me);
        return (
          <div className="goal-detail" role="dialog" aria-label={pl ? 'Odkryj cały świat' : 'Reveal the whole world'}>
            <span className="goal-detail-head"><b>{pl ? 'Odkryj cały świat' : 'Reveal the whole world'}</b>{close}</span>
            <span className="goal-detail-how">{pl
              ? 'Liczy się każdy fragment, który choć raz zobaczysz: wejdziesz na niego albo podejrzysz go z daleka. Nawet gdy potem zakryje go ciemna materia, nadal się liczy. Fragmenty jeszcze niewidziane mają lupę w lewym górnym rogu.'
              : 'Every fragment you see at least once counts: stepped on or peeked at from afar. It still counts after the dark matter covers it again. Fragments you have not seen yet carry a magnifier in the top-left corner.'}</span>
            <span className="goal-detail-count">{pl ? `Postęp: ${p.count} z ${p.target}. Brakuje ${p.target - p.count}.` : `Progress: ${p.count} of ${p.target}. ${p.target - p.count} to go.`}</span>
          </div>
        );
      })()}
      {mode && (
        <div className="goal mode-goal">
          <span className="goal-title"><b>{t(game.config.winMode as UiKey)}</b></span>
          <small className="goal-text">{modeLine(game.config.winMode, mode, merchant, pl)}</small>
          {mode.target > 1 && <span className="goal-bar"><motion.span initial={false} animate={{ width: `${(mode.count / mode.target) * 100}%` }} /></span>}
        </div>
      )}
      {game.mode?.keys && Object.keys(game.mode.keys.taken).length > 0 && (
        <details className="key-chronicle">
          <summary>{pl ? 'Kronika Kluczy' : 'Chronicle of Keys'} ({Object.keys(game.mode.keys.taken).length})</summary>
          <ol>{game.mode.keys.order.map((cell) => {
            const by = game.mode!.keys!.taken[cell];
            const k = KEY_BY_CARD[game.mode!.keys!.cells[cell]!];
            if (!k) return null;
            const who = game.players.find((p) => p.id === by)?.character.name;
            return <li key={cell}><b>{tx(k.name)}</b> <small>{who}</small><p>{tx(k.story)}</p></li>;
          })}</ol>
        </details>
      )}
      {me.character.missions.map((id) => {
        const m = MISSIONS.find((x) => x.id === id);
        if (!m) return null;
        const p = missionProgress(game, me, id);
        const key = `m:${id}`;
        return (
          <button
            type="button" key={id} className={`goal ${p.done ? 'done' : ''} ${open === key ? 'open' : ''}`}
            aria-expanded={open === key} onClick={() => toggle(key)}
          >
            <span className="goal-title"><b>{p.done ? '✓ ' : ''}{tx(m.name)}</b> <small>+{m.xp} {t('xp')}</small></span>
            <small className="goal-text">{missionGoal(m, game.config.size, locale)}</small>
            <span className="goal-bar"><motion.span initial={false} animate={{ width: `${(p.count / p.target) * 100}%` }} /></span>
            <small className="goal-count">{p.count}/{p.target}</small>
          </button>
        );
      })}
      {openMission && openProgress && (
        <div className="goal-detail" role="dialog" aria-label={tx(openMission.name)}>
          <span className="goal-detail-head">
            <b>{openProgress.done ? '✓ ' : ''}{tx(openMission.name)}</b>
            <small>+{openMission.xp} {t('xp')}</small>
            {close}
          </span>
          <span className="goal-detail-goal">{missionGoal(openMission, game.config.size, locale)}</span>
          {GOAL_HOW[openMission.id] && <span className="goal-detail-how">{tx(GOAL_HOW[openMission.id]!)}</span>}
          <span className="goal-detail-count">
            {openProgress.done
              ? (pl ? `Cel wypełniony: +${openMission.xp} PD.` : `Done! You earned ${openMission.xp} XP.`)
              : (pl ? `Postęp: ${openProgress.count} z ${openProgress.target}. Brakuje ${openProgress.target - openProgress.count}.` : `Progress: ${openProgress.count} of ${openProgress.target}. ${openProgress.target - openProgress.count} to go.`)}
          </span>
        </div>
      )}
      {/* Notice-board quests beside the goals, in gold (Jacob, 2026-11-29): a tap opens all the details. */}
      {quests.length > 0 && <small className="goals-head quests-head">{pl ? `Zadania ${quests.length}/${MAX_QUESTS}` : `Quests ${quests.length}/${MAX_QUESTS}`}</small>}
      {quests.map((q) => {
        const tpl = QUEST_BY_ID[q.id]!;
        const p = questProgress(me, q);
        const key = `q:${q.uid}`;
        return (
          <button
            type="button" key={q.uid} className={`goal quest ${p.ready ? 'ready' : ''} ${open === key ? 'open' : ''}`}
            aria-expanded={open === key} onClick={() => toggle(key)}
          >
            <span className="goal-title"><b><span aria-hidden="true">📜 </span>{tx(tpl.title)}</b></span>
            <small className="goal-text">{p.ready ? (pl ? `Gotowe: oddaj przy tablicy (${questTown(game, q, locale)})` : `Done: hand it in at the board (${questTown(game, q, locale)})`) : tx(tpl.text).replace('{n}', String(q.need))}</small>
            <span className="goal-bar"><motion.span initial={false} animate={{ width: `${(p.have / p.need) * 100}%` }} /></span>
            <small className="goal-count">{p.have}/{p.need}</small>
          </button>
        );
      })}
      {openQuest && (() => {
        const tpl = QUEST_BY_ID[openQuest.id]!;
        const p = questProgress(me, openQuest);
        return (
          <div className="goal-detail quest-detail" role="dialog" aria-label={tx(tpl.title)}>
            <span className="goal-detail-head">
              <b>{p.ready ? '✓ ' : ''}{tx(tpl.title)}</b>
              <small>{tpl.hard ? (pl ? 'trudne' : 'hard') : ''}</small>
              {close}
            </span>
            <span className="goal-detail-how">{tx(tpl.text).replace('{n}', String(openQuest.need))}</span>
            <span className="goal-detail-count">{questLine(game, me, openQuest, locale)}</span>
            <span>{pl ? 'Oddajesz przy tablicy' : 'Hand it in at the board'}: <b>{questTown(game, openQuest, locale)}</b></span>
            <span>{pl ? 'Nagroda' : 'Reward'}: <b>{questRewardText(game, openQuest.id, locale)}</b></span>
          </div>
        );
      })()}
      {me.journal && <VowGoals me={me} />}
    </section>
  );
}

/** The hero's vows beside the goals (Jacob, 2026-11-27): at most two at once, with an empty place showing what is free. */
function VowGoals({ me }: { me: PlayerState }) {
  const { tx, locale } = useT();
  const vows = activeVows(me.journal!);
  const made = vowsThisGame(me.journal!);
  // Jacob, 2026-11-30: at most 3 vows in one game, 2 at once.
  const free = Math.max(0, Math.min(MAX_VOWS - vows.length, MAX_GAME_VOWS - made));
  const pl = locale === 'pl';
  return (
    <>
      <small className="goals-head vows-head">{pl ? `Postanowienia ${vows.length}/${MAX_VOWS}` : `Vows ${vows.length}/${MAX_VOWS}`} <span className="vows-game">· {pl ? `w tej grze ${made}/${MAX_GAME_VOWS}` : `this game ${made}/${MAX_GAME_VOWS}`}</span></small>
      {vows.map((v) => {
        const def = VOWS.find((d) => d.kind === v.kind);
        if (!def) return null;
        return (
          <div key={v.kind} className="goal vow" title={tx(def.text)}>
            <span className="goal-title"><b><span aria-hidden="true">✒ </span>{tx(def.text)}</b> <small>+{VOW_XP} {pl ? 'PD' : 'XP'}</small></span>
            <span className="goal-bar"><motion.span initial={false} animate={{ width: `${(v.have / v.need) * 100}%` }} /></span>
            <small className="goal-count">{v.have}/{v.need}</small>
          </div>
        );
      })}
      {Array.from({ length: free }, (_, i) => (
        <div key={`free-${i}`} className="goal vow free">
          <span className="goal-title"><b>{pl ? 'Wolne postanowienie' : 'Free vow'}</b></span>
          <small className="goal-text">{pl ? 'Złożysz je w obozowisku' : 'Make one at camp'}</small>
        </div>
      ))}
      {made >= MAX_GAME_VOWS && vows.length === 0 && (
        <small className="goal-text vows-done">{pl ? `Złożono już ${MAX_GAME_VOWS} postanowienia w tej grze.` : `${MAX_GAME_VOWS} vows already made this game.`}</small>
      )}
    </>
  );
}


