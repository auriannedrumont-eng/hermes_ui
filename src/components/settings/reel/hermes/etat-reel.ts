// L'état réel de l'entrée Hermes, lu chez le moteur et chez le service (lot 2 de
// l'appariement — docs/parametres-appariement/05-correspondance-hermes.md §3) : une
// fonction pure qui rend l'`EtatHermes` de la bibliothèque depuis ce que les hooks
// réels tiennent, une autre qui rend l'`EtatModele` (pli Model), et une troisième qui
// traduit un patch de la bibliothèque en gestes réels (une porte par clé). Aucune
// socket, aucun React : le hook (index.ts) monte les vues, ce module dit ce qu'elles
// lisent et ce qu'elles écrivent. Rien ici n'invente une valeur : une clé absente
// garde le défaut du moteur, qui est aussi celui de l'aperçu (`config_defaults`).
import type {
  Delegation,
  GroupeOutil,
  ModeleRepli,
  ModelOption,
  ModelesAuxiliaires,
  ProfilMoteur,
  TachePlanifiee,
  ValeurCle,
} from "@/lib/chat-types";
import type { EtatModele } from "@/app/parametres-apercu/ecrans-hermes-modele";
import { EXPERTS_PAR_DEFAUT } from "@/app/parametres-apercu/ecrans-hermes-modele";
import {
  ETAT_HERMES_VIDE,
  LIMITES_PAR_DEFAUT,
  POINTS_DE_RETOUR_PAR_DEFAUT,
  REGLAGES_TACHES_PAR_DEFAUT,
  VIE_PRIVEE_PAR_DEFAUT,
  type EtatHermes,
  type MajHermes,
  type MajMoteur,
  type Profil,
  type Regles,
  type Tache,
} from "@/app/parametres-apercu/etat-hermes";
import {
  LIBELLES_EFFORT,
  LIEUX,
  MEME_CONVERSATION,
  libelleDelai,
  libelleDelaiCommande,
  libelleDuModele,
  libelleLieu,
  ligneDe,
  secondesDeDelaiCommande,
  tachesTriees,
  titreDeTache,
  valeurLieu,
  type LigneModele,
} from "./modeles";

// ── Lecture d'une valeur de clé moteur (`hermes:cles`, `ValeurCle`) ─────────────

const booleen = (v: ValeurCle | undefined, defaut: boolean): boolean => (typeof v === "boolean" ? v : defaut);
/** Un nombre ou un texte tel que le moteur le rend ; absent → le défaut passé. */
const nombreTexte = (v: ValeurCle | undefined, defaut: string): string =>
  typeof v === "number" ? String(v) : typeof v === "string" ? v : defaut;
const texteDe = (v: ValeurCle | undefined, defaut = ""): string => (typeof v === "string" ? v : defaut);
const listeDe = (v: ValeurCle): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Les clés moteur répondent-elles déjà ? (avant la lecture, `valeurs` est vide) */
export const clesLues = (valeurs: Readonly<Record<string, ValeurCle>>) => Object.keys(valeurs).length > 0;

// ── L'état de l'entrée Hermes depuis le réel ───────────────────────────────────

export type SourcesEtatReel = {
  valeurs: Readonly<Record<string, ValeurCle>>;
  groupes: readonly GroupeOutil[] | null;
  taches: readonly TachePlanifiee[] | null;
  profils: { profils: readonly ProfilMoteur[]; courant: string | null } | null;
  instructions: string;
  memoire: string;
  compression: boolean;
  version: { installee: string | null; precedente: string | null; majMoteur: MajMoteur };
};

/** L'`EtatHermes` que les écrans de la bibliothèque lisent : la projection des vraies
 *  clés du moteur (`agent.max_turns`, `tool_loop_guardrails.*`, `worktrees.*`…), des vrais
 *  groupes d'outils, des vraies tâches et des vrais profils. Un groupe non lu laisse la
 *  liste vide (l'adaptateur masque alors ses lignes) — jamais un exemple. */
