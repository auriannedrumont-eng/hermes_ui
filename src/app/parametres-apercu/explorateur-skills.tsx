"use client";

// Les skills installés, en DEUX TEMPS et pleine largeur (DESIGN-EPURE §20) — plus
// de trois panneaux côte à côte. La GRILLE est l'ENTRÉE, comme celle de Providers —
// un seul chemin pour le même genre d'entrée (§24) : même en-tête (recherche, compte,
// « Upload » en haut à droite), les filtres en ligne (Afficher, Sujet), les skills en
// tuiles. Puis la FICHE du skill, un écran, où son texte s'édite SUR PLACE et se remet
// à son origine. « ‹ » et Échap reviennent, comme sur tout l'aperçu. Données de l'aperçu.
// Les gestes qui effacent — remettre le texte d'origine, désinstaller — se demandent
// sur place (DESIGN-EPURE §24), comme le retrait d'un provider.
// La grille aux bonnes dimensions (§24, lot 3) : dernière utilisation d'abord, maisons
// qui se replient (Importé, Intégrés), 50 tuiles à la fois, et l'en-tête — recherche et
// pastilles — fixe en haut de la fenêtre pendant que les tuiles défilent.

import { useMemo, useState, type ReactNode } from "react";
import { ChevronRight, Search, Upload } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  CATEGORIES_SKILL,
  ORIGINES,
  PROVENANCES,
  SKILLS_INSTALLES,
  cleActif,
  cleRetire,
  depuis,
  nomSujet,
  parDerniereUtilisation,
  type SkillApercu,
} from "./donnees-ajouts";

const TOTAL = 236;
/** Une grille de 236 objets se parcourt par 50 tuiles : la suite se demande d'un clic. */
const PAR_PAGE = 50;

/** L'état que l'aperçu montre des deux grilles — la passe des états (DESIGN-EPURE §24) : le
 *  sélecteur du pied de page le règle ; le vrai panneau, lui, le lira de ses appels. */
export const cleEtatApercu = "apercu:etat";
export type EtatEcran = "normal" | "chargement" | "vide" | "erreur" | "moteur-eteint" | "premier-demarrage";
/** L'état d'écran en cours ; « normal » quand le sélecteur n'en a pas posé. */
export const etatEcran = (etat: { lire(cle: string): unknown }): EtatEcran => {
  const valeur = etat.lire(cleEtatApercu);
  return typeof valeur === "string" ? (valeur as EtatEcran) : "normal";
};
/** Le moteur ne répond pas : la liste reste lisible, ses gestes de test attendent. */
export const testsInactifs = (etat: { lire(cle: string): unknown }) => etatEcran(etat) === "moteur-eteint";
/** Providers sans un seul fournisseur : le parcours guidé prend l'écran. */
export const estParcours = (ecran: EtatEcran) => ecran === "vide" || ecran === "premier-demarrage";
/** L'état partagé de la page : ce qu'une ligne retient sous sa clé. */
type EtatPartage = { lire(cle: string): unknown; changer(cle: string, valeur: string | boolean | number): void };
type PorteVers = (id: string) => { id: string; porte: () => void };

// L'étiquette, la recherche et le filtre en pastille servent aussi à la grille de
// Providers (explorateur-providers.tsx) : une seule forme pour les deux grilles.
export const normaliser = (texte: string) => texte.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

/** Le texte d'un skill tel que l'éditeur le montre : un SKILL.md. */
function texteSkill(s: SkillApercu): string {
  return [
    "---",
    `name: ${s.nom}`,
    `description: ${s.resume}`,
    "---",
    "",
    `# ${s.nom}`,
    "",
    "## Quand l'utiliser",
    "",
    s.resume,
    "",
    "## Les étapes",
    "",
    "1. Lire ce qui est demandé.",
    "2. …",
  ].join("\n");
}

export const ETIQUETTE = "text-[12.5px] font-medium uppercase tracking-wide text-muted-foreground";

/** Un geste qui efface se demande sur place : la question, puis « Annuler » et le geste.
 *  Sert aux skills et aux providers (le retrait d'un objet, d'une clé). */
