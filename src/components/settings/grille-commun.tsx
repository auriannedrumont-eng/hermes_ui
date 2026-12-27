"use client";

// Ce que les grilles et les fiches du panneau réel partagent (DESIGN-EPURE
// §32) : l'en-tête collant, le filtre en pastille, les tuiles en sections,
// les états d'une liste — attente, erreur, moteur éteint — et la ligne de
// réglage. Corps de l'aperçu (explorateur-skills.tsx), à la mise en page du
// vrai panneau : la colonne de contenu porte 20 px de marge (34 px à partir
// de 1100 px), et l'en-tête d'une grille prend toute la largeur, marges
// comprises. La grille de Skills (lot 4) y apporte ses maisons repliables, ses
// sous-groupes et sa limite de tuiles — les options absentes gardent la forme
// d'avant pour la grille de Providers.

import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
        Cancel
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

/** Sous 640 px, un filtre à pastilles se remplace par un menu dont l'étiquette
 *  vit dans le déclencheur (DESIGN-EPURE §74, corps de l'aperçu repris tel
 *  quel) : deux menus tiennent sur une ligne de téléphone. */
export function MenuEtroit({
  etiquette,
  valeur,
  options,
  surChoix,
}: {
  etiquette: string;
  valeur: string;
  options: { valeur: string; nom: string }[];
  surChoix: (valeur: string) => void;
}) {
  return (
    <Select value={valeur} onValueChange={surChoix}>
      <SelectTrigger aria-label={etiquette} size="sm" className="h-8 min-w-0 flex-1 gap-1 px-2 text-[12.5px]">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{etiquette}</span>
        <SelectValue className="min-w-0" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.valeur} value={option.valeur}>
            {option.nom}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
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
export const BANDEAU_MOTEUR = "Hermes is off — key testing waits for it to come back.";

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
          Try again
        </Button>
      </AlertDescription>
    </Alert>
  );
}

/** Une section de la grille : sa maison — l'étiquette se replie d'un clic —,
 *  puis ses tuiles en colonnes automatiques ; des sous-groupes sous un petit
 *  titre au lieu d'une liste à plat ; au-delà de la limite, un bouton montre la
 *  suite. Une seule maison à l'écran (une pastille) : pas d'étiquette, la
 *  pastille la dit déjà. Sert aux skills et aux providers : une seule forme
 *  pour les deux grilles (les options absentes rendent la grille d'avant). */
type GroupeTuiles = { nom: string; tuiles: ReactNode[] };
type SectionTuiles = {
  nom: string;
  tuiles: ReactNode[];
  /** Des sous-groupes sous un petit titre discret au lieu d'une liste à plat. */
  groupes?: GroupeTuiles[];
  /** Sous « Tout » : la maison est repliée sur son étiquette. */
  plie?: boolean;
  surPliage?: () => void;
  /** Le nombre de tuiles de la maison, dit à côté de son étiquette repliable :
   *  ce qu'elle cache se sait sans l'ouvrir. */
  compte?: number;
  /** Combien de tuiles sont montrées ; le reste se demande. */
  limite?: number;
  surPlus?: () => void;
};

/** Le nombre de tuiles d'une section, groupée ou non. */
export const nombreTuiles = (section: SectionTuiles) =>
  section.groupes
    ? section.groupes.reduce((total, groupe) => total + groupe.tuiles.length, 0)
    : section.tuiles.length;

/** La grille d'une liste de tuiles : colonnes automatiques, 240 px au moins. */
function Grille({ tuiles }: { tuiles: ReactNode[] }) {
  return (
    <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">{tuiles}</div>
  );
}

/** Les groupes coupés à la limite de tuiles : chacun garde ses tuiles, dans
 *  l'ordre ; un groupe que la limite vide ne se rend pas. */
function couperGroupes(groupes: GroupeTuiles[], limite: number | undefined): GroupeTuiles[] {
  const coupes: GroupeTuiles[] = [];
  let reste = limite ?? Infinity;
  for (const groupe of groupes) {
    const prises = groupe.tuiles.slice(0, Math.max(0, reste));
    reste -= prises.length;
    if (prises.length > 0) coupes.push({ nom: groupe.nom, tuiles: prises });
  }
  return coupes;
}

/** Les tuiles d'une section : à plat, ou sous le petit titre de leur groupe.
 *  La limite coupe l'ensemble, groupes compris. */
function CorpsSection({ section }: { section: SectionTuiles }) {
  if (!section.groupes) {
    const montrees = section.limite === undefined ? section.tuiles : section.tuiles.slice(0, section.limite);
    return <Grille tuiles={montrees} />;
  }
  return (
    <div className="space-y-5">
      {couperGroupes(section.groupes, section.limite).map((groupe) => (
        <div key={groupe.nom}>
          <h3 className="mb-2.5 text-[12.5px] text-muted-foreground">{groupe.nom}</h3>
          <Grille tuiles={groupe.tuiles} />
        </div>
      ))}
    </div>
  );
}

function SectionGrille({ section, titres }: { section: SectionTuiles; titres: boolean }) {
  const repliable = titres && section.surPliage !== undefined;
  const plie = repliable && section.plie === true;
  const total = nombreTuiles(section);
  const reste = total - Math.min(total, section.limite ?? total);
  return (
    <section>
      {titres &&
        (repliable ? (
          <h2 className="mb-3">
            <button
              type="button"
              aria-expanded={!plie}
              onClick={section.surPliage}
              className="flex cursor-pointer items-center gap-1 rounded-md outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <ChevronRight
                aria-hidden="true"
                className={`size-4 text-muted-foreground transition-transform ${plie ? "" : "rotate-90"}`}
              />
              <span className={ETIQUETTE}>{section.nom}</span>
              {section.compte !== undefined && (
                <span className="text-[12.5px] tabular-nums text-muted-foreground">{section.compte}</span>
              )}
            </button>
          </h2>
        ) : (
          <h2 className={`${ETIQUETTE} mb-3`}>{section.nom}</h2>
        ))}
      {!plie && <CorpsSection section={section} />}
      {!plie && reste > 0 && (
        <Button variant="outline" size="sm" className="mt-4" onClick={section.surPlus}>
          Show more
          <span className="tabular-nums text-muted-foreground">({reste})</span>
        </Button>
      )}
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
  const remplies = sections.filter((section) => nombreTuiles(section) > 0);
  if (remplies.length === 0) return <p className="text-[12.5px] text-muted-foreground">{vide}</p>;
  return (
    <div className="space-y-6">
      {remplies.map((section) => (
        <SectionGrille key={section.nom} section={section} titres={titres} />
      ))}
    </div>
  );
}
