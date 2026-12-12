// Geese patrol their stretch of alley. Touch one and it pecks: heat lost, and you bounce back.
import { GOOSE_COST } from '../core/config.js';

const GOOSE_NAMES = ['Ratu', 'Bos Kwek', 'Si Galak', 'Mimi', 'Jenderal'];

export function spawnGeese(routes) {
  return routes.map((route, i) => ({
    name: GOOSE_NAMES[i % GOOSE_NAMES.length],
    route, idx: Math.floor(route.length / 2), dir: 1,
    x: route[Math.floor(route.length / 2)].x, y: route[Math.floor(route.length / 2)].y,
    fromX: route[Math.floor(route.length / 2)].x, fromY: route[Math.floor(route.length / 2)].y,
    t: 1, wait: 0.2 * i, alarm: 0,
  }));
}

export function updateGeese(level, dt) {
  for (const g of level.geese) {
    g.alarm = Math.max(0, g.alarm - dt);
    if (g.t < 1) { g.t = Math.min(1, g.t + dt / 0.42); continue; }
    g.wait -= dt;
    if (g.wait > 0) continue;
    let ni = g.idx + g.dir;
    if (ni < 0 || ni >= g.route.length) { g.dir *= -1; ni = g.idx + g.dir; g.wait = 0.35; continue; }
    g.fromX = g.x; g.fromY = g.y;
    g.idx = ni; g.x = g.route[ni].x; g.y = g.route[ni].y; g.t = 0;
  }
}

export function gooseAt(level, x, y) {
  return level.geese.find((g) => g.x === x && g.y === y) || null;
}

// Returns the goose that pecked, if any, after applying the cost.
export function checkPeck(level) {
  const p = level.player;
  const g = gooseAt(level, p.x, p.y);
  if (!g || level.peckCooldown > 0) return null;
  level.heat = Math.max(0, level.heat - GOOSE_COST);
  level.pecks += 1;
  level.peckCooldown = 1.1;
  g.alarm = 1.2;
  // knocked back to the lane you came from
  p.x = p.fromX; p.y = p.fromY; p.t = 1; p.bump = 0.35;
  level.autoPath = [];
  return g;
}
