"use client";

// Les écrans d'Hermes dessinés à la main dans l'aperçu, un composant par écran, rendus
// par `ecranDeHermes`. Leur état vit dans la page (`EtatHermes`, etat-hermes.ts) : ce
// qu'un geste change ici, la porte du pli l'annonce au retour — plus de valeur écrite
// à côté de l'état. Seuls les brouillons de formulaire restent locaux à l'écran. Les
// sources réelles (SOUL.md lu par le moteur, cron.manage…) décident de ce que l'écran
// promet ; les exemples sont des données d'aperçu. Effet et confirmation passent par
// les outils de la page.
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { FAMILLES_OUTILS, GROUPES_OUTILS, HORS_APPLICATION, PROFILS_OUTILS, PROFIL_EN_USAGE } from "./donnees-acces-outils";
import type { CibleRenvoi } from "./donnees-types";
import { Confirmation } from "./explorateur-skills";
import { PanneauMoteur } from "./panneau-moteur";
import {
  ADRESSE_MOTEUR,
  ETAPES,

  SOUL_MAX,
  SOUL_PAR_DEFAUT,
  annonceProfilActif,
  avecListe,
  avecLimites,
  avecOutil,
  avecPointsDeRetour,
  avecReglagesTaches,
  avecRegles,
  avecTerminal,
  avecViePrivee,
  basculeProfil,
  messageDiagnostic,
  retireRegle,
  type CommandeRapide,
  type EtatHermes,
  type ListeDeRegles,
  type MajHermes,
  type PointsDeRetour,
  type Rappel,
  avecWeb,
} from "./etat-hermes";

export type EffetEcran = "redemarrage" | "conversation" | "session" | "message";

/** Ce que la page prête à un écran d'Hermes : l'état partagé et ses gestes, l'attente
 *  d'un « Save », et les notes du bas du volet. */
export type OutilsEcran = {
  etat: EtatHermes;
  changer: (maj: MajHermes) => void;
  /** Un réglage de l'écran a changé depuis son dernier « Save ». */
  enAttente: (id: string) => boolean;
  /** Le geste a changé un réglage : le « Save » de l'écran s'allume. */
  salir: (id: string) => void;
  /** « Save » : l'écran sort de l'attente, son effet se dit en bas du volet. */
  enregistrer: (effet: EffetEcran, id: string) => void;
  /** Un réglage sans « Save » qui attend le redémarrage : dit en bas du volet, comme Time zone. */
  marquer: (effet: EffetEcran, id: string) => void;
  /** Dit un geste dans une note du bas du volet, qui s'efface d'elle-même. */
  confirmer: (message: string) => void;
  /** L'état d'aperçu « Engine off » : la carte moteur dit « Reconnecting », comme la vraie. */
  moteurEteint: boolean;
  /** La ligne mène à un réglage d'une autre entrée — un lien, jamais un réglage répété (§14). */
  renvoi: (ligne: string, cible: CibleRenvoi) => void;
  /** Ouvre un autre écran d'Hermes depuis celui-ci : « ‹ Retour » ramène à l'écran d'où l'on vient. */
  ouvrir: (id: string) => void;
  // ── Lot 2 de l'appariement : ce que l'adaptateur réel ajoute. L'aperçu ne passe
  //    aucun de ces membres : ses écrans restent identiques. ─────────────────
  /** Un texte réel pour une ligne dont l'aperçu écrit la valeur (par son ancre). */
  valeurDe?: (ancre: string) => string | undefined;
  /** Où mène la ligne « Service key » : l'entrée Providers du réel, sans ancre garantie. */
  cibleCleWeb?: CibleRenvoi;
  /** Une ligne (par son ancre) que le réel ne dessine pas : sa porte n'existe pas chez le service. */
  masquee?: (ancre: string) => boolean;
  /** L'historique réel du carnet du moteur (`agent:journal`), à la place des étapes d'aperçu. */
  etapes?: { heure: string; libelle: string; version?: string | null; verdict?: "ok" | "echec" | "info" }[];
  /** Le message de diagnostic réel ; null = aucun problème détecté, rien à copier. */
  diagnostic?: string | null;
  /** Copie réelle du message dans le presse-papiers. */
  copierDiagnostic?: (texte: string) => void;
  /** La vraie carte moteur, à la place du panneau d'aperçu (Engine update). */
  carteMoteur?: ReactNode;
  /** Un prérequis lu chez le moteur (« Missing key ») : la ligne le dit, l'interrupteur attend. */
  prerequisDe?: (id: string) => string | undefined;
  /** Des groupes d'outils que le moteur rend et que la table d'aperçu ne nomme pas. */
  autresGroupes?: { id: string; nom: string; actif: boolean; desactive?: boolean; sous?: string }[];
  /** Les lieux et les délais que le moteur accepte, à la place de ceux de l'aperçu. */
  lieuxTerminal?: string[];
  delaisCommande?: string[];
  /** Crée la tâche chez le moteur avec ce qu'elle fait (« Do »), que l'état d'aperçu ne porte pas. */
  creerTache?: (tache: { nom: string; quand: string; fait: string }) => void;
  /** Retire une tâche chez le moteur (la ligne « Remove » de la vraie entrée). */
  retirerTache?: (nom: string) => void;
  /** Crée un profil chez le moteur (le moteur copie les clés du profil servi). */
  creerProfil?: (nom: string) => void;
};

export type EcranApercu = { titre: string; corps: ReactNode; pied?: ReactNode };

const nombre = (n: number) => n.toLocaleString("en-US");

// ── Briques communes (mêmes classes que les lignes de page.tsx) ───────────────────

export const FILET_LIGNE =
  "relative -mx-2 px-2 transition-colors duration-700 first:before:hidden before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border";
export const CORPS_LIGNE = "flex min-h-11 flex-wrap items-center gap-3 py-1.5 text-sm";
export const ANCRE_LIGNE = "rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Le « Save » d'un écran : plein et actif seulement quand un réglage a changé depuis le
 *  dernier enregistrement — discret et inactif sinon, comme les zones de texte. */
export function BoutonSave({ enAttente, surEnregistrement }: { enAttente: boolean; surEnregistrement: () => void }) {
  return (
    <Button variant={enAttente ? "primary" : "outline"} size="sm" disabled={!enAttente} onClick={surEnregistrement}>
      Save
    </Button>
  );
}

/** Un groupe d'écran : son étiquette (l'ancre de la recherche) et ses lignes. */
export function GroupeRegles({ libelle, ancre, children }: { libelle: string; ancre?: string; children: ReactNode }) {
  return (
    <section id={ancre} tabIndex={ancre ? -1 : undefined} className="mt-6 outline-none first:mt-0">
      <p className="mb-1 text-[12.5px] font-medium uppercase tracking-wide text-muted-foreground">{libelle}</p>
      <ul>{children}</ul>
    </section>
  );
}

/** Une ligne « nom + valeur » : ce que la ligne est, et ce qu'elle vaut — le chemin
 *  d'un dossier (`sous`) s'écrit sous le nom, pour qu'on puisse l'ouvrir soi-même. */
export function LigneValeur({ nom, valeur, sous, ancre }: { nom: string; valeur: string; sous?: string; ancre?: string }) {
  return (
    <li id={ancre} tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
      <div className="min-w-0 flex-1">
        <span className="block truncate max-sm:whitespace-normal">{nom}</span>
        {sous && (
          <span className="block truncate font-mono text-[11px] text-muted-foreground max-sm:whitespace-normal">{sous}</span>
        )}
      </div>
      <span className="text-muted-foreground">{valeur}</span>
    </li>
  );
}

/** Une ligne qui mène à une autre section (la clé d'un service vit dans Providers) :
 *  la ligne entière est la porte, flèche ↗. */
export function LigneRenvoi({ nom, valeur, ancre, surRenvoi }: { nom: string; valeur: string; ancre?: string; surRenvoi: () => void }) {
  return (
    <li id={ancre} tabIndex={-1} className={`${FILET_LIGNE} ${ANCRE_LIGNE}`}>
      <button
        type="button"
        onClick={surRenvoi}
        className={`${CORPS_LIGNE} w-full cursor-pointer rounded-md text-left transition-colors hover:bg-foreground/5`}
      >
        <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{nom}</span>
        <span className="min-w-0 max-w-[60%] shrink truncate text-muted-foreground">{valeur}</span>
        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </button>
    </li>
  );
}

/** Une règle de la liste : son texte, et le retrait sur sa ligne. */
function LigneRegle({ nom, surRetrait }: { nom: string; surRetrait: () => void }) {
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
      <span className="min-w-0 flex-1 max-sm:break-all">{nom}</span>
      <Button variant="ghost" size="sm" aria-label={`Remove ${nom}`} onClick={surRetrait}>
        <X className="size-3.5" />
      </Button>
    </li>
  );
}

