"use client";

// La partielle « ajouts » du panneau réel (lot 4d, 07 §1.5-1.6) : les entrées Skills et
// Providers de la bibliothèque (`src/app/parametres-apercu/`), alimentées par le service. Une
// seule instance de chaque source par panneau : les hooks `useSkillsReelles` et
// `useProvidersReelles` vivent ici, et la grille comme les écrans reçoivent le MÊME état — celui
// qui porte les sources sous leurs symboles (SOURCE_SKILLS, SOURCE_PROVIDERS), lu par la loupe,
// les fiches, « Add provider or service » et la fiche d'un skill. Les écrans réels de Skills
// (grille, « Skill catalog », « Create a skill », « Updates », « Maintenance », « Sources »,
// « Advanced », fiche d'un skill) sont définis dans skills-ecrans.tsx.
import { useCallback, useEffect, useMemo, useState } from "react";
import type { OutilsGrille } from "@/app/parametres-apercu/explorateur-skills";
import type { CuratorState, SkillSettingsView, SkillUpdateRow } from "@/lib/chat-types";
import { SOURCE_SKILLS } from "@/app/parametres-apercu/donnees-ajouts";
import { SOURCE_PROVIDERS } from "@/app/parametres-apercu/donnees-providers";
import type { EntreeDonnees, Exception, Valeur } from "@/app/parametres-apercu/donnees-types";
import { EcranCorps, PiedEcran } from "@/app/parametres-apercu/entrees";
import { ficheProviders, GrilleProviders, UploadProviders, type SourceProviders } from "@/app/parametres-apercu/explorateur-providers";
import { GrilleSkills, type SourceSkills } from "@/app/parametres-apercu/explorateur-skills";
import type { EcranRendu, OutilsEntree } from "@/app/parametres-apercu/source";
import { useDonneesTransition } from "../transition/contexte";
import { ecranSkillReel, entreeSkillsReelle, type ContexteSkills } from "./skills-ecrans";
import { useSkillsReelles } from "./skills";
import { useProvidersReelles } from "./providers";
import { useEtatSources, type EtatPartage } from "./etat-source";

/** La partielle : `Partial` du contrat de la bibliothèque, sans le menu (qui lui appartient). */
import type { SourcePartielle } from "../composer";
export type { SourcePartielle };

/** L'entrée Providers réelle : la grille est le contenu ; « Add provider or service » et la fiche
 *  d'un objet sont dessinés par explorateur-providers.tsx (aucune ligne de réglage ici). */
const PROVIDERS: EntreeDonnees = { id: "providers", titre: "Providers", plis: [], ecrans: [], ecransNonDessines: {} };

/** Le titre de l'écran d'ajout de Providers (celui de l'aperçu). */
const TITRE_UPLOAD = "Add provider or service";

/** Les champs réels des réglages du moteur : la clé de la ligne et le nom que le service attend
 *  dans `skills:reglages-set` (`SkillsSettings` / `CuratorSettings`). */
const CHAMPS_REGLAGES: Record<string, { bloc: "skills" | "curator"; nom: string }> = {
  "skills.ledger": { bloc: "skills", nom: "ledger" },
  "skills.index_desc_limit": { bloc: "skills", nom: "indexDescLimit" },
  "skills.template_vars": { bloc: "skills", nom: "templateVars" },
  "skills.inline_shell": { bloc: "skills", nom: "inlineShell" },
  "skills.inline_shell_timeout": { bloc: "skills", nom: "inlineShellTimeout" },
  "curator.interval_hours": { bloc: "curator", nom: "intervalHours" },
  "curator.stale_after_days": { bloc: "curator", nom: "staleAfterDays" },
  "curator.archive_after_days": { bloc: "curator", nom: "archiveAfterDays" },
  "curator.backup_enabled": { bloc: "curator", nom: "backupEnabled" },
};

/** La clé de la pause du curateur : le seul interrupteur de « Automatic maintenance ». */
const CLE_PAUSE = "curator.enabled";

