"use client";

// La grille de Skills — l'entrée même, en page entière (DESIGN-EPURE §25 à
// §29, panneau réel lot 4 : §34) : une recherche, le compte, la porte
// « Upload », les pastilles « Afficher », le menu « Sujet », les skills en
// tuiles par maison. « Importé » et « Intégrés » partent repliés ; sous
// « Importé », un sous-groupe par provenance ; 50 tuiles par maison, le reste
// se demande. Les états sont ceux du service : en attente (squelette), refus
// (« Réessayer »), moteur éteint (une ligne, la liste reste), aucun skill
// (« Aucun skill installé. », « Upload » seul). La vue (filtres, plis,
// limites) vit dans la page : ouvrir une fiche puis revenir la rend telle quelle.

import { useMemo, type ReactNode } from "react";
import { Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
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
  MAISONS,
  PAR_PAGE,
  compteMaison,
  filtrerSkills,
  filtreEnCours,
  groupesImportes,
  objetsSkills,
  sujetsDe,
  type Affichage,
  type ObjetSkill,
  type Sujet,
  type VueGrille,
} from "@/components/settings/skills-objets";
import type { NavigationPage } from "@/components/settings/page-entiere";
import type { SkillsApi } from "@/hooks/use-skills";

/** Le bandeau du moteur éteint, pour les skills : sans lui, aucune liste. */
export const BANDEAU_SKILLS = "Hermes est éteint — la liste des skills attend son retour.";

const ERREUR_SKILLS =
  "La liste des skills n'a pas pu être lue : le service n'a pas répondu ou Hermes n'a pas rendu la liste.";

/** Une tuile : le nom, « désactivé » en couleur d'exception, ce que le skill
 *  fait. C'est un BOUTON qui porte l'id de sa porte : le « ‹ » lui rend le focus. */
function Tuile({ objet, surOuverture }: { objet: ObjetSkill; surOuverture: () => void }) {
  const desactive = !objet.skill.enabled;
  return (
    <button
      type="button"
      id={`porte-${objet.id}`}
      data-tuile={objet.nom}
      onClick={surOuverture}
      className="cursor-pointer rounded-lg border border-border px-4 py-3 text-left transition-colors hover:border-foreground/25 hover:bg-foreground/[3%]"
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{objet.nom}</span>
        {desactive && <span className="shrink-0 text-[12.5px] text-hermes-strong">désactivé</span>}
      </span>
      <span className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">
        {objet.resume}
      </span>
    </button>
  );
}

/** Le menu du sujet : au-delà de trois choix, un menu qui montre la valeur en
 *  cours. « Tous les sujets » — la pastille « Afficher » garde « Tout ».
 *  Radix refuse une valeur d'item vide : « tous » et « sans sujet » ont leur
 *  mot de passe, rendus à la clé de la vue. */
const SUJET_TOUS = "__tous__";
const SUJET_SANS = "__sans__";
const sujetVersValeur = (cle: string) => (cle === "" ? SUJET_SANS : cle);
const valeurVersSujet = (valeur: string) =>
  valeur === SUJET_TOUS ? "Toutes" : valeur === SUJET_SANS ? "" : valeur;

