// Les clés de configuration du moteur que l'entrée Hermes lit et écrit (report
// de la maquette, chantier 3 lots 2 et 3 — DESIGN-EPURE §82 et §83) :
// permissions, vie privée, limites, automation. Une seule table pour le
// service (qui juge un geste : clé
// connue, forme, bornes) et pour l'écran (qui nomme la ligne) : le nom est
// celui du moteur, point par point. Rien ici ne vit : chaque valeur est LUE
// chez le moteur (GET /api/config), chaque geste écrit UNE clé (PUT /api/config).
//
// Les groupes d'outils (Capabilities) ne sont pas des clés : le moteur les
// rend par sa propre porte (GET /api/tools/toolsets), chacun avec son
// interrupteur — voir `GroupeOutil` plus bas.

/** La valeur d'une clé, telle qu'elle remonte au fil. */
export type ValeurCle = boolean | number | string | string[] | null;

export type FormeCle =
  | "booleen"
  | "liste"
  /** Un nombre entier entre deux bornes. */
  | { entier: { min: number; max: number } }
  /** Un nombre à virgule entre deux bornes ; `pas` = le pas du champ. */
  | { decimal: { min: number; max: number; pas: number } }
  /** Un court texte (une adresse, un nom). */
  | { texte: { max: number } }
  /** Un choix fermé : la valeur du moteur (ce que la porte écrit) et son
   *  nom à l'écran, pour chaque option. */
  | { choix: { options: { valeur: string; libelle: string }[] } };

export interface CleHermes {
  /** Le nom de la ligne à l'écran. */
  libelle: string;
  forme: FormeCle;
  /** Un nombre peut manquer : le moteur le tient « sans limite » (null). */
  nul?: boolean;
  /** Le mot de l'absence à l'écran (« No cap », « Auto », « Off »). */
  vide?: string;
  /** 0 ou une liste vide : ce que ça veut dire (« unlimited », « forever »). */
  zero?: string;
  /** Lecture seule : la ligne montre la valeur du moteur, sans commande. */
  lectureSeule?: boolean;
}

export const CLES_PERMISSIONS = [
  "approvals.mode",
  "command_allowlist",
  "approvals.deny",
  "security.website_blocklist.enabled",
  "security.website_blocklist.domains",
  "security.redact_secrets",
  "checkpoints.enabled",
  "checkpoints.max_snapshots",
  "checkpoints.max_total_size_mb",
  "checkpoints.max_file_size_mb",
  "checkpoints.auto_prune",
  "checkpoints.retention_days",
  "checkpoints.min_interval_hours",
] as const;

export const CLES_VIE_PRIVEE = [
  "privacy.redact_pii",
  "security.redact_phone_numbers",
  "telemetry.shared_metrics.enabled",
  "telemetry.shared_metrics.send",
  "monitoring.gateway_health_export.enabled",
  "monitoring.export.otlp.endpoint",
  "monitoring.export.otlp.enabled",
  "monitoring.install_id",
  "security.allow_private_urls",
] as const;

export const CLES_LIMITES = [
  "agent.max_turns",
  "agent.run_budget_seconds",
  "agent.budget_warning_ratio",
  "tool_loop_guardrails.warnings_enabled",
  "tool_loop_guardrails.hard_stop_enabled",
  "tool_loop_guardrails.non_interactive_hard_stop_enabled",
  "tool_loop_guardrails.warn_after.exact_failure",
  "tool_loop_guardrails.warn_after.same_tool_failure",
  "tool_loop_guardrails.warn_after.idempotent_no_progress",
  "tool_loop_guardrails.hard_stop_after.exact_failure",
  "tool_loop_guardrails.hard_stop_after.same_tool_failure",
  "tool_loop_guardrails.hard_stop_after.idempotent_no_progress",
  "tool_loop_guardrails.loop_caps.max_web_searches",
  "tool_loop_guardrails.loop_caps.max_subagents",
  "tool_output.max_bytes",
  "tool_output.max_lines",
  "tool_output.max_line_length",
  "file_read_max_chars",
  "context_file_max_chars",
  "context_file_read_timeout",
  "worktrees.archive_dirty",
  "worktrees.archive_max_file_mb",
  "worktrees.archive_retention_days",
  "worktrees.max_total_gb",
  "worktrees.install_state_retention_days",
] as const;

