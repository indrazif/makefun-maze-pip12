// Builds one district: a perfect maze carved by a depth-first walk, then a few walls knocked out
// so there is more than one road, then the customer's house placed at the farthest point.
import { createRng } from '../core/rng.js';
import { bfsDistances, solutionPath, deadEndBranches } from './analyze.js';

export const FLOOR = 0;
export const WALL = 1;

export function generateDistrict(def, seed) {
  const rng = createRng(seed);
  const n = def.size;
  const grid = Array.from({ length: n }, () => new Array(n).fill(WALL));
  carvePassages(grid, rng, n);
  knockLoops(grid, rng, n, def.loops);

  const start = { x: 1, y: 1 };
  const dist = bfsDistances(grid, start);
  const exit = farthestCell(dist, n);
  const path = solutionPath(grid, start, exit);
  const deadEnds = deadEndBranches(grid, start, exit);

  const taken = new Set([key(start), key(exit)]);
  const puddles = scatterCells(grid, rng, def.puddles, taken, (x, y) => dist[y][x] > 3);
  const ladders = scatterCells(grid, rng, def.ladders, taken, (x, y) => dist[y][x] > 4);
  const kites = scatterCells(grid, rng, def.kites, taken, (x, y) => dist[y][x] > 6);
  const gates = placeOneWayGates(path, rng, def.oneWay);
  const gooseRoutes = planGooseRoutes(grid, rng, def.geese, taken, dist);

  return {
    def, seed, n, grid, start, exit, path, par: path.length - 1, deadEnds,
    puddles, ladders, kites, gates, gooseRoutes,
  };
}

export const key = (p) => `${p.x},${p.y}`;

function carvePassages(grid, rng, n) {
  const stack = [{ x: 1, y: 1 }];
  grid[1][1] = FLOOR;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const options = rng.shuffle([[2, 0], [-2, 0], [0, 2], [0, -2]])
      .map(([dx, dy]) => ({ x: cur.x + dx, y: cur.y + dy, wx: cur.x + dx / 2, wy: cur.y + dy / 2 }))
      .filter((c) => c.x > 0 && c.y > 0 && c.x < n - 1 && c.y < n - 1 && grid[c.y][c.x] === WALL);
    if (!options.length) { stack.pop(); continue; }
    const nxt = options[0];
    grid[nxt.wy][nxt.wx] = FLOOR;
    grid[nxt.y][nxt.x] = FLOOR;
    stack.push({ x: nxt.x, y: nxt.y });
  }
}

function knockLoops(grid, rng, n, share) {
  const candidates = [];
  for (let y = 1; y < n - 1; y++) {
    for (let x = 1; x < n - 1; x++) {
      if (grid[y][x] !== WALL) continue;
      const horiz = grid[y][x - 1] === FLOOR && grid[y][x + 1] === FLOOR && grid[y - 1][x] === WALL && grid[y + 1][x] === WALL;
      const vert = grid[y - 1][x] === FLOOR && grid[y + 1][x] === FLOOR && grid[y][x - 1] === WALL && grid[y][x + 1] === WALL;
      if (horiz || vert) candidates.push({ x, y });
    }
  }
  rng.shuffle(candidates);
  const count = Math.floor(candidates.length * share);
  for (let i = 0; i < count; i++) grid[candidates[i].y][candidates[i].x] = FLOOR;
}

function farthestCell(dist, n) {
  let best = { x: 1, y: 1 }, bestD = -1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (dist[y][x] > bestD) { bestD = dist[y][x]; best = { x, y }; }
  }
  return best;
}

function scatterCells(grid, rng, count, taken, ok) {
  const free = [];
  for (let y = 0; y < grid.length; y++) for (let x = 0; x < grid.length; x++) {
    if (grid[y][x] === FLOOR && !taken.has(`${x},${y}`) && ok(x, y)) free.push({ x, y });
  }
  rng.shuffle(free);
  const out = free.slice(0, count);
  out.forEach((c) => taken.add(key(c)));
  return out;
}

// A one-way gate sits on the true road and only swings toward the customer, so it never traps you,
// but riding back through it is impossible: commit to your route.
function placeOneWayGates(path, rng, count) {
  const gates = [];
  if (count === 0 || path.length < 12) return gates;
  const step = Math.floor(path.length / (count + 1));
  for (let i = 1; i <= count; i++) {
    const idx = Math.min(path.length - 3, i * step + rng.int(3));
    const a = path[idx], b = path[idx + 1];
    gates.push({ x: a.x, y: a.y, dx: b.x - a.x, dy: b.y - a.y });
  }
  return gates;
}

function planGooseRoutes(grid, rng, count, taken, dist) {
  const routes = [];
  const n = grid.length;
  let tries = 0;
  while (routes.length < count && tries++ < 400) {
    const x = 1 + rng.int(n - 2), y = 1 + rng.int(n - 2);
    if (grid[y][x] !== FLOOR || dist[y][x] < 8 || taken.has(`${x},${y}`)) continue;
    const horizontal = rng.chance(0.5);
    const route = [{ x, y }];
    for (const sgn of [1, -1]) {
      let cx = x, cy = y;
      for (let k = 0; k < 4; k++) {
        cx += horizontal ? sgn : 0; cy += horizontal ? 0 : sgn;
        if (grid[cy]?.[cx] !== FLOOR) break;
        if (sgn > 0) route.push({ x: cx, y: cy }); else route.unshift({ x: cx, y: cy });
      }
    }
    if (route.length >= 3) { routes.push(route); route.forEach((c) => taken.add(key(c))); }
  }
  return routes;
}