export function etatHermesReel(s: SourcesEtatReel): EtatHermes {
  const v = s.valeurs;
  const groupes = s.groupes;
  const outils = groupes ? groupes.filter((g) => g.enabled).map((g) => g.name) : [];
  const backend = texteDe(v["terminal.backend"]);
  const timeout = typeof v["terminal.timeout"] === "number" ? (v["terminal.timeout"] as number) : null;
  const regles: Regles = {
    permis: listeDe(v["command_allowlist"]),
    refuses: listeDe(v["approvals.deny"]),
    sites: listeDe(v["security.website_blocklist.domains"]),
    masques: booleen(v["security.redact_secrets"], true),
  };
  const lus = s.profils;
  const profils: Profil[] = lus
    ? lus.profils.map((p) => ({ nom: p.nom, actif: lus.courant ? p.nom === lus.courant : p.defaut }))
    : [];
  const taches: Tache[] = (s.taches ?? []).map((t) => ({ nom: t.nom, quand: t.quand, actif: t.actif }));
  const d = LIMITES_PAR_DEFAUT;
  return {
    ...ETAT_HERMES_VIDE,
    instructions: s.instructions,
    memoire: s.memoire,
    compression: s.compression,
    outils,
    web: { active: outils.includes("web") || outils.includes("search"), lirePages: outils.includes("web") },
    terminal: {
      actif: outils.includes("terminal"),
      lieu: libelleLieu(backend) || LIEUX.local,
      image: texteDe(v["terminal.docker_image"]),
      hote: texteDe(v["terminal.ssh_host"]),
      delai: timeout === null ? "" : libelleDelaiCommande(timeout),
    },
    limites: {
      agent: {
        tours: nombreTexte(v["agent.max_turns"], d.agent.tours),
        budget: nombreTexte(v["agent.run_budget_seconds"], d.agent.budget),
        alerte: nombreTexte(v["agent.budget_warning_ratio"], d.agent.alerte),
      },
      gardeFous: {
        avertissements: booleen(v["tool_loop_guardrails.warnings_enabled"], d.gardeFous.avertissements),
        arret: booleen(v["tool_loop_guardrails.hard_stop_enabled"], d.gardeFous.arret),
        arretSansPersonne: booleen(
          v["tool_loop_guardrails.non_interactive_hard_stop_enabled"],
          d.gardeFous.arretSansPersonne
        ),
        avertirApres: {
          erreur: nombreTexte(v["tool_loop_guardrails.warn_after.exact_failure"], d.gardeFous.avertirApres.erreur),
          memeOutil: nombreTexte(
            v["tool_loop_guardrails.warn_after.same_tool_failure"],
            d.gardeFous.avertirApres.memeOutil
          ),
          sansProgres: nombreTexte(
            v["tool_loop_guardrails.warn_after.idempotent_no_progress"],
            d.gardeFous.avertirApres.sansProgres
          ),
        },
        arreterApres: {
          erreur: nombreTexte(v["tool_loop_guardrails.hard_stop_after.exact_failure"], d.gardeFous.arreterApres.erreur),
          memeOutil: nombreTexte(
            v["tool_loop_guardrails.hard_stop_after.same_tool_failure"],
            d.gardeFous.arreterApres.memeOutil
          ),
          sansProgres: nombreTexte(
            v["tool_loop_guardrails.hard_stop_after.idempotent_no_progress"],
            d.gardeFous.arreterApres.sansProgres
          ),
        },
        plafonds: {
          recherches: nombreTexte(v["tool_loop_guardrails.loop_caps.max_web_searches"], d.gardeFous.plafonds.recherches),
          sousAgents: nombreTexte(v["tool_loop_guardrails.loop_caps.max_subagents"], d.gardeFous.plafonds.sousAgents),
        },
      },
      sortie: {
        taille: nombreTexte(v["tool_output.max_bytes"], d.sortie.taille),
        lignes: nombreTexte(v["tool_output.max_lines"], d.sortie.lignes),
        largeurLigne: nombreTexte(v["tool_output.max_line_length"], d.sortie.largeurLigne),
        lecture: nombreTexte(v["file_read_max_chars"], d.sortie.lecture),
      },
      contexte: {
        plafond: nombreTexte(v["context_file_max_chars"], d.contexte.plafond),
        delai: nombreTexte(v["context_file_read_timeout"], d.contexte.delai),
      },
      worktrees: {
        archiver: booleen(v["worktrees.archive_dirty"], d.worktrees.archiver),
        limite: nombreTexte(v["worktrees.archive_max_file_mb"], d.worktrees.limite),
        retention: nombreTexte(v["worktrees.archive_retention_days"], d.worktrees.retention),
        budget: nombreTexte(v["worktrees.max_total_gb"], d.worktrees.budget),
        etat: nombreTexte(v["worktrees.install_state_retention_days"], d.worktrees.etat),
      },
    },
    viePrivee: {
      donnees: {
        idsMasques: booleen(v["privacy.redact_pii"], VIE_PRIVEE_PAR_DEFAUT.donnees.idsMasques),
        numerosMasques: booleen(
          v["security.redact_phone_numbers"],
          VIE_PRIVEE_PAR_DEFAUT.donnees.numerosMasques
        ),
      },
      metriques: {
        collecter: booleen(v["telemetry.shared_metrics.enabled"], VIE_PRIVEE_PAR_DEFAUT.metriques.collecter),
        envoyer: booleen(v["telemetry.shared_metrics.send"], VIE_PRIVEE_PAR_DEFAUT.metriques.envoyer),
      },
      supervision: {
        sante: booleen(
          v["monitoring.gateway_health_export.enabled"],
          VIE_PRIVEE_PAR_DEFAUT.supervision.sante
        ),
        otlp: booleen(v["monitoring.export.otlp.enabled"], VIE_PRIVEE_PAR_DEFAUT.supervision.otlp),
        point: texteDe(v["monitoring.export.otlp.endpoint"]),
      },
      reseauLocal: booleen(v["security.allow_private_urls"], VIE_PRIVEE_PAR_DEFAUT.reseauLocal),
    },
    regles,
    taches,
    reglagesTaches: {
      rattraper: booleen(v["cron.catch_up_missed"], REGLAGES_TACHES_PAR_DEFAUT.rattraper),
      preflight: booleen(v["cron.preflight"], REGLAGES_TACHES_PAR_DEFAUT.preflight),
      planifier: booleen(v["cron.allow_agent_scheduling"], REGLAGES_TACHES_PAR_DEFAUT.planifier),
      parallele: nombreTexte(v["cron.max_parallel_jobs"], REGLAGES_TACHES_PAR_DEFAUT.parallele),
    },
    pointsDeRetour: {
      actif: booleen(v["checkpoints.enabled"], POINTS_DE_RETOUR_PAR_DEFAUT.actif),
      maxParDossier: nombreTexte(v["checkpoints.max_snapshots"], POINTS_DE_RETOUR_PAR_DEFAUT.maxParDossier),
      tailleTotale: nombreTexte(v["checkpoints.max_total_size_mb"], POINTS_DE_RETOUR_PAR_DEFAUT.tailleTotale),
      tailleFichier: nombreTexte(v["checkpoints.max_file_size_mb"], POINTS_DE_RETOUR_PAR_DEFAUT.tailleFichier),
      nettoyer: booleen(v["checkpoints.auto_prune"], POINTS_DE_RETOUR_PAR_DEFAUT.nettoyer),
      retention: nombreTexte(v["checkpoints.retention_days"], POINTS_DE_RETOUR_PAR_DEFAUT.retention),
      intervalle: nombreTexte(v["checkpoints.min_interval_hours"], POINTS_DE_RETOUR_PAR_DEFAUT.intervalle),
    },
    // Aucune porte du service pour ces quatre-là (05 §4) : l'adaptateur masque leurs lignes.
    commandes: [],
    objectif: null,
    rappels: [],
    profils,
    sessionsImportees: 0,
    adresse: "",
    versions: { installee: s.version.installee ?? "", precedente: s.version.precedente },
    majMoteur: s.version.majMoteur,
    verifieeLe: null,
  };
}

