// Paints the kampung: rooftops and painted house fronts for walls, swept concrete lanes for corridors.
import { PAL, roofColor, plasterColor, shade } from './palette.js';
import { isFloor } from '../maze/analyze.js';

export function drawStreet(ctx, level, cam, view) {
  const { grid, n, def } = level.maze;
  const { ox, oy, ts } = cam;
  const x0 = Math.max(0, Math.floor(-ox / ts) - 1), y0 = Math.max(0, Math.floor(-oy / ts) - 1);
  const x1 = Math.min(n - 1, Math.ceil((view.w - ox) / ts)), y1 = Math.min(n - 1, Math.ceil((view.h - oy) / ts));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const px = ox + x * ts, py = oy + y * ts;
      const seen = level.fog.seen[y][x];
      if (grid[y][x] === 0) drawLane(ctx, grid, x, y, px, py, ts, true, level);
      else drawHouse(ctx, grid, def, x, y, px, py, ts, true);
      // lanes you have not charted yet stay readable but dimmed, so the maze is always visible
      if (!seen) { ctx.fillStyle = grid[y][x] === 0 ? 'rgba(30,24,60,0.55)' : 'rgba(24,14,10,0.38)'; ctx.fillRect(px, py, ts + 0.5, ts + 0.5); }
    }
  }
}

function drawLane(ctx, grid, x, y, px, py, ts, seen, level) {
  ctx.fillStyle = seen ? ((x + y) % 2 ? PAL.lane : PAL.laneShade) : '#3b2d24';
  ctx.fillRect(px, py, ts + 0.5, ts + 0.5);
  if (!seen) return;
  // drain gutters along the walls
  ctx.fillStyle = PAL.gutter;
  const g = Math.max(2, ts * 0.06);
  if (!isFloor(grid, x, y - 1)) ctx.fillRect(px, py, ts, g);
  if (!isFloor(grid, x - 1, y)) ctx.fillRect(px, py, g, ts);
  if (!isFloor(grid, x + 1, y)) ctx.fillRect(px + ts - g, py, g, ts);
  if (level.puddles.has(`${x},${y}`)) {
    ctx.fillStyle = PAL.puddle;
    ctx.beginPath(); ctx.ellipse(px + ts * 0.5, py + ts * 0.55, ts * 0.38, ts * 0.24, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.puddleHi;
    ctx.beginPath(); ctx.ellipse(px + ts * 0.4, py + ts * 0.48, ts * 0.12, ts * 0.05, 0.3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHouse(ctx, grid, def, x, y, px, py, ts, seen) {
  const roof = seen ? roofColor(def, x, y) : shade(roofColor(def, x, y), -70);
  ctx.fillStyle = roof;
  ctx.fillRect(px, py, ts + 0.5, ts + 0.5);
  // corrugated roof ridges
  ctx.strokeStyle = shade(roof, -28);
  ctx.lineWidth = Math.max(1, ts * 0.03);
  for (let k = 1; k < 4; k++) {
    ctx.beginPath(); ctx.moveTo(px + (ts * k) / 4, py + 2); ctx.lineTo(px + (ts * k) / 4, py + ts - 2); ctx.stroke();
  }
  if (!seen) return;
  // the painted front wall shows where the house meets a lane below it
  if (isFloor(grid, x, y + 1)) {
    const fh = ts * 0.34;
    ctx.fillStyle = plasterColor(x, y);
    ctx.fillRect(px, py + ts - fh, ts, fh);
    ctx.fillStyle = PAL.ink;
    const w = ts * 0.2;
    if ((x + y) % 3 === 0) ctx.fillRect(px + ts * 0.4, py + ts - fh * 0.9, w, fh * 0.9);        // door
    else { ctx.fillRect(px + ts * 0.18, py + ts - fh * 0.75, w, fh * 0.45); ctx.fillRect(px + ts * 0.6, py + ts - fh * 0.75, w, fh * 0.45); }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(px, py + ts - fh - 3, ts, 3);
  }
  // potted plants and laundry lines give each block a face
  if ((x * 5 + y * 3) % 11 === 0) {
    ctx.fillStyle = '#3f8f3a';
    ctx.beginPath(); ctx.arc(px + ts * 0.5, py + ts * 0.4, ts * 0.16, 0, Math.PI * 2); ctx.fill();
  }
}

// Night districts: everything beyond your headlight goes dark, the map is your memory.
export function drawNight(ctx, level, cam, center, radiusCells, view) {
  const r = (radiusCells + 0.6) * cam.ts;
  const grad = ctx.createRadialGradient(center.x, center.y, r * 0.35, center.x, center.y, r);
  grad.addColorStop(0, 'rgba(10,8,30,0)');
  grad.addColorStop(1, PAL.night);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, view.w, view.h);
}
