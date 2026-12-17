"use client";

// La page Skills (panneau réel, lot 3 : DESIGN-EPURE §33) : la source est
// branchée — le compte des skills se lit chez le moteur, à côté du titre, et
// ses états sont ceux de la lecture (refusée : « Réessayer » ; moteur éteint :
// une ligne). La grille, les fiches et leurs gestes sont l'écran du lot 4 :
// rien d'autre ne se dessine en attendant.

import type { RefObject } from "react";
import { entreeDe } from "@/components/settings/entrees";
import { EnTetePage } from "@/components/settings/page-entiere";
import { BandeauEtat, ErreurListe } from "@/components/settings/grille-commun";
import { pluriel } from "@/components/settings/providers-objets";
import type { SkillsApi } from "@/hooks/use-skills";

/** Le nom de l'entrée, que dit le titre. */
const LABEL = entreeDe("skills")?.label ?? "Skills";

/** Le bandeau du moteur éteint, pour les skills : sans lui, aucune liste. */
const BANDEAU_SKILLS = "Hermes est éteint — la liste des skills attend son retour.";

export function PageSkills({
  api,
  engineOn,
  onRetour,
  boutonRetour,
}: {
  api: SkillsApi;
  /** La gateway répond : sans elle, la liste ne se lit pas (bandeau). */
  engineOn: boolean;
  /** Ramène au chat : la page se referme. */
  onRetour: () => void;
  boutonRetour: RefObject<HTMLButtonElement | null>;
}) {
  const compte = api.loaded && !api.error ? pluriel(api.skills.length, "skill") : null;
  return (
    <>
      <EnTetePage
        boutonRetour={boutonRetour}
        surRetour={onRetour}
        libelle="Retour"
        titre={LABEL}
        aCoteDuTitre={
          compte ? (
            <span className="text-sm tabular-nums text-muted-foreground">{compte}</span>
          ) : null
        }
      />
      {api.error && (
        <div className="mt-4">
          <ErreurListe message="La liste des skills n'a pas pu être lue." surReessai={api.refresh} />
        </div>
      )}
      {!engineOn && (
        <div className="mt-4">
          <BandeauEtat>{BANDEAU_SKILLS}</BandeauEtat>
        </div>
      )}
    </>
  );
}
