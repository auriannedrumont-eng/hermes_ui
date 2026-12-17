"use client";

// Ce que les grilles et les fiches du panneau réel partagent (DESIGN-EPURE
// §32) : l'en-tête collant, le filtre en pastille, les tuiles en sections,
// les états d'une liste — attente, erreur, moteur éteint — et la ligne de
// réglage. Corps de l'aperçu (explorateur-skills.tsx), à la mise en page du
// vrai panneau : la colonne de contenu porte 20 px de marge (34 px à partir
// de 1100 px), et l'en-tête d'une grille prend toute la largeur, marges
// comprises. La grille de Skills (lot 4) y ajoutera ses maisons repliables
// et sa limite de tuiles.

import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const ETIQUETTE = "text-[12.5px] font-medium uppercase tracking-wide text-muted-foreground";

/** L'exception, et elle seule, a une couleur (DESIGN-EPURE E5). */
export type Exception = "erreur" | "action";

/** La ligne de réglage (DESIGN-EPURE §9) : un nom à gauche, UNE chose à droite,
 *  un filet entre deux lignes ; une section de fiche : son étiquette, un filet
 *  au-dessus. Servent aux fiches et aux formulaires d'ajout. */
export const CORPS_LIGNE = "flex min-h-11 items-center gap-3 py-1.5 text-sm";
export const FILET_LIGNE =
  "relative -mx-2 px-2 first:before:hidden before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border";

export function Ligne({ nom, children }: { nom: string; children: ReactNode }) {
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
      <span className="min-w-0 flex-1 truncate">{nom}</span>
      {children}
    </li>
  );
}

export function Section({ libelle, children }: { libelle: string; children: ReactNode }) {
  return (
    <div className="mt-6 border-t border-border pt-5">
      <p className={ETIQUETTE}>{libelle}</p>
      {children}
    </div>
  );
}

/** La recherche ignore la casse et les accents. */
export const normaliser = (texte: string) =>
  texte.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

/** Un geste qui efface se demande sur place : la question, puis « Annuler » et le geste. */
export function Confirmation({
  message,
  libelle,
  surAnnulation,
  surConfirmation,
}: {
  message: string;
  libelle: string;
  surAnnulation: () => void;
  surConfirmation: () => void;
}) {
  return (
    <>
      <span className="min-w-0 flex-1 text-[12.5px]">{message}</span>
      <Button variant="outline" size="sm" onClick={surAnnulation}>
        Annuler
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={surConfirmation}
      >
        {libelle}
      </Button>
    </>
  );
}

/** Un refus sous un champ : le mot de l'exception, dans sa couleur. */
export function Refus({ texte }: { texte: string }) {
  return <li className="-mx-2 px-2 text-[12.5px] text-destructive">{texte}</li>;
}

/** Un filtre en pastille : un nom, son volume ; celui en cours prend la teinte de la marque. */
export function Filtre({
  nom,
  compte,
  enCours,
  surChoix,
}: {
  nom: string;
  compte: number;
  enCours: boolean;
  surChoix: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={enCours}
      onClick={surChoix}
      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
        enCours
          ? "border-hermes-strong/40 bg-hermes-soft text-foreground"
          : "border-border text-muted-foreground hover:bg-foreground/5"
      }`}
    >
      {nom}
      <span className="ml-1.5 tabular-nums text-muted-foreground">{compte}</span>
    </button>
  );
}

/** L'en-tête d'une grille — recherche, compte, « Upload », filtres — reste en
 *  haut de la zone qui défile pendant que les tuiles défilent (DESIGN-EPURE
 *  §24). Il prend toute la largeur de la colonne, marges intérieures
 *  comprises : les marges négatives sont celles de la zone (`px-5`, puis
 *  `px-[34px]` à partir de 1100 px) ; `-mt-4` reprend la marge du bloc qui
 *  le porte, `pt-4` la rend en dedans. */
export function EnTeteGrille({ children }: { children: ReactNode }) {
  return (
    <div className="sticky top-0 z-10 -mx-5 -mt-4 border-b border-border bg-card px-5 pt-4 pb-3 min-[1100px]:-mx-[34px] min-[1100px]:px-[34px]">
      {children}
    </div>
  );
}

/** Le squelette d'une grille qui attend : des tuiles grises dans ses colonnes —
 *  l'attente est un squelette dans la liste, jamais un spinner central. */
export function GrilleSquelette({ nombre = 8 }: { nombre?: number }) {
  return (
    <div aria-hidden="true" className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
      {Array.from({ length: nombre }, (_, i) => (
        <Skeleton key={i} className="h-[76px] rounded-lg" />
      ))}
    </div>
  );
}

/** Le bandeau du moteur éteint : une ligne, sans action — l'application
 *  relance le moteur elle-même, et son état se lit au pied. */
export const BANDEAU_MOTEUR = "Hermes est éteint — le test des clés attend son retour.";

export function BandeauEtat({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mb-4 text-[12.5px] text-muted-foreground">
      {children}
    </p>
  );
}

/** L'erreur d'une liste : une alerte au-dessus, la liste reste lisible (elle
 *  ne se vide jamais), et « Réessayer » relance la lecture. */
export function ErreurListe({ message, surReessai }: { message: string; surReessai: () => void }) {
  return (
    <Alert variant="destructive" className="mb-4">
      <AlertDescription>
        <p>{message}</p>
        <Button variant="outline" size="sm" className="mt-1" onClick={surReessai}>
          Réessayer
        </Button>
      </AlertDescription>
    </Alert>
  );
}

/** Une section de la grille : sa maison, puis ses tuiles en colonnes
 *  automatiques. Une seule maison à l'écran (une pastille) : pas d'étiquette,
 *  la pastille la dit déjà. */
type SectionTuiles = { nom: string; tuiles: ReactNode[] };

/** La grille d'une liste de tuiles : colonnes automatiques, 240 px au moins. */
function Grille({ tuiles }: { tuiles: ReactNode[] }) {
  return (
    <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">{tuiles}</div>
  );
}

function SectionGrille({ section, titres }: { section: SectionTuiles; titres: boolean }) {
  return (
    <section>
      {titres && <h2 className={`${ETIQUETTE} mb-3`}>{section.nom}</h2>}
      <Grille tuiles={section.tuiles} />
    </section>
  );
}

export function SectionsTuiles({
  titres,
  sections,
  vide,
}: {
  titres: boolean;
  sections: SectionTuiles[];
  vide: string;
}) {
  const remplies = sections.filter((section) => section.tuiles.length > 0);
  if (remplies.length === 0) return <p className="text-[12.5px] text-muted-foreground">{vide}</p>;
  return (
    <div className="space-y-6">
      {remplies.map((section) => (
        <SectionGrille key={section.nom} section={section} titres={titres} />
      ))}
    </div>
  );
}