// ── L'état du pli Model depuis le réel (`EtatModele`) ──────────────────────────

export type SourcesModeleReel = {
  models: readonly ModelOption[];
  modeleChoisi: string | null;
  effort: string | null;
  seuil: number;
  apprentissage: boolean;
  /** La valeur de la clé `timezone` : le texte réel, ou le mot du vide. */
  fuseau: string;
  auxiliaires: ModelesAuxiliaires | null;
  delegation: Delegation | null;
  repli: ModeleRepli[] | null;
  choixRepli?: string | undefined;
};

/** Les tâches auxiliaires réelles, dans l'ordre de l'aperçu (le hook les lit aussi). */
export const tachesReelles = (auxiliaires: ModelesAuxiliaires | null) =>
  auxiliaires ? tachesTriees(auxiliaires.taches) : [];

export function etatModeleReel(s: SourcesModeleReel, lignes: readonly LigneModele[]): EtatModele {
  const auxiliaires: Record<string, string> = {};
  for (const t of tachesReelles(s.auxiliaires)) {
    auxiliaires[titreDeTache(t.task)] = ligneDe(lignes, t.provider, t.model);
  }
  const d = s.delegation;
  return {
    modele: libelleDuModele(s.models, s.modeleChoisi) ?? s.modeleChoisi ?? "",
    effort: s.effort ? LIBELLES_EFFORT[s.effort] ?? s.effort : "",
    seuil: [s.seuil],
    apprentissage: s.apprentissage,
    approbation: "",
    fuseau: s.fuseau,
    repli: (s.repli ?? []).map((r) => ligneDe(lignes, r.provider, r.model)),
    choixRepli: s.choixRepli,
    temperature: [EXPERTS_PAR_DEFAUT.temperature],
    plafond: EXPERTS_PAR_DEFAUT.plafond,
    graine: EXPERTS_PAR_DEFAUT.graine,
    auxiliaires,
    modeleAgents: d ? ligneDe(lignes, d.provider, d.model) : MEME_CONVERSATION,
    parallele: d ? d.maxConcurrentChildren : 1,
    niveaux: d ? d.maxSpawnDepth : 1,
    delaiAgent: d ? libelleDelai(d.childTimeoutSeconds) : libelleDelai(0),
    autoApprobation: d ? d.subagentAutoApprove : false,
  };
}

