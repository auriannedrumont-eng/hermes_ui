// Les réglages d'Hermes, écrits à la main dans page.tsx : ce que la loupe cherche
// (recherche-reglages.tsx). Chaque entrée dit son pli, l'écran quand le réglage vit
// derrière une porte, et l'ancre de sa ligne — le voyage de la recherche s'y arrête.
// L'ancre (`ancre` de la ligne, dans page.tsx) et le nom se lisent ensemble : une
// sonde compare, pli par pli sur la maquette servie, les noms rendus à ceux d'ici.
import { GROUPES_OUTILS } from "./donnees-acces-outils";

/** Un réglage d'Hermes : la ligne porte son ancre, le voyage s'y arrête. */
export type CibleHermes = { nom: string; pli: string; ecran?: string; ancre: string };

/** Les plis d'Hermes, dans l'ordre de l'accordéon. */
export const PLIS_HERMES = [
  "model",
  "instructions",
  "memoire",
  "capabilities",
  "permissions",
  "privacy",
  "limites",
  "automation",
  "profiles",
  "engine",
];

/** Les titres des écrans qu'Hermes dessine lui-même (page.tsx, `ecranRendu`). */
export const TITRES_ECRANS_HERMES: Record<string, string> = {
  experts: "Advanced parameters",
  auxiliaires: "Auxiliary models",
  delegues: "Subagents",
  repli: "Fallback models",
  personnalite: "Personality & style",
  regles: "Rules & blocklist",
  coffre: "Saved logins",
  taches: "Scheduled jobs",
  objectifs: "Goals & reminders",
  "autres-hermes": "Agent profiles",
  emporter: "Import & export",
  "regles-dossier": "Project instructions",
  "terminal-fichiers": "Terminal & files",
  "recherche-web": "Web search",
  "acces-outils": "Tool access",
  "limites-agent": "Agent runs",
  "limites-garde-fous": "Loop guardrails",
  "limites-sortie": "Tool output",
  "limites-contexte": "Context files",
  "limites-worktrees": "Worktrees",
  "vie-privee-donnees": "Personal data",
  "vie-privee-metriques": "Usage metrics",
  "vie-privee-supervision": "Monitoring",
  "vie-privee-reseau": "Local network",
  "maj-moteur": "Engine update",
  connexion: "Engine connection",
  etapes: "Engine steps",
};

