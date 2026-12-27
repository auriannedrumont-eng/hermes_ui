"use client";

// La partielle « ajouts » du panneau réel (lot 4) : la grille de Skills passée à la bibliothèque
// (`src/app/parametres-apercu/`), alimentée par les listes et les gestes du service. L'entrée de
// données de Skills n'a encore aucun lien ni écran réel : elle reste vide (rapport, §9).
import { useMemo } from "react";
import type { EntreeDonnees } from "@/app/parametres-apercu/donnees-types";
import { useDonneesTransition } from "../transition/contexte";
import { GrilleSkillsReelle } from "./skills";
import { GrilleProvidersReelle } from "./providers";

/** La partielle : `Partial` du contrat de la bibliothèque, sans le menu (qui lui appartient). */
import type { SourcePartielle } from "../composer";
export type { SourcePartielle };

/** L'entrée Skills réelle : la grille est le contenu ; aucun lien de l'aperçu n'est encore bâti. */
const SKILLS: EntreeDonnees = { id: "skills", titre: "Skills", plis: [], ecrans: [], ecransNonDessines: {} };

/** L'entrée Providers réelle : la grille est le contenu ; aucun lien de l'aperçu n'est encore bâti. */
const PROVIDERS: EntreeDonnees = { id: "providers", titre: "Providers", plis: [], ecrans: [], ecransNonDessines: {} };

export function useSourceAjouts(): SourcePartielle {
  const donnees = useDonneesTransition();
  const entrees = useMemo(() => [SKILLS, PROVIDERS], []);
  return {
    entrees,
    grilles: { skills: GrilleSkillsReelle, providers: GrilleProvidersReelle },
    titreDeEntree: (id) => (id === "skills" ? "Skills" : id === "providers" ? "Providers" : ""),
    moteurEteint: (id) => (id === "skills" || id === "providers") && !donnees.engineGateway,
    moteurArrete: !donnees.engineGateway,
  };
}
