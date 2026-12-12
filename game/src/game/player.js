// Moves Bayu's scooter one lane at a time: walls stop you, gates swing one way, puddles slow you,
// and riding into a dead-end alley the first time costs heat.
import { isFloor } from '../maze/analyze.js';
import { PUDDLE_SLOW, WRONG_TURN_COST } from '../core/config.js';
import { revealFrom } from './fog.js';

export const BASE_STEP = 0.13;

export function playerReady(p) {
  return p.t >= 1;
}

export function gateBlocks(level, fromX, fromY, toX, toY) {
  // a gate at cell g swings toward (g + d): you may never ride back into g from that side
  return level.maze.gates.some((g) => g.x === toX && g.y === toY && fromX === g.x + g.dx && fromY === g.y + g.dy);
}

export function canStep(level, dx, dy) {
  const p = level.player;
  const x = p.x + dx, y = p.y + dy;
  if (!isFloor(level.maze.grid, x, y)) return false;
  return !gateBlocks(level, p.x, p.y, x, y);
}

// Returns an event name for feedback: 'step' | 'bump' | 'gate' | 'wrongTurn'
export function tryStep(level, dx, dy, vision) {
  const p = level.player;
  p.facing = [dx, dy];
  const x = p.x + dx, y = p.y + dy;
  if (!isFloor(level.maze.grid, x, y)) { p.bump = 0.18; return 'bump'; }
  if (gateBlocks(level, p.x, p.y, x, y)) { p.bump = 0.18; return 'gate'; }
  p.fromX = p.x; p.fromY = p.y; p.x = x; p.y = y; p.t = 0; p.hop = false;
  p.dur = BASE_STEP * (level.puddles.has(`${x},${y}`) ? PUDDLE_SLOW : 1);
  level.steps += 1;
  level.trail.push({ x, y });
  if (level.trail.length > 400) level.trail.shift();
  revealFrom(level.fog, level.maze.grid, x, y, vision);
  return chargeWrongTurn(level, x, y) ? 'wrongTurn' : 'step';
}

function chargeWrongTurn(level, x, y) {
  const { pruned, branchId } = level.maze.deadEnds;
  if (!pruned[y][x]) return false;
  const id = branchId[y][x];
  if (level.chargedBranches.has(id)) return false;
  level.chargedBranches.add(id);
  level.wrongTurns += 1;
  level.heat = Math.max(0, level.heat - WRONG_TURN_COST);
  return true;
}

export function advancePlayer(p, dt) {
  if (p.t < 1) p.t = Math.min(1, p.t + dt / p.dur);
  p.bump = Math.max(0, p.bump - dt);
}

export function atCustomer(level) {
  const p = level.player;
  return p.t >= 1 && p.x === level.maze.exit.x && p.y === level.maze.exit.y;
}

// Dead-end signs you have already seen: the "dead end you can feel coming".
export function noteSeenMouths(level) {
  for (const m of level.maze.deadEnds.mouths) {
    if (level.fog.seen[m.y][m.x]) level.seenMouths.add(`${m.x},${m.y}`);
  }
}
