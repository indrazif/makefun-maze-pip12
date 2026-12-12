// Mouse: click any alley you have already seen and Bayu rides there by the shortest known road.
// Clicking the tool buttons on the order panel uses them.
import { solutionPath } from '../maze/analyze.js';
import { gateBlocks } from '../game/player.js';
import { screenToCell } from '../render/camera.js';
import { panelButtonAt } from '../ui/hud.js';

export function createMouse(canvas, getRun, onAction) {
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height };
  };
  canvas.addEventListener('mousemove', (e) => {
    const run = getRun();
    if (run.screen !== 'play') return;
    const pt = toCanvas(e);
    run.level.hover = screenToCell(run, pt.x, pt.y);
  });
  canvas.addEventListener('mousedown', (e) => {
    canvas.focus();
    const run = getRun();
    const pt = toCanvas(e);
    if (run.screen !== 'play') { onAction('confirm'); return; }
    const button = panelButtonAt(pt.x, pt.y);
    if (button) { onAction(button); return; }
    const cell = screenToCell(run, pt.x, pt.y);
    if (cell) planRideTo(run.level, cell);
  });
}

export function planRideTo(level, cell) {
  if (!level.fog.seen[cell.y]?.[cell.x]) return false;
  const p = level.player;
  const path = solutionPath(level.maze.grid, { x: p.x, y: p.y }, cell,
    (x, y, fx, fy) => level.fog.seen[y][x] && !gateBlocks(level, fx, fy, x, y));
  level.autoPath = path.slice(1);
  return path.length > 1;
}
