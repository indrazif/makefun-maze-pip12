// Turns a delivery into points: heat left, how close you rode to the best road, wrong turns and pecks.
import { RANKS } from '../core/config.js';
import { mappedShare } from './fog.js';

export function scoreDelivery(level) {
  const par = level.maze.par;
  const efficiency = Math.min(1, par / Math.max(par, level.steps));
  const heatShare = level.heat / 100;
  const quality = 0.6 * heatShare + 0.4 * efficiency;
  const rank = RANKS.find((r) => quality >= r.min);
  const points = Math.round(level.heat * 10 + efficiency * 500 - level.wrongTurns * 40 - level.pecks * 60);
  return {
    district: level.maze.def.name,
    customer: level.maze.def.customer,
    time: level.time,
    steps: level.steps,
    par,
    heat: Math.round(level.heat),
    wrongTurns: level.wrongTurns,
    pecks: level.pecks,
    mapped: Math.round(mappedShare(level.fog, level.maze.grid) * 100),
    points: Math.max(0, points),
    stars: rank.stars,
    rank: rank.label,
  };
}

export function runTotals(results) {
  return results.reduce((t, r) => ({
    time: t.time + r.time, steps: t.steps + r.steps, points: t.points + r.points,
    stars: t.stars + r.stars, wrongTurns: t.wrongTurns + r.wrongTurns, pecks: t.pecks + r.pecks,
  }), { time: 0, steps: 0, points: 0, stars: 0, wrongTurns: 0, pecks: 0 });
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const cs = Math.floor((seconds * 100) % 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

const BEST_KEY = 'martabak-rush-best';

export function loadBest() {
  try { return JSON.parse(localStorage.getItem(BEST_KEY)) || null; } catch { return null; }
}

export function saveBest(totals) {
  const best = loadBest();
  if (!best || totals.points > best.points) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(totals)); } catch { /* private mode */ }
    return true;
  }
  return false;
}