/** L'état qu'une grille relit au rendu : la bibliothèque ne lui passe que l'état composé de bas
 *  niveau (sans les symboles des sources). Une seule partielle « ajouts » est montée ; elle publie
 *  ici, à chaque rendu, avant que ses grilles ne se rendent. */
type PartageAjouts = {
  etat: EtatPartage;
  skills: { api: ContexteSkills["api"]; source: SourceSkills };
  providers: { source: SourceProviders };
};
let partageAjouts: PartageAjouts | null = null;

/** Le `confirmer` que la bibliothèque donne à la grille ou à l'écran : la note du bas du volet.
 *  Les notes des gestes du service (`skills:changed`) le lisent par `dire` (useSkills). */
const boite: { confirmer: (message: string) => void } = { confirmer: () => undefined };

function publierPartage(p: PartageAjouts) {
  partageAjouts = p;
}

/** La grille de Skills : celle de la bibliothèque, lue dans l'état partagé. */
function GrilleSkillsAjouts({ porteVers, confirmer, moteurEteint }: OutilsGrille) {
  const partage = partageAjouts;
  useEffect(() => {
    if (partage) boite.confirmer = confirmer;
  }, [partage, confirmer]);
  if (!partage) return null;
  return (
    <GrilleSkills
      etat={partage.etat}
      porteVers={porteVers}
      confirmer={confirmer}
      moteurEteint={moteurEteint}
      source={partage.skills.source}
    />
  );
}

/** La grille de Providers : celle de la bibliothèque, lue dans l'état partagé. */
function GrilleProvidersAjouts({ porteVers, confirmer }: OutilsGrille) {
  const partage = partageAjouts;
  useEffect(() => {
    if (partage) boite.confirmer = confirmer;
  }, [partage, confirmer]);
  if (!partage) return null;
  return <GrilleProviders etat={partage.etat} porteVers={porteVers} confirmer={confirmer} />;
}

