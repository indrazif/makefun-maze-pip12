// The map that fills as you ride: every alley you have seen stays drawn on the order panel.
import { DIRS, isFloor } from '../maze/analyze.js';

export function createFog(n) {
  return { n, seen: Array.from({ length: n }, () => new Array(n).fill(false)), seenCount: 0 };
}

function mark(fog, x, y) {
  if (x < 0 || y < 0 || x >= fog.n || y >= fog.n || fog.seen[y][x]) return;
  fog.seen[y][x] = true;
  fog.seenCount += 1;
}

// Sight runs straight down each open alley up to the district's vision, plus the eight cells around you.
export function revealFrom(fog, grid, px, py, vision) {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) mark(fog, px + dx, py + dy);
  for (const [dx, dy] of DIRS) {
    for (let k = 1; k <= vision; k++) {
      const x = px + dx * k, y = py + dy * k;
      mark(fog, x, y);
      mark(fog, x + dy, y + dx);
      mark(fog, x - dy, y - dx);
      if (!isFloor(grid, x, y)) break;
    }
  }
}

// The kite climbs over the rooftops and shows a 9 by 9 block of the district at once.
export function revealSquare(fog, cx, cy, radius) {
  for (let y = cy - radius; y <= cy + radius; y++) for (let x = cx - radius; x <= cx + radius; x++) mark(fog, x, y);
}

export function totalFloor(grid) {
  let c = 0;
  for (const row of grid) for (const v of row) if (v === 0) c++;
  return c;
}

export function mappedShare(fog, grid) {
  let seenFloor = 0;
  for (let y = 0; y < fog.n; y++) for (let x = 0; x < fog.n; x++) if (fog.seen[y][x] && grid[y][x] === 0) seenFloor++;
  return seenFloor / Math.max(1, totalFloor(grid));
}
