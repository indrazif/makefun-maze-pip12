// Small text helpers shared by the HUD and the screens: outlined labels, speech bubbles, wrapped lines.
import { PAL } from '../render/palette.js';

export function label(ctx, text, x, y, size, color = PAL.text, align = 'left', outline = PAL.ink, weight = 'bold') {
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (outline) { ctx.lineWidth = Math.max(3, size * 0.16); ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y); }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawBubble(ctx, text, x, y, fill = PAL.paper) {
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  const w = Math.min(320, ctx.measureText(text).width + 24);
  const h = 34;
  const bx = Math.max(6, Math.min(x - w / 2, 920 - w - 6));
  const by = Math.max(6, y - h);
  ctx.fillStyle = fill; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 10); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 8, by + h - 1); ctx.lineTo(x, by + h + 12); ctx.lineTo(x + 8, by + h - 1); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 8, by + h); ctx.lineTo(x, by + h + 12); ctx.lineTo(x + 8, by + h); ctx.stroke();
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'center';
  ctx.fillText(text, bx + w / 2, by + 23, w - 16);
}

export function panelBox(ctx, x, y, w, h, fill = PAL.panelHi, stroke = '#5a4232') {
  ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
}

export function wrapLines(ctx, text, maxW, size) {
  ctx.font = `bold ${size}px Trebuchet MS, sans-serif`;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
