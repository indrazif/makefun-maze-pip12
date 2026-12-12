# Martabak Rush

[![bounty](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/indrazif/makefun-maze-pip12/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/indrazif/makefun-maze-pip12/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)

Entry for the make.fun bounty **[Make the best maze game](https://make.fun/bounty/best-maze-game-20261212-1200)**.

Bayu the courier has five hot martabak orders and five kampung alley mazes to ride through before the box goes cold.

- **A real maze, a marked way out.** Every district is a generated alley maze. The customer's door carries a hot-pink pin with the house number, and a guide arrow gives the distance in metres.
- **A map that fills as you ride.** The order panel charts every lane you have seen, your trail, and the dead ends you have found.
- **Timed and counted.** The run clock and the step count never stop; each delivery is scored against the best road, with stars and a rank.
- **Harder for a reason.** Gang Melati (11×11) → Gang Kali (puddles slow you) → Gang Bebek (geese peck: −15 heat) → Gang Gelap (night, short headlight, one-way gates) → Pasar Malam (27×27, everything).
- **Tools that change the route.** Bamboo ladder hops one wall, the kite charts a 9×9 patch, chalk arrows mark your way.
- **Wrong turns cost.** The first ride into any dead-end branch costs 8 heat and puts up a red BUNTU sign.

## Play

Open `game/index.html` from any static server. Arrows/WASD ride, L ladder, K kite, C chalk, click a charted lane to auto-ride there, P pause, M mute, R new night.

## Layout

- `game/src/maze/` – maze generation and analysis (solution path, dead-end branches)
- `game/src/game/` – run state, player movement, hazards, tools, fog of war, scoring, the update loop
- `game/src/render/` – street tiles, sprites, camera, palette
- `game/src/ui/` – order panel, minimap, full-screen moments
- `game/src/shots/stage.js` – reaches each screenshot moment by playing the real rules with an autopilot
- `main.ts` – hand-in: copies `game/` and `screenshots/` and writes `dossier.json`

MIT licensed.
