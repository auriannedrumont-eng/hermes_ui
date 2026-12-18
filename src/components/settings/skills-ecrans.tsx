"use client";

// Les écrans de Skills autour de la grille (DESIGN-EPURE §25 à §29 ; panneau
// réel lot 4 : §34) : « Créer un skill », « Mises à jour », « Maintenance »,
// « Sources », « Avancé ». Chacun ne dessine que ce que le moteur prouve :
// créer passe par POST /api/skills (frontmatter + corps) ; les mises à jour
// sont celles du moteur (`skills:updates` — le réseau : vérifié à l'ouverture) ;
// la maintenance est l'état EFFECTIF du « curator » (GET /api/curator : ses
// seuils, son dernier passage), ses gestes sont ses routes et sa commande ;
// les réglages `skills.*` et `curator.*` passent par la porte du tableau de
// bord du moteur (GET/PUT /api/config), un bloc à la fois.

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Ligne, Refus, Section } from "@/components/settings/grille-commun";
import { SILENT_SERVICE, pluriel } from "@/components/settings/providers-objets";
import {
  NOM_VALIDE,
  brouillonDeSkill,
  depuisDate,
  idFiche,
  type Sujet,
} from "@/components/settings/skills-objets";
import type { NavigationPage } from "@/components/settings/page-entiere";
import type { SkillsApi } from "@/hooks/use-skills";
import type {
  CuratorSettings,
  CuratorState,
  SkillSettingsView,
  SkillUpdateRow,
  SkillsSettings,
} from "@/lib/chat-types";

// ── Créer un skill ─────────────────────────────────────────────────────────

const SUJET_NOUVEAU = "__nouveau__";
const SUJET_AUCUN = "__aucun__";

type BrouillonCreation = {
  nom: string;
  description: string;
  corps: string;
  sujet: string;
  nouveauSujet: string;
};

const CREATION_VIDE: BrouillonCreation = {
  nom: "",
  description: "",
  corps: "",
  sujet: SUJET_AUCUN,
  nouveauSujet: "",
};

/** Le sujet envoyé au moteur : la clé d'un sujet existant, celle qu'on tape, ou
 *  rien (sans sujet). */
function cleSujet(valeur: string, nouveau: string): string | null {
  if (valeur === SUJET_AUCUN) return null;
  if (valeur === SUJET_NOUVEAU) return nouveau.trim() || null;
  return valeur;
}

/** Ce que le moteur refuserait, dit avant le geste — null = rien à dire. */
function refusCreation(b: BrouillonCreation, pris: Set<string>): string | null {
  const nom = b.nom.trim();
  if (nom !== "" && !NOM_VALIDE.test(nom)) {
    return "Lowercase letters, digits, hyphens, periods, underscores; starts with a letter or digit (64 at most).";
  }
  if (nom !== "" && pris.has(nom)) return `${nom} already exists.`;
  if (b.sujet === SUJET_NOUVEAU) {
    const sujet = b.nouveauSujet.trim();
    if (sujet !== "" && !NOM_VALIDE.test(sujet)) return "The topic follows the same rule as the name.";
  }
  return null;
}

const creationPrete = (b: BrouillonCreation, limite: number) =>
  b.nom.trim() !== "" &&
  b.description.trim() !== "" &&
  b.description.trim().length <= limite &&
  b.corps.trim() !== "";

async function creerLeSkill(deps: {
  b: BrouillonCreation;
  api: SkillsApi;
  nav: NavigationPage;
  dire: (message: string) => void;
  setB: (valeur: BrouillonCreation) => void;
  setEnCours: (valeur: boolean) => void;
  setRefus: (refus: string | null) => void;
}) {
  const { b, api, nav, dire, setB, setEnCours, setRefus } = deps;
  const nom = b.nom.trim();
  const description = b.description.trim();
  setEnCours(true);
  setRefus(null);
  const res = await api.creer(
    nom,
    brouillonDeSkill(nom, description, b.corps),
    cleSujet(b.sujet, b.nouveauSujet)
  );
  setEnCours(false);
  if (res === null) return setRefus(SILENT_SERVICE);
  if (res.error) return setRefus(`Engine refused — ${res.error}`);
  setB(CREATION_VIDE);
  nav.ouvrir(idFiche(nom));
  dire("Draft written — review it before saving.");
}