const B: FormeCle = "booleen";
const liste: FormeCle = "liste";
const entier = (min: number, max: number): FormeCle => ({ entier: { min, max } });
const decimal = (min: number, max: number, pas: number): FormeCle => ({ decimal: { min, max, pas } });

/** Les trois modes du moteur (`approvals.mode`), dans l'ordre du bureau d'origine. */
export const MODES_APPROBATION = ["manual", "smart", "off"] as const;

/** La table : une ligne par clé que l'entrée Hermes montre. */
export const CLE_HERMES: Record<string, CleHermes> = {
  // ── Permissions ──────────────────────────────────────────────────────────
  // Lu, jamais écrit ici : l'app ne répond encore à aucune demande
  // d'approbation du moteur (relevé §7, décision 4A du 26/12).
  "approvals.mode": { libelle: "Command approval", forme: { texte: { max: 16 } }, lectureSeule: true },
  // Deux LISTES : la porte du moteur les remplace entières — le service la
  // relit, fait entrer ou sortir UNE ligne, et la réécrit (engine-hermes-reglages).
  command_allowlist: { libelle: "Always allow", forme: liste },
  "approvals.deny": { libelle: "Always refuse", forme: liste },
  "security.website_blocklist.enabled": { libelle: "Blocked sites", forme: B },
  "security.website_blocklist.domains": { libelle: "Blocked sites", forme: liste },
  "security.redact_secrets": { libelle: "Secret redaction", forme: B },
  "checkpoints.enabled": { libelle: "Checkpoints", forme: B },
  "checkpoints.max_snapshots": { libelle: "Snapshots per folder", forme: entier(1, 1000) },
  "checkpoints.max_total_size_mb": { libelle: "Store size cap (MB)", forme: entier(0, 100_000), zero: "no cap" },
  "checkpoints.max_file_size_mb": { libelle: "Skip files larger than (MB)", forme: entier(0, 10_000), zero: "no filter" },
  "checkpoints.auto_prune": { libelle: "Delete old snapshots automatically", forme: B },
  "checkpoints.retention_days": { libelle: "Keep snapshots for (days)", forme: entier(1, 3650) },
  "checkpoints.min_interval_hours": { libelle: "Cleanup at most every (hours)", forme: entier(1, 720) },

  // ── Privacy ──────────────────────────────────────────────────────────────
  "privacy.redact_pii": { libelle: "Hide IDs from the model", forme: B },
  "security.redact_phone_numbers": { libelle: "Mask phone numbers in replies", forme: B },
  // Les deux interrupteurs des métriques passent par la porte officielle du
  // moteur (PUT /api/shared-metrics/consent), qui garde la fenêtre de consentement.
  "telemetry.shared_metrics.enabled": { libelle: "Collect usage metrics", forme: B },
  "telemetry.shared_metrics.send": { libelle: "Send to Nous", forme: B },
  "monitoring.gateway_health_export.enabled": { libelle: "Gateway health export", forme: B },
  "monitoring.export.otlp.endpoint": { libelle: "OTLP endpoint", forme: { texte: { max: 300 } }, vide: "http://collector-host:4318/v1/traces" },
  "monitoring.export.otlp.enabled": { libelle: "OTLP export", forme: B },
  "monitoring.install_id": { libelle: "Install ID", forme: { texte: { max: 64 } }, lectureSeule: true, vide: "Created on first use" },
  "security.allow_private_urls": { libelle: "Reach local network addresses", forme: B },

  // ── Limits ───────────────────────────────────────────────────────────────
  // Null = sans limite : « none », « unlimited », 0 et -1 veulent dire la même
  // chose pour le moteur (resolve_turn_limit) ; l'écran n'envoie que null.
  "agent.max_turns": { libelle: "Turn limit", forme: entier(1, 100_000), nul: true, vide: "No cap" },
  "agent.run_budget_seconds": { libelle: "Time budget (seconds)", forme: entier(1, 604_800), nul: true, vide: "Off" },
  "agent.budget_warning_ratio": { libelle: "Warn before the cap", forme: decimal(0.01, 0.99, 0.01), nul: true, vide: "Off" },
  "tool_loop_guardrails.warnings_enabled": { libelle: "Warnings", forme: B },
  "tool_loop_guardrails.hard_stop_enabled": { libelle: "Hard stop", forme: B },
  "tool_loop_guardrails.non_interactive_hard_stop_enabled": { libelle: "Hard stop in unattended runs", forme: B },
  "tool_loop_guardrails.warn_after.exact_failure": { libelle: "Same error", forme: entier(1, 100) },
  "tool_loop_guardrails.warn_after.same_tool_failure": { libelle: "Same tool failing", forme: entier(1, 100) },
  "tool_loop_guardrails.warn_after.idempotent_no_progress": { libelle: "No progress", forme: entier(1, 100) },
  "tool_loop_guardrails.hard_stop_after.exact_failure": { libelle: "Same error", forme: entier(1, 100) },
  "tool_loop_guardrails.hard_stop_after.same_tool_failure": { libelle: "Same tool failing", forme: entier(1, 100) },
  "tool_loop_guardrails.hard_stop_after.idempotent_no_progress": { libelle: "No progress", forme: entier(1, 100) },
  "tool_loop_guardrails.loop_caps.max_web_searches": { libelle: "Web searches", forme: entier(0, 10_000), zero: "unlimited" },
  "tool_loop_guardrails.loop_caps.max_subagents": { libelle: "Subagents", forme: entier(0, 10_000), zero: "unlimited" },
  "tool_output.max_bytes": { libelle: "Output size (chars)", forme: entier(1000, 10_000_000) },
  "tool_output.max_lines": { libelle: "Read limit (lines)", forme: entier(100, 1_000_000) },
  "tool_output.max_line_length": { libelle: "Line length (chars)", forme: entier(100, 100_000) },
  file_read_max_chars: { libelle: "File read cap (chars)", forme: entier(1000, 10_000_000) },
  context_file_max_chars: { libelle: "Context file cap (chars)", forme: entier(20_000, 500_000), nul: true, vide: "Auto" },
  context_file_read_timeout: { libelle: "Read timeout (seconds)", forme: decimal(0.5, 120, 0.5) },
  "worktrees.archive_dirty": { libelle: "Archive dirty worktrees", forme: B },
  "worktrees.archive_max_file_mb": { libelle: "Archive limit (MB)", forme: entier(1, 100_000) },
  "worktrees.archive_retention_days": { libelle: "Archive retention (days)", forme: entier(0, 3650), zero: "forever" },
  "worktrees.max_total_gb": { libelle: "Size budget (GB)", forme: decimal(0, 10_000, 0.5), zero: "off" },
  "worktrees.install_state_retention_days": { libelle: "Missing checkout records (days)", forme: entier(0, 3650), zero: "never" },

  // ── Automation ───────────────────────────────────────────────────────────
  // Lot 3 (DESIGN-EPURE §83). Les tâches planifiées ne sont pas des clés :
  // le moteur les rend par sa porte `cron.manage` (engine-hermes-automatisation).
  // `cron.max_parallel_jobs` : null ou 0 = sans limite chez le moteur.
  "cron.catch_up_missed": { libelle: "Catch up missed runs", forme: B },
  "cron.preflight": { libelle: "Preflight check", forme: B },
  "cron.allow_agent_scheduling": { libelle: "Scheduled runs may create jobs", forme: B },
  "cron.max_parallel_jobs": { libelle: "Runs at once", forme: entier(1, 64), nul: true, vide: "No cap", zero: "No cap" },
  // Le seul réglage des objectifs qui soit une clé : les objectifs eux-mêmes
  // vivent dans une conversation (« /goal »), pas dans les Paramètres.
  "goals.max_turns": { libelle: "Goal turn limit", forme: entier(1, 1000) },
  // Racine de la configuration du moteur ; vide = le fuseau de la machine.
  timezone: { libelle: "Time zone", forme: { texte: { max: 64 } }, vide: "System time zone" },

  // ── Tools & extensions (chantier 4, lot 1 — DESIGN-EPURE §84) ─────────────
  // Les clés du moteur que l'entrée montre fermées (« MCP servers »,
  // « Plugins », « Hooks »), lues dans hermes_cli/config_defaults.py du moteur
  // cloné dans l'app. Relevé du 27/12 : toutes à leur défaut, rien d'écrit.
  // Les deux clés de découverte MCP sont lues à l'ouverture d'une conversation ;
  // les clés de plugins au chargement du moteur (redémarrage), sauf le délai
  // de rappel des hooks de plugins (lu à chaque appel).
  mcp_discovery_timeout: { libelle: "First-turn wait for servers (s)", forme: decimal(0, 60, 0.5) },
  "mcp.discovery_concurrency": { libelle: "Servers connected at once", forme: entier(0, 32), zero: "unlimited" },
  "plugins.auto_update_check_hours": { libelle: "Update check every (hours)", forme: entier(0, 168), zero: "off" },
  "plugins.auto_apply": { libelle: "Apply updates without asking", forme: B },
  "plugins.isolation": {
    libelle: "Third-party plugins run",
    forme: {
      choix: {
        options: [
          { valeur: "in_process", libelle: "In the engine process" },
          { valeur: "host", libelle: "In a separate host" },
        ],
      },
    },
  },
  "plugins.clone_timeout_seconds": { libelle: "Clone timeout (s)", forme: entier(10, 3600) },
  "plugins.load_timeout_seconds": { libelle: "Load timeout (s)", forme: entier(0, 600), zero: "none" },
  "plugins.hook_callback_timeout": { libelle: "Plugin hook timeout (s)", forme: entier(0, 600), zero: "none" },
  // Lu quand le moteur enregistre les hooks d'une conversation : avec
  // « true », une commande neuve y entre sans demande de consentement.
  hooks_auto_accept: { libelle: "Accept new hook commands without asking", forme: B },

  // ── Terminal (lot 2 de l'appariement — l'écran « Terminal & files ») ──────
  // Le bloc `terminal` de hermes_cli/config_defaults.py (l. 285-338), lu et écrit
  // par la porte générique (GET /api/config, PUT /api/config en fusion profonde).
  // « backend » : les trois lieux que l'écran nomme (le moteur connaît aussi ses
  // bacs à sable : modal, daytona…) ; « timeout » : le délai d'une commande (180 s) ;
  // « docker_image » : l'image du bac Docker ; « ssh_host » : l'hôte SSH
  // (tools/terminal_tool_backends.py, _SSH_KEYS — absent des défauts : null = vide).
  // Lu au lancement d'une commande ; le lieu et l'image attendent le redémarrage.
  "terminal.backend": {
    libelle: "Where commands run",
    forme: { choix: { options: [{ valeur: "local", libelle: "Local" }, { valeur: "docker", libelle: "Docker" }, { valeur: "ssh", libelle: "SSH" }] } },
  },
  "terminal.timeout": { libelle: "Command timeout (s)", forme: entier(1, 3600) },
  "terminal.docker_image": { libelle: "Docker image", forme: { texte: { max: 200 } }, vide: "Default image" },
  "terminal.ssh_host": { libelle: "SSH host", forme: { texte: { max: 255 } }, vide: "Not set" },
};

