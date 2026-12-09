// Whole-game bot simulation (proposal 2.1). Run: pnpm sim [gamesPerRow]
// A simple random-ish bot plays many games per profession and difficulty and prints how far it gets:
// wins, average final level, deaths and XP. It is a canary for rule changes, not a model of a good player.
import { PROFESSIONS } from '@hp/content';
import { applyAction, createGame, legalActions, type Action, type GameState } from '../src/index';
import { Rng } from '../src/rng';

const N = Number(process.argv[2] ?? 12);
const MAX_ACTIONS = 700;
const DIFFICULTIES = ['easy', 'normal', 'hard'] as const;

/** What the bot likes to do: fight, eat and camp when it can, otherwise wander and answer events. */
function weight(a: Action): number {
  switch (a.type) {
    case 'combat': return 'move' in a && a.move.move === 'attack' ? 6 : 1;
    case 'eat': case 'camp': return 4;
    case 'move': case 'enter': return 3;
    case 'event': return 3;
    case 'keepCards': return 2;
    default: return 1;
  }
}

function pick(actions: Action[], rng: Rng): Action {
  const total = actions.reduce((n, a) => n + weight(a), 0);
  let r = rng.next() * total;
  for (const a of actions) if ((r -= weight(a)) < 0) return a;
  return actions[actions.length - 1]!;
}

const rows: string[] = [`${'profession'.padEnd(14)} ${'diff'.padEnd(7)} wins  level  deaths  xp   stuck`];
for (const prof of Object.values(PROFESSIONS).filter((p) => p.mvp)) {
  for (const difficulty of DIFFICULTIES) {
    let wins = 0, level = 0, deaths = 0, xp = 0, stuck = 0;
    for (let i = 0; i < N; i++) {
      let g: GameState = createGame(`sim-${prof.id}-${difficulty}-${i}`, { size: 'short', difficulty, winMode: 'exploration', multiplayer: false },
        [{ id: 'p', character: { name: 'S', race: prof.race, profession: prof.id, bonus: { com: 10 }, missions: ['hunter'] } }]);
      const rng = new Rng(i + 1);
      let n = 0;
      for (; n < MAX_ACTIONS && !g.winner; n++) {
        const actions = legalActions(g, 'p');
        if (!actions.length) break;
        try { g = applyAction(g, 'p', pick(actions, rng)); } catch { /* an illegal pick is just a wasted turn */ }
      }
      if (n >= MAX_ACTIONS || !g.winner) stuck++;
      if (g.winner === 'p') wins++;
      const me = g.players[0]!.character;
      level += me.level;
      xp += me.xp;
      deaths += g.log.filter((e) => e.type === 'died').length;
    }
    rows.push(`${prof.id.padEnd(14)} ${difficulty.padEnd(7)} ${`${Math.round(100 * wins / N)}%`.padStart(4)}  ${(level / N).toFixed(1).padStart(5)}  ${(deaths / N).toFixed(1).padStart(6)}  ${Math.round(xp / N).toString().padStart(4)} ${`${Math.round(100 * stuck / N)}%`.padStart(5)}`);
  }
}
console.log(rows.join('\n'));