function MenuSujet({
  valeur,
  sujets,
  surChoix,
}: {
  /** La clé du sujet en cours : « Toutes », "" (sans sujet), ou une catégorie. */
  valeur: string;
  sujets: Sujet[];
  surChoix: (sujet: string) => void;
}) {
  // Un sujet disparu (skill retiré) retombe sur « Tous les sujets ».
  const enCours = valeur !== "Toutes" && sujets.some((s) => s.cle === valeur) ? valeur : "Toutes";
  return (
    <Select
      value={enCours === "Toutes" ? SUJET_TOUS : sujetVersValeur(enCours)}
      onValueChange={(v) => surChoix(valeurVersSujet(v))}
    >
      <SelectTrigger aria-label="Sujet" className="h-8 w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={SUJET_TOUS}>Tous les sujets</SelectItem>
        {sujets.map((s) => (
          <SelectItem key={s.cle || SUJET_SANS} value={sujetVersValeur(s.cle)}>
            {s.nom}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** L'en-tête de la grille : complet — recherche, compte, « Upload », pastilles,
 *  sujet —, sans compte pendant l'attente, ou réduit à « Upload » quand rien
 *  n'est installé (chercher dans le vide n'avance à rien). */
function EnTeteSkills({
  api,
  vue,
  objets,
  sujets,
  affiches,
  attente,
  surVue,
  nav,
}: {
  api: SkillsApi;
  vue: VueGrille;
  objets: ObjetSkill[];
  sujets: Sujet[];
  affiches: number;
  attente: boolean;
  surVue: (patch: Partial<VueGrille>) => void;
  nav: NavigationPage;
}) {
  const porteUpload = (
    <Button id="porte-skills:upload" variant="outline" size="sm" onClick={() => nav.ouvrir("skills:upload")}>
      <Upload aria-hidden="true" className="size-3.5" />
      Upload
    </Button>
  );
  if (api.loaded && !api.error && api.skills.length === 0) {
    return (
      <EnTeteGrille>
        <div className="flex justify-end">{porteUpload}</div>
      </EnTeteGrille>
    );
  }
  const choisir = (afficher: Affichage) => surVue({ afficher });
  return (
    <EnTeteGrille>
      {/* Étroit (téléphone), le compte et « Upload » passent sous la recherche :
          sans retour à la ligne, la recherche tombait à 50 px — un carré. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={vue.recherche}
            onChange={(e) => surVue({ recherche: e.target.value })}
            placeholder="Nom ou sujet d'un skill"
            aria-label="Rechercher un skill"
            className="h-10 border-border bg-background pl-9 text-sm"
          />
        </div>
        {!attente && (
          <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
            {affiches} affichés · {api.skills.length} installés
          </span>
        )}
        {porteUpload}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${ETIQUETTE} mr-1`}>Afficher</span>
          <Filtre
            nom="Tout"
            compte={objets.length}
            enCours={vue.afficher === "Toutes"}
            surChoix={() => choisir("Toutes")}
          />
          {MAISONS.map((maison) => (
            <Filtre
              key={maison.cle}
              nom={maison.nom}
              compte={compteMaison(objets, maison.cle)}
              enCours={vue.afficher === maison.cle}
              surChoix={() => choisir(maison.cle)}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className={ETIQUETTE}>Sujet</span>
          <MenuSujet valeur={vue.sujet} sujets={sujets} surChoix={(sujet) => surVue({ sujet })} />
        </div>
      </div>
    </EnTeteGrille>
  );
}

/** Les tuiles d'une liste d'objets, dans l'ordre de la grille. */
const tuilesDe = (objets: ObjetSkill[], nav: NavigationPage): ReactNode[] =>
  objets.map((objet) => (
    <Tuile key={objet.id} objet={objet} surOuverture={() => nav.ouvrir(objet.id)} />
  ));

/** Une maison de la grille : ses tuiles dans l'ordre, son pli (Importé et
 *  Intégrés partent repliés sous « Tout »), ses sous-groupes sous « Importé »,
 *  et sa limite de 50 tuiles. Un filtre en cours (recherche ou sujet) déplie
 *  tout : une maison repliée cacherait ce qu'il trouve. */
function sectionSkill(
  maison: (typeof MAISONS)[number],
  deLaMaison: ObjetSkill[],
  importes: SkillsApi["importes"],
  vue: VueGrille,
  surVue: (patch: Partial<VueGrille>) => void,
  nav: NavigationPage,
  filtre: boolean
) {
  const plie = maison.replie && !filtre && vue.deplie[maison.cle] !== true;
  const limite = vue.limite[maison.cle] ?? PAR_PAGE;
  const groupes = maison.cle === "hub" ? groupesImportes(deLaMaison, importes) : undefined;
  return {
    nom: maison.nom,
    tuiles: groupes ? [] : tuilesDe(deLaMaison, nav),
    groupes: groupes?.map((g) => ({ nom: g.nom, tuiles: tuilesDe(g.objets, nav) })),
    plie,
    surPliage: () => surVue({ deplie: { ...vue.deplie, [maison.cle]: plie } }),
    limite,
    surPlus: () => surVue({ limite: { ...vue.limite, [maison.cle]: limite + PAR_PAGE } }),
  };
}

/** Le compte des tuiles que les filtres laissent (maisons repliées comprises). */
const visiblesDe = (objets: ObjetSkill[], vue: VueGrille): ObjetSkill[] =>
  filtrerSkills(objets, vue.afficher, normaliser(vue.recherche), vue.sujet);

export function GrilleSkills({
  api,
  engineOn,
  vue,
  surVue,
  nav,
}: {
  api: SkillsApi;
  engineOn: boolean;
  vue: VueGrille;
  surVue: (patch: Partial<VueGrille>) => void;
  nav: NavigationPage;
}) {
  // En attente : aucune liste encore lue, et pas de refus.
  const attente = !api.loaded && !api.error;
  const objets = useMemo(() => objetsSkills(api.skills), [api.skills]);
  const sujets = useMemo(() => sujetsDe(api.skills), [api.skills]);
  const visibles = useMemo(() => visiblesDe(objets, vue), [objets, vue]);
  const filtre = filtreEnCours(vue.recherche, vue.sujet);
  const sections = MAISONS.map((maison) =>
    sectionSkill(
      maison,
      visibles.filter((objet) => objet.maison === maison.cle),
      api.importes,
      vue,
      surVue,
      nav,
      filtre
    )
  );

  function reessayer() {
    api.refresh();
    nav.dire("Liste relue.");
  }

  return (
    <div>
      <EnTeteSkills
        api={api}
        vue={vue}
        objets={objets}
        sujets={sujets}
        affiches={visibles.length}
        attente={attente}
        surVue={surVue}
        nav={nav}
      />
      <div className="mt-4">
        {api.action && <BandeauEtat>{api.action}</BandeauEtat>}
        {attente ? (
          <GrilleSquelette />
        ) : (
          <>
            {api.error && <ErreurListe message={ERREUR_SKILLS} surReessai={reessayer} />}
            {!engineOn && <BandeauEtat>{BANDEAU_SKILLS}</BandeauEtat>}
            {api.loaded && api.skills.length === 0 && !api.error ? (
              <p className="text-[12.5px] text-muted-foreground">Aucun skill installé.</p>
            ) : (
              <SectionsTuiles
                titres={vue.afficher === "Toutes"}
                vide={objets.length === 0 ? "Aucun skill installé." : "Aucun résultat."}
                sections={sections}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
