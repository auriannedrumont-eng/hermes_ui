"use client";

// L'écart à la valeur d'origine et « Rétablir » (DESIGN-EPURE §40). Un réglage dont la
// valeur en cours n'est pas celle d'origine porte un point gris dans la marge de sa
// ligne — le nom ne bouge pas. En bas du volet, « N settings changed · Restore » ne
// paraît qu'en cas d'écart et parle de ce qui est devant : l'onglet ouvert, ou l'écran
// ouvert. Le compte ouvre leur liste — celle de la recherche, avec son voyage vers la
// ligne ; « Restore » se demande sur place, puis remet chaque valeur d'origine.
// L'origine d'une ligne des données se lit dans la donnée (`origine` : absente, la
// valeur de l'exemple EST l'origine ; présente, l'exemple s'en écarte). Hermes, écrit à
// la main, déclare ce que la page suit (les trois de « Paramètres experts ») : ce qui
// n'a pas d'origine connue ne se dessine pas.
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { EntreeDonnees, LigneEcran, Valeur } from "./donnees-types";
import { ancreLigne, cleDe, type Cible } from "./recherche-reglages";
import { cleDeLigne } from "./etat-reglages";

/** Les lignes qui retiennent une valeur : des réglages — ni une commande, ni une porte, ni un ajout. */
const KINDS_REGLAGES = new Set<LigneEcran["kind"]>([
  "interrupteur",
  "choix",
  "segmente",
  "compteur",
  "curseur",
  "texte",
]);
export type LigneReglee = Extract<
  LigneEcran,
  { kind: "interrupteur" | "choix" | "segmente" | "compteur" | "curseur" | "texte" }
>;

/** Ce qu'une page retient d'un réglage : sa valeur, ou rien quand il n'a pas été touché. */
type Etat = { lire: (cle: string) => Valeur | undefined; changer: (cle: string, valeur: Valeur) => void };

/** Un réglage des données : la clé d'état de sa ligne et l'ancre où le voyage de la recherche s'arrête. */
export type Regleur = { cle: string; ancre: string; ligne: LigneReglee };

/** Un réglage retient une valeur ; un champ de formulaire (`formulaire`) n'en est pas un : pas de
 *  point gris, pas de compte, « Restore » ne le touche pas. */
export const estReglee = (ligne: LigneEcran): ligne is LigneReglee =>
  KINDS_REGLAGES.has(ligne.kind) && !ligne.formulaire;

/** Les réglages des entrées dessinées depuis leurs données, à la clé que leur ligne donne à
 *  leur état : la sienne (`cle`, une clé réelle) sinon `cleDe(pli.id, groupe, rang)` ; dans un écran
 *  `cleDe(ecran.id, groupe, rang)`, ses sous-groupes compris. */
export function regleursDesEntrees(entrees: EntreeDonnees[]): Map<string, Regleur> {
  const regleurs = new Map<string, Regleur>();
  const retenir = (prefixe: string, lignes: readonly LigneEcran[]) => {
    lignes.forEach((ligne, rang) => {
      if (!estReglee(ligne)) return;
      const cle = cleDeLigne(ligne, prefixe, rang);
      regleurs.set(ancreLigne(cle), { cle, ancre: ancreLigne(cle), ligne });
    });
  };
  entrees.forEach((entree) => {
    entree.plis.forEach((pli) =>
      pli.groupes.forEach((groupe, gi) => retenir(cleDe(pli.id, gi), groupe.lignes))
    );
    entree.ecrans.forEach((ecran) =>
      ecran.groupes.forEach((groupe, gi) => {
        retenir(cleDe(ecran.id, gi), groupe.lignes);
        (groupe.sousGroupes ?? []).forEach((sous, si) =>
          retenir(cleDe(ecran.id, gi, "sous", si), sous.lignes)
        );
      })
    );
  });
  return regleurs;
}

