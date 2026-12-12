// Boots Martabak Rush: one canvas, one run, a fixed-step update and a render per frame.
import { newRun } from './game/state.js';
import { updateRun, handleAction } from './game/loop.js';
import { createKeyboard } from './input/keyboard.js';
import { createMouse } from './input/mouse.js';
import { drawWorld } from './render/world.js';
import { drawHud } from './ui/hud.js';
import { drawTitle, drawIntro, drawDelivered, drawCold, drawPaused, drawVictory } from './ui/screens.js';
import { stageShot } from './shots/stage.js';

const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let run = newRun(params.get('seed') || 'martabak');
let clock = 0;

const keyboard = createKeyboard(canvas, (action) => handleAction(run, action));
createMouse(canvas, () => run, (action) => handleAction(run, action));

export function render(r, time) {
  if (r.screen === 'title') { drawTitle(ctx, time); return; }
  if (r.screen === 'victory') { drawVictory(ctx, r, time); return; }
  drawWorld(ctx, r, time);
  drawHud(ctx, r, time);
  if (r.screen === 'intro') drawIntro(ctx, r);
  if (r.screen === 'delivered') drawDelivered(ctx, r, time);
  if (r.screen === 'cold') drawCold(ctx, r, time);
  if (r.screen === 'paused') drawPaused(ctx);
}

const shot = params.get('shot');
if (shot) {
  // screenshot mode: build the moment with the real game rules, then draw one frame and hold still
  const staged = stageShot(shot, keyboard);
  run = staged.run;
  render(run, staged.time);
  document.body.dataset.ready = '1';
} else {
  let last = performance.now();
  const STEP = 1 / 120;
  let acc = 0;
  const frame = (now) => {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= STEP) { updateRun(run, STEP, keyboard); clock += STEP; acc -= STEP; }
    render(run, clock);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  document.body.dataset.ready = '1';
}

window.martabakRush = { get run() { return run; }, act: (a) => handleAction(run, a) };
