// The order panel on the right: the ticket, the cooling martabak, the run clock, the map that fills
// as you ride, and the tool buttons.
import { PANEL_X, SCREEN_W, SCREEN_H, DISTRICTS } from '../core/config.js';
import { PAL } from '../render/palette.js';
import { label, panelBox } from './text.js';
import { formatClock } from '../game/scoring.js';
import { mappedShare } from '../game/fog.js';
import { playerPixel } from '../render/camera.js';

const MAP = { x: PANEL_X + 30, y: 304, size: 300 };
const BUTTONS = [
  { id: 'ladder', key: 'L', name: 'LADDER', x: PANEL_X + 22, y: 640, w: 100, h: 62, color: '#c99a3c' },
  { id: 'kite', key: 'K', name: 'KITE', x: PANEL_X + 130, y: 640, w: 100, h: 62, color: '#2b7bd6' },
  { id: 'chalk', key: 'C', name: 'CHALK', x: PANEL_X + 238, y: 640, w: 100, h: 62, color: '#e9e2d0' },
];

export function panelButtonAt(x, y) {
  const b = BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  return b ? b.id : null;
}

export function drawHud(ctx, run, time) {
  const level = run.level;
  const def = level.maze.def;
  ctx.fillStyle = PAL.panel; ctx.fillRect(PANEL_X, 0, SCREEN_W - PANEL_X, SCREEN_H);
  ctx.fillStyle = '#ff2e88'; ctx.fillRect(PANEL_X, 0, 4, SCREEN_H);

  // order ticket
  panelBox(ctx, PANEL_X + 18, 12, 324, 96, PAL.paper, '#c9b28f');
  label(ctx, `ORDER #${def.id}/5  ${def.name.toUpperCase()}`, PANEL_X + 30, 36, 17, '#b8323f', 'left', null);
  label(ctx, `${def.order}`, PANEL_X + 30, 62, 16, PAL.ink, 'left', null);
  label(ctx, `to ${def.customer}, ${def.house}`, PANEL_X + 30, 86, 16, '#5a4232', 'left', null);
  for (let i = 0; i < DISTRICTS.length; i++) {
    ctx.fillStyle = i < run.results.length ? PAL.green : i === run.districtIndex ? PAL.exit : '#c9b28f';
    ctx.beginPath(); ctx.arc(PANEL_X + 252 + i * 17, 92, 6, 0, Math.PI * 2); ctx.fill();
  }

  drawHeat(ctx, level.heat, time);

  // the timed, counted run
  panelBox(ctx, PANEL_X + 18, 186, 324, 104);
  label(ctx, 'RUN TIME', PANEL_X + 32, 210, 14, PAL.muted, 'left', null);
  label(ctx, formatClock(run.runTime), PANEL_X + 32, 244, 32, PAL.text);
  label(ctx, 'STEPS', PANEL_X + 232, 210, 14, PAL.muted, 'left', null);
  label(ctx, `${level.steps}`, PANEL_X + 232, 244, 30, PAL.text);
  label(ctx, `best road ${level.maze.par}  ·  wrong turns ${level.wrongTurns}  ·  pecks ${level.pecks}`, PANEL_X + 32, 276, 13, PAL.muted, 'left', null);

  drawMiniMap(ctx, level, time);
  drawTools(ctx, level);
  drawLogoPlate(ctx, run);
  drawToasts(ctx, run);
}

// The game's name stays on the street view, with the district you are riding.
function drawLogoPlate(ctx, run) {
  const def = run.level.maze.def;
  const big = run.coverLogo ? 1.35 : 1;
  ctx.save();
  ctx.translate(14, 12);
  ctx.scale(big, big);
  ctx.fillStyle = 'rgba(29,20,16,0.82)';
  ctx.beginPath(); ctx.roundRect(0, 0, 286, 74, 12); ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; ctx.stroke();
  label(ctx, 'MARTABAK', 14, 36, 32, PAL.gold, 'left');
  label(ctx, 'RUSH', 196, 36, 32, '#fff', 'left');
  label(ctx, `District ${def.id}: ${def.name} · ${def.subtitle}`, 14, 62, 15, PAL.paper, 'left', null);
  ctx.restore();
}

