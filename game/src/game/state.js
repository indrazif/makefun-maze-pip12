// One delivery night: five districts in a row, one clock that never stops, one box of martabak.
import { DISTRICTS, HEAT_MAX } from '../core/config.js';
import { hashSeed } from '../core/rng.js';
import { generateDistrict, key } from '../maze/generate.js';
import { createFog, revealFrom } from './fog.js';
import { spawnGeese } from './hazards.js';
import { BASE_STEP } from './player.js';

export function newRun(seedText = 'martabak') {
  return {
    seedText,
    districtIndex: 0,
    runTime: 0,          // the timed run: total seconds across every district
    totalSteps: 0,       // the counted run: every lane you ride
    wrongTurns: 0,
    pecks: 0,
    results: [],         // one row per delivered district
    screen: 'title',     // title | intro | play | delivered | cold | victory | paused
    level: null,
    toasts: [],
    muted: false,
  };
}

export function startDistrict(run, index) {
  const def = DISTRICTS[index];
  const maze = generateDistrict(def, hashSeed(`${run.seedText}:${index}`));
  run.districtIndex = index;
  run.level = {
    maze,
    fog: createFog(maze.n),
    player: { x: maze.start.x, y: maze.start.y, fromX: maze.start.x, fromY: maze.start.y, t: 1, dur: 0.13, facing: [1, 0], bump: 0 },
    heat: HEAT_MAX,
    // the box stays hot for a fixed 12 s plus `slack` times the best road's riding time: wrong turns eat that margin
    drain: HEAT_MAX / (12 + maze.par * BASE_STEP * def.slack),
    time: 0,
    steps: 0,
    wrongTurns: 0,
    pecks: 0,
    chargedBranches: new Set(),
    seenMouths: new Set(),
    tools: { ladder: 0, kite: 0, chalk: 12 },
    puddles: new Set(maze.puddles.map(key)),
    ladders: maze.ladders.map((c) => ({ ...c, taken: false })),
    kites: maze.kites.map((c) => ({ ...c, taken: false })),
    chalk: [],
    trail: [{ x: maze.start.x, y: maze.start.y }],
    geese: spawnGeese(maze.gooseRoutes),
    autoPath: [],
    hover: null,
    bubble: { text: `${def.customer} is hungry. ${def.order}!`, who: 'order', t: 4 },
  };
  revealFrom(run.level.fog, maze.grid, maze.start.x, maze.start.y, def.vision);
  run.screen = 'intro';
  run.introT = 0;
}

export function currentDef(run) {
  return DISTRICTS[run.districtIndex];
}

export function toast(run, text, color = '#ffe08a', life = 1.6) {
  run.toasts.push({ text, color, t: life, life });
  if (run.toasts.length > 4) run.toasts.shift();
}
