// Les listes réelles que les menus de l'entrée Hermes servent (lot 2 de
// l'appariement — docs/parametres-appariement/05-correspondance-hermes.md §3) : les
// lignes du catalogue telles que le moteur les attend (fournisseur + identifiant),
// leur libellé à l'écran rendu unique, les titres des tâches auxiliaires, les délais
// des subagents et des commandes. Pures : aucune socket, aucun React — l'épreuve
// scripts/test-hermes-adaptateur.ts les juge seules.
import type { ModelOption, TacheAuxiliaire } from "@/lib/chat-types";

/** Une ligne du catalogue : ce que le moteur attend (son fournisseur par son nom
 *  court, le modèle par son identifiant) et ce que l'écran montre et reçoit. */
export type LigneModele = { cle: string; libelle: string; provider: string; model: string };

/** La clé d'une ligne : jamais une chaîne vide (un choix vide ferme le menu sans rien montrer). */
export const cleDe = (provider: string, model: string) => `${provider}::${model}`;

/** « Same as conversation » dans un menu de modèle auxiliaire ou d'agent : aucune
 *  ligne du catalogue (fournisseur « auto », modèle vide chez le moteur). */
export const MEME_CONVERSATION = "Same as conversation";

/** Les lignes que l'application connaît et que le moteur peut servir : les « chats IA
 *  web » (pilotes navigateur) et les lignes sans fournisseur n'entrent pas. Deux
 *  modèles de même nom se distinguent par leur fournisseur — le libellé montré est
 *  aussi celui que le menu rend, et le geste retrouve la ligne par lui. */
export function lignesModeles(models: readonly ModelOption[]): LigneModele[] {
  const vues = new Map<string, LigneModele>();
  for (const m of models) {
    if (m.webchat || !m.provider) continue;
    const cle = cleDe(m.provider, m.id);
    if (vues.has(cle)) continue;
    vues.set(cle, { cle, libelle: m.label, provider: m.provider, model: m.id });
  }
  const lignes = [...vues.values()];
  const homonymes = new Map<string, number>();
  for (const l of lignes) homonymes.set(l.libelle, (homonymes.get(l.libelle) ?? 0) + 1);
  return lignes.map((l) => (homonymes.get(l.libelle)! > 1 ? { ...l, libelle: `${l.libelle} · ${l.provider}` } : l));
}

/** Les libellés des lignes, dans l'ordre du catalogue : les options d'un menu de modèle. */
export const libellesDe = (lignes: readonly LigneModele[]) => lignes.map((l) => l.libelle);

/** La ligne qu'un libellé de menu désigne — null si le libellé n'est plus du catalogue. */
export function ligneParLibelle(lignes: readonly LigneModele[], libelle: string): LigneModele | null {
  return lignes.find((l) => l.libelle === libelle) ?? null;
}

/** La ligne d'un modèle auxiliaire ou d'agent (fournisseur « auto », modèle vide =
 *  même que la conversation) ; un modèle en service hors catalogue s'affiche sous
 *  son identifiant — on peut le remplacer, jamais le perdre. */
export function ligneDe(lignes: readonly LigneModele[], provider: string, model: string): string {
  if (model === "" && (provider === "auto" || provider === "")) return MEME_CONVERSATION;
  return lignes.find((l) => l.provider === provider && l.model === model)?.libelle ?? model;
}

/** Le libellé d'un modèle du catalogue par son identifiant (« Main model » écrit
 *  l'identifiant au registre et le montre par son nom) ; null hors catalogue. */
export function libelleDuModele(models: readonly ModelOption[], id: string | null | undefined): string | null {
  if (!id) return null;
  return models.find((m) => m.id === id)?.label ?? null;
}

/** Les titres des tâches auxiliaires que le moteur nomme, dans l'ordre de l'aperçu
 *  pour les cinq qu'il nomme ; une tâche qu'un plugin ajoute s'affiche sous son nom
 *  (la table de hermes-modele.tsx, mot pour mot). */
