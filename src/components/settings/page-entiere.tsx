"use client";

// La navigation DANS les anciennes pages Skills et Providers, pendant la transition du panneau réel
// (lot 1b) : la coquille de l'aperçu est montée (reel/source-reelle.tsx), le contenu des deux pages
// reste ancien (skills-page.tsx, providers-page.tsx) et garde ses écrans À LUI — la fiche d'un objet,
// « Upload ». Un écran à la fois remplace la grille ; « ‹ Skills » ou Échap remonte d'un cran
// (settings-panel.tsx garde le dialogue ouvert), le focus revient à sa porte. La note d'un geste se
// dit en bas du volet par la bibliothèque (`dire`), qui l'efface seule. Les lots suivants remplacent
// ces pages par les explorateurs de l'aperçu : ce fichier part avec elles.
import { ChevronLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/** La navigation DANS une ancienne page : un écran à la fois remplace la grille ; son retour lui
 *  rend le focus à sa porte. */
export type NavigationPage = {
  /** L'écran ouvert (fiche d'un objet, « Upload ») ; null = la grille de l'entrée. */
  ecran: string | null;
  /** Ouvre un écran : la grille se referme dessus ; l'écran s'ouvre en racine
   *  (le retour mène à la grille, jamais à l'écran d'où l'on vient). */
  ouvrir: (id: string) => void;
  /** Referme l'écran ouvert. */
  retour: () => void;
  /** Dit ce qu'un geste vient de faire, en bas du volet. */
  dire: (message: string) => void;
};

export function useNavigationPage(dire: (message: string) => void): NavigationPage {
  const [ecran, setEcran] = useState<string | null>(null);
  /** La porte qui a ouvert l'écran : le retour lui rend le focus. */
  const prochainFocus = useRef<string | null>(null);

  // Quitter une page referme son écran : l'état vit dans le panneau, qui ne se démonte pas — la page
  // le referme en se démontant (reel/ajouts — les grilles Skills et Providers).
  useEffect(() => {
    if (ecran || !prochainFocus.current) return;
    const cible = prochainFocus.current;
    prochainFocus.current = null;
    document.getElementById(`porte-${cible}`)?.focus();
  }, [ecran]);

  const ouvrir = useCallback((id: string) => {
    prochainFocus.current = id;
    setEcran(id);
  }, []);
  const retour = useCallback(() => setEcran(null), []);
  return { ecran, ouvrir, retour, dire };
}

/** L'en-tête d'une page : le retour (« ‹ Skills » à la grille), le titre, puis ce qui va à côté du titre. */
export function EnTetePage({
  boutonRetour,
  surRetour,
  libelle,
  titre,
  aCoteDuTitre,
}: {
  boutonRetour: RefObject<HTMLButtonElement | null>;
  surRetour: () => void;
  libelle: string;
  titre: string | undefined;
  aCoteDuTitre?: ReactNode;
}) {
  return (
    <>
      <button
        ref={boutonRetour}
        type="button"
        onClick={surRetour}
        className="-ml-2 mb-3 inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted/60"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        {libelle}
      </button>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
        <h1 className="text-[19px] font-bold tracking-tight">{titre}</h1>
        {aCoteDuTitre}
      </div>
    </>
  );
}
