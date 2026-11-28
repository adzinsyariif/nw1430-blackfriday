// DealProof — make.fun hand-in program (Node 22, standard library only).
//
// The entry is the static site in app/ next to this file: plain HTML, CSS and
// ES modules a browser opens with no build step and no network request. This
// program hands it in: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there with the kit's buildDossier.
// vendor/makefun-frontend.ts is the kit's copy, unchanged — the scorer
// rebuilds the dossier with its own copy and compares byte for byte, so this
// program must stay a plain copy-and-build with no extra output files.
//
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });

const shotsDir = join(out, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), shotsDir, { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), dossier);