export const TITRES_TACHES: Readonly<Record<string, string>> = {
  title_generation: "Conversation title",
  compression: "Automatic compression",
  vision: "Image description",
  review: "Review",
  curator: "Skill curator",
  approval: "Approvals",
  mcp: "MCP tool choice",
  voice_chat: "Voice chat",
  triage_specifier: "Task triage",
  kanban_decomposer: "Task breakdown",
  profile_describer: "Profile description",
};
const ORDRE_TACHES = Object.keys(TITRES_TACHES);

/** Le titre d'une tâche ; une tâche inconnue (un plugin) sous son identifiant. */
export const titreDeTache = (tache: string) => TITRES_TACHES[tache] ?? tache;

/** Les tâches auxiliaires que le moteur rend, triées comme l'aperçu les nomme ; les
 *  autres après, dans l'ordre du moteur (le tri est stable). */
export function tachesTriees(taches: readonly TacheAuxiliaire[]): TacheAuxiliaire[] {
  const rang = (t: TacheAuxiliaire) => {
    const i = ORDRE_TACHES.indexOf(t.task);
    return i === -1 ? ORDRE_TACHES.length : i;
  };
  return [...taches].sort((a, b) => rang(a) - rang(b));
}

/** Les libellés des niveaux d'effort, dans les mots du moteur (hermes-modele.tsx). */
export const LIBELLES_EFFORT: Readonly<Record<string, string>> = {
  off: "Off",
  low: "Low",
  medium: "Medium",
  high: "High",
  max: "Max",
  standard: "Standard",
  minimal: "Minimal",
};

/** L'échelle d'effort du modèle choisi (ou l'échelle générique), en libellés. */
export function effortsDu(modele: ModelOption | null, generique: readonly string[]): string[] {
  const scale = modele?.efforts?.length ? modele.efforts : generique;
  return scale.map((v) => LIBELLES_EFFORT[v] ?? v);
}

/** La valeur du moteur qu'un libellé d'effort désigne ; null si hors de l'échelle. */
export function valeurEffort(libelle: string, modele: ModelOption | null, generique: readonly string[]): string | null {
  const scale = modele?.efforts?.length ? modele.efforts : generique;
  return scale.find((v) => (LIBELLES_EFFORT[v] ?? v) === libelle) ?? null;
}

/** Les délais que l'écran propose pour un subagent ; un autre délai du moteur s'écrit
 *  en secondes (« 120 s »). */
export const DELAIS: readonly { valeur: number; libelle: string }[] = [
  { valeur: 0, libelle: "No cap" },
  { valeur: 30, libelle: "30 s" },
  { valeur: 60, libelle: "1 min" },
  { valeur: 300, libelle: "5 min" },
];

export const libelleDelai = (secondes: number): string => DELAIS.find((d) => d.valeur === secondes)?.libelle ?? `${secondes} s`;

/** Le délai d'une commande : les trois de l'écran, et celui du moteur s'il en a un autre. */
export const DELAIS_COMMANDE = ["1 min", "3 min", "10 min"] as const;
export function libelleDelaiCommande(secondes: number | null): string {
  if (secondes === null) return "";
  const minutes = secondes / 60;
  return DELAIS_COMMANDE.find((d) => d === `${minutes} min`) ?? (Number.isInteger(minutes) ? `${minutes} min` : `${secondes} s`);
}
export const secondesDeDelaiCommande = (libelle: string): number | null => {
  const m = /^(\d+) min$/.exec(libelle);
  return m ? Number(m[1]) * 60 : null;
};

/** Les lieux où tournent les commandes, dans les mots du moteur ; un autre lieu du
 *  moteur (ses bacs à sable) s'affiche sous son nom. */
export const LIEUX: Readonly<Record<string, string>> = { local: "Local", docker: "Docker", ssh: "SSH" };
export const libelleLieu = (backend: string | null): string => (backend === null ? "" : (LIEUX[backend] ?? backend));
export const valeurLieu = (libelle: string): string | null =>
  Object.entries(LIEUX).find(([, l]) => l === libelle)?.[0] ?? null;

/** Les trois modes d'approbation du moteur, dans les mots du bureau d'origine. */
export const MODES: Readonly<Record<string, string>> = { manual: "Manual", smart: "Smart", off: "Off" };
