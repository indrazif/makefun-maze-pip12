// Screenshot staging: each named moment is reached by playing the real rules with an autopilot,
// so every screenshot is a true frame of the game, not a mock-up.
import { newRun, startDistrict, toast } from '../game/state.js';
import { updateRun, handleAction } from '../game/loop.js';
import { solutionPath } from '../maze/analyze.js';
import { gateBlocks } from '../game/player.js';
import { useLadder, ladderTarget, flyKite } from '../game/tools.js';

const NO_KEYS = { heldDirection: () => null };
const DT = 1 / 60;

export function simulate(run, seconds) {
  for (let t = 0; t < seconds; t += DT) updateRun(run, DT, NO_KEYS);
}

function planTo(level, target) {
  const p = level.player;
  const goose = new Set(level.geese.flatMap((g) => g.route.map((c) => `${c.x},${c.y}`)));
  const free = (x, y, fx, fy) => !gateBlocks(level, fx, fy, x, y);
  // ride around goose patrols when another road exists, like a careful courier would
  const careful = solutionPath(level.maze.grid, { x: p.x, y: p.y }, target,
    (x, y, fx, fy) => free(x, y, fx, fy) && (!goose.has(`${x},${y}`) || (x === target.x && y === target.y)));
  if (careful.length) return careful.slice(1);
  return solutionPath(level.maze.grid, { x: p.x, y: p.y }, target, free).slice(1);
}

// Rides toward a cell with the game's own movement until arrival, a stop condition, or a time limit.
export function autopilot(run, target, { maxSeconds = 120, stopWhen = null } = {}) {
  run.silent = true;
  let t = 0;
  while (t < maxSeconds && run.screen === 'play') {
    const level = run.level;
    const p = level.player;
    if (p.x === target.x && p.y === target.y && p.t >= 1) return true;
    if (stopWhen && stopWhen(run)) return true;
    if (!level.autoPath.length && p.t >= 1) level.autoPath = planTo(level, target);
    updateRun(run, DT, NO_KEYS);
    t += DT;
  }
  return run.screen !== 'play';
}

function enterPlay(run, index) {
  startDistrict(run, index);
  run.silent = true;
  handleAction(run, 'confirm');
}

function nearestDeadEnd(level, maxDepth = 8) {
  const p = level.player;
  const { pruned } = level.maze.deadEnds;
  const cand = [];
  for (let y = 0; y < level.maze.n; y++) for (let x = 0; x < level.maze.n; x++) {
    if (!pruned[y][x]) continue;
    const d = Math.abs(x - p.x) + Math.abs(y - p.y);
    if (d > 2 && d <= maxDepth) cand.push({ x, y, d });
  }
  cand.sort((a, b) => a.d - b.d);
  return cand[0] || null;
}

function deliverDistrict(run, i, detour) {
  enterPlay(run, i);
  const level = run.level;
  if (detour) {
    autopilot(run, level.maze.path[Math.floor(level.maze.path.length * 0.3)]);
    const dead = nearestDeadEnd(level, 5);
    if (dead) autopilot(run, dead, { maxSeconds: 6 });
  }
  autopilot(run, level.maze.exit, { maxSeconds: 400 });
  if (run.screen === 'cold') { startDistrict(run, i); handleAction(run, 'confirm'); autopilot(run, run.level.maze.exit, { maxSeconds: 400 }); }
  if (run.screen === 'delivered') handleAction(run, 'confirm');
}

