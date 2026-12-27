"use client";

// L'état d'une source par l'état que la bibliothèque arme : les clés de l'écran (pastilles, filtres,
// pli ouvert) vivent ici, la SOURCE elle-même voyage sous son symbole (SOURCE_SKILLS,
// SOURCE_PROVIDERS) pour que la loupe et les liens la lisent sans la connaître.
import { useMemo, useState } from "react";
import type { EtatReglages } from "@/app/parametres-apercu/etat-reglages";
import type { Valeur } from "@/app/parametres-apercu/donnees-types";

/** Ce que la bibliothèque attend d'un état d'entrée (lire / changer). */
export type EtatPartage = EtatReglages;

/** Le magasin commun : les clés de vue, et `sources` (symboles) recopiés tels quels. */
function etatAvec(
  valeurs: Record<string, Valeur>,
  sources: Record<PropertyKey, unknown>,
  setValeurs: (maj: (avant: Record<string, Valeur>) => Record<string, Valeur>) => void
) {
  return {
    ...sources,
    lire: (cle: string) => valeurs[cle],
    changer: (cle: string, valeur: Valeur) => setValeurs((avant) => ({ ...avant, [cle]: valeur })),
  } as EtatPartage;
}

export function useEtatSource<T>(source: T, symbole: symbol): EtatPartage {
  const [valeurs, setValeurs] = useState<Record<string, Valeur>>({});
  return useMemo(
    () => etatAvec(valeurs, { [symbole]: source }, setValeurs),
    [valeurs, source, symbole]
  );
}

/** L'état d'une partielle qui porte PLUSIEURS sources (Skills et Providers, ajouts) : chaque
 *  source voyage sous son symbole, comme `useEtatSource`, et les clés de vue vivent dans le même
 *  magasin. `sources` est mémoïsée par l'appelant : sa stabilité fixe celle de l'état. */
export function useEtatSources(sources: Record<PropertyKey, unknown>): EtatPartage {
  const [valeurs, setValeurs] = useState<Record<string, Valeur>>({});
  return useMemo(() => etatAvec(valeurs, sources, setValeurs), [valeurs, sources]);
}