export function Confirmation({
  message,
  libelle,
  surAnnulation,
  surConfirmation,
}: {
  message: string;
  libelle: string;
  surAnnulation: () => void;
  surConfirmation: () => void;
}) {
  return (
    <>
      <span className="min-w-0 flex-1 text-[12.5px]">{message}</span>
      <Button variant="outline" size="sm" onClick={surAnnulation}>
        Annuler
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={surConfirmation}
      >
        {libelle}
      </Button>
    </>
  );
}

/** Un refus sous un champ d'ajout : le mot de l'exception, dans sa couleur. */
export function Refus({ texte }: { texte: string }) {
  return <li className="-mx-2 px-2 text-[12.5px] text-destructive">{texte}</li>;
}

/** Un skill désinstallé depuis l'aperçu n'est plus dans la grille. */
const desinstalle = (etat: EtatPartage, s: SkillApercu) => etat.lire(cleRetire(s.nom)) === true;

/** Combien de skills sont partis : le compte « installés » en tient compte. */
const partis = (etat: EtatPartage) => SKILLS_INSTALLES.filter((s) => desinstalle(etat, s)).length;

/** Le volume d'une maison à l'écran : son compte réel, diminué de ses désinstallations. */
function volume(etat: EtatPartage, maison: { cle: string; compte: number }): number {
  return maison.compte - SKILLS_INSTALLES.filter((s) => s.origine === maison.cle && desinstalle(etat, s)).length;
}

