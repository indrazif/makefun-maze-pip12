// Full-screen moments: the title, each district's intro card, the bell at the door, a cold martabak,
// the pause menu, and the end-of-night results.
import { SCREEN_W, SCREEN_H, VIEW_W, DISTRICTS } from '../core/config.js';
import { PAL } from '../render/palette.js';
import { label, panelBox, wrapLines } from './text.js';
import { drawScooter, drawGoose, drawCustomerPin } from '../render/sprites.js';
import { formatClock, runTotals, loadBest } from '../game/scoring.js';

export function drawTitle(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, SCREEN_H);
  g.addColorStop(0, '#ff8a3d'); g.addColorStop(0.55, '#b8323f'); g.addColorStop(1, '#3a1830');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  drawSkyline(ctx, time);
  label(ctx, 'MARTABAK', 640, 150, 104, PAL.gold, 'center');
  label(ctx, 'RUSH', 640, 250, 104, '#fff', 'center');
  label(ctx, 'Five kampung alley mazes. One hot delivery. Do not let it go cold.', 640, 300, 24, PAL.paper, 'center');
  drawScooter(ctx, 470 + Math.sin(time * 2) * 10, 470, 150, [1, 0], 100, time);
  drawGoose(ctx, 820, 500, 96, -1, time, 1);
  drawCustomerPin(ctx, 1080, 470, 110, 'No. 7', time);
  const blink = Math.sin(time * 4) > -0.3;
  if (blink) label(ctx, 'PRESS ENTER  or  CLICK TO RIDE', 640, 640, 30, '#fff', 'center');
  const best = loadBest();
  if (best) label(ctx, `best night: ${best.points} pts · ${formatClock(best.time)}`, 640, 690, 18, PAL.paper, 'center');
}

function drawSkyline(ctx, time) {
  ctx.fillStyle = 'rgba(40,16,30,0.55)';
  for (let i = 0; i < 18; i++) {
    const h = 60 + ((i * 53) % 90);
    ctx.fillRect(i * 74, SCREEN_H - 200 - h, 70, h + 200);
  }
  ctx.fillStyle = 'rgba(255,220,120,0.7)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 97) % SCREEN_W, y = SCREEN_H - 220 + ((i * 37) % 120);
    if (Math.sin(time * 2 + i) > -0.6) ctx.fillRect(x, y, 8, 10);
  }
}

export function drawIntro(ctx, run) {
  const def = DISTRICTS[run.districtIndex];
  const a = Math.min(1, run.introT * 3);
  ctx.globalAlpha = 0.85 * a;
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  ctx.globalAlpha = a;
  label(ctx, `DISTRICT ${def.id} OF 5`, VIEW_W / 2, 230, 28, PAL.gold, 'center');
  label(ctx, def.name.toUpperCase(), VIEW_W / 2, 310, 76, '#fff', 'center');
  label(ctx, def.subtitle, VIEW_W / 2, 350, 26, PAL.muted, 'center');
  label(ctx, `NEW: ${def.rule}`, VIEW_W / 2, 420, 24, PAL.exit, 'center');
  label(ctx, `${def.size} x ${def.size} lanes  ·  deliver to ${def.customer}`, VIEW_W / 2, 462, 22, PAL.paper, 'center');
  ctx.globalAlpha = 1;
}

export function drawDelivered(ctx, run, time) {
  const r = run.lastDelivery;
  dim(ctx);
  panelBox(ctx, 150, 110, 620, 470, PAL.paper, PAL.gold);
  label(ctx, 'DELIVERED HOT!', 460, 180, 52, PAL.exit, 'center');
  label(ctx, `${r.customer}: "${run.level.maze.def.order.split(',')[0]}, still steaming!"`, 460, 218, 20, PAL.ink, 'center', null);
  drawStars(ctx, 460, 268, r.stars, 34);
  const rows = [
    ['District time', formatClock(r.time)], ['Steps / best road', `${r.steps} / ${r.par}`],
    ['Heat left', `${r.heat}°`], ['Wrong turns', `${r.wrongTurns}`], ['Goose pecks', `${r.pecks}`],
    ['Map charted', `${r.mapped}%`], ['Points', `${r.points}`],
  ];
  rows.forEach(([k, v], i) => {
    label(ctx, k, 230, 330 + i * 32, 21, '#5a4232', 'left', null);
    label(ctx, v, 690, 330 + i * 32, 21, PAL.ink, 'right', null);
  });
  if (Math.sin(time * 4) > -0.3) label(ctx, run.districtIndex < 4 ? 'ENTER: next district' : 'ENTER: end of the night', 460, 562, 22, '#b8323f', 'center', null);
}

