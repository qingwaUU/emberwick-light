// Emberwick Light — dossier builder entry point.
// Copies the playable game and its screenshots into the output directory,
// then asks the kit's dossier builder to validate everything and write
// dossier.json. Written in my own structure; the kit file under vendor/
// is used only through its exported API and is never modified.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The output directory comes from the environment, defaulting to /output.
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const repoRoot = process.cwd();

// The dossier caps for this entry: text budget, four screenshots at up
// to 256 KiB each, and the game file-count and byte budgets.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Sanity-check the caps against the kit's own published limits so a kit
// upgrade that tightens them fails loudly here instead of mid-build.
if (caps.text_max_bytes > DOSSIER_MAX_BYTES) {
  console.error(`text cap ${caps.text_max_bytes} exceeds kit limit ${DOSSIER_MAX_BYTES}`);
  process.exit(1);
}
if (caps.screenshots.max > DOSSIER_MAX_IMAGES) {
  console.error(`screenshot count ${caps.screenshots.max} exceeds kit limit ${DOSSIER_MAX_IMAGES}`);
  process.exit(1);
}
if (caps.game_path_max_bytes > GAME_PATH_MAX_BYTES) {
  console.error(`game path cap exceeds kit limit ${GAME_PATH_MAX_BYTES}`);
  process.exit(1);
}

function copyTree(source: string, target: string): void {
  if (!existsSync(source)) {
    console.error(`missing required directory: ${source}`);
    process.exit(1);
  }
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));

try {
  const dossier: Uint8Array = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier written: ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
} catch (error) {
  if (error instanceof DossierError) {
    console.error('dossier build refused:');
    const refusals: unknown[] = Array.isArray(error.refusals) ? error.refusals : [];
    for (const refusal of refusals) {
      if (typeof refusal === 'string') {
        console.error(`  ${refusal}`);
      } else if (refusal && typeof refusal === 'object') {
        const r = refusal as { path?: unknown; message?: unknown; cap?: unknown };
        console.error(`  ${String(r.path ?? '?')}: ${String(r.message ?? '')} (cap ${String(r.cap ?? '?')})`);
      }
    }
    if (refusals.length === 0) {
      console.error(`  ${error.message}`);
    }
    process.exit(1);
  }
  throw error;
}
