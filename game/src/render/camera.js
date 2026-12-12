// Follows the scooter around the district and converts between screen pixels and maze cells.
import { TILE, VIEW_W, SCREEN_H } from '../core/config.js';

export function playerPixel(p) {
  const e = easeOut(p.t);
  return { x: (p.fromX + (p.x - p.fromX) * e + 0.5), y: (p.fromY + (p.y - p.fromY) * e + 0.5) };
}

export function easeOut(t) {
  return 1 - (1 - t) * (1 - t);
}

export function cameraFor(run) {
  const level = run.level;
  const zoom = run.zoom || 1;
  const ts = TILE * zoom;
  const n = level.maze.n;
  const pp = playerPixel(level.player);
  const worldW = n * ts;
  let ox = VIEW_W / 2 - pp.x * ts;
  let oy = SCREEN_H / 2 - pp.y * ts;
  if (worldW <= VIEW_W) ox = (VIEW_W - worldW) / 2; else ox = Math.min(0, Math.max(VIEW_W - worldW, ox));
  if (worldW <= SCREEN_H) oy = (SCREEN_H - worldW) / 2; else oy = Math.min(0, Math.max(SCREEN_H - worldW, oy));
  return { ox, oy, ts };
}

export function screenToCell(run, sx, sy) {
  if (!run.level || sx >= VIEW_W) return null;
  const { ox, oy, ts } = cameraFor(run);
  const x = Math.floor((sx - ox) / ts), y = Math.floor((sy - oy) / ts);
  if (x < 0 || y < 0 || x >= run.level.maze.n || y >= run.level.maze.n) return null;
  return { x, y };
}
