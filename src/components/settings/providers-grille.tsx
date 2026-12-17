"use client";

// La grille de Providers — l'entrée même, en page entière (DESIGN-EPURE §22,
// panneau réel lot 2 : §32) : une recherche, le compte, la porte « Upload »,
// les pastilles « Afficher », les objets en tuiles par maison. Sous « Tout »,
// le bloc « Comptes » est replié sur son étiquette (§36, 293). Les états sont
// ceux du service : en attente (squelette), refusée (« Réessayer »), moteur
// éteint (une ligne, la liste reste), et sans un seul objet au premier
// démarrage, le parcours guidé prend l'écran.

import { useMemo, useState, type ReactNode } from "react";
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
  COULEUR_EXCEPTION,
  FAMILLES,
  ID_UPLOAD,
  filtrerObjets,
  porteDe,
  type Affichage,
  type ObjetGrille,
} from "@/components/settings/providers-objets";
import { TuileCompte, type ObjetCompte } from "@/components/settings/providers-comptes";
import type { ProvidersApi } from "@/hooks/use-providers";
import type { ComptesApi } from "@/hooks/use-comptes";
import type { NavigationPage } from "@/components/settings/page-entiere";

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

/** Sous « Tout », le bloc « Comptes » est replié sur son étiquette (293) : 61
 *  cartes grises ne noient pas la grille. Il s'ouvre d'un clic, reste ouvert
 *  tant que la page vit (l'état vit dans la page), et s'ouvre tout seul sous
 *  une recherche — un résultat caché ne servirait à rien. Derrière sa
 *  pastille, pas de pli : la pastille demande ces cartes. */
const blocComptesPlie = (afficher: Affichage, deplies: boolean, terme: string) =>
  afficher === "Toutes" && !deplies && terme === "";

/** La maison « Comptes » : les connectés en tête (s'ils existent), puis le
 *  catalogue groupé par catégorie — une tuile par connecteur, toutes visibles
 *  même sans compte (les non connectées sont atténuées, 285). */
function sectionComptes(
  objets: ObjetGrille[],
  nav: NavigationPage,
  pli: { plie: boolean; surPliage: () => void }
) {
  const comptes = objets.filter((objet): objet is ObjetCompte => objet.sorte === "compte");
  const tuiles = (liste: ObjetCompte[]) =>
    liste.map((objet) => (
      <TuileCompte key={objet.id} objet={objet} surOuverture={() => nav.ouvrir(objet.id)} />
    ));
  const groupes: { nom: string; tuiles: ReactNode[] }[] = [];
  const connectes = comptes.filter((objet) => objet.connecte);
  if (connectes.length > 0) groupes.push({ nom: "Connectés", tuiles: tuiles(connectes) });
  const categorie = (objet: ObjetCompte) => objet.connecteur.category || "Sans catégorie";
  const categories = [...new Set(comptes.filter((objet) => !objet.connecte).map(categorie))].sort((a, b) =>
    a.localeCompare(b, "fr")
  );
  for (const nom of categories) {
    groupes.push({
      nom,
      tuiles: tuiles(comptes.filter((objet) => !objet.connecte && categorie(objet) === nom)),
    });
  }
  return {
    nom: "Comptes",
    tuiles: [] as ReactNode[],
    groupes,
    compte: comptes.length,
    plie: pli.plie,
    surPliage: pli.surPliage,
  };
}

export function GrilleProviders({
  api,
  engineOn,
  webchatCharge,
  comptes,
  comptesDeplies,
  surDepliComptes,
  objets,
  afficher,
  surAfficher,
  nav,
}: {
  api: ProvidersApi;
  engineOn: boolean;
  /** Le statut des chats du web est lu : sans lui, les tuiles de chat attendent. */
  webchatCharge: boolean;
  /** La source des comptes (catalogue, comptes connectés, gestes). */
  comptes: ComptesApi;
  /** Le bloc « Comptes » est ouvert sous « Tout » : l'état vit dans la page,
   *  une fiche ouverte puis refermée le rend tel quel. */
  comptesDeplies: boolean;
  surDepliComptes: (deplies: boolean) => void;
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
  const plieComptes = blocComptesPlie(afficher, comptesDeplies, normaliser(recherche));
  // Les tuiles d'un bloc replié ne sont pas des affichées.
  const cachees = plieComptes ? visibles.filter((objet) => objet.famille === "compte").length : 0;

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
              {visibles.length - cachees} affichés · {objets.length} au total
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
              sections={FAMILLES.map((famille) => {
                const deLaFamille = visibles.filter((objet) => objet.famille === famille.cle);
                if (famille.cle === "compte") {
                  return sectionComptes(deLaFamille, nav, {
                    plie: plieComptes,
                    surPliage: () => surDepliComptes(plieComptes),
                  });
                }
                return {
                  nom: famille.nom,
                  tuiles: deLaFamille.map((objet) => (
                    <Tuile key={objet.id} objet={objet} surOuverture={() => nav.ouvrir(objet.id)} />
                  )),
                };
              })}
            />
            {/* Les chats du web arrivent avec leur statut : une ligne le temps
                qu'il vienne, rien d'imaginaire à leur place. */}
            {!webchatCharge && (
              <p className="mt-4 text-[12.5px] text-muted-foreground">Chats du web — chargement…</p>
            )}
            {/* Le catalogue des comptes vient du portail Nous : une ligne le
                temps de sa lecture (~600 ms), ou la cause de son refus. */}
            {!comptes.charge && !comptes.erreur && (
              <p className="mt-4 text-[12.5px] text-muted-foreground">Comptes — lecture du catalogue…</p>
            )}
            {comptes.erreur && (
              <p className="mt-4 text-[12.5px] text-destructive">Comptes — {comptes.erreur}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
