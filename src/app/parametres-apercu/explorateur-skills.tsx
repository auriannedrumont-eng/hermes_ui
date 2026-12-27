"use client";

// Les skills installés, en DEUX TEMPS et pleine largeur (DESIGN-EPURE §20) — plus
// de trois panneaux côte à côte. La GRILLE est l'ENTRÉE, comme celle de Providers —
// un seul chemin pour le même genre d'entrée (§24) : même en-tête (compte, « Upload » en
// haut à droite), les filtres en ligne (Afficher, Sujet), les skills en tuiles. Puis la
// FICHE du skill, un écran, où son texte s'édite SUR PLACE et se remet à son origine.
// « ‹ » et Échap reviennent, comme sur tout l'aperçu. Données de l'aperçu.
// Les gestes qui effacent — remettre le texte d'origine, désinstaller — se demandent
// sur place (DESIGN-EPURE §24), comme le retrait d'un provider.
// La grille aux bonnes dimensions (§24, lot 3) : dernière utilisation d'abord, maisons
// qui se replient (Importé, Intégrés), 50 tuiles à la fois, et l'en-tête — compte et
// pastilles — fixe en haut de la fenêtre pendant que les tuiles défilent. Une seule
// recherche sur l'aperçu, celle du rail (§39, retouche du 23/12) : elle voit les tuiles
// (recherche-tuiles.ts), la grille n'a plus son champ.

// Les gestes écrivent dans l'état de la page (DESIGN-EPURE §57) : installer ou créer un skill
// ajoute sa carte (donnees-ajouts.ts), le moteur éteint laisse ses gestes d'écriture inertes,
// « Uses » dit ce que le moteur connaît — un compte, pas une date.

import { useMemo, useState, type ReactNode } from "react";
import { ChevronRight, Library } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
  PAR_PAGE,
  PROVENANCES,
  SKILLS_INSTALLES,
  ajoutes,
  cleActif,
  cleDepliee,
  cleEtatApercu,
  cleLimite,
  cleFiltreOrigine,
  cleRetire,
  cleFiltreSujet,
  clesTexte,
  compteModifies,
  annonceUpdates,
  enregistreDe,
  etatEcran,
  nomSujet,
  parUtilisation,
  skillsTous,
  texteSkill,
  utilisationsDe,
  type EtatEcran,
  type SkillApercu,
  type SourceSkillsLecture,
} from "./donnees-ajouts";
import { lueChaine } from "./donnees-providers";
import { sourceSkillsDe as sourcePortePar } from "./donnees-ajouts";

const TOTAL = 236;

// L'état d'aperçu des grilles (cleEtatApercu, etatEcran, testsInactifs, estParcours) vit dans
// donnees-ajouts.ts : la fiche d'un catalogue et le lien « Updates » le lisent sans passer par ici.
/** L'état partagé de la page : ce qu'une ligne retient sous sa clé. */
type EtatPartage = { lire(cle: string): unknown; changer(cle: string, valeur: string | boolean | number): void };
type PorteVers = (id: string) => { id: string; porte: () => void };

// L'étiquette, la normalisation des textes et le filtre en pastille servent aussi à la
// grille de Providers (explorateur-providers.tsx) et à la loupe : une seule forme.
export const normaliser = (texte: string) => texte.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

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
        Cancel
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
const partis = (etat: EtatPartage) => skillsTous(etat).filter((s) => desinstalle(etat, s)).length;

/** Le volume d'une maison à l'écran : son compte réel, ce que l'aperçu a ajouté chez elle,
 *  diminué de ses désinstallations. */
function volume(etat: EtatPartage, maison: { cle: string; compte: number }): number {
  const deLaMaison = (s: SkillApercu) => s.origine === maison.cle;
  return (
    maison.compte +
    ajoutes(etat).filter((s) => deLaMaison(s) && !desinstalle(etat, s)).length -
    SKILLS_INSTALLES.filter((s) => deLaMaison(s) && desinstalle(etat, s)).length
  );
}

