// The five districts of one delivery night. Each one adds a single new reason the maze is harder.
export const TILE = 48;
export const VIEW_W = 920;      // the street view on the left
export const PANEL_X = 920;     // the order panel on the right
export const SCREEN_W = 1280;
export const SCREEN_H = 720;

export const HEAT_MAX = 100;
export const WRONG_TURN_COST = 8;   // heat lost the first time you ride into a dead-end alley
export const GOOSE_COST = 15;       // heat lost when a goose catches you
export const PUDDLE_SLOW = 2.2;     // a puddle step takes this many times longer

export const DISTRICTS = [
  {
    id: 1, name: 'Gang Melati', subtitle: 'Jasmine Lane', size: 11, loops: 0.06,
    slack: 7, vision: 4, night: false, geese: 0, puddles: 0, ladders: 1, kites: 0, oneWay: 0,
    customer: 'Mbak Wulan', house: 'No. 7', order: 'Martabak Manis, extra cheese',
    rule: 'Learn the lanes: dead ends cost heat.', roof: '#c2552d',
  },
  {
    id: 2, name: 'Gang Kali', subtitle: 'River Lane', size: 15, loops: 0.08,
    slack: 6.5, vision: 4, night: false, geese: 0, puddles: 9, ladders: 1, kites: 1, oneWay: 0,
    customer: 'Pak Joko', house: 'No. 12', order: 'Martabak Telur, 3 eggs',
    rule: 'Monsoon puddles slow your scooter.', roof: '#2f8f83',
  },
  {
    id: 3, name: 'Gang Bebek', subtitle: 'Goose Alley', size: 19, loops: 0.1,
    slack: 6, vision: 4, night: false, geese: 3, puddles: 8, ladders: 2, kites: 1, oneWay: 0,
    customer: 'Bu Ratih', house: 'No. 3A', order: 'Martabak Pandan, chocolate',
    rule: 'Geese guard the alleys. Do not get pecked.', roof: '#d39b2a',
  },
  {
    id: 4, name: 'Gang Gelap', subtitle: 'Blackout Lane', size: 23, loops: 0.1,
    slack: 5.5, vision: 2, night: true, geese: 3, puddles: 8, ladders: 2, kites: 2, oneWay: 4,
    customer: 'Koh Hendra', house: 'No. 21', order: 'Martabak Telur, beef',
    rule: 'Power cut! You only see two lanes ahead. Gates swing one way.', roof: '#6a4c9c',
  },
  {
    id: 5, name: 'Pasar Malam', subtitle: 'Night Market', size: 27, loops: 0.12,
    slack: 5, vision: 3, night: true, geese: 5, puddles: 12, ladders: 3, kites: 2, oneWay: 6,
    customer: 'Nenek Sumi', house: 'Stall 40', order: 'Martabak Manis, 8 toppings',
    rule: 'Everything at once, and Grandma is waiting.', roof: '#b8323f',
  },
];

export const RANKS = [
  { min: 0.85, label: 'LEGENDARY KURIR', stars: 3 },
  { min: 0.6, label: 'HOT & FAST', stars: 2 },
  { min: 0.0, label: 'STILL WARM', stars: 1 },
];
