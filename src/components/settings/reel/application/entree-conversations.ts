// L'entrée « Conversations » réelle (06 §1.1) : trois plis gardent une porte — le dossier de
// travail (hermes.conversations.defaultProject, les dossiers réels), le mode des nouvelles
// conversations (hermes.modes.defaultMode), et « Models & prompts » avec ses écrans : les modèles
// favoris (hermes.models.favorites) et les presets (hermes.profiles), qui quittent le menu du rail.
// Les plis de l'aperçu sans donnée réelle (barre d'envoi, voix, pendant un tour, historique,
// documents, statistiques) sont retirés de l'aperçu (règle du lot 6) ; la bibliothèque de prompts
// est un renvoi vers Hermes › Instructions, où elle vit réellement.
import type { ChatProfile } from "@/lib/profiles";
import { profileSummary } from "@/lib/profiles";
import { CONVERSATION_MODES, resolveMode } from "@/lib/modes";
import type { EcranDonnee, EntreeDonnees, LigneEcran } from "@/app/parametres-apercu/donnees-types";
import {
  AUCUN_DOSSIER,
  ID,
  K,
  LIBELLE_AUCUN_DOSSIER,
  LIBELLE_MODE,
  ORIGINE,
  VUE,
  cleFavori,
  idFichePreset,
  lireFavoris,
  plural,
} from "./cles-reelles";
import { type ContexteEntrees } from "./contexte";
import { appliquerPreset, creerPreset, dupliquerPreset, resumeCourant } from "./presets-reels";

/** Les notes du dossier, de la vraie page (conversations-section.tsx). */
export const NOTES_DOSSIER = {
  muet: "The service didn't respond (8 s).",
  aucun: "Create a folder in the sidebar to start a first conversation.",
  vide: "Until a folder is chosen, the first conversation is blocked.",
} as const;

const NON_CHARGE = "Loading presets…";
const PRESETS_INTRO = "Complete presets — model, effort, permissions, web search — applied in one click.";
const PRESETS_MUET =
  "The service didn't respond — the preset list isn't loaded. Changes are blocked so nothing gets overwritten; they unlock as soon as the connection is back.";
const PRESETS_VIDE = 'No presets — set up the chat the way you like, then "Create a preset" to keep it at hand.';

const libelleDossier = (id: unknown, projets: { id: string; name: string }[]) =>
  typeof id === "string" && id && id !== AUCUN_DOSSIER ? (projets.find((p) => p.id === id)?.name ?? id) : LIBELLE_AUCUN_DOSSIER;

/** La note sous « Folder location » : un refus d'écriture, un service muet, aucun dossier, ou
 *  l'absence de choix — dans cet ordre, comme la vraie page. */
function noteDuDossier(c: ContexteEntrees): string | undefined {
  if (c.refusDossier) return c.refusDossier;
  if (c.erreurs.dossier || c.erreurs.projets) return NOTES_DOSSIER.muet;
  if (c.charges.projets && c.projets.length === 0) return c.charges.dossier ? NOTES_DOSSIER.aucun : undefined;
  if (c.lire(K.dossier) === AUCUN_DOSSIER) return NOTES_DOSSIER.vide;
  return undefined;
}

/** L'annonce du pli « Models & prompts » : le compte des favoris et celui des presets. */
const annoncePresets = (c: ContexteEntrees) =>
  !c.charges.presets ? NON_CHARGE : c.erreurs.presets ? "Not loaded" : c.presets.length === 0 ? "None" : plural(c.presets.length, "preset");

/** Le nombre de modèles montrés d'abord dans « Favorite models » : les six rangées de l'aperçu. */
const FAVORIS_VISIBLES = 6;

