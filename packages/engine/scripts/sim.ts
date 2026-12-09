// Whole-game bot simulation (proposal 2.1). Run: pnpm sim [gamesPerRow] [--size=short|medium|long] [--prof=id]
// A rule-of-thumb bot plays many games per profession and difficulty and the table shows how far it gets:
// wins, average final level, deaths and XP. It is a canary for rule changes, not a model of a strong player.
// The bot eats when hungry, camps when hurt or tired, hunts when food runs low, buys food in towns,
// fights the weakest foe first, drinks a potion when low, and otherwise walks toward fragments it has not seen.
import { spawn } from 'node:child_process';
import { PROFESSIONS } from '@hp/content';
import { applyAction, createGame, legalActions, type Action, type GameState, type PlayerState } from '../src/index';
import { Rng } from '../src/rng';

const args = process.argv.slice(2);
const N = Number(args.find((a) => /^\d+$/.test(a)) ?? 20);
const only = args.find((a) => a.startsWith('--prof='))?.slice(7);
const MAX_ACTIONS = 2500;
// The bot only plays exploration games (it does not know how to carry the Stone to a castle).
const SIZE = (args.find((a) => a.startsWith('--size='))?.slice(7) ?? 'short') as 'short' | 'medium' | 'long';
const DIFFICULTIES = ['easy', 'normal', 'hard'] as const;

type Row = { prof: string; diff: string; wins: number; level: number; deaths: number; xp: number; unfinished: number; actions: number };

const has = (acts: Action[], pred: (a: Action) => boolean) => acts.find(pred);

function choose(g: GameState, me: PlayerState, acts: Action[], rng: Rng): Action {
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
    return opts[rng.int(opts.length)] ?? acts[0]!;
  }
  // Profession tricks that cost nothing but a turn: the Runemaster reinforces armour in towns.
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
  const fresh = moves.filter((a) => !seen.has(a.to));
  if (fresh.length) return fresh[rng.int(fresh.length)]!;
  if (moves.length && rng.next() < 0.8) return moves[rng.int(moves.length)]!;
  const end = acts.find((a) => a.type === 'endTurn');
  return end ?? acts[rng.int(acts.length)]!;
}

function play(prof: string, diff: (typeof DIFFICULTIES)[number], i: number): Omit<Row, 'prof' | 'diff'> {
  const p = PROFESSIONS[prof as keyof typeof PROFESSIONS]!;
  let g: GameState = createGame(`sim-${prof}-${diff}-${i}`, { size: SIZE, difficulty: diff, winMode: 'exploration', multiplayer: false },
    [{ id: 'p', character: { name: 'S', race: p.race, profession: p.id, bonus: { com: 10 }, missions: ['hunter'] } }]);
  const rng = new Rng(i + 1);
  let n = 0;
  for (; n < MAX_ACTIONS && !g.winner; n++) {
    const acts = legalActions(g, 'p');
    if (!acts.length) break;
    const me = g.players[0]!;
    try { g = applyAction(g, 'p', choose(g, me, acts, rng)); } catch {
      try { g = applyAction(g, 'p', acts[rng.int(acts.length)]!); } catch { /* a wasted turn */ }
    }
  }
  const me = g.players[0]!.character;
  return { wins: g.winner === 'p' ? 1 : 0, level: me.level, xp: me.xp, deaths: g.log.filter((e) => e.type === 'died').length, unfinished: g.winner ? 0 : 1, actions: n };
}

const mvp = Object.values(PROFESSIONS).filter((p) => p.mvp).map((p) => p.id);

if (only) {
  // A worker: plays one profession on every difficulty and prints rows as JSON.
  const rows: Row[] = DIFFICULTIES.map((diff) => {
    const sum = { wins: 0, level: 0, deaths: 0, xp: 0, unfinished: 0, actions: 0 };
    for (let i = 0; i < N; i++) for (const [k, v] of Object.entries(play(only, diff, i))) (sum as Record<string, number>)[k]! += v;
    return { prof: only, diff, ...sum };
  });
  console.log(JSON.stringify(rows));
} else {
  const all: Row[] = [];
  const queue = [...mvp];
  const run = () => new Promise<void>((resolve) => {
    const next = queue.shift();
    if (!next) return resolve();
    const child = spawn(process.execPath, [...process.execArgv, process.argv[1]!, String(N), `--size=${SIZE}`, `--prof=${next}`], { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.on('close', () => { try { all.push(...(JSON.parse(out) as Row[])); } catch { console.error(`${next}: no result`); } run().then(resolve); });
  });
  const workers = Array.from({ length: Math.min(6, mvp.length) }, run);
  await Promise.all(workers);
  const pct = (a: number, n: number) => `${Math.round((100 * a) / n)}%`.padStart(4);
  const lines = [`${'profession'.padEnd(12)} ${'diff'.padEnd(7)} wins  level  deaths   xp  unfinished  actions   (${N} games per row, map: ${SIZE})`];
  for (const id of mvp) for (const diff of DIFFICULTIES) {
    const r = all.find((x) => x.prof === id && x.diff === diff);
    if (r) lines.push(`${id.padEnd(12)} ${diff.padEnd(7)} ${pct(r.wins, N)}  ${(r.level / N).toFixed(1).padStart(5)}  ${(r.deaths / N).toFixed(1).padStart(6)}  ${Math.round(r.xp / N).toString().padStart(4)}  ${pct(r.unfinished, N).padStart(9)}  ${Math.round(r.actions / N).toString().padStart(7)}`);
  }
  console.log(lines.join('\n'));
}
