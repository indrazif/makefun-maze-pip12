// Every sound is synthesised with WebAudio: scooter ticks, the goose honk, the delivery bell.
let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'square', gain = 0.06, slideTo = null, delay = 0) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const SOUNDS = {
  tick: () => tone(180, 0.04, 'triangle', 0.025),
  bump: () => tone(90, 0.08, 'square', 0.05),
  wrong: () => { tone(330, 0.12, 'sawtooth', 0.05, 160); tone(160, 0.2, 'sawtooth', 0.05, 90, 0.12); },
  honk: () => { tone(520, 0.09, 'sawtooth', 0.07, 430); tone(500, 0.12, 'sawtooth', 0.07, 380, 0.11); },
  pickup: () => { tone(660, 0.07, 'square', 0.05); tone(990, 0.1, 'square', 0.05, null, 0.07); },
  ladder: () => [392, 494, 587].forEach((f, i) => tone(f, 0.08, 'triangle', 0.06, null, i * 0.06)),
  kite: () => tone(400, 0.5, 'sine', 0.06, 1200),
  chalk: () => tone(2400, 0.05, 'triangle', 0.02),
  horn: () => { tone(440, 0.12, 'square', 0.05); tone(440, 0.18, 'square', 0.05, null, 0.16); },
  bell: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.25, 'sine', 0.07, null, i * 0.09)),
  sad: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.06, null, i * 0.22)),
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.05, null, i * 0.12)),
};

export function sfx(run, name) {
  if (run.muted || run.silent) return;
  try { SOUNDS[name]?.(); } catch { /* audio blocked until first input */ }
}
