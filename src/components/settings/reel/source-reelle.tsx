"use client";

// Le panneau des Paramètres réels : la fenêtre de l'aperçu (la bibliothèque, src/app/parametres-apercu)
// sur la source composée des partielles réelles (composer.ts). Tous les hooks dont une partielle a
// besoin se montent ICI, en tête — jamais dans `entreeHermes` ou `ecranDe`, appelées pendant le rendu
// de <Parametres>. Cinq partielles, dans l'ordre du menu : Hermes ; les entrées de l'application ;
// les ajouts (grilles Skills et Providers) ; Tools & extensions ; System. L'ordre compte : l'état
// plat lit la première qui connaît la clé, et l'écran d'un identifiant va à la partielle qui le
// dessine. Plus de partielle de transition : chaque entrée est réelle.
// Le pied sous les notes (état du moteur, modifications en attente) reste l'ancien pied du volet.
import type { RefObject } from "react";
import { Parametres, type EtatParametres } from "@/app/parametres-apercu/parametres";
import type { SourceParametres } from "@/app/parametres-apercu/source";
import { PiedVolet } from "@/components/settings/pied-volet";
import { composer, type SourcePartielle } from "./composer";
import { MENU_REEL } from "./menu-reel";
import { useDonneesTransition } from "./transition/contexte";
import { useSourceApplication } from "./application";
import { useSourceHermes } from "./hermes";
import { useSourceAjouts } from "./ajouts";
import { useSourceOutils } from "./ajouts/outils";
import { useSourceSysteme } from "./systeme";

export function PanneauParametresReels({
  navigationRef,
}: {
  /** Reçoit l'état de la bibliothèque : settings-panel.tsx y lit la loupe et l'écran ouvert pour Échap. */
  navigationRef: RefObject<EtatParametres | null>;
}) {
  const donnees = useDonneesTransition();
  const moteurArrete = !donnees.engineGateway;
  const hermes = useSourceHermes({ moteurArrete });
  const application = useSourceApplication();
  const ajouts = useSourceAjouts();
  const outils = useSourceOutils();
  const systeme = useSourceSysteme();
  const partiels: SourcePartielle[] = [hermes, application, ajouts, outils, systeme];
  const source: SourceParametres = { menu: MENU_REEL, ...composer(partiels) };
  return (
    <Parametres
      source={source}
      navigationRef={navigationRef}
      piedDePage={() => (
        <PiedVolet
          isLocal={donnees.connected && donnees.mode !== "gateway"}
          pendingEngineCount={donnees.api.pendingEngineCount}
        />
      )}
    />
  );
}
