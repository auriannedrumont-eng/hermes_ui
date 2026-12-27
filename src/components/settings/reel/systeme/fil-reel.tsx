"use client";

// Le fil d'une mise à jour réelle (lot 4c, 07 §3) : les phrases du journal des lanceurs, déjà
// traduites par `traduireLigneApp` (fil-live), passées au `FilUpdate` de la bibliothèque qui en
// dessine les étapes et les lignes — jalons `JALONS_APP` (JALONS de S/system-section.tsx).
import type { ComponentType } from "react";
import type { EtatComplement } from "@/app/parametres-apercu/donnees-types";
import { FilUpdate, type PhraseFil } from "@/app/parametres-apercu/fil-update";
import { JALONS_APP } from "./etat-systeme";

/** Sans phrase (pas de journal), le fil ne se dessine pas : la partielle omet le complément. */
export function faireFilReel(phrases: PhraseFil[]): ComponentType<{ etat: EtatComplement }> {
  function FilReel({ etat }: { etat: EtatComplement }) {
    return <FilUpdate etat={etat} phrases={phrases} etapes={JALONS_APP} />;
  }
  FilReel.displayName = "FilReel";
  return FilReel;
}
