"use client";

// La page Providers (panneau réel, lot 2 : DESIGN-EPURE §32 ; maison
// « Comptes », lot 5 : §36) : la grille de ses objets, ou l'écran ouvert à la
// place — une fiche, « Upload » — et, au premier démarrage, le parcours
// guidé. Les objets viennent du service (fournisseurs et leurs clés, chats du
// web et navigateur de pilotage, connecteurs hébergés par le moteur) ; rien
// d'imaginaire : une maison sans source n'y est pas.

import { useMemo, useState, type RefObject } from "react";
import { entreeDe } from "@/components/settings/entrees";
import { EnTetePage, type NavigationPage } from "@/components/settings/page-entiere";
import { GrilleProviders } from "@/components/settings/providers-grille";
import { EcranProviders } from "@/components/settings/providers-fiche";
import { ParcoursProviders } from "@/components/settings/providers-upload";
import { objetsProviders, objetsComptes, titreEcran, type Affichage } from "@/components/settings/providers-objets";
import { useWebchat } from "@/hooks/use-webchat";
import { useComptes } from "@/hooks/use-comptes";
import type { ProvidersApi } from "@/hooks/use-providers";

/** Le nom de l'entrée, que dit le « ‹ » d'un écran ouvert. */
const LABEL = entreeDe("providers")?.label ?? "Providers";

export function PageProviders({
  api,
  engineOn,
  nav,
  onRetour,
  boutonRetour,
}: {
  api: ProvidersApi;
  /** La gateway répond : sans elle, les tests de clé attendent (bandeau). */
  engineOn: boolean;
  nav: NavigationPage;
  /** Ramène au chat : la page se referme. */
  onRetour: () => void;
  boutonRetour: RefObject<HTMLButtonElement | null>;
}) {
  const webchat = useWebchat();
  const comptesApi = useComptes();
  const [afficher, setAfficher] = useState<Affichage>("Toutes");
  // Le bloc « Comptes » est plié sous « Tout » (293) ; l'état vit dans la
  // page : une fiche ouverte puis refermée le rend tel quel.
  const [comptesDeplies, setComptesDeplies] = useState(false);
  const status = webchat.status;
  const objets = useMemo(
    () => [
      ...objetsProviders(
        api.providers,
        status
          ? {
              sites: status.sites,
              browserUp: status.sites.some((s) => s.browserUp),
              port: status.config.port,
            }
          : null
      ),
      ...objetsComptes(comptesApi.catalogue, comptesApi.connecteurs, comptesApi.comptes),
    ],
    [api.providers, status, comptesApi.catalogue, comptesApi.connecteurs, comptesApi.comptes]
  );

  // Premier démarrage : la liste est lue, pas un seul objet, le moteur
  // répond — le parcours prend l'écran. Il y reste jusqu'à « Terminer » : le
  // fournisseur y entre avant la fin, et la liste cesse d'être vide.
  const premierDemarrage =
    api.providersLoaded && !api.providersError && api.providers.length === 0 && engineOn;
  const [parcours, setParcours] = useState<boolean | null>(null);
  const parcoursOuvert = parcours ?? premierDemarrage;
  if (parcoursOuvert && parcours !== true) setParcours(true);

  const ecran = nav.ecran && titreEcran(nav.ecran, objets) ? nav.ecran : null;
  if (ecran) {
    return (
      <>
        <EnTetePage
          boutonRetour={boutonRetour}
          surRetour={nav.retour}
          libelle={LABEL}
          titre={titreEcran(ecran, objets) ?? undefined}
        />
        <div className="mt-4 [&>*:first-child]:mt-0">
          <EcranProviders
            id={ecran}
            engineOn={engineOn}
            afficher={afficher}
            webchat={webchat}
            comptes={comptesApi}
            api={api}
            {...nav}
          />
        </div>
      </>
    );
  }
  if (parcoursOuvert) {
    return (
      <>
        <EnTetePage
          boutonRetour={boutonRetour}
          surRetour={onRetour}
          libelle="Retour"
          titre={LABEL}
        />
        <div className="mt-4">
          <ParcoursProviders api={api} dire={nav.dire} terminer={() => setParcours(false)} />
        </div>
      </>
    );
  }
  return (
    <>
      <EnTetePage
        boutonRetour={boutonRetour}
        surRetour={onRetour}
        libelle="Retour"
        titre={entreeDe("providers")?.label}
      />
      <div className="mt-4">
        <GrilleProviders
          api={api}
          engineOn={engineOn}
          webchatCharge={status !== null}
          comptes={comptesApi}
          comptesDeplies={comptesDeplies}
          surDepliComptes={setComptesDeplies}
          objets={objets}
          afficher={afficher}
          surAfficher={setAfficher}
          nav={nav}
        />
      </div>
    </>
  );
}
