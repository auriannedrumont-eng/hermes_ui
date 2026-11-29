// Test unitaire autonome du miroir des écritures de l'agent (file-writes.ts)
// — sans service ni navigateur : le module est pur, les fixtures vivent dans
// un dossier temporaire. Convention de la suite : exit 0 = tout passe,
// exit 1 = échec.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  buildWrittenFileBlocks,
  isMirrorablePath,
  MAX_MIRRORED_FILES,
  normalizeWrittenPath,
} from "../mini-services/hermes-chat/file-writes";

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  if (ok) console.log(`OK  ${label}${extra ? ` — ${extra}` : ""}`);
  else {
    failures++;
    console.log(`ÉCHEC  ${label}${extra ? ` — ${extra}` : ""}`);
  }
}

// ── normalizeWrittenPath : casse et séparateurs Windows ──
check(
  "backslashes → slash + minuscules",
  normalizeWrittenPath("C:\\Users\\Caums\\Jeu.HTML") === "c:/users/caums/jeu.html"
);

// ── isMirrorablePath : filtre livrable vs tuyauterie ──
check("html livrable → oui", isMirrorablePath("C:/Users/caums/Desktop/casse-briques.html"));
check("script dans un projet → oui", isMirrorablePath("F:/workspace/mon-outil/tool.py"));
check("extension binaire (png) → non", !isMirrorablePath("C:/Users/caums/Desktop/photo.png"));
check("pdf → non (autre canal)", !isMirrorablePath("C:/Users/caums/Desktop/doc.pdf"));
check("données de l'app → non", !isMirrorablePath("F:/hermes_web/data/sonde.json"));
check("clone moteur → non", !isMirrorablePath("F:/hermes_web/hermes-agent/out.py"));
check("node_modules → non", !isMirrorablePath("C:/proj/x/node_modules/y.js"));
check("maison voisine → non", !isMirrorablePath("F:/hermes/data/probe.md"));

// ── buildWrittenFileBlocks : lecture disque + exclusions ──
// Fixtures HORS des zones internes (pas sous Temp : c'est de la tuyauterie,
// le filtre l'exclut par conception) — dossier éphémère à la racine du
// lecteur, supprimé en finally.
const dir = mkdtempSync("F:/file-writes-fixture-");
try {
  const jeu = join(dir, "casse-briques.html");
  writeFileSync(jeu, "<html><body>jeu</body></html>", "utf8");
  const note = join(dir, "notes.md");
  writeFileSync(note, "# Notes\ncontenu", "utf8");
  const gros = join(dir, "gros.txt");
  writeFileSync(gros, "x".repeat(256 * 1024 + 1), "utf8"); // > MAX_MIRROR_BYTES
  const vide = join(dir, "vide.js");
  writeFileSync(vide, "", "utf8");

  const map = new Map<string, string>();
  map.set(normalizeWrittenPath(jeu), jeu);
  map.set(normalizeWrittenPath(note), note);
  map.set(normalizeWrittenPath(gros), gros); // trop gros : exclu (jamais tronqué)
  map.set(normalizeWrittenPath(vide), vide); // vide : exclu
  map.set(normalizeWrittenPath("C:/inexistant.html"), "C:/inexistant.html"); // absent : exclu

  const blocs = buildWrittenFileBlocks(map);
  check("bloc html présent", blocs.includes('```html file="casse-briques.html"'));
  check("contenu du fichier dans le bloc", blocs.includes("<html><body>jeu</body></html>"));
  check("bloc md présent", blocs.includes('```md file="notes.md"'));
  check("gros fichier exclu", !blocs.includes("gros.txt"));
  check("fichier vide exclu", !blocs.includes("vide.js"));
  check("fichier absent exclu", !blocs.includes("inexistant.html"));

  // Plafond de fichiers par tour : MAX + 2 retenus → MAX blocs.
  const beaucoup = new Map<string, string>();
  for (let i = 0; i < MAX_MIRRORED_FILES + 2; i++) {
    const p = join(dir, `f${i}.md`);
    writeFileSync(p, `contenu ${i}`, "utf8");
    beaucoup.set(normalizeWrittenPath(p), p);
  }
  const tous = buildWrittenFileBlocks(beaucoup);
  const n = (tous.match(/```md file=/g) ?? []).length;
  check(`plafond ${MAX_MIRRORED_FILES} fichiers`, n === MAX_MIRRORED_FILES, `obtenu ${n}`);

  // Chemin interne : aucun bloc, aucune lecture.
  const interne = new Map<string, string>([
    [normalizeWrittenPath("F:/hermes_web/data/x.json"), "F:/hermes_web/data/x.json"],
  ]);
  check("chemin interne → aucun bloc", buildWrittenFileBlocks(interne) === "");

  // Un livrable posé sous le Temp du système est de la tuyauterie : exclu.
  const sousTemp = mkdtempSync(join(tmpdir(), "file-writes-"));
  try {
    const p = join(sousTemp, "jeu.html");
    writeFileSync(p, "<html></html>", "utf8");
    const m = new Map<string, string>([[normalizeWrittenPath(p), p]]);
    check("fichier sous Temp → aucun bloc", buildWrittenFileBlocks(m) === "");
  } finally {
    rmSync(sousTemp, { recursive: true, force: true });
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failures > 0) {
  console.log(`\n${failures} échec(s)`);
  process.exit(1);
}
console.log("\nfile-writes : tout passe");
