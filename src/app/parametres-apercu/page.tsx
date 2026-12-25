"use client";

// Page d'aperçu — l'entrée « Hermes » avec la ligne « nom + valeur »
// (design/parametres-v7/DESIGN-EPURE.md), et les neuf autres entrées du rail,
// dessinées depuis leurs données (donnees-ajouts.ts, donnees-application.ts)
// sur le même modèle. Skills et Providers s'ouvrent sur leur grille, en pleine
// largeur (explorateur-skills.tsx, explorateur-providers.tsx). Aucune donnée
// réelle : vue de conception, hors du panneau Paramètres.
// Au repos les plis sont fermés, un seul s'ouvre à la fois ; un pli ouvert se
// marque par une teinte pâle de la marque ; un écran ouvert remplace la liste,
// « ‹ Model » ou Échap revient. L'effet d'un réglage
// (au redémarrage…) ne s'écrit pas sur sa ligne : il se dit en bas du volet
// quand un réglage attend. Un réglage qui s'écarte de sa valeur d'origine porte un
// point gris dans la marge de sa ligne ; la ligne du bas dit l'écart, ouvre leur liste
// et les rétablit (ecarts-origine.tsx, DESIGN-EPURE §40).
import { Fragment, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import {
  ArrowUpRight,
  Brain,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  FileText,
  HardDrive,
  Minus,
  Palette,
  Plus,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  ENTREES_AJOUTS,
  cleEtatApercu,
  etatEcran,
  majDisponible,
  skillDe,
  testsInactifs,
  type EtatEcran,
} from "./donnees-ajouts";
import { alarmeProviders } from "./donnees-providers";
import { ENTREES_APPLICATION, alarmeSysteme } from "./donnees-application";
import { FicheSkill, GrilleSkills } from "./explorateur-skills";
import { GrilleProviders, UploadProviders, ficheProviders } from "./explorateur-providers";
import { FUSEAUX_HORAIRES } from "./fuseaux-horaires";
import { BoutonSave, CommandesRapides, ecranDeHermes, type OutilsEcran } from "./ecrans-hermes";
import { CIBLES_HERMES, TITRES_ECRANS_HERMES } from "./recherche-hermes";
import {
  ETAT_HERMES_VIDE,
  annonceAccesOutils,
  annonceAutomation,
  annonceCapacites,
  annonceCommandes,
  annonceContexte,
  annonceDonneesPerso,
  annonceExperts,
  annonceGardeFous,
  annonceImport,
  annonceInstructions,
  annonceLimites,
  annonceLimitesAgent,
  annonceMemoire,
  annonceMetriques,
  annonceMoteur,
  annonceObjectifs,
  annoncePersonnalite,
  annoncePointsDeRetour,
  annonceProfilActif,
  annonceRegles,
  annonceReseauLocal,
  annonceSortie,
  annonceSubagents,
  annonceSupervision,
  annonceTaches,
  annonceTerminal,
  annonceOutil,
  annonceWeb,
  annonceViePrivee,
  annonceWorktrees,
  type EtatHermes,
  type MajHermes,
  alarmeHermes,
} from "./etat-hermes";
import {
  LoupeRecherche,
  ResultatsRecherche,
  ANCRE_TITRE_ENTREE,
  ancrePli,
  ancreLigne,
  cibleDuRenvoi,
  ciblesDesEntrees,
  ciblesHermes,
  useAllerA,
  useRechercheReglages,
  type Cible,
  type Origine,
  type PileEcrans,
} from "./recherche-reglages";
import { ciblesCherchables, ouvrirLaVoie } from "./recherche-tuiles";
import {
  LigneEcart,
  ancresModifiees,
  cleEcart,
  ecartsDeLaPortee,
  estModifiee,
  estReglee,
  phraseRetablis,
  regleursDesEntrees,
  remettreOrigine,
  useListeEcarts,
  vueListe,
} from "./ecarts-origine";
import type {
  BoutonPied,
  CibleRenvoi,
  EcranDonnee,
  ElementListe,
  EntreeDonnees,
  EtatLecture,
  Exception,
  ExceptionDerivee,
  GroupeDonnee,
  GroupeEcran,
  LienEcran,
  LigneAjout,
  LigneEcran,
  PliDonnee,
  Valeur,
  ValeurDerivee,
} from "./donnees-types";

const MODELES = ["hermes-4-70b", "hermes-4-405b", "glm-5.4", "glm-4.7"];
const EFFORTS = ["Off", "Low", "Medium", "High", "Max"];
const TACHES_AUXILIAIRES = [
  "Conversation title",
  "Automatic compression",
  "Image description",
  "Review",
  "Skill curator",
];
const TITRES_PLIS: Record<string, string> = {
  model: "Model",
  instructions: "Instructions",
  memoire: "Memory & context",
  capabilities: "Capabilities",
  permissions: "Permissions",
  privacy: "Privacy",
  limites: "Limits",
  automation: "Automation",
  commandes: "Quick commands",
  profiles: "Profiles",
  engine: "Engine",
};
const EFFETS = {
  redemarrage: "on engine restart",
  conversation: "in the next conversation",
  session: "in the next session",
  message: "in the next message",
} as const;
type Effet = keyof typeof EFFETS;
type Attente = Partial<Record<Effet, string[]>>;

/** Un réglage attend : son effet se dit en bas du volet, jamais sur sa ligne. */
function avecMarque(attente: Attente, effet: Effet, id: string): Attente {
  return { ...attente, [effet]: [...new Set([...(attente[effet] ?? []), id])] };
}

/** Des réglages reprennent leur valeur d'origine : l'attente les oublie. */
function sansCles(attente: Attente, cles: string[]): Attente {
  return Object.fromEntries(
    (Object.keys(EFFETS) as Effet[]).map((effet) => [
      effet,
      (attente[effet] ?? []).filter((id) => !cles.includes(id)),
    ])
  );
}
const ECRANS_A_DESSINER: Record<string, string> = {
  personnalite: "Personality & style",
  regles: "Rules & blocklist",
  coffre: "Saved logins",
  taches: "Scheduled jobs",
  objectifs: "Goals & reminders",
  "autres-hermes": "Agent profiles",
  emporter: "Import & export",
  connexion: "Engine connection",
  etapes: "Engine steps",
  "maj-moteur": "Engine update",
};
const HERMES = { icon: Cpu, id: "hermes", label: "Hermes" };
const AJOUTS = [
  { icon: FileText, id: "skills", label: "Skills", alerte: true },
  { icon: Server, id: "providers", label: "Providers", alerte: true },
  { icon: Wrench, id: "outils", label: "Tools & extensions" },
];
const APPLICATION = [
  { icon: Clock, id: "conversations", label: "Conversations" },
  { icon: Brain, id: "modes", label: "Modes" },
  { icon: Palette, id: "appearance", label: "Appearance" },
  { icon: SlidersHorizontal, id: "general", label: "General" },
  { icon: ShieldCheck, id: "donnees", label: "Data & Privacy" },
  { icon: HardDrive, id: "systeme", label: "System", alerte: true },
];
/** Les entrées dans l'ordre du rail : la loupe range ses résultats par entrée, dans cet ordre. */
const ORDRE_RAIL = [HERMES, ...AJOUTS, ...APPLICATION].map((entree) => entree.id);

// Les dix entrées dessinées depuis leurs données, et ce qu'il en faut pour le
// « ‹ Retour » et le titre des écrans restés à dessiner.
const ENTREES: EntreeDonnees[] = [...ENTREES_AJOUTS, ...ENTREES_APPLICATION];
const ENTREE_PAR_ID: Record<string, EntreeDonnees> = Object.fromEntries(
  ENTREES.map((entree) => [entree.id, entree] as const)
);
const TITRE_DU_PLI: Record<string, string> = {
  ...TITRES_PLIS,
  ...Object.fromEntries(ENTREES.flatMap((entree) => entree.plis.map((pli) => [pli.id, pli.titre] as const))),
};
const ECRANS_PAR_ID: Record<string, EcranDonnee> = Object.fromEntries(
  ENTREES.flatMap((entree) => entree.ecrans.map((ecran) => [ecran.id, ecran] as const))
);
const TITRE_ECRAN: Record<string, string> = {
  ...ECRANS_A_DESSINER,
  ...Object.fromEntries(ENTREES.flatMap((entree) => Object.entries(entree.ecransNonDessines))),
};
/** Tout ce que la loupe cherche : les réglages d'Hermes, puis ceux des entrées dessinées
 *  depuis leurs données, dans l'ordre du rail. */
const CIBLES: Cible[] = [
  ...ciblesHermes(CIBLES_HERMES, { plis: TITRE_DU_PLI, ecrans: TITRES_ECRANS_HERMES }),
  ...ciblesDesEntrees(ENTREES),
];
/** Les réglages des entrées, à leur clé d'état : l'écart à la valeur d'origine se lit ici (§40). */
const REGLEURS = regleursDesEntrees(ENTREES);

const nombre = (n: number) => n.toLocaleString("en-US");

/** Étiquette d'un groupe : la même forme dans le rail et dans le volet. */
function Etiquette({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`mb-1 mt-4 text-[12.5px] font-medium tracking-wide text-muted-foreground uppercase ${className}`}
    >
      {children}
    </p>
  );
}