export function drawCold(ctx, run, time) {
  dim(ctx);
  panelBox(ctx, 170, 150, 580, 400, '#dbe9f5', PAL.heatCold);
  label(ctx, 'MARTABAK WENT COLD', 460, 230, 44, '#2b5f8f', 'center', '#fff');
  const def = run.level.maze.def;
  wrapLines(ctx, `${def.customer} cancelled the order. ${run.level.wrongTurns} wrong turns and ${run.level.pecks} goose pecks cost you the heat.`, 480, 21)
    .forEach((l, i) => label(ctx, l, 460, 290 + i * 30, 21, PAL.ink, 'center', null));
  label(ctx, `Run clock keeps ticking: ${formatClock(run.runTime)}`, 460, 400, 20, '#2b5f8f', 'center', null);
  if (Math.sin(time * 4) > -0.3) label(ctx, 'ENTER: try this district again    R: new night', 460, 500, 20, PAL.ink, 'center', null);
}

export function drawPaused(ctx) {
  dim(ctx);
  label(ctx, 'PAUSED', VIEW_W / 2, 300, 72, '#fff', 'center');
  label(ctx, 'P / Enter: resume    R: new night    M: mute', VIEW_W / 2, 360, 22, PAL.paper, 'center');
}

export function drawVictory(ctx, run, time) {
  const g = ctx.createLinearGradient(0, 0, 0, SCREEN_H);
  g.addColorStop(0, '#2a1d4a'); g.addColorStop(1, '#b8323f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  const t = runTotals(run.results);
  label(ctx, 'ALL 5 DELIVERED!', 640, 84, 64, PAL.gold, 'center');
  label(ctx, `Night run: ${formatClock(t.time)}  ·  ${t.steps} steps  ·  ${t.points} points`, 640, 126, 26, '#fff', 'center');
  panelBox(ctx, 90, 150, 760, 420, 'rgba(255,244,220,0.95)', PAL.gold);
  const head = ['District', 'Time', 'Steps/Par', 'Heat', 'Wrong', 'Rank'];
  const cols = [120, 340, 470, 600, 680, 760];
  head.forEach((h, i) => label(ctx, h, cols[i], 190, 18, '#b8323f', i === 0 ? 'left' : 'center', null));
  run.results.forEach((r, i) => {
    const y = 236 + i * 58;
    label(ctx, r.district, cols[0], y, 22, PAL.ink, 'left', null);
    label(ctx, `to ${r.customer}`, cols[0], y + 20, 14, '#7a6048', 'left', null, 'normal');
    label(ctx, formatClock(r.time), cols[1], y, 20, PAL.ink, 'center', null);
    label(ctx, `${r.steps}/${r.par}`, cols[2], y, 20, PAL.ink, 'center', null);
    label(ctx, `${r.heat}°`, cols[3], y, 20, r.heat > 60 ? '#d14a12' : '#2b5f8f', 'center', null);
    label(ctx, `${r.wrongTurns}`, cols[4], y, 20, PAL.ink, 'center', null);
    drawStars(ctx, cols[5], y - 7, r.stars, 14);
  });
  drawScooter(ctx, 1030, 330 + Math.sin(time * 3) * 6, 170, [1, 0], 100, time);
  const stars = t.stars;
  label(ctx, `${stars} / 15 stars`, 1040, 470, 34, '#fff', 'center');
  label(ctx, stars >= 13 ? 'LEGENDARY KURIR' : stars >= 9 ? 'HOT & FAST' : 'STILL WARM', 1040, 510, 26, PAL.gold, 'center');
  if (run.newBest) label(ctx, 'NEW BEST NIGHT!', 1040, 550, 22, PAL.green, 'center');
  if (Math.sin(time * 4) > -0.3) label(ctx, 'ENTER: ride a new night (new mazes)', 640, 650, 26, '#fff', 'center');
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(20,12,10,0.6)'; ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
}

export function drawStars(ctx, cx, cy, count, r) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * r * 2.3;
    ctx.fillStyle = i < count ? PAL.gold : 'rgba(120,100,80,0.45)';
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 ? r * 0.45 : r;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
