// "Honest Friday" — the hand-in program for this entry.
//
// The website is the app/ directory: plain static files (HTML, CSS and
// ES modules) that need no build step and make no network requests.
// This program does no presenting of its own. It copies app/ and
// screenshots/ from the repository into the output directory and writes
// dossier.json there with buildDossier from the vendored kit library —
// vendor/makefun-frontend.ts is the kit's file and is kept byte-for-byte
// as shipped. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The site itself.
mkdirSync(join(outputDir, 'app'), { recursive: true });
cpSync(join(repoDir, 'app'), join(outputDir, 'app'), { recursive: true });

// Screenshots of the site running.
const shotsDir = join(repoDir, 'screenshots');
if (existsSync(shotsDir)) {
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
}

// The dossier the judges read. The limits below are the competition's
// own gate values: at most 4 screenshots of 256 KiB each, at most 993
// files and 16 MiB under app/, and the text budget for quoted source.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
