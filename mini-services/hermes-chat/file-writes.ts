// Miroir des fichiers écrits par l'agent pendant un tour gateway : les trames
// tool.complete de write_file / patch portent args.path (prouvé par sonde du
// 29/11 — chemin et contenu intacts sur les fils WS et REST). Chaque chemin
// d'écriture RÉUSSIE est noté par le tour, relu SUR LE DISQUE à la clôture
// (état final, patchs compris), puis réinjecté en blocs ```ext file="nom" —
// le suivi d'artefacts existant (artifacts.ts) en fait des cartes versionnées,
// exactement comme webchatFileBlocks pour les fichiers des chats IA web.
// Module pur : la seule lecture disque est faite par buildWrittenFileBlocks,
// appelé une fois à la clôture du tour.

import { readFileSync, statSync } from "node:fs";
import { basename, extname } from "node:path";

/** Outils d'écriture dont une complétion réussie devient un artefact.
 *  terminal / execute_code sont exclus : une écriture passée par un shell
 *  ou un script n'est pas détectable de façon fiable. */
export const WRITE_TOOLS = new Set(["write_file", "patch"]);

/** Plafonds du miroir : au-delà, le fichier est EXCLU (jamais tronqué). */
export const MAX_MIRROR_BYTES = 256 * 1024;
export const MAX_MIRRORED_FILES = 5;

/** Extensions texte miroirées. Les binaires (png, pdf…) demandent un autre
 *  canal (dossier dérivé servi par le port fichiers) — hors périmètre ici. */
const MIRRORABLE_EXTS = new Set([
  "html", "htm", "svg", "md", "markdown", "csv", "json", "jsonc", "txt",
  "js", "jsx", "ts", "tsx", "mjs", "cjs", "py", "sh", "css", "scss", "sql",
  "yaml", "yml", "toml", "xml", "ini", "java", "c", "cpp", "h", "hpp",
  "go", "rs", "rb", "php", "swift", "kt", "lua",
]);

/** Fragments de chemin (normalisés minuscules, séparateurs /) qui désignent
 *  la tuyauterie de l'app ou du système : jamais miroités — un bricolage
 *  interne de l'agent (son état, ses caches, ses scripts) n'est pas un
 *  livrable. « /hermes/ » couvre aussi la maison voisine (F:\hermes\data). */
const INTERNAL_PATH_PARTS = [
  "/hermes_web/data/", "/hermes_web/db/", "/hermes_web/hermes-agent/",
  "/hermes_web/mini-services/", "/hermes_web/scripts/", "/hermes_web/desktop/",
  "/hermes_web/.next/", "/hermes_web/public/", "/hermes_web/design/",
  "/hermes_web/docs/", "/hermes_web/examples/", "/hermes_web/plugins/",
  "/hermes_web/website/", "/hermes/",
  "/node_modules/", "/.git/", "/.cache/",
  "/appdata/local/temp", "/windows/temp",
];

/** Clé de dédoublonnage d'un chemin d'écriture (casse + séparateurs) :
 *  écrire puis patcher le même fichier sous deux graphies ne doit donner
 *  qu'UNE entrée — le dernier état gagne. */
export function normalizeWrittenPath(path: string): string {
  return path.replace(/\\/g, "/").toLowerCase();
}

/** Ce chemin d'écriture devient-il un artefact ? (extension texte, hors
 *  tuyauterie interne — la taille se juge au moment de la lecture.) */
export function isMirrorablePath(path: string): boolean {
  const norm = normalizeWrittenPath(path);
  if (INTERNAL_PATH_PARTS.some((part) => norm.includes(part))) return false;
  const ext = extname(norm).replace(".", "");
  return MIRRORABLE_EXTS.has(ext);
}

export interface WrittenFileInfo {
  /** Chemin BRUT tel que porté par la trame (lecture disque à la clôture). */
  path: string;
  /** Outil qui a écrit (write_file / patch) — informatif. */
  tool: string;
}

/** Construit les blocs ```ext file="nom" des fichiers écrits du tour.
 *  `rawByNorm` : clé = chemin normalisé (dédoublonné), valeur = chemin brut.
 *  Fichier absent, vide, trop gros ou hors liste : silencieusement écarté —
 *  la réponse de l'agent mentionne de toute façon ses fichiers. */
export function buildWrittenFileBlocks(rawByNorm: Map<string, string>): string {
  const blocks: string[] = [];
  for (const raw of rawByNorm.values()) {
    if (blocks.length >= MAX_MIRRORED_FILES) break;
    if (!isMirrorablePath(raw)) continue;
    let content: string;
    try {
      const size = statSync(raw).size;
      if (size === 0 || size > MAX_MIRROR_BYTES) continue;
      content = readFileSync(raw, "utf8");
    } catch {
      continue;
    }
    const name = basename(raw);
    const ext = extname(raw).replace(".", "").toLowerCase();
    blocks.push(`\n\n\`\`\`${ext} file="${name}"\n${content}\n\`\`\``);
  }
  return blocks.join("");
}