function drawHeat(ctx, heat, time) {
  panelBox(ctx, PANEL_X + 18, 118, 324, 60);
  const color = heat > 60 ? PAL.heatHot : heat > 30 ? PAL.heatWarm : PAL.heatCold;
  label(ctx, 'MARTABAK HEAT', PANEL_X + 32, 140, 14, PAL.muted, 'left', null);
  label(ctx, `${Math.ceil(heat)}°`, PANEL_X + 328, 142, 18, color, 'right');
  ctx.fillStyle = '#1a120d'; ctx.beginPath(); ctx.roundRect(PANEL_X + 32, 150, 296, 18, 9); ctx.fill();
  const pulse = heat < 30 ? 0.6 + 0.4 * Math.sin(time * 10) : 1;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(PANEL_X + 32, 150, Math.max(8, 296 * heat / 100), 18, 9); ctx.fill();
  ctx.globalAlpha = 1;
}

function drawMiniMap(ctx, level, time) {
  const { grid, n, exit } = level.maze;
  const cs = MAP.size / n;
  panelBox(ctx, MAP.x - 6, MAP.y - 6, MAP.size + 12, MAP.size + 34, '#14100c');
  ctx.fillStyle = '#0d0a08'; ctx.fillRect(MAP.x, MAP.y, MAP.size, MAP.size);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!level.fog.seen[y][x]) continue;
    ctx.fillStyle = grid[y][x] === 0 ? (level.puddles.has(`${x},${y}`) ? '#6fb7e6' : '#efe2c6') : level.maze.def.roof;
    ctx.fillRect(MAP.x + x * cs, MAP.y + y * cs, cs + 0.4, cs + 0.4);
  }
  ctx.fillStyle = 'rgba(255,90,79,0.9)';
  for (const m of level.maze.deadEnds.mouths) {
    if (level.seenMouths.has(`${m.x},${m.y}`)) ctx.fillRect(MAP.x + m.x * cs + cs * 0.25, MAP.y + m.y * cs + cs * 0.25, cs * 0.5, cs * 0.5);
  }
  ctx.strokeStyle = 'rgba(255,207,58,0.8)'; ctx.lineWidth = Math.max(1, cs * 0.25);
  ctx.beginPath();
  level.trail.forEach((c, i) => { const px = MAP.x + (c.x + 0.5) * cs, py = MAP.y + (c.y + 0.5) * cs; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
  ctx.stroke();
  const blink = 0.5 + 0.5 * Math.sin(time * 6);
  ctx.fillStyle = PAL.exit;
  ctx.beginPath(); ctx.arc(MAP.x + (exit.x + 0.5) * cs, MAP.y + (exit.y + 0.5) * cs, Math.max(4, cs * 0.7) + blink * 2, 0, Math.PI * 2); ctx.fill();
  const pp = playerPixel(level.player);
  ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(MAP.x + pp.x * cs, MAP.y + pp.y * cs, Math.max(4, cs * 0.6), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const share = Math.round(mappedShare(level.fog, grid) * 100);
  label(ctx, `MAP ${share}% charted`, MAP.x, MAP.y + MAP.size + 22, 15, PAL.text, 'left', null);
  label(ctx, 'pink = customer', MAP.x + MAP.size, MAP.y + MAP.size + 22, 13, PAL.exit, 'right', null);
}

function drawTools(ctx, level) {
  const counts = { ladder: level.tools.ladder, kite: level.tools.kite, chalk: level.tools.chalk };
  for (const b of BUTTONS) {
    const has = counts[b.id] > 0;
    panelBox(ctx, b.x, b.y, b.w, b.h, has ? '#4a3626' : '#2a1f18', has ? b.color : '#4a3a30');
    label(ctx, `${b.key}`, b.x + 14, b.y + 26, 20, has ? b.color : '#6a5a4a', 'left');
    label(ctx, `x${counts[b.id]}`, b.x + b.w - 10, b.y + 26, 20, has ? PAL.text : '#6a5a4a', 'right');
    label(ctx, b.name, b.x + b.w / 2, b.y + 52, 14, has ? PAL.text : '#6a5a4a', 'center', null);
  }
}

function drawToasts(ctx, run) {
  run.toasts.forEach((t, i) => {
    const a = Math.min(1, t.t / 0.3);
    ctx.globalAlpha = a;
    const y = 136 + i * 44;
    ctx.font = 'bold 22px Trebuchet MS, sans-serif';
    const w = ctx.measureText(t.text).width + 30;
    ctx.fillStyle = 'rgba(29,20,16,0.88)';
    ctx.beginPath(); ctx.roundRect(460 - w / 2, y - 28, w, 38, 10); ctx.fill();
    label(ctx, t.text, 460, y, 22, t.color, 'center', null);
    ctx.globalAlpha = 1;
  });
}