/** La ligne d'ajout d'une liste : un champ et UN geste. */
function LigneAjoutRegle({
  nom,
  exemple,
  libelle,
  surAjout,
}: {
  nom: string;
  exemple: string;
  libelle: string;
  surAjout: (valeur: string) => void;
}) {
  const [saisie, setSaisie] = useState("");
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
      <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{nom}</span>
      <div className="flex items-center gap-2 max-sm:basis-full">
        <Input
          aria-label={nom}
          placeholder={exemple}
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
          className="h-8 w-64 max-sm:w-auto max-sm:flex-1"
        />
        <Button
          variant="primary"
          size="sm"
          disabled={!saisie.trim()}
          onClick={() => {
            surAjout(saisie.trim());
            setSaisie("");
          }}
        >
          {libelle}
        </Button>
      </div>
    </li>
  );
}

/** Ajoute `extra` à une liste de classes quand le champ est grisé (desactive). */
const grise = (desactive: boolean | undefined, base: string, extra: string) => (desactive ? `${base} ${extra}` : base);

/** Lot 2 de l'appariement : le mode « au relâchement » des champs de texte, donné une fois
 *  par l'adaptateur réel autour d'un écran (l'aperçu ne le donne pas : chaque frappe écrit). */
export const ChampsAuRelachement = createContext(false);

/** Un champ d'écran : son nom, son exemple, sa valeur ; `desactive` le grise (un réglage
 *  qui attend la condition de sa ligne d'au-dessus, comme « Read pages » sous Web search).
 *  `auRelachement` (adaptateur réel) : la saisie reste locale au champ et ne part qu'à la
 *  sortie du champ ou à Entrée — la porte réelle écrit chez le moteur, pas à chaque frappe. */
export function LigneChamp({
  nom,
  exemple,
  valeur,
  ancre,
  surChangement,
  desactive,
  auRelachement: auRelachementProp = false,
}: {
  nom: string;
  exemple: string;
  valeur: string;
  ancre?: string;
  surChangement: (valeur: string) => void;
  desactive?: boolean;
  auRelachement?: boolean;
}) {
  const contexteRelachement = useContext(ChampsAuRelachement);
  const auRelachement = auRelachementProp || contexteRelachement;
  const [saisie, setSaisie] = useState<string | null>(null);
  const affichee = saisie ?? valeur;
  return (
    <li id={ancre} tabIndex={-1} className={grise(desactive, `${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`, "pointer-events-none opacity-50")}>
      <span className={grise(desactive, "min-w-0 flex-1 truncate max-sm:whitespace-normal", "text-muted-foreground")}>{nom}</span>
      <Input
        aria-label={nom}
        placeholder={exemple}
        value={affichee}
        disabled={desactive}
        onChange={(e) => (auRelachement ? setSaisie(e.target.value) : surChangement(e.target.value))}
        onBlur={() => {
          if (saisie !== null && saisie !== valeur) surChangement(saisie);
          setSaisie(null);
        }}
        onKeyDown={(e) => {
          if (auRelachement && e.key === "Enter") e.currentTarget.blur();
        }}
        className="h-8 w-72 max-sm:basis-full max-sm:w-full"
      />
    </li>
  );
}

