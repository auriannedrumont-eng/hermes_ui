// Ce qui attend : l'effet d'un réglage non appliqué (dit en bas du volet, jamais sur sa ligne), et
// l'écran dont un réglage a changé depuis son dernier « Save » (DESIGN-EPURE §55).
import type { Dispatch, SetStateAction } from "react";

export const EFFETS = {
  redemarrage: "on engine restart",
  conversation: "in the next conversation",
  session: "in the next session",
  message: "in the next message",
} as const;
export type Effet = keyof typeof EFFETS;
export type Attente = Partial<Record<Effet, string[]>>;

/** Un réglage attend : son effet se dit en bas du volet, jamais sur sa ligne. */
export function avecMarque(attente: Attente, effet: Effet, id: string): Attente {
  return { ...attente, [effet]: [...new Set([...(attente[effet] ?? []), id])] };
}

/** Des réglages reprennent leur valeur d'origine : l'attente les oublie. */
export function sansCles(attente: Attente, cles: string[]): Attente {
  return Object.fromEntries(
    (Object.keys(EFFETS) as Effet[]).map((effet) => [
      effet,
      (attente[effet] ?? []).filter((id) => !cles.includes(id)),
    ])
  );
}

/** Les écrans dont un réglage a changé depuis leur dernier « Save » (DESIGN-EPURE §55). */
export type Attentes = Dispatch<SetStateAction<string[]>>;
export function entrerAttente(setAttentes: Attentes, id: string) {
  setAttentes((a) => (a.includes(id) ? a : [...a, id]));
}
export function quitterAttente(setAttentes: Attentes, id: string) {
  setAttentes((a) => a.filter((x) => x !== id));
}