/** Un filtre en pastille : un nom, son volume ; celui en cours prend la teinte de la marque. */
export function Filtre({
  nom,
  compte,
  enCours,
  surChoix,
}: {
  nom: string;
  compte: number;
  enCours: boolean;
  surChoix: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={enCours}
      onClick={surChoix}
      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
        enCours
          ? "border-hermes-strong/40 bg-hermes-soft text-foreground"
          : "border-border text-muted-foreground hover:bg-foreground/5"
      }`}
    >
      {nom}
      <span className="ml-1.5 tabular-nums text-muted-foreground">{compte}</span>
    </button>
  );
}

/** Le menu du sujet : au-delà de trois choix, un menu qui montre la valeur en cours. */
function MenuSujet({
  valeur,
  sujets,
  surChoix,
}: {
  valeur: string;
  sujets: string[];
  surChoix: (v: string) => void;
}) {
  return (
    <Select value={valeur} onValueChange={surChoix}>
      <SelectTrigger aria-label="Sujet" className="h-8 w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Toutes">Tous les sujets</SelectItem>
        {sujets.map((s) => (
          <SelectItem key={s} value={s}>
            {nomSujet(s)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Une tuile : le nom du skill, ce qu'il fait, « désactivé » en couleur d'exception. Elle
 *  est un BOUTON (DESIGN-EPURE §24, lot 4) : ni « option, non sélectionnée » à un lecteur
 *  d'écran ni flèches promises par une liste fausse ; et elle porte l'id de sa porte, pour
 *  que le « ‹ Retour » de la fiche lui rende le focus. */
function Tuile({ skill, actif, surOuverture }: { skill: SkillApercu; actif: boolean; surOuverture: () => void }) {
  return (
    <button
      type="button"
      id={`porte-skills:fiche:${skill.nom}`}
      data-tuile={skill.nom}
      onClick={surOuverture}
      className="cursor-pointer rounded-lg border border-border px-4 py-3 text-left transition-colors hover:border-foreground/25 hover:bg-foreground/[3%]"
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{skill.nom}</span>
        {!actif && <span className="shrink-0 text-[12.5px] text-hermes-strong">désactivé</span>}
      </span>
      <span className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{skill.resume}</span>
    </button>
  );
}

/** L'en-tête d'une grille — sa recherche, son compte, « Upload », puis ses filtres —
 *  reste en haut de la fenêtre pendant que les tuiles défilent (DESIGN-EPURE §24). Il
 *  prend toute la largeur de la colonne, marge intérieure de la page comprise. */
export function EnTeteGrille({ children }: { children: ReactNode }) {
  return (
    <div className="sticky top-0 z-10 -mx-5 -mt-4 border-b border-border bg-card px-5 pt-4 pb-3 sm:-mx-6 sm:px-6">
      {children}
    </div>
  );
}

/** Le squelette d'une grille qui attend : des tuiles grises dans ses colonnes — l'attente
 *  est un squelette dans la liste, jamais un spinner central (COMPOSANTS.md). */
export function GrilleSquelette({ nombre = 8 }: { nombre?: number }) {
  return (
    <div aria-hidden="true" className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
      {Array.from({ length: nombre }, (_, i) => (
        <Skeleton key={i} className="h-[76px] rounded-lg" />
      ))}
    </div>
  );
}

/** Le bandeau court du moteur éteint : une ligne, sans action — l'action de reprise est dans
 *  Hermes › Engine, seule maison de l'état (DESIGN-SECTIONS-v2, P13). */
export const BANDEAU_MOTEUR = "Moteur éteint — dernier relevé. Le démarrer dans Hermes › Engine.";

export function BandeauEtat({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mb-4 text-[12.5px] text-muted-foreground">
      {children}
    </p>
  );
}

/** L'erreur d'une liste : un bandeau au-dessus, la liste reste lisible (elle ne se vide
 *  jamais), et « Réessayer » relance la lecture — ici, il rend la liste de l'aperçu. */
export function ErreurListe({ message, surReessai }: { message: string; surReessai: () => void }) {
  return (
    <Alert variant="destructive" className="mb-4">
      <AlertDescription>
        <p>{message}</p>
        <Button variant="outline" size="sm" className="mt-1" onClick={surReessai}>
          Réessayer
        </Button>
      </AlertDescription>
    </Alert>
  );
}

/** Une section de la grille : sous « Tout », sa maison — l'étiquette se replie d'un clic —
 *  puis ses tuiles en colonnes automatiques ; au-delà de la limite, un bouton montre la
 *  suite. Une seule maison à l'écran (une pastille) : pas d'étiquette, la pastille la dit
 *  déjà. Sert aux skills et aux providers : une seule forme pour les deux grilles. */
type GroupeTuiles = { nom: string; tuiles: ReactNode[] };
type SectionTuiles = {
  nom: string;
  tuiles: ReactNode[];
  /** Des sous-groupes sous un petit titre — le projet d'un skill « Par projet », sa
   *  provenance « Importé » — au lieu d'une liste à plat. */
  groupes?: GroupeTuiles[];
  /** Sous « Tout » : la maison est repliée sur son étiquette. */
  plie?: boolean;
  surPliage?: () => void;
  /** Le nombre de tuiles de la maison, dit à côté de son étiquette repliable :
   *  ce qu'elle cache se sait sans l'ouvrir. */
  compte?: number;
  /** Combien de tuiles sont montrées ; le reste se demande. */
  limite?: number;
  surPlus?: () => void;
};

/** Le nombre de tuiles d'une section, groupée ou non. */
const nombreTuiles = (section: SectionTuiles) =>
  section.groupes
    ? section.groupes.reduce((total, groupe) => total + groupe.tuiles.length, 0)
    : section.tuiles.length;

/** La grille d'une liste de tuiles : colonnes automatiques, 240 px au moins. */
function Grille({ tuiles }: { tuiles: ReactNode[] }) {
  return (
    <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">{tuiles}</div>
  );
}

/** Les groupes coupés à la limite de tuiles : chacun garde ses tuiles, dans l'ordre ; un
 *  groupe que la limite vide ne se rend pas. */
function couperGroupes(groupes: GroupeTuiles[], limite: number | undefined): GroupeTuiles[] {
  const coupes: GroupeTuiles[] = [];
  let reste = limite ?? Infinity;
  for (const groupe of groupes) {
    const prises = groupe.tuiles.slice(0, Math.max(0, reste));
    reste -= prises.length;
    if (prises.length > 0) coupes.push({ nom: groupe.nom, tuiles: prises });
  }
  return coupes;
}

/** Les tuiles d'une section : à plat, ou sous le petit titre de leur groupe. La limite
 *  coupe l'ensemble, groupes compris. */
function CorpsSection({ section }: { section: SectionTuiles }) {
  if (!section.groupes) {
    const montrees = section.limite === undefined ? section.tuiles : section.tuiles.slice(0, section.limite);
    return <Grille tuiles={montrees} />;
  }
  return (
    <div className="space-y-5">
      {couperGroupes(section.groupes, section.limite).map((groupe) => (
        <div key={groupe.nom}>
          <h3 className="mb-2.5 text-[12.5px] text-muted-foreground">{groupe.nom}</h3>
          <Grille tuiles={groupe.tuiles} />
        </div>
      ))}
    </div>
  );
}

function SectionGrille({ section, titres }: { section: SectionTuiles; titres: boolean }) {
  const repliable = titres && section.surPliage !== undefined;
  const plie = repliable && section.plie === true;
  const total = nombreTuiles(section);
  const reste = total - Math.min(total, section.limite ?? total);
  return (
    <section>
      {titres &&
        (repliable ? (
          <h2 className="mb-3">
            <button
              type="button"
              aria-expanded={!plie}
              onClick={section.surPliage}
              className="flex cursor-pointer items-center gap-1 rounded-md outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <ChevronRight
                aria-hidden="true"
                className={`size-4 text-muted-foreground transition-transform ${plie ? "" : "rotate-90"}`}
              />
              <span className={ETIQUETTE}>{section.nom}</span>
              {section.compte !== undefined && (
                <span className="text-[12.5px] tabular-nums text-muted-foreground">{section.compte}</span>
              )}
            </button>
          </h2>
        ) : (
          <h2 className={`${ETIQUETTE} mb-3`}>{section.nom}</h2>
        ))}
      {!plie && <CorpsSection section={section} />}
      {!plie && reste > 0 && (
        <Button variant="outline" size="sm" className="mt-4" onClick={section.surPlus}>
          Afficher plus
          <span className="tabular-nums text-muted-foreground">({reste})</span>
        </Button>
      )}
    </section>
  );
}

export function SectionsTuiles({
  titres,
  sections,
  vide,
}: {
  titres: boolean;
  sections: SectionTuiles[];
  vide: string;
}) {
  const remplies = sections.filter((section) => nombreTuiles(section) > 0);
  if (remplies.length === 0) return <p className="text-[12.5px] text-muted-foreground">{vide}</p>;
  return (
    <div className="space-y-6">
      {remplies.map((section) => (
        <SectionGrille key={section.nom} section={section} titres={titres} />
      ))}
    </div>
  );
}

/** Un filtre en cours — une recherche tapée ou un sujet choisi : la grille déplie tout. */
const filtreEnCours = (recherche: string, sujet: string) => recherche.trim() !== "" || sujet !== "Toutes";

/** Les deux clés de la grille des skills, dans l'état de la page : une maison dépliée
 *  (Importé et Intégrés partent repliés), et combien de tuiles elle montre. Aller voir
 *  une fiche et revenir les rend telles quelles. */
export const cleDepliee = (maison: string) => `skills:deplie:${maison}`;
export const cleLimite = (maison: string) => `skills:limite:${maison}`;

/** Les tuiles d'une liste de skills, dans l'ordre de la grille. */
function tuilesDe(liste: SkillApercu[], etat: EtatPartage, porteVers: PorteVers) {
  return liste.map((s) => (
    <Tuile
      key={s.nom}
      skill={s}
      actif={(etat.lire(cleActif(s.nom)) as boolean | undefined) ?? s.actif}
      surOuverture={() => porteVers(`skills:fiche:${s.nom}`).porte()}
    />
  ));
}

/** L'ordre de lecture des provenances : celle qui n'est pas dans la table passe en dernier. */
const rangProvenance = (provenance: string) => {
  const rang = (PROVENANCES as readonly string[]).indexOf(provenance);
  return rang < 0 ? PROVENANCES.length : rang;
};

/** Les sous-groupes d'une maison (DESIGN-EPURE §24, lot 5) : un par projet sous « Par
 *  projet », par nom ; un par provenance sous « Importé », l'officiel d'abord. Les autres
 *  maisons restent à plat. Un groupe sans tuile ne se montre pas. */
function groupesDe(
  maison: (typeof ORIGINES)[number],
  liste: SkillApercu[],
  etat: EtatPartage,
  porteVers: PorteVers
): GroupeTuiles[] | undefined {
  if (maison.cle === "Projets") {
    const projets = [...new Set(liste.map((s) => s.projet ?? "Sans projet"))].sort((a, b) => a.localeCompare(b, "fr"));
    return projets.map((projet) => ({
      nom: projet,
      tuiles: tuilesDe(liste.filter((s) => (s.projet ?? "Sans projet") === projet), etat, porteVers),
    }));
  }
  if (maison.cle === "Catalogue") {
    const provenances = [...new Set(liste.map((s) => s.provenance ?? "Provenance inconnue"))];
    provenances.sort((a, b) => rangProvenance(a) - rangProvenance(b));
    return provenances.map((provenance) => ({
      nom: provenance,
      tuiles: tuilesDe(liste.filter((s) => (s.provenance ?? "Provenance inconnue") === provenance), etat, porteVers),
    }));
  }
  return undefined;
}

/** Une maison de la grille des skills : ses tuiles dans l'ordre de la grille, son pli
 *  (Importé et Intégrés partent repliés), et sa limite de 50 tuiles. Un filtre en
 *  cours (recherche ou sujet) déplie tout : une maison repliée cacherait ce qu'il trouve. */
function sectionSkill(
  maison: (typeof ORIGINES)[number],
  visibles: SkillApercu[],
  etat: EtatPartage,
  porteVers: PorteVers,
  filtre: boolean
) {
  const plie = maison.replie && !filtre && etat.lire(cleDepliee(maison.cle)) !== true;
  const limite = (etat.lire(cleLimite(maison.cle)) as number | undefined) ?? PAR_PAGE;
  const deLaMaison = visibles.filter((s) => s.origine === maison.cle);
  const groupes = groupesDe(maison, deLaMaison, etat, porteVers);
  return {
    nom: maison.nom,
    tuiles: groupes ? [] : tuilesDe(deLaMaison, etat, porteVers),
    groupes,
    // Le compte à côté de l'étiquette : ce qu'une maison repliée cache se sait sans
    // l'ouvrir, comme un pli de l'onglet Hermes dit sa valeur (298) — le même nombre
    // que sa pastille ; sous une recherche, celui des résultats.
    compte: filtre ? deLaMaison.length : volume(etat, maison),
    plie,
    // Repliée, le clic la déplie ; dépliée, le clic la replie.
    surPliage: () => etat.changer(cleDepliee(maison.cle), plie),
    limite,
    surPlus: () => etat.changer(cleLimite(maison.cle), limite + PAR_PAGE),
  };
}

/** Ce que la grille de Skills reçoit : l'état de la page, les portes, et la note du bas
 *  (le « Réessayer » d'une erreur la dit là). */
export type OutilsGrille = { etat: EtatPartage; porteVers: PorteVers; confirmer: (message: string) => void };

/** L'en-tête de la grille des skills, selon l'état : complet — recherche, compte, « Upload »,
 *  pastilles —, sans compte pendant l'attente, ou réduit à « Upload » quand rien n'est
 *  installé (chercher dans le vide n'avance à rien). */
function EnTeteSkills({
  ecran,
  etat,
  porteVers,
  recherche,
  surRecherche,
  origine,
  surOrigine,
  sujet,
  surSujet,
  sujets,
  affiches,
}: {
  ecran: EtatEcran;
  etat: EtatPartage;
  porteVers: PorteVers;
  recherche: string;
  surRecherche: (valeur: string) => void;
  origine: string;
  surOrigine: (valeur: string) => void;
  sujet: string;
  surSujet: (valeur: string) => void;
  sujets: string[];
  affiches: number;
}) {
  const porteUpload = (
    <Button
      id="porte-skills:decouvrir"
      variant="outline"
      size="sm"
      onClick={() => porteVers("skills:decouvrir").porte()}
    >
      <Upload aria-hidden="true" className="size-3.5" />
      Upload
    </Button>
  );
  if (ecran === "vide") {
    return (
      <EnTeteGrille>
        <div className="flex justify-end">{porteUpload}</div>
      </EnTeteGrille>
    );
  }
  return (
    <EnTeteGrille>
      <div className="flex items-center gap-4">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={recherche}
            onChange={(e) => surRecherche(e.target.value)}
            placeholder="Nom ou sujet d'un skill"
            aria-label="Rechercher un skill"
            className="h-10 border-border bg-background pl-9 text-sm"
          />
        </div>
        {ecran !== "chargement" && (
          <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
            {affiches} affichés · {TOTAL - partis(etat)} installés
          </span>
        )}
        {porteUpload}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${ETIQUETTE} mr-1`}>Afficher</span>
          <Filtre nom="Tout" compte={TOTAL - partis(etat)} enCours={origine === "Toutes"} surChoix={() => surOrigine("Toutes")} />
          {ORIGINES.map((o) => (
            <Filtre
              key={o.cle}
              nom={o.nom}
              compte={volume(etat, o)}
              enCours={origine === o.cle}
              surChoix={() => surOrigine(o.cle)}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className={ETIQUETTE}>Sujet</span>
          <MenuSujet valeur={sujet} sujets={sujets} surChoix={surSujet} />
        </div>
      </div>
    </EnTeteGrille>
  );
}

/** L'erreur de la liste des skills : la recherche du moteur ne répond pas (5024), le filtre
 *  local, lui, marche encore. */
const ERREUR_SKILLS =
  "La liste des skills n'a pas pu être lue : la recherche du moteur est en panne (5024). Le filtre local marche encore.";

/** Le corps de la grille des skills selon l'état : une phrase quand rien n'est installé,
 *  des tuiles grises en attente, l'erreur ou le bandeau du moteur éteint au-dessus de la
 *  liste qui reste — sinon les sections. */
function CorpsSkills({
  ecran,
  etat,
  porteVers,
  recherche,
  sujet,
  origine,
  visibles,
  surReessai,
}: {
  ecran: EtatEcran;
  etat: EtatPartage;
  porteVers: PorteVers;
  recherche: string;
  sujet: string;
  origine: string;
  visibles: SkillApercu[];
  surReessai: () => void;
}) {
  if (ecran === "vide") return <p className="text-[12.5px] text-muted-foreground">Aucun skill installé.</p>;
  if (ecran === "chargement") return <GrilleSquelette />;
  return (
    <>
      {ecran === "erreur" && <ErreurListe message={ERREUR_SKILLS} surReessai={surReessai} />}
      {ecran === "moteur-eteint" && <BandeauEtat>{BANDEAU_MOTEUR}</BandeauEtat>}
      <SectionsTuiles
        titres={origine === "Toutes"}
        vide="Aucun skill ne répond."
        sections={ORIGINES.map((maison) =>
          sectionSkill(maison, visibles, etat, porteVers, filtreEnCours(recherche, sujet))
        )}
      />
    </>
  );
}

/** La grille des skills : l'entrée même — recherche, compte, « Upload » en haut à
 *  droite (la porte des ajouts), filtres en ligne, tuiles sur toute la largeur, en
 *  sections par maison sous « Tout ». Une grille d'ENTRÉE ne prend pas le focus pour
 *  sa recherche : à l'ouverture, le focus reste au rail. */
export function GrilleSkills({ etat, porteVers, confirmer }: OutilsGrille) {
  const [recherche, setRecherche] = useState("");
  const [origine, setOrigine] = useState("Toutes");
  const [sujet, setSujet] = useState("Toutes");
  const ecran = etatEcran(etat);

  const visibles = useMemo(() => {
    const terme = normaliser(recherche);
    return SKILLS_INSTALLES.filter((s) => !desinstalle(etat, s))
      .filter(
        (s) =>
          (origine === "Toutes" || s.origine === origine) &&
          (sujet === "Toutes" || s.categorie === sujet) &&
          (!terme || normaliser(`${s.nom} ${s.resume} ${s.categorie} ${nomSujet(s.categorie)}`).includes(terme))
      )
      .sort(parDerniereUtilisation);
  }, [recherche, origine, sujet, etat]);

  /** Les sujets de l'échantillon, par volume réel. */
  const sujets = useMemo(() => {
    const presences = new Set(SKILLS_INSTALLES.map((s) => s.categorie));
    return CATEGORIES_SKILL.filter((c) => presences.has(c));
  }, []);

  return (
    <div>
      <EnTeteSkills
        ecran={ecran}
        etat={etat}
        porteVers={porteVers}
        recherche={recherche}
        surRecherche={setRecherche}
        origine={origine}
        surOrigine={setOrigine}
        sujet={sujet}
        surSujet={setSujet}
        sujets={sujets}
        affiches={visibles.length}
      />
      <div className="mt-4">
        <CorpsSkills
          ecran={ecran}
          etat={etat}
          porteVers={porteVers}
          recherche={recherche}
          sujet={sujet}
          origine={origine}
          visibles={visibles}
          surReessai={() => {
            etat.changer(cleEtatApercu, "normal");
            confirmer("Liste relue — 236 skills.");
          }}
        />
      </div>
    </div>
  );
}

/** Les clés du texte d'un skill : le texte enregistré, et le brouillon en cours. */
export function clesEditeur(nom: string) {
  return { texte: `skills:texte:${nom}`, brouillon: `skills:brouillon:${nom}` };
}

/** Ce qu'une fiche de skill reçoit : l'état de la page, la note du bas du volet, et le
 *  geste qui referme la fiche sur la grille. */
type OutilsSkill = { etat: EtatPartage; confirmer: (message: string) => void; fermer: () => void };

/** Le texte d'un skill, éditable SUR PLACE : le brouillon, ses gestes (GestesTexte), et
 *  la note du dernier geste — sous la zone, au ras des gestes, effacée à la frappe. */
function TexteSkill({ skill, etat }: { skill: SkillApercu } & OutilsSkill) {
  const cles = clesEditeur(skill.nom);
  const originale = texteSkill(skill);
  const enregistre =
    (etat.lire(cles.texte) as string | undefined) ??
    (skill.modifie ? `${originale}\n\n${skill.modifie}` : originale);
  const brouillon = (etat.lire(cles.brouillon) as string | undefined) ?? enregistre;
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="mt-6 border-t border-border pt-6">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="texte-du-skill" className="text-sm font-medium">
          Texte du skill
        </label>
        <span className="font-mono text-[12px] text-muted-foreground">SKILL.md</span>
      </div>
      <Textarea
        id="texte-du-skill"
        value={brouillon}
        onChange={(e) => {
          etat.changer(cles.brouillon, e.target.value);
          setNote(null);
        }}
        spellCheck={false}
        className="mt-3 min-h-[320px] resize-y p-4 font-mono text-[12.5px] leading-relaxed"
      />
      <GestesTexte
        skill={skill}
        etat={etat}
        originale={originale}
        enregistre={enregistre}
        brouillon={brouillon}
        note={note}
        surNote={setNote}
      />
    </div>
  );
}

