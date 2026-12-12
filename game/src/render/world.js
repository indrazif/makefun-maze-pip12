// Draws the street view: lanes, props, the customer pin, geese, Bayu, the night and the guide arrow.
import { VIEW_W, SCREEN_H } from '../core/config.js';
import { PAL } from './palette.js';
import { cameraFor, playerPixel, easeOut } from './camera.js';
import { drawStreet, drawNight } from './tiles.js';
import { drawScooter, drawGoose, drawCustomerPin, drawLadder, drawKite, drawDeadEndSign, drawChalkArrow, drawGate } from './sprites.js';
import { drawBubble } from '../ui/text.js';

export function drawWorld(ctx, run, time) {
  const level = run.level;
  const def = level.maze.def;
  const cam = cameraFor(run);
  const { ox, oy, ts } = cam;
  const view = { w: VIEW_W, h: SCREEN_H };
  const at = (x, y) => ({ x: ox + (x + 0.5) * ts, y: oy + (y + 0.5) * ts });
  const seen = (x, y) => level.fog.seen[y][x];

  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, VIEW_W, SCREEN_H); ctx.clip();
  ctx.fillStyle = '#241a14'; ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  drawStreet(ctx, level, cam, view);

  drawTrail(ctx, level, at, ts);
  for (const c of level.chalk) { const p = at(c.x, c.y); drawChalkArrow(ctx, p.x, p.y, ts, c.dx, c.dy); }
  for (const g of level.maze.gates) if (seen(g.x, g.y)) drawGate(ctx, ox + g.x * ts, oy + g.y * ts, ts, g.dx, g.dy, time);
  for (const m of level.maze.deadEnds.mouths) {
    if (!level.seenMouths.has(`${m.x},${m.y}`)) continue;
    const p = at(m.x, m.y);
    drawDeadEndSign(ctx, p.x + (m.fromX - m.x) * ts * 0.3, p.y + (m.fromY - m.y) * ts * 0.3, ts);
  }
  for (const l of level.ladders) if (!l.taken && seen(l.x, l.y)) { const p = at(l.x, l.y); drawLadder(ctx, p.x, p.y, ts); }
  for (const k of level.kites) if (!k.taken && seen(k.x, k.y)) { const p = at(k.x, k.y); drawKite(ctx, p.x, p.y, ts, time); }
  drawAutoPath(ctx, level, at, ts);

  const exit = level.maze.exit;
  const ep = at(exit.x, exit.y);
  drawCustomerPin(ctx, ep.x, ep.y, ts, def.house, time);

  for (const g of level.geese) {
    const e = easeOut(g.t);
    const gx = g.fromX + (g.x - g.fromX) * e, gy = g.fromY + (g.y - g.fromY) * e;
    if (!seen(g.x, g.y)) continue;
    const p = at(gx, gy);
    drawGoose(ctx, p.x, p.y, ts, g.x - g.fromX || g.dir, time, g.alarm);
  }

  const pp = playerPixel(level.player);
  const pcx = ox + pp.x * ts, pcy = oy + pp.y * ts;
  const hop = level.player.hop && level.player.t < 1 ? Math.sin(level.player.t * Math.PI) : 0;
  const shake = level.player.bump > 0 ? Math.sin(time * 80) * 3 : 0;
  drawScooter(ctx, pcx + shake, pcy, ts, level.player.facing, level.heat, time, hop);

  if (def.night) drawNight(ctx, level, cam, { x: pcx, y: pcy }, def.vision + 0.8, view);
  if (def.night) drawCustomerPin(ctx, ep.x, ep.y, ts, def.house, time);   // the pin glows through the dark
  if (level.kiteFlight) drawKiteFlight(ctx, level, at, ts, time);
  drawHover(ctx, level, at, ts);
  drawGuideArrow(ctx, pcx, pcy, ep, level, time);
  if (level.bubble) {
    const anchor = level.bubble.who === 'goose' ? at(level.bubble.x, level.bubble.y) : { x: pcx, y: pcy };
    const speaker = level.bubble.who === 'bayu' ? 'Bayu: ' : '';
    drawBubble(ctx, speaker + level.bubble.text, anchor.x, anchor.y - ts * 0.9, level.bubble.who === 'goose' ? '#ffe1dc' : PAL.paper);
  }
  ctx.restore();
}

function drawTrail(ctx, level, at, ts) {
  ctx.fillStyle = 'rgba(60,40,30,0.28)';
  for (const c of level.trail) {
    const p = at(c.x, c.y);
    ctx.beginPath(); ctx.arc(p.x, p.y, ts * 0.06, 0, Math.PI * 2); ctx.fill();
  }
}

function drawAutoPath(ctx, level, at, ts) {
  ctx.fillStyle = 'rgba(255,46,136,0.7)';
  for (const c of level.autoPath) { const p = at(c.x, c.y); ctx.beginPath(); ctx.arc(p.x, p.y, ts * 0.09, 0, Math.PI * 2); ctx.fill(); }
}

function drawHover(ctx, level, at, ts) {
  const h = level.hover;
  if (!h || !level.fog.seen[h.y]?.[h.x] || level.maze.grid[h.y][h.x] !== 0) return;
  const p = at(h.x, h.y);
  ctx.strokeStyle = PAL.exit; ctx.lineWidth = 3;
  ctx.strokeRect(p.x - ts / 2 + 2, p.y - ts / 2 + 2, ts - 4, ts - 4);
}

// The guide arrow points at the customer's door from the edge of your view, with the distance.
function drawGuideArrow(ctx, pcx, pcy, ep, level, time) {
  const onScreen = ep.x > 30 && ep.x < VIEW_W - 30 && ep.y > 30 && ep.y < SCREEN_H - 30;
  if (onScreen) return;
  const ang = Math.atan2(ep.y - pcy, ep.x - pcx);
  const r = 70 + Math.sin(time * 5) * 4;
  const ax = pcx + Math.cos(ang) * r, ay = pcy + Math.sin(ang) * r;
  ctx.save();
  ctx.translate(ax, ay); ctx.rotate(ang);
  ctx.fillStyle = PAL.exit; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -12); ctx.lineTo(-4, 0); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  const p = level.player, e = level.maze.exit;
  const meters = (Math.abs(e.x - p.x) + Math.abs(e.y - p.y)) * 5;
  ctx.font = 'bold 15px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.lineWidth = 4; ctx.strokeStyle = PAL.ink; ctx.strokeText(`${meters} m`, ax + Math.cos(ang) * 30, ay + Math.sin(ang) * 30 + 5);
  ctx.fillStyle = '#fff'; ctx.fillText(`${meters} m`, ax + Math.cos(ang) * 30, ay + Math.sin(ang) * 30 + 5);
}

function drawKiteFlight(ctx, level, at, ts, time) {
  const k = level.kiteFlight;
  const p = at(k.x, k.y);
  const lift = (2.2 - k.t) * 60;
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 30, p.y - lift - 40); ctx.stroke();
  ctx.strokeStyle = 'rgba(143,216,255,0.6)'; ctx.lineWidth = 3;
  ctx.strokeRect(p.x - ts * 4.5, p.y - ts * 4.5, ts * 9, ts * 9);
  drawKite(ctx, p.x + 30, p.y - lift - 40, ts * 1.4, time);
}