/** Les champs du formulaire de création : le nom, le sujet, la phrase que
 *  l'index montre, ce qu'il fait. Feuille à part pour le cliquet. */
function ChampsCreation({
  b,
  limite,
  sujets,
  refusNom,
  surB,
  surEffacement,
}: {
  b: BrouillonCreation;
  limite: number;
  sujets: Sujet[];
  refusNom: string | null;
  surB: (valeur: BrouillonCreation) => void;
  surEffacement: () => void;
}) {
  return (
    <>
      <ul>
        <Ligne nom="Name">
          <Input
            value={b.nom}
            aria-label="Name"
            placeholder="e.g. resume-de-reunion"
            spellCheck={false}
            maxLength={64}
            onChange={(e) => {
              surB({ ...b, nom: e.target.value });
              surEffacement();
            }}
            className="h-8 w-[340px] max-w-full font-mono text-[12.5px]"
          />
        </Ligne>
        {refusNom && <Refus texte={refusNom} />}
        <Ligne nom="Topic">
          <Select value={b.sujet} onValueChange={(valeur) => surB({ ...b, sujet: valeur })}>
            <SelectTrigger aria-label="Topic" className="h-8 w-[340px] max-w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SUJET_AUCUN}>No topic</SelectItem>
              {sujets.map((s) => (
                <SelectItem key={s.cle || "__sans__"} value={s.cle || SUJET_AUCUN}>
                  {s.nom}
                </SelectItem>
              ))}
              <SelectItem value={SUJET_NOUVEAU}>New topic…</SelectItem>
            </SelectContent>
          </Select>
        </Ligne>
        {b.sujet === SUJET_NOUVEAU && (
          <Ligne nom="New topic">
            <Input
              value={b.nouveauSujet}
              aria-label="New topic"
              placeholder="e.g. monitoring"
              spellCheck={false}
              maxLength={64}
              onChange={(e) => surB({ ...b, nouveauSujet: e.target.value })}
              className="h-8 w-[340px] max-w-full font-mono text-[12.5px]"
            />
          </Ligne>
        )}
        <Ligne nom="In one sentence">
          <Input
            value={b.description}
            aria-label="In one sentence"
            placeholder={`Shown in the index — ${limite} characters at most`}
            maxLength={limite}
            onChange={(e) => surB({ ...b, description: e.target.value })}
            className="h-8 w-[340px] max-w-full text-[12.5px]"
          />
        </Ligne>
      </ul>
      <Section libelle="What it does">
        <Textarea
          value={b.corps}
          aria-label="What it does"
          placeholder="When to use it, the steps…"
          onChange={(e) => surB({ ...b, corps: e.target.value })}
          className="mt-2 min-h-[120px] text-[13px] leading-relaxed"
        />
      </Section>
    </>
  );
}

/** « Créer un skill » : le nom, le sujet, la phrase que l'index montre (sa
 *  largeur : `skills.index_desc_limit`, 60 caractères par défaut), et ce qu'il
 *  fait. Le geste écrit le SKILL.md chez le moteur et ouvre sa fiche — le
 *  texte s'y relit et s'y enregistre. */
export function CreerSkill({
  api,
  nav,
  dire,
  sujets,
}: {
  api: SkillsApi;
  nav: NavigationPage;
  dire: (message: string) => void;
  sujets: Sujet[];
}) {
  const [b, setB] = useState<BrouillonCreation>(CREATION_VIDE);
  const [limite, setLimite] = useState(60);
  const [enCours, setEnCours] = useState(false);
  const [refus, setRefus] = useState<string | null>(null);
  const { lireReglages } = api;

  // La largeur de l'index est un réglage du moteur (écran « Avancé ») : on le
  // lit pour borner la phrase au même endroit que lui.
  useEffect(() => {
    void lireReglages().then((res) => {
      const largeur = res?.reglages?.skills?.indexDescLimit;
      if (largeur) setLimite(largeur);
    });
  }, [lireReglages]);

  const pris = new Set(api.skills.map((s) => s.name));
  const refusNom = refusCreation(b, pris);
  const pret = creationPrete(b, limite) && refusNom === null && !enCours;
  return (
    <div className="max-w-[760px]">
      <ChampsCreation
        b={b}
        limite={limite}
        sujets={sujets}
        refusNom={refusNom}
        surB={setB}
        surEffacement={() => setRefus(null)}
      />
      {refus && <Refus texte={refus} />}
      <div className="mt-4 flex justify-end">
        <Button
          variant="primary"
          disabled={!pret}
          onClick={() => void creerLeSkill({ b, api, nav, dire, setB, setEnCours, setRefus })}
        >
          {enCours ? "Creating…" : "Create the skill"}
        </Button>
      </div>
    </div>
  );
}