export function useSourceAjouts(): SourcePartielle {
  const donnees = useDonneesTransition();
  const moteurEteint = !donnees.engineGateway;

  // `confirmer` du panneau : les notes des gestes du service (`skills:changed`) passent par lui.
  // Posé par la grille ou l'écran au moment où la bibliothèque le donne — le `dire` de useSkills
  // reste stable et lit la dernière valeur.
  const dire = useCallback((message: string) => boite.confirmer(message), []);

  const skills = useSkillsReelles(moteurEteint, dire);
  const providers = useProvidersReelles(moteurEteint);
  const apiSkills = skills.api;
  const { lireMisesAJour, lireReglages, lireCurateur, ecrireReglages, pauserMaintenance } = apiSkills;

  // Ce que les écrans « Updates », « Advanced » et « Maintenance » lisent du moteur.
  const [updates, setUpdates] = useState<SkillUpdateRow[] | null>(null);
  const [reglages, setReglages] = useState<SkillSettingsView | null>(null);
  const [curateur, setCurateur] = useState<CuratorState | null>(null);
  const [cale, setCale] = useState(0);

  const relireUpdates = useCallback(() => {
    void lireMisesAJour().then((res) => setUpdates(res?.misesAJour ?? []));
  }, [lireMisesAJour]);

  // Une relecture à l'ouverture du panneau : le lien « Updates » (et son point) dit ce que le
  // moteur a trouvé, comme l'aperçu. Les réglages et le curateur suivent : deux lectures légères.
  useEffect(() => {
    relireUpdates();
    void lireReglages().then((res) => setReglages(res?.reglages ?? null));
    void lireCurateur().then((res) => setCurateur(res?.curateur ?? null));
  }, [relireUpdates, lireReglages, lireCurateur, cale]);

  // L'annonce du lien « Updates » : la même règle que l'aperçu (annonceUpdates), sur les mises à
  // jour réelles. Sans skill installé ou avant la réponse du moteur, rien.
  const sourceSkills = useMemo<SourceSkills>(() => {
    const brute = skills.source;
    return {
      ...brute,
      annonceUpdates: (): { valeur?: string; exception?: Exception } => {
        if (!apiSkills.loaded || apiSkills.skills.length === 0) return {};
        if (updates === null) return {};
        if (updates.length === 0) return { valeur: "Up to date" };
        return { valeur: `${updates.length} available`, exception: "action" };
      },
    };
  }, [skills.source, apiSkills.loaded, apiSkills.skills.length, updates]);

  // ── L'état porteur des deux sources ─────────────────────────────────────────
  const sources = useMemo(
    () => ({ [SOURCE_SKILLS]: sourceSkills, [SOURCE_PROVIDERS]: providers.source }),
    [sourceSkills, providers.source]
  );
  const etat = useEtatSources(sources);

  // Ce que l'état répond pour une clé réelle des réglages du moteur (`skills.*`, `curator.*`) :
  // la valeur effective telle que `skills:reglages` / `skills:curateur` l'ont rendue.
  const lire = useCallback(
    (cle: string): Valeur | undefined => {
      const local = etat.lire(cle);
      if (local !== undefined) return local;
      if (cle === CLE_PAUSE) return curateur ? curateur.enabled && !curateur.paused : undefined;
      const cible = CHAMPS_REGLAGES[cle];
      if (!cible) return undefined;
      if (cible.bloc === "curator") {
        const c = curateur;
        // Le moteur compte en heures ; la ligne « Days between runs » en jours.
        if (cible.nom === "intervalHours") { const h = c?.intervalHours; return typeof h === "number" ? Math.round(h / 24) : undefined; }
        if (cible.nom === "staleAfterDays") return c?.staleAfterDays ?? undefined;
        if (cible.nom === "archiveAfterDays") return c?.archiveAfterDays ?? undefined;
        const reg = reglages?.curator as Record<string, unknown> | undefined;
        return reg && typeof reg[cible.nom] === "boolean" ? (reg[cible.nom] as boolean) : undefined;
      }
      const reg = reglages?.skills as Record<string, unknown> | undefined;
      const valeur = reg?.[cible.nom];
      return typeof valeur === "string" || typeof valeur === "number" || typeof valeur === "boolean" ? valeur : undefined;
    },
    [etat, curateur, reglages]
  );

  // Écrire une ligne réelle : `skills:reglages-set` sur le bloc `skills` ou `curator`, la seule clé
  // changée ; la pause du curateur a sa porte (`skills:curateur-pause`).
  const ecrireReglage = useCallback(
    (cle: string, valeur: Valeur) => {
      if (cle === CLE_PAUSE) {
        void pauserMaintenance(valeur !== true).then(() => setCale((n) => n + 1));
        return;
      }
      const cible = CHAMPS_REGLAGES[cle];
      if (!cible) return;
      // Un compteur saisi au clavier arrive en chaîne : le moteur attend un nombre.
      const nombre = Number(valeur);
      const lu = typeof valeur === "string" && valeur.trim() !== "" && Number.isFinite(nombre) ? nombre : valeur;
      // « Days between runs » (jours) → `curator.intervalHours` (heures).
      const envoye = cle === "curator.interval_hours" && typeof lu === "number" ? lu * 24 : lu;
      void ecrireReglages(cible.bloc, { [cible.nom]: envoye }).then((res) => {
        if (res && !res.error) setCale((n) => n + 1);
      });
    },
    [ecrireReglages, pauserMaintenance]
  );

  const changer = useCallback(
    (cle: string, valeur: Valeur) => {
      if (cle === CLE_PAUSE || CHAMPS_REGLAGES[cle]) {
        ecrireReglage(cle, valeur);
        return;
      }
      etat.changer(cle, valeur);
    },
    [etat, ecrireReglage]
  );

  // Les écrans réels de Skills lisent ce que le service a déjà rendu : une relecture de la partielle
  // se voit à `cale`, le contexte est refait avec elle.
  const ctxSkills = useMemo<ContexteSkills>(
    () => ({ api: apiSkills, source: sourceSkills, updates, reglages, curateur, relireUpdates }),
    // `cale` : relire les réglages pose une nouvelle valeur ; ce qui dépend de la lecture lit `api`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apiSkills, sourceSkills, updates, reglages, curateur, relireUpdates, cale]
  );

  const entreeSkills = useMemo(() => entreeSkillsReelle(ctxSkills), [ctxSkills]);
  const entrees = useMemo(() => [entreeSkills, PROVIDERS], [entreeSkills]);

  const titres = useMemo(() => {
    const plis = new Map<string, string>();
    const ecrans = new Map<string, string>();
    for (const entree of entrees) {
      for (const pli of entree.plis) plis.set(pli.id, pli.titre);
      for (const ecran of entree.ecrans) ecrans.set(ecran.id, ecran.titre);
    }
    return { plis, ecrans };
  }, [entrees]);

  // ── La grille et les écrans, liés une fois à l'état courant ───────────────────
  // La bibliothèque garde le composant de la grille : il ne doit pas changer d'identité à chaque
  // rendu (React la remonterait). Les grilles sont donc deux composants de module, qui relisent
  // l'état partagé publié ici avant eux (voir `partageAjouts`).
  publierPartage({ etat, skills: { api: apiSkills, source: sourceSkills }, providers: { source: providers.source } });

  const grilles = useMemo<NonNullable<SourcePartielle["grilles"]>>(
    () => ({ skills: GrilleSkillsAjouts, providers: GrilleProvidersAjouts }),
    []
  );

  // ── Les écrans réels ──────────────────────────────────────────────────────────
  const ecranDe = useCallback(
    (id: string, outils: OutilsEntree): EcranRendu | undefined => {
      boite.confirmer = outils.confirmer;
      if (id === "providers:upload") {
        return {
          titre: TITRE_UPLOAD,
          corps: (
            <UploadProviders etat={etat} ouvrir={outils.ouvrir} confirmer={outils.confirmer} source={providers.source} />
          ),
        };
      }
      if (id.startsWith("providers:fiche:")) {
        const fiche = ficheProviders(id.slice("providers:fiche:".length), etat, outils.confirmer, outils.fermer, providers.source);
        if (fiche) return fiche;
        return {
          titre: "Provider or service",
          corps: <p className="text-[12.5px] text-muted-foreground">No longer in the list — it was removed or the list changed.</p>,
        };
      }
      const aLaMain = ecranSkillReel(id, ctxSkills, outils, etat, moteurEteint);
      if (aLaMain) return aLaMain;
      const ecran = entrees[0].ecrans.find((e) => e.id === id);
      if (ecran) {
        return {
          titre: ecran.titre,
          corps: (
            <div className="max-w-[760px] [&>*:first-child]:mt-0">
              <EcranCorps ecran={ecran} {...outils} etat={etat} />
              <PiedEcran ecran={ecran} {...outils} etat={etat} />
            </div>
          ),
        };
      }
      return undefined;
    },
    [etat, providers.source, ctxSkills, entrees, moteurEteint]
  );

  const titreDeEcran = useCallback(
    (id: string): string | undefined => {
      if (id === "providers:upload") return TITRE_UPLOAD;
      if (id.startsWith("providers:fiche:")) {
        const cible = id.slice("providers:fiche:".length);
        return providers.source.objets().find((o) => o.donnees.id === cible)?.donnees.nom;
      }
      if (titres.ecrans.has(id)) return titres.ecrans.get(id);
      if (id.startsWith("skills:fiche:")) return id.slice("skills:fiche:".length);
      if (id.startsWith("skills:catalogue:")) return id.slice("skills:catalogue:".length);
      return undefined;
    },
    [titres, providers.source]
  );

  return {
    entrees,
    etat: { lire, changer },
    grilles,
    titreDeEntree: (id) => (id === "skills" ? "Skills" : id === "providers" ? "Providers" : ""),
    titreDePli: (id) => titres.plis.get(id),
    titreDeEcran,
    // Le point du rail suit l'annonce du lien « Updates » (même règle que l'aperçu).
    alerteDe: (id) => id === "skills" && sourceSkills.annonceUpdates().exception === "action",
    moteurEteint: (id) => (id === "skills" || id === "providers") && moteurEteint,
    moteurArrete: moteurEteint,
    ecranDe: ecranDe as NonNullable<SourcePartielle["ecranDe"]>,
  };
}
