// main.ts — The Lantern Keeper's Last Night, hand-in program (Node 22, stdlib only).
//
// It hands the game in: it copies this repository's game/ and screenshots/
// into the output directory and writes /output/dossier.json, the summary the
// judge reads, using the vendored make.fun library (vendor/makefun-game.ts).
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Grader notes, learned the hard way: the repository is mounted read-only and
// the working directory is elsewhere, so every path here is resolved against
// this file, never the cwd. /output itself is a mount that must never be
// removed, renamed or chmodded — only its contents are cleared. And copies
// must be written as fresh files: copying a read-only repo file preserves its
// mode, and the next write into it fails with EACCES. So this program reads
// each repo file and writes a new file in its place.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the
// rest refuse an entry the scorer would refuse anyway (more than 4 screenshots
// or one over 256 KiB; game/ over 993 files, 48 MiB, or a path over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearContents(dir: string): void {
  // Clear only the directory's contents, never the directory itself.
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTreeFresh(srcDir: string, destDir: string): void {
  // Walk in sorted order so two runs lay the files down identically, and
  // write every file fresh (read bytes, write bytes) so nothing in the
  // output inherits the read-only repo's file modes.
  mkdirSync(destDir, { recursive: true });
  const names = readdirSync(srcDir).sort();
  for (const name of names) {
    const src = join(srcDir, name);
    const dest = join(destDir, name);
    const stat = statSync(src);
    if (stat.isDirectory()) {
      copyTreeFresh(src, dest);
    } else if (stat.isFile()) {
      writeFileSync(dest, readFileSync(src));
    }
  }
}

function countFiles(dir: string): number {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    total += statSync(path).isDirectory() ? countFiles(path) : 1;
  }
  return total;
}

clearContents(outDir);
copyTreeFresh(join(repoRoot, 'game'), join(outDir, 'game'));
if (existsSync(join(repoRoot, 'screenshots'))) {
  copyTreeFresh(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));
}

let dossier: Uint8Array;
try {
  dossier = buildDossier(outDir, caps);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

if (!process.exitCode) {
  writeFileSync(join(outDir, 'dossier.json'), dossier!);
  const shots = readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  console.log(
    `lantern-keeper: handed in ${countFiles(join(outDir, 'game'))} game files, ` +
      `${shots.length} screenshots (${shots.join(', ')}), ` +
      `dossier.json ${dossier!.length} bytes.`,
  );
}
