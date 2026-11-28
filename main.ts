// Turkey Run — The Great Escape: the hand-in program for make.fun's turkey-run-game-01
// (Node 22, standard library only). The game itself is the game/ folder beside this
// file — plain static files a desktop browser plays offline, no build step and no
// network request — and the screenshots in screenshots/ are the four frames the
// judge sees first. This program copies both into the output directory and writes
// dossier.json there with the vendored make.fun library, exactly as the bounty's
// gate expects: the scorer rebuilds the dossier from the output with its own copy
// of the same library and compares the two byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the bounty's gate scores by (its reference gate.json): only
// text_max_bytes shapes the dossier's bytes; the rest make this program refuse
// an entry the scorer would refuse — more than 4 screenshots or one over
// 256 KiB, more than 993 files or 48 MiB under game/, a game/ path over
// 1,000 bytes.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
  const shotsFrom = join(repoDir, 'screenshots');
  if (existsSync(shotsFrom)) {
    mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
    cpSync(shotsFrom, join(outputDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, DOSSIER_CAPS));
}

handIn();
