// Hand-in for Martabak Rush: put the game and its screenshots in the output folder,
// then write the dossier the judge reads, built by the bounty's own vendored helper.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(here, folder), join(out, folder), { recursive: true });
}

// The scorer's caps: the text and screenshot caps shape the bytes, the game caps only refuse,
// so passing them here makes a too-big game fail on this machine first instead of at the gate.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`martabak rush: dossier ${dossier.length} bytes, game + 4 screenshots copied to ${out}`);
