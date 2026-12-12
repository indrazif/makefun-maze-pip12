// The per-frame rules of a delivery night: the clock, the cooling martabak, riding, geese and finishing.
import { DISTRICTS } from '../core/config.js';
import { newRun, startDistrict, currentDef, toast } from './state.js';
import { tryStep, advancePlayer, playerReady, atCustomer, noteSeenMouths, canStep } from './player.js';
import { updateGeese, checkPeck } from './hazards.js';
import { pickUpTools, useLadder, flyKite, dropChalk } from './tools.js';
import { scoreDelivery, runTotals, saveBest } from './scoring.js';
import { sfx } from '../audio/synth.js';

export function handleAction(run, action) {
  if (action === 'mute') { run.muted = !run.muted; return; }
  switch (run.screen) {
    case 'title':
      if (action === 'confirm') { startDistrict(run, 0); sfx(run, 'horn'); }
      return;
    case 'intro':
      if (action === 'confirm') run.screen = 'play';
      return;
    case 'paused':
      if (action === 'pause' || action === 'confirm') run.screen = 'play';
      if (action === 'restart') Object.assign(run, newRun(run.seedText));
      return;
    case 'delivered':
      if (action === 'confirm') {
        if (run.districtIndex + 1 < DISTRICTS.length) startDistrict(run, run.districtIndex + 1);
        else { run.screen = 'victory'; run.newBest = saveBest(runTotals(run.results)); sfx(run, 'fanfare'); }
      }
      return;
    case 'cold':
      if (action === 'confirm') startDistrict(run, run.districtIndex);
      if (action === 'restart') Object.assign(run, newRun(run.seedText));
      return;
    case 'victory':
      if (action === 'confirm') Object.assign(run, newRun(run.seedText + '+'));
      return;
    case 'play':
      playAction(run, action);
  }
}

function playAction(run, action) {
  const level = run.level;
  const def = currentDef(run);
  if (action === 'pause') { run.screen = 'paused'; return; }
  if (action === 'ladder') {
    const r = useLadder(level, def.vision);
    if (r === 'ok') { toast(run, 'LADDER! Over the wall', '#9ef0c0'); sfx(run, 'ladder'); }
    else if (r === 'none') toast(run, 'No ladder. Find one in the alleys', '#ffb08a');
    else toast(run, 'Face a single wall with an alley behind it', '#ffb08a');
  }
  if (action === 'kite') {
    if (flyKite(level)) { toast(run, 'KITE UP! Rooftops mapped', '#8fd8ff'); sfx(run, 'kite'); }
    else toast(run, 'No kite left', '#ffb08a');
  }
  if (action === 'chalk' && dropChalk(level)) { toast(run, 'Chalk arrow drawn', '#ffffff', 0.9); sfx(run, 'chalk'); }
}

export function updateRun(run, dt, input) {
  for (const t of run.toasts) t.t -= dt;
  run.toasts = run.toasts.filter((t) => t.t > 0);
  if (run.screen === 'intro') {
    run.introT += dt;
    if (run.introT > 2.6) run.screen = 'play';
    return;
  }
  if (run.screen !== 'play') return;

  const level = run.level;
  const def = currentDef(run);
  run.runTime += dt;
  level.time += dt;
  level.heat = Math.max(0, level.heat - level.drain * dt);
  level.peckCooldown = Math.max(0, (level.peckCooldown || 0) - dt);
  if (level.bubble) { level.bubble.t -= dt; if (level.bubble.t <= 0) level.bubble = null; }
  if (level.kiteFlight) { level.kiteFlight.t -= dt; if (level.kiteFlight.t <= 0) level.kiteFlight = null; }

  updateGeese(level, dt);
  advancePlayer(level.player, dt);

  if (playerReady(level.player)) {
    const dir = level.autoPath.length ? nextAutoDir(level) : input.heldDirection();
    if (dir) ride(run, level, def, dir);
  }

  const goose = checkPeck(level);
  if (goose) {
    toast(run, `HONK! ${goose.name} pecked you  -15 heat`, '#ff8a7a');
    level.bubble = { text: 'HONK HONK!', who: 'goose', t: 1.2, x: goose.x, y: goose.y };
    sfx(run, 'honk');
  }

  if (playerReady(level.player)) {
    const tool = pickUpTools(level);
    if (tool === 'ladder') { toast(run, '+1 BAMBOO LADDER  (press L at a wall)', '#9ef0c0'); sfx(run, 'pickup'); }
    if (tool === 'kite') { toast(run, '+1 KITE  (press K to map the rooftops)', '#8fd8ff'); sfx(run, 'pickup'); }
  }
  noteSeenMouths(level);

  if (atCustomer(level)) {
    const row = scoreDelivery(level);
    run.results.push(row);
    run.totalSteps += level.steps;
    run.wrongTurns += level.wrongTurns;
    run.pecks += level.pecks;
    run.screen = 'delivered';
    run.lastDelivery = row;
    sfx(run, 'bell');
  } else if (level.heat <= 0) {
    run.screen = 'cold';
    sfx(run, 'sad');
  }
}

function nextAutoDir(level) {
  const p = level.player;
  const next = level.autoPath[0];
  const dir = [next.x - p.x, next.y - p.y];
  if (Math.abs(dir[0]) + Math.abs(dir[1]) !== 1 || !canStep(level, dir[0], dir[1])) { level.autoPath = []; return null; }
  level.autoPath.shift();
  return dir;
}

function ride(run, level, def, [dx, dy]) {
  const ev = tryStep(level, dx, dy, def.vision);
  if (ev === 'wrongTurn') {
    toast(run, 'DEAD END!  wrong turn  -8 heat', '#ff8a7a');
    level.bubble = { text: 'Buntu! Dead end...', who: 'bayu', t: 1.4 };
    sfx(run, 'wrong');
  } else if (ev === 'gate') {
    if (run.runTime - (level.gateToastAt ?? -9) > 1.5) {
      level.gateToastAt = run.runTime;
      toast(run, 'One-way gate: it only swings forward', '#ffb08a', 1.1);
      sfx(run, 'bump');
    }
  } else if (ev === 'step') {
    sfx(run, 'tick');
  }
}