/** La clé est-elle connue de la table ? */
export function cleConnue(cle: string): cle is keyof typeof CLE_HERMES {
  return Object.prototype.hasOwnProperty.call(CLE_HERMES, cle);
}

/** Les clés du bloc Automation (lot 3). */
export const CLES_AUTOMATION = [
  "cron.catch_up_missed",
  "cron.preflight",
  "cron.allow_agent_scheduling",
  "cron.max_parallel_jobs",
  "goals.max_turns",
  "timezone",
] as const;

/** Les clés des trois blocs fermés de « Tools & extensions » (chantier 4). */
export const CLES_OUTILS = [
  "mcp_discovery_timeout",
  "mcp.discovery_concurrency",
  "plugins.auto_update_check_hours",
  "plugins.auto_apply",
  "plugins.isolation",
  "plugins.clone_timeout_seconds",
  "plugins.load_timeout_seconds",
  "plugins.hook_callback_timeout",
  "hooks_auto_accept",
] as const;

/** La forme d'un nom de fuseau (IANA : « Europe/Paris », « Etc/GMT+5 ») — le
 *  repli quand la machine ne dit pas sa liste. */
const FORME_FUSEAU = /^([A-Za-z][A-Za-z0-9_+-]*)(\/([A-Za-z0-9_+-]+))*$/;