/** La valeur en cours diffère de l'origine — un réglage jamais touché porte celle de la donnée,
 *  qui est l'origine sauf quand l'exemple s'en écarte (`origine`). */
export function estModifiee(ligne: LigneEcran, saisie: Valeur | undefined): boolean {
  if (!estReglee(ligne)) return false;
  return (saisie ?? ligne.valeur) !== (ligne.origine ?? ligne.valeur);
}

/** Ce que la page suit hors des données : un réglage écrit à la main, son ancre et son écart. */
export type EcartDeclare = { ancre: string; modifie: boolean };

/** Les ancres des réglages modifiés : ceux des données et ceux que la page déclare. */
export function ancresModifiees(
  regleurs: Map<string, Regleur>,
  etat: Etat,
  declares: EcartDeclare[]
): Set<string> {
  const ancres = new Set(declares.filter((d) => d.modifie).map((d) => d.ancre));
  regleurs.forEach((regleur, ancre) => {
    if (estModifiee(regleur.ligne, etat.lire(regleur.cle))) ancres.add(ancre);
  });
  return ancres;
}

/** Les réglages modifiés de ce qui est devant : l'écran ouvert, sinon l'onglet ouvert. */
export function ecartsDeLaPortee(
  cibles: Cible[],
  ancres: Set<string>,
  entree: string,
  ecran: string | null
): Cible[] {
  return cibles.filter(
    (cible) =>
      cible.ancre !== undefined &&
      ancres.has(cible.ancre) &&
      (ecran ? cible.ecran === ecran : cible.entree === entree)
  );
}

/** Rend son origine à chaque réglage modifié de la portée ; rend les clés rendues — l'attente
 *  les oublie. Les réglages écrits à la main ont leur remise quand la portée en tient un. */
export function remettreOrigine(
  ecarts: Cible[],
  regleurs: Map<string, Regleur>,
  etat: Etat,
  horsDonnees: { entree: string; remettre: () => void }
): string[] {
  const cles: string[] = [];
  ecarts.forEach((cible) => {
    const regleur = regleurs.get(cible.ancre ?? "");
    if (!regleur) return;
    etat.changer(regleur.cle, regleur.ligne.origine ?? regleur.ligne.valeur);
    cles.push(regleur.cle);
  });
  if (ecarts.some((cible) => cible.entree === horsDonnees.entree)) horsDonnees.remettre();
  return cles;
}

/** « 2 settings », « 1 setting ». */
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/** « 2 settings changed », « 1 setting changed » : en anglais, seul le nom prend le pluriel. */
export const accordes = (n: number, nom: string, adjectif: string) =>
  `${pluriel(n, nom)}${adjectif ? ` ${adjectif}` : ""}`;

/** La note d'une remise : « 2 settings restored. » */
export const phraseRetablis = (n: number) => `${accordes(n, "setting", "restored")}.`;

/** La clé de la ligne d'écart : une par portée et par compte — la question posée ne survit
 *  ni à un changement de page ni à un réglage modifié de plus. */
export const cleEcart = (entree: string, ecran: string | null, nb: number) =>
  `${entree}:${ecran ?? ""}:${nb}`;

export const PORTE_ECARTS = "porte-reglages-modifies";

/** Le clavier revient au compte, porte de la liste qu'il ouvre. */
export function focusPorteEcart() {
  document.getElementById(PORTE_ECARTS)?.focus();
}

/** La liste des réglages modifiés : ouverte par le compte, refermée par « ‹ » ou Échap —
 *  le clavier revient à sa porte. `effacer` la referme sans rien rendre : un réglage choisi
 *  emmène le clavier ailleurs, et une autre page n'a plus la porte. */