/** La ligne d'action d'un formulaire : le geste, à droite, inactif tant qu'il manque un champ. */
export function LigneGeste({ prete, libelle, surGeste }: { prete: boolean; libelle: string; surGeste: () => void }) {
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE} justify-end`}>
      <Button variant="primary" size="sm" disabled={!prete} onClick={surGeste}>
        {libelle}
      </Button>
    </li>
  );
}

/** Une zone de texte de formulaire : son nom, sa largeur, son exemple. */
export function ChampTexte({ nom, exemple, valeur, surChangement }: { nom: string; exemple: string; valeur: string; surChangement: (valeur: string) => void }) {
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
      <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{nom}</span>
      <Textarea
        aria-label={nom}
        rows={2}
        placeholder={exemple}
        value={valeur}
        onChange={(e) => surChangement(e.target.value)}
        className="w-[420px] max-sm:basis-full max-sm:w-full"
      />
    </li>
  );
}

/** Une liste de règles : ses entrées, ou la phrase du vide, puis sa ligne d'ajout. */
function GroupeListeRegles({
  libelle,
  ancre,
  entrees,
  vide,
  nomAjout,
  exempleAjout,
  libelleAjout,
  surRetrait,
  surAjout,
}: {
  libelle: string;
  ancre: string;
  entrees: string[];
  vide: string;
  nomAjout: string;
  exempleAjout: string;
  libelleAjout: string;
  surRetrait: (valeur: string) => void;
  surAjout: (valeur: string) => void;
}) {
  return (
    <GroupeRegles libelle={libelle} ancre={ancre}>
      {entrees.length === 0 ? (
        <li className={CORPS_LIGNE}>
          <span className="text-muted-foreground">{vide}</span>
        </li>
      ) : (
        entrees.map((r) => <LigneRegle key={r} nom={r} surRetrait={() => surRetrait(r)} />)
      )}
      <LigneAjoutRegle nom={nomAjout} exemple={exempleAjout} libelle={libelleAjout} surAjout={surAjout} />
    </GroupeRegles>
  );
}

// ── Instructions ──────────────────────────────────────────────────────────────────

/** Personality & style — le fichier SOUL.md du moteur : édité sur place, enregistré à la
 *  prochaine session ; « Reset to default » n'apparaît qu'au repos, quand un texte
 *  personnalisé est enregistré, et se demande sur place (un geste qui efface). */
function EcranPersonnalite({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, enregistrer } = outils;
  const [brouillon, setBrouillon] = useState(etat.personnalite);
  const [demande, setDemande] = useState(false);
  const modifie = brouillon !== etat.personnalite;
  const personnalise = etat.personnalite !== SOUL_PAR_DEFAUT;
  function sauverTexte(texte: string) {
    changer({ personnalite: texte });
    enregistrer("session", "personnalite");
  }
  return (
    <div className="max-w-[760px]">
      <div id="h-personnalite-texte">
        <label htmlFor="personnalite-soul" className="text-sm font-medium">
          Personality
        </label>
        <Textarea
          id="personnalite-soul"
          value={brouillon}
          maxLength={SOUL_MAX}
          onChange={(e) => {
            setBrouillon(e.target.value);
            setDemande(false);
          }}
          rows={10}
          spellCheck={false}
          className="mt-2"
        />
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
          {/* Le fichier du moteur se nomme : qui veut l'éditer à la main sait où il vit. */}
          <span className="text-[12.5px] text-muted-foreground tabular-nums">
            {nombre(brouillon.length)} / {nombre(SOUL_MAX)} · SOUL.md
          </span>
          {modifie && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setBrouillon(etat.personnalite)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={() => sauverTexte(brouillon)}>
                Save
              </Button>
            </div>
          )}
          {!modifie && personnalise && !demande && (
            <Button variant="outline" size="sm" onClick={() => setDemande(true)}>
              Reset to default
            </Button>
          )}
        </div>
        {!modifie && demande && (
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <Confirmation
              message="Reset the personality to default?"
              libelle="Reset"
              surAnnulation={() => setDemande(false)}
              surConfirmation={() => {
                setDemande(false);
                sauverTexte(SOUL_PAR_DEFAUT);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/** Project instructions — les fichiers de règles de dossier (AGENTS.md, lus par le moteur
 *  au début de chaque conversation qui travaille dans ce dossier ; /init en écrit un).
 *  Ici on les LIT : le dossier se nomme, pour qu'on puisse l'ouvrir soi-même. */
function EcranReglesDossier() {
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Folders" ancre="h-regles-dossier-dossiers">
        <LigneValeur ancre="h-regles-dossier-hermes" nom="Hermes projects" sous="C:\Users\you\Projects\hermes-projects" valeur="AGENTS.md" />
        <LigneValeur ancre="h-regles-dossier-showcase" nom="Showcase site" sous="C:\Users\you\Projects\showcase-site" valeur="AGENTS.md" />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Loaded when a conversation works in the folder. Edit the file in the folder, or ask Hermes with /init.
      </p>
    </div>
  );
}

// ── Permissions ───────────────────────────────────────────────────────────────────

/** Rules & blocklist — les listes du moteur (`command_allowlist`, `approvals.deny`,
 *  `security.website_blocklist`) et le masquage des secrets (`security.redact_secrets`).
 *  Au repos ce qu'une installation neuve a : aucune règle, secrets masqués ; l'effet
 *  d'un enregistrement est « au redémarrage » (config.yaml). */
function EcranRegles({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, salir } = outils;
  const r = etat.regles;
  const surRetrait = (cle: ListeDeRegles) => (v: string) => {
    changer({ regles: avecListe(r, cle, retireRegle(r[cle], v)) });
    salir("regles");
  };
  const surAjout = (cle: ListeDeRegles) => (v: string) => {
    changer({ regles: avecListe(r, cle, [...r[cle], v]) });
    salir("regles");
  };
  return (
    <div className="max-w-[760px]">
      <GroupeListeRegles
        libelle="Always allow"
        ancre="h-regles-toujours-autoriser"
        entrees={r.permis}
        vide="No allowed commands yet."
        nomAjout="Add an allowed command"
        exempleAjout="e.g. git status"
        libelleAjout="Add"
        surRetrait={surRetrait("permis")}
        surAjout={surAjout("permis")}
      />
      <GroupeListeRegles
        libelle="Always refuse"
        ancre="h-regles-toujours-refuser"
        entrees={r.refuses}
        vide="No refused commands yet."
        nomAjout="Add a refused command"
        exempleAjout="e.g. rm -rf"
        libelleAjout="Add"
        surRetrait={surRetrait("refuses")}
        surAjout={surAjout("refuses")}
      />
      <GroupeListeRegles
        libelle="Blocked sites"
        ancre="h-regles-sites-bloques"
        entrees={r.sites}
        vide="No blocked sites yet."
        nomAjout="Add a blocked site"
        exempleAjout="A site or domain"
        libelleAjout="Block"
        surRetrait={surRetrait("sites")}
        surAjout={surAjout("sites")}
      />
      <GroupeRegles libelle="Secret redaction" ancre="h-regles-secret-redaction">
        <li id="h-regles-secrets-masques" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
          <span className="min-w-0 flex-1">Redact secrets</span>
          <Switch
            aria-label="Redact secrets"
            checked={r.masques}
            onCheckedChange={(v) => {
              changer(avecRegles(r, { masques: v }));
              salir("regles");
            }}
          />
        </li>
      </GroupeRegles>
    </div>
  );
}

/** Saved logins — les sources du coffre (`vault.sources`) ; les mots de passe ne se montrent jamais. */
function EcranCoffre() {
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Sources">
        <LigneValeur ancre="h-coffre-vault-hermes" nom="Hermes vault" valeur="Local" />
        <LigneValeur ancre="h-coffre-onepassword" nom="1Password" valeur="Not installed" />
        <LigneValeur ancre="h-coffre-bitwarden" nom="Bitwarden" valeur="Not installed" />
      </GroupeRegles>
      <GroupeRegles libelle="Credentials">
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 text-muted-foreground max-sm:whitespace-normal">
            No saved credentials — Hermes offers to save one the first time it fills a form.
          </span>
        </li>
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Passwords are never shown; a manager asks for its master password to unlock.
      </p>
    </div>
  );
}

// ── Automation ────────────────────────────────────────────────────────────────────

/** Scheduled jobs — les tâches planifiées du moteur (`cron.manage` liste, ajoute, met en
 *  pause ; le programme accepte « every monday 9am », « 30m », « 0 9 * * * »). Agit tout
 *  de suite : rien n'attend. */
function EcranTaches({ outils }: { outils: OutilsEcran }) {
  const { etat, changer } = outils;
  const taches = etat.taches;
  const reglages = etat.reglagesTaches;
  const surReglages = (maj: Partial<typeof reglages>) => changer(avecReglagesTaches(etat, maj));
  const [nom, setNom] = useState("");
  const [quand, setQuand] = useState("");
  const [quoi, setQuoi] = useState("");
  const prete = nom.trim() !== "" && quand.trim() !== "" && quoi.trim() !== "";
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Jobs" ancre="h-taches-jobs">
        {taches.length === 0 && (
          <li className={CORPS_LIGNE}>
            <span className="text-muted-foreground">No scheduled jobs.</span>
          </li>
        )}
        {taches.map((t) => (
          <li key={t.nom} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{t.nom}</span>
            <span className="text-muted-foreground">{t.quand}</span>
            <Switch
              aria-label={t.nom}
              checked={t.actif}
              onCheckedChange={(v) => changer({ taches: taches.map((x) => (x.nom === t.nom ? { ...x, actif: v } : x)) })}
            />
            {outils.retirerTache && (
              <Button variant="ghost" size="icon" aria-label={`Remove: ${t.nom}`} onClick={() => outils.retirerTache?.(t.nom)}>
                <X className="size-4" />
              </Button>
            )}
          </li>
        ))}
      </GroupeRegles>
      <GroupeRegles libelle="New job" ancre="h-taches-nouvelle-tache">
        <LigneChamp nom="Name" exemple="e.g. Weekly report" valeur={nom} surChangement={setNom} />
        <LigneChamp nom="When" exemple="every monday 9am · 30m · 0 9 * * *" valeur={quand} surChangement={setQuand} />
        <ChampTexte nom="Do" exemple="What Hermes does each run" valeur={quoi} surChangement={setQuoi} />
        <LigneGeste
          prete={prete}
          libelle="Create job"
          surGeste={() => {
            if (outils.creerTache) outils.creerTache({ nom: nom.trim(), quand: quand.trim(), fait: quoi.trim() });
            else changer({ taches: [...taches, { nom: nom.trim(), quand: quand.trim(), actif: true }] });
            setNom("");
            setQuand("");
            setQuoi("");
          }}
        />
      </GroupeRegles>
      <GroupeRegles libelle="Settings" ancre="h-taches-reglages">
        <LigneInterrupteur nom="Catch up missed runs" actif={reglages.rattraper} ancre="h-taches-rattraper" surActivation={(v) => surReglages({ rattraper: v })} />
        <LigneInterrupteur nom="Preflight check" actif={reglages.preflight} ancre="h-taches-preflight" surActivation={(v) => surReglages({ preflight: v })} />
        <LigneInterrupteur
          nom="Scheduled runs may create jobs"
          actif={reglages.planifier}
          ancre="h-taches-planifier"
          surActivation={(v) => surReglages({ planifier: v })}
        />
        <LigneChamp nom="Runs at once" exemple="No cap" valeur={reglages.parallele} ancre="h-taches-parallele" surChangement={(v) => surReglages({ parallele: v })} />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        A missed recurring run catches up once at the next tick; a job&apos;s own setting wins, and a stale one-shot reminder runs only inside its grace window. Preflight checks the model key, attached skills and delivery before a run starts — a failure sends one alert and no model call.
      </p>
      <p className="mt-2 text-[12.5px] text-muted-foreground">
        A scheduled run can create jobs only when allowed. Runs at once caps jobs running together on one tick: empty or 0 leaves no cap.
      </p>
    </div>
  );
}

function cadenceDuRappel(r: Rappel): string {
  return [r.cadence === "" ? "Own pace" : `Every ${r.cadence}`, r.fois === "" ? "" : `${r.fois} times`, r.jusqua === "" ? "" : `until ${r.jusqua}`]
    .filter(Boolean)
    .join(" · ");
}

/** Les rappels d'une conversation — les /loop du moteur (`LoopManager`) : un texte,
 *  un intervalle facultatif (« 5m », « 1h30m » ; vide = au rythme du moteur : 1 min,
 *  doublé jusqu'à 15 min tant que rien ne change), un nombre de fois (« --times »)
 *  et une condition d'arrêt (« --until »). Agit tout de suite. */
function EcranRappels({ outils }: { outils: OutilsEcran }) {
  const { etat, changer } = outils;
  const rappels = etat.rappels;
  const [rappel, setRappel] = useState("");
  const [cadence, setCadence] = useState("");
  const [fois, setFois] = useState("");
  const [jusqua, setJusqua] = useState("");
  return (
    <>
      <GroupeRegles libelle="Reminders" ancre="h-objectifs-rappels">
        {rappels.length === 0 ? (
          <li className={CORPS_LIGNE}>
            <span className="text-muted-foreground">No reminders in this conversation.</span>
          </li>
        ) : (
          rappels.map((r) => (
            <li key={r.texte} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
              <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{r.texte}</span>
              <span className="text-muted-foreground">{cadenceDuRappel(r)}</span>
              <Button variant="outline" size="sm" onClick={() => changer({ rappels: rappels.filter((x) => x !== r) })}>
                Stop
              </Button>
            </li>
          ))
        )}
      </GroupeRegles>
      <GroupeRegles libelle="New reminder" ancre="h-objectifs-nouveau-rappel">
        <ChampTexte nom="Reminder" exemple="What Hermes does on each wake-up" valeur={rappel} surChangement={setRappel} />
        <LigneChamp
          nom="Every"
          exemple="e.g. 5m · 1h30m — empty: Hermes picks the pace"
          valeur={cadence}
          ancre="h-objectifs-cadence"
          surChangement={setCadence}
        />
        <LigneChamp nom="Stop after" exemple="e.g. 10 times" valeur={fois} ancre="h-objectifs-arret-fois" surChangement={setFois} />
        <LigneChamp nom="Stop when" exemple="e.g. the tests pass" valeur={jusqua} ancre="h-objectifs-arret-quand" surChangement={setJusqua} />
        <LigneGeste
          prete={rappel.trim() !== ""}
          libelle="Start"
          surGeste={() => {
            changer({ rappels: [...rappels, { texte: rappel.trim(), cadence: cadence.trim(), fois: fois.trim(), jusqua: jusqua.trim() }] });
            setRappel("");
            setCadence("");
            setFois("");
            setJusqua("");
          }}
        />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Without an interval, Hermes starts at 1m and slows to 15m while nothing changes.
      </p>
    </>
  );
}

/** Goals & reminders — l'objectif d'une conversation (`/goal` du moteur : relances jusqu'à
 *  la limite de tours, `goals.max_turns` = 20 par défaut) ; au repos aucun, comme la
 *  porte. L'objectif vit dans cette conversation. */
function EcranObjectifs({ outils }: { outils: OutilsEcran }) {
  const { etat, changer } = outils;
  const objectif = etat.objectif;
  const [texte, setTexte] = useState("");
  const [limite, setLimite] = useState("20");
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Goal" ancre="h-objectifs-goal">
        {objectif === null ? (
          <li className={CORPS_LIGNE}>
            <span className="text-muted-foreground">No goal in this conversation.</span>
          </li>
        ) : (
          <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span className="min-w-0 flex-1 max-sm:break-words">{objectif.texte}</span>
            <span className="text-muted-foreground">Active · {objectif.limite} turns max</span>
            <Button variant="outline" size="sm" onClick={() => changer({ objectif: null })}>
              Clear
            </Button>
          </li>
        )}
      </GroupeRegles>
      <GroupeRegles libelle="New goal" ancre="h-objectifs-nouveau">
        <ChampTexte nom="Goal" exemple="What Hermes must get done, verifiable" valeur={texte} surChangement={setTexte} />
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`} id="h-objectifs-limite" tabIndex={-1}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Turn limit</span>
          <Input
            aria-label="Turn limit"
            inputMode="numeric"
            value={limite}
            onChange={(e) => setLimite(e.target.value.replace(/[^0-9]/g, ""))}
            className="h-8 w-24 text-right tabular-nums"
          />
        </li>
        <LigneGeste
          prete={texte.trim() !== ""}
          libelle="Start"
          surGeste={() => {
            changer({ objectif: { texte: texte.trim(), limite } });
            setTexte("");
          }}
        />
      </GroupeRegles>
      <EcranRappels outils={outils} />
    </div>
  );
}

