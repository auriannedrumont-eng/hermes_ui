"use client";

// La grille de Skills — l'entrée même, en page entière (DESIGN-EPURE §25 à
// §29, panneau réel lot 4 : §34 ; vocabulaire §73, filtres du téléphone §74) :
// une recherche, le compte, la porte « Skill catalog », les pastilles « Show »,
// le menu « Topic », les skills en tuiles par maison. « Importé » et
// « Intégrés » partent repliés ; sous « Importé », un sous-groupe par
// provenance ; 50 tuiles par maison, le reste se demande. Les états sont ceux
// du service : en attente (squelette), refus (« Réessayer »), moteur éteint
// (une ligne, la liste reste), aucun skill (« No skills installed. », le
// catalogue seul). La vue (filtres, plis, limites) vit dans la page : ouvrir
// une fiche puis revenir la rend telle quelle.

import { useMemo, type ReactNode } from "react";
import { Library, Search } from "lucide-react";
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
  MenuEtroit,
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
export const BANDEAU_SKILLS = "Hermes is off — the skill list is waiting for it to come back.";

const ERREUR_SKILLS =
  "The skill list couldn't be read: the service didn't respond or Hermes didn't return the list.";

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
        {desactive && <span className="shrink-0 text-[12.5px] text-hermes-strong">Disabled</span>}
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

/** Un sujet disparu (skill retiré) retombe sur « Tous les sujets ». */
const sujetEnCours = (valeur: string, sujets: Sujet[]) =>
  valeur !== "Toutes" && sujets.some((s) => s.cle === valeur) ? valeur : "Toutes";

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
  const enCours = sujetEnCours(valeur, sujets);
  return (
    <Select
      value={enCours === "Toutes" ? SUJET_TOUS : sujetVersValeur(enCours)}
      onValueChange={(v) => surChoix(valeurVersSujet(v))}
    >
      <SelectTrigger aria-label="Topic" className="h-8 w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={SUJET_TOUS}>All topics</SelectItem>
        {sujets.map((s) => (
          <SelectItem key={s.cle || SUJET_SANS} value={sujetVersValeur(s.cle)}>
            {s.nom}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Les filtres de la grille : les pastilles « Show » et le menu « Topic » à
 *  partir de sm ; sous 640 px, deux menus sur une ligne (DESIGN-EPURE §74). */
function FiltresSkills({
  vue,
  objets,
  sujets,
  surVue,
}: {
  vue: VueGrille;
  objets: ObjetSkill[];
  sujets: Sujet[];
  surVue: (patch: Partial<VueGrille>) => void;
}) {
  const choisir = (afficher: Affichage) => surVue({ afficher });
  const enCours = sujetEnCours(vue.sujet, sujets);
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-3">
      <div className="hidden flex-wrap items-center gap-2 sm:flex">
        <span className={`${ETIQUETTE} mr-1`}>Show</span>
        <Filtre
          nom="All"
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
      <div className="hidden items-center gap-2 sm:flex">
        <span className={ETIQUETTE}>Topic</span>
        <MenuSujet valeur={vue.sujet} sujets={sujets} surChoix={(sujet) => surVue({ sujet })} />
      </div>
      {/* Téléphone : les pastilles deviennent deux menus à étiquette dans le
          déclencheur — la bande collante passe de 243 à 108 px. */}
      <div className="flex w-full items-center gap-2 sm:hidden">
        <MenuEtroit
          etiquette="Show"
          valeur={vue.afficher}
          options={[
            { valeur: "Toutes", nom: `All ${objets.length}` },
            ...MAISONS.map((maison) => ({
              valeur: maison.cle,
              nom: `${maison.nom} ${compteMaison(objets, maison.cle)}`,
            })),
          ]}
          surChoix={(valeur) => choisir(valeur as Affichage)}
        />
        <MenuEtroit
          etiquette="Topic"
          valeur={enCours === "Toutes" ? SUJET_TOUS : sujetVersValeur(enCours)}
          options={[{ valeur: SUJET_TOUS, nom: "All topics" }, ...sujets.map((s) => ({ valeur: sujetVersValeur(s.cle), nom: s.nom }))]}
          surChoix={(valeur) => surVue({ sujet: valeurVersSujet(valeur) })}
        />
      </div>
    </div>
  );
}

/** Le compte en tête de la grille : ni pendant la lecture ni quand la liste
 *  n'a pas pu être lue — rien de faux à l'écran (l'erreur dit son « Retry »). */
function CompteSkills({ attente, erreur, affiches, total }: { attente: boolean; erreur: boolean; affiches: number; total: number }) {
  if (attente || erreur) return null;
  return (
    <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
      {affiches} shown · {total} installed
    </span>
  );
}

/** La phrase d'une grille vide : liste non lue → rien (l'erreur est au-dessus). */
function texteVideSkills(nombre: number, erreur: boolean): string {
  if (erreur) return "";
  return nombre === 0 ? "No skills installed." : "No results.";
}

/** L'en-tête de la grille : complet — recherche, compte, « Skill catalog », les
 *  filtres —, sans compte pendant l'attente, ou réduit au catalogue quand rien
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
  const porteCatalogue = (
    <Button id="porte-skills:upload" variant="outline" size="sm" onClick={() => nav.ouvrir("skills:upload")}>
      <Library aria-hidden="true" className="size-3.5" />
      Skill catalog
    </Button>
  );
  if (api.loaded && !api.error && api.skills.length === 0) {
    return (
      <EnTeteGrille>
        <div className="flex justify-end">{porteCatalogue}</div>
      </EnTeteGrille>
    );
  }
  return (
    <EnTeteGrille>
      {/* Étroit (téléphone), le compte et le catalogue passent sous la recherche :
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
            placeholder="Skill name or topic"
            aria-label="Search skills"
            className="h-10 border-border bg-background pl-9 text-sm"
          />
        </div>
        <CompteSkills attente={attente} erreur={!!api.error} affiches={affiches} total={api.skills.length} />
        {porteCatalogue}
      </div>
      <FiltresSkills vue={vue} objets={objets} sujets={sujets} surVue={surVue} />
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
    nav.dire("List reloaded.");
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
              <p className="text-[12.5px] text-muted-foreground">No skills installed.</p>
            ) : (
              <SectionsTuiles
                titres={vue.afficher === "Toutes"}
                vide={texteVideSkills(objets.length, !!api.error)}
                sections={sections}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