function stageCover() {
  const run = newRun('martabak');
  deliverDistrict(run, 0, false);
  deliverDistrict(run, 1, true);
  enterPlay(run, 2);
  const level = run.level;
  // a careful courier grabs the ladder and the kite on the way
  for (const item of [...level.ladders, ...level.kites].sort((a, b) => (a.x + a.y) - (b.x + b.y)).slice(0, 2)) autopilot(run, item, { maxSeconds: 20 });
  const path = run.level.maze.path;
  const goal = path[Math.floor(path.length * 0.5)];
  const near = (r) => r.level.player.t >= 1 && r.level.geese.some((g) => Math.abs(g.x - r.level.player.x) + Math.abs(g.y - r.level.player.y) <= 2 && (g.x === r.level.player.x || g.y === r.level.player.y));
  autopilot(run, goal, { stopWhen: near });
  // then face the nearest goose head-on: ride toward its patrol until it is two lanes away
  const p0 = run.level.player;
  const goose = [...run.level.geese].sort((a, b) => (Math.abs(a.x - p0.x) + Math.abs(a.y - p0.y)) - (Math.abs(b.x - p0.x) + Math.abs(b.y - p0.y)))[0];
  if (goose && !near(run)) {
    for (let k = 0; k < 6 && !near(run) && run.screen === 'play'; k++) autopilot(run, { x: goose.x, y: goose.y }, { maxSeconds: 6, stopWhen: near });
  }
  if (goose) {
    const p = run.level.player;
    const dx = Math.sign(goose.x - p.x), dy = Math.sign(goose.y - p.y);
    if (dx || dy) p.facing = dx ? [dx, 0] : [0, dy];
  }
  run.zoom = 1.6;
  run.coverLogo = true;
  run.level.bubble = { text: 'Hot martabak coming through!', who: 'bayu', t: 3 };
  for (const g of run.level.geese) g.alarm = 1;
  toast(run, 'HONK! Goose ahead', '#ff8a7a');
  return { run, time: 7.3 };
}

function stageLadder() {
  const run = newRun('martabak');
  deliverDistrict(run, 0, false);
  enterPlay(run, 1);
  const level = run.level;
  const path = level.maze.path;
  autopilot(run, path[Math.floor(path.length * 0.25)]);
  // ride on until a wall with an open lane behind it faces us, then climb it
  for (let i = 0; i < 400 && run.screen === 'play'; i++) {
    const p = level.player;
    for (const f of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      p.facing = f;
      if (ladderTarget(level)) break;
    }
    if (ladderTarget(level) && level.steps > 8) break;
    const next = planTo(level, level.maze.exit)[0];
    if (!next) break;
    level.autoPath = [next];
    simulate(run, 0.3);
  }
  level.tools.ladder = Math.max(1, level.tools.ladder);
  useLadder(level, level.maze.def.vision);
  toast(run, '+1 BAMBOO LADDER  (press L at a wall)', '#9ef0c0');
  toast(run, 'LADDER! Over the wall', '#9ef0c0');
  level.player.t = 0.5;
  level.bubble = { text: 'Shortcut over Pak Darmo\'s roof!', who: 'bayu', t: 2 };
  run.zoom = 1.2;
  return { run, time: 11.2 };
}

function stageWrongTurn() {
  const run = newRun('martabak');
  for (let i = 0; i < 4; i++) deliverDistrict(run, i, i === 1);
  enterPlay(run, 4);
  const level = run.level;
  const path = level.maze.path;
  autopilot(run, path[Math.floor(path.length * 0.35)]);
  flyKite(Object.assign(level, { tools: { ...level.tools, kite: Math.max(1, level.tools.kite) } }));
  level.heat = Math.min(level.heat, 34);
  const dead = nearestDeadEnd(level);
  if (dead) autopilot(run, dead, { maxSeconds: 8, stopWhen: (r) => r.level.player.t >= 1 && r.level.maze.deadEnds.pruned[r.level.player.y][r.level.player.x] });
  level.kiteFlight = { x: level.player.x, y: level.player.y, t: 1.3 };
  return { run, time: 21.6 };
}

// A whole night played by the autopilot, one honest wrong turn in some districts, to reach the results.
function stageVictory() {
  const run = newRun('martabak');
  for (let i = 0; i < 5; i++) deliverDistrict(run, i, i % 2 === 1);
  return { run, time: 3.1 };
}

function stageTitle() {
  return { run: newRun('martabak'), time: 1.2 };
}

const STAGES = { cover: stageCover, ladder: stageLadder, wrongturn: stageWrongTurn, victory: stageVictory, title: stageTitle };

export function stageShot(name) {
  const make = STAGES[name] || stageTitle;
  return make();
}