// ── Quick commands ───────────────────────────────────────────────────────────────

/** Le genre d'une commande rapide, choisi au formulaire. */
type GenreCommande = CommandeRapide["type"];

/** Une commande de la liste : son nom, ce qu'elle lance, et son retrait. */
function LigneCommande({ commande, surRetrait }: { commande: CommandeRapide; surRetrait: () => void }) {
  const lance = commande.type === "exec" ? `Shell · ${commande.command}` : `Alias · ${commande.target}`;
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
      <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{commande.nom}</span>
      <span className="min-w-0 truncate text-muted-foreground max-sm:basis-full">{lance}</span>
      <Button variant="ghost" size="sm" aria-label={`Remove ${commande.nom}`} onClick={surRetrait}>
        Remove
      </Button>
    </li>
  );
}

/** « New command » : le nom, le genre, la commande ou la cible, puis le geste. */
function NouvelleCommande({ surAjout }: { surAjout: (commande: CommandeRapide) => void }) {
  const [nom, setNom] = useState("");
  const [genre, setGenre] = useState<GenreCommande>("exec");
  const [cible, setCible] = useState("");
  const prete = nom.trim().replace(/^\/+/, "") !== "" && cible.trim() !== "";
  return (
    <GroupeRegles libelle="New command" ancre="h-commandes-nouvelle">
      <LigneChamp nom="Name" exemple="e.g. status" valeur={nom} ancre="h-commandes-nom" surChangement={setNom} />
      <li id="h-commandes-genre" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
        <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Type</span>
        <ToggleGroup type="single" size="sm" value={genre} onValueChange={(v) => v && setGenre(v as GenreCommande)} aria-label="Type">
          <ToggleGroupItem value="exec">Shell command</ToggleGroupItem>
          <ToggleGroupItem value="alias">Alias</ToggleGroupItem>
        </ToggleGroup>
      </li>
      {genre === "exec" ? (
        <LigneChamp nom="Command" exemple="systemctl status hermes-agent" valeur={cible} ancre="h-commandes-commande" surChangement={setCible} />
      ) : (
        <LigneChamp nom="Target" exemple="/gateway restart" valeur={cible} ancre="h-commandes-commande" surChangement={setCible} />
      )}
      <LigneGeste
        prete={prete}
        libelle="Add command"
        surGeste={() => {
          const propre = `/${nom.trim().replace(/^\/+/, "")}`;
          surAjout(
            genre === "exec"
              ? { nom: propre, type: "exec", command: cible.trim() }
              : { nom: propre, type: "alias", target: cible.trim() }
          );
          setNom("");
          setCible("");
        }}
      />
    </GroupeRegles>
  );
}

/** Quick commands — les commandes `/nom` du moteur (`quick_commands` : une coquille de 30 s
 *  au plus, sans le modèle, ou un alias vers une autre commande). Le CLI lit la liste à son
 *  démarrage, la passerelle à chaque commande ; le chat de cette app les lance comme le terminal
 *  ((417), d'après la lecture du moteur — aucune commande rapide n'est configurée ici).
 *  Corps du pli « Quick commands », sans écran. */
export function CommandesRapides({ outils }: { outils: OutilsEcran }) {
  const { etat, changer } = outils;
  const commandes = etat.commandes;
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Your commands" ancre="h-commandes-liste">
        {commandes.length === 0 && (
          <li className={CORPS_LIGNE}>
            <span className="text-muted-foreground">No quick commands.</span>
          </li>
        )}
        {commandes.map((c) => (
          <LigneCommande key={c.nom} commande={c} surRetrait={() => changer({ commandes: commandes.filter((x) => x.nom !== c.nom) })} />
        ))}
      </GroupeRegles>
      <NouvelleCommande surAjout={(commande) => changer({ commandes: [...commandes.filter((x) => x.nom !== commande.nom), commande] })} />
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Type /name in Hermes&apos; terminal, desktop and messaging chats and in this app&apos;s chat; the engine runs it without the model — 30 seconds at most for a shell command. An alias points to another slash command; a command with the same name replaces the old one.
      </p>
    </div>
  );
}

// ── Profiles ──────────────────────────────────────────────────────────────────────

/** Agent profiles — les profils du moteur (`profiles.list`, `profiles.create`,
 *  `/api/profiles/active`) : un Hermes par profil. Basculer relance le moteur (note du bas). */
function EcranAgentProfiles({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, confirmer } = outils;
  const profils = etat.profils;
  const [nom, setNom] = useState("");
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Profiles" ancre="h-profils-liste">
        {profils.map((p) => (
          <li key={p.nom} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{p.nom}</span>
            {p.actif ? (
              <span className="text-muted-foreground">Active</span>
            ) : outils.masquee?.("h-profils-use") ? null : (
              <Button variant="outline" size="sm" onClick={() => changer({ profils: basculeProfil(profils, p.nom) })}>
                Use
              </Button>
            )}
          </li>
        ))}
      </GroupeRegles>
      <GroupeRegles libelle="New profile" ancre="h-profils-nouveau">
        <LigneChamp nom="Name" exemple="e.g. research" valeur={nom} surChangement={setNom} />
        <LigneGeste
          prete={nom.trim() !== ""}
          libelle="Create"
          surGeste={() => {
            if (outils.creerProfil) outils.creerProfil(nom.trim());
            else changer({ profils: [...profils, { nom: nom.trim(), actif: false }] });
            confirmer(`Profile ${nom.trim()} created.`);
            setNom("");
          }}
        />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">Switching profiles restarts the engine.</p>
    </div>
  );
}

/** Import & export — l'archive de profil (commandes export / import du moteur) et les
 *  sessions des autres agents trouvées sur la machine (`session.foreign.list` :
 *  Claude Code, Codex CLI). Les issues sont des exemples d'aperçu. */
function EcranImportExport({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, confirmer } = outils;
  const importees = etat.sessionsImportees;
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Profile archive" ancre="h-emporter-archive">
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Export profile</span>
          <span className="text-muted-foreground">{annonceProfilActif(etat.profils)}</span>
          <Button variant="outline" size="sm" onClick={() => confirmer("Archive exported.")}>
            Export
          </Button>
        </li>
        <li id="h-emporter-restaurer" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Restore an archive</span>
          <Button variant="outline" size="sm" onClick={() => confirmer("Pick a profile archive file.")}>
            Choose a file…
          </Button>
        </li>
      </GroupeRegles>
      <GroupeRegles libelle="Sessions from other agents" ancre="h-emporter-sessions">
        <li id="h-emporter-codex" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Codex CLI</span>
          <span className="text-muted-foreground">
            {importees > 0 ? `${nombre(importees)} session${importees > 1 ? "s" : ""} imported` : "Found on this machine · 1 session"}
          </span>
          <Button variant="outline" size="sm" onClick={() => confirmer("Session preview.")}>
            Preview
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={importees > 0}
            onClick={() => {
              changer({ sessionsImportees: importees + 1 });
              confirmer("Session imported.");
            }}
          >
            Import
          </Button>
        </li>
        <LigneValeur ancre="h-emporter-claude" nom="Claude Code" valeur="No sessions found" />
      </GroupeRegles>
    </div>
  );
}

// ── Engine ────────────────────────────────────────────────────────────────────────

