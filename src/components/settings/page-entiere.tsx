"use client";

// La page entière des Paramètres (DESIGN-EPURE §30–§33) : le contenu d'une
// entrée en page entière. Lot 1 : la coquille — « ‹ Retour » ramène au chat.
// Lot 2 : la page a ses écrans À ELLE (la fiche d'un objet, « Upload ») :
// « ‹ Providers » remonte d'un cran à la grille avant de ramener au chat,
// Échap fait pareil, et la note du pied dit ce qu'un geste vient de faire.
// Lot 3 : la page Skills lit sa source chez le moteur (le compte des skills).
import { ChevronLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { SectionId, SectionIdPage } from "@/components/settings/entrees";
import { PageProviders } from "@/components/settings/providers-page";
import { PageSkills } from "@/components/settings/skills-page";
import type { ProvidersApi } from "@/hooks/use-providers";
import type { SkillsApi } from "@/hooks/use-skills";

/** La navigation DANS une page entière : un écran à la fois remplace la
 *  grille ; son retour lui rend le focus à sa porte. */
export type NavigationPage = {
  /** L'écran ouvert (fiche d'un objet, « Upload ») ; null = la grille de l'entrée. */
  ecran: string | null;
  /** Ouvre un écran : la grille se referme dessus ; l'écran s'ouvre en racine
   *  (le retour mène à la grille, jamais à l'écran d'où l'on vient). */
  ouvrir: (id: string) => void;
  /** Referme l'écran ouvert. La note appartient à la vue : elle s'efface. */
  retour: () => void;
  /** Échap : referme d'abord la liste de la loupe (le dialogue reste) ;
   *  remonte d'un cran quand un écran est ouvert ; sinon le dialogue se
   *  ferme (Radix), comme « ‹ Retour ». */
  surEscape: (e: KeyboardEvent) => void;
  /** La note du bas du pied : ce qu'un geste vient de faire ; s'efface seule. */
  note: string | null;
  dire: (message: string) => void;
};

export function useNavigationPage(section: SectionId): NavigationPage {
  const [ecran, setEcran] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  /** La porte qui a ouvert l'écran : le retour lui rend le focus. */
  const prochainFocus = useRef<string | null>(null);

  // Un changement d'entrée referme l'écran et efface la note : l'état vit
  // dans le panneau, qui ne se démonte pas (motif « adjust state on prop
  // change » — jamais un setState dans un effet).
  const [dejaSection, setDejaSection] = useState(section);
  if (section !== dejaSection) {
    setDejaSection(section);
    setEcran(null);
    setNote(null);
  }

  useEffect(() => {
    if (!note) return;
    const minuteur = setTimeout(() => setNote(null), 6000);
    return () => clearTimeout(minuteur);
  }, [note]);

  useEffect(() => {
    if (ecran || !prochainFocus.current) return;
    const cible = prochainFocus.current;
    prochainFocus.current = null;
    document.getElementById(`porte-${cible}`)?.focus();
  }, [ecran]);

  const ouvrir = useCallback((id: string) => {
    prochainFocus.current = id;
    setNote(null);
    setEcran(id);
  }, []);
  const retour = useCallback(() => {
    setNote(null);
    setEcran(null);
  }, []);
  const dire = useCallback((message: string) => setNote(message), []);
  const surEscape = useCallback(
    (e: KeyboardEvent) => escapeDuDialogue(e, ecran, retour),
    [ecran, retour]
  );
  return { ecran, ouvrir, retour, surEscape, note, dire };
}

/** Échap pour le dialogue : la liste de la loupe d'abord (le dialogue reste ;
 *  Radix écoute Échap au document, avant React — la liste se reconnaît au
 *  DOM, et le champ l'efface de son côté), puis le cran d'un écran ouvert. */
function escapeDuDialogue(e: KeyboardEvent, ecran: string | null, retour: () => void) {
  if (document.getElementById("loupe-reglages")) return e.preventDefault();
  if (!ecran) return;
  e.preventDefault();
  retour();
}

/** L'en-tête d'une page : le retour (« ‹ Retour » au chat, « ‹ Providers » à
 *  la grille), le titre, puis ce qui va à côté du titre. */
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

export function PageEntiere({
  section,
  api,
  skills,
  engineOn,
  nav,
  onRetour,
}: {
  section: SectionIdPage;
  api: ProvidersApi;
  /** La liste des skills, lue chez le moteur (lot 3). */
  skills: SkillsApi;
  /** La gateway répond : sans elle, les tests de clé attendent (bandeau). */
  engineOn: boolean;
  nav: NavigationPage;
  /** Ramène au chat : la page se referme. */
  onRetour: () => void;
}) {
  const boutonRetour = useRef<HTMLButtonElement>(null);
  // Un écran ouvert prend le focus ; en revenant, le rend à sa porte.
  useEffect(() => {
    if (nav.ecran) boutonRetour.current?.focus();
  }, [nav.ecran]);

  if (section === "providers") {
    return (
      <PageProviders
        api={api}
        engineOn={engineOn}
        nav={nav}
        onRetour={onRetour}
        boutonRetour={boutonRetour}
      />
    );
  }
  return (
    <PageSkills
      api={skills}
      engineOn={engineOn}
      nav={nav}
      onRetour={onRetour}
      boutonRetour={boutonRetour}
    />
  );
}
