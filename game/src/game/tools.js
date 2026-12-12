// Tools that change the route: a bamboo ladder over one wall, a kite that maps the rooftops,
// and chalk arrows you leave for yourself.
import { isFloor } from '../maze/analyze.js';
import { revealSquare, revealFrom } from './fog.js';

export function pickUpTools(level) {
  const p = level.player;
  for (const l of level.ladders) if (!l.taken && l.x === p.x && l.y === p.y) { l.taken = true; level.tools.ladder += 1; return 'ladder'; }
  for (const k of level.kites) if (!k.taken && k.x === p.x && k.y === p.y) { k.taken = true; level.tools.kite += 1; return 'kite'; }
  return null;
}

// The ladder needs a single wall in front of you with an open alley right behind it.
export function ladderTarget(level) {
  const p = level.player;
  const [dx, dy] = p.facing;
  const grid = level.maze.grid;
  const wallX = p.x + dx, wallY = p.y + dy, landX = p.x + 2 * dx, landY = p.y + 2 * dy;
  if (isFloor(grid, wallX, wallY)) return null;
  if (wallX <= 0 || wallY <= 0 || wallX >= grid.length - 1 || wallY >= grid.length - 1) return null;
  if (!isFloor(grid, landX, landY)) return null;
  return { x: landX, y: landY };
}

export function useLadder(level, vision) {
  if (level.tools.ladder <= 0) return 'none';
  const target = ladderTarget(level);
  if (!target) return 'blocked';
  const p = level.player;
  level.tools.ladder -= 1;
  p.fromX = p.x; p.fromY = p.y; p.x = target.x; p.y = target.y; p.t = 0; p.dur = 0.32; p.hop = true;
  level.steps += 2;
  revealFrom(level.fog, level.maze.grid, p.x, p.y, vision);
  return 'ok';
}

export function flyKite(level) {
  if (level.tools.kite <= 0) return false;
  level.tools.kite -= 1;
  level.kiteFlight = { x: level.player.x, y: level.player.y, t: 2.2 };
  revealSquare(level.fog, level.player.x, level.player.y, 4);
  return true;
}

export function dropChalk(level) {
  const p = level.player;
  if (level.tools.chalk <= 0) return false;
  if (level.chalk.some((c) => c.x === p.x && c.y === p.y)) return false;
  level.tools.chalk -= 1;
  level.chalk.push({ x: p.x, y: p.y, dx: p.facing[0], dy: p.facing[1] });
  return true;
}