// ── Mises à jour ───────────────────────────────────────────────────────────

/** Le corps de « Mises à jour » : les lignes des importés à mettre à jour, ou
 *  la phrase qui dit que tout est à jour (ou que la vérification attend). */
function CorpsMisesAJour({
  lignes,
  api,
}: {
  lignes: SkillUpdateRow[] | null;
  api: SkillsApi;
}) {
  if (lignes === null) {
    return (
      <p className="text-[12.5px] text-muted-foreground">
        Checking for updates… the engine queries each source (a few seconds).
      </p>
    );
  }
  if (lignes.length === 0) {
    return <p className="text-[12.5px] text-muted-foreground">Imported skills are up to date.</p>;
  }
  return (
    <ul>
      {lignes.map((ligne) => (
        <Ligne key={ligne.identifier || ligne.name} nom={ligne.name}>
          <span className="text-[12.5px] text-muted-foreground">{ligne.source}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={api.action !== null}
            onClick={() => void api.mettreAJour(ligne.name)}
          >
            Update
          </Button>
        </Ligne>
      ))}
    </ul>
  );
}

/** Va chercher les mises à jour chez le moteur et pose ce qu'il rend. */
async function verifierMisesAJour(
  api: SkillsApi,
  setEnCours: (valeur: boolean) => void,
  setErreur: (erreur: string | null) => void,
  setLignes: (lignes: SkillUpdateRow[]) => void
) {
  setEnCours(true);
  setErreur(null);
  const res = await api.lireMisesAJour();
  setEnCours(false);
  if (res === null) return setErreur(SILENT_SERVICE);
  if (res.error) return setErreur(res.error);
  setLignes(res.misesAJour ?? []);
}

/** « Mises à jour » : ce que le moteur trouve chez les sources des skills
 *  importés (le réseau : 7 à 15 s ; il a une vérification par source). Un skill
 *  importé se met à jour seul ou tous ensemble — sans --force : un skill
 *  modifié ici est sauté par le moteur, jamais écrasé. */
