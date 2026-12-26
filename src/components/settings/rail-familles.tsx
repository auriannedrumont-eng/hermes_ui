"use client";

// Les familles du rail (DESIGN-EPURE §78 — report de la maquette dans le
// panneau réel, lot 1) : le menu des Paramètres se lit en trois groupes, dans
// l'ordre de la maquette — Hermes (ce qui règle l'agent), Add-ons (ce qu'on lui
// ajoute), Application (l'application elle-même). Le premier groupe ne porte pas
// de nom, comme sur la maquette : il vient juste sous la marque.
import { SECTIONS, type Entree, type Famille } from "@/components/settings/entrees";

const TITRES: Record<Famille, string | null> = {
  hermes: null,
  addons: "Add-ons",
  application: "Application",
};

export type GroupeRail = { id: Famille; titre: string | null; entrees: Entree[] };

/** Les entrées du rail, groupées par famille, dans l'ordre de la liste. */
export function groupesDuRail(): GroupeRail[] {
  const groupes: GroupeRail[] = [];
  for (const entree of SECTIONS) {
    const dernier = groupes[groupes.length - 1];
    if (dernier?.id === entree.famille) dernier.entrees.push(entree);
    else groupes.push({ id: entree.famille, titre: TITRES[entree.famille], entrees: [entree] });
  }
  return groupes;
}

/** Le nom d'une famille, au-dessus de ses entrées. Caché quand le rail passe
 *  en ligne (sous 1100 px) : là, les entrées se suivent sans titres. */
export function TitreFamille({ titre }: { titre: string | null }) {
  if (titre === null) return null;
  return (
    <p className="mb-1 mt-4 px-2.5 text-[12.5px] font-medium tracking-wide text-muted-foreground uppercase max-[1100px]:hidden">
      {titre}
    </p>
  );
}