/** Les gestes du texte, sous la zone : le compte, la note du dernier geste, et — seulement
 *  quand ils ont à faire — « Annuler » et « Enregistrer » (un brouillon à enregistrer),
 *  « Remettre d'origine » (au repos, quand une origine existe et que le texte en diffère).
 *  Remettre efface le texte enregistré : le geste se DEMANDE sur place, comme un retrait,
 *  et ne se montre pas pendant l'édition — « Annuler » est alors le seul à effacer. */
function GestesTexte({
  skill,
  etat,
  originale,
  enregistre,
  brouillon,
  note,
  surNote,
}: {
  skill: SkillApercu;
  etat: EtatPartage;
  originale: string;
  enregistre: string;
  brouillon: string;
  note: string | null;
  surNote: (note: string | null) => void;
}) {
  const cles = clesEditeur(skill.nom);
  const [demande, setDemande] = useState(false);
  const modifie = brouillon !== enregistre;
  const remettrePossible = Boolean(skill.moteur || skill.origine === "Catalogue") && brouillon !== originale;
  if (demande) {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-2.5">
        <Confirmation
          message={`Remettre ${skill.nom} à son texte d'origine ?`}
          libelle="Remettre"
          surAnnulation={() => setDemande(false)}
          surConfirmation={() => {
            etat.changer(cles.texte, originale);
            etat.changer(cles.brouillon, originale);
            setDemande(false);
            surNote("Version d'origine restaurée.");
          }}
        />
      </div>
    );
  }
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
      <span className="text-[12.5px] text-muted-foreground tabular-nums">
        {note ??
          `${brouillon.split("\n").length} lignes · ${brouillon.length} caractères${modifie ? " · non enregistré" : ""}`}
      </span>
      <div className="flex flex-wrap gap-2.5">
        {!modifie && remettrePossible && (
          <Button variant="outline" onClick={() => setDemande(true)}>
            Remettre d&apos;origine
          </Button>
        )}
        {modifie && (
          <Button variant="outline" onClick={() => etat.changer(cles.brouillon, enregistre)}>
            Annuler
          </Button>
        )}
        {modifie && (
          <Button
            variant="primary"
            onClick={() => {
              etat.changer(cles.texte, brouillon);
              surNote("Enregistré — pris en compte à la prochaine conversation.");
            }}
          >
            Enregistrer
          </Button>
        )}
      </div>
    </div>
  );
}