export function useListeEcarts() {
  const [ouverte, setOuverte] = useState(false);
  const rendre = useRef(false);
  useEffect(() => {
    if (!ouverte) return;
    document.getElementById("resultat-0")?.focus();
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      setOuverte(false);
      rendre.current = true;
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [ouverte]);
  useEffect(() => {
    if (ouverte || !rendre.current) return;
    rendre.current = false;
    focusPorteEcart();
  }, [ouverte]);
  return {
    ouverte,
    ouvrir: () => setOuverte(true),
    fermer: () => {
      setOuverte(false);
      rendre.current = true;
    },
    effacer: () => setOuverte(false),
  };
}

export type VueListe = {
  titre: string;
  mots: string;
  resultats: Cible[];
  retour: string;
  surRetour: () => void;
  surEffacer: () => void;
  surChoix: (cible: Cible) => void;
  surHaut?: () => void;
};

/** La liste qui prend la place de la page : celle de la recherche quand elle a ses mots ;
 *  sinon celle des réglages modifiés, ouverte et non vide ; sinon rien. */
export function vueListe(args: {
  recherche: { vue: boolean; mots: string; resultats: Cible[]; fermer: () => void; choisir: (cible: Cible) => void };
  modifies: { ouverte: boolean; resultats: Cible[]; fermer: () => void; choisir: (cible: Cible) => void };
  retour: string;
}): VueListe | null {
  const { recherche, modifies, retour } = args;
  if (recherche.vue) {
    return {
      titre: "Search",
      mots: recherche.mots,
      resultats: recherche.resultats,
      retour,
      surRetour: recherche.fermer,
      surEffacer: recherche.fermer,
      surChoix: recherche.choisir,
    };
  }
  if (modifies.ouverte && modifies.resultats.length > 0) {
    return {
      titre: "Changed settings",
      mots: "",
      resultats: modifies.resultats,
      retour,
      surRetour: modifies.fermer,
      surEffacer: modifies.fermer,
      surChoix: modifies.choisir,
      surHaut: focusPorteEcart,
    };
  }
  return null;
}

// Même lien qu'une ligne de liens d'écran (page.tsx, `LiensEcrans`).
const LIEN =
  "cursor-pointer rounded-md px-1.5 py-0.5 text-[12.5px] text-muted-foreground outline-none transition-colors hover:text-foreground hover:underline hover:underline-offset-4 focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** En bas du volet, quand la portée a un écart : « N settings changed · Restore ». Le
 *  compte ouvre leur liste ; « Restore » se demande sur place — la question seule sur sa
 *  ligne, avec « Cancel ». Sans écart, rien. */
export function LigneEcart({
  nb,
  surListe,
  surRetablir,
}: {
  nb: number;
  surListe: () => void;
  surRetablir: () => void;
}) {
  const [demande, setDemande] = useState(false);
  const lien = useRef<HTMLButtonElement | null>(null);
  const annuler = useRef<HTMLButtonElement | null>(null);
  /** Le clavier à rendre après le rendu : la question le prend (« Annuler » d'abord — Entrée seul
   *  ne rétablit rien) ; refermée, elle le rend à son lien. */
  const rendre = useRef<(() => void) | null>(null);
  useEffect(() => {
    rendre.current?.();
    rendre.current = null;
  }, [demande]);

  function demander() {
    rendre.current = () => annuler.current?.focus();
    setDemande(true);
  }

  function annulerLaDemande() {
    rendre.current = () => lien.current?.focus();
    setDemande(false);
  }

  if (nb === 0) return null;
  if (demande) {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px]">
        <span className="text-muted-foreground">Restore {pluriel(nb, "setting")}?</span>
        <Button ref={annuler} variant="outline" size="sm" onClick={annulerLaDemande}>
          Cancel
        </Button>
        <Button variant="outline" size="sm" onClick={surRetablir}>
          Restore
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[12.5px]">
      <button type="button" id={PORTE_ECARTS} onClick={surListe} className={LIEN}>
        {accordes(nb, "setting", "changed")}
      </button>
      <span aria-hidden="true" className="text-muted-foreground/50">
        ·
      </span>
      <button ref={lien} type="button" onClick={demander} className={LIEN}>
        Restore
      </button>
    </div>
  );
}