/** Engine update — le panneau de mise à jour du moteur : la vraie carte moteur (pastille d'état,
 *  une phrase par état, « Update Hermes », « Check again », les notes de la version publiée, le fil
 *  pendant l'opération) — panneau-moteur.tsx, piloté par `versions`, `majMoteur`, `verifieeLe`. */
function EcranMajMoteur({ outils }: { outils: OutilsEcran }) {
  return (
    <PanneauMoteur
      etat={outils.etat}
      changer={outils.changer}
      confirmer={outils.confirmer}
      moteurEteint={outils.moteurEteint}
    />
  );
}

/** Engine connection — où tourne le moteur (`gateway:set`) : ici 127.0.0.1:9140, ou
 *  sur un autre poste (Engine address, Access code) ; rien ne change avant le geste,
 *  la reconnexion est automatique. */
function EcranConnexion({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, confirmer } = outils;
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const distante = etat.adresse !== ADRESSE_MOTEUR;
  const cible = url.trim();
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Connection" ancre="h-connexion-etat">
        <li id="h-connexion-adresse" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Address</span>
          <span className="text-muted-foreground">{etat.adresse}</span>
          {distante && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                changer({ adresse: ADRESSE_MOTEUR });
                confirmer("Gateway disconnected — back to the default (local agent).");
              }}
            >
              Disconnect this gateway
            </Button>
          )}
        </li>
        <LigneValeur nom="State" valeur="Connected" />
      </GroupeRegles>
      <GroupeRegles libelle="Another machine" ancre="h-connexion-autre-poste">
        <LigneChamp nom="Engine address" exemple="https://machine-address" valeur={url} ancre="h-connexion-url" surChangement={setUrl} />
        <li id="h-connexion-code" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Access code</span>
          <Input
            type="password"
            aria-label="Access code"
            placeholder="••••••••"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="h-8 w-72 max-sm:basis-full max-sm:w-full"
          />
        </li>
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE} justify-end`}>
          <Button
            id="h-connexion-relier"
            variant="primary"
            size="sm"
            disabled={cible === ""}
            onClick={() => {
              changer({ adresse: cible });
              setUrl("");
              setCode("");
              confirmer(`Connected to ${cible}.`);
            }}
          >
            Connect this gateway
          </Button>
        </li>
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Nothing changes until you confirm. Reconnection is automatic — nothing is lost.
      </p>
    </div>
  );
}

/** Engine steps — l'historique des mises à jour et vérifications du moteur
 *  (`agent:journal` : heure, libellé, version, verdict) et le message de diagnostic,
 *  MONTRÉ avant d'être copié : on sait ce qu'on copie. L'adaptateur réel donne l'historique
 *  et le diagnostic lus chez le moteur (`outils.etapes`, `outils.diagnostic`). */
function EcranEtapes({ outils }: { outils: OutilsEcran }) {
  const { confirmer, etat } = outils;
  const lignes = outils.etapes ?? ETAPES;
  const texte = outils.diagnostic === undefined ? messageDiagnostic(etat) : outils.diagnostic;
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="History" ancre="h-etapes-historique">
        {lignes.length === 0 && (
          <li className={CORPS_LIGNE}>
            <span className="text-muted-foreground">No step recorded yet.</span>
          </li>
        )}
        {lignes.map((l) => (
          <li key={`${l.heure} ${l.libelle}`} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span className="flex-none font-mono text-[11px] tabular-nums text-muted-foreground">{l.heure}</span>
            <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">
              {l.libelle}
              {l.version ? <span className="font-mono text-[11px] tabular-nums"> {l.version}</span> : null}
            </span>
            <span className={`flex-none ${l.verdict === "echec" ? "text-destructive" : l.verdict === "info" ? "text-muted-foreground" : "text-success"}`}>
              {l.verdict === "echec" ? "✗" : l.verdict === "info" ? "·" : "✓"}
            </span>
          </li>
        ))}
      </GroupeRegles>
      <GroupeRegles libelle="Diagnostic" ancre="h-etapes-diagnostic">
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Problem message</span>
          <Button
            variant="outline"
            size="sm"
            disabled={texte === null}
            onClick={() => (outils.copierDiagnostic && texte !== null ? outils.copierDiagnostic(texte) : confirmer("Message copied."))}
          >
            Copy
          </Button>
        </li>
        <li className={CORPS_LIGNE}>
          <pre className="m-0 w-full whitespace-pre-wrap rounded-md border bg-muted/40 p-3 font-mono text-[11.5px] leading-relaxed text-muted-foreground">
            {texte ?? "No problem detected — nothing to copy."}
          </pre>
        </li>
      </GroupeRegles>
    </div>
  );
}

// ── Capabilities ──────────────────────────────────────────────────────────────────

/** Web search — deux toolsets du moteur : `search` (chercher seul) ou `web` (chercher
 *  et lire les pages trouvées, `web_extract`). Les toolsets se choisissent à la
 *  création d'une conversation : l'effet se dit « in the next conversation ». La clé du
 *  service vit dans Providers : la ligne y renvoie. */
function EcranRechercheWeb({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer, renvoi } = outils;
  const w = etat.web;
  const sur = (maj: Partial<typeof w>) => {
    changer(avecWeb(etat, maj));
    marquer("conversation", "recherche-web");
  };
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Search" ancre="h-recherche-web-groupe">
        <li id="h-recherche-web-interrupteur" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Web search</span>
          <Switch aria-label="Web search" checked={w.active} onCheckedChange={(v) => sur({ active: v })} />
        </li>
        <li id="h-recherche-web-lecture" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE} ${w.active ? "" : "pointer-events-none opacity-50"}`}>
          <span className={`min-w-0 flex-1 truncate max-sm:whitespace-normal ${w.active ? "" : "text-muted-foreground"}`}>Read pages</span>
          <Switch aria-label="Read pages" checked={w.lirePages} disabled={!w.active} onCheckedChange={(v) => sur({ lirePages: v })} />
        </li>
      </GroupeRegles>
      {outils.masquee?.("h-recherche-web-cle") ? null : (
      <GroupeRegles libelle="Key" ancre="h-recherche-web-cle-groupe">
        <LigneRenvoi
          nom="Service key"
          valeur={outils.valeurDe?.("h-recherche-web-cle") ?? "Tavily · Key active"}
          ancre="h-recherche-web-cle"
          surRenvoi={() => renvoi("Service key", outils.cibleCleWeb ?? { entree: "providers", ancre: "porte-providers:fiche:providers:tavily" })}
        />
      </GroupeRegles>
      )}
      <p className="mt-6 text-[12.5px] text-muted-foreground">Changes apply in the next conversation.</p>
    </div>
  );
}

const LIEUX_TERMINAL = ["Local", "Docker", "SSH"];
const DELAIS_COMMANDE = ["1 min", "3 min", "10 min"];

/** Terminal & files — où tournent les commandes (`terminal.backend` : local, Docker,
 *  SSH), le délai d'une commande (`terminal.timeout`, 180 s par défaut) et l'image
 *  Docker (`terminal.docker_image`). Portés par le fichier du moteur : chacun de ces
 *  réglages attend le redémarrage, dit en bas du volet comme Time zone. */