/** Ce qu'une SOURCE de skills fournit à la grille et aux fiches : la démonstration lit ses
 *  tables et écrit dans l'état de la page ; l'application passe la sienne — les listes du
 *  moteur et ses gestes, même signature. Les gestes qui parlent rendent la note du bas du
 *  volet (ou de la zone de texte) : l'écran ne connaît pas le moteur. */
export type SourceSkills = SourceSkillsLecture & {
  /** Ce que l'en-tête dit : « N installed ». */
  installes(): number;
  /** Combien la grille montre sous « All », hors désinstallés. */
  tous(): number;
  /** Les sujets du filtre « Topic », dans l'ordre des catégories. */
  sujets(): string[];
  /** Combien de tuiles une maison compte, filtre fermé. */
  volume(maison: { cle: string; compte: number }): number;
  /** Un skill que la grille ne montre plus : désinstallé d'un geste local de l'aperçu. */
  retire(skill: SkillApercu): boolean;
  actif(skill: SkillApercu): boolean;
  /** « Enabled ». */
  basculer(skill: SkillApercu, actif: boolean): void;
  /** « Uninstall… » confirmé : rend la note du bas du volet. */
  desinstaller(skill: SkillApercu): string;
  /** « Open folder » : rend la note du bas du volet. */
  ouvrirDossier(skill: SkillApercu): string;
  /** Le texte d'un skill : l'original (null quand la source ne le connaît pas, ou qu'aucun
   *  geste ne le remet), l'enregistré, le brouillon, et s'il est modifié par l'utilisatrice. */
  texte(skill: SkillApercu): {
    originale: string | null;
    enregistre: string;
    brouillon: string;
    modifieParVous: boolean;
  };
  poserBrouillon(skill: SkillApercu, texte: string): void;
  /** « Cancel » : le brouillon redevient l'enregistré. */
  annuler(skill: SkillApercu): void;
  /** « Save » et « Restore original » : rendent la note sous la zone. */
  enregistrer(skill: SkillApercu, texte: string): string;
  remettre(skill: SkillApercu): string;
  /** « Réessayer » après une erreur de liste : rend la note. */
  reessayer(): string;
};

/** La source de la démonstration : l'échantillon et les ajouts de l'aperçu, les gestes écrits
 *  dans l'état de la page — rien ne sort. */
export function sourceSkillsDApercu(etat: EtatPartage): SourceSkills {
  return {
    liste: () => skillsTous(etat),
    ecran: () => etatEcran(etat),
    modifies: () => compteModifies(etat),
    annonceUpdates: () => annonceUpdates(etat),
    installes: () => TOTAL + ajoutes(etat).length - partis(etat),
    tous: () => TOTAL - partis(etat),
    sujets: () => {
      const presences = new Set(SKILLS_INSTALLES.map((s) => s.categorie));
      return CATEGORIES_SKILL.filter((c) => presences.has(c));
    },
    volume: (maison) => volume(etat, maison),
    retire: (s) => desinstalle(etat, s),
    actif: (s) => (etat.lire(cleActif(s.nom)) as boolean | undefined) ?? s.actif,
    basculer: (s, actif) => etat.changer(cleActif(s.nom), actif),
    desinstaller: (s) => {
      etat.changer(cleRetire(s.nom), true);
      return `${s.nom} uninstalled — its folder goes to the Recycle Bin.`;
    },
    ouvrirDossier: (s) => `The folder for ${s.nom} is open in the file explorer.`,
    texte: (s) => {
      const enregistre = enregistreDe(s, etat);
      return {
        originale: s.moteur || s.origine === "Catalogue" ? texteSkill(s) : null,
        enregistre,
        brouillon: (etat.lire(clesTexte(s.nom).brouillon) as string | undefined) ?? enregistre,
        modifieParVous: false,
      };
    },
    poserBrouillon: (s, texte) => etat.changer(clesTexte(s.nom).brouillon, texte),
    annuler: (s) => etat.changer(clesTexte(s.nom).brouillon, enregistreDe(s, etat)),
    enregistrer: (s, texte) => {
      etat.changer(clesTexte(s.nom).texte, texte);
      return "Saved — takes effect in the next conversation.";
    },
    remettre: (s) => {
      etat.changer(clesTexte(s.nom).texte, texteSkill(s));
      etat.changer(clesTexte(s.nom).brouillon, texteSkill(s));
      return "Original version restored.";
    },
    reessayer: () => {
      etat.changer(cleEtatApercu, "normal");
      return "List reloaded — 236 skills.";
    },
  };
}

