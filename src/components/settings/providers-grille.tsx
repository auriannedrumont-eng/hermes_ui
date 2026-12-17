"use client";

// La grille de Providers — l'entrée même, en page entière (DESIGN-EPURE §22,
// panneau réel lot 2 : §32) : une recherche, le compte, la porte « Upload »,
// les pastilles « Afficher », les objets en tuiles par maison. Les états sont
// ceux du service : en attente (squelette), refusée (« Réessayer »), moteur
// éteint (une ligne, la liste reste), et sans un seul objet au premier
// démarrage, le parcours guidé prend l'écran.

import { useMemo, useState } from "react";
import { Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BANDEAU_MOTEUR,
  BandeauEtat,
  EnTeteGrille,
  ErreurListe,
  ETIQUETTE,
  Filtre,
  GrilleSquelette,
  SectionsTuiles,
  normaliser,
} from "@/components/settings/grille-commun";
import {
  FAMILLES,
  ID_UPLOAD,
  filtrerObjets,
  porteDe,
  type Affichage,
  type Exception,
  type ObjetGrille,
} from "@/components/settings/providers-objets";
import type { ProvidersApi } from "@/hooks/use-providers";
import type { NavigationPage } from "@/components/settings/page-entiere";

/** L'exception, et elle seule, a une couleur (DESIGN-EPURE E5). */
export const COULEUR_EXCEPTION: Record<Exception, string> = {
  erreur: "text-destructive",
  action: "text-hermes-strong",
};

/** L'erreur de la liste des fournisseurs : le service n'a pas répondu ; les
 *  clés restent lisibles. */
const SILENT_LISTE =
  "La liste des fournisseurs n'a pas pu être lue : le service n'a pas répondu. Les clés restent lisibles.";

/** Une tuile : le nom, puis son état en mots — l'exception en couleur
 *  (DESIGN-EPURE §24 : « nom et état » ; ce que c'est se lit sur la fiche).
 *  Une tuile non connectée prend une autre teinte (285) : fond et bordure
 *  adoucis, nom grisé ; la connectée garde la teinte normale. C'est un BOUTON
 *  qui porte l'id de sa porte : le « ‹ » lui rend le focus. */
function Tuile({ objet, surOuverture }: { objet: ObjetGrille; surOuverture: () => void }) {
  const attenuee = !objet.connecte;
  return (
    <button
      type="button"
      id={porteDe(objet.id)}
      data-tuile={objet.id}
      data-connecte={objet.connecte ? "oui" : "non"}
      onClick={surOuverture}
      className={`cursor-pointer rounded-lg border px-4 py-3 text-left transition-colors hover:border-foreground/25 ${
        attenuee ? "border-border/70 bg-muted/40 hover:bg-muted/60" : "border-border hover:bg-foreground/[3%]"
      }`}
    >
      <span className={`block truncate text-sm font-medium ${attenuee ? "text-muted-foreground" : ""}`}>
        {objet.nom}
      </span>
      <span
        className={`mt-1.5 block text-[12.5px] ${objet.exception ? COULEUR_EXCEPTION[objet.exception] : "text-muted-foreground"}`}
      >
        {objet.mots}
      </span>
    </button>
  );
}

export function GrilleProviders({
  api,
  engineOn,
  webchatCharge,
  objets,
  afficher,
  surAfficher,
  nav,
}: {
  api: ProvidersApi;
  engineOn: boolean;
  /** Le statut des chats du web est lu : sans lui, les tuiles de chat attendent. */
  webchatCharge: boolean;
  objets: ObjetGrille[];
  afficher: Affichage;
  surAfficher: (valeur: Affichage) => void;
  nav: NavigationPage;
}) {
  const [recherche, setRecherche] = useState("");
  // En attente : aucune liste encore lue, et pas de refus. Le premier
  // démarrage (liste vide) se décide dans la page : le parcours guidé y
  // remplace la grille.
  const attente = !api.providersLoaded && !api.providersError;
  const visibles = useMemo(
    () => filtrerObjets(objets, afficher, normaliser(recherche)),
    [objets, afficher, recherche]
  );

  return (
    <div>
      <EnTeteGrille>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="relative min-w-[200px] flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Nom d'un fournisseur, d'un service…"
              aria-label="Rechercher dans Providers"
              className="h-10 border-border bg-background pl-9 text-sm"
            />
          </div>
          {!attente && (
            <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
              {visibles.length} affichés · {objets.length} au total
            </span>
          )}
          <Button
            id={porteDe(ID_UPLOAD)}
            variant="outline"
            size="sm"
            onClick={() => nav.ouvrir(ID_UPLOAD)}
          >
            <Upload aria-hidden="true" className="size-3.5" />
            Upload
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className={`${ETIQUETTE} mr-1`}>Afficher</span>
          <Filtre
            nom="Tout"
            compte={objets.length}
            enCours={afficher === "Toutes"}
            surChoix={() => surAfficher("Toutes")}
          />
          {FAMILLES.map((famille) => (
            <Filtre
              key={famille.cle}
              nom={famille.nom}
              compte={objets.filter((objet) => objet.famille === famille.cle).length}
              enCours={afficher === famille.cle}
              surChoix={() => surAfficher(famille.cle)}
            />
          ))}
        </div>
      </EnTeteGrille>
      <div className="mt-4">
        {attente ? (
          <GrilleSquelette />
        ) : (
          <>
            {api.providersError && (
              <ErreurListe
                message={SILENT_LISTE}
                surReessai={() => {
                  api.refresh();
                  nav.dire("Liste relue.");
                }}
              />
            )}
            {!engineOn && <BandeauEtat>{BANDEAU_MOTEUR}</BandeauEtat>}
            <SectionsTuiles
              titres={afficher === "Toutes"}
              vide={
                objets.length === 0
                  ? "Aucun fournisseur pour l'instant — « Upload » en ajoute un."
                  : "Aucun résultat."
              }
              sections={FAMILLES.map((famille) => ({
                nom: famille.nom,
                tuiles: visibles
                  .filter((objet) => objet.famille === famille.cle)
                  .map((objet) => (
                    <Tuile key={objet.id} objet={objet} surOuverture={() => nav.ouvrir(objet.id)} />
                  )),
              }))}
            />
            {/* Les chats du web arrivent avec leur statut : une ligne le temps
                qu'il vienne, rien d'imaginaire à leur place. */}
            {!webchatCharge && (
              <p className="mt-4 text-[12.5px] text-muted-foreground">Chats du web — chargement…</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
