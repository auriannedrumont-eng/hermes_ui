"use client";

// L'état d'une source par l'état que la bibliothèque arme : les clés de l'écran (pastilles, filtres,
// pli ouvert) vivent ici, la SOURCE elle-même voyage sous son symbole (SOURCE_SKILLS,
// SOURCE_PROVIDERS) pour que la loupe et les liens la lisent sans la connaître.
import { useMemo, useState } from "react";

/** Ce que la bibliothèque attend d'un état d'entrée (lire / changer). */
export type EtatPartage = {
  lire(cle: string): unknown;
  changer(cle: string, valeur: string | boolean | number): void;
};

export function useEtatSource<T>(source: T, symbole: symbol): EtatPartage {
  const [valeurs, setValeurs] = useState<Record<string, unknown>>({});
  return useMemo(
    () =>
      ({
        [symbole]: source,
        lire: (cle: string) => valeurs[cle],
        changer: (cle: string, valeur: string | boolean | number) =>
          setValeurs((avant) => ({ ...avant, [cle]: valeur })),
      }) as EtatPartage,
    [valeurs, source, symbole]
  );
}
