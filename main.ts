// NusaAngka — hand-in program (Node 22, standard library only).
//
// The site itself is the plain static file tree in app/: no build step, no
// network, it opens from any static server with app/ at the root. This
// program only packages it: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there with the kit's vendored library
// (vendor/makefun-frontend.ts, left byte-for-byte unchanged, because the
// scorer rebuilds the dossier with its own copy and compares the two).
//
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// MAKEFUN_OUTPUT_DIR stands in for the grader's /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The caps below mirror the scorer's own limits, so a package that would be
// refused (too many screenshots, an oversized app tree, a dossier over the
// text cap) fails here first instead of at grading time.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