/** Les fuseaux que cette machine connaît (les ~445 noms canoniques d'Intl) ;
 *  vide = liste indisponible, la forme seule juge. Le moteur ne juge pas la
 *  clé `timezone` : une valeur inconnue retombe en silence sur celle de la
 *  machine — c'est le service qui ferme cette porte. */
export const FUSEAUX: readonly string[] =
  typeof Intl !== "undefined" && typeof (Intl as unknown as { supportedValuesOf?: unknown }).supportedValuesOf === "function"
    ? (Intl as unknown as { supportedValuesOf: (cle: string) => string[] }).supportedValuesOf("timeZone")
    : [];

/** Un fuseau est valide : vide (= celui de la machine) ou connu de la machine. */
export function fuseauValide(valeur: string): boolean {
  const v = valeur.trim();
  if (!v) return true;
  return FUSEAUX.length > 0 ? FUSEAUX.includes(v) : FORME_FUSEAU.test(v);
}

/** Les clés de l'écran « Terminal & files » (lot 2 de l'appariement) : le bloc
 *  `terminal` du moteur, porté par la porte générique. */
export const CLES_TERMINAL = ["terminal.backend", "terminal.timeout", "terminal.docker_image", "terminal.ssh_host"] as const;

/** Les clés des blocs, en une liste. */
export const CLES_HERMES: string[] = [
  ...CLES_PERMISSIONS,
  ...CLES_VIE_PRIVEE,
  ...CLES_LIMITES,
  ...CLES_AUTOMATION,
  ...CLES_OUTILS,
  ...CLES_TERMINAL,
];

