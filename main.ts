// Mara and the Dark Lighthouse — the hand-in program (Node 22, standard library only).
//
// The game is plain static files in this directory's game/ folder: game/index.html
// and its ES modules, no library, no build step, no network request. This program
// copies game/ and screenshots/ beside it into /output and writes /output/dossier.json
// with the vendored make.fun library, so the judge can read the game.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// A run that cannot hand the entry in prints why on stderr and exits 1; a run
// that can prints a one-line summary of what it wrote.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's own caps, so a local run refuses an entry the scorer would refuse:
// at most 4 screenshots of 256 KiB, at most 993 files and 48 MiB under game/,
// paths under game/ at most 1000 bytes, and the dossier text at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return n;
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots'))
    .filter((name) => !name.startsWith('.'))
    .sort();
  const gameFiles = countFiles(join(out, 'game'));
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(
    `main.ts: handed in Mara and the Dark Lighthouse — ${gameFiles} game files, ` +
    `${shots.length} screenshots (${shots.join(', ')}), dossier.json ${dossierBytes} bytes`,
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