/** La source d'une grille ou d'une fiche : celle qu'on lui passe, sinon celle que l'état porte
 *  (SOURCE_SKILLS, donnees-ajouts.ts — l'application réelle), sinon la démonstration. */
export const sourceSkillsDe = (etat: EtatPartage, source?: SourceSkills): SourceSkills =>
  source ?? (sourcePortePar(etat) as SourceSkills | undefined) ?? sourceSkillsDApercu(etat);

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
      <SelectTrigger aria-label="Topic" className="h-8 w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Toutes">All topics</SelectItem>
        {sujets.map((s) => (
          <SelectItem key={s} value={s}>
            {nomSujet(s)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Le menu d'un filtre sur écran étroit (chantier 7, 411) : son étiquette puis le choix,
 *  sur une ligne. Sous 640 px il remplace les pastilles — la bande collante passe de 243
 *  à 108 px et la première tuile entre dans la moitié de l'écran. Le même menu porte le
 *  filtre « Show » de Providers. */
export function MenuEtroit({
  etiquette,
  valeur,
  options,
  surChoix,
}: {
  etiquette: string;
  valeur: string;
  options: { valeur: string; nom: string }[];
  surChoix: (valeur: string) => void;
}) {
  return (
    <Select value={valeur} onValueChange={surChoix}>
      <SelectTrigger aria-label={etiquette} size="sm" className="h-8 min-w-0 flex-1 gap-1 px-2 text-[12.5px]">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{etiquette}</span>
        <SelectValue className="min-w-0" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.valeur} value={option.valeur}>
            {option.nom}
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
        {!actif && <span className="shrink-0 text-[12.5px] text-hermes-strong">Disabled</span>}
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
export const BANDEAU_MOTEUR = "Engine off — last known state. Start it in Hermes › Engine.";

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
          Try again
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
          Show more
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

/** Un filtre en cours — un sujet choisi : la grille déplie tout. */
const filtreEnCours = (sujet: string) => sujet !== "Toutes";

/** Les tuiles d'une liste de skills, dans l'ordre de la grille. */
function tuilesDe(liste: SkillApercu[], source: SourceSkills, porteVers: PorteVers) {
  return liste.map((s) => (
    <Tuile
      key={s.nom}
      skill={s}
      actif={source.actif(s)}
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
  source: SourceSkills,
  porteVers: PorteVers
): GroupeTuiles[] | undefined {
  if (maison.cle === "Projets") {
    const projets = [...new Set(liste.map((s) => s.projet ?? "No project"))].sort((a, b) => a.localeCompare(b, "fr"));
    return projets.map((projet) => ({
      nom: projet,
      tuiles: tuilesDe(liste.filter((s) => (s.projet ?? "No project") === projet), source, porteVers),
    }));
  }
  if (maison.cle === "Catalogue") {
    const provenances = [...new Set(liste.map((s) => s.provenance ?? "Unknown source"))];
    provenances.sort((a, b) => rangProvenance(a) - rangProvenance(b));
    return provenances.map((provenance) => ({
      nom: provenance,
      tuiles: tuilesDe(liste.filter((s) => (s.provenance ?? "Unknown source") === provenance), source, porteVers),
    }));
  }
  return undefined;
}

/** Une maison de la grille des skills : ses tuiles dans l'ordre de la grille, son pli
 *  (Importé et Intégrés partent repliés), et sa limite de 50 tuiles. Un filtre en
 *  cours (un sujet choisi) déplie tout : une maison repliée cacherait ce qu'il trouve. */
function sectionSkill(
  maison: (typeof ORIGINES)[number],
  visibles: SkillApercu[],
  source: SourceSkills,
  etat: EtatPartage,
  porteVers: PorteVers,
  filtre: boolean
) {
  const plie = maison.replie && !filtre && etat.lire(cleDepliee(maison.cle)) !== true;
  const limite = (etat.lire(cleLimite(maison.cle)) as number | undefined) ?? PAR_PAGE;
  const deLaMaison = visibles.filter((s) => s.origine === maison.cle);
  const groupes = groupesDe(maison, deLaMaison, source, porteVers);
  return {
    nom: maison.nom,
    tuiles: groupes ? [] : tuilesDe(deLaMaison, source, porteVers),
    groupes,
    // Le compte à côté de l'étiquette : ce qu'une maison repliée cache se sait sans
    // l'ouvrir, comme un pli de l'onglet Hermes dit sa valeur (298) — le même nombre
    // que sa pastille ; sous un filtre, celui des résultats.
    compte: filtre ? deLaMaison.length : source.volume(maison),
    plie,
    // Repliée, le clic la déplie ; dépliée, le clic la replie.
    surPliage: () => etat.changer(cleDepliee(maison.cle), plie),
    limite,
    surPlus: () => etat.changer(cleLimite(maison.cle), limite + PAR_PAGE),
  };
}

/** Ce qu'une grille de skills reçoit : l'état de la page, les portes, la note du bas (le
 *  « Réessayer » d'une erreur la dit là) — et le moteur éteint, qui laisse ses gestes attendre. */
export type OutilsGrille = {
  etat: EtatPartage;
  porteVers: PorteVers;
  confirmer: (message: string) => void;
  moteurEteint: boolean;
  /** La source des listes et des gestes ; sans elle, celle que l'état porte, sinon la démonstration. */
  source?: SourceSkills;
};

/** L'en-tête de la grille des skills, selon l'état : complet — compte, « Upload », pastilles —,
 *  sans compte pendant l'attente ; rien quand rien n'est installé (la sortie vit alors à côté
 *  de la phrase du vide). */
function EnTeteSkills({
  ecran,
  source,
  porteVers,
  origine,
  surOrigine,
  sujet,
  surSujet,
  sujets,
  affiches,
}: {
  ecran: EtatEcran;
  source: SourceSkills;
  porteVers: PorteVers;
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
      <Library aria-hidden="true" className="size-3.5" />
      Skill catalog
    </Button>
  );
  if (ecran === "vide") return null;
  return (
    <EnTeteGrille>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="min-w-0 flex-1 text-[12.5px] text-muted-foreground tabular-nums">
          {ecran !== "chargement" && `${affiches} shown · ${source.installes()} installed`}
        </span>
        {porteUpload}
      </div>

      {/* Écran étroit : deux menus sur une ligne (chantier 7, 411) ; les pastilles au large. */}
      <div className="mt-4 flex items-center gap-2 sm:hidden">
        <MenuEtroit
          etiquette="Show"
          valeur={origine}
          options={[
            { valeur: "Toutes", nom: `All (${source.tous()})` },
            ...ORIGINES.map((o) => ({ valeur: o.cle, nom: `${o.nom} (${source.volume(o)})` })),
          ]}
          surChoix={surOrigine}
        />
        <MenuEtroit
          etiquette="Topic"
          valeur={sujet}
          options={[
            { valeur: "Toutes", nom: "All topics" },
            ...sujets.map((s) => ({ valeur: s, nom: nomSujet(s) })),
          ]}
          surChoix={surSujet}
        />
      </div>

      <div className="mt-4 hidden flex-wrap items-center gap-x-7 gap-y-3 sm:flex">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${ETIQUETTE} mr-1`}>Show</span>
          <Filtre nom="All" compte={source.tous()} enCours={origine === "Toutes"} surChoix={() => surOrigine("Toutes")} />
          {ORIGINES.map((o) => (
            <Filtre
              key={o.cle}
              nom={o.nom}
              compte={source.volume(o)}
              enCours={origine === o.cle}
              surChoix={() => surOrigine(o.cle)}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className={ETIQUETTE}>Topic</span>
          <MenuSujet valeur={sujet} sujets={sujets} surChoix={surSujet} />
        </div>
      </div>
    </EnTeteGrille>
  );
}

/** L'erreur de la liste des skills : la recherche du moteur ne répond pas (5024), le filtre
 *  local, lui, marche encore. */
const ERREUR_SKILLS =
  "The skill list could not be read: the engine search is down (5024). The local filter still works.";

/** Le corps de la grille des skills selon l'état : une phrase quand rien n'est installé,
 *  des tuiles grises en attente, l'erreur ou le bandeau du moteur éteint au-dessus de la
 *  liste qui reste — sinon les sections. */
function CorpsSkills({
  ecran,
  source,
  etat,
  porteVers,
  sujet,
  origine,
  visibles,
  surReessai,
}: {
  ecran: EtatEcran;
  source: SourceSkills;
  etat: EtatPartage;
  porteVers: PorteVers;
  sujet: string;
  origine: string;
  visibles: SkillApercu[];
  surReessai: () => void;
}) {
  // Rien d'installé : la phrase et, à côté, la seule sortie — « Skill catalog » (même porte
  // que le bouton d'en-tête), là où la question « comment j'ajoute » se pose.
  if (ecran === "vide") {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-[12.5px] text-muted-foreground">No skills installed.</p>
        <Button variant="outline" size="sm" onClick={() => porteVers("skills:decouvrir").porte()}>
          <Library aria-hidden="true" className="size-3.5" />
          Skill catalog
        </Button>
      </div>
    );
  }
  if (ecran === "chargement") return <GrilleSquelette />;
  return (
    <>
      {ecran === "erreur" && <ErreurListe message={ERREUR_SKILLS} surReessai={surReessai} />}
      {ecran === "moteur-eteint" && <BandeauEtat>{BANDEAU_MOTEUR}</BandeauEtat>}
      <SectionsTuiles
        titres={origine === "Toutes"}
        vide="No matching skills."
        sections={ORIGINES.map((maison) =>
          sectionSkill(maison, visibles, source, etat, porteVers, filtreEnCours(sujet))
        )}
      />
    </>
  );
}

/** La grille des skills : l'entrée même — compte, « Upload » en haut à droite (la porte des
 *  ajouts), filtres en ligne, tuiles sur toute la largeur, en sections par maison sous
 *  « All ». Ses filtres vivent dans l'état de la page : la loupe du rail les remet quand
 *  elle mène à une tuile (recherche-tuiles.ts), et ils tiennent d'une fiche à l'autre. Une
 *  grille d'ENTRÉE ne prend pas le focus à l'ouverture : il reste au rail. */
export function GrilleSkills({ etat, porteVers, confirmer, source: sourceDonnee }: OutilsGrille) {
  const source = sourceSkillsDe(etat, sourceDonnee);
  const origine = lueChaine(etat, cleFiltreOrigine, "Toutes");
  const sujet = lueChaine(etat, cleFiltreSujet, "Toutes");
  const ecran = source.ecran();

  const visibles = useMemo(
    () =>
      source
        .liste()
        .filter((s) => !source.retire(s))
        .filter((s) => (origine === "Toutes" || s.origine === origine) && (sujet === "Toutes" || s.categorie === sujet))
        .sort(parUtilisation),
    [origine, sujet, source]
  );

  /** Les sujets de la source, par volume réel. */
  const sujets = useMemo(() => source.sujets(), [source]);

  return (
    <div>
      <EnTeteSkills
        ecran={ecran}
        source={source}
        porteVers={porteVers}
        origine={origine}
        surOrigine={(valeur) => etat.changer(cleFiltreOrigine, valeur)}
        sujet={sujet}
        surSujet={(valeur) => etat.changer(cleFiltreSujet, valeur)}
        sujets={sujets}
        affiches={visibles.length}
      />
      <div className="mt-4">
        <CorpsSkills
          ecran={ecran}
          source={source}
          etat={etat}
          porteVers={porteVers}
          sujet={sujet}
          origine={origine}
          visibles={visibles}
          surReessai={() => confirmer(source.reessayer())}
        />
      </div>
    </div>
  );
}

// ── La fiche d'un skill et ses gestes (fin de explorateur-skills.tsx, DESIGN-EPURE §57) ──
/** Ce qu'une fiche de skill reçoit : l'état de la page, la note du bas du volet, le geste
 *  qui referme la fiche sur la grille — et le moteur éteint : ses gestes d'écriture attendent. */
type OutilsSkill = {
  etat: EtatPartage;
  confirmer: (message: string) => void;
  fermer: () => void;
  moteurEteint: boolean;
  /** La source des gestes de la fiche ; sans elle, celle que l'état porte, sinon la démonstration. */
  source?: SourceSkills;
};

/** Le texte d'un skill, éditable SUR PLACE : le brouillon, ses gestes (GestesTexte), et
 *  la note du dernier geste — sous la zone, au ras des gestes, effacée à la frappe. */
function TexteSkill({ skill, ...outils }: { skill: SkillApercu } & OutilsSkill) {
  const source = sourceSkillsDe(outils.etat, outils.source);
  const { originale, enregistre, brouillon, modifieParVous } = source.texte(skill);
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="mt-6 border-t border-border pt-6">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="texte-du-skill" className="text-sm font-medium">
          Skill text
        </label>
        <span className="font-mono text-[12px] text-muted-foreground">SKILL.md</span>
      </div>
      <Textarea
        id="texte-du-skill"
        value={brouillon}
        onChange={(e) => {
          source.poserBrouillon(skill, e.target.value);
          setNote(null);
        }}
        spellCheck={false}
        className="mt-3 min-h-[320px] resize-y p-4 font-mono text-[12.5px] leading-relaxed"
      />
      <GestesTexte
        skill={skill}
        source={source}
        originale={originale}
        enregistre={enregistre}
        brouillon={brouillon}
        modifieParVous={modifieParVous}
        note={note}
        surNote={setNote}
        inerte={outils.moteurEteint}
      />
    </div>
  );
}

/** Les gestes du texte, sous la zone : le compte, la note du dernier geste, et — seulement
 *  quand ils ont à faire — « Annuler » et « Enregistrer » (un brouillon à enregistrer),
 *  « Remettre d'origine » (au repos, quand une origine existe et que le texte en diffère).
 *  Remettre efface le texte enregistré : le geste se DEMANDE sur place, comme un retrait,
 *  et ne se montre pas pendant l'édition — « Annuler » est alors le seul à effacer. Moteur
 *  éteint, « Enregistrer » et « Remettre d'origine » attendent : le brouillon, lui, se corrige. */
function GestesTexte({
  skill,
  source,
  originale,
  enregistre,
  brouillon,
  modifieParVous,
  note,
  surNote,
  inerte,
}: {
  skill: SkillApercu;
  source: SourceSkills;
  originale: string | null;
  enregistre: string;
  brouillon: string;
  modifieParVous: boolean;
  note: string | null;
  surNote: (note: string | null) => void;
  inerte: boolean;
}) {
  const [demande, setDemande] = useState(false);
  const modifie = brouillon !== enregistre;
  // Remettre se propose quand l'utilisatrice a modifié le skill, ou quand une origine connue diffère.
  const remettrePossible = modifieParVous || (originale !== null && brouillon !== originale);
  if (demande) {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-2.5">
        <Confirmation
          message={`Restore ${skill.nom} to its original text?`}
          libelle="Restore"
          surAnnulation={() => setDemande(false)}
          surConfirmation={() => {
            setDemande(false);
            surNote(source.remettre(skill));
          }}
        />
      </div>
    );
  }
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
      <span className="text-[12.5px] text-muted-foreground tabular-nums">
        {note ??
          `${brouillon.split("\n").length} lines · ${brouillon.length} characters${modifie ? " · unsaved" : ""}`}
      </span>
      <div className="flex flex-wrap gap-2.5">
        {!modifie && remettrePossible && (
          <Button variant="outline" disabled={inerte} onClick={() => setDemande(true)}>
            Restore original
          </Button>
        )}
        {modifie && (
          <Button variant="outline" onClick={() => source.annuler(skill)}>
            Cancel
          </Button>
        )}
        {modifie && (
          <Button
            variant="primary"
            disabled={inerte}
            onClick={() => surNote(source.enregistrer(skill, brouillon))}
          >
            Save
          </Button>
        )}
      </div>
    </div>
  );
}

/** Les gestes d'un skill, en bas de sa fiche : « Ouvrir le dossier », et « Désinstaller… »
 *  (pas pour le Moteur, qui se désactive seulement). Désinstaller efface : le geste se
 *  demande sur place, puis la fiche se referme sur la grille sans sa tuile — la note vient
 *  après, sinon le retour l'efface. Moteur éteint, « Uninstall… » attend. */
function GestesSkill({ skill, ...outils }: { skill: SkillApercu } & OutilsSkill) {
  const source = sourceSkillsDe(outils.etat, outils.source);
  const [demande, setDemande] = useState(false);
  if (demande) {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-border pt-6">
        <Confirmation
          message={`Uninstall ${skill.nom}? Its folder goes to the Recycle Bin.`}
          libelle="Uninstall"
          surAnnulation={() => setDemande(false)}
          surConfirmation={() => {
            const note = source.desinstaller(skill);
            outils.fermer();
            outils.confirmer(note);
          }}
        />
      </div>
    );
  }
  return (
    <div className="mt-6 flex flex-wrap gap-2.5 border-t border-border pt-6">
      <Button
        variant="outline"
        onClick={() => outils.confirmer(source.ouvrirDossier(skill))}
      >
        Open folder
      </Button>
      {!skill.moteur && (
        <Button variant="outline" disabled={outils.moteurEteint} onClick={() => setDemande(true)}>
          Uninstall…
        </Button>
      )}
    </div>
  );
}

/** La source d'un skill en une ligne : sa maison, le projet s'il en a un, la provenance de
 *  ce qui vient du catalogue (« Imported — Official »). */
function sourceDe(skill: SkillApercu): string {
  if (skill.projet) return `By project — ${skill.projet}`;
  if (skill.provenance) return `Imported — ${skill.provenance}`;
  return ORIGINES.find((o) => o.cle === skill.origine)?.source ?? skill.origine;
}

/** La fiche d'un skill : ce qu'il fait, d'où il vient, où il vit, combien de fois il a servi —
 *  et son texte, éditable sur place. « Ouvrir le dossier », « Désinstaller… » (pas pour le
 *  Moteur, qui se désactive seulement). Le chemin du dossier s'écrit en entier : c'est la
 *  chose qu'on vient lire. */
export function FicheSkill({ skill, ...outils }: { skill: SkillApercu } & OutilsSkill) {
  const source = sourceSkillsDe(outils.etat, outils.source);
  const lignes = [
    ["Source", sourceDe(skill)],
    ["Topic", nomSujet(skill.categorie)],
    ["Folder", skill.dossier],
    ["Uses", utilisationsDe(skill.utilisations)],
  ] as const;
  const actif = source.actif(skill);
  return (
    <div>
      <p className="text-sm leading-relaxed text-muted-foreground">{skill.resume}</p>
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
        {lignes.map(([nom, valeur]) => (
          <div key={nom} className="contents">
            <dt className="text-muted-foreground">{nom}</dt>
            <dd className="min-w-0 break-all">{valeur}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
        <span>Enabled</span>
        <Switch
          checked={actif}
          disabled={outils.moteurEteint}
          onCheckedChange={(v) => source.basculer(skill, v)}
          aria-label={actif ? `Disable ${skill.nom}` : `Enable ${skill.nom}`}
        />
      </div>
      <TexteSkill skill={skill} {...outils} />
      <GestesSkill skill={skill} {...outils} />
      {skill.moteur && (
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
          Built-in: it can be disabled but not removed.
        </p>
      )}
    </div>
  );
}