/** Les gestes d'un skill, en bas de sa fiche : « Ouvrir le dossier », et « Désinstaller… »
 *  (pas pour le Moteur, qui se désactive seulement). Désinstaller efface : le geste se
 *  demande sur place, puis la fiche se referme sur la grille sans sa tuile — la note vient
 *  après, sinon le retour l'efface. */
function GestesSkill({ skill, ...outils }: { skill: SkillApercu } & OutilsSkill) {
  const [demande, setDemande] = useState(false);
  if (demande) {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-border pt-6">
        <Confirmation
          message={`Désinstaller ${skill.nom} ? Son dossier part à la corbeille.`}
          libelle="Désinstaller"
          surAnnulation={() => setDemande(false)}
          surConfirmation={() => {
            outils.etat.changer(cleRetire(skill.nom), true);
            outils.fermer();
            outils.confirmer(`${skill.nom} désinstallé — son dossier part à la corbeille.`);
          }}
        />
      </div>
    );
  }
  return (
    <div className="mt-6 flex flex-wrap gap-2.5 border-t border-border pt-6">
      <Button
        variant="outline"
        onClick={() => outils.confirmer(`Dossier de ${skill.nom} ouvert dans l'explorateur.`)}
      >
        Ouvrir le dossier
      </Button>
      {!skill.moteur && (
        <Button variant="outline" onClick={() => setDemande(true)}>
          Désinstaller…
        </Button>
      )}
    </div>
  );
}

