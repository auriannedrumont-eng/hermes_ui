"use client";
// Les primitives de dessin des Paramètres : la ligne, le pli, la liste, le choix, le compteur, la
// zone de texte, l'étiquette du rail. Un nom, et UNE chose à droite (DESIGN-EPURE) ; aucune ne
// lit d'état global — tout par props.
import { type ReactNode } from "react";
import { ArrowUpRight, ChevronRight, Minus, Plus } from "lucide-react";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { libelleDOption, valeurDOption, type Exception, type ExceptionDerivee, type EtatLecture, type OptionChoix, type ValeurDerivee } from "./donnees-types";

export const nombre = (n: number) => n.toLocaleString("en-US");

/** Étiquette d'un groupe : la même forme dans le rail et dans le volet. */
export function Etiquette({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`mb-1 mt-4 text-[12.5px] font-medium tracking-wide text-muted-foreground uppercase ${className}`}
    >
      {children}
    </p>
  );
}

/** Un groupe de lignes : 24 px au-dessus, un filet court entre les lignes ; `entete` y pose
 *  un titre de la classe d'un pli fermé, sa valeur en gris, à la place de l'étiquette. */
export function Liste({ libelle, note, entete, children }: { libelle?: string; note?: string; entete?: { texte: string; valeur?: string }; children: ReactNode }) {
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
export const FILET_LIGNE =
  "relative -mx-2 px-2 transition-colors duration-700 first:before:hidden before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border";
/** Une ligne repérée par la recherche reçoit le clavier : un contour visible, comme une entrée du rail. */
export const ANCRE_LIGNE = "rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
// `flex-wrap` : sous 640 px, une commande large (menu, champ, segmenté) passe sous son nom (307) ; au-dessus, tout tient.
export const CORPS_LIGNE = "flex min-h-11 flex-wrap items-center gap-3 py-1.5 text-sm";

export type LigneProps = {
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
export function SousLigne({ sous }: { sous?: ReactNode }) {
  if (!sous) return null;
  return <div className="basis-full pb-1.5 text-[12.5px] text-muted-foreground">{sous}</div>;
}

/** La note d'un groupe de pli : absente, rien (la règle du Conseil n'est pas un réglage). */
export function NoteDeListe({ note }: { note?: string }) {
  if (!note) return null;
  return <p className="mt-2 text-[12.5px] text-muted-foreground">{note}</p>;
}

/** Le point d'un réglage modifié : dans la marge de la ligne (8 px), à la hauteur de la PREMIÈRE
 *  ligne du nom — en écran étroit la commande passe sous le nom, et le centre de la ligne
 *  tomberait entre les deux (vu à 375 px : le point flottait à côté du menu). */
export const POINT_MODIFIE =
  "pointer-events-none absolute top-[7.5px] -left-2 size-[5px] rounded-full bg-foreground/50";

/** La marque d'un réglage modifié (§40) : un point gris dans la marge de la ligne (8 px), le
 *  nom ne bouge pas ; et le mot, pour qui ne voit pas le point. */
export function MarqueModifie({ modifie }: { modifie: boolean }) {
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
export function Ligne({ nom, valeur, commande, porte, renvoi, id, ancre, inerte = false, entier = false, modifie = false, sous }: LigneProps) {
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
export function LigneObjet({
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
export const PLI_OUVERT =
  "data-[state=open]:-mx-3 data-[state=open]:my-1 data-[state=open]:rounded-lg data-[state=open]:bg-hermes-soft data-[state=open]:px-3 data-[state=open]:border-b-transparent";

/** L'exception, et elle seule, a une couleur : « erreur » prend la couleur d'erreur du dépôt, « action » l'orange de la marque (DESIGN-EPURE E5). */
export const COULEUR_EXCEPTION: Record<Exception, string> = {
  erreur: "text-destructive",
  action: "text-hermes-strong",
};

/** Ce qu'un pli lit quand aucune page ne lui passe d'état : sa valeur seule. */
export const ETAT_VIDE: EtatLecture = { lire: () => undefined };

/** L'annonce d'un pli fermé : la valeur de l'état, déduite ou fixe — jamais vide. */
export function valeurAnnoncee(valeur: ValeurDerivee, etat: EtatLecture): string {
  return valeurDe({ valeur }, etat) ?? "";
}

/** La classe d'un titre de pli fermé — et d'un titre qui ouvre un écran : le même rang à l'écran. */
export const CLASSE_TITRE_PLI =
  "items-center justify-between gap-3 rounded-md min-h-11 py-1.5 text-left text-sm font-medium transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";

/** Titre et valeur d'un pli dans une seule boîte : en écran étroit, une valeur qui n'a pas la
 *  place passe sous le titre, alignée à droite — le titre s'écrit en entier (318) ; une valeur
 *  courte reste à son côté. En grand écran, rien ne change. */
export function CorpsTitrePli({ titre, valeur, couleur, etat, suite }: { titre: string; valeur: ValeurDerivee; couleur: string; etat: EtatLecture; suite?: ReactNode }) {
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
export function PliPorte({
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
export function Pli({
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

export function Choix({
  valeur,
  surChangement,
  options,
  libelle,
  placement,
  desactive = false,
}: {
  valeur?: string;
  surChangement: (v: string) => void;
  options: OptionChoix[];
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
          <SelectItem key={valeurDOption(option)} value={valeurDOption(option)}>
            {libelleDOption(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Valeur bornée, pas à pas : − la valeur +. */
export function Compteur({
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
export function ZoneTexte({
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

/** La valeur d'une ligne : celle de sa donnée, ou ce que l'état en déduit. */
export function valeurDe(ligne: { valeur?: ValeurDerivee }, etat: EtatLecture): string | undefined {
  return typeof ligne.valeur === "function" ? ligne.valeur(etat) : ligne.valeur;
}
