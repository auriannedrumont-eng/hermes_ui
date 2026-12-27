"use client";

// Ce que la transition lit pour monter les anciennes entrées dans la coquille de l'aperçu : les
// données que settings-panel.tsx donnait à chaque section, l'état du moteur, la navigation des
// anciennes pages (Skills, Providers) et le retour au chat. Un contexte plutôt que des props :
// les composants d'entrée (`source.composants`, `source.grilles`) sont stables — créés une fois au
// module, sinon chaque rendu les remonterait — et la bibliothèque ne leur passe que ses outils ;
// les données, ils les lisent ici à chaque rendu.
import { createContext, useContext } from "react";
import type { NavigationPage } from "@/components/settings/page-entiere";
import type { PropsParametresReels } from "@/components/settings/settings-panel";

export type DonneesTransition = Omit<PropsParametresReels, "open" | "onOpenChange"> & {
  /** L'agent Hermes est branché (mode gateway) : ses gestes s'écrivent chez lui ; sans lui, ils attendent. */
  engineGateway: boolean;
  /** La navigation des anciennes pages Skills et Providers : leurs écrans à eux, pendant la transition. */
  navPage: NavigationPage;
  /** Ramène au chat : les Paramètres se referment (le « ‹ Back » d'une ancienne page). */
  onRetour: () => void;
};

export const ContexteDonneesTransition = createContext<DonneesTransition | null>(null);

/** Les données de la transition ; hors du panneau des Paramètres réels, c'est une erreur de montage. */
export function useDonneesTransition(): DonneesTransition {
  const donnees = useContext(ContexteDonneesTransition);
  if (!donnees) throw new Error("useDonneesTransition : hors du panneau des Paramètres réels.");
  return donnees;
}
