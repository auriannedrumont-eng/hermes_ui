// Test unitaire autonome de l'unicité du nom d'un dossier parmi ses frères
// ((119), 29/11) — sans service ni navigateur : le module est pur.
// Convention de la suite : exit 0 = tout passe, exit 1 = échec.

import { nomDejaPris } from "../mini-services/hermes-chat/project-name";
import type { Project } from "../mini-services/hermes-chat/types";

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  if (ok) console.log(`OK  ${label}${extra ? ` — ${extra}` : ""}`);
  else {
    failures++;
    console.log(`ÉCHEC  ${label}${extra ? ` — ${extra}` : ""}`);
  }
}

function proj(id: string, name: string, parentId: string | null, archived = false): Project {
  return {
    id,
    name,
    position: 0,
    createdAt: "2026-11-29T00:00:00.000Z",
    updatedAt: "2026-11-29T00:00:00.000Z",
    parentId,
    diskPath: null,
    archived,
  } as Project;
}

const liste = [
  proj("a", "Projet A", null),
  proj("a1", "Sous A", "a"),
  proj("a2", "sous a", "a"),        // même nom, autre casse
  proj("b", "Projet B", null),
  proj("b1", "Sous A", "b"),        // même nom, autre parent : permis
  proj("c", "Archivé", null, true), // archivé : ne compte pas
];

check("même parent, même nom → refusé", nomDejaPris(liste, "Projet A", null) === "Projet A");
check("casse différente → refusé", nomDejaPris(liste, "PROJET A", null) === "Projet A");
check("espaces autour → refusé", nomDejaPris(liste, "  Projet A  ", null) === "Projet A");
check("parent différent → permis", nomDejaPris(liste, "Projet A", "b1") === null);
check("sous-dossier homonyme sous le MÊME parent → refusé", nomDejaPris(liste, "Sous A", "b") === "Sous A");
check("frère archivé → permis", nomDejaPris(liste, "Archivé", null) === null);
check("renommage sur soi-même → permis", nomDejaPris(liste, "Projet A", null, "a") === null);
check("renommage vers un frère → refusé", nomDejaPris(liste, "Projet B", null, "a") === "Projet B");
check("nom vide → permis (le handler refuse avant)", nomDejaPris(liste, "   ", null) === null);
check("sans frère → permis", nomDejaPris([], "Nouveau", null) === null);

if (failures > 0) {
  console.log(`\n${failures} ÉCHEC(S)`);
  process.exit(1);
}
console.log("\nTout passe.");
process.exit(0);
