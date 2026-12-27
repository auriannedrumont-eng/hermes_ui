"use client";
// Le panneau des Paramètres : le cadre, le rail, la loupe, le volet, les notes du bas — et la
// navigation. Il demande tout ce qu'il dessine à sa source (source.ts) ; l'aperçu d'exemple en
// construit une (page.tsx), le panneau réel construira la sienne.
import { useMemo, useRef, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { classesDuCadre, NotesVolet, pageLargePour, RailParametres, SelecteurSections } from "./coquille";
import { cleEcart, LigneEcart } from "./ecarts-origine";
import { EntreeOuverte, EntreeTitre } from "./entrees";
import { useNavigationParametres } from "./navigation";
import { LoupeRecherche, ResultatsRecherche } from "./recherche-reglages";
import type { SourceParametres } from "./source";

export function Parametres({
  source,
  piedDePage,
}: {
  source: SourceParametres;
  /** Ce qui se dessine sous les notes du volet (le pied de l'aperçu, sur les grilles à état). */
  piedDePage?: (pageLarge: boolean) => ReactNode;
}) {
  // Le bouton « ‹ Retour » : Échap et le focus passent par lui (posé par le hook, lu par lui).
  const boutonRetour = useRef<HTMLButtonElement | null>(null);
  const nav = useNavigationParametres(source, boutonRetour);
  const entreeParId = useMemo(
    () => Object.fromEntries(source.entrees.map((entree) => [entree.id, entree])),
    [source.entrees]
  );
  const pageLarge = pageLargePour(nav.entree, source.grilles);
  const cadre = classesDuCadre(pageLarge);

  return (
    <main className={cadre.page}>
      {/* `overflow-clip` plutôt que `overflow-hidden` : un ancêtre `hidden` devient le
          conteneur de défilement du `sticky` et l'en-tête des grilles ne se fixe plus. */}
      <div className={cadre.cadre}>
        <RailParametres
          menu={source.menu}
          entree={nav.entree}
          choisir={nav.choisirEntree}
          alerteDe={source.alerteDe}
          alerteHermes={source.alerteHermes}
          loupe={<LoupeRecherche mots={nav.recherche.mots} surMots={nav.recherche.ecrire} />}
        />

        {/* L'entrée ouverte — ou l'écran ouvert, à la place de la liste ; la recherche d'un réglage,
            puis la liste des réglages modifiés, prennent leur place le temps de leurs mots */}
        <div className={`min-w-0 flex-1 px-5 pt-6 pb-10 sm:px-[34px] ${cadre.marge}`}>
          {/* En écran étroit le rail n'a pas la place : la loupe passe au-dessus du menu des sections. */}
          <div className="mb-5 sm:hidden">
            <LoupeRecherche cadre mots={nav.recherche.mots} surMots={nav.recherche.ecrire} />
          </div>
          {nav.vue ? null : (
            <SelecteurSections menu={source.menu} entree={nav.entree} choisir={nav.choisirEntree} />
          )}
          {nav.vue ? (
            <div className="max-w-[760px]">
              <ResultatsRecherche {...nav.vue} />
            </div>
          ) : nav.ecranOuvert ? (
            <section aria-labelledby="titre-ecran">
              <button
                ref={boutonRetour}
                type="button"
                onClick={nav.retour}
                className="-ml-2 mb-3 inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted/60"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
                {nav.libelle}
              </button>
              <h1 id="titre-ecran" className="text-[19px] font-bold tracking-tight">
                {nav.ecranOuvert.titre}
              </h1>
              <div className="mt-4 [&>*:first-child]:mt-0">{nav.ecranOuvert.corps}</div>
              {nav.ecranOuvert.pied && (
                <div className="mt-6 flex items-center justify-end gap-2">{nav.ecranOuvert.pied}</div>
              )}
              {nav.confirmation && (
                <p role="status" className="mt-3 text-[12.5px] text-muted-foreground">
                  {nav.confirmation}
                </p>
              )}
            </section>
          ) : nav.entree === source.menu.hermes.id ? (
            source.entreeHermes({
              outils: nav.outils,
              pli: nav.pli,
              surPli: nav.setPli,
              confirmation: nav.confirmation,
            })
          ) : (
            <>
              <EntreeTitre
                entree={entreeParId[nav.entree]}
                etat={source.etat}
                porteVers={nav.outils.porteVers}
              />
              <EntreeOuverte
                {...nav.outils}
                entree={entreeParId[nav.entree]}
                pli={nav.pli}
                surPli={nav.setPli}
                grille={source.grilles[nav.entree]}
              />
            </>
          )}

          {/* Ce qui attend et les renvois se disent ici, jamais sur une ligne — l'écart à la
              valeur d'origine aussi : une ligne par portée et par compte, sa question ne survit
              ni à une autre page ni à un réglage de plus. */}
          <NotesVolet
            attente={nav.attente}
            note={nav.note}
            avant={
              <LigneEcart
                key={cleEcart(nav.entree, nav.ecran, nav.ecarts.length)}
                nb={nav.ecarts.length}
                surListe={nav.listeEcarts.ouvrir}
                surRetablir={nav.retablir}
              />
            }
          />

          {piedDePage?.(pageLarge)}
        </div>
      </div>
    </main>
  );
}
