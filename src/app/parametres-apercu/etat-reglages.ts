"use client";
// L'état plat des réglages des entrées dessinées depuis leurs données : une valeur par clé. La
// source le tient (la page d'exemple ou le panneau réel) ; les lignes le lisent par `etat.lire`
// et l'écrivent par `etat.changer`.
import { useState } from "react";
import type { Valeur } from "./donnees-types";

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
export const normaliser = (texte: string) =>
  texte.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
