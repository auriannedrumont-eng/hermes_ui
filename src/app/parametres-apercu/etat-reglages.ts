"use client";
// L'état plat des réglages des entrées dessinées depuis leurs données : une valeur par clé. La
// source le tient (la page d'exemple ou le panneau réel) ; les lignes le lisent par `etat.lire`
// et l'écrivent par `etat.changer`.
import { useState } from "react";
import type { EntreeDonnees, LigneEcran, Valeur } from "./donnees-types";

export type EtatReglages = {
  lire: (cle: string) => Valeur | undefined;
  changer: (cle: string, valeur: Valeur) => void;
};

/** Ce que retient chaque ligne des entrées dessinées depuis leurs données. */
export function useEtatReglages(): EtatReglages {
  const [valeurs, setValeurs] = useState<Record<string, Valeur>>({});
  return {
    lire: (cle) => valeurs[cle],
    changer: (cle, valeur) => setValeurs((v) => ({ ...v, [cle]: valeur })),
  };
}

/** La valeur d'une ligne, ou son défaut : le type suit le défaut. */
export function lue<T extends string | number | boolean>(etat: EtatReglages, cle: string, defaut: T): T {
  return (etat.lire(cle) as T | undefined) ?? defaut;
}

export const cleDe = (...parts: (string | number)[]) => parts.join(":");

/** La clé d'une ligne : la sienne quand elle en porte une (`cle`, la clé réelle du réglage), sinon
 *  sa place (`cleDe(prefixe, rang)`) — une ligne d'exemple. Partout où une clé se calcule, c'est
 *  ici : le rendu, l'inertie `selon`, la loupe, les écarts. */
export const cleDeLigne = (ligne: Pick<LigneEcran, "cle">, ...parts: (string | number)[]) =>
  ligne.cle ?? cleDe(...parts);

/** Les clés qu'une entrée donne deux fois — interdit : un réglage vit à un endroit, et deux lignes
 *  de même clé liraient et écriraient le même état. Vide quand l'entrée est saine. */
export function clesEnDouble(entree: EntreeDonnees): string[] {
  const vues = new Map<string, number>();
  const compter = (ligne: LigneEcran) => {
    if (ligne.cle) vues.set(ligne.cle, (vues.get(ligne.cle) ?? 0) + 1);
  };
  entree.plis.forEach((pli) => pli.groupes.forEach((groupe) => groupe.lignes.forEach(compter)));
  entree.ecrans.forEach((ecran) =>
    ecran.groupes.forEach((groupe) => {
      groupe.lignes.forEach(compter);
      (groupe.sousGroupes ?? []).forEach((sous) => sous.lignes.forEach(compter));
    })
  );
  return [...vues].filter(([, n]) => n > 1).map(([cle]) => cle);
}

export const normaliser = (texte: string) =>
  texte.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
