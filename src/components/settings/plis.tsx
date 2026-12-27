// Les blocs repliables d'une entrée du volet (report de la maquette, chantier 3
// lot 1 — DESIGN-EPURE §81). Formes reprises de l'aperçu (`/parametres-apercu`) :
// un bloc à titre et valeur annoncée — les deux dans une seule boîte, pour que
// la valeur passe sous le titre en écran étroit (318) ; la ligne d'un réglage
// (nom, valeur, commande) ; la ligne qui ouvre sur place — le volet réel n'a
// pas de sous-écrans, ce qui ouvrait un écran dans l'aperçu déplie ici son
// contenu sous la ligne, flèche › qui tourne ; le compteur − valeur +.
"use client";

import type { ReactNode } from "react";
import { ArrowUpRight, ChevronRight, Minus, Plus } from "lucide-react";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Un bloc ouvert se détache : fond doux, marges négatives, filet masqué. */
const PLI_OUVERT =
  "data-[state=open]:-mx-3 data-[state=open]:my-1 data-[state=open]:rounded-lg data-[state=open]:bg-hermes-soft data-[state=open]:px-3 data-[state=open]:border-b-transparent";

const CLASSE_TITRE_PLI =
  "items-center justify-between gap-3 rounded-md min-h-11 py-1.5 text-left text-sm font-medium transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";

/** Le filet au-dessus de chaque ligne, sauf la première. */
const FILET_LIGNE =
  "relative -mx-2 px-2 transition-colors duration-700 first:before:hidden before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border";

// `flex-wrap` : sous 640 px, une commande large (menu, compteur, segmenté)
// passe sous son nom (307) ; au-dessus, tout tient.
const CORPS_LIGNE = "flex min-h-11 flex-wrap items-center gap-3 py-1.5 text-sm";

/** Un bloc repliable de l'entrée : son titre, la valeur qu'il annonce quand il
 *  est fermé, et son contenu. Un seul bloc ouvert à la fois : le choix de
 *  l'entrée (Radix `type="single collapsible"`). */
export function Pli({
  id,
  titre,
  valeur,
  children,
}: {
  id: string;
  titre: string;
  valeur?: string;
  children: ReactNode;
}) {
  return (
    <AccordionItem value={id} className={PLI_OUVERT}>
      <AccordionTrigger
        className={cn(CLASSE_TITRE_PLI, "flex-1 duration-700 hover:no-underline [&>svg]:translate-y-0")}
      >
        <span className="flex min-w-0 flex-1 items-center gap-x-3 max-sm:flex-wrap">
          <span className="min-w-0 flex-1 truncate max-sm:basis-auto">{titre}</span>
          {valeur ? (
            <span className="min-w-0 max-w-[60%] shrink truncate font-normal text-muted-foreground max-sm:ml-auto max-sm:max-w-none max-sm:shrink-0 max-sm:text-right">
              {valeur}
            </span>
          ) : null}
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-3 ps-3 [&>*:first-child]:mt-0">{children}</AccordionContent>
    </AccordionItem>
  );
}

/** La liste des lignes d'un bloc. */
export function Liste({ children, libelle }: { children: ReactNode; libelle?: string }) {
  return (
    <ul aria-label={libelle} className="mt-1">
      {children}
    </ul>
  );
}

/** Le titre d'une liste toujours ouverte (« What Hermes can do — 3 links ») :
 *  le rang et la classe d'un titre de bloc fermé à côté duquel il se lit,
 *  sans être un bouton (DESIGN-EPURE §68 — « même rang, même classe »). */
export function TitreListe({ titre, valeur }: { titre: string; valeur?: string }) {
  return (
    <p className={cn(CLASSE_TITRE_PLI, "flex w-full")}>
      <span className="flex min-w-0 flex-1 items-center gap-x-3 max-sm:flex-wrap">
        <span className="min-w-0 flex-1 truncate max-sm:basis-auto">{titre}</span>
        {valeur ? (
          <span className="min-w-0 max-w-[60%] shrink truncate font-normal text-muted-foreground max-sm:ml-auto max-sm:max-w-none max-sm:shrink-0 max-sm:text-right">
            {valeur}
          </span>
        ) : null}
      </span>
    </p>
  );
}