function EcranTerminalFichiers({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer } = outils;
  const t = etat.terminal;
  const lieux = outils.lieuxTerminal ?? LIEUX_TERMINAL;
  const delais = outils.delaisCommande ?? DELAIS_COMMANDE;
  const sur = (maj: Partial<typeof t>) => {
    changer(avecTerminal(etat, maj));
    marquer("redemarrage", "terminal-fichiers");
  };
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Terminal" ancre="h-terminal-fichiers-groupe">
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Terminal & files</span>
          <Switch aria-label="Terminal & files" checked={t.actif} onCheckedChange={(v) => sur({ actif: v })} />
        </li>
        <li id="h-terminal-fichiers-lieu" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Where commands run</span>
          <ToggleGroup
            type="single"
            size="sm"
            value={t.lieu}
            onValueChange={(v) => v && sur({ lieu: v })}
            aria-label="Where commands run"
          >
            {lieux.map((o) => (
              <ToggleGroupItem key={o} value={o}>
                {o}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </li>
        {t.lieu === "Docker" && <LigneChamp nom="Image" exemple="e.g. python:3.12" valeur={t.image} surChangement={(v) => sur({ image: v })} />}
        {t.lieu === "SSH" && <LigneChamp nom="Host" exemple="user@host" valeur={t.hote} surChangement={(v) => sur({ hote: v })} />}
        <li id="h-terminal-fichiers-delai" tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Command timeout</span>
          <ToggleGroup
            type="single"
            size="sm"
            value={t.delai}
            onValueChange={(v) => v && sur({ delai: v })}
            aria-label="Command timeout"
          >
            {delais.map((o) => (
              <ToggleGroupItem key={o} value={o}>
                {o}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </li>
      </GroupeRegles>
    </div>
  );
}

// ── Tool access ──────────────────────────────────────────────────────────────────

/** Un pli fermé DANS un écran, replié au repos : son titre a le rang d'un titre de groupe
 *  (DESIGN-EPURE §68) ; l'ancre de la recherche porte sur la boîte. */
export function PliEcran({ resume, ancre, note, children }: { resume: string; ancre: string; note?: string; children: ReactNode }) {
  return (
    <details id={ancre} tabIndex={-1} className="mt-6 border-b outline-none [&[open]>summary>svg]:rotate-90">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md py-1.5 text-left text-sm font-medium [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{resume}</span>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform duration-700" />
      </summary>
      {note && <p className="mb-1 text-[12.5px] text-muted-foreground">{note}</p>}
      <ul>{children}</ul>
    </details>
  );
}

/** Une ligne d'outil : l'interrupteur du groupe à droite, hors du lien — l'idiome du panneau
 *  réel (zone d'ouverture, Switch hors du bouton). Le nom ouvre l'écran qui règle le groupe
 *  quand il en a un (§14) ; un prérequis manquant se dit sous le nom, et l'interrupteur attend. */
function LigneOutil({ nom, sous, lien, actif, desactive, surActivation, ancre }: {
  nom: string;
  sous?: string;
  lien?: { libelle?: string; porte?: string; surLien: () => void };
  actif: boolean;
  desactive?: boolean;
  surActivation: (actif: boolean) => void;
  ancre: string;
}) {
  const texte = (
    <span className="min-w-0 flex-1">
      <span className="block truncate max-sm:whitespace-normal">{nom}</span>
      {sous && <span className="block truncate text-[12px] text-muted-foreground max-sm:whitespace-normal">{sous}</span>}
    </span>
  );
  return (
    <li id={ancre} tabIndex={-1} className={`${FILET_LIGNE} ${ANCRE_LIGNE}`}>
      <div className={`${CORPS_LIGNE} gap-3`}>
        {lien ? (
          <button
            type="button"
            id={lien.porte ? `porte-${lien.porte}` : undefined}
            onClick={lien.surLien}
            className="-mx-2 flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-left transition-colors hover:bg-foreground/5"
          >
            {texte}
            {lien.libelle && (
              <span className="min-w-0 max-w-[45%] shrink truncate text-muted-foreground max-sm:whitespace-normal">{lien.libelle}</span>
            )}
            <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          </button>
        ) : (
          texte
        )}
        <Switch checked={actif} disabled={desactive} onCheckedChange={surActivation} aria-label={nom} />
      </div>
    </li>
  );
}

/** « Tool access » : les groupes d'outils du moteur, lus ET réglés ici (retouche 399) : chaque
 *  interrupteur écrit la liste des groupes activés — celle que `hermes tools` écrit — et prend
 *  effet à la prochaine conversation. Un groupe qui a son écran de réglages y mène par un lien
 *  (§14) : un écran d'Hermes s'ouvre au-dessus de celui-ci, une ligne de pli par le voyage de
 *  la recherche. Un prérequis manquant : l'interrupteur attend, la ligne dit pourquoi et mène
 *  où se comble le prérequis. */
function EcranAccesOutils({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer, renvoi, ouvrir } = outils;
  const prerequisDe = (id: string) => outils.prerequisDe?.(id);
  const surActivation = (id: string) => (v: boolean) => {
    changer(avecOutil(etat, id, v));
    marquer("conversation", "acces-outils");
  };
  return (
    <div className="max-w-[760px]">
      {outils.masquee?.("h-acces-outils-profil") ? null : (
      <GroupeRegles libelle="Toolset">
        <LigneValeur nom="Toolset in use" valeur={PROFIL_EN_USAGE} ancre="h-acces-outils-profil" />
      </GroupeRegles>
      )}
      {FAMILLES_OUTILS.map((famille) => (
        <GroupeRegles key={famille} libelle={famille}>
          {GROUPES_OUTILS.filter((g) => g.famille === famille).map((groupe) => {
            const maison = groupe.prerequis?.maison ?? groupe.maison;
            const ecran = maison?.ecran;
            const prerequis = groupe.prerequis?.texte ?? prerequisDe(groupe.id);
            return (
              <LigneOutil
                key={groupe.id}
                ancre={groupe.ancre}
                nom={groupe.nom}
                sous={prerequis}
                actif={etat.outils.includes(groupe.id)}
                desactive={Boolean(prerequis)}
                surActivation={surActivation(groupe.id)}
                lien={
                  maison
                    ? {
                        libelle: maison.libelle === groupe.nom ? undefined : maison.libelle,
                        porte: ecran,
                        surLien: () => (ecran ? ouvrir(ecran) : renvoi(groupe.nom, { entree: maison.entree, ancre: maison.ancre })),
                      }
                    : undefined
                }
              />
            );
          })}
        </GroupeRegles>
      ))}
      {outils.autresGroupes && outils.autresGroupes.length > 0 && (
        <GroupeRegles libelle="Other">
          {outils.autresGroupes.map((groupe) => (
            <LigneOutil
              key={groupe.id}
              ancre={`h-acces-outils-${groupe.id}`}
              nom={groupe.nom}
              sous={groupe.sous}
              actif={groupe.actif}
              desactive={groupe.desactive}
              surActivation={surActivation(groupe.id)}
            />
          ))}
        </GroupeRegles>
      )}
      <p className="mt-6 text-[12.5px] text-muted-foreground">Changes apply in the next conversation.</p>
      <PliEcran resume={`Not for this app (${HORS_APPLICATION.length})`} ancre="h-acces-outils-hors-application">
        {HORS_APPLICATION.map((groupe) => (
          <LigneValeur key={groupe.id} nom={groupe.nom} valeur="Off" />
        ))}
      </PliEcran>
      <PliEcran resume={`All toolsets (${PROFILS_OUTILS.length})`} ancre="h-acces-outils-profils" note="Chosen per surface, not here.">
        {PROFILS_OUTILS.map((profil) => (
          <LigneValeur key={profil.id} nom={profil.nom} valeur={profil.enUsage ? "In use" : profil.id} />
        ))}
      </PliEcran>
    </div>
  );
}

// ── Limits ──────────────────────────────────────────────────────────────────────

/** Un interrupteur d'écran : son nom, l'interrupteur à droite. */
export function LigneInterrupteur({ nom, actif, ancre, surActivation, desactive }: {
  nom: string;
  actif: boolean;
  ancre: string;
  surActivation: (actif: boolean) => void;
  /** Grisé tant qu'une condition manque (comme « Read pages » sous Web search). */
  desactive?: boolean;
}) {
  return (
    <li id={ancre} tabIndex={-1} className={grise(desactive, `${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`, "pointer-events-none opacity-50")}>
      <span className={grise(desactive, "min-w-0 flex-1 truncate max-sm:whitespace-normal", "text-muted-foreground")}>{nom}</span>
      <Switch aria-label={nom} checked={actif} disabled={desactive} onCheckedChange={surActivation} />
    </li>
  );
}

/** Agent runs — le plafond de tours, le budget de temps et l'avertissement qui le précède
 *  (`agent.max_turns`, `agent.run_budget_seconds`, `agent.budget_warning_ratio`). Clés du
 *  fichier du moteur : l'effet se dit en bas du volet (« on engine restart »). */
function EcranLimitesAgent({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer } = outils;
  const a = etat.limites.agent;
  const sur = (maj: Partial<typeof a>) => {
    changer(avecLimites(etat, { agent: { ...a, ...maj } }));
    marquer("redemarrage", "limites-agent");
  };
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Per run" ancre="h-limites-agent-groupe">
        <LigneChamp nom="Turn limit" exemple="No cap" valeur={a.tours} ancre="h-limites-agent-turn-limit" surChangement={(v) => sur({ tours: v })} />
        <LigneChamp nom="Time budget (seconds)" exemple="Off" valeur={a.budget} ancre="h-limites-agent-time-budget" surChangement={(v) => sur({ budget: v })} />
        <LigneChamp
          nom="Warn before the cap"
          exemple="0.75"
          valeur={a.alerte}
          ancre="h-limites-agent-warn-before-the-cap"
          surChangement={(v) => sur({ alerte: v })}
          desactive={a.tours.trim() === ""}
        />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Warn before the cap is a share of the turn limit, between 0 and 1; it waits while Turn limit is No cap.
      </p>
    </div>
  );
}

/** Loop guardrails — les avertissements et l'arrêt ferme qui protègent d'une boucle
 *  (`tool_loop_guardrails`), leurs seuils (`warn_after`, `hard_stop_after`) et les plafonds
 *  par tour (`loop_caps`). Clés du fichier du moteur : effet au redémarrage. */
function EcranGardeFous({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer } = outils;
  const g = etat.limites.gardeFous;
  const sur = (maj: Partial<typeof g>) => {
    changer(avecLimites(etat, { gardeFous: { ...g, ...maj } }));
    marquer("redemarrage", "limites-garde-fous");
  };
  const seuil = (cle: "avertirApres" | "arreterApres", champ: "erreur" | "memeOutil" | "sansProgres", nom: string, exemple: string) => (
    <LigneChamp nom={nom} exemple={exemple} valeur={g[cle][champ]} surChangement={(v) => sur({ [cle]: { ...g[cle], [champ]: v } })} />
  );
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Guardrails" ancre="h-limites-garde-fous-groupe">
        <LigneInterrupteur nom="Warnings" actif={g.avertissements} ancre="h-limites-garde-fous-avertissements" surActivation={(v) => sur({ avertissements: v })} />
        <LigneInterrupteur nom="Hard stop" actif={g.arret} ancre="h-limites-garde-fous-arret" surActivation={(v) => sur({ arret: v })} />
        <LigneInterrupteur
          nom="Hard stop in unattended runs"
          actif={g.arretSansPersonne}
          ancre="h-limites-garde-fous-arret-sans-personne"
          surActivation={(v) => sur({ arretSansPersonne: v })}
        />
      </GroupeRegles>
      <PliEcran resume="Warn after" ancre="h-limites-garde-fous-avertir-apres">
        {seuil("avertirApres", "erreur", "Same error", "2")}
        {seuil("avertirApres", "memeOutil", "Same tool failing", "3")}
        {seuil("avertirApres", "sansProgres", "No progress", "2")}
      </PliEcran>
      <PliEcran resume="Stop after" ancre="h-limites-garde-fous-arreter-apres">
        {seuil("arreterApres", "erreur", "Same error", "5")}
        {seuil("arreterApres", "memeOutil", "Same tool failing", "8")}
        {seuil("arreterApres", "sansProgres", "No progress", "5")}
      </PliEcran>
      <PliEcran resume="Per turn" ancre="h-limites-garde-fous-plafonds">
        <LigneChamp nom="Web searches" exemple="50" valeur={g.plafonds.recherches} surChangement={(v) => sur({ plafonds: { ...g.plafonds, recherches: v } })} />
        <LigneChamp nom="Subagents" exemple="50" valeur={g.plafonds.sousAgents} surChangement={(v) => sur({ plafonds: { ...g.plafonds, sousAgents: v } })} />
      </PliEcran>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Unattended runs are scheduled jobs and gateway conversations, where nobody can answer; 0 in Per turn means unlimited.
      </p>
    </div>
  );
}

/** Tool output — ce qu'un outil peut rendre (`tool_output` et `file_read_max_chars`). */
function EcranSortieOutils({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer } = outils;
  const s = etat.limites.sortie;
  const sur = (maj: Partial<typeof s>) => {
    changer(avecLimites(etat, { sortie: { ...s, ...maj } }));
    marquer("redemarrage", "limites-sortie");
  };
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Sizes" ancre="h-limites-sortie-groupe">
        <LigneChamp nom="Output size (chars)" exemple="50000" valeur={s.taille} ancre="h-limites-sortie-taille" surChangement={(v) => sur({ taille: v })} />
        <LigneChamp nom="Read limit (lines)" exemple="2000" valeur={s.lignes} ancre="h-limites-sortie-lignes" surChangement={(v) => sur({ lignes: v })} />
        <LigneChamp nom="Line length (chars)" exemple="2000" valeur={s.largeurLigne} ancre="h-limites-sortie-largeur-de-ligne" surChangement={(v) => sur({ largeurLigne: v })} />
        <LigneChamp nom="File read cap (chars)" exemple="100000" valeur={s.lecture} ancre="h-limites-sortie-lecture-de-fichier" surChangement={(v) => sur({ lecture: v })} />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Output size keeps the head and the tail of a longer result, about 12–15K tokens; File read cap is about 25–35K tokens.
      </p>
    </div>
  );
}

/** Context files — le plafond et le délai de lecture des fichiers chargés d'eux-mêmes
 *  (`context_file_max_chars`, `context_file_read_timeout` : SOUL.md, AGENTS.md, CLAUDE.md,
 *  .hermes.md, .cursorrules). */
function EcranFichiersContexte({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer } = outils;
  const c = etat.limites.contexte;
  const sur = (maj: Partial<typeof c>) => {
    changer(avecLimites(etat, { contexte: { ...c, ...maj } }));
    marquer("redemarrage", "limites-contexte");
  };
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Auto-loaded files" ancre="h-limites-contexte-groupe">
        <LigneChamp nom="Context file cap (chars)" exemple="Auto" valeur={c.plafond} ancre="h-limites-contexte-plafond" surChangement={(v) => sur({ plafond: v })} />
        <LigneChamp nom="Read timeout (seconds)" exemple="5" valeur={c.delai} ancre="h-limites-contexte-delai" surChangement={(v) => sur({ delai: v })} />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Auto follows the model window: 20,000 to 500,000 characters.
      </p>
    </div>
  );
}

/** Worktrees — les copies de travail que le moteur fabrique pour les sous-agents
 *  (`worktrees` : archivage, taille, garde, budget, état des installations). */
function EcranWorktrees({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer } = outils;
  const w = etat.limites.worktrees;
  const sur = (maj: Partial<typeof w>) => {
    changer(avecLimites(etat, { worktrees: { ...w, ...maj } }));
    marquer("redemarrage", "limites-worktrees");
  };
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Clean-up" ancre="h-limites-worktrees-groupe">
        <LigneInterrupteur nom="Archive dirty worktrees" actif={w.archiver} ancre="h-limites-worktrees-archiver" surActivation={(v) => sur({ archiver: v })} />
        <LigneChamp nom="Archive limit (MB)" exemple="50" valeur={w.limite} ancre="h-limites-worktrees-limite" surChangement={(v) => sur({ limite: v })} />
        <LigneChamp nom="Archive retention (days)" exemple="30" valeur={w.retention} ancre="h-limites-worktrees-retention" surChangement={(v) => sur({ retention: v })} />
        <LigneChamp nom="Size budget (GB)" exemple="0" valeur={w.budget} ancre="h-limites-worktrees-budget" surChangement={(v) => sur({ budget: v })} />
        <LigneChamp nom="Missing checkout records (days)" exemple="14" valeur={w.etat} ancre="h-limites-worktrees-etat" surChangement={(v) => sur({ etat: v })} />
      </GroupeRegles>
    </div>
  );
}

// ── Privacy ───────────────────────────────────────────────────────────────────

/** Personal data — ce que le modèle lit (`privacy.redact_pii`, `security.redact_phone_numbers`).
 *  Relus à chaque message et à chaque réponse : l'effet est immédiat, rien n'attend. */
function EcranDonneesPerso({ outils }: { outils: OutilsEcran }) {
  const { etat, changer } = outils;
  const d = etat.viePrivee.donnees;
  const sur = (maj: Partial<typeof d>) => changer(avecViePrivee(etat, { donnees: { ...d, ...maj } }));
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Conversations" ancre="h-vie-privee-donnees-groupe">
        <LigneInterrupteur nom="Hide IDs from the model" actif={d.idsMasques} ancre="h-vie-privee-ids-masques" surActivation={(v) => sur({ idsMasques: v })} />
        <LigneInterrupteur nom="Mask phone numbers in replies" actif={d.numerosMasques} ancre="h-vie-privee-numeros-masques" surActivation={(v) => sur({ numerosMasques: v })} />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Hide IDs hashes user and chat IDs and strips phone numbers from the context sent to the model. Messaging platforms only (WhatsApp, Telegram, Signal); this app&apos;s conversations are not concerned.
      </p>
      <p className="mt-2 text-[12.5px] text-muted-foreground">
        Mask phone numbers keeps numbers out of replies and out of messages sent to chat platforms; keys and tokens stay masked either way.
      </p>
    </div>
  );
}

