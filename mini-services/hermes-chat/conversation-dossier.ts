// Dossier d'une conversation ((127), 29/11).
//
// Demande : « une modale s'ouvre lorsqu'on crée une conversation hors projet
// pour choisir le dossier où seront stockées les choses de cette
// conversation ». Le dossier choisi est donc un VRAI dossier du disque :
//   • le moteur reçoit l'ordre d'y travailler (section de prompt du tour) ;
//   • chaque fichier produit par la conversation y est écrit (copie des
//     artefacts texte, dernière version de chaque fichier).
// Le panneau d'artefacts reste la source de vérité de l'app : la copie est un
// confort de disque, jamais une condition du tour (tout échec est avalé).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ArtifactRow } from "./store";
import { trace } from "./trace";

/** Nom du dossier proposé par défaut à la modale (sous le dossier personnel). */
export const DOSSIER_CONVERSATIONS = "conversations";

/** Types d'artefacts dont le contenu est du TEXTE (recopiable tel quel).
 *  image / pdf vivent en base sous une autre forme : hors périmètre. */
const KINDS_TEXTE = new Set<string>(["html", "code", "markdown", "csv", "json", "svg"]);

/** Nom de fichier sûr pour le disque : pas de séparateur, pas de caractère
 *  interdit Windows, pas de point initial. null = nom inutilisable. */
export function nomFichierSur(nom: string): string | null {
  const base = nom
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, "-")
    .replace(/^\.+/, "")
    .trim();
  if (!base) return null;
  return base.slice(0, 120);
}

/** Section de prompt du tour : dit au moteur où travailler. null = aucun
 *  dossier choisi (conversation historique, ou créée dans un projet sans
 *  dossier du disque) — le tour reste alors exactement comme avant. */
export function sectionDossierConversation(dossier: string | null): string | null {
  if (!dossier) return null;
  return [
    `Dossier de travail de cette conversation : ${dossier}`,
    "Écris dans ce dossier les fichiers que tu produis (chemin absolu).",
    "Ne modifie rien en dehors sans demande.",
  ].join("\n");
}

/** Ce que la copie a besoin de lire du store (sous-ensemble suffisant). */
export interface StoreDossier {
  getConversationDiskPath(id: string): string | null;
  listConversationArtifacts(id: string): ArtifactRow[];
}

/** Copie dans le dossier de la conversation la DERNIÈRE version prête de
 *  chaque fichier texte (une réémission écrase le fichier, elle n'en crée
 *  pas un second). Retourne les chemins écrits — vide si la conversation n'a
 *  pas de dossier. Jamais bloquant : un dossier disparu ou protégé laisse le
 *  panneau d'artefacts intact. */
export function ecrireArtefactsDansDossier(
  store: StoreDossier,
  conversationId: string
): string[] {
  const dossier = store.getConversationDiskPath(conversationId);
  if (!dossier) return [];
  const derniere = new Map<string, ArtifactRow>();
  for (const row of store.listConversationArtifacts(conversationId)) {
    if (row.status !== "ready" || !KINDS_TEXTE.has(row.kind)) continue;
    // ORDER BY version ASC : la dernière ligne d'une clé gagne.
    derniere.set(row.key, row);
  }
  if (derniere.size === 0) return [];
  try {
    mkdirSync(dossier, { recursive: true });
  } catch (err) {
    trace("dossier-conversation", `dossier inutilisable (${dossier}) : ${String(err)}`);
    return [];
  }
  const ecrits: string[] = [];
  for (const row of derniere.values()) {
    const nom = nomFichierSur(row.name || row.key);
    if (!nom) continue;
    const chemin = join(dossier, nom);
    try {
      writeFileSync(chemin, row.content, "utf8");
      ecrits.push(chemin);
    } catch (err) {
      trace("dossier-conversation", `écriture impossible (${chemin}) : ${String(err)}`);
    }
  }
  return ecrits;
}