function ecranFavoris(c: ContexteEntrees): EcranDonnee {
  // Le catalogue réel a 139 modèles au relevé (c7-2d) : la liste montre d'abord les six premiers
  // (même dessin que l'aperçu, même hauteur de volet), puis « Show all » la déplie tout entière —
  // aucun modèle n'est caché sans recours.
  const lignes: LigneEcran[] = !c.charges.modeles
    ? [{ kind: "valeur", nom: "Models", valeur: "Loading models…", formulaire: true }]
    : c.modeles.length === 0
      ? [{ kind: "valeur", nom: "Models", valeur: "None", formulaire: true }]
      : [
          ...c.modeles.map((m, rang) => ({
            kind: "interrupteur" as const,
            nom: m.label,
            cle: cleFavori(m.id),
            valeur: false,
            origine: ORIGINE.favori,
            si: (etat: { lire(cle: string): unknown }) => rang < FAVORIS_VISIBLES || etat.lire(VUE.favorisTout) === true,
          })),
          {
            kind: "bouton",
            nom: "All models",
            libelle: `Show all ${c.modeles.length} models`,
            action: (etat) => etat.changer(VUE.favorisTout, true),
            si: (etat) => etat.lire(VUE.favorisTout) !== true,
          },
          {
            kind: "bouton",
            nom: "All models",
            libelle: "Show fewer",
            action: (etat) => etat.changer(VUE.favorisTout, false),
            si: (etat) => etat.lire(VUE.favorisTout) === true,
          },
        ];
  return {
    id: ID.favoris,
    titre: "Favorite models",
    groupes: [{ libelle: "Pinned at the top of the picker", lignes }],
  };
}

function ecranPresets(c: ContexteEntrees): EcranDonnee {
  const lignes: LigneEcran[] = !c.charges.presets
    ? [{ kind: "valeur", nom: "Presets", valeur: NON_CHARGE, formulaire: true }]
    : c.erreurs.presets
      ? [{ kind: "valeur", nom: "Presets", valeur: "Not loaded", exception: "erreur", formulaire: true }]
      : c.presets.length === 0
        ? [{ kind: "valeur", nom: "Presets", valeur: "None", formulaire: true }]
        : c.presets.map((p) => ({
            kind: "porte",
            nom: p.name,
            valeur: () => (c.presetApplique === p.id ? `Applied · ${profileSummary(p)}` : profileSummary(p)),
            ecran: idFichePreset(p.id),
          }));
  const prets = c.charges.presets && !c.erreurs.presets;
  return {
    id: ID.presets,
    titre: "Presets",
    note: c.erreurs.presets ? PRESETS_MUET : c.presets.length === 0 && prets ? PRESETS_VIDE : PRESETS_INTRO,
    groupes: [{ lignes }],
    pied: [{ libelle: "Create a preset", variante: "plein", ouvre: ID.presetNouveau, si: () => prets }],
  };
}

function ecranNouveauPreset(c: ContexteEntrees): EcranDonnee {
  return {
    id: ID.presetNouveau,
    titre: "Create a preset",
    note: '"Create" captures the current settings; "Apply" puts them back instantly.',
    groupes: [
      {
        lignes: [
          { kind: "texte", nom: "Name", cle: VUE.nomPreset, valeur: "", placement: "Preset name", max: 60, formulaire: true },
          { kind: "valeur", nom: "Will be captured", valeur: resumeCourant(), formulaire: true },
        ],
      },
    ],
    pied: [
      { libelle: "Cancel", variante: "contour", ouvre: ID.presets },
      {
        libelle: "Create",
        variante: "plein",
        ouvre: ID.presets,
        refus: (etat) => (((etat.lire(VUE.nomPreset) as string | undefined) ?? "").trim() ? null : "A name is required."),
        action: async (etat, _ecran, outils) => {
          const resultat = await creerPreset(String(etat.lire(VUE.nomPreset) ?? ""), c.presets);
          outils?.confirmer(resultat.note);
          if (resultat.ok) etat.changer(VUE.nomPreset, "");
        },
      },
    ],
  };
}