/** Usage metrics — les compteurs partagés (`telemetry.shared_metrics` : `enabled` les collecte,
 *  `send` les envoie à Nous une fois par jour ; `send` n'a de sens que si `enabled` est vrai).
 *  Le moteur relit ces clés à chaque événement : l'effet est immédiat. */
function EcranMetriques({ outils }: { outils: OutilsEcran }) {
  const { etat, changer } = outils;
  const m = etat.viePrivee.metriques;
  const sur = (maj: Partial<typeof m>) => changer(avecViePrivee(etat, { metriques: { ...m, ...maj } }));
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Metrics" ancre="h-vie-privee-metriques-groupe">
        <LigneInterrupteur nom="Collect usage metrics" actif={m.collecter} ancre="h-vie-privee-collecter" surActivation={(v) => sur({ collecter: v, envoyer: v ? m.envoyer : false })} />
        <LigneInterrupteur nom="Send to Nous" actif={m.envoyer} ancre="h-vie-privee-envoyer" surActivation={(v) => sur({ envoyer: v })} desactive={!m.collecter} />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Bounded counters kept on this machine: feature use, token totals, model routes, error classes. Never prompts, files, paths or setting values.
      </p>
      <p className="mt-2 text-[12.5px] text-muted-foreground">
        Send to Nous uploads the counters once a day; both off by default, nothing leaves this machine without both.
      </p>
    </div>
  );
}

