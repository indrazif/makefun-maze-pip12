// One palette for the whole night: warm walls, pale lanes, and a hot-pink pin that always pops.
export const PAL = {
  ink: '#1d1410',
  lane: '#e9dcc2',
  laneShade: '#d4c3a3',
  gutter: '#9c8a6d',
  wallFace: '#8a5a3c',
  wallTop: '#c2552d',
  plaster: ['#f2d16b', '#9fd3c7', '#f0a6a0', '#c9b6e4', '#b8d98a', '#f5c48c'],
  puddle: '#4f9fd6',
  puddleHi: '#bfe6ff',
  exit: '#ff2e88',
  exitGlow: 'rgba(255,46,136,0.35)',
  gold: '#ffd23f',
  heatHot: '#ff6a1a',
  heatWarm: '#ffb21a',
  heatCold: '#6fb7ff',
  panel: '#2a1d16',
  panelHi: '#3a2a20',
  paper: '#fff4dc',
  text: '#fff4dc',
  muted: '#c9b28f',
  red: '#ff5a4f',
  green: '#7be3a0',
  sky: '#8fd8ff',
  night: 'rgba(10,8,30,0.66)',
};

export function roofColor(def, x, y) {
  const shades = [def.roof, shade(def.roof, -18), shade(def.roof, 14)];
  return shades[(x * 7 + y * 13) % 3];
}

export function plasterColor(x, y) {
  return PAL.plaster[(x * 31 + y * 17) % PAL.plaster.length];
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
