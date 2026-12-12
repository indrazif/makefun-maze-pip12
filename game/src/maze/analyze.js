// Reads a carved maze: distances, the true road to the customer, and every dead-end alley.
import { FLOOR } from './generate.js';

export const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function isFloor(grid, x, y) {
  return y >= 0 && x >= 0 && y < grid.length && x < grid.length && grid[y][x] === FLOOR;
}

export function bfsDistances(grid, from) {
  const n = grid.length;
  const dist = Array.from({ length: n }, () => new Array(n).fill(-1));
  const queue = [from];
  dist[from.y][from.x] = 0;
  for (let i = 0; i < queue.length; i++) {
    const c = queue[i];
    for (const [dx, dy] of DIRS) {
      const x = c.x + dx, y = c.y + dy;
      if (isFloor(grid, x, y) && dist[y][x] < 0) { dist[y][x] = dist[c.y][c.x] + 1; queue.push({ x, y }); }
    }
  }
  return dist;
}

export function solutionPath(grid, from, to, passable = () => true) {
  const n = grid.length;
  const prev = Array.from({ length: n }, () => new Array(n).fill(null));
  const seen = Array.from({ length: n }, () => new Array(n).fill(false));
  const queue = [from];
  seen[from.y][from.x] = true;
  for (let i = 0; i < queue.length; i++) {
    const c = queue[i];
    if (c.x === to.x && c.y === to.y) break;
    for (const [dx, dy] of DIRS) {
      const x = c.x + dx, y = c.y + dy;
      if (isFloor(grid, x, y) && !seen[y][x] && passable(x, y, c.x, c.y)) {
        seen[y][x] = true; prev[y][x] = c; queue.push({ x, y });
      }
    }
  }
  if (!seen[to.y][to.x]) return [];
  const path = [];
  for (let c = to; c; c = prev[c.y][c.x]) path.push({ x: c.x, y: c.y });
  return path.reverse();
}

// Peel off cells with a single neighbour until none are left: what was peeled is a dead end.
// Each branch gets an id so a wrong turn is charged once per alley, and its mouth gets a sign.
export function deadEndBranches(grid, start, exit) {
  const n = grid.length;
  const degree = Array.from({ length: n }, () => new Array(n).fill(0));
  const pruned = Array.from({ length: n }, () => new Array(n).fill(false));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!isFloor(grid, x, y)) continue;
    degree[y][x] = DIRS.filter(([dx, dy]) => isFloor(grid, x + dx, y + dy)).length;
  }
  const keep = (x, y) => (x === start.x && y === start.y) || (x === exit.x && y === exit.y);
  const queue = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (isFloor(grid, x, y) && degree[y][x] <= 1 && !keep(x, y)) queue.push({ x, y });
  }
  while (queue.length) {
    const c = queue.pop();
    if (pruned[c.y][c.x]) continue;
    pruned[c.y][c.x] = true;
    for (const [dx, dy] of DIRS) {
      const x = c.x + dx, y = c.y + dy;
      if (!isFloor(grid, x, y) || pruned[y][x]) continue;
      degree[y][x] -= 1;
      if (degree[y][x] <= 1 && !keep(x, y)) queue.push({ x, y });
    }
  }
  const branchId = Array.from({ length: n }, () => new Array(n).fill(-1));
  const mouths = [];
  let next = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!pruned[y][x] || branchId[y][x] >= 0) continue;
    const stack = [{ x, y }];
    branchId[y][x] = next;
    while (stack.length) {
      const c = stack.pop();
      for (const [dx, dy] of DIRS) {
        const nx = c.x + dx, ny = c.y + dy;
        if (!isFloor(grid, nx, ny)) continue;
        if (pruned[ny][nx] && branchId[ny][nx] < 0) { branchId[ny][nx] = next; stack.push({ x: nx, y: ny }); }
        if (!pruned[ny][nx]) mouths.push({ x: c.x, y: c.y, id: next, fromX: nx, fromY: ny });
      }
    }
    next += 1;
  }
  return { pruned, branchId, mouths, count: next };
}