/** Monitoring — la santé de la passerelle et les diagnostics expurgés (`monitoring` :
 *  `gateway_health_export.enabled`, `export.otlp.enabled` et `.endpoint`, et l'identifiant
 *  d'installation créé au premier usage). La passerelle lit ces clés à son démarrage :
 *  l'effet se dit en bas du volet. */
function EcranSupervision({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer } = outils;
  const s = etat.viePrivee.supervision;
  const sur = (maj: Partial<typeof s>) => {
    changer(avecViePrivee(etat, { supervision: { ...s, ...maj } }));
    marquer("redemarrage", "vie-privee-supervision");
  };
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Gateway" ancre="h-vie-privee-supervision-groupe">
        <LigneInterrupteur nom="Gateway health export" actif={s.sante} ancre="h-vie-privee-supervision-sante" surActivation={(v) => sur({ sante: v })} />
        <LigneChamp nom="OTLP endpoint" exemple="http://collector-host:4318/v1/traces" valeur={s.point} ancre="h-vie-privee-supervision-point" surChangement={(v) => sur({ point: v })} />
        <LigneInterrupteur nom="OTLP export" actif={s.otlp} ancre="h-vie-privee-supervision-otlp" surActivation={(v) => sur({ otlp: v })} desactive={!s.point.trim()} />
        <LigneValeur nom="Install ID" valeur="Created on first use" ancre="h-vie-privee-supervision-identifiant" />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Service health and redacted diagnostics for your own collector; no prompts, messages, tool output or session history. Nothing is collected or sent until an endpoint is set and OTLP export is on.
      </p>
    </div>
  );
}

/** Local network — les adresses privées que les outils web et de vision et les navigateurs
 *  en ligne peuvent ouvrir (`security.allow_private_urls`) ; lu au démarrage du moteur. */
function EcranReseauLocal({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer } = outils;
  const actif = etat.viePrivee.reseauLocal;
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Network" ancre="h-vie-privee-reseau-groupe">
        <LigneInterrupteur
          nom="Reach local network addresses"
          actif={actif}
          ancre="h-vie-privee-reseau-adresses"
          surActivation={(v) => {
            changer(avecViePrivee(etat, { reseauLocal: v }));
            marquer("redemarrage", "vie-privee-reseau");
          }}
        />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Lets web and vision tools, and cloud browsers, open private addresses (192.168.x, 10.x, localhost). The local browser on this machine is not concerned.
      </p>
    </div>
  );
}

// ── Checkpoints ──────────────────────────────────────────────────────────────────

/** Checkpoints — les copies de repli prises avant chaque modification de fichiers
 *  (`checkpoints` : `enabled`, `max_snapshots`, `max_total_size_mb`, `max_file_size_mb`
 *  pour la copie ; `auto_prune`, `retention_days`, `min_interval_hours` pour le balayage
 *  de fond). Les clés de copie sont relues au message suivant ; le nettoyage au balayage. */
function EcranPointsDeRetour({ outils }: { outils: OutilsEcran }) {
  const { etat, changer, marquer } = outils;
  const p = etat.pointsDeRetour;
  const surCopie = (maj: Partial<PointsDeRetour>) => {
    changer(avecPointsDeRetour(etat, maj));
    marquer("message", "points-de-retour");
  };
  const surNettoyage = (maj: Partial<PointsDeRetour>) => changer(avecPointsDeRetour(etat, maj));
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Snapshots" ancre="h-points-de-retour-groupe">
        <LigneInterrupteur nom="Checkpoints" actif={p.actif} ancre="h-points-de-retour-actif" surActivation={(v) => surCopie({ actif: v })} />
        <LigneChamp nom="Snapshots per folder" exemple="20" valeur={p.maxParDossier} ancre="h-points-de-retour-max-par-dossier" surChangement={(v) => surCopie({ maxParDossier: v })} />
        <LigneChamp nom="Store size cap (MB)" exemple="500" valeur={p.tailleTotale} ancre="h-points-de-retour-taille" surChangement={(v) => surCopie({ tailleTotale: v })} />
        <LigneChamp nom="Skip files larger than (MB)" exemple="10" valeur={p.tailleFichier} ancre="h-points-de-retour-fichier" surChangement={(v) => surCopie({ tailleFichier: v })} />
      </GroupeRegles>
      <GroupeRegles libelle="Cleanup" ancre="h-points-de-retour-nettoyage">
        <LigneInterrupteur
          nom="Delete old snapshots automatically"
          actif={p.nettoyer}
          ancre="h-points-de-retour-nettoyer"
          surActivation={(v) => surNettoyage({ nettoyer: v })}
        />
        <LigneChamp
          nom="Keep snapshots for (days)"
          exemple="7"
          valeur={p.retention}
          ancre="h-points-de-retour-retention"
          surChangement={(v) => surNettoyage({ retention: v })}
          desactive={!p.nettoyer}
        />
        <LigneChamp
          nom="Cleanup at most every (hours)"
          exemple="24"
          valeur={p.intervalle}
          ancre="h-points-de-retour-intervalle"
          surChangement={(v) => surNettoyage({ intervalle: v })}
          desactive={!p.nettoyer}
        />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        A snapshot is taken once per folder and per turn, before Hermes edits a file or runs a destructive command, in a shared store on this machine — never in your project&apos;s git. Snapshot settings apply in the next message. 0 in Store size cap or Skip files leaves no cap and no filter.
      </p>
      <p className="mt-2 text-[12.5px] text-muted-foreground">
        Cleanup runs on the background sweep and never deletes a folder missing on disk. Restore files with /rollback in Hermes&apos; terminal and messaging chats; hermes checkpoints lists, prunes or clears the store. This app has no rollback button yet.
      </p>
    </div>
  );
}

const ECRANS: Record<string, (outils: OutilsEcran) => EcranApercu> = {
  personnalite: (outils) => ({ titre: "Personality & style", corps: <EcranPersonnalite outils={outils} /> }),
  "regles-dossier": () => ({ titre: "Project instructions", corps: <EcranReglesDossier /> }),
  regles: (outils) => ({
    titre: "Rules & blocklist",
    corps: <EcranRegles outils={outils} />,
    pied: <BoutonSave enAttente={outils.enAttente("regles")} surEnregistrement={() => outils.enregistrer("redemarrage", "regles")} />,
  }),
  coffre: () => ({ titre: "Saved logins", corps: <EcranCoffre /> }),
  taches: (outils) => ({ titre: "Scheduled jobs", corps: <EcranTaches outils={outils} /> }),
  objectifs: (outils) => ({ titre: "Goals & reminders", corps: <EcranObjectifs outils={outils} /> }),
  "autres-hermes": (outils) => ({ titre: "Agent profiles", corps: <EcranAgentProfiles outils={outils} /> }),
  emporter: (outils) => ({ titre: "Import & export", corps: <EcranImportExport outils={outils} /> }),
  "maj-moteur": (outils) => ({ titre: "Engine update", corps: outils.carteMoteur ?? <EcranMajMoteur outils={outils} /> }),
  connexion: (outils) => ({ titre: "Engine connection", corps: <EcranConnexion outils={outils} /> }),
  etapes: (outils) => ({ titre: "Engine steps", corps: <EcranEtapes outils={outils} /> }),
  "terminal-fichiers": (outils) => ({ titre: "Terminal & files", corps: <EcranTerminalFichiers outils={outils} /> }),
  "recherche-web": (outils) => ({ titre: "Web search", corps: <EcranRechercheWeb outils={outils} /> }),
  "acces-outils": (outils) => ({ titre: "Tool access", corps: <EcranAccesOutils outils={outils} /> }),
  "limites-agent": (outils) => ({ titre: "Agent runs", corps: <EcranLimitesAgent outils={outils} /> }),
  "limites-garde-fous": (outils) => ({ titre: "Loop guardrails", corps: <EcranGardeFous outils={outils} /> }),
  "limites-sortie": (outils) => ({ titre: "Tool output", corps: <EcranSortieOutils outils={outils} /> }),
  "limites-contexte": (outils) => ({ titre: "Context files", corps: <EcranFichiersContexte outils={outils} /> }),
  "limites-worktrees": (outils) => ({ titre: "Worktrees", corps: <EcranWorktrees outils={outils} /> }),
  "vie-privee-donnees": (outils) => ({ titre: "Personal data", corps: <EcranDonneesPerso outils={outils} /> }),
  "vie-privee-metriques": (outils) => ({ titre: "Usage metrics", corps: <EcranMetriques outils={outils} /> }),
  "vie-privee-supervision": (outils) => ({ titre: "Monitoring", corps: <EcranSupervision outils={outils} /> }),
  "vie-privee-reseau": (outils) => ({ titre: "Local network", corps: <EcranReseauLocal outils={outils} /> }),
  checkpoints: (outils) => ({ titre: "Checkpoints", corps: <EcranPointsDeRetour outils={outils} /> }),
};

/** L'écran d'Hermes dessiné à la main pour cet id, sinon null (données et autres maîtres). */
export function ecranDeHermes(id: string, outils: OutilsEcran): EcranApercu | null {
  return ECRANS[id]?.(outils) ?? null;
}
