// Ce que les bâtisseurs d'entrées reçoivent de l'état réel (useEtatApplication, useCatalogue,
// useChatProfiles) : de quoi dessiner chaque ligne avec sa vraie valeur, son vrai état de lecture
// et ses vraies options — sans exemple. Aucune ligne ne se dessine sans porte réelle (06 §3).
import type { ChatProfile } from "@/lib/profiles";
import type { ModelOption, Project } from "@/lib/chat-types";
import { valeurDOption, type LigneDonnee, type OptionChoix } from "@/app/parametres-apercu/donnees-types";
import { MAX_MODE_PROMPT_CHARS } from "@/lib/modes";
import { K, LIBELLE_MAIN, MAIN, ORIGINE, cleConsigne } from "./cles-reelles";

export type ContexteEntrees = {
  /** La lecture du moment (clé → valeur) ; `lire` résout aussi les sous-clés des JSON. */
  lire: (cle: string) => unknown;
  charges: { dossier: boolean; projets: boolean; consignes: boolean; modeles: boolean; presets: boolean };
  erreurs: { dossier: boolean; projets: boolean; consignes: boolean; modeles: boolean; presets: boolean };
  refusDossier: string | null;
  projets: Project[];
  modeles: ModelOption[];
  presets: ChatProfile[];
  presetApplique: string | null;
  /** La suppression d'un preset demande sa confirmation : le propriétaire ouvre le dialogue. */
  demanderSuppressionPreset: (p: ChatProfile) => void;
  /** Relit tout : le « Try again » d'un bandeau d'erreur de lecture. */
  relire: () => void;
};

// ── Les modèles ──────────────────────────────────────────────────────────

/** Les modèles du service pour un menu de voix — l'id pour l'état, le libellé pour l'écran ;
 *  « Main model » d'abord, comme le vrai volet. Une liste non reçue ne propose que « Main model ». */
export function optionsModeles(modeles: ModelOption[]): OptionChoix[] {
  return [{ valeur: MAIN, libelle: LIBELLE_MAIN }, ...modeles.map((m) => ({ valeur: m.id, libelle: m.label }))];
}

/** Une voix de Compare ne prend pas le modèle de l'autre (la règle de l'aperçu ; le vrai volet ne
 *  la vérifie pas — elle vit ici). « Main model » reste toujours offert : deux voix au défaut
 *  pointent le même modèle, et un menu dont la valeur n'est plus une option n'affiche rien. */
export const optionsVoixCompare =
  (modeles: ModelOption[], cleAutre: string) =>
  (etat: { lire(cle: string): unknown }): OptionChoix[] => {
    const autre = (etat.lire(cleAutre) as string | undefined) ?? MAIN;
    return optionsModeles(modeles).filter((o) => valeurDOption(o) === MAIN || valeurDOption(o) !== autre);
  };

// ── Les consignes ────────────────────────────────────────────────────────

export const NON_CHARGE = "Loading instructions…";
export const NON_ENREGISTRE = "Instructions not saved — the service didn't respond (8 s). Any new change sends everything again.";

type LigneTexte = Extract<LigneDonnee, { kind: "texte" }>;

/** Une consigne : sa sous-clé serveur pour clé, bornée à 4 000 caractères avec son compte et son
 *  « Reset » (le défaut de lib/modes pour origine). Cachée tant que la table n'est pas lue — une
 *  valeur d'exemple ne se montre jamais ; le bâtisseur dessine alors « Loading instructions… ». */
export function ligneConsigne(sousCle: string, nom: string, extra: Partial<LigneTexte> = {}): LigneTexte {
  return {
    kind: "texte",
    nom,
    cle: cleConsigne(sousCle),
    valeur: "",
    lignes: 3,
    max: MAX_MODE_PROMPT_CHARS,
    reset: true,
    origine: ORIGINE.consigne(sousCle),
    ...extra,
  };
}

/** La ligne d'attente d'une consigne, quand la table serveur n'est pas encore arrivée. */
export function ligneAttenteConsigne(nom: string): LigneDonnee {
  return { kind: "valeur", nom, valeur: NON_CHARGE, formulaire: true };
}

/** La table des consignes n'a pas répondu : la ligne le dit, et « Try again » relit tout. */
export const NON_LU = "Not loaded — the service didn't respond (8 s).";

export function lignesConsignes(c: ContexteEntrees, items: { sousCle: string; nom: string; extra?: Partial<LigneTexte> }[]): LigneDonnee[] {
  if (c.charges.consignes) return items.map((i) => ligneConsigne(i.sousCle, i.nom, i.extra));
  if (c.erreurs.consignes) {
    return [
      { kind: "valeur", nom: items[0].nom, valeur: NON_LU, exception: "erreur", formulaire: true },
      { kind: "bouton", nom: "Instructions", libelle: "Try again", action: () => c.relire() },
    ];
  }
  return [ligneAttenteConsigne(items[0].nom)];
}

/** Le mot d'une valeur de modèle : le libellé connu, sinon l'id — honnête. */
export const libelleModele = (id: string | undefined, modeles: ModelOption[]) =>
  !id || id === MAIN ? LIBELLE_MAIN : (modeles.find((m) => m.id === id)?.label ?? id);

/** La clé des favoris, pour lire leur compte aux lignes qui l'annoncent. */
export const CLE_FAVORIS = K.favoris;
