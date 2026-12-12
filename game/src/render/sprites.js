// Characters and props, all drawn with canvas paths: Bayu on his scooter, the geese, the customer's pin.
import { PAL } from './palette.js';

export function drawScooter(ctx, cx, cy, ts, facing, heat, time, hop = 0) {
  const s = ts / 48;
  ctx.save();
  ctx.translate(cx, cy - hop * ts * 0.5);
  const flip = facing[0] < 0 ? -1 : 1;
  ctx.scale(flip * s, s);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 18 + hop * 20, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  // wheels
  ctx.fillStyle = PAL.ink;
  ctx.beginPath(); ctx.arc(-14, 14, 7, 0, Math.PI * 2); ctx.arc(15, 14, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a9a9a';
  ctx.beginPath(); ctx.arc(-14, 14, 3, 0, Math.PI * 2); ctx.arc(15, 14, 3, 0, Math.PI * 2); ctx.fill();
  // scooter body
  ctx.fillStyle = '#d6322a';
  ctx.beginPath(); ctx.moveTo(-20, 10); ctx.lineTo(18, 10); ctx.lineTo(22, -2); ctx.lineTo(14, -4); ctx.lineTo(8, 4); ctx.lineTo(-18, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe36b';
  ctx.beginPath(); ctx.arc(22, -1, 3, 0, Math.PI * 2); ctx.fill();          // headlight
  // martabak box on the rack, steaming while it is hot
  ctx.fillStyle = '#f4a63a';
  ctx.fillRect(-27, -12, 16, 14);
  ctx.fillStyle = '#7a3f12';
  ctx.fillRect(-27, -12, 16, 3);
  if (heat > 25) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const wob = Math.sin(time * 6 + k * 2) * 3;
      ctx.beginPath(); ctx.moveTo(-24 + k * 5, -14); ctx.quadraticCurveTo(-22 + k * 5 + wob, -22, -24 + k * 5, -30); ctx.stroke();
    }
  }
  // rider: yellow kurir jacket, green helmet
  ctx.fillStyle = '#2c3e70';
  ctx.fillRect(-6, -2, 10, 8);
  ctx.fillStyle = '#ffcf3a';
  ctx.beginPath(); ctx.roundRect(-9, -20, 16, 20, 5); ctx.fill();
  ctx.fillStyle = '#e8b48a';
  ctx.fillRect(5, -14, 10, 4);                                                // arm to handlebar
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(0, -26, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2fa35a';
  ctx.beginPath(); ctx.arc(-1, -28, 8, Math.PI, 0); ctx.fill();
  ctx.fillRect(-9, -29, 18, 3);
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(3, -26, 2, 2);
  ctx.restore();
}

export function drawGoose(ctx, cx, cy, ts, dir, time, alarm) {
  const s = ts / 48;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale((dir < 0 ? -1 : 1) * s, s);
  const bob = Math.sin(time * 9) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 15, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(-2, 4 + bob, 15, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 0 + bob); ctx.quadraticCurveTo(16, -8, 11, -18 + bob); ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.beginPath(); ctx.arc(12, -19 + bob, 6, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = PAL.ink; ctx.stroke();
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath(); ctx.moveTo(17, -21 + bob); ctx.lineTo(26, -18 + bob); ctx.lineTo(17, -15 + bob); ctx.fill();
  ctx.fillStyle = alarm > 0 ? PAL.red : PAL.ink;
  ctx.beginPath(); ctx.arc(13, -21 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8c1a';
  ctx.fillRect(-6, 13, 3, 5); ctx.fillRect(2, 13, 3, 5);
  ctx.restore();
}

// The customer's door: a hot-pink map pin with a bouncing house number, visible from far away.
export function drawCustomerPin(ctx, cx, cy, ts, label, time) {
  const bounce = Math.abs(Math.sin(time * 3)) * ts * 0.18;
  ctx.save();
  ctx.fillStyle = PAL.exitGlow;
  ctx.beginPath(); ctx.arc(cx, cy, ts * (0.75 + 0.1 * Math.sin(time * 4)), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAL.exit;
  ctx.fillRect(cx - ts * 0.4, cy - ts * 0.1, ts * 0.8, ts * 0.5);          // the doormat
  const py = cy - ts * 0.45 - bounce;
  ctx.beginPath(); ctx.arc(cx, py, ts * 0.3, Math.PI, 0); ctx.lineTo(cx, py + ts * 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(cx, py, ts * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.font = `bold ${Math.round(ts * 0.3)}px Trebuchet MS, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4; ctx.strokeStyle = PAL.ink; ctx.strokeText(label, cx, py - ts * 0.4);
  ctx.fillStyle = '#fff'; ctx.fillText(label, cx, py - ts * 0.4);
  ctx.restore();
}

export function drawLadder(ctx, cx, cy, ts) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(-0.5);
  ctx.strokeStyle = '#c99a3c'; ctx.lineWidth = ts * 0.08;
  ctx.beginPath(); ctx.moveTo(-ts * 0.12, -ts * 0.36); ctx.lineTo(-ts * 0.12, ts * 0.36); ctx.moveTo(ts * 0.12, -ts * 0.36); ctx.lineTo(ts * 0.12, ts * 0.36); ctx.stroke();
  ctx.lineWidth = ts * 0.05;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-ts * 0.12, k * ts * 0.14); ctx.lineTo(ts * 0.12, k * ts * 0.14); ctx.stroke(); }
  ctx.restore();
}

export function drawKite(ctx, cx, cy, ts, time) {
  ctx.save();
  ctx.translate(cx, cy + Math.sin(time * 3) * ts * 0.05);
  ctx.fillStyle = '#2b7bd6';
  ctx.beginPath(); ctx.moveTo(0, -ts * 0.34); ctx.lineTo(ts * 0.26, 0); ctx.lineTo(0, ts * 0.34); ctx.lineTo(-ts * 0.26, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.moveTo(0, -ts * 0.34); ctx.lineTo(ts * 0.26, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, ts * 0.34); ctx.quadraticCurveTo(ts * 0.1, ts * 0.45, -ts * 0.05, ts * 0.55); ctx.stroke();
  ctx.restore();
}

// Red-and-white "BUNTU" board at the mouth of every dead end you have spotted.
export function drawDeadEndSign(ctx, cx, cy, ts) {
  const r = ts * 0.2;
  ctx.save();
  ctx.fillStyle = '#5a4030'; ctx.fillRect(cx - 1.5, cy - r * 0.2, 3, r * 1.6);
  ctx.fillStyle = PAL.red;
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.6, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(cx - r * 0.65, cy - r * 0.75, r * 1.3, r * 0.3);
  ctx.restore();
}

export function drawChalkArrow(ctx, cx, cy, ts, dx, dy) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(Math.atan2(dy, dx));
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = ts * 0.07; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-ts * 0.25, 0); ctx.lineTo(ts * 0.25, 0); ctx.moveTo(ts * 0.1, -ts * 0.13); ctx.lineTo(ts * 0.25, 0); ctx.lineTo(ts * 0.1, ts * 0.13); ctx.stroke();
  ctx.restore();
}

export function drawGate(ctx, px, py, ts, dx, dy, time) {
  ctx.save();
  ctx.translate(px + ts / 2, py + ts / 2); ctx.rotate(Math.atan2(dy, dx));
  ctx.fillStyle = 'rgba(255,210,63,0.25)'; ctx.fillRect(-ts / 2, -ts / 2, ts, ts);
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = ts * 0.08;
  const shift = (time * 0.8 % 1) * ts * 0.2;
  for (let k = -1; k <= 0; k++) {
    const x = k * ts * 0.22 + shift;
    ctx.beginPath(); ctx.moveTo(x - ts * 0.1, -ts * 0.2); ctx.lineTo(x + ts * 0.08, 0); ctx.lineTo(x - ts * 0.1, ts * 0.2); ctx.stroke();
  }
  ctx.restore();
}