export const CIBLES_HERMES: CibleHermes[] = [
  // ── Model ─────────────────────────────────────────────────────────────
  { nom: "Main model", pli: "model", ancre: "h-model-modele-de-conversation" },
  { nom: "Reasoning effort", pli: "model", ancre: "h-model-effort-de-raisonnement" },
  { nom: "Advanced parameters", pli: "model", ancre: "h-model-parametres-experts" },
  { nom: "Auxiliary models", pli: "model", ancre: "h-model-modeles-auxiliaires" },
  { nom: "Subagents", pli: "model", ancre: "h-model-agents-delegues" },
  { nom: "Fallback models", pli: "model", ancre: "h-model-modeles-de-repli" },
  { nom: "Temperature", pli: "model", ecran: "experts", ancre: "h-experts-temperature" },
  { nom: "Max response tokens", pli: "model", ecran: "experts", ancre: "h-experts-plafond-de-reponse" },
  { nom: "Seed", pli: "model", ecran: "experts", ancre: "h-experts-graine" },
  // Les tâches auxiliaires : une ligne chacune, l'ancre par son rang (page.tsx).
  { nom: "Conversation title", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-0" },
  { nom: "Automatic compression", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-1" },
  { nom: "Image description", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-2" },
  { nom: "Review", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-3" },
  { nom: "Skill curator", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-4" },
  { nom: "Agent model", pli: "model", ecran: "delegues", ancre: "h-delegues-modele-des-agents" },
  { nom: "Parallel agents", pli: "model", ecran: "delegues", ancre: "h-delegues-agents-en-parallele" },
  { nom: "Levels below Hermes", pli: "model", ecran: "delegues", ancre: "h-delegues-niveaux-sous-hermes" },
  { nom: "Timeout per agent", pli: "model", ecran: "delegues", ancre: "h-delegues-delai-par-agent" },
  { nom: "Auto-approval", pli: "model", ecran: "delegues", ancre: "h-delegues-approbation-automatique" },
  { nom: "Add a fallback model", pli: "model", ecran: "repli", ancre: "h-repli-ajouter-un-modele-de-repli" },

  // ── Instructions ──────────────────────────────────────────────────────
  { nom: "Custom instructions", pli: "instructions", ancre: "h-instructions-texte" },
  { nom: "Personality & style", pli: "instructions", ancre: "h-instructions-personnalite-et-ton" },
  { nom: "Personality", pli: "instructions", ecran: "personnalite", ancre: "h-personnalite-texte" },
  { nom: "Project instructions", pli: "instructions", ancre: "h-instructions-regles-du-dossier" },
  { nom: "Folders", pli: "instructions", ecran: "regles-dossier", ancre: "h-regles-dossier-dossiers" },
  { nom: "Hermes projects", pli: "instructions", ecran: "regles-dossier", ancre: "h-regles-dossier-hermes" },
  { nom: "Showcase site", pli: "instructions", ecran: "regles-dossier", ancre: "h-regles-dossier-showcase" },

  // ── Memory & context ──────────────────────────────────────────────────
  { nom: "Memory", pli: "memoire", ancre: "h-memoire-texte" },
  { nom: "Automatic learning", pli: "memoire", ancre: "h-memoire-apprentissage-automatique" },
  { nom: "Automatic compression", pli: "memoire", ancre: "h-memoire-compression-automatique" },
  { nom: "Compression threshold", pli: "memoire", ancre: "h-memoire-seuil-du-resume" },

  // ── Capabilities ──────────────────────────────────────────────────────
  { nom: "Web search", pli: "capabilities", ecran: "recherche-web", ancre: "h-recherche-web-interrupteur" },
  { nom: "Read pages", pli: "capabilities", ecran: "recherche-web", ancre: "h-recherche-web-lecture" },
  { nom: "Service key", pli: "capabilities", ecran: "recherche-web", ancre: "h-recherche-web-cle" },
  { nom: "Image analysis", pli: "capabilities", ancre: "h-capabilities-analyse-d-images" },
  { nom: "Image generation", pli: "capabilities", ancre: "h-capabilities-generation-d-images" },
  { nom: "Browser", pli: "capabilities", ancre: "h-capabilities-navigateur" },
  { nom: "Terminal & files", pli: "capabilities", ancre: "h-capabilities-terminal-et-fichiers" },
  { nom: "Where commands run", pli: "capabilities", ecran: "terminal-fichiers", ancre: "h-terminal-fichiers-lieu" },
  { nom: "Command timeout", pli: "capabilities", ecran: "terminal-fichiers", ancre: "h-terminal-fichiers-delai" },
  { nom: "Tool access", pli: "capabilities", ancre: "h-capabilities-tool-access" },
  { nom: "Profile in use", pli: "capabilities", ecran: "acces-outils", ancre: "h-acces-outils-profil" },
  // Les groupes d'outils de l'écran « Tool access » : une ligne chacun, l'ancre par son groupe
  // (donnees-acces-outils.ts) ; les deux plis repliés de l'écran, par leur titre.
  ...GROUPES_OUTILS.map((g) => ({ nom: g.nom, pli: "capabilities", ecran: "acces-outils", ancre: g.ancre })),
  { nom: "Not for this app", pli: "capabilities", ecran: "acces-outils", ancre: "h-acces-outils-hors-application" },
  { nom: "Profiles & toolkits", pli: "capabilities", ecran: "acces-outils", ancre: "h-acces-outils-profils" },

  // ── Permissions ───────────────────────────────────────────────────────
  { nom: "Command approval", pli: "permissions", ancre: "h-permissions-approbation-des-commandes" },
  { nom: "Approval requests in the conversation", pli: "permissions", ancre: "h-permissions-demandes-d-approbation-dans-le-fil" },
  { nom: "Rules & blocklist", pli: "permissions", ancre: "h-permissions-regles-et-blocs" },
  { nom: "Always allow", pli: "permissions", ecran: "regles", ancre: "h-regles-toujours-autoriser" },
  { nom: "Always refuse", pli: "permissions", ecran: "regles", ancre: "h-regles-toujours-refuser" },
  { nom: "Blocked sites", pli: "permissions", ecran: "regles", ancre: "h-regles-sites-bloques" },
  { nom: "Secret redaction", pli: "permissions", ecran: "regles", ancre: "h-regles-secret-redaction" },
  { nom: "Redact secrets", pli: "permissions", ecran: "regles", ancre: "h-regles-secrets-masques" },
  { nom: "Checkpoints", pli: "permissions", ancre: "h-permissions-points-de-retour" },
  { nom: "Saved logins", pli: "permissions", ancre: "h-permissions-connexions-enregistrees" },
  { nom: "Hermes vault", pli: "permissions", ecran: "coffre", ancre: "h-coffre-vault-hermes" },
  { nom: "1Password", pli: "permissions", ecran: "coffre", ancre: "h-coffre-onepassword" },
  { nom: "Bitwarden", pli: "permissions", ecran: "coffre", ancre: "h-coffre-bitwarden" },

  // ── Privacy ───────────────────────────────────────────────────────────
  { nom: "Personal data", pli: "privacy", ancre: "h-vie-privee-donnees" },
  { nom: "Hide IDs from the model", pli: "privacy", ecran: "vie-privee-donnees", ancre: "h-vie-privee-ids-masques" },
  { nom: "Mask phone numbers in replies", pli: "privacy", ecran: "vie-privee-donnees", ancre: "h-vie-privee-numeros-masques" },
  { nom: "Usage metrics", pli: "privacy", ancre: "h-vie-privee-metriques" },
  { nom: "Collect usage metrics", pli: "privacy", ecran: "vie-privee-metriques", ancre: "h-vie-privee-collecter" },
  { nom: "Send to Nous", pli: "privacy", ecran: "vie-privee-metriques", ancre: "h-vie-privee-envoyer" },
  { nom: "Monitoring", pli: "privacy", ancre: "h-vie-privee-supervision" },
  { nom: "Gateway health export", pli: "privacy", ecran: "vie-privee-supervision", ancre: "h-vie-privee-supervision-sante" },
  { nom: "OTLP endpoint", pli: "privacy", ecran: "vie-privee-supervision", ancre: "h-vie-privee-supervision-point" },
  { nom: "OTLP export", pli: "privacy", ecran: "vie-privee-supervision", ancre: "h-vie-privee-supervision-otlp" },
  { nom: "Install ID", pli: "privacy", ecran: "vie-privee-supervision", ancre: "h-vie-privee-supervision-identifiant" },
  { nom: "Local network", pli: "privacy", ancre: "h-vie-privee-reseau" },
  { nom: "Reach local network addresses", pli: "privacy", ecran: "vie-privee-reseau", ancre: "h-vie-privee-reseau-adresses" },

  // ── Limits ────────────────────────────────────────────────────────────
  { nom: "Agent runs", pli: "limites", ancre: "h-limites-agent-runs" },
  { nom: "Turn limit", pli: "limites", ecran: "limites-agent", ancre: "h-limites-agent-turn-limit" },
  { nom: "Time budget (seconds)", pli: "limites", ecran: "limites-agent", ancre: "h-limites-agent-time-budget" },
  { nom: "Warn before the cap", pli: "limites", ecran: "limites-agent", ancre: "h-limites-agent-warn-before-the-cap" },
  { nom: "Loop guardrails", pli: "limites", ancre: "h-limites-loop-guardrails" },
  { nom: "Warnings", pli: "limites", ecran: "limites-garde-fous", ancre: "h-limites-garde-fous-avertissements" },
  { nom: "Hard stop", pli: "limites", ecran: "limites-garde-fous", ancre: "h-limites-garde-fous-arret" },
  { nom: "Hard stop in unattended runs", pli: "limites", ecran: "limites-garde-fous", ancre: "h-limites-garde-fous-arret-sans-personne" },
  { nom: "Warn after", pli: "limites", ecran: "limites-garde-fous", ancre: "h-limites-garde-fous-avertir-apres" },
  { nom: "Stop after", pli: "limites", ecran: "limites-garde-fous", ancre: "h-limites-garde-fous-arreter-apres" },
  { nom: "Per turn", pli: "limites", ecran: "limites-garde-fous", ancre: "h-limites-garde-fous-plafonds" },
  { nom: "Tool output", pli: "limites", ancre: "h-limites-tool-output" },
  { nom: "Output size (chars)", pli: "limites", ecran: "limites-sortie", ancre: "h-limites-sortie-taille" },
  { nom: "Read limit (lines)", pli: "limites", ecran: "limites-sortie", ancre: "h-limites-sortie-lignes" },
  { nom: "Line length (chars)", pli: "limites", ecran: "limites-sortie", ancre: "h-limites-sortie-largeur-de-ligne" },
  { nom: "File read cap (chars)", pli: "limites", ecran: "limites-sortie", ancre: "h-limites-sortie-lecture-de-fichier" },
  { nom: "Context files", pli: "limites", ancre: "h-limites-context-files" },
  { nom: "Context file cap (chars)", pli: "limites", ecran: "limites-contexte", ancre: "h-limites-contexte-plafond" },
  { nom: "Read timeout (seconds)", pli: "limites", ecran: "limites-contexte", ancre: "h-limites-contexte-delai" },
  { nom: "Worktrees", pli: "limites", ancre: "h-limites-worktrees" },
  { nom: "Archive dirty worktrees", pli: "limites", ecran: "limites-worktrees", ancre: "h-limites-worktrees-archiver" },
  { nom: "Archive limit (MB)", pli: "limites", ecran: "limites-worktrees", ancre: "h-limites-worktrees-limite" },
  { nom: "Archive retention (days)", pli: "limites", ecran: "limites-worktrees", ancre: "h-limites-worktrees-retention" },
  { nom: "Size budget (GB)", pli: "limites", ecran: "limites-worktrees", ancre: "h-limites-worktrees-budget" },
  { nom: "Missing checkout records (days)", pli: "limites", ecran: "limites-worktrees", ancre: "h-limites-worktrees-etat" },

  // ── Automation ────────────────────────────────────────────────────────
  { nom: "Scheduled jobs", pli: "automation", ancre: "h-automation-taches-planifiees" },
  { nom: "Jobs", pli: "automation", ecran: "taches", ancre: "h-taches-jobs" },
  { nom: "New job", pli: "automation", ecran: "taches", ancre: "h-taches-nouvelle-tache" },
  { nom: "Goals & reminders", pli: "automation", ancre: "h-automation-objectifs-et-rappels" },
  { nom: "Goal", pli: "automation", ecran: "objectifs", ancre: "h-objectifs-goal" },
  { nom: "New goal", pli: "automation", ecran: "objectifs", ancre: "h-objectifs-nouveau" },
  { nom: "Turn limit", pli: "automation", ecran: "objectifs", ancre: "h-objectifs-limite" },
  { nom: "Reminders", pli: "automation", ecran: "objectifs", ancre: "h-objectifs-rappels" },
  { nom: "New reminder", pli: "automation", ecran: "objectifs", ancre: "h-objectifs-nouveau-rappel" },
  { nom: "Every", pli: "automation", ecran: "objectifs", ancre: "h-objectifs-cadence" },
  { nom: "Stop after", pli: "automation", ecran: "objectifs", ancre: "h-objectifs-arret-fois" },
  { nom: "Stop when", pli: "automation", ecran: "objectifs", ancre: "h-objectifs-arret-quand" },
  { nom: "Time zone", pli: "automation", ancre: "h-automation-fuseau-horaire" },

  // ── Profiles ──────────────────────────────────────────────────────────
  { nom: "Agent profiles", pli: "profiles", ancre: "h-profiles-autres-hermes" },
  { nom: "Profiles", pli: "profiles", ecran: "autres-hermes", ancre: "h-profils-liste" },
  { nom: "New profile", pli: "profiles", ecran: "autres-hermes", ancre: "h-profils-nouveau" },
  { nom: "Import & export", pli: "profiles", ancre: "h-profiles-emporter-ou-restaurer" },
  { nom: "Profile archive", pli: "profiles", ecran: "emporter", ancre: "h-emporter-archive" },
  { nom: "Restore an archive", pli: "profiles", ecran: "emporter", ancre: "h-emporter-restaurer" },
  { nom: "Codex CLI", pli: "profiles", ecran: "emporter", ancre: "h-emporter-codex" },
  { nom: "Claude Code", pli: "profiles", ecran: "emporter", ancre: "h-emporter-claude" },

  // ── Engine ────────────────────────────────────────────────────────────
  { nom: "Engine version", pli: "engine", ancre: "h-engine-version-du-moteur" },
  { nom: "Engine update", pli: "engine", ancre: "h-engine-mise-a-jour-du-moteur" },
  { nom: "Engine connection", pli: "engine", ancre: "h-engine-connexion-au-moteur" },
  { nom: "Engine steps", pli: "engine", ancre: "h-engine-etapes-du-moteur" },
  { nom: "Update Hermes", pli: "engine", ecran: "maj-moteur", ancre: "h-maj-moteur-update" },
  { nom: "Check again", pli: "engine", ecran: "maj-moteur", ancre: "h-maj-moteur-verifier" },
  { nom: "What's new in 1.0.8", pli: "engine", ecran: "maj-moteur", ancre: "h-maj-moteur-notes" },
  { nom: "Full list (+23)", pli: "engine", ecran: "maj-moteur", ancre: "h-maj-moteur-liste" },
  { nom: "View on GitHub", pli: "engine", ecran: "maj-moteur", ancre: "h-maj-moteur-github" },
  { nom: "Address", pli: "engine", ecran: "connexion", ancre: "h-connexion-adresse" },
  { nom: "Engine address", pli: "engine", ecran: "connexion", ancre: "h-connexion-url" },
  { nom: "Access code", pli: "engine", ecran: "connexion", ancre: "h-connexion-code" },
  { nom: "Connect this gateway", pli: "engine", ecran: "connexion", ancre: "h-connexion-relier" },
  { nom: "History", pli: "engine", ecran: "etapes", ancre: "h-etapes-historique" },
  { nom: "Diagnostic", pli: "engine", ecran: "etapes", ancre: "h-etapes-diagnostic" },
];