// ── Ce qu'un geste de la bibliothèque écrit chez le moteur ──────────────────────

export type Ecriture =
  | { genre: "cle"; cle: string; valeur: ValeurCle }
  | { genre: "liste"; cle: string; ajouter?: string; retirer?: string }
  | { genre: "outil"; name: string; enabled: boolean }
  | { genre: "metriques"; enabled: boolean; send: boolean }
  | { genre: "tache"; id: string; actif: boolean };

export type ContexteEcriture = {
  /** Les valeurs relues chez le moteur : une clé déjà à cette valeur ne repart pas. */
  valeurs: Readonly<Record<string, ValeurCle>>;
  /** Les groupes d'outils réels : un toolset que le moteur ne connaît pas ne s'écrit pas. */
  groupes: readonly GroupeOutil[] | null;
  /** Les tâches réelles : l'id du moteur pour une bascule (`hermes:tache-basculer`). */
  taches: readonly TachePlanifiee[];
};

const norme = (v: ValeurCle | undefined): string => (v === undefined || v === null ? "" : String(v));
const memeValeur = (a: ValeurCle | undefined, b: ValeurCle) => norme(a) === norme(b);

/** Un texte de champ vers un nombre ; vide ou illisible → null (la clé `nul` du registre). */
function versNombre(texte: string): number | null {
  const t = texte.trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
/** Entier non nul (registre : `entier(min, max)`) : vide ou illisible → pas d'écriture. */
const entier = (texte: string): number | undefined => {
  const n = versNombre(texte);
  return n === null ? undefined : Math.round(n);
};
/** Entier `nul: true` : vide → null (« No cap »). */
const entierNul = (texte: string): number | null => {
  const n = versNombre(texte);
  return n === null ? null : Math.round(n);
};
const decimal = (texte: string): number | undefined => versNombre(texte) ?? undefined;
const decimalNul = (texte: string): number | null => versNombre(texte);

/**
 * Les gestes réels que produit un patch de la bibliothèque (`changer({…})` sur
 * `EtatHermes`) : une porte par clé qui a réellement changé. Les brouillons (instructions,
 * mémoire) et le pli Model ne passent pas par ici (index.ts les traite au « Save »).
 */
export function ecrituresDe(avant: EtatHermes, apres: EtatHermes, ctx: ContexteEcriture): Ecriture[] {
  const out: Ecriture[] = [];
  const outil = (name: string, enabled: boolean) => {
    if (ctx.groupes && !ctx.groupes.some((g) => g.name === name)) return;
    out.push({ genre: "outil", name, enabled });
  };
  // Une clé que le moteur n'a pas rendue ne s'écrit pas : on n'écrit que ce qu'on a lu.
  const poser = (cle: string, valeur: ValeurCle | undefined | null) => {
    if (valeur === undefined) return;
    if (!(cle in ctx.valeurs)) return;
    if (memeValeur(ctx.valeurs[cle], valeur ?? null)) return;
    out.push({ genre: "cle", cle, valeur: valeur ?? null });
  };
  const diffListe = (cle: string, avantL: readonly string[], apresL: readonly string[]) => {
    for (const x of apresL) if (!avantL.includes(x)) out.push({ genre: "liste", cle, ajouter: x });
    for (const x of avantL) if (!apresL.includes(x)) out.push({ genre: "liste", cle, retirer: x });
  };

  // Tool access : un groupe entre ou sort de la liste activée.
  for (const nom of apres.outils) if (!avant.outils.includes(nom)) outil(nom, true);
  for (const nom of avant.outils) if (!apres.outils.includes(nom)) outil(nom, false);

  // Web search : `web` = chercher et lire les pages, `search` = chercher seul.
  if (avant.web !== apres.web) {
    if (avant.web.active !== apres.web.active) {
      if (apres.web.active) {
        outil("web", true);
      } else {
        outil("web", false);
        outil("search", false);
      }
    } else if (avant.web.lirePages !== apres.web.lirePages) {
      if (apres.web.lirePages) {
        outil("search", false);
        outil("web", true);
      } else {
        outil("web", false);
        outil("search", true);
      }
    }
  }

  // Terminal & files.
  if (avant.terminal !== apres.terminal) {
    const a = avant.terminal;
    const b = apres.terminal;
    if (a.actif !== b.actif) outil("terminal", b.actif);
    if (a.lieu !== b.lieu) poser("terminal.backend", valeurLieu(b.lieu) ?? b.lieu);
    if (a.image !== b.image) poser("terminal.docker_image", b.image);
    if (a.hote !== b.hote) poser("terminal.ssh_host", b.hote);
    if (a.delai !== b.delai) poser("terminal.timeout", secondesDeDelaiCommande(b.delai) ?? undefined);
  }

  // Limits : les cinq écrans écrivent leur groupe entier ; seule la clé changée part.
  if (avant.limites !== apres.limites) {
    const l = apres.limites;
    poser("agent.max_turns", entierNul(l.agent.tours));
    poser("agent.run_budget_seconds", entierNul(l.agent.budget));
    poser("agent.budget_warning_ratio", decimalNul(l.agent.alerte));
    const g = l.gardeFous;
    poser("tool_loop_guardrails.warnings_enabled", g.avertissements);
    poser("tool_loop_guardrails.hard_stop_enabled", g.arret);
    poser("tool_loop_guardrails.non_interactive_hard_stop_enabled", g.arretSansPersonne);
    poser("tool_loop_guardrails.warn_after.exact_failure", entier(g.avertirApres.erreur));
    poser("tool_loop_guardrails.warn_after.same_tool_failure", entier(g.avertirApres.memeOutil));
    poser("tool_loop_guardrails.warn_after.idempotent_no_progress", entier(g.avertirApres.sansProgres));
    poser("tool_loop_guardrails.hard_stop_after.exact_failure", entier(g.arreterApres.erreur));
    poser("tool_loop_guardrails.hard_stop_after.same_tool_failure", entier(g.arreterApres.memeOutil));
    poser("tool_loop_guardrails.hard_stop_after.idempotent_no_progress", entier(g.arreterApres.sansProgres));
    poser("tool_loop_guardrails.loop_caps.max_web_searches", entier(g.plafonds.recherches));
    poser("tool_loop_guardrails.loop_caps.max_subagents", entier(g.plafonds.sousAgents));
    const so = l.sortie;
    poser("tool_output.max_bytes", entier(so.taille));
    poser("tool_output.max_lines", entier(so.lignes));
    poser("tool_output.max_line_length", entier(so.largeurLigne));
    poser("file_read_max_chars", entier(so.lecture));
    poser("context_file_max_chars", entierNul(l.contexte.plafond));
    poser("context_file_read_timeout", decimal(l.contexte.delai));
    const w = l.worktrees;
    poser("worktrees.archive_dirty", w.archiver);
    poser("worktrees.archive_max_file_mb", entier(w.limite));
    poser("worktrees.archive_retention_days", entier(w.retention));
    poser("worktrees.max_total_gb", decimal(w.budget));
    poser("worktrees.install_state_retention_days", entier(w.etat));
  }

  // Privacy : les métriques ont leur porte à elles (deux booléens ensemble).
  if (avant.viePrivee !== apres.viePrivee) {
    const v = apres.viePrivee;
    poser("privacy.redact_pii", v.donnees.idsMasques);
    poser("security.redact_phone_numbers", v.donnees.numerosMasques);
    const m0 = avant.viePrivee.metriques;
    if (m0.collecter !== v.metriques.collecter || m0.envoyer !== v.metriques.envoyer) {
      out.push({ genre: "metriques", enabled: v.metriques.collecter, send: v.metriques.envoyer });
    }
    poser("monitoring.gateway_health_export.enabled", v.supervision.sante);
    poser("monitoring.export.otlp.enabled", v.supervision.otlp);
    poser("monitoring.export.otlp.endpoint", v.supervision.point);
    poser("security.allow_private_urls", v.reseauLocal);
  }

  // Rules & blocklist : le service n'entre ou ne sort qu'une ligne à la fois (`hermes:liste-set`).
  if (avant.regles !== apres.regles) {
    diffListe("command_allowlist", avant.regles.permis, apres.regles.permis);
    diffListe("approvals.deny", avant.regles.refuses, apres.regles.refuses);
    diffListe("security.website_blocklist.domains", avant.regles.sites, apres.regles.sites);
    poser("security.redact_secrets", apres.regles.masques);
  }

  // Checkpoints.
  if (avant.pointsDeRetour !== apres.pointsDeRetour) {
    const p = apres.pointsDeRetour;
    poser("checkpoints.enabled", p.actif);
    poser("checkpoints.max_snapshots", entier(p.maxParDossier));
    poser("checkpoints.max_total_size_mb", entier(p.tailleTotale));
    poser("checkpoints.max_file_size_mb", entier(p.tailleFichier));
    poser("checkpoints.auto_prune", p.nettoyer);
    poser("checkpoints.retention_days", entier(p.retention));
    poser("checkpoints.min_interval_hours", entier(p.intervalle));
  }

  // Scheduled jobs : les réglages de course (`cron.*`) et la bascule d'une tâche.
  if (avant.reglagesTaches !== apres.reglagesTaches) {
    const r = apres.reglagesTaches;
    poser("cron.catch_up_missed", r.rattraper);
    poser("cron.preflight", r.preflight);
    poser("cron.allow_agent_scheduling", r.planifier);
    poser("cron.max_parallel_jobs", entierNul(r.parallele));
  }
  if (avant.taches !== apres.taches) {
    for (const t of apres.taches) {
      const av = avant.taches.find((x) => x.nom === t.nom);
      if (av && av.actif !== t.actif) {
        const id = ctx.taches.find((x) => x.nom === t.nom)?.id;
        if (id) out.push({ genre: "tache", id, actif: t.actif });
      }
    }
  }
  return out;
}

// ── Après le patch ──────────────────────────────────────────────────────────

/** Applique un patch de la bibliothèque à l'état réel : un groupe s'écrit entier. */
export const appliquer = (h: EtatHermes, maj: MajHermes): EtatHermes => ({ ...h, ...maj });

/** Le pli « Time zone » : la valeur réelle du moteur, ou le mot du vide. */
export const fuseauDe = (v: ValeurCle | undefined): string =>
  typeof v === "string" && v.trim() ? v : "System time zone";
