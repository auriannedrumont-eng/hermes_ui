"use client";
// La partielle réelle des six entrées de l'application (lot 3) : le contrat SourceParametres de
// l'aperçu, sans le menu — la coquille réelle garde le sien. Le hook se pose en tête d'un composant
// propriétaire ; il monte les hooks réels (état plat, catalogue, presets, inventaire du stockage) et
// rend les entrées construites d'après le modèle de l'aperçu, avec leurs vraies valeurs et leurs
// portes réelles. Tout ce qui se voit passe par la bibliothèque, importée — aucun composant de
// l'aperçu n'est recopié ici. Presets n'est plus une entrée du menu : il est l'écran « Presets » de
// Conversations › Models & prompts. Le rendu d'un écran (lignes, pied, garde de suppression) vit
// dans ecrans-application.tsx : ce module reste des données et des gestes.
import { useCallback, useEffect, useMemo, useState } from "react";
import { ouDefaut, onSettingsChanged, readClientSetting } from "@/lib/settings";
import type { ChatProfile } from "@/lib/profiles";
import { useChatProfiles } from "@/hooks/use-profiles";
import { isStorageCleanable, type ModelOption, type Project } from "@/lib/chat-types";
import type { EcranDonnee, EntreeDonnees } from "@/app/parametres-apercu/donnees-types";
import { ciblesDesEntrees } from "@/app/parametres-apercu/recherche-reglages";
import { ancresModifiees, ecartsDeLaPortee, regleursDesEntrees, remettreOrigine } from "@/app/parametres-apercu/ecarts-origine";
import type { EcranRendu, OutilsEntree } from "@/app/parametres-apercu/source";
import { ID, K } from "./cles-reelles";
import { corpsEcran, type GardePreset } from "./ecrans-application";
import { entreeApparence, entreeGeneral } from "./entree-apparence-general";
import { entreeConversations } from "./entree-conversations";
import { entreeDonnees } from "./entree-donnees";
import { entreeModes } from "./entree-modes";
import { useCatalogue } from "./catalogue-reel";
import { useEtatApplication } from "./etat-application";
import { supprimerPreset } from "./presets-reels";
import { useInventaireStockage } from "./stockage-reel";
import type { ContexteEntrees } from "./contexte";

/** Ce que la coquille réelle branche à la place de sa démonstration : tous les champs du contrat
 *  sauf le menu. */
import type { SourcePartielle } from "../composer";
export type { SourcePartielle };

export type OptionsSourceApplication = {
  /** Les dossiers et les modèles déjà lus par le composant propriétaire (useHermesChat) ; sans
   *  eux, le catalogue les lit lui-même au montage. */
  projets?: Project[];
  modeles?: ModelOption[];
};