export function MisesAJour({ api }: { api: SkillsApi }) {
  const [lignes, setLignes] = useState<SkillUpdateRow[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const { lireMisesAJour } = api;

  useEffect(() => {
    let vivant = true;
    void lireMisesAJour().then((res) => {
      if (!vivant) return;
      if (res === null) setErreur(SILENT_SERVICE);
      else if (res.error) setErreur(res.error);
      else setLignes(res.misesAJour ?? []);
    });
    return () => {
      vivant = false;
    };
  }, [lireMisesAJour]);

  const modifies = api.modifies;
  return (
    <div className="max-w-[760px]">
      {erreur && <Refus texte={erreur} />}
      {!(erreur && lignes === null) && <CorpsMisesAJour lignes={lignes} api={api} />}
      <ul className="mt-4 border-t border-border pt-4">
        <Ligne nom="Skills modified by you">
          <span className="text-[12.5px] text-muted-foreground">
            {modifies === null ? "…" : modifies.length === 0 ? "None" : modifies.join(", ")}
          </span>
        </Ligne>
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
        <Button
          variant="outline"
          disabled={enCours || api.action !== null}
          onClick={() => void verifierMisesAJour(api, setEnCours, setErreur, setLignes)}
        >
          {enCours ? "Checking…" : "Check"}
        </Button>
        {lignes !== null && lignes.length > 0 && (
          <Button variant="primary" disabled={api.action !== null} onClick={() => void api.mettreAJour()}>
            Update all
          </Button>
        )}
      </div>
    </div>
  );
}

// ── Réglages : les nombres et les interrupteurs des deux écrans ────────────

/** Un nombre changé, ou rien (inchangé ou champ vidé), ou le refus en mots. */
function nombreChange(
  valeur: string | undefined,
  actuel: number,
  min: number,
  max: number,
  nom: string
): number | string | undefined {
  if (valeur === undefined || valeur.trim() === "") return undefined;
  const n = Number(valeur);
  if (!Number.isInteger(n) || n < min || n > max) return `${nom}: whole number from ${min} to ${max}.`;
  return n === actuel ? undefined : n;
}

const joursDe = (heures: number | null) =>
  heures === null ? "" : String(Math.round((heures / 24) * 100) / 100);

type BrouillonCurateur = { enabled?: boolean; jours?: string; perime?: string; archive?: string; sauvegarde?: boolean };
type Patch = { valeurs: Record<string, unknown> | null; refus: string | null };

/** Ce que « Enregistrer » envoie pour la maintenance : les seules clés changées. */
function patchCurateur(initial: CuratorSettings, b: BrouillonCurateur): Patch {
  const valeurs: Record<string, unknown> = {};
  if (b.enabled !== undefined && b.enabled !== initial.enabled) valeurs.enabled = b.enabled;
  if (b.sauvegarde !== undefined && b.sauvegarde !== initial.backupEnabled) {
    valeurs["backup.enabled"] = b.sauvegarde;
  }
  const jours = nombreChange(b.jours, Math.round(initial.intervalHours / 24), 1, 30, "Days between runs");
  if (typeof jours === "string") return { valeurs: null, refus: jours };
  if (jours !== undefined) valeurs.interval_hours = jours * 24;
  const perime = nombreChange(b.perime, initial.staleAfterDays, 7, 180, "Days before stale");
  if (typeof perime === "string") return { valeurs: null, refus: perime };
  if (perime !== undefined) valeurs.stale_after_days = perime;
  const archive = nombreChange(b.archive, initial.archiveAfterDays, 30, 365, "Days before archiving");
  if (typeof archive === "string") return { valeurs: null, refus: archive };
  if (archive !== undefined) valeurs.archive_after_days = archive;
  return { valeurs, refus: null };
}

type BrouillonSkills = { ledger?: boolean; vars?: boolean; shell?: boolean; index?: string; delai?: string };

/** Ce que « Enregistrer » envoie pour l'écran « Avancé » : les seules clés changées. */
function patchSkills(initial: SkillsSettings, b: BrouillonSkills): Patch {
  const valeurs: Record<string, unknown> = {};
  if (b.ledger !== undefined && b.ledger !== initial.ledger) valeurs.ledger = b.ledger;
  if (b.vars !== undefined && b.vars !== initial.templateVars) valeurs.template_vars = b.vars;
  if (b.shell !== undefined && b.shell !== initial.inlineShell) valeurs.inline_shell = b.shell;
  const index = nombreChange(b.index, initial.indexDescLimit, 60, 1024, "Description width");
  if (typeof index === "string") return { valeurs: null, refus: index };
  if (index !== undefined) valeurs.index_desc_limit = index;
  const delai = nombreChange(b.delai, initial.inlineShellTimeout, 1, 120, "Command timeout");
  if (typeof delai === "string") return { valeurs: null, refus: delai };
  if (delai !== undefined) valeurs.inline_shell_timeout = delai;
  return { valeurs, refus: null };
}

const aChanger = (patch: Patch) => patch.valeurs !== null && Object.keys(patch.valeurs).length > 0;

/** Le geste d'enregistrement d'un bloc : le service refuse les clés inconnues
 *  et les nombres hors bornes ; après un succès, l'écran relit ses valeurs. */
async function enregistrerBloc(
  section: "skills" | "curator",
  patch: Patch,
  api: SkillsApi,
  dire: (message: string) => void,
  surSucces: () => void
) {
  if (!patch.valeurs) return dire(patch.refus ?? "Nothing to save.");
  const res = await api.ecrireReglages(section, patch.valeurs);
  if (res === null) return dire(SILENT_SERVICE);
  if (res.error) return dire(`Engine refused — ${res.error}`);
  surSucces();
  dire("Settings saved to the engine.");
}

/** La ligne du bas des écrans de réglages : « Annuler » et « Enregistrer »
 *  quand un réglage diffère — rien au repos. */
function PiedReglages({
  modifie,
  bloque,
  surAnnuler,
  surEnregistrer,
  extra,
}: {
  modifie: boolean;
  bloque: boolean;
  surAnnuler: () => void;
  surEnregistrer: () => void;
  extra?: ReactNode;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
      {extra}
      {modifie && (
        <Button variant="outline" onClick={surAnnuler}>
          Cancel
        </Button>
      )}
      {modifie && (
        <Button variant="primary" disabled={bloque} onClick={surEnregistrer}>
          Save
        </Button>
      )}
    </div>
  );
}

/** Une ligne de nombre des écrans de réglages : un nom, un champ court. */
function LigneNombre({
  nom,
  valeur,
  largeur,
  surChangement,
}: {
  nom: string;
  valeur: string;
  largeur: number;
  surChangement: (valeur: string) => void;
}) {
  return (
    <Ligne nom={nom}>
      <Input
        value={valeur}
        inputMode="numeric"
        aria-label={nom}
        onChange={(e) => surChangement(e.target.value)}
        className="h-8 w-[90px] text-[12.5px] tabular-nums"
        title={`${largeur} at most`}
      />
    </Ligne>
  );
}

// ── Maintenance ────────────────────────────────────────────────────────────

/** Les lignes de « Maintenance » : l'interrupteur, la pause et son geste, les
 *  trois seuils, la sauvegarde, le dernier passage. */
function LignesMaintenance({
  etat,
  initial,
  b,
  engineOn,
  enCours,
  surB,
  surPause,
}: {
  etat: CuratorState | null;
  initial: CuratorSettings;
  b: BrouillonCurateur;
  engineOn: boolean;
  enCours: boolean;
  surB: (valeur: BrouillonCurateur) => void;
  surPause: () => void;
}) {
  const enPause = etat?.paused === true;
  return (
    <ul>
      <Ligne nom="Automatic maintenance">
        <Switch
          checked={b.enabled ?? initial.enabled}
          disabled={!engineOn}
          aria-label="Automatic maintenance"
          onCheckedChange={(valeur) => surB({ ...b, enabled: valeur })}
        />
      </Ligne>
      <Ligne nom="Paused">
        <span className="text-[12.5px] text-muted-foreground">
          {etat ? (enPause ? "paused" : "running") : "…"}
        </span>
        <Button variant="outline" size="sm" disabled={!engineOn || enCours} onClick={surPause}>
          {enPause ? "Resume" : "Pause"}
        </Button>
      </Ligne>
      <LigneNombre
        nom="Days between runs"
        valeur={b.jours ?? joursDe(initial.intervalHours)}
        largeur={30}
        surChangement={(valeur) => surB({ ...b, jours: valeur })}
      />
      <LigneNombre
        nom="Days before stale"
        valeur={b.perime ?? String(initial.staleAfterDays)}
        largeur={180}
        surChangement={(valeur) => surB({ ...b, perime: valeur })}
      />
      <LigneNombre
        nom="Days before archiving"
        valeur={b.archive ?? String(initial.archiveAfterDays)}
        largeur={365}
        surChangement={(valeur) => surB({ ...b, archive: valeur })}
      />
      <Ligne nom="Backup before each run">
        <Switch
          checked={b.sauvegarde ?? initial.backupEnabled}
          disabled={!engineOn}
          aria-label="Backup before each run"
          onCheckedChange={(valeur) => surB({ ...b, sauvegarde: valeur })}
        />
      </Ligne>
      <Ligne nom="Last run">
        <span className="text-[12.5px] text-muted-foreground">{depuisDate(etat?.lastRunAt ?? null)}</span>
      </Ligne>
    </ul>
  );
}

async function basculerPause(
  paused: boolean,
  deps: {
    api: SkillsApi;
    dire: (message: string) => void;
    setEnCours: (valeur: boolean) => void;
    setRelu: (maj: (v: number) => number) => void;
  }
) {
  const { api, dire, setEnCours, setRelu } = deps;
  setEnCours(true);
  const res = await api.pauserMaintenance(!paused);
  setEnCours(false);
  if (res === null) return dire(SILENT_SERVICE);
  if (res.error) return dire(`Engine refused — ${res.error}`);
  setRelu((v) => v + 1);
  dire(res.paused ? "Maintenance suspendue." : "Maintenance reprise.");
}

async function executerMaintenance(api: SkillsApi, dire: (message: string) => void) {
  const res = await api.lancerMaintenance();
  if ("error" in res && res.error) dire(`Maintenance failed — ${res.error}`);
}

/** « Maintenance » : l'état EFFECTIF de la maintenance des skills chez le
 *  moteur — ses seuils, son dernier passage, la pause — et ses gestes :
 *  « Exécuter maintenant » (la commande du moteur), « Suspendre » / « Reprendre »
 *  (sa route), « Enregistrer » (ses réglages `curator.*`). */
export function Maintenance({
  api,
  dire,
  engineOn,
}: {
  api: SkillsApi;
  dire: (message: string) => void;
  engineOn: boolean;
}) {
  const [etat, setEtat] = useState<CuratorState | null>(null);
  const [reglages, setReglages] = useState<SkillSettingsView | null>(null);
  const [b, setB] = useState<BrouillonCurateur>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [relu, setRelu] = useState(0);
  const { lireCurateur, lireReglages } = api;

  useEffect(() => {
    let vivant = true;
    void Promise.all([lireCurateur(), lireReglages()]).then(([c, r]) => {
      if (!vivant) return;
      if (c?.curateur) {
        setEtat(c.curateur);
        setErreur(null);
      } else {
        setErreur(c?.error ?? "Maintenance didn't respond.");
      }
      if (r?.reglages) {
        setReglages(r.reglages);
        setB({});
      }
    });
    return () => {
      vivant = false;
    };
  }, [lireCurateur, lireReglages, api.version, relu]);

  const initial = reglages?.curator ?? null;
  const patch = initial ? patchCurateur(initial, b) : null;
  const modifie = patch !== null && aChanger(patch);
  if (!patch || !initial) {
    return (
      <div className="max-w-[760px]">
        <p className="text-[12.5px] text-muted-foreground">
          {erreur ? <span className="text-destructive">{erreur}</span> : "Reading the maintenance state…"}
        </p>
      </div>
    );
  }
  return (
    <div className="max-w-[760px]">
      <LignesMaintenance
        etat={etat}
        initial={initial}
        b={b}
        engineOn={engineOn}
        enCours={enCours}
        surB={setB}
        surPause={() => void basculerPause(etat?.paused === true, { api, dire, setEnCours, setRelu })}
      />
      {patch.refus && <Refus texte={patch.refus} />}
      <PiedReglages
        modifie={modifie}
        bloque={patch.valeurs === null}
        surAnnuler={() => setB({})}
        surEnregistrer={() =>
          void enregistrerBloc("curator", patch, api, dire, () => setRelu((v) => v + 1))
        }
        extra={
          <Button variant="outline" disabled={api.action !== null} onClick={() => void executerMaintenance(api, dire)}>
            Run now
          </Button>
        }
      />
    </div>
  );
}

// ── Sources ────────────────────────────────────────────────────────────────

/** L'état d'une source du catalogue, en mots : bornée par le quota GitHub,
 *  injoignable, couverte par l'index, ou disponible. */
function etatSource(source: { available?: boolean; rateLimited?: boolean; searchable: boolean }) {
  if (source.rateLimited) return { mots: "Rate limit reached", exception: true };
  if (source.available === false) return { mots: "Unreachable", exception: true };
  if (!source.searchable) return { mots: "Via the index", exception: false };
  return { mots: "Available", exception: false };
}

/** « Sources » : les sources du catalogue telles que le moteur les configure
 *  (état de chacune) et ce que le moteur en a déjà importé. */
export function Sources({ api }: { api: SkillsApi }) {
  const [erreur, setErreur] = useState<string | null>(null);
  const { lireCatalogue } = api;

  useEffect(() => {
    if (api.catalogue) return;
    void lireCatalogue().then((res) => {
      if (res === null) setErreur(SILENT_SERVICE);
      else if (res.error) setErreur(res.error);
    });
  }, [api.catalogue, lireCatalogue]);

  const catalogue = api.catalogue;
  if (!catalogue) {
    return (
      <div className="max-w-[760px]">
        <p className="text-[12.5px] text-muted-foreground">
          {erreur ? <span className="text-destructive">{erreur}</span> : "Reading the sources…"}
        </p>
      </div>
    );
  }
  return (
    <div className="max-w-[760px]">
      <ul>
        {catalogue.sources.map((source) => {
          const etat = etatSource(source);
          return (
            <Ligne key={source.id} nom={source.label}>
              <span
                className={`text-[12.5px] ${etat.exception ? "text-hermes-strong" : "text-muted-foreground"}`}
              >
                {etat.mots}
              </span>
            </Ligne>
          );
        })}
        <Ligne nom="Imported skills">
          <span className="text-[12.5px] text-muted-foreground tabular-nums">
            {pluriel(catalogue.installed.length, "skill")}
          </span>
        </Ligne>
      </ul>
    </div>
  );
}

// ── Avancé ─────────────────────────────────────────────────────────────────

/** Les cinq réglages `skills.*` : trois interrupteurs, deux nombres. */
function LignesAvance({
  initial,
  b,
  surB,
}: {
  initial: SkillsSettings;
  b: BrouillonSkills;
  surB: (valeur: BrouillonSkills) => void;
}) {
  return (
    <ul>
      <Ligne nom="Skill change log">
        <Switch
          checked={b.ledger ?? initial.ledger}
          aria-label="Skill change log"
          onCheckedChange={(valeur) => surB({ ...b, ledger: valeur })}
        />
      </Ligne>
      <LigneNombre
        nom="Description width in the index (characters)"
        valeur={b.index ?? String(initial.indexDescLimit)}
        largeur={1024}
        surChangement={(valeur) => surB({ ...b, index: valeur })}
      />
      <Ligne nom="Variables replaced in skills">
        <Switch
          checked={b.vars ?? initial.templateVars}
          aria-label="Variables replaced in skills"
          onCheckedChange={(valeur) => surB({ ...b, vars: valeur })}
        />
      </Ligne>
      <Ligne nom="Skill commands run on load">
        <Switch
          checked={b.shell ?? initial.inlineShell}
          aria-label="Skill commands run on load"
          onCheckedChange={(valeur) => surB({ ...b, shell: valeur })}
        />
      </Ligne>
      <LigneNombre
        nom="Timeout per skill command (s)"
        valeur={b.delai ?? String(initial.inlineShellTimeout)}
        largeur={120}
        surChangement={(valeur) => surB({ ...b, delai: valeur })}
      />
    </ul>
  );
}

/** « Avancé » : les cinq réglages `skills.*` du moteur, lus et écrits par sa
 *  porte de configuration — un interrupteur ou un nombre, valeurs EFFECTIVES
 *  (ce qui n'est pas écrit vaut le défaut). « Enregistrer » n'envoie que les
 *  clés changées. */
export function Avance({ api, dire }: { api: SkillsApi; dire: (message: string) => void }) {
  const [reglages, setReglages] = useState<SkillSettingsView | null>(null);
  const [b, setB] = useState<BrouillonSkills>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [relu, setRelu] = useState(0);
  const { lireReglages } = api;

  useEffect(() => {
    let vivant = true;
    void lireReglages().then((res) => {
      if (!vivant) return;
      if (res?.reglages) {
        setReglages(res.reglages);
        setB({});
        setErreur(null);
      } else {
        setErreur(res?.error ?? "Settings didn't respond.");
      }
    });
    return () => {
      vivant = false;
    };
  }, [lireReglages, relu]);

  const initial = reglages?.skills ?? null;
  const patch = initial ? patchSkills(initial, b) : null;
  if (!patch || !initial) {
    return (
      <div className="max-w-[760px]">
        <p className="text-[12.5px] text-muted-foreground">
          {erreur ? <span className="text-destructive">{erreur}</span> : "Reading settings…"}
        </p>
      </div>
    );
  }
  return (
    <div className="max-w-[760px]">
      <LignesAvance initial={initial} b={b} surB={setB} />
      {patch.refus && <Refus texte={patch.refus} />}
      <PiedReglages
        modifie={aChanger(patch)}
        bloque={patch.valeurs === null}
        surAnnuler={() => setB({})}
        surEnregistrer={() =>
          void enregistrerBloc("skills", patch, api, dire, () => setRelu((v) => v + 1))
        }
      />
    </div>
  );
}
