// Test autonome du dossier d'une conversation ((127), 29/11) — sans service
// ni navigateur : le module est pur, sauf la copie disque (faite dans un
// dossier temporaire jetable).
// Convention de la suite : exit 0 = tout passe, exit 1 = échec.

import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ArtifactRow } from "../mini-services/hermes-chat/store";
import {
  ecrireArtefactsDansDossier,
  nomFichierSur,
  sectionDossierConversation,
} from "../mini-services/hermes-chat/conversation-dossier";

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  if (ok) console.log(`OK  ${label}${extra ? ` — ${extra}` : ""}`);
  else {
    failures++;
    console.log(`ÉCHEC  ${label}${extra ? ` — ${extra}` : ""}`);
  }
}

// ── Nom de fichier sur le disque ───────────────────────────────────────
check("nom simple conservé", nomFichierSur("notes.md") === "notes.md");
check(
  "séparateurs et caractères interdits remplacés",
  nomFichierSur("a/b\\c:d*e?f\"g<h>i|j.md") === "a-b-c-d-e-f-g-h-i-j.md",
  String(nomFichierSur("a/b\\c:d*e?f\"g<h>i|j.md"))
);
check(
  "traversée neutralisée (aucun séparateur ne survit)",
  nomFichierSur("../../evil.md") === "-..-evil.md" &&
    !/[\/\\]/.test(nomFichierSur("../../evil.md") ?? ""),
  String(nomFichierSur("../../evil.md"))
);
check("point initial retiré", nomFichierSur(".cache") === "cache");
check("nom vide refusé", nomFichierSur("   ") === null);
check("nom trop long tronqué", (nomFichierSur("x".repeat(400)) ?? "").length === 120);

// ── Section de prompt ──────────────────────────────────────────────────
check("pas de dossier → aucune section", sectionDossierConversation(null) === null);
const section = sectionDossierConversation("F:\\workspace\\conversations");
check("la section nomme le dossier", !!section && section.includes("F:\\workspace\\conversations"));
check(
  "la section demande d'écrire dedans",
  !!section && section.includes("Écris dans ce dossier")
);

// ── Copie des artefacts ────────────────────────────────────────────────
const racine = mkdtempSync(join(tmpdir(), "hermes-dossier-"));
function row(p: Partial<ArtifactRow> & { key: string; name: string; content: string }): ArtifactRow {
  return {
    id: `${p.key}-${(p as { version?: number }).version ?? 1}`,
    conversation_id: "conv-1",
    message_id: "msg-1",
    kind: "markdown",
    language: null,
    mime: "text/markdown",
    size: p.content.length,
    status: "ready",
    status_label: null,
    error: null,
    label: null,
    pinned: 0,
    restored_from: null,
    created_at: "2026-11-29T00:00:00.000Z",
    version: (p as { version?: number }).version ?? 1,
    ...p,
  } as ArtifactRow;
}

const lignes: ArtifactRow[] = [
  row({ key: "notes.md", name: "notes.md", content: "v1", version: 1 }),
  row({ key: "notes.md", name: "notes.md", content: "v2", version: 2 }), // dernière version
  row({ key: "plan.md", name: "plan.md", content: "plan", version: 1 }),
  row({ key: "brouillon.md", name: "brouillon.md", content: "en cours", version: 1, status: "generating" }),
  row({ key: "vue.png", name: "vue.png", content: "binaire", kind: "image", version: 1 }),
];

function storeFake(dossier: string | null) {
  return {
    getConversationDiskPath: () => dossier,
    listConversationArtifacts: () => lignes,
  };
}

check("sans dossier → rien n'est écrit", ecrireArtefactsDansDossier(storeFake(null), "conv-1").length === 0);

const dossier = join(racine, "conversations");
const ecrits = ecrireArtefactsDansDossier(storeFake(dossier), "conv-1");
check("dossier créé si absent", existsSync(dossier));
check("une écriture par fichier prêt et texte", ecrits.length === 2, String(ecrits.length));
check("dernière version écrite", readFileSync(join(dossier, "notes.md"), "utf8") === "v2");
check("autres fichiers texte écrits", readFileSync(join(dossier, "plan.md"), "utf8") === "plan");
check("aperçu non prêt ignoré", !existsSync(join(dossier, "brouillon.md")));
check("binaire ignoré", !existsSync(join(dossier, "vue.png")));

// Une réémission écrase le fichier, elle n'en crée pas un second.
const avant = new Set(ecrits);
const apres = ecrireArtefactsDansDossier(storeFake(dossier), "conv-1");
check(
  "réémission : mêmes chemins",
  apres.length === avant.size && apres.every((p) => avant.has(p)),
  apres.join(", ")
);

rmSync(racine, { recursive: true, force: true });

if (failures > 0) {
  console.log(`\n${failures} ÉCHEC(S)`);
  process.exit(1);
}
console.log("\nTout passe.");
process.exit(0);