export function useSourceApplication(opts: OptionsSourceApplication = {}): SourcePartielle {
  const { etat, charges, erreurs, refusDossier, relire } = useEtatApplication();
  const catalogue = useCatalogue(opts);
  const presets = useChatProfiles();
  const inventaire = useInventaireStockage();
  const [applique, setApplique] = useState<string | null>(() => ouDefaut(readClientSetting<string | null>(K.presetApplique), null));
  const [presetASupprimer, setPresetASupprimer] = useState<ChatProfile | null>(null);

  // Le preset appliqué suit le bus des réglages : un preset supprimé cesse d'être annoncé.
  useEffect(
    () =>
      onSettingsChanged(({ key, value }) => {
        if (key === K.presetApplique) setApplique(typeof value === "string" ? value : null);
      }),
    []
  );

  const entreesCtx = useMemo<ContexteEntrees>(
    () => ({
      lire: (cle) => etat.lire(cle),
      charges: { dossier: charges.dossier, projets: catalogue.charges.projets, consignes: charges.consignes, modeles: catalogue.charges.modeles, presets: presets.loaded },
      erreurs: { dossier: erreurs.dossier, projets: catalogue.erreurs.projets, consignes: erreurs.consignes, modeles: catalogue.erreurs.modeles, presets: presets.error },
      refusDossier,
      projets: catalogue.projets,
      modeles: catalogue.modeles,
      presets: presets.profiles,
      presetApplique: applique,
      demanderSuppressionPreset: setPresetASupprimer,
      relire,
    }),
    [etat, charges, erreurs, refusDossier, catalogue, presets, applique, relire]
  );

  const resumeInventaire = useMemo(() => {
    const entrees = inventaire.entrees;
    if (!entrees) return null;
    // Le poids que le nettoyage des versions dépassées libérerait : la même règle que la page
    // réelle (une version n'est nettoyable que si une plus récente existe et qu'elle n'est pas épinglée).
    const derniere = new Map<string, number>();
    for (const e of entrees) {
      const cle = `${e.conversationId}\u0000${e.key}`;
      derniere.set(cle, Math.max(derniere.get(cle) ?? 0, e.version));
    }
    const cleanable = entrees
      .filter((e) => isStorageCleanable(e, derniere.get(`${e.conversationId}\u0000${e.key}`) ?? e.version))
      .reduce((n, e) => n + e.size, 0);
    return {
      nb: entrees.length,
      octets: entrees.reduce((n, e) => n + e.size, 0),
      types: [...new Set(entrees.map((e) => e.kind))].sort(),
      cleanable,
    };
  }, [inventaire.entrees]);

  const entrees = useMemo<EntreeDonnees[]>(
    () => [entreeConversations(entreesCtx), entreeModes(entreesCtx), entreeApparence(), entreeGeneral(), entreeDonnees(resumeInventaire)],
    [entreesCtx, resumeInventaire]
  );

  const cherchables = useMemo(() => ciblesDesEntrees(entrees), [entrees]);
  const regleurs = useMemo(() => regleursDesEntrees(entrees), [entrees]);
  const titres = useMemo(() => {
    const plis = new Map<string, string>();
    const ecrans = new Map<string, string>();
    const titresEntrees = new Map<string, string>();
    for (const entree of entrees) {
      titresEntrees.set(entree.id, entree.titre);
      for (const pli of entree.plis) plis.set(pli.id, pli.titre);
      for (const ecran of entree.ecrans) ecrans.set(ecran.id, ecran.titre);
      for (const [id, titre] of Object.entries(entree.ecransNonDessines)) ecrans.set(id, titre);
    }
    return { plis, ecrans, titresEntrees };
  }, [entrees]);

  const ecranDe = useCallback(
    (id: string, outils: OutilsEntree): EcranRendu | undefined => {
      const ecran: EcranDonnee | undefined = entrees.flatMap((e) => e.ecrans).find((e) => e.id === id);
      // Un écran qui n'est pas à nous (Hermes, Tools & extensions) : « pas à moi ».
      if (!ecran) return undefined;
      const preset = presetASupprimer && ecran.id === `${ID.presets}:${presetASupprimer.id}` ? presetASupprimer : null;
      const garde: GardePreset | undefined = preset
        ? {
            preset,
            onFermer: () => setPresetASupprimer(null),
            onConfirmer: () => {
              setPresetASupprimer(null);
              void supprimerPreset(preset, presets.profiles, applique).then((resultat) => {
                outils.confirmer(resultat.note);
                if (resultat.ok) outils.ouvrir(ID.presets);
              });
            },
          }
        : undefined;
      return { titre: ecran.titre, corps: corpsEcran(ecran, outils, garde) };
    },
    [entrees, presetASupprimer, presets.profiles, applique]
  );

  const alerteDe = useCallback(
    (id: string) =>
      (id === "modes" && (erreurs.consignes || catalogue.erreurs.modeles)) ||
      (id === "conversations" && (erreurs.dossier || catalogue.erreurs.projets || catalogue.erreurs.modeles || refusDossier !== null || presets.error)) ||
      (id === "donnees" && inventaire.erreur !== null),
    [erreurs, catalogue.erreurs, refusDossier, presets.error, inventaire.erreur]
  );

  return {
    entrees,
    etat,
    cherchables,
    titreDeEntree: (id) => titres.titresEntrees.get(id) ?? "",
    titreDePli: (id) => titres.plis.get(id),
    titreDeEcran: (id) => titres.ecrans.get(id),
    alerteDe,
    alerteHermes: false,
    moteurEteint: () => false,
    moteurArrete: false,
    ecranDe,
    ecarts: (entree, ecran) => ecartsDeLaPortee(cherchables, ancresModifiees(regleurs, etat, []), entree, ecran),
    // Aucun de nos écarts ne vit hors des données : le crochet hors-ligne de la bibliothèque ne
    // reçoit jamais d'entrée ici (elle ne nomme que l'entrée Hermes).
    remettreOrigine: (ecarts) => remettreOrigine(ecarts, regleurs, etat, { entree: "", remettre: () => undefined }),
    surEnregistrement: () => relire(),
  };
}