/** Le lien vers l'entrée où vit un réglage (DESIGN-EPURE §14) : sa place en
 *  gris à droite, une flèche ↗ ; un clic ouvre cette entrée — il ne règle rien. */
export function LienRenvoi({ nom, place, surOuvrir }: { nom: string; place: string; surOuvrir: () => void }) {
  return (
    <li className={FILET_LIGNE}>
      <button
        type="button"
        onClick={surOuvrir}
        className={cn(CORPS_LIGNE, "w-full cursor-pointer rounded-md text-left transition-colors hover:bg-foreground/5")}
      >
        <span className="min-w-0 flex-1 max-sm:min-w-[45%]">{nom}</span>
        <span className="min-w-0 max-w-[60%] shrink truncate text-muted-foreground">{place}</span>
        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </button>
    </li>
  );
}

interface LigneProps {
  nom: string;
  /** Ce que le réglage fait : une ligne sous le nom. */
  sous?: ReactNode;
  /** La valeur affichée, en gris, entre le nom et la commande. */
  valeur?: ReactNode;
  /** Le contrôle du réglage (menu, compteur, interrupteur). */
  commande?: ReactNode;
  /** La ligne s'ouvre sur place : bouton entier, flèche › qui tourne. */
  ouvert?: boolean;
  onBasculer?: () => void;
  /** Le contenu déplié d'une ligne qui s'ouvre. */
  children?: ReactNode;
}

/** La ligne d'un réglage : nom à gauche, commande à droite, filet au-dessus.
 *  Avec `onBasculer`, la ligne entière est un bouton qui déplie son contenu. */
export function Ligne({
  nom,
  sous,
  valeur,
  commande,
  ouvert = false,
  onBasculer,
  children,
}: LigneProps) {
  const note = sous ? (
    <span className="basis-full text-[12.5px] leading-snug text-muted-foreground">{sous}</span>
  ) : null;

  if (onBasculer) {
    return (
      <li className={FILET_LIGNE}>
        <button
          type="button"
          aria-expanded={ouvert}
          onClick={onBasculer}
          className={cn(
            CORPS_LIGNE,
            "w-full cursor-pointer rounded-md text-left transition-colors hover:bg-foreground/5"
          )}
        >
          <span className="min-w-0 flex-1 max-sm:min-w-[45%]">{nom}</span>
          {valeur !== undefined && (
            <span className="min-w-0 max-w-[60%] shrink truncate text-muted-foreground">{valeur}</span>
          )}
          <ChevronRight
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-700",
              ouvert && "rotate-90"
            )}
          />
          {note}
        </button>
        {ouvert ? <div className="pb-2 pt-1">{children}</div> : null}
      </li>
    );
  }

  return (
    <li className={cn(CORPS_LIGNE, FILET_LIGNE)}>
      <span className="min-w-0 flex-1 max-sm:min-w-[45%]">{nom}</span>
      {valeur !== undefined && (
        <span className="min-w-0 max-w-[60%] shrink truncate text-muted-foreground">{valeur}</span>
      )}
      {commande}
      {note}
    </li>
  );
}

/** Valeur bornée, pas à pas : − la valeur +. Une valeur reçue hors bornes
 *  (fixée ailleurs) s'affiche telle quelle : on peut la ramener, pas la pousser. */
export function Compteur({
  valeur,
  min,
  max,
  pas = 1,
  libelle,
  surChangement,
  desactive = false,
}: {
  valeur: number;
  min: number;
  max: number;
  pas?: number;
  libelle: string;
  surChangement: (v: number) => void;
  desactive?: boolean;
}) {
  return (
    <div role="group" aria-label={libelle} className="flex items-center gap-1">
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Decrease: ${libelle}`}
        disabled={desactive || valeur <= min}
        onClick={() => surChangement(Math.max(min, valeur - pas))}
      >
        <Minus />
      </Button>
      <span className="min-w-10 text-center tabular-nums">{valeur}</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Increase: ${libelle}`}
        disabled={desactive || valeur >= max}
        onClick={() => surChangement(Math.min(max, valeur + pas))}
      >
        <Plus />
      </Button>
    </div>
  );
}