/** La source d'un skill en une ligne : sa maison, le projet s'il en a un, la provenance de
 *  ce qui vient du catalogue (« Importé — Officiel »). */
function sourceDe(skill: SkillApercu): string {
  if (skill.projet) return `Par projet — ${skill.projet}`;
  if (skill.provenance) return `Importé — ${skill.provenance}`;
  return ORIGINES.find((o) => o.cle === skill.origine)?.source ?? skill.origine;
}

/** La fiche d'un skill : ce qu'il fait, d'où il vient, où il vit, son état — et son
 *  texte, éditable sur place. « Ouvrir le dossier », « Désinstaller… » (pas pour le
 *  Moteur, qui se désactive seulement). */
export function FicheSkill({ skill, ...outils }: { skill: SkillApercu } & OutilsSkill) {
  const lignes = [
    ["Source", sourceDe(skill)],
    ["Sujet", nomSujet(skill.categorie)],
    ["Dossier", skill.dossier],
    ["Dernière utilisation", depuis(skill.utiliseJours)],
  ] as const;
  const actif = (outils.etat.lire(cleActif(skill.nom)) as boolean | undefined) ?? skill.actif;
  return (
    <div>
      <p className="text-sm leading-relaxed text-muted-foreground">{skill.resume}</p>
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
        {lignes.map(([nom, valeur]) => (
          <div key={nom} className="contents">
            <dt className="text-muted-foreground">{nom}</dt>
            <dd className="min-w-0 truncate">{valeur}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
        <span>Activé</span>
        <Switch
          checked={actif}
          onCheckedChange={(v) => outils.etat.changer(cleActif(skill.nom), v)}
          aria-label={actif ? `Désactiver ${skill.nom}` : `Activer ${skill.nom}`}
        />
      </div>
      <TexteSkill skill={skill} {...outils} />
      <GestesSkill skill={skill} {...outils} />
      {skill.moteur && (
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
          Fourni avec Hermes : il se désactive, ne se supprime pas.
        </p>
      )}
    </div>
  );
}