function EntreeRail({
  icon: Icon,
  label,
  actif = false,
}: {
  icon: LucideIcon;
  label: string;
  actif?: boolean;
}) {
  return (
    <span
      className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] ${
        actif
          ? "bg-hermes-soft font-semibold text-hermes-text"
          : "font-medium text-muted-foreground"
      }`}
    >
      <Icon className="size-[14px]" />
      {label}
    </span>
  );
}

/** Un groupe de lignes : 24 px au-dessus, un filet court entre les lignes ; `entete` y pose
 *  un titre de la classe d'un pli fermé, sa valeur en gris, à la place de l'étiquette. */
function Liste({ libelle, note, entete, children }: { libelle?: string; note?: string; entete?: { texte: string; valeur?: string }; children: ReactNode }) {
  return (
    <div className="mt-6">
      {libelle && <Etiquette>{libelle}</Etiquette>}
      {entete && (
        <div className={`${CLASSE_TITRE_PLI} flex w-full`}>
          <span className="min-w-0 flex-1 truncate">{entete.texte}</span>
          {entete.valeur && <span className="min-w-0 truncate font-normal text-muted-foreground">{entete.valeur}</span>}
        </div>
      )}
      <ul>{children}</ul>
      <NoteDeListe note={note} />
    </div>
  );
}

/** La teinte d'arrivée de la recherche s'efface d'elle-même : chaque ligne passe en douceur. */
const FILET_LIGNE =
  "relative -mx-2 px-2 transition-colors duration-700 first:before:hidden before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border";
/** Une ligne repérée par la recherche reçoit le clavier : un contour visible, comme une entrée du rail. */
const ANCRE_LIGNE = "rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
// `flex-wrap` : sous 640 px, une commande large (menu, champ, segmenté) passe sous son nom (307) ; au-dessus, tout tient.
const CORPS_LIGNE = "flex min-h-11 flex-wrap items-center gap-3 py-1.5 text-sm";

type LigneProps = {
  nom: string;
  valeur?: ReactNode;
  commande?: ReactNode;
  /** La ligne entière ouvre un écran : flèche ›. */
  porte?: () => void;
  /** La ligne mène à une autre section : flèche ↗. */
  renvoi?: () => void;
  id?: string;
  /** L'ancre de la ligne : la recherche d'un réglage l'amène en vue. */
  ancre?: string;
  /** Inerte : le nom passe en gris, la commande est désactivée (`selon`). */
  inerte?: boolean;
  /** Le nom se replie au lieu d'être coupé : une phrase entière (changelog). */
  entier?: boolean;
  /** Modifié : la valeur n'est pas celle d'origine — un point gris dans la marge,
   *  le nom ne bouge pas (DESIGN-EPURE §40). */
  modifie?: boolean;
  /** Un mot sous la ligne, sur toute sa largeur : ce qu'elle ne dit pas (DESIGN-EPURE §59). */
  sous?: ReactNode;
};

/** Le mot sous une ligne : absent, rien — la ligne garde sa hauteur (DESIGN-EPURE §59). */
function SousLigne({ sous }: { sous?: ReactNode }) {
  if (!sous) return null;
  return <div className="basis-full pb-1.5 text-[12.5px] text-muted-foreground">{sous}</div>;
}

/** La note d'un groupe de pli : absente, rien (la règle du Conseil n'est pas un réglage). */
function NoteDeListe({ note }: { note?: string }) {
  if (!note) return null;
  return <p className="mt-2 text-[12.5px] text-muted-foreground">{note}</p>;
}

/** Les options d'un menu : une liste, ou ce que l'état en laisse (une voix sans le modèle de l'autre). */
function optionsDe(ligne: Extract<LigneEcran, { kind: "choix" }>, etat: EtatLecture): string[] {
  return typeof ligne.options === "function" ? ligne.options(etat) : ligne.options;
}

/** Le point d'un réglage modifié : dans la marge de la ligne (8 px), à la hauteur de la PREMIÈRE
 *  ligne du nom — en écran étroit la commande passe sous le nom, et le centre de la ligne
 *  tomberait entre les deux (vu à 375 px : le point flottait à côté du menu). */
const POINT_MODIFIE =
  "pointer-events-none absolute top-[7.5px] -left-2 size-[5px] rounded-full bg-foreground/50";

/** La marque d'un réglage modifié (§40) : un point gris dans la marge de la ligne (8 px), le
 *  nom ne bouge pas ; et le mot, pour qui ne voit pas le point. */
function MarqueModifie({ modifie }: { modifie: boolean }) {
  if (!modifie) return null;
  return (
    <>
      <span aria-hidden="true" className={POINT_MODIFIE} />
      <span className="sr-only"> — changed</span>
    </>
  );
}

/** Une ligne de réglage : un nom, et UNE chose à droite — une valeur, une
 *  commande ou une flèche. */
function Ligne({ nom, valeur, commande, porte, renvoi, id, ancre, inerte = false, entier = false, modifie = false, sous }: LigneProps) {
  const corps = (
    <>
      {/* Le nom et sa marque vivent dans une même boîte `relative` : le point se cale sur la
          première ligne du nom ; les points de suite restent au nom (bloc interne). */}
      <span className={`relative min-w-0 flex-1 max-sm:min-w-[45%] ${inerte ? "text-muted-foreground" : ""}`}>
        <span className={`block ${entier ? "whitespace-normal break-words" : "truncate max-sm:whitespace-normal"}`}>{nom}</span>
        <MarqueModifie modifie={modifie} />
      </span>
      {valeur !== undefined && (
        <span className="min-w-0 max-w-[60%] shrink truncate text-muted-foreground">
          {valeur}
        </span>
      )}
      {commande}
      {porte && (
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      )}
      {renvoi && (
        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      )}
      <SousLigne sous={sous} />
    </>
  );
  if (porte ?? renvoi) {
    return (
      <li id={ancre} tabIndex={-1} className={`${FILET_LIGNE} ${ANCRE_LIGNE}`}>
        <button
          type="button"
          id={id ? `porte-${id}` : undefined}
          data-reglage={id}
          onClick={porte ?? renvoi}
          disabled={inerte}
          className={`${CORPS_LIGNE} w-full cursor-pointer rounded-md text-left transition-colors hover:bg-foreground/5 disabled:cursor-default disabled:hover:bg-transparent`}
        >
          {corps}
        </button>
      </li>
    );
  }
  return (
    <li id={ancre} tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
      {corps}
    </li>
  );
}

/** Une ligne d'objet (un skill) : le nom ouvre sa fiche, l'interrupteur l'active.
 *  Deux commandes au lieu d'une, et c'est l'idiome du panneau réel (zone
 *  d'ouverture, Switch hors du bouton — extensions-section.tsx:209-262) : une
 *  liste de 236 objets sans ouverture ne sert à rien. */
function LigneObjet({
  nom,
  valeur,
  actif,
  surActivation,
  porte,
  id,
  ancre,
}: {
  nom: string;
  valeur?: ReactNode;
  actif: boolean;
  surActivation: (actif: boolean) => void;
  porte: () => void;
  id?: string;
  ancre?: string;
}) {
  return (
    <li id={ancre} tabIndex={-1} className={`${FILET_LIGNE} ${ANCRE_LIGNE}`}>
      <div className={`${CORPS_LIGNE} gap-3`}>
        <button
          type="button"
          id={id ? `porte-${id}` : undefined}
          data-reglage={id}
          onClick={porte}
          className="-mx-2 flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-left transition-colors hover:bg-foreground/5"
        >
          <span className="min-w-0 flex-1 truncate">{nom}</span>
          {valeur !== undefined && (
            <span className="min-w-0 max-w-[60%] shrink truncate text-muted-foreground">
              {valeur}
            </span>
          )}
          <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </button>
        <Switch
          checked={actif}
          onCheckedChange={surActivation}
          aria-label={actif ? `Disable ${nom}` : `Enable ${nom}`}
        />
      </div>
    </li>
  );
}

/** Le pli ouvert se marque par une teinte pâle de la marque, sans trait (choix
 *  de l'utilisatrice, 09/12) : même langage que l'entrée active du rail. Le pli
 *  s'étend de 12 px de chaque côté pour que la teinte ne touche pas le texte. */
const PLI_OUVERT =
  "data-[state=open]:-mx-3 data-[state=open]:my-1 data-[state=open]:rounded-lg data-[state=open]:bg-hermes-soft data-[state=open]:px-3 data-[state=open]:border-b-transparent";

/** L'exception, et elle seule, a une couleur : « erreur » prend la couleur d'erreur du dépôt, « action » l'orange de la marque (DESIGN-EPURE E5). */
const COULEUR_EXCEPTION: Record<Exception, string> = {
  erreur: "text-destructive",
  action: "text-hermes-strong",
};

/** Ce qu'un pli lit quand aucune page ne lui passe d'état : sa valeur seule. */
const ETAT_VIDE: EtatLecture = { lire: () => undefined };

/** L'annonce d'un pli fermé : la valeur de l'état, déduite ou fixe — jamais vide. */
function valeurAnnoncee(valeur: ValeurDerivee, etat: EtatLecture): string {
  return valeurDe({ valeur }, etat) ?? "";
}

/** La classe d'un titre de pli fermé — et d'un titre qui ouvre un écran : le même rang à l'écran. */
const CLASSE_TITRE_PLI =
  "items-center justify-between gap-3 rounded-md min-h-11 py-1.5 text-left text-sm font-medium transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";

/** Titre et valeur d'un pli dans une seule boîte : en écran étroit, une valeur qui n'a pas la
 *  place passe sous le titre, alignée à droite — le titre s'écrit en entier (318) ; une valeur
 *  courte reste à son côté. En grand écran, rien ne change. */
function CorpsTitrePli({ titre, valeur, couleur, etat, suite }: { titre: string; valeur: ValeurDerivee; couleur: string; etat: EtatLecture; suite?: ReactNode }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-x-3 max-sm:flex-wrap">
      <span className="min-w-0 flex-1 truncate max-sm:basis-auto">{titre}</span>
      <span className={`min-w-0 max-w-[60%] shrink truncate font-normal max-sm:ml-auto max-sm:max-w-none max-sm:shrink-0 max-sm:text-right ${couleur}`}>
        {valeurAnnoncee(valeur, etat)}
      </span>
      {suite}
    </span>
  );
}

/** Un titre de pli qui ouvre un écran au lieu de se déplier (DESIGN-EPURE §68) : la classe d'un pli
 *  fermé, la flèche › des lignes qui ouvrent. L'ancre porte sur la boîte, l'id de porte sur le
 *  bouton : un retour d'écran rend le focus au titre. */
function PliPorte({
  ancre,
  titre,
  valeur,
  etat = ETAT_VIDE,
  inerte = false,
  id,
  porte,
}: {
  ancre: string;
  titre: string;
  valeur: ValeurDerivee;
  etat?: EtatLecture;
  inerte?: boolean;
  id: string;
  porte: () => void;
}) {
  return (
    <div id={ancre} tabIndex={-1} className="border-b last:border-b-0">
      <button
        type="button"
        id={`porte-${id}`}
        data-reglage={id}
        onClick={porte}
        disabled={inerte}
        className={`${CLASSE_TITRE_PLI} w-full`}
      >
        <CorpsTitrePli
          titre={titre}
          valeur={valeur}
          couleur="text-muted-foreground"
          etat={etat}
          suite={<ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
        />
      </button>
    </div>
  );
}

/** Un pli fermé : son titre et UNE valeur en gris, rien d'autre — sauf l'exception, qui a une couleur. */
function Pli({
  id,
  titre,
  valeur,
  exception,
  ancre,
  etat = ETAT_VIDE,
  children,
}: {
  id: string;
  titre: string;
  valeur: ValeurDerivee;
  exception?: ExceptionDerivee;
  ancre?: string;
  /** L'état de la page : la valeur annoncée s'en déduit (« 4 turns », « Web AI chat ») ; absent, la valeur seule. */
  etat?: EtatLecture;
  children: ReactNode;
}) {
  const teinte = typeof exception === "function" ? exception(etat) : exception;
  return (
    <AccordionItem value={id} className={PLI_OUVERT}>
      <AccordionTrigger
        id={ancre}
        className={`${CLASSE_TITRE_PLI} flex-1 duration-700 hover:no-underline [&>svg]:translate-y-0`}
      >
        <CorpsTitrePli titre={titre} valeur={valeur} couleur={teinte ? COULEUR_EXCEPTION[teinte] : "text-muted-foreground"} etat={etat} />
      </AccordionTrigger>
      <AccordionContent className="pb-3 ps-3 [&>*:first-child]:mt-0">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}

function Choix({
  valeur,
  surChangement,
  options,
  libelle,
  placement,
  desactive = false,
}: {
  valeur?: string;
  surChangement: (v: string) => void;
  options: string[];
  libelle: string;
  placement?: string;
  desactive?: boolean;
}) {
  return (
    <Select value={valeur} onValueChange={surChangement} disabled={desactive}>
      <SelectTrigger size="sm" className="w-48 max-sm:basis-full" aria-label={libelle}>
        <SelectValue placeholder={placement} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Valeur bornée, pas à pas : − la valeur +. */
function Compteur({
  valeur,
  min,
  max,
  pas = 1,
  libelle,
  surChangement,
  desactive = false,
}: {
  valeur: number;
  min: number;
  max: number;
  pas?: number;
  libelle: string;
  surChangement: (v: number) => void;
  desactive?: boolean;
}) {
  return (
    <div role="group" aria-label={libelle} className="flex items-center gap-1">
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Decrease: ${libelle}`}
        disabled={desactive || valeur <= min}
        onClick={() => surChangement(Math.max(min, valeur - pas))}
      >
        <Minus />
      </Button>
      <span className="min-w-10 text-center tabular-nums">{nombre(valeur)}</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Increase: ${libelle}`}
        disabled={desactive || valeur >= max}
        onClick={() => surChangement(Math.min(max, valeur + pas))}
      >
        <Plus />
      </Button>
    </div>
  );
}

/** Une zone de texte d'un pli : son texte vit dans l'état de la page (un pli refermé
 *  démonte son contenu) ; « Save » ne s'allume que depuis un changement non enregistré,
 *  « Clear » vide le champ — et laisse « Save » effacer ce qui était enregistré. */
function ZoneTexte({
  id,
  ancre,
  libelle,
  lignes,
  maximum,
  exemple,
  texte,
  surTexte,
  enAttente,
  message,
  surEnregistrer,
}: {
  id: string;
  ancre?: string;
  libelle: string;
  lignes: number;
  maximum: number;
  exemple: string;
  texte: string;
  surTexte: (texte: string) => void;
  enAttente: boolean;
  message?: string | null;
  surEnregistrer?: () => void;
}) {
  return (
    <div id={ancre} className="mt-6 transition-colors duration-700">
      <label htmlFor={id} className="text-sm">
        {libelle}
      </label>
      <Textarea
        id={id}
        rows={lignes}
        value={texte}
        maxLength={maximum}
        onChange={(e) => surTexte(e.target.value)}
        placeholder={exemple}
        className="mt-2"
      />
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <span className="text-[12.5px] text-muted-foreground tabular-nums">
          {nombre(texte.length)} / {nombre(maximum)}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={!texte} onClick={() => surTexte("")}>
            Clear
          </Button>
          {/* Plein seulement quand le texte a changé depuis l'enregistrement : discret et inactif sinon. */}
          <Button variant={enAttente ? "primary" : "outline"} size="sm" disabled={!enAttente} onClick={surEnregistrer}>
            Save
          </Button>
        </div>
      </div>
      {message && (
        <p role="status" className="mt-2 text-[12.5px] text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}

// ── Les neuf autres entrées, dessinées depuis leurs données ──────────────
// Mêmes composants que l'entrée « Hermes » — Pli, Liste, Ligne, Choix,
// Compteur et les composants shadcn déjà utilisés dans la page. La ligne garde
// sa règle ; les valeurs sont interactives : l'état est local à la page, une
// clé par ligne.

type EtatReglages = {
  lire: (cle: string) => Valeur | undefined;
  changer: (cle: string, valeur: Valeur) => void;
};

/** Ce que retient chaque ligne des entrées dessinées depuis leurs données. */
function useEtatReglages(): EtatReglages {
  const [valeurs, setValeurs] = useState<Record<string, Valeur>>({});
  return {
    lire: (cle) => valeurs[cle],
    changer: (cle, valeur) => setValeurs((v) => ({ ...v, [cle]: valeur })),
  };
}

/** La valeur d'une ligne, ou son défaut : le type suit le défaut. */
function lue<T extends string | number | boolean>(etat: EtatReglages, cle: string, defaut: T): T {
  return (etat.lire(cle) as T | undefined) ?? defaut;
}

const cleDe = (...parts: (string | number)[]) => parts.join(":");
const normaliser = (texte: string) =>
  texte.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

type OutilsEntree = {
  etat: EtatReglages;
  porteVers: (id: string) => { id: string; porte: () => void };
  vers: (ligne: string, cible: CibleRenvoi) => () => void;
  marquer: (effet: Effet, id: string) => void;
  /** Dit un geste dans une note du bas du volet, qui s'efface d'elle-même. */
  confirmer: (message: string) => void;
  enregistrer: (effet: Effet, id: string) => void;
  /** Ouvre un écran comme racine de son entrée : le « ‹ Retour » remonte à l'entrée. */
  ouvrir: (id: string) => void;
  /** Referme l'écran ouvert, par le chemin du « ‹ Retour ». */
  fermer: () => void;
  /** L'état d'aperçu « Engine off » d'une grille : ce qui écrit chez le moteur attend. */
  moteurEteint: boolean;
  /** Le même état, en nu : une ligne qui écrit (`ecrit`) hors d'une entrée à lui l'attend. */
  moteurArrete: boolean;
  /** L'écran a un réglage changé depuis son dernier « Save » (DESIGN-EPURE §55). */
  enAttente: (id: string) => boolean;
  salir: (id: string) => void;
};

type OutilsLigne = OutilsEntree & { cle: string; ecran?: string };
type EcranRendu = { titre: string; corps: ReactNode; pied?: ReactNode };


/** Ce que dit le « ‹ Retour » : l'écran d'où l'on vient, sinon le pli de la
 *  liste — ou l'entrée quand elle est à plat (aucun pli ouvert). */
function libelleRetour(pile: PileEcrans, origine: Origine | null, titreEntree: string): string {
  const precedent = pile[pile.length - 1];
  if (precedent) return ECRANS_PAR_ID[precedent.ecran]?.titre ?? TITRE_ECRAN[precedent.ecran] ?? "";
  return TITRE_DU_PLI[origine?.pli ?? ""] ?? titreEntree;
}

/** Un réglage qui attend le dit en bas du volet ; la valeur se retient à sa clé. Dans un écran,
 *  un réglage changé allume son « Save » (§55) — un champ de formulaire n'est pas un réglage. */
function surChangement(outils: OutilsLigne, ligne: LigneEcran, valeur: Valeur) {
  const attente = attenteDe(outils, ligne);
  if (attente) outils.marquer(attente, outils.cle);
  outils.etat.changer(outils.cle, valeur);
  salirSiRegle(outils, ligne);
}

/** L'écran a un « Save » qui n'allume qu'à l'écart : ses réglages n'attendent pas seuls,
 *  c'est lui qui les applique — et l'attente dit un réglage, l'écran. */
const aUnSave = (ecran: string | undefined) =>
  Boolean(ecran && (ECRANS_PAR_ID[ecran]?.pied ?? []).some((bouton) => bouton.queSiEcart));
/** Ce qu'un réglage attend, dit en bas du volet — sauf dans un écran à « Save ». */
const attenteDe = (outils: OutilsLigne, ligne: LigneEcran) =>
  ligne.attend && !aUnSave(outils.ecran) ? ligne.attend : undefined;
/** Un réglage d'écran change : son « Save » ne s'allume qu'à l'écart (§55). */
const salirSiRegle = (outils: OutilsLigne, ligne: LigneEcran) => {
  if (outils.ecran && estReglee(ligne)) outils.salir(outils.ecran);
};

/** La commande d'une ligne : après le geste, la ligne dit `apres`, le volet dit `confirme` ;
 *  le geste peut poser la clé qu'une autre annonce lit (la mise à jour faite). */
function surBouton(outils: OutilsLigne, ligne: Extract<LigneEcran, { kind: "bouton" }>) {
  if (ligne.apres) outils.etat.changer(`${outils.cle}:fait`, true);
  if (ligne.marque) outils.etat.changer(ligne.marque, true);
  if (ligne.confirme) outils.confirmer(ligne.confirme);
}

/** La valeur d'une ligne : celle de sa donnée, ou ce que l'état en déduit. */
function valeurDe(ligne: { valeur?: ValeurDerivee }, etat: EtatLecture): string | undefined {
  return typeof ligne.valeur === "function" ? ligne.valeur(etat) : ligne.valeur;
}

/** Une commande de ligne : inerte par `selon`, ou parce que le moteur est éteint. */
const commandeInerte = (inerte: boolean, outils: OutilsLigne) => inerte || outils.moteurEteint;
/** Une ligne qui écrit (`ecrit`) attend quand l'aperçu dit le moteur éteint, hors d'une entrée à lui. */
const attendLeMoteur = (ligne: { ecrit?: boolean }, outils: { moteurArrete: boolean }) => ligne.ecrit === true && outils.moteurArrete;
/** Le nom d'une commande faite : celui d'après (« 2.4 »), sinon le sien. */
const nomDeCommande = (ligne: Extract<LigneEcran, { kind: "bouton" }>) => ligne.nomApres ?? ligne.nom;
/** Une liste dont l'ajout est bloqué : champ vide, ou moteur éteint. */
const ajoutBloque = (rempli: string, moteurEteint: boolean) => !rempli || moteurEteint;

/** La valeur d'une ligne : grise, sauf l'exception — qui a une couleur et toujours un mot. */
function valeurTeintee(ligne: { valeur?: string; exception?: Exception }) {
  if (!ligne.exception || !ligne.valeur) return ligne.valeur;
  return <span className={COULEUR_EXCEPTION[ligne.exception]}>{ligne.valeur}</span>;
}

/** Une ligne de réglage dessinée depuis sa donnée : un nom, UNE chose à droite. */
/** La cible d'un lien : celle que l'état en déduit quand la ligne en a une — « Open its page »
 *  mène à la fiche du fournisseur ouvert —, sinon la sienne. */
function cibleDuLien(
  ligne: { entree: string; ancre?: string; selonEtat?: (etat: EtatLecture) => CibleRenvoi },
  etat: EtatLecture
): CibleRenvoi {
  return ligne.selonEtat?.(etat) ?? { entree: ligne.entree, ancre: ligne.ancre };
}

function LigneReglage({
  ligne,
  inerte = false,
  ...outils
}: { ligne: LigneEcran; inerte?: boolean } & OutilsLigne) {
  const { cle, etat } = outils;
  const ancre = ancreLigne(cle);
  const modifie = estModifiee(ligne, etat.lire(cle));
  // Ce qui écrit chez le moteur attend, moteur éteint : gris et sourd, sa place gardée (DESIGN-EPURE §59).
  const sourd = commandeInerte(inerte, outils);
  switch (ligne.kind) {
    case "valeur":
      return (
        <Ligne ancre={ancre} nom={ligne.nom} valeur={valeurTeintee({ ...ligne, valeur: valeurDe(ligne, etat) })} inerte={sourd} entier={ligne.entier} />
      );
    case "interrupteur":
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <Switch
              checked={lue(etat, cle, ligne.valeur)}
              aria-label={ligne.nom}
              disabled={sourd}
              onCheckedChange={(v) => surChangement(outils, ligne, v)}
            />
          }
        />
      );
    case "choix":
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <Choix
              valeur={lue(etat, cle, ligne.valeur)}
              surChangement={(v) => surChangement(outils, ligne, v)}
              options={optionsDe(ligne, outils.etat)}
              libelle={ligne.nom}
              placement={ligne.placement}
              desactive={sourd}
            />
          }
        />
      );
    case "segmente":
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <ToggleGroup
              type="single"
              size="sm"
              disabled={sourd}
              className="flex-wrap max-sm:basis-full"
              value={lue(etat, cle, ligne.valeur)}
              onValueChange={(v) => v && surChangement(outils, ligne, v)}
              aria-label={ligne.nom}
            >
              {ligne.options.map((option) => (
                <ToggleGroupItem key={option} value={option}>
                  {option}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          }
        />
      );
    case "compteur":
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <Compteur
              valeur={lue(etat, cle, ligne.valeur)}
              min={ligne.min}
              max={ligne.max}
              pas={ligne.pas}
              libelle={ligne.nom}
              surChangement={(v) => surChangement(outils, ligne, v)}
              desactive={sourd}
            />
          }
        />
      );
    case "curseur": {
      const n = lue(etat, cle, ligne.valeur);
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <div className="flex w-[220px] items-center gap-3 max-sm:basis-full max-sm:w-full">
              <Slider
                value={[n]}
                onValueChange={(v) => surChangement(outils, ligne, v[0])}
                min={ligne.min}
                max={ligne.max}
                step={ligne.pas}
                aria-label={ligne.nom}
                disabled={sourd}
              />
              <span className="w-10 text-right tabular-nums">
                {n} {ligne.unite}
              </span>
            </div>
          }
        />
      );
    }
    case "texte":
      // Plusieurs lignes : une zone de texte, qui reste la seule chose à droite de sa ligne.
      if ((ligne.lignes ?? 1) > 1) {
        return (
          <Ligne
            ancre={ancre}
            nom={ligne.nom}
            inerte={sourd}
            modifie={modifie}
            sous={ligne.note}
            commande={
              <Textarea
                rows={ligne.lignes}
                value={lue(etat, cle, ligne.valeur)}
                onChange={(e) => surChangement(outils, ligne, e.target.value)}
                placeholder={ligne.placement}
                aria-label={ligne.nom}
                disabled={sourd}
                className="w-[420px] max-sm:basis-full max-sm:w-full"
              />
            }
          />
        );
      }
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <Input
              type={ligne.masque ? "password" : "text"}
              aria-label={ligne.nom}
              placeholder={ligne.placement}
              value={lue(etat, cle, ligne.valeur)}
              disabled={sourd}
              onChange={(e) => surChangement(outils, ligne, e.target.value)}
              className={ligne.court ? "h-8 w-24 text-right tabular-nums" : "h-8 w-72 max-sm:basis-full max-sm:w-full"}
            />
          }
        />
      );
    case "bouton":
      if (etat.lire(`${cle}:fait`)) return <Ligne ancre={ancre} nom={nomDeCommande(ligne)} valeur={ligne.apres} inerte={sourd} />;
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          sous={ligne.note}
          inerte={commandeInerte(inerte, outils)}
          commande={
            <Button variant="outline" size="sm" disabled={commandeInerte(inerte, outils)} onClick={() => surBouton(outils, ligne)}>
              {ligne.libelle}
            </Button>
          }
        />
      );
    case "porte":
      if (ligne.actif !== undefined) {
        const actif = lue(etat, cle, ligne.actif);
        return (
          <LigneObjet
            {...outils.porteVers(ligne.ecran)}
            ancre={ancre}
            nom={ligne.nom}
            valeur={actif ? undefined : <span className={COULEUR_EXCEPTION.action}>Disabled</span>}
            actif={actif}
            surActivation={(v) => surChangement(outils, ligne, v)}
          />
        );
      }
      return (
        <Ligne
          ancre={ancre}
          {...outils.porteVers(ligne.ecran)}
          nom={ligne.nom}
          valeur={valeurTeintee({ ...ligne, valeur: valeurDe(ligne, etat) })}
          inerte={sourd}
          entier={ligne.entier}
        />
      );
    case "renvoi":
      // Un lien n'écrit rien : il n'attend pas le moteur.
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          valeur={valeurTeintee({ ...ligne, valeur: ligne.valeur ?? ligne.cible })}
          renvoi={outils.vers(ligne.nom, cibleDuLien(ligne, etat))}
        />
      );
    case "ajout":
      return <LigneAjout ligne={ligne} ancre={ancre} {...outils} />;
  }
}

/** Un élément d'une liste simple : un nom, un état ; une porte quand il a son écran. */
function LigneElement({ element, porteVers }: { element: ElementListe; porteVers: OutilsEntree["porteVers"] }) {
  if (element.ecran) return <Ligne {...porteVers(element.ecran)} nom={element.nom} valeur={element.etat} />;
  return <Ligne nom={element.nom} valeur={element.etat} />;
}

/** Un élément ajouté par le geste : un nom, son état — et sa fiche quand la liste en a une.
 *  La clé d'état retient lequel est ouvert : la fiche la lit. */
function ElementAjoute({ nom, ligne, outils }: { nom: string; ligne: LigneAjout; outils: OutilsLigne }) {
  const ficheDe = ligne.fiche;
  if (!ficheDe) return <Ligne nom={nom} valeur={ligne.etat} />;
  const fiche = outils.porteVers(ficheDe.ecran(nom));
  return (
    <Ligne
      {...fiche}
      porte={() => {
        outils.etat.changer(ficheDe.cle, nom);
        fiche.porte();
      }}
      nom={nom}
      valeur={ligne.etat}
    />
  );
}

/** Une liste simple : un nom, un état, et UNE action « Ajouter ». */
function LigneAjout({ ligne, ancre, ...outils }: { ligne: LigneAjout; ancre?: string } & OutilsLigne) {
  const ajoutes = outils.etat.lire(`${outils.cle}:ajouts`);
  const noms = Array.isArray(ajoutes) ? ajoutes : [];
  const vide = noms.length === 0 && (ligne.elements ?? []).length === 0 ? ligne.vide : undefined;
  const [saisie, setSaisie] = useState("");
  return (
    <>
      {(ligne.elements ?? []).map((element) => (
        <LigneElement key={element.nom} element={element} porteVers={outils.porteVers} />
      ))}
      {noms.map((nom) => (
        <ElementAjoute key={nom} nom={nom} ligne={ligne} outils={outils} />
      ))}
      {vide && (
        <li className={CORPS_LIGNE}>
          <span className="text-muted-foreground">{vide}</span>
        </li>
      )}
      <Ligne
        ancre={ancre}
        nom={ligne.nom}
        inerte={outils.moteurEteint}
        commande={
          <div className="flex items-center gap-2 max-sm:basis-full">
            <Input
              aria-label={ligne.nom}
              placeholder={ligne.placement}
              value={saisie}
              disabled={outils.moteurEteint}
              onChange={(e) => setSaisie(e.target.value)}
              className="h-8 w-64 max-sm:w-auto max-sm:flex-1"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={ajoutBloque(saisie, outils.moteurEteint)}
              onClick={() => {
                outils.etat.changer(`${outils.cle}:ajouts`, [...noms, saisie]);
                if (ligne.attend) outils.marquer(ligne.attend, outils.cle);
                setSaisie("");
              }}
            >
              {ligne.libelle}
            </Button>
          </div>
        }
      />
    </>
  );
}

/** Une recherche filtre les lignes sur leur nom, une catégorie sur leur sujet ;
 *  l'ajout d'une liste reste toujours ; une ligne conditionnelle (`si`) ne se montre que si sa
 *  condition tient — cachée, elle garde son rang et sa clé. */
function lignesFiltrees(lignes: LigneEcran[], terme: string, categorie: string, etat: EtatLecture) {
  return lignes
    .map((ligne, indice) => ({ ligne, indice }))
    .filter(({ ligne }) => montree(ligne, etat))
    .filter(
      ({ ligne }) =>
        ligne.kind === "ajout" ||
        ((!terme || normaliser(ligne.nom).includes(terme)) &&
          (!categorie || ligne.categorie === categorie))
    );
}

/** Une ligne conditionnelle ne se montre que si sa condition tient. */
const montree = (ligne: LigneEcran, etat: EtatLecture) => !ligne.si || ligne.si(etat);

/** Un groupe d'un écran, après la recherche et le filtre. */
type GroupeVisible = {
  indice: number;
  libelle?: string;
  ferme?: boolean;
  valeur?: string;
  complement?: GroupeEcran["complement"];
  lignes: { ligne: LigneEcran; indice: number }[];
  sousGroupes: { libelle: string; lignes: { ligne: LigneEcran; indice: number }[] }[];
};

/** Un groupe reste à l'écran quand une de ses lignes passe le filtre, ou qu'il porte un bloc dessiné à la main. */
const aDuContenu = (groupe: GroupeVisible) =>
  Boolean(groupe.complement) || groupe.lignes.length > 0 || groupe.sousGroupes.some((sous) => sous.lignes.length > 0);

/** Le bloc dessiné à la main d'un groupe d'écran (la liste des documents générés), sous ses lignes. */
function ComplementDe({ groupe, etat }: { groupe: GroupeVisible; etat: EtatReglages }) {
  const Bloc = groupe.complement;
  if (!Bloc) return null;
  return <Bloc etat={etat} />;
}

/** Les groupes encore visibles après la recherche et le filtre, et s'il reste un résultat. */
function groupesFiltres(groupes: GroupeEcran[], terme: string, categorie: string, etat: EtatLecture) {
  const visibles: GroupeVisible[] = groupes.map((groupe, indice) => ({
    indice,
    libelle: groupe.libelle,
    ferme: groupe.ferme,
    valeur: groupe.valeur,
    complement: groupe.complement,
    lignes: lignesFiltrees(groupe.lignes, terme, categorie, etat),
    sousGroupes: (groupe.sousGroupes ?? []).map((sous) => ({
      libelle: sous.libelle,
      lignes: lignesFiltrees(sous.lignes, terme, categorie, etat),
    })),
  }));
  const restants = visibles.filter(aDuContenu);
  const resultat = restants.some((groupe) =>
    [...groupe.lignes, ...groupe.sousGroupes.flatMap((sous) => sous.lignes)].some(
      ({ ligne }) => ligne.kind !== "ajout"
    )
  );
  return { groupes: restants, vide: (terme !== "" || categorie !== "") && !resultat };
}

/** Les lignes d'un groupe d'écran, chacune gardant son état par sa clé. */
function LignesGroupe({
  lignes,
  prefixe,
  ecran,
  ...outils
}: {
  lignes: { ligne: LigneEcran; indice: number }[];
  prefixe: string;
  ecran?: string;
} & OutilsEntree) {
  return (
    <>
      {lignes.map(({ ligne, indice }) => (
        <LigneReglage
          key={indice}
          ligne={ligne}
          cle={cleDe(prefixe, indice)}
          ecran={ecran}
          inerte={estInerte(lignes.map(({ ligne: l }) => l), ligne, prefixe, outils.etat, indice) || attendLeMoteur(ligne, outils)}
          {...outils}
        />
      ))}
    </>
  );
}

/** Un groupe d'un écran : ses lignes, ou un sous-groupe par projet (les skills créés
 *  pour un projet se lisent par projet, DESIGN-EPURE §16). */
function GroupeEcranVisible({
  groupe,
  ecran,
  ...outils
}: {
  groupe: GroupeVisible;
  ecran: string;
} & OutilsEntree) {
  const cle = cleDe(ecran, groupe.indice);
  if (groupe.sousGroupes.length === 0) {
    return (
      <Liste libelle={groupe.libelle}>
        <LignesGroupe lignes={groupe.lignes} prefixe={cle} ecran={ecran} {...outils} />
      </Liste>
    );
  }
  return (
    <>
      <div className="mt-6">
        {groupe.libelle && <Etiquette>{groupe.libelle}</Etiquette>}
        {groupe.lignes.length > 0 && (
          <ul>
            <LignesGroupe lignes={groupe.lignes} prefixe={cle} ecran={ecran} {...outils} />
          </ul>
        )}
      </div>
      {groupe.sousGroupes.map((sous, indice) => (
        <Liste key={sous.libelle} libelle={sous.libelle}>
          <LignesGroupe lignes={sous.lignes} prefixe={cleDe(cle, "sous", indice)} ecran={ecran} {...outils} />
        </Liste>
      ))}
    </>
  );
}

/** La note du bas d'un écran : la taille de la liste quand l'écran en donne une
 *  (« 18 sur 230 »), puis ce que la note dit. Un skill d'un pli fermé compte :
 *  il fait partie de ce que le filtre laisse. */
function NoteEcran({ ecran, affiches }: { ecran: EcranDonnee; affiches: number }) {
  if (!ecran.note) return null;
  return (
    <p className="mt-4 text-[12.5px] text-muted-foreground">
      {ecran.total !== undefined && `${nombre(affiches)} of ${nombre(ecran.total)} · `}
      {ecran.note}
    </p>
  );
}

/** Le corps d'un écran dessiné depuis ses données : les mêmes lignes que dans un pli.
 *  Un filtre restreint la liste à une catégorie ; un groupe « ferme » (le Moteur)
 *  reste un pli fermé au repos. */
function EcranCorps({ ecran, ...outils }: { ecran: EcranDonnee } & OutilsEntree) {
  const cleTerme = `${ecran.id}:recherche`;
  const terme = normaliser(lue(outils.etat, cleTerme, ""));
  const filtre = ecran.filtre;
  const choixFiltre = filtre ? lue(outils.etat, `${ecran.id}:categorie`, filtre.defaut) : "";
  const categorie = filtre && choixFiltre !== filtre.defaut ? choixFiltre : "";
  const { groupes, vide } = groupesFiltres(ecran.groupes, terme, categorie, outils.etat);
  const affiches = groupes.reduce(
    (n, groupe) =>
      n +
      groupe.lignes.filter(({ ligne }) => ligne.kind !== "ajout").length +
      groupe.sousGroupes.reduce(
        (m, sous) => m + sous.lignes.filter(({ ligne }) => ligne.kind !== "ajout").length,
        0
      ),
    0
  );
  const [pliFerme, setPliFerme] = useState("");
  const ouverts = groupes.filter((groupe) => !groupe.ferme);
  const fermes = groupes.filter((groupe) => groupe.ferme);
  return (
    <>
      {ecran.resume && <p className="mt-3 text-sm text-muted-foreground">{ecran.resume}</p>}
      {ecran.recherche && (
        <Liste>
          <Ligne
            nom="Search"
            commande={
              <Input
                aria-label="Search"
                placeholder={ecran.recherche}
                value={lue(outils.etat, cleTerme, "")}
                onChange={(e) => outils.etat.changer(cleTerme, e.target.value)}
                className="h-8 w-56 max-sm:basis-full"
              />
            }
          />
        </Liste>
      )}
      {filtre && (
        <Liste>
          <Ligne
            nom={filtre.nom}
            commande={
              <Choix
                valeur={choixFiltre}
                surChangement={(v) => outils.etat.changer(`${ecran.id}:categorie`, v)}
                options={filtre.options}
                libelle={filtre.nom}
              />
            }
          />
        </Liste>
      )}
      {vide && <p className="mt-6 text-[12.5px] text-muted-foreground">No results.</p>}
      {ouverts.map((groupe) => (
        <Fragment key={groupe.indice}>
          <GroupeEcranVisible groupe={groupe} ecran={ecran.id} {...outils} />
          <ComplementDe groupe={groupe} etat={outils.etat} />
        </Fragment>
      ))}
      {fermes.length > 0 && (
        <div className="mt-6">
          <Accordion type="single" collapsible value={pliFerme} onValueChange={setPliFerme} className="w-full">
            {fermes.map((groupe) => (
              <Pli
                key={groupe.indice}
                id={`${ecran.id}:ferme-${groupe.indice}`}
                titre={groupe.libelle ?? ""}
                valeur={groupe.valeur ?? ""}
              >
                <ul>
                  <LignesGroupe lignes={groupe.lignes} prefixe={cleDe(ecran.id, groupe.indice)} ecran={ecran.id} {...outils} />
                </ul>
              </Pli>
            ))}
          </Accordion>
        </div>
      )}
      {ecran.note && <NoteEcran ecran={ecran} affiches={affiches} />}
    </>
  );
}

/** « Update all » (ou « Roll back ») : chaque commande de l'écran est faite — ou revient — avec
 *  la clé qu'elle pose. */
function marquerFait(ecran: EcranDonnee, etat: EtatReglages, fait = true) {
  ecran.groupes.forEach((groupe, gi) => {
    groupe.lignes.forEach((ligne, li) => {
      if (ligne.kind !== "bouton" || !ligne.apres) return;
      etat.changer(`${cleDe(ecran.id, gi, li)}:fait`, fait);
      if (ligne.marque) etat.changer(ligne.marque, fait);
    });
  });
}

/** Ce que dit une commande après son geste : ses mots, ou ce que l'état en déduit (le nom
 *  du skill créé — lu AVANT que le geste n'efface le champ). */
const noteDe = (bouton: BoutonPied, etat: EtatLecture) =>
  typeof bouton.apres === "function" ? bouton.apres(etat) : bouton.apres;

/** Le geste d'une commande d'écran : tout l'écran, la clé qu'elle pose, ce qu'elle fait dans la
 *  page, et l'effet qu'elle attend. */
function fairePied(bouton: BoutonPied, ecran: EcranDonnee, outils: OutilsEntree) {
  if (bouton.tout) marquerFait(ecran, outils.etat);
  if (bouton.marque) outils.etat.changer(bouton.marque, true);
  bouton.action?.(outils.etat, ecran);
  if (bouton.attend) outils.enregistrer(bouton.attend, ecran.id);
}

/** Une commande d'écran : ce qu'elle refuse (le mot du refus, rien si elle passe), son geste,
 *  puis sa note. */
function surPied(bouton: BoutonPied, ecran: EcranDonnee, outils: OutilsEntree): string | null {
  const refus = bouton.refus?.(outils.etat);
  if (refus) return refus;
  const apres = noteDe(bouton, outils.etat);
  fairePied(bouton, ecran, outils);
  if (apres) outils.confirmer(apres);
  return null;
}

/** Ce que l'écran retient de ses lignes : dès que ça change, un refus s'efface. */
function empreinteDe(ecran: EcranDonnee, etat: EtatReglages): string {
  return JSON.stringify(
    ecran.groupes.flatMap((groupe, gi) =>
      groupe.lignes.map((_ligne, li) => etat.lire(cleDe(ecran.id, gi, li)))
    )
  );
}

/** Les commandes d'un écran que leur condition laisse voir. */
const boutonsVisibles = (ecran: EcranDonnee, etat: EtatLecture) =>
  (ecran.pied ?? []).filter((bouton) => !bouton.si || bouton.si(etat));

/** Le refus d'une commande : dit sous les lignes, effacé dès que l'écran retient autre chose. */
function useRefus(empreinte: string) {
  const [vue, setVue] = useState(empreinte);
  const [refus, setRefus] = useState<string | null>(null);
  // « adjust state on prop change » : le refus appartient à l'état d'avant.
  if (vue !== empreinte) {
    setVue(empreinte);
    setRefus(null);
  }
  return [refus, setRefus] as const;
}

/** Une commande d'écran : « Save » ne s'allume qu'à l'écart (§55) ; moteur éteint, elle attend. */
function CommandeEcran({
  bouton,
  ecran,
  surRefus,
  ...outils
}: { bouton: BoutonPied; ecran: EcranDonnee; surRefus: (refus: string | null) => void } & OutilsEntree) {
  if (bouton.queSiEcart) {
    return (
      <BoutonSave
        enAttente={outils.enAttente(ecran.id) && !outils.moteurEteint}
        surEnregistrement={() => surPied(bouton, ecran, outils)}
      />
    );
  }
  return (
    <Button
      variant={bouton.variante === "plein" ? "primary" : "outline"}
      size="sm"
      disabled={outils.moteurEteint || attendLeMoteur(bouton, outils)}
      onClick={() => surRefus(surPied(bouton, ecran, outils))}
    >
      {bouton.libelle}
    </Button>
  );
}

/** Les commandes d'un écran : un seul bouton plein par écran ; un refus se dit sous les lignes,
 *  à la couleur d'erreur. */
function PiedEcran({ ecran, ...outils }: { ecran: EcranDonnee } & OutilsEntree) {
  const boutons = boutonsVisibles(ecran, outils.etat);
  const [refus, setRefus] = useRefus(empreinteDe(ecran, outils.etat));
  if (boutons.length === 0) return null;
  return (
    <div className="mt-6 space-y-2">
      {refus && <p className="text-[12.5px] text-destructive">{refus}</p>}
      <div className="flex items-center justify-end gap-2">
        {boutons.map((bouton) => (
          <CommandeEcran key={bouton.libelle} bouton={bouton} ecran={ecran} surRefus={setRefus} {...outils} />
        ))}
      </div>
    </div>
  );
}

/** Les écrans de Providers : « Add provider or service » et la fiche d'un objet, dessinés par
 *  explorateur-providers.tsx (DESIGN-EPURE §22) — la grille est l'entrée même. */
function ecranProviders(id: string, outils: OutilsEntree): EcranRendu | null {
  if (id === "providers:upload") {
    return {
      titre: "Add provider or service",
      corps: <UploadProviders etat={outils.etat} ouvrir={outils.ouvrir} confirmer={outils.confirmer} />,
    };
  }
  if (!id.startsWith("providers:fiche:")) return null;
  return ficheProviders(id.slice("providers:fiche:".length), outils.etat, outils.confirmer, outils.fermer);
}

/** L'écran d'une entrée dessinée depuis ses données ; sans données, l'écran
 *  « pas encore dessiné ». Les écrans de Providers et la fiche d'un skill sont dessinés
 *  par leurs composants (explorateur-providers.tsx, §22 ; explorateur-skills.tsx, §20) ;
 *  la grille des skills est l'entrée même (EntreeOuverte). */
function ecranHorsHermes(id: string, outils: OutilsEntree): EcranRendu {
  const providers = ecranProviders(id, outils);
  if (providers) return providers;
  if (id.startsWith("skills:fiche:")) {
    const skill = skillDe(id.slice("skills:fiche:".length), outils.etat);
    if (skill) {
      return {
        titre: skill.nom,
        corps: (
          <div className="max-w-[760px]">
            <FicheSkill
              skill={skill}
              etat={outils.etat}
              confirmer={outils.confirmer}
              fermer={outils.fermer}
              moteurEteint={outils.moteurEteint}
            />
          </div>
        ),
      };
    }
  }
  const donnee = ECRANS_PAR_ID[id];
  if (!donnee) {
    return {
      titre: TITRE_ECRAN[id] ?? "",
      corps: (
        <p className="text-[12.5px] text-muted-foreground">
          This screen is not drawn yet in this preview.
        </p>
      ),
    };
  }
  // Une entrée en page entière (Skills) ouvre ses écrans larges : les lignes et leurs
  // commandes tiennent en 760 px, comme une fiche — dans le volet étroit, rien ne bouge.
  return {
    titre: donnee.titre,
    corps: (
      <div className="max-w-[760px] [&>*:first-child]:mt-0">
        <EcranCorps ecran={donnee} {...outils} />
        <PiedEcran ecran={donnee} {...outils} />
      </div>
    ),
  };
}

/** L'écran d'un id qui n'est pas l'un des cinq dessinés dans la page : un écran
 *  d'Hermes à la main (ecrans-hermes.tsx), sinon Providers, une fiche ou les données.
 *  Ici et pas dans le composant : un `??` dans `ecranRendu` grossirait ParametresApercu. */
function ecranParDefaut(id: string, outils: OutilsEntree, hermes: OutilsEcran): EcranRendu {
  return ecranDeHermes(id, hermes) ?? ecranHorsHermes(id, outils);
}

type PropsEntree = { entree: EntreeDonnees; pli: string; surPli: (valeur: string) => void } & OutilsEntree;

/** Une ligne est inerte quand l'interrupteur qu'elle nomme (`selon`) est éteint :
 *  celui du même groupe, dont l'état vit à sa propre clé. */
function estInerte(
  lignes: LigneEcran[],
  ligne: LigneEcran,
  prefixe: string,
  etat: EtatReglages,
  rang: number
): boolean {
  if (!ligne.selon) return false;
  const rangGouverneur = lignes.findIndex((l) => l.nom === ligne.selon && l.kind === "interrupteur");
  const gouverneur = rangGouverneur >= 0 ? lignes[rangGouverneur] : undefined;
  if (!gouverneur || gouverneur.kind !== "interrupteur" || rangGouverneur === rang) return false;
  return !lue(etat, cleDe(prefixe, rangGouverneur), gouverneur.valeur);
}

/** Toutes les lignes d'un pli avec leur clé, groupes compris : l'interrupteur qui règne sur une ligne
 *  peut vivre dans un autre groupe (« Debate », étape d'Auto, sans « Preliminary debate »). */
function freresDuPli(pli: PliDonnee) {
  return pli.groupes.flatMap((groupe, gi) =>
    groupe.lignes.map((ligne, rang) => ({ ligne, cle: cleDe(pli.id, gi, rang) }))
  );
}
/** Les lignes d'un groupe visibles dans l'état : une ligne conditionnelle (`si`) cachée garde son rang et sa clé. */
function lignesVisibles(lignes: GroupeDonnee["lignes"], prefixe: string, etat: EtatLecture) {
  return lignes.map((ligne, rang) => ({ ligne, cle: cleDe(prefixe, rang) })).filter(({ ligne }) => montree(ligne, etat));
}
/** L'interrupteur nommé, s'il vit dans le pli : sa clé et sa valeur d'origine. */
function gouverneurDe(freres: { ligne: LigneEcran; cle: string }[], nom: string) {
  const trouve = freres.find((f) => f.ligne.nom === nom && f.ligne.kind === "interrupteur");
  return trouve && trouve.ligne.kind === "interrupteur" ? { cle: trouve.cle, defaut: trouve.ligne.valeur } : null;
}
/** Une ligne de pli est inerte quand l'interrupteur qu'elle nomme (`selon`) est éteint, dans tout le pli. */
function inerteDansLePli(freres: { ligne: LigneEcran; cle: string }[], ligne: LigneEcran, etat: EtatReglages): boolean {
  const gouverneur = ligne.selon ? gouverneurDe(freres, ligne.selon) : null;
  return Boolean(gouverneur && !lue(etat, gouverneur.cle, gouverneur.defaut));
}

/** Les lignes d'un pli : chacune à sa clé, avec l'inertie que lui donne `selon`. */
function LignesPli({
  lignes,
  prefixe,
  freres,
  ...outils
}: {
  lignes: GroupeDonnee["lignes"];
  prefixe: string;
  freres: { ligne: LigneEcran; cle: string }[];
} & OutilsEntree) {
  return (
    <>
      {lignesVisibles(lignes, prefixe, outils.etat).map(({ ligne, cle }) => (
        <LigneReglage key={cle} ligne={ligne} cle={cle} inerte={inerteDansLePli(freres, ligne, outils.etat) || attendLeMoteur(ligne, outils)} {...outils} />
      ))}
    </>
  );
}

/** Les groupes d'un pli, dans l'ordre des données. */
function GroupesDuPli({ pli, ...outils }: { pli: PliDonnee } & OutilsEntree) {
  const freres = freresDuPli(pli);
  return (
    <>
      {pli.groupes.map((groupe, gi) => (
        <Liste key={gi} libelle={groupe.libelle} note={groupe.note}>
          <LignesPli lignes={groupe.lignes} prefixe={cleDe(pli.id, gi)} freres={freres} {...outils} />
          {groupe.complement ? <groupe.complement etat={outils.etat} /> : null}
        </Liste>
      ))}
    </>
  );
}

/** Le titre d'un pli à plat qui se pose en tête de sa liste, avec sa valeur — sinon rien. */
function enTeteDe(pliDonnee: PliDonnee) {
  if (!pliDonnee.entete) return undefined;
  return { texte: pliDonnee.titre, valeur: typeof pliDonnee.valeur === "string" ? pliDonnee.valeur : undefined };
}

/** Une entrée en liste à plat (DESIGN-EPURE §6) : ses réglages visibles sans
 *  clic, en groupes — le titre d'un pli sert d'étiquette à son premier groupe,
 *  24 px entre groupes ; en bas, du même rang, les titres qui ouvrent un écran
 *  et les plis « Avancé », fermés. */
function EntreePlat({ entree, pli, surPli, ...outils }: PropsEntree) {
  const ferme = (pliDonnee: PliDonnee) => Boolean(pliDonnee.avance || pliDonnee.ecran);
  const avances = entree.plis.filter(ferme);
  return (
    <>
      {entree.plis
        .filter((pliDonnee) => !ferme(pliDonnee))
        .map((pliDonnee) => (
          <Fragment key={pliDonnee.id}>
            {pliDonnee.groupes.map((groupe, gi) => (
              <Liste
                key={gi}
                libelle={gi === 0 && !pliDonnee.entete ? pliDonnee.titre : groupe.libelle}
                note={groupe.note}
                entete={gi === 0 ? enTeteDe(pliDonnee) : undefined}
              >
                <LignesPli lignes={groupe.lignes} prefixe={cleDe(pliDonnee.id, gi)} freres={freresDuPli(pliDonnee)} {...outils} />
              </Liste>
            ))}
          </Fragment>
        ))}
      {avances.length > 0 && (
        <div className="mt-6">
          <Accordion type="single" collapsible value={pli} onValueChange={surPli} className="w-full">
            {avances.map((pliDonnee) =>
              pliDonnee.ecran ? (
                <PliPorte
                  key={pliDonnee.id}
                  ancre={ancrePli(entree.id, pliDonnee.id)}
                  titre={pliDonnee.titre}
                  valeur={pliDonnee.valeur}
                  etat={outils.etat}
                  inerte={outils.moteurEteint}
                  {...outils.porteVers(pliDonnee.ecran)}
                />
              ) : (
                <Pli
                  key={pliDonnee.id}
                  id={pliDonnee.id}
                  ancre={ancrePli(entree.id, pliDonnee.id)}
                  titre={pliDonnee.titre}
                  valeur={pliDonnee.valeur}
                  exception={pliDonnee.exception}
                  etat={outils.etat}
                >
                  <GroupesDuPli pli={pliDonnee} {...outils} />
                </Pli>
              ),
            )}
          </Accordion>
        </div>
      )}
    </>
  );
}

/** Une entrée du rail dessinée depuis ses données : ses plis, fermés au
 *  repos — ou une liste à plat quand elle le demande. */
function EntreeGenerique({ entree, pli, surPli, ...outils }: PropsEntree) {
  if (entree.plat) return <EntreePlat entree={entree} pli={pli} surPli={surPli} {...outils} />;
  return (
    <Accordion type="single" collapsible value={pli} onValueChange={surPli} className="mt-2 w-full">
      {entree.plis.map((pliDonnee) => (
        <Pli
          key={pliDonnee.id}
          id={pliDonnee.id}
          ancre={ancrePli(entree.id, pliDonnee.id)}
          titre={pliDonnee.titre}
          valeur={pliDonnee.valeur}
          exception={pliDonnee.exception}
          etat={outils.etat}
        >
          <GroupesDuPli pli={pliDonnee} {...outils} />
        </Pli>
      ))}
    </Accordion>
  );
}

/** Les entrées dont la GRILLE est l'entrée, en pleine largeur : Providers (DESIGN-EPURE §22)
 *  et Skills (§24) — un seul chemin pour le même genre d'entrée. */
// Le type est celui de la grille la plus demandante (Skills reçoit le moteur éteint) : Providers,
// qui demande moins, s'y range.
const GRILLE_ENTREE: Record<string, typeof GrilleSkills> = { providers: GrilleProviders, skills: GrilleSkills };

/** Le titre d'une entrée, et — quand sa grille est l'entrée — ses autres écrans sur une
 *  ligne de liens, à droite (DESIGN-EPURE §24) : plus de liste devant la grille. */
function EntreeTitre({
  entree,
  etat,
  porteVers,
}: {
  entree: EntreeDonnees;
  etat: OutilsEntree["etat"];
  porteVers: OutilsEntree["porteVers"];
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
      <h1 id={ANCRE_TITRE_ENTREE} className="text-[19px] font-bold tracking-tight">
        {entree.titre}
      </h1>
      {entree.liens && <LiensEcrans liens={entree.liens} titre={entree.titre} etat={etat} porteVers={porteVers} />}
    </div>
  );
}

/** La valeur et la couleur d'un lien : celles de sa donnée, ou ce que l'état en déduit. */
function annonceDuLien(lien: LienEcran, etat: EtatLecture): { valeur?: string; exception?: Exception } {
  return lien.annonce ? lien.annonce(etat) : { valeur: lien.valeur, exception: lien.exception };
}

/** Une ligne de liens : le nom de chaque écran, l'exception seule en couleur. Un lien est
 *  une porte : le « ‹ Retour » lui rend le focus. */
function LiensEcrans({
  liens,
  titre,
  etat,
  porteVers,
}: {
  liens: LienEcran[];
  titre: string;
  etat: OutilsEntree["etat"];
  porteVers: OutilsEntree["porteVers"];
}) {
  return (
    <nav aria-label={`Other screens for ${titre}`} className="flex flex-wrap items-baseline gap-x-1 gap-y-1">
      {liens.map((lien, i) => {
        const { valeur, exception } = annonceDuLien(lien, etat);
        return (
        <Fragment key={lien.ecran}>
          {i > 0 && (
            <span aria-hidden="true" className="text-[12.5px] text-muted-foreground/50">
              ·
            </span>
          )}
          <button
            type="button"
            id={`porte-${lien.ecran}`}
            onClick={() => porteVers(lien.ecran).porte()}
            className="cursor-pointer rounded-md px-1.5 py-0.5 text-[12.5px] text-muted-foreground outline-none transition-colors hover:text-foreground hover:underline hover:underline-offset-4 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {lien.nom}
            {valeur && (
              <span className={`ml-1.5 ${exception ? COULEUR_EXCEPTION[exception] : ""}`}>
                {valeur}
              </span>
            )}
          </button>
        </Fragment>
        );
      })}
    </nav>
  );
}

/** L'entrée ouverte, hors Hermes : sa grille quand elle en a une, en pleine largeur
 *  (GRILLE_ENTREE) ; sinon ses plis, ou sa liste à plat. */
function EntreeOuverte(props: PropsEntree) {
  const Grille = GRILLE_ENTREE[props.entree.id];
  if (Grille) {
    return (
      <div className="mt-4">
        <Grille etat={props.etat} porteVers={props.porteVers} confirmer={props.confirmer} moteurEteint={props.moteurEteint} />
      </div>
    );
  }
  return <EntreeGenerique {...props} />;
}

/** Une entrée du rail qui s'ouvre ; active, elle porte la même marque que « Hermes ».
 *  Un point, et un seul, pour ce qui demande une action (DESIGN-EPURE E5). */
function EntreeRailCliquable({
  icon,
  id,
  label,
  actif,
  alerte = false,
  choisir,
}: {
  icon: LucideIcon;
  id: string;
  label: string;
  actif: boolean;
  alerte?: boolean;
  choisir: (id: string) => void;
}) {
  return (
    <button
      type="button"
      aria-current={actif ? "true" : undefined}
      onClick={() => choisir(id)}
      className="relative w-full cursor-pointer rounded-md text-left transition-colors hover:bg-foreground/5 focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
    >
      <EntreeRail icon={icon} label={label} actif={actif} />
      {alerte && (
        <>
          <span className="sr-only"> — action required</span>
          <span
            aria-hidden="true"
            className="absolute top-1/2 right-2.5 size-1.5 -translate-y-1/2 rounded-full bg-hermes-strong"
          />
        </>
      )}
    </button>
  );
}

type PropsRail = {
  entree: string;
  choisir: (id: string) => void;
  loupe: ReactNode;
  /** Le point d'une entrée : ce qui demande une action, lu dans l'état quand l'entrée en a. */
  alerteDe: (id: string) => boolean;
  /** Le point d'Hermes, dont l'état vit dans la page. */
  alerteHermes: boolean;
};

/** Le contenu du rail : la marque, la loupe, les trois familles. Il suit le défilement (retouche
 *  du 26/12) : après une arrivée bas dans une page longue, la loupe et les sections ne quittent
 *  pas l'écran. */
function ContenuRail({ entree, choisir, loupe, alerteDe, alerteHermes }: PropsRail) {
  return (
    <div className="sticky top-3 flex flex-col gap-0.5">
      <div className="flex items-center gap-2 px-1 pb-2">
        <span className="flex size-[26px] items-center justify-center rounded-sm bg-hermes text-hermes-foreground">
          <Cpu className="size-[14px]" />
        </span>
        <b className="text-[14px] font-bold tracking-tight">Settings</b>
      </div>
      <div className="mb-1.5">{loupe}</div>
      <EntreeRailCliquable {...HERMES} actif={entree === HERMES.id} alerte={alerteHermes} choisir={choisir} />
      <Etiquette className="px-2.5">Add-ons</Etiquette>
      {AJOUTS.map((entreeDuRail) => (
        <EntreeRailCliquable
          key={entreeDuRail.id}
          {...entreeDuRail}
          alerte={alerteDe(entreeDuRail.id)}
          actif={entree === entreeDuRail.id}
          choisir={choisir}
        />
      ))}
      <Etiquette className="px-2.5">Application</Etiquette>
      {APPLICATION.map((entreeDuRail) => (
        <EntreeRailCliquable
          key={entreeDuRail.id}
          {...entreeDuRail}
          alerte={alerteDe(entreeDuRail.id)}
          actif={entree === entreeDuRail.id}
          choisir={choisir}
        />
      ))}
    </div>
  );
}

/** Le rail : trois familles (Hermes, Add-ons, Application) ; l'entrée ouverte remplace le contenu
 *  du volet. Sa colonne court sur toute la hauteur du panneau ; son contenu, lui, reste en vue. */
function RailParametres(props: PropsRail) {
  return (
    <nav
      aria-label="Settings sections"
      className="hidden w-[208px] flex-none flex-col border-r border-border bg-background p-3 sm:flex"
    >
      <ContenuRail {...props} />
    </nav>
  );
}

/** Sous 640 px le rail n'a pas la place et disparaît : ce menu tient sa place, en haut du
 *  contenu (DESIGN-EPURE §24, lot 4 — « rien ne le remplace »). Sur les écrans plus larges
 *  le rail est là, le menu ne se montre pas. */
function SelecteurSections({ entree, choisir }: { entree: string; choisir: (id: string) => void }) {
  return (
    <div className="mb-5 sm:hidden">
      {/* Le mot que le rail porte en tête de ses entrées : sans lui, à l'étroit, on ne
          sait plus qu'on est dans les Paramètres. */}
      <p className="mb-1.5 text-[12.5px] font-medium tracking-wide text-muted-foreground uppercase">Settings</p>
      <Select value={entree} onValueChange={choisir}>
        <SelectTrigger className="w-full" aria-label="Settings section">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={HERMES.id}>{HERMES.label}</SelectItem>
          <SelectGroup>
            <SelectLabel>Add-ons</SelectLabel>
            {AJOUTS.map((entreeDuRail) => (
              <SelectItem key={entreeDuRail.id} value={entreeDuRail.id}>
                {entreeDuRail.label}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>Application</SelectLabel>
            {APPLICATION.map((entreeDuRail) => (
              <SelectItem key={entreeDuRail.id} value={entreeDuRail.id}>
                {entreeDuRail.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

/** Les états que la passe des états dessine (DESIGN-EPURE §24) : le sélecteur du pied de
 *  page les montre sur les deux grilles, Skills et Providers, pour les juger — le vrai
 *  panneau, lui, lira l'état de ses appels. */
const ETATS_APERCU: { cle: EtatEcran; nom: string }[] = [
  { cle: "normal", nom: "Normal" },
  { cle: "chargement", nom: "Loading" },
  { cle: "vide", nom: "Empty" },
  { cle: "erreur", nom: "Error" },
  { cle: "moteur-eteint", nom: "Engine off" },
  { cle: "premier-demarrage", nom: "First startup" },
];

/** Le pied de l'aperçu : sa note, et — sur les deux grilles à état — le sélecteur d'état. */
function PiedApercu({
  avecEtats,
  ecran,
  surChoix,
}: {
  avecEtats: boolean;
  ecran: EtatEcran;
  surChoix: (valeur: EtatEcran) => void;
}) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="text-[11px] text-muted-foreground">Design preview — page outside the panel, sample data.</p>
      {avecEtats && (
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground">State:</span>
          <Select value={ecran} onValueChange={(valeur) => surChoix(valeur as EtatEcran)}>
            <SelectTrigger size="sm" aria-label="Preview state" className="h-7 w-[180px] text-[11px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ETATS_APERCU.map((etatPossible) => (
                <SelectItem key={etatPossible.cle} value={etatPossible.cle}>
                  {etatPossible.nom}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}

/** Ce qui attend et les renvois se disent ici, jamais sur une ligne ; l'écart à la valeur
 *  d'origine aussi (`avant`, §40), avant ce qui attend. */
function NotesVolet({
  attente,
  note,
  avant,
}: {
  attente: Partial<Record<Effet, string[]>>;
  note: string | null;
  avant?: ReactNode;
}) {
  const attenteAffichee = (Object.keys(EFFETS) as Effet[]).filter(
    (e) => (attente[e]?.length ?? 0) > 0
  );
  return (
    <div role="status" aria-live="polite" className="mt-6 space-y-1">
      {avant}
      {attenteAffichee.map((effet) => {
        const n = attente[effet]?.length ?? 0;
        return (
          <p key={effet} className="text-[12.5px] text-muted-foreground">
            Pending — {n} setting{n > 1 ? "s" : ""} applied{" "}
            {EFFETS[effet]}
          </p>
        );
      })}
      {note && <p className="text-[12.5px] text-muted-foreground">{note}</p>}
    </div>
  );
}

/** Un navigateur de plusieurs centaines d'objets prend la page ; un écran de réglages
 *  reste dans le volet étroit. Providers et Skills sont larges d'un bout à l'autre : la
 *  grille est l'entrée, puis les fiches et les écrans autour (DESIGN-EPURE §22, §24). */
function pageLargePour(entree: string): boolean {
  return Boolean(GRILLE_ENTREE[entree]);
}

/** Le volet est un panneau de 860 px dans une marge de 24 px ; la page entière (Skills,
 *  Providers) prend l'écran bord à bord — sans marge, sans coin arrondi, sans bordure
 *  (chantier 7, 411) : le panneau ne change plus de largeur, il laisse la place à la page. */
function classesDuCadre(pageLarge: boolean) {
  return pageLarge
    ? {
        page: "min-h-screen bg-background",
        cadre: "flex min-h-[820px] w-full overflow-clip bg-card",
        marge: "",
      }
    : {
        page: "min-h-screen bg-background p-6",
        cadre:
          "mx-auto flex min-h-[820px] w-full max-w-[860px] overflow-clip rounded-r-[22px] border border-border bg-card shadow-2xl",
        marge: "",
      };
}

/** Le titre de l'entrée ouverte : Hermes n'est pas dans les données. */
function titreDeEntree(entree: string): string {
  return ENTREE_PAR_ID[entree]?.titre ?? "Hermes";
}

/** Le point du rail (DESIGN-EPURE E5) : ce qui demande une action, lu dans l'état — chez Skills,
 *  la mise à jour disponible ; chez Providers, une clé qui attend (à tester, refusée, épuisée) ;
 *  chez System, la mise à jour de l'application. Ailleurs, pas de point (retouche du 26/12 :
 *  l'échantillon fixe de System est parti). Hermes a le sien dans la page (`alarmeHermes`). */
const ALARME_PAR_ENTREE: Record<string, (etat: EtatLecture) => boolean> = {
  skills: majDisponible,
  providers: alarmeProviders,
  systeme: alarmeSysteme,
};
const pointEteint = (_etat: EtatLecture) => false;
const alerteDuRail = (id: string, etat: EtatLecture) => (ALARME_PAR_ENTREE[id] ?? pointEteint)(etat);

/** Une entrée qui s'ouvre repart du haut de sa page : le rail reste en vue quand la page défile
 *  (retouche du 26/12), un choix fait plus bas n'atterrit pas au milieu de l'entrée suivante. Une
 *  recherche qui s'ouvre y revient aussi — ses résultats se lisent depuis leur tête ; refermée,
 *  elle ne bouge pas la page. */
function useRetourEnHaut(entree: string, rechercheOuverte: boolean) {
  const dejaOuverte = useRef(false);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [entree]);
  useEffect(() => {
    if (rechercheOuverte && !dejaOuverte.current) window.scrollTo({ top: 0 });
    dejaOuverte.current = rechercheOuverte;
  }, [rechercheOuverte]);
}


/** Les entrées dont un réglage n'a d'effet que par le moteur (chaque mode agit à la prochaine réponse) :
 *  moteur éteint, leurs lignes attendent. Appearance et General restent vives — réglages de l'écran seul. */
const REGLAGES_DU_MOTEUR: Record<string, boolean> = { modes: true, outils: true };
const ecritAuMoteur = (entree: string) => pageLargePour(entree) || Boolean(REGLAGES_DU_MOTEUR[entree]);
/** L'état d'aperçu « Engine off » d'une entrée : chez elle, ce qui écrit au moteur attend. */
const moteurEteintPour = (entree: string, etat: EtatLecture) => ecritAuMoteur(entree) && testsInactifs(etat);

const EXPERTS_PAR_DEFAUT = { temperature: 0.7, plafond: 4096, graine: "" };

/** Les écrans dont un réglage a changé depuis leur dernier « Save » (DESIGN-EPURE §55). */
type Attentes = Dispatch<SetStateAction<string[]>>;
function entrerAttente(setAttentes: Attentes, id: string) {
  setAttentes((a) => (a.includes(id) ? a : [...a, id]));
}
function quitterAttente(setAttentes: Attentes, id: string) {
  setAttentes((a) => a.filter((x) => x !== id));
}
const nbModifies = (l: { modifie: boolean }[]) => l.filter((m) => m.modifie).length;
/** Un réglage inerte garde sa place : gris, sourd au geste. */
const classesDuSeuil = (actif: boolean) =>
  `flex w-[220px] items-center gap-3 max-sm:basis-full max-sm:w-full ${actif ? "" : "pointer-events-none opacity-50"}`;

export default function ParametresApercu() {
  const [pli, setPli] = useState("");
  const [ecran, setEcran] = useState<string | null>(null);
  const [origine, setOrigine] = useState<Origine | null>(null);
  /** Les écrans d'où l'on vient quand une porte s'ouvre depuis un écran. */
  const [pile, setPile] = useState<PileEcrans>([]);
  const boutonRetour = useRef<HTMLButtonElement | null>(null);
  /** Porte qui reçoit le focus au retour d'un écran. */
  const prochainFocus = useRef<string | null>(null);

  const [modele, setModele] = useState(MODELES[0]);
  const [effort, setEffort] = useState("Medium");
  const [seuil, setSeuil] = useState([80]);
  const [apprentissage, setApprentissage] = useState(true);
  const [approbation, setApprobation] = useState("demander");
  const [fuseau, setFuseau] = useState("Europe/Paris");
  const [repli, setRepli] = useState<string[]>([]);
  const [choixRepli, setChoixRepli] = useState<string | undefined>(undefined);
  const [temperature, setTemperature] = useState([EXPERTS_PAR_DEFAUT.temperature]);
  const [plafond, setPlafond] = useState(EXPERTS_PAR_DEFAUT.plafond);
  const [graine, setGraine] = useState(EXPERTS_PAR_DEFAUT.graine);
  const [auxiliaires, setAuxiliaires] = useState<Record<string, string>>({});
  const [modeleAgents, setModeleAgents] = useState(MODELES[0]);
  const [parallele, setParallele] = useState(10);
  const [niveaux, setNiveaux] = useState(1);
  const [delaiAgent, setDelaiAgent] = useState("No cap");
  const [autoApprobation, setAutoApprobation] = useState(false);
  // L'état des écrans d'Hermes dessinés à la main : une seule maison, lue par les portes du pli.
  const [hermes, setHermes] = useState<EtatHermes>(ETAT_HERMES_VIDE);
  const [attentes, setAttentes] = useState<string[]>([]);
  const [attente, setAttente] = useState<Partial<Record<Effet, string[]>>>({});
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  // L'entrée du rail ouverte, et ce que retient chaque ligne des entrées
  // dessinées depuis leurs données.
  const [entree, setEntree] = useState(HERMES.id);
  const etat = useEtatReglages();
  // La recherche d'un réglage : ses mots et sa liste ; le voyage vers un réglage choisi.
  // La même liste pour la loupe et pour les renvois : elle porte aussi les tuiles des grilles.
  const cherchables = ciblesCherchables(CIBLES, ORDRE_RAIL, etat);
  const recherche = useRechercheReglages(cherchables);
  useRetourEnHaut(entree, recherche.vue);
  const voyage = useAllerA({
    setEntree,
    setPli,
    setPile,
    setOrigine,
    setEcran,
    setConfirmation,
    setNote,
    effacerRecherche: recherche.effacer,
    ouvrirLaVoie: (cible) => ouvrirLaVoie(cible, etat),
  });
  // La liste des réglages modifiés (§40) : ouverte depuis la ligne du bas ; les trois
  // réglages experts, écrits à la main, déclarent leur écart à la page.
  const listeEcarts = useListeEcarts();
  const expertsModifies = [
    { ancre: "h-experts-temperature", modifie: temperature[0] !== EXPERTS_PAR_DEFAUT.temperature },
    { ancre: "h-experts-plafond-de-reponse", modifie: plafond !== EXPERTS_PAR_DEFAUT.plafond },
    { ancre: "h-experts-graine", modifie: graine !== EXPERTS_PAR_DEFAUT.graine },
  ];
  const ecarts = ecartsDeLaPortee(
    CIBLES,
    ancresModifiees(REGLEURS, etat, expertsModifies),
    entree,
    ecran
  );

  /** Un réglage attend : l'effet se dit en bas du volet, pas sur la ligne. */
  function marquer(effet: Effet, id: string) {
    setAttente((a) => avecMarque(a, effet, id));
  }

  /** Une porte : la ligne ouvre son écran à la place de la liste. La note du bas
   *  appartient à la vue : elle ne suit pas d'un écran à l'autre. */
  function porteVers(id: string) {
    return {
      id,
      porte: () => {
        if (ecran) setPile((p) => [...p, { ecran, origine }]);
        setOrigine({ porte: id, pli });
        setConfirmation(null);
        setNote(null);
        setEcran(id);
      },
    };
  }

  /** Un renvoi mène à son réglage dans une autre entrée, par le voyage de la recherche : la voie
   *  s'ouvre, la ligne se met en vue et s'éclaire ; la fiche qu'il nomme s'ouvre comme un écran
   *  (`cibleDuRenvoi`). */
  function vers(ligne: string, cible: CibleRenvoi) {
    return () => voyage.allerA(cibleDuRenvoi(ligne, cible, cherchables));
  }

  function fermerEcran() {
    setNote(null);
    const precedent = pile[pile.length - 1];
    if (precedent) {
      setPile((p) => p.slice(0, -1));
      setOrigine(precedent.origine);
      setEcran(precedent.ecran);
      return;
    }
    setEcran(null);
    setConfirmation(null);
  }

  function retour() {
    prochainFocus.current = origine?.porte ?? null;
    fermerEcran();
  }

  /** Le rail ouvre une entrée : elle remplace le contenu du volet, plis fermés. */
  function choisirEntree(id: string) {
    setEntree(id);
    recherche.effacer();
    listeEcarts.effacer();
    setPli("");
    setPile([]);
    setEcran(null);
    setConfirmation(null);
    setNote(null);
  }

  /** Ouvre un écran comme racine de son entrée : le « ‹ Retour » remonte à l'entrée,
   *  pas à l'écran d'où l'on vient — un objet ajouté depuis « Add provider or service » se lit depuis
   *  la grille. */
  function ouvrirSansPile(id: string) {
    setPile([]);
    setOrigine({ porte: id, pli });
    setConfirmation(null);
    setNote(null);
    setEcran(id);
  }

  function enregistrer(effet: Effet, id: string) {
    quitterAttente(setAttentes, id);
    marquer(effet, id);
    setConfirmation(`Saved — applied ${EFFETS[effet]}.`);
  }

  /** Les trois réglages experts, écrits à la main : leur origine est connue de la page. */
  const expertsHorsDonnees = {
    entree: HERMES.id,
    remettre: () => {
      setTemperature([EXPERTS_PAR_DEFAUT.temperature]);
      setPlafond(EXPERTS_PAR_DEFAUT.plafond);
      setGraine(EXPERTS_PAR_DEFAUT.graine);
      setAttente((a) => sansCles(a, ["experts"]));
    },
  };

  /** « Rétablir » : chaque réglage modifié de la portée reprend son origine ; l'attente les oublie. */
  function retablir() {
    const cles = remettreOrigine(ecarts, REGLEURS, etat, expertsHorsDonnees);
    setAttente((a) => sansCles(a, cles));
    setNote(phraseRetablis(ecarts.length));
  }

  const changerHermes = (maj: MajHermes) => setHermes((h) => ({ ...h, ...maj }));
  /** Ce que la page prête aux écrans d'Hermes dessinés à la main (ecrans-hermes.tsx). */
  const outilsHermes: OutilsEcran = {
    etat: hermes,
    changer: changerHermes,
    enAttente: (id) => attentes.includes(id),
    salir: (id) => entrerAttente(setAttentes, id),
    enregistrer,
    marquer,
    confirmer: setNote,
    moteurEteint: testsInactifs(etat),
    renvoi: (ligne, cible) => vers(ligne, cible)(),
    ouvrir: (id) => porteVers(id).porte(),
  };

  /** L'état d'aperçu d'une grille : moteur éteint, ses gestes d'écriture attendent. */
  const moteurEteint = moteurEteintPour(entree, etat);
  const moteurArrete = testsInactifs(etat);
  /** Un réglage d'écran de données change : son « Save » ne s'allume qu'à l'écart (§55). */
  const salirEcran = (id: string) => entrerAttente(setAttentes, id);

  /** Un réglage modifié choisi dans sa liste : le voyage de la recherche mène à sa ligne. */
  function allerAuModifie(cible: Cible) {
    listeEcarts.effacer();
    voyage.allerA(cible);
  }

  // Un écran ouvert prend le focus ; en revenant, il le rend à sa porte.
  useEffect(() => {
    if (ecran) boutonRetour.current?.focus();
  }, [ecran]);

  useEffect(() => {
    if (!prochainFocus.current) return;
    const cible = prochainFocus.current;
    prochainFocus.current = null;
    document.getElementById(`porte-${cible}`)?.focus();
  }, [ecran]);

  // Échap remonte d'un cran, par le même chemin que le bouton « ‹ Retour ».
  // Un menu déroulant ouvert le garde pour lui : son événement est déjà pris
  // en charge.
  // La recherche ouverte garde Échap pour elle : elle se referme la première ; la liste
  // des réglages modifiés aussi (§40).
  useEffect(() => {
    if (!ecran || recherche.vue || listeEcarts.ouverte) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      boutonRetour.current?.click();
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [ecran, recherche.vue, listeEcarts.ouverte]);

  useEffect(() => {
    if (!note) return;
    const minuteur = setTimeout(() => setNote(null), 6000);
    return () => clearTimeout(minuteur);
  }, [note]);

  function ecranRendu(id: string): { titre: string; corps: ReactNode; pied?: ReactNode } {
    switch (id) {
      case "experts":
        return {
          titre: "Advanced parameters",
          corps: (
            <Liste>
              <Ligne
                ancre="h-experts-temperature"
                nom="Temperature"
                modifie={expertsModifies[0].modifie}
                commande={
                  <div className="flex w-[220px] items-center gap-3 max-sm:basis-full max-sm:w-full">
                    <Slider
                      value={temperature}
                      onValueChange={(v) => {
                        setTemperature(v);
                        entrerAttente(setAttentes, "experts");
                      }}
                      min={0}
                      max={2}
                      step={0.1}
                      aria-label="Temperature"
                    />
                    <span className="w-9 text-right tabular-nums">
                      {temperature[0].toLocaleString("en-US", {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })}
                    </span>
                  </div>
                }
              />
              <Ligne
                ancre="h-experts-plafond-de-reponse"
                nom="Max response tokens"
                modifie={expertsModifies[1].modifie}
                commande={
                  <Compteur
                    valeur={plafond}
                    min={512}
                    max={32768}
                    pas={512}
                    libelle="Max response tokens"
                    surChangement={(v) => {
                      setPlafond(v);
                      entrerAttente(setAttentes, "experts");
                    }}
                  />
                }
              />
              <Ligne
                ancre="h-experts-graine"
                nom="Seed"
                modifie={expertsModifies[2].modifie}
                commande={
                  <Input
                    aria-label="Seed"
                    placeholder="none"
                    value={graine}
                    onChange={(e) => {
                      setGraine(e.target.value);
                      entrerAttente(setAttentes, "experts");
                    }}
                    className="h-8 w-40"
                  />
                }
              />
            </Liste>
          ),
          // Le retour à l'origine vit dans la ligne du bas du volet (§40) : une action, un seul endroit.
          pied: <BoutonSave enAttente={attentes.includes("experts")} surEnregistrement={() => enregistrer("session", "experts")} />,
        };
      case "auxiliaires":
        return {
          titre: "Auxiliary models",
          corps: (
            <Liste>
              {TACHES_AUXILIAIRES.map((tache, indice) => (
                <Ligne ancre={`h-auxiliaires-${indice}`}
                  key={tache}
                  nom={tache}
                  commande={
                    <Choix
                      valeur={auxiliaires[tache] ?? MODELES[1]}
                      surChangement={(v) => {
                        setAuxiliaires((a) => ({ ...a, [tache]: v }));
                        entrerAttente(setAttentes, "auxiliaires");
                      }}
                      options={MODELES}
                      libelle={tache}
                    />
                  }
                />
              ))}
            </Liste>
          ),
          pied: <BoutonSave enAttente={attentes.includes("auxiliaires")} surEnregistrement={() => enregistrer("redemarrage", "auxiliaires")} />,
        };
      case "delegues":
        return {
          titre: "Subagents",
          corps: (
            <Liste>
              <Ligne
                ancre="h-delegues-modele-des-agents"
                nom="Agent model"
                commande={
                  <Choix
                    valeur={modeleAgents}
                    surChangement={(v) => {
                      setModeleAgents(v);
                      entrerAttente(setAttentes, "delegues");
                    }}
                    options={MODELES}
                    libelle="Agent model"
                  />
                }
              />
              <Ligne
                ancre="h-delegues-agents-en-parallele"
                nom="Parallel agents"
                commande={
                  <Compteur
                    valeur={parallele}
                    min={1}
                    max={10}
                    libelle="Parallel agents"
                    surChangement={(v) => {
                      setParallele(v);
                      entrerAttente(setAttentes, "delegues");
                    }}
                  />
                }
              />
              <Ligne
                ancre="h-delegues-niveaux-sous-hermes"
                nom="Levels below Hermes"
                commande={
                  <Compteur
                    valeur={niveaux}
                    min={1}
                    max={3}
                    libelle="Levels below Hermes"
                    surChangement={(v) => {
                      setNiveaux(v);
                      entrerAttente(setAttentes, "delegues");
                    }}
                  />
                }
              />
              <Ligne
                ancre="h-delegues-delai-par-agent"
                nom="Timeout per agent"
                commande={
                  <Choix
                    valeur={delaiAgent}
                    surChangement={(v) => {
                      setDelaiAgent(v);
                      entrerAttente(setAttentes, "delegues");
                    }}
                    options={["No cap", "30 s", "1 min", "5 min"]}
                    libelle="Timeout per agent"
                  />
                }
              />
              <Ligne
                ancre="h-delegues-approbation-automatique"
                nom="Auto-approval"
                commande={
                  <Switch
                    aria-label="Auto-approval"
                    checked={autoApprobation}
                    onCheckedChange={(v) => {
                      setAutoApprobation(v);
                      entrerAttente(setAttentes, "delegues");
                    }}
                  />
                }
              />
            </Liste>
          ),
          pied: <BoutonSave enAttente={attentes.includes("delegues")} surEnregistrement={() => enregistrer("redemarrage", "delegues")} />,
        };
      case "repli": {
        const restants = MODELES.filter((m) => !repli.includes(m));
        return {
          titre: "Fallback models",
          corps: (
            <>
              {repli.length === 0 && (
                <p className="text-muted-foreground">
                  No fallback model: if the main model fails, Hermes stops.
                </p>
              )}
              <Liste>
                {repli.map((m, i) => (
                  <Ligne
                    key={m}
                    nom={`Fallback ${i + 1}`}
                    valeur={m}
                    commande={
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${m}`}
                        onClick={() => {
                          setRepli((r) => r.filter((x) => x !== m));
                          entrerAttente(setAttentes, "repli");
                        }}
                      >
                        <X />
                      </Button>
                    }
                  />
                ))}
                <Ligne
                  ancre="h-repli-ajouter-un-modele-de-repli"
                  nom="Add a fallback model"
                  commande={
                    <div className="flex items-center gap-2">
                      <Choix
                        valeur={choixRepli}
                        surChangement={setChoixRepli}
                        options={restants}
                        libelle="Fallback model to add"
                        placement={restants.length ? "Choose a model" : "All models are added"}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!choixRepli}
                        onClick={() => {
                          if (choixRepli) setRepli((r) => [...r, choixRepli]);
                          setChoixRepli(undefined);
                          entrerAttente(setAttentes, "repli");
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  }
                />
              </Liste>
            </>
          ),
          pied: <BoutonSave enAttente={attentes.includes("repli")} surEnregistrement={() => enregistrer("redemarrage", "repli")} />,
        };
      }
      default:
        return ecranParDefaut(
          id,
          {
            etat,
            porteVers,
            vers,
            marquer,
            confirmer: setNote,
            enregistrer,
            ouvrir: ouvrirSansPile,
            fermer: fermerEcran,
            moteurEteint,
            moteurArrete,
            enAttente: (idEcran) => attentes.includes(idEcran),
            salir: salirEcran,
          },
          outilsHermes
        );
    }
  }

  const ecranOuvert = ecran ? ecranRendu(ecran) : null;
  const vue = vueListe({
    recherche: { ...recherche, choisir: voyage.allerA },
    modifies: {
      ouverte: listeEcarts.ouverte,
      resultats: ecarts,
      fermer: listeEcarts.fermer,
      choisir: allerAuModifie,
    },
    retour: libelleRetour(pile, origine, titreDeEntree(entree)),
  });
  const pageLarge = pageLargePour(entree);
  const cadre = classesDuCadre(pageLarge);
  const ecranApercu = etatEcran(etat);

  return (
    <main className={cadre.page}>
      {/* `overflow-clip` plutôt que `overflow-hidden` : un ancêtre `hidden` devient le
          conteneur de défilement du `sticky` et l'en-tête des grilles ne se fixe plus. */}
      <div className={cadre.cadre}>
        <RailParametres
          entree={entree}
          choisir={choisirEntree}
          alerteDe={(id) => alerteDuRail(id, etat)}
          alerteHermes={alarmeHermes(hermes)}
          loupe={<LoupeRecherche mots={recherche.mots} surMots={recherche.ecrire} />}
        />

        {/* L'entrée ouverte — ou l'écran ouvert, à la place de la liste ; la recherche d'un réglage,
            puis la liste des réglages modifiés, prennent leur place le temps de leurs mots */}
        <div className={`min-w-0 flex-1 px-5 pt-6 pb-10 sm:px-[34px] ${cadre.marge}`}>
          {/* En écran étroit le rail n'a pas la place : la loupe passe au-dessus du menu des sections. */}
          <div className="mb-5 sm:hidden">
            <LoupeRecherche cadre mots={recherche.mots} surMots={recherche.ecrire} />
          </div>
          {vue ? null : (
            <SelecteurSections entree={entree} choisir={choisirEntree} />
          )}
          {vue ? (
            <div className="max-w-[760px]">
              <ResultatsRecherche {...vue} />
            </div>
          ) : ecranOuvert ? (
            <section aria-labelledby="titre-ecran">
              <button
                ref={boutonRetour}
                type="button"
                onClick={retour}
                className="-ml-2 mb-3 inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted/60"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
                {libelleRetour(pile, origine, titreDeEntree(entree))}
              </button>
              <h1 id="titre-ecran" className="text-[19px] font-bold tracking-tight">
                {ecranOuvert.titre}
              </h1>
              <div className="mt-4 [&>*:first-child]:mt-0">{ecranOuvert.corps}</div>
              {ecranOuvert.pied && (
                <div className="mt-6 flex items-center justify-end gap-2">{ecranOuvert.pied}</div>
              )}
              {confirmation && (
                <p role="status" className="mt-3 text-[12.5px] text-muted-foreground">
                  {confirmation}
                </p>
              )}
            </section>
          ) : entree === HERMES.id ? (
            <>
              <h1 id={ANCRE_TITRE_ENTREE} className="text-[19px] font-bold tracking-tight">
                Hermes
              </h1>
              <Accordion
                type="single"
                collapsible
                value={pli}
                onValueChange={setPli}
                className="mt-2 w-full"
              >
                {/* ── Model ──────────────────────────────────────────── */}
                <Pli id="model" ancre="pli-hermes:model" titre="Model" valeur={modele}>
                  <Liste>
                    <Ligne
                      ancre="h-model-modele-de-conversation"
                      nom="Main model"
                      commande={
                        <Choix
                          valeur={modele}
                          surChangement={setModele}
                          options={MODELES}
                          libelle="Main model"
                        />
                      }
                    />
                    <Ligne
                      ancre="h-model-effort-de-raisonnement"
                      nom="Reasoning effort"
                      commande={
                        <Choix
                          valeur={effort}
                          surChangement={setEffort}
                          options={EFFORTS}
                          libelle="Reasoning effort"
                        />
                      }
                    />
                  </Liste>
                  <Liste>
                    <Ligne
                      ancre="h-model-parametres-experts"
                      {...porteVers("experts")}
                      nom="Advanced parameters"
                      valeur={annonceExperts(nbModifies(expertsModifies))}
                    />
                    <Ligne
                      ancre="h-model-modeles-auxiliaires"
                      {...porteVers("auxiliaires")}
                      nom="Auxiliary models"
                      valeur="5 tasks"
                    />
                    <Ligne
                      ancre="h-model-agents-delegues"
                      {...porteVers("delegues")}
                      nom="Subagents"
                      valeur={annonceSubagents(parallele)}
                    />
                    <Ligne
                      ancre="h-model-modeles-de-repli"
                      {...porteVers("repli")}
                      nom="Fallback models"
                      valeur={
                        repli.length === 0
                          ? "None"
                          : `${repli.length} model${repli.length > 1 ? "s" : ""}`
                      }
                    />
                  </Liste>
                  </Pli>

                {/* ── Instructions ───────────────────────────────────── */}
                <Pli id="instructions" ancre="pli-hermes:instructions" titre="Instructions" valeur={annonceInstructions(hermes.instructions)}>
                  <ZoneTexte ancre="h-instructions-texte"
                    id="instructions-personnalisees"
                    libelle="Custom instructions"
                    lignes={4}
                    maximum={4000}
                    exemple="E.g. answer in English, short sentences, one idea per sentence"
                    texte={hermes.instructions}
                    surTexte={(t) => {
                      changerHermes({ instructions: t });
                      entrerAttente(setAttentes, "instructions");
                    }}
                    enAttente={attentes.includes("instructions")}
                    message={confirmation}
                    surEnregistrer={() => enregistrer("session", "instructions")}
                  />
                  <Liste>
                    <Ligne
                      ancre="h-instructions-personnalite-et-ton"
                      {...porteVers("personnalite")}
                      nom="Personality & style"
                      valeur={annoncePersonnalite(hermes.personnalite)}
                    />
                    <Ligne
                      ancre="h-instructions-regles-du-dossier"
                      {...porteVers("regles-dossier")}
                      nom="Project instructions"
                      valeur="2 rules files"
                    />
                  </Liste>
                </Pli>

                {/* ── Memory & context ───────────────────────────────── */}
                <Pli id="memoire" ancre="pli-hermes:memoire" titre="Memory & context" valeur={annonceMemoire(hermes.memoire, apprentissage, hermes.compression, seuil[0])}>
                  <ZoneTexte ancre="h-memoire-texte"
                    id="memoire"
                    libelle="Memory"
                    lignes={3}
                    maximum={12000}
                    exemple="What Hermes remembers about you: tastes, projects, habits"
                    texte={hermes.memoire}
                    surTexte={(t) => {
                      changerHermes({ memoire: t });
                      entrerAttente(setAttentes, "memoire");
                    }}
                    enAttente={attentes.includes("memoire")}
                    message={confirmation}
                    surEnregistrer={() => enregistrer("session", "memoire")}
                  />
                  <Liste>
                    <Ligne
                      ancre="h-memoire-apprentissage-automatique"
                      nom="Automatic learning"
                      commande={
                        <Switch
                          aria-label="Automatic learning"
                          checked={apprentissage}
                          onCheckedChange={setApprentissage}
                        />
                      }
                    />
                    <Ligne
                      ancre="h-memoire-compression-automatique"
                      nom="Automatic compression"
                      commande={
                        <Switch
                          aria-label="Automatic compression"
                          checked={hermes.compression}
                          onCheckedChange={(v) => changerHermes({ compression: v })}
                        />
                      }
                    />
                    <Ligne
                      ancre="h-memoire-seuil-du-resume"
                      nom="Compression threshold"
                      commande={
                        <div className={classesDuSeuil(hermes.compression)}>
                          <Slider
                            disabled={!hermes.compression}
                            value={seuil}
                            onValueChange={(v) => {
                              setSeuil(v);
                              marquer("redemarrage", "seuil");
                            }}
                            aria-label="Compression threshold"
                          />
                          <span className="w-10 text-right tabular-nums">{seuil[0]}%</span>
                        </div>
                      }
                    />
                  </Liste>
                </Pli>

                {/* ── Capabilities ───────────────────────────────────── */}
                <Pli
                  id="capabilities"
                  ancre="pli-hermes:capabilities"
                  titre="Capabilities"
                  valeur={annonceCapacites(hermes)}
                >
<Liste>
  <Ligne
    ancre="h-capabilities-recherche-web"
    {...porteVers("recherche-web")}
    nom="Web search"
    valeur={annonceWeb(hermes.web)}
  />
  <Ligne
    ancre="h-capabilities-analyse-d-images"
    {...porteVers("acces-outils")}
    nom="Image analysis"
    valeur={annonceOutil(hermes.outils, "vision")}
  />
  {/* Lien de secours : il ne paraît que quand l'ajout manque (DESIGN-EPURE §14). */}
  <Ligne
    ancre="h-capabilities-generation-d-images"
    nom="Image generation"
    valeur="Missing key"
    renvoi={vers("Image generation", { entree: "providers" })}
  />
  <Ligne
    ancre="h-capabilities-navigateur"
    {...porteVers("acces-outils")}
    nom="Browser"
    valeur={annonceOutil(hermes.outils, "browser")}
  />
  <Ligne
    ancre="h-capabilities-terminal-et-fichiers"
    {...porteVers("terminal-fichiers")}
    nom="Terminal & files"
    valeur={annonceTerminal(hermes.terminal)}
  />
  <Ligne
    ancre="h-capabilities-tool-access"
    {...porteVers("acces-outils")}
    nom="Tool access"
    valeur={annonceAccesOutils(hermes.outils)}
  />
</Liste>
                </Pli>

                {/* ── Permissions ────────────────────────────────────── */}
                <Pli
                  id="permissions"
                  ancre="pli-hermes:permissions"
                  titre="Permissions"
                  valeur={approbation === "demander" ? "Ask" : "Auto"}
                >
                  <Liste>
                    <Ligne
                      ancre="h-permissions-approbation-des-commandes"
                      nom="Command approval"
                      commande={
                        <ToggleGroup
                          type="single"
                          size="sm"
                          value={approbation}
                          onValueChange={(v) => v && setApprobation(v)}
                          aria-label="Command approval"
                        >
                          <ToggleGroupItem value="demander">Ask</ToggleGroupItem>
                          <ToggleGroupItem value="auto">Auto</ToggleGroupItem>
                        </ToggleGroup>
                      }
                    />
                    <Ligne
                      ancre="h-permissions-demandes-d-approbation-dans-le-fil"
                      nom="Approval requests in the conversation"
                      commande={<Switch defaultChecked aria-label="Approval requests in the conversation" />}
                    />
                    <Ligne
                      ancre="h-permissions-regles-et-blocs"
                      {...porteVers("regles")}
                      nom="Rules & blocklist"
                      valeur={annonceRegles(hermes.regles)}
                    />
                    <Ligne
                      ancre="h-permissions-points-de-retour"
                      {...porteVers("checkpoints")}
                      nom="Checkpoints"
                      valeur={annoncePointsDeRetour(hermes.pointsDeRetour)}
                    />
                    <Ligne
                      ancre="h-permissions-connexions-enregistrees"
                      {...porteVers("coffre")}
                      nom="Saved logins"
                      valeur="No credentials"
                    />
                  </Liste>
                </Pli>

                {/* ── Privacy ───────────────────────────────────────── */}
                <Pli id="privacy" ancre="pli-hermes:privacy" titre="Privacy" valeur={annonceViePrivee(hermes.viePrivee)}>
                  <Liste>
                    <Ligne
                      ancre="h-vie-privee-donnees"
                      {...porteVers("vie-privee-donnees")}
                      nom="Personal data"
                      valeur={annonceDonneesPerso(hermes.viePrivee.donnees)}
                    />
                    <Ligne
                      ancre="h-vie-privee-metriques"
                      {...porteVers("vie-privee-metriques")}
                      nom="Usage metrics"
                      valeur={annonceMetriques(hermes.viePrivee.metriques)}
                    />
                    <Ligne
                      ancre="h-vie-privee-supervision"
                      {...porteVers("vie-privee-supervision")}
                      nom="Monitoring"
                      valeur={annonceSupervision(hermes.viePrivee.supervision)}
                    />
                    <Ligne
                      ancre="h-vie-privee-reseau"
                      {...porteVers("vie-privee-reseau")}
                      nom="Local network"
                      valeur={annonceReseauLocal(hermes.viePrivee.reseauLocal)}
                    />
                  </Liste>
                </Pli>

                {/* ── Limits ────────────────────────────────────────── */}
                <Pli id="limites" ancre="pli-hermes:limites" titre="Limits" valeur={annonceLimites(hermes.limites)}>
                  <Liste>
                    <Ligne
                      ancre="h-limites-agent-runs"
                      {...porteVers("limites-agent")}
                      nom="Agent runs"
                      valeur={annonceLimitesAgent(hermes.limites.agent)}
                    />
                    <Ligne
                      ancre="h-limites-loop-guardrails"
                      {...porteVers("limites-garde-fous")}
                      nom="Loop guardrails"
                      valeur={annonceGardeFous(hermes.limites.gardeFous)}
                    />
                    <Ligne
                      ancre="h-limites-tool-output"
                      {...porteVers("limites-sortie")}
                      nom="Tool output"
                      valeur={annonceSortie(hermes.limites.sortie)}
                    />
                    <Ligne
                      ancre="h-limites-context-files"
                      {...porteVers("limites-contexte")}
                      nom="Context files"
                      valeur={annonceContexte(hermes.limites.contexte)}
                    />
                    <Ligne
                      ancre="h-limites-worktrees"
                      {...porteVers("limites-worktrees")}
                      nom="Worktrees"
                      valeur={annonceWorktrees(hermes.limites.worktrees)}
                    />
                  </Liste>
                </Pli>

                {/* ── Automation ─────────────────────────────────────── */}
                <Pli id="automation" ancre="pli-hermes:automation" titre="Automation" valeur={annonceAutomation(hermes.taches, hermes.rappels)}>
                  <Liste>
                    <Ligne
                      ancre="h-automation-taches-planifiees"
                      {...porteVers("taches")}
                      nom="Scheduled jobs"
                      valeur={annonceTaches(hermes.taches)}
                    />
                    <Ligne
                      ancre="h-automation-objectifs-et-rappels"
                      {...porteVers("objectifs")}
                      nom="Goals & reminders"
                      valeur={annonceObjectifs(hermes.objectif, hermes.rappels)}
                    />
                    <Ligne
                      ancre="h-automation-fuseau-horaire"
                      nom="Time zone"
                      commande={
                        <Choix
                          valeur={fuseau}
                          surChangement={(v) => {
                            setFuseau(v);
                            marquer("redemarrage", "fuseau");
                          }}
                          options={["System time zone", ...FUSEAUX_HORAIRES]}
                          libelle="Time zone"
                        />
                      }
                    />
                  </Liste>
                </Pli>

                {/* ── Quick commands ────────────────────────────────── */}
                <Pli id="commandes" ancre="pli-hermes:commandes" titre="Quick commands" valeur={annonceCommandes(hermes.commandes)}>
                  <CommandesRapides outils={outilsHermes} />
                </Pli>

                {/* ── Profiles ───────────────────────────────────────── */}
                <Pli id="profiles" ancre="pli-hermes:profiles" titre="Profiles" valeur={annonceProfilActif(hermes.profils)}>
                  <Liste>
                    <Ligne
                      ancre="h-profiles-autres-hermes"
                      {...porteVers("autres-hermes")}
                      nom="Agent profiles"
                      valeur={annonceProfilActif(hermes.profils)}
                    />
                    <Ligne
                      ancre="h-profiles-emporter-ou-restaurer"
                      {...porteVers("emporter")}
                      nom="Import & export"
                      valeur={annonceImport(hermes.sessionsImportees)}
                    />
                  </Liste>
                </Pli>

                {/* ── Engine ─────────────────────────────────────────── */}
                <Pli id="engine" ancre="pli-hermes:engine" titre="Engine" valeur="Connected">
                  <Liste>
                    <Ligne ancre="h-engine-version-du-moteur" nom="Engine version" valeur={hermes.versions.installee} />
                    <Ligne ancre="h-engine-mise-a-jour-du-moteur" {...porteVers("maj-moteur")} nom="Engine update" valeur={annonceMoteur(hermes)} />
                    <Ligne
                      ancre="h-engine-connexion-au-moteur"
                      {...porteVers("connexion")}
                      nom="Engine connection"
                      valeur={hermes.adresse}
                    />
                    <Ligne
                      ancre="h-engine-etapes-du-moteur"
                      {...porteVers("etapes")}
                      nom="Engine steps"
                      valeur="3 steps"
                    />
                  </Liste>
                  </Pli>
              </Accordion>
            </>
          ) : (
            <>
              <EntreeTitre entree={ENTREE_PAR_ID[entree]} etat={etat} porteVers={porteVers} />
              <EntreeOuverte
                entree={ENTREE_PAR_ID[entree]}
                pli={pli}
                surPli={setPli}
                etat={etat}
                porteVers={porteVers}
                vers={vers}
                marquer={marquer}
                confirmer={setNote}
                enregistrer={enregistrer}
                ouvrir={ouvrirSansPile}
                fermer={fermerEcran}
                moteurEteint={moteurEteint}
                moteurArrete={moteurArrete}
                enAttente={(idEcran) => attentes.includes(idEcran)}
                salir={salirEcran}
              />
            </>
          )}

          {/* Ce qui attend et les renvois se disent ici, jamais sur une ligne — l'écart à la
              valeur d'origine aussi : une ligne par portée et par compte, sa question ne survit
              ni à une autre page ni à un réglage de plus. */}
          <NotesVolet
            attente={attente}
            note={note}
            avant={
              <LigneEcart
                key={cleEcart(entree, ecran, ecarts.length)}
                nb={ecarts.length}
                surListe={listeEcarts.ouvrir}
                surRetablir={retablir}
              />
            }
          />

          <PiedApercu
            avecEtats={pageLarge}
            ecran={ecranApercu}
            surChoix={(valeur) => etat.changer(cleEtatApercu, valeur)}
          />
        </div>
      </div>
    </main>
  );
}
