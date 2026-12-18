"use client";

// La page Skills (panneau réel, lot 3 : DESIGN-EPURE §33 ; lot 4, l'écran :
// §34) : elle s'ouvre sur sa GRILLE — recherche, compte, « Upload », pastilles
// « Afficher », menu « Sujet », tuiles par maison — et les autres écrans
// (« Créer un skill », « Mises à jour », « Maintenance », « Sources »,
// « Avancé », la fiche d'un skill, la fiche d'un skill du catalogue) vivent
// derrière des portes : la ligne de liens à droite du titre, les tuiles, les
// lignes du catalogue. Chaque écran remplace la grille ; « ‹ Skills » (ou Échap)
// revient et rend le focus à sa porte. La vue de la grille (filtres, plis,
// limites) vit ici : ouvrir une fiche puis revenir la rend telle quelle.

import { Fragment, useCallback, useState, type RefObject } from "react";
import { entreeDe } from "@/components/settings/entrees";
import { EnTetePage, type NavigationPage } from "@/components/settings/page-entiere";
import { GrilleSkills } from "@/components/settings/skills-grille";
import { FicheSkill } from "@/components/settings/skills-fiche";
import { FicheCatalogue, UploadSkills } from "@/components/settings/skills-upload";
import { Avance, CreerSkill, Maintenance, MisesAJour, Sources } from "@/components/settings/skills-ecrans";
import {
  ID_AVANCE,
  ID_CREER,
  ID_MAINTENANCE,
  ID_MISES_A_JOUR,
  ID_SOURCES,
  ID_UPLOAD,
  LIENS_ECRANS,
  VUE_GRILLE_DEPART,
  sujetsDe,
  titreEcran,
  type Sujet,
  type VueGrille,
} from "@/components/settings/skills-objets";
import type { SkillsApi } from "@/hooks/use-skills";

/** Le nom de l'entrée, que dit le « ‹ » d'un écran ouvert. */
const LABEL = entreeDe("skills")?.label ?? "Skills";

/** La ligne du titre : les écrans autour de la grille, chacun une porte (son
 *  id est `porte-<écran>` : le retour lui rend le focus). */
function LiensEcrans({ nav }: { nav: NavigationPage }) {
  return (
    <nav aria-label="Other screens for Skills" className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
      {LIENS_ECRANS.map((lien, i) => (
        <Fragment key={lien.id}>
          {i > 0 && (
            <span aria-hidden="true" className="hidden text-muted-foreground sm:inline">
              ·
            </span>
          )}
          <button
            type="button"
            id={`porte-${lien.id}`}
            onClick={() => nav.ouvrir(lien.id)}
            className="cursor-pointer text-hermes-text underline-offset-4 hover:underline"
          >
            {lien.nom}
          </button>
        </Fragment>
      ))}
    </nav>
  );
}

/** L'écran ouvert dans la page, depuis son identifiant de porte. */
function EcranSkills({
  id,
  api,
  engineOn,
  nav,
  sujets,
}: {
  id: string;
  api: SkillsApi;
  engineOn: boolean;
  nav: NavigationPage;
  sujets: Sujet[];
}) {
  if (id === ID_UPLOAD) return <UploadSkills api={api} nav={nav} />;
  if (id === ID_CREER) return <CreerSkill api={api} nav={nav} dire={nav.dire} sujets={sujets} />;
  if (id === ID_MISES_A_JOUR) return <MisesAJour api={api} />;
  if (id === ID_MAINTENANCE) return <Maintenance api={api} dire={nav.dire} engineOn={engineOn} />;
  if (id === ID_SOURCES) return <Sources api={api} />;
  if (id === ID_AVANCE) return <Avance api={api} dire={nav.dire} />;
  if (id.startsWith("skills:catalogue:")) {
    return (
      <FicheCatalogue
        identifiant={id.slice("skills:catalogue:".length)}
        api={api}
        nav={nav}
        dire={nav.dire}
      />
    );
  }
  const skill = api.skills.find((s) => s.name === id.slice("skills:fiche:".length));
  if (!skill) return null;
  return <FicheSkill skill={skill} api={api} engineOn={engineOn} dire={nav.dire} retour={nav.retour} />;
}

export function PageSkills({
  api,
  engineOn,
  nav,
  onRetour,
  boutonRetour,
}: {
  api: SkillsApi;
  /** La gateway répond : sans elle, la liste ne se lit pas (bandeau). */
  engineOn: boolean;
  nav: NavigationPage;
  /** Ramène au chat : la page se referme. */
  onRetour: () => void;
  boutonRetour: RefObject<HTMLButtonElement | null>;
}) {
  const [vue, setVue] = useState<VueGrille>(VUE_GRILLE_DEPART);
  const surVue = useCallback(
    (patch: Partial<VueGrille>) => setVue((v) => ({ ...v, ...patch })),
    []
  );
  const etat = { skills: api.skills, apercus: api.apercus };
  const ecran = nav.ecran && titreEcran(nav.ecran, etat) ? nav.ecran : null;
  if (ecran) {
    return (
      <>
        <EnTetePage
          boutonRetour={boutonRetour}
          surRetour={nav.retour}
          libelle={LABEL}
          titre={titreEcran(ecran, etat) ?? undefined}
        />
        <div className="mt-4 [&>*:first-child]:mt-0">
          <EcranSkills id={ecran} api={api} engineOn={engineOn} nav={nav} sujets={sujetsDe(api.skills)} />
        </div>
      </>
    );
  }
  return (
    <>
      <EnTetePage
        boutonRetour={boutonRetour}
        surRetour={onRetour}
        libelle="Back"
        titre={LABEL}
        aCoteDuTitre={<LiensEcrans nav={nav} />}
      />
      <div className="mt-4">
        <GrilleSkills api={api} engineOn={engineOn} vue={vue} surVue={surVue} nav={nav} />
      </div>
    </>
  );
}