/** La fiche d'un preset : appliquer (le bus des réglages client), dupliquer, supprimer (dialogue
 *  de confirmation chez le propriétaire de l'état). */
function ecranFichePreset(c: ContexteEntrees, p: ChatProfile): EcranDonnee {
  const applique = c.presetApplique === p.id;
  return {
    id: idFichePreset(p.id),
    titre: p.name,
    resume: profileSummary(p),
    groupes: [
      {
        lignes: [
          {
            kind: "bouton",
            nom: applique ? "Applied — takes effect on the next turn" : "Not applied",
            libelle: "Apply",
            action: (_etat, outils) => outils?.confirmer(appliquerPreset(p).note),
          },
          {
            kind: "bouton",
            nom: "Duplicate",
            libelle: "Duplicate",
            action: async (_etat, outils) => outils?.confirmer((await dupliquerPreset(p, c.presets)).note),
          },
          {
            kind: "bouton",
            nom: "Delete",
            libelle: "Delete",
            action: () => c.demanderSuppressionPreset(p),
          },
        ],
      },
    ],
  };
}

export function entreeConversations(c: ContexteEntrees): EntreeDonnees {
  return {
    id: "conversations",
    titre: "Conversations",
    plis: [
      {
        id: ID.dossierDeTravail,
        titre: "Working folder",
        valeur: (etat) => libelleDossier(etat.lire(K.dossier), c.projets),
        groupes: [
          {
            lignes: [
              {
                kind: "choix",
                nom: "Folder location",
                cle: K.dossier,
                valeur: AUCUN_DOSSIER,
                options: [{ valeur: AUCUN_DOSSIER, libelle: LIBELLE_AUCUN_DOSSIER }, ...c.projets.map((p) => ({ valeur: p.id, libelle: p.name }))],
                placement: c.charges.dossier ? LIBELLE_AUCUN_DOSSIER : "…",
                origine: AUCUN_DOSSIER,
                note: noteDuDossier(c),
              },
            ],
          },
        ],
      },
      {
        id: ID.nouvellesConversations,
        titre: "New conversations",
        valeur: (etat) => LIBELLE_MODE[resolveMode(etat.lire(K.modeDefaut))],
        groupes: [
          {
            lignes: [
              {
                kind: "choix",
                nom: "Mode for new conversations",
                cle: K.modeDefaut,
                valeur: ORIGINE.modeDefaut,
                options: CONVERSATION_MODES.map((m) => ({ valeur: m, libelle: LIBELLE_MODE[m] })),
                origine: ORIGINE.modeDefaut,
              },
            ],
          },
        ],
      },
      {
        id: ID.modelesEtPrompts,
        titre: "Models & prompts",
        valeur: (etat) => `${plural(lireFavoris(etat.lire(K.favoris)).length, "favorite")} · ${annoncePresets(c)}`,
        groupes: [
          {
            lignes: [
              { kind: "porte", nom: "Favorite models", ecran: ID.favoris, valeur: (etat) => plural(lireFavoris(etat.lire(K.favoris)).length, "pinned") },
              // La bibliothèque de prompts vit dans Hermes › Instructions : la ligne y renvoie (06 §7.2).
              { kind: "renvoi", nom: "Prompt library", cible: "Hermes › Instructions", entree: "hermes", ancre: "pli-hermes:instructions" },
              { kind: "porte", nom: "Presets", ecran: ID.presets, valeur: () => annoncePresets(c) },
            ],
          },
        ],
      },
    ],
    ecrans: [ecranFavoris(c), ecranPresets(c), ecranNouveauPreset(c), ...c.presets.map((p) => ecranFichePreset(c, p))],
    // Les écrans de l'aperçu sans porte réelle (bibliothèque de prompts, historique, documents,
    // statistiques, chiffres d'usage) sont retirés de l'aperçu : il n'y a plus d'écran à déclarer.
    ecransNonDessines: {},
  };
}
