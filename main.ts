// Parallax Postcards — hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes
// dossier.json with buildDossier from the vendored make.fun library, so the
// dossier the judge reads is exactly the one the gate rebuilds.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps: dossier text budget, at most 4 screenshots of 256 KiB,
// and the game tree limits that share /output's overall entry cap.
const gateCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  const screenshotsDir = join(repoRoot, "screenshots");
  if (existsSync(screenshotsDir)) {
    cpSync(screenshotsDir, join(outputDir, "screenshots"), { recursive: true });
  }
}

function writeDossier() {
  try {
    const dossier = buildDossier(outputDir, gateCaps);
    writeFileSync(join(outputDir, "dossier.json"), dossier);
    return true;
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`main.ts: dossier refused (${error.limit ?? "shape"}): ${error.message}`);
      process.exitCode = 1;
      return false;
    }
    throw error;
  }
}

copyEntryTree();
writeDossier();