/** Les clés qu'un geste a le droit d'écrire : connues, et non en lecture seule. */
export function cleEcrivable(cle: string): boolean {
  return cleConnue(cle) && !CLE_HERMES[cle].lectureSeule && cle !== "telemetry.shared_metrics.enabled" && cle !== "telemetry.shared_metrics.send";
}

// ── Les hooks shell du moteur (chantier 4) ─────────────────────────────────

/** Un hook shell du moteur, tel que GET /api/ops/hooks le rend. */
export interface HookMoteur {
  /** L'événement qui le déclenche (« pre_tool_call »…), un de VALID_HOOKS. */
  evenement: string;
  commande: string;
  /** La commande figure dans la liste d'approbation du profil : elle tourne. */
  approuve: boolean;
}

// ── Les groupes d'outils (Capabilities) ────────────────────────────────────

/** Un groupe d'outils du moteur, tel que GET /api/tools/toolsets le rend. */
export interface GroupeOutil {
  /** Le nom du groupe chez le moteur (« web », « vision »…). */
  name: string;
  /** Son titre, sans emoji — la parole du moteur. */
  label: string;
  /** Ce que le moteur en dit (« web_search, web_extract »). */
  description: string;
  enabled: boolean;
  /** Hermes y trouve ce qu'il réclame (une clé, un abonnement) ; faux = « Missing key ». */
  configured: boolean;
}
