// Registre des réglages — source de vérité unique (cf. FORK.md §6).
// Deux espaces de noms : « hermes » (agent amont) et « fork » (cette interface).
// Portée client  : localStorage préfixé « hermes-ui: ».
// Portée serveur : table SQLite `settings` du mini-service (settings:get/set).
//
// Règle d'or : toute fonctionnalité déclare ses réglages ICI dès sa création ;
// jamais de localStorage ad hoc dispersé dans les composants. La future page de
// paramètres se contentera de rendre ces deux registres en deux sections.

export type SettingScope = "client" | "server";

// ── Application immédiate (page de paramètres, FORK.md §7.4) ────────────
// `writeClientSetting()` émet cet événement sur `window` après chaque écriture
// réussie ; les consommateurs (page, sidebar, composer, hook de chat)
// s'y abonnent pour s'appliquer sans rechargement.
export const SETTINGS_CHANGED_EVENT = "hermes-ui:settings-changed";

export interface SettingsChangedDetail {
  key: string;
  value: unknown;
}

/** Écoute les changements de réglages client (retour : fonction de nettoyage). */
export function onSettingsChanged(
  cb: (detail: SettingsChangedDetail) => void
): () => void {
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<SettingsChangedDetail>).detail;
    if (detail) cb(detail);
  };
  window.addEventListener(SETTINGS_CHANGED_EVENT, handler);
  return () => window.removeEventListener(SETTINGS_CHANGED_EVENT, handler);
}

export interface SettingDef {
  /** Clé complète "<namespace>.<clef>" — le préfixe définit l'appartenance. */
  key: string;
  type: "string" | "number" | "boolean" | "enum";
  default: unknown;
  /** Libellé FR (future page de paramètres). */
  label: string;
  description?: string;
  scope: SettingScope;
  /** Regroupement dans la future page (« Projets », « Interface »…). */
  category: string;
  /** Valeurs admises pour type "enum". */
  options?: string[];
  requiresRestart?: boolean;
  /** Anciennes clés localStorage migrées automatiquement vers key. */
  legacyKeys?: string[];
}

// ── Réglages de l'agent Hermes (amont) ─────────────────────────────────
export const HERMES_SETTINGS: SettingDef[] = [
  {
    key: "hermes.model",
    type: "string",
    default: null,
    label: "Chat model",
    description: "Model used for new chat turns.",
    scope: "client",
    category: "Hermes agent",
    legacyKeys: ["hermes.selectedModel"],
  },
  {
    key: "hermes.models.favorites",
    type: "string",
    default: "[]",
    label: "Favorite models",
    description: "Model IDs pinned at the top of the picker (JSON).",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.reasoning.effort",
    type: "string",
    default: "medium",
    label: "Reasoning effort",
    description:
      "Raw value from the provider's scale (safely ignored if unsupported).",
    scope: "client",
    category: "Hermes agent",
  },
  // ── Mode expert (F-22) — température, plafond de sortie, graine ────
  {
    key: "hermes.expert.temperature",
    type: "number",
    default: null,
    label: "Temperature",
    description:
      "Per-turn setting between 0 (deterministic) and 1 (creative) — the provider " +
      "rejects values beyond that. Empty = the provider's default.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.expert.maxTokens",
    type: "number",
    default: null,
    label: "Max response tokens",
    description:
      "Cuts the response above this cap (1 to 8192 tokens). Empty = no cap.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.expert.seed",
    type: "number",
    default: null,
    label: "Seed",
    description:
      "Reproducibility of sampling (32-bit integer). Empty = random.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.permissions.mode",
    type: "enum",
    options: ["ask", "auto"],
    default: "ask",
    label: "Action permissions",
    description:
      "Ask: every sensitive command asks for confirmation. " +
      "Auto: automatic approval — reset to \"Ask\" each session.",
    scope: "client",
    category: "Hermes agent",
  },
  // ── Conversations longues (v2.4) : résumé automatique avant le tour ──
  {
    key: "hermes.compaction.auto",
    type: "boolean",
    default: false,
    label: "Automatic compression",
    description:
      "When the conversation nears the context window limit, Hermes " +
      "compresses it and continues — nothing gets cut off.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.compaction.threshold",
    type: "number",
    default: 80,
    label: "Compression threshold",
    description:
      "Triggers compression at this context window usage level (50 to 95%). " +
      "Higher values let conversations run longer before compression, at a " +
      "higher cost per message.",
    scope: "client",
    category: "Hermes agent",
  },
  // ── Clés internes du hook — au registre pour être réellement persistées ──
  // Correctif v2.4 : ces clés étaient écrites via writeClientSetting, qui
  // ignore silencieusement les clés hors registre — la persistance documentée
  // ne fonctionnait pas (réglages perdus au rechargement). Aucune ligne
  // d'interface ne les liste (pannes du volet hardcoded, cf. GeneralPane).
  // Lot 5 (audit) : hermes.compare.models est sorti du registre — plus
  // aucune lecture/écriture dans src/ (la paire A/B vit désormais côté
  // service), elle n'était plus qu'une entrée morte.
  {
    key: "hermes.tools.web",
    type: "boolean",
    default: false,
    label: "Per-turn web search",
    description:
      "The Composer's \"Web\" toggle — Tavily/Exa results are injected " +
      "into the turn's context (internal, F-09/F-12).",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.profiles.applied",
    type: "string",
    default: null,
    label: "Applied profile",
    description: "ID of the last profile applied in one click (internal, v2.4).",
    scope: "client",
    category: "Hermes agent",
  },
  // ── Modes du compositeur (F-30) — réglages PAR DÉFAUT, applicables aux
  // nouvelles conversations ; chaque conversation garde son propre mode et
  // ses modèles (conversations.mode côté service). La consigne éditable des
  // modes vit CÔTÉ SERVICE (clé hermes.modes.prompts de la table settings —
  // lisons par settings:get/set dans la section « Modes de chat »).
  {
    key: "hermes.modes.defaultMode",
    type: "enum",
    options: ["chat", "plan", "code", "compare", "debate", "council", "auto"],
    default: "chat",
    label: "Mode for new conversations",
    description:
      "The mode a new conversation starts in — Chat for a plain conversation.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.modes.debateRounds",
    type: "number",
    default: 3,
    label: "Debate rounds",
    description: "3 to 10 — the counter stops here, as in the picker menu.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.modes.councilMembers",
    type: "number",
    default: 3,
    label: "Council members",
    description: "2 to 5 — anonymized A, B, C… in the conversation.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.modes.autoRetries",
    type: "number",
    default: 2,
    label: "Auto retries",
    description: "0 to 3 — on failure, fix the real cause, never a workaround.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.modes.autoDebate",
    type: "boolean",
    default: true,
    label: "Preliminary debate",
    description: "Framing before acting — can be turned off for obvious tasks.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.modes.showFlow",
    type: "boolean",
    default: true,
    label: "Steps in the conversation",
    description:
      "Debate rounds, council members and auto steps show in the conversation, above the response.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.modes.showModels",
    type: "boolean",
    default: true,
    label: "Models in the steps",
    description:
      "Each voice shows its model; when off, models are only visible in \"Who's working\".",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.modes.voices",
    type: "string",
    default: "{}",
    label: "Default voice models",
    description:
      "One model per voice (advisors, members, steps, columns A/B) — JSON; internal, edited in the Chat modes section.",
    scope: "client",
    category: "Hermes agent",
  },
  {
    key: "hermes.modes.models",
    type: "string",
    default: "{}",
    label: "Default mode models",
    description:
      "One model per mode (Chat, Plan, Code) — JSON; internal, edited in the Chat modes section.",
    scope: "client",
    category: "Hermes agent",
  },
];

// ── Réglages propres au fork ───────────────────────────────────────────
export const FORK_SETTINGS: SettingDef[] = [
  {
    key: "fork.ui.sidebar.width",
    type: "number",
    default: 19,
    label: "Sidebar width",
    description: "Percentage of the screen width (12 to 34).",
    scope: "client",
    category: "General",
    legacyKeys: ["hermes.sidebarSize"],
  },
  {
    key: "fork.sidebar.hidden",
    type: "boolean",
    default: false,
    label: "Sidebar hidden (desktop)",
    description:
      "F-61: the sidebar is hidden — the panel icon in the header " +
      "brings it back. Does not apply to the mobile sidebar.",
    scope: "client",
    category: "General",
  },
  {
    key: "fork.projects.sort",
    type: "enum",
    options: ["updated", "created", "title"],
    default: "updated",
    label: "Project sort order",
    description: "Order of conversations inside a project.",
    scope: "client",
    category: "Projects",
  },
  {
    key: "fork.context.gauge",
    type: "boolean",
    default: true,
    label: "Context gauge",
    description: "The ring in the Composer — context window usage (k and %).",
    scope: "client",
    category: "General",
  },
  {
    key: "fork.ui.showReasoning",
    type: "boolean",
    default: true,
    label: "Show reasoning",
    description:
      "Shows the model's reasoning above each response " +
      "(turns already shown follow the setting).",
    scope: "client",
    category: "General",
  },
  {
    key: "fork.notify.sound",
    type: "boolean",
    default: true,
    label: "End-of-response sound",
    description:
      "Plays a short beep when a response ends and Hermes Web is in " +
      "the background (lib/notify.ts).",
    scope: "client",
    category: "General",
  },
  {
    key: "fork.notify.flash",
    type: "boolean",
    default: true,
    label: "Flash the tab title when a response ends",
    description:
      "Flashes the tab title when a response ends and Hermes Web is in " +
      "the background (lib/notify.ts).",
    scope: "client",
    category: "General",
  },
  {
    key: "fork.agent.update.autoCheck",
    type: "boolean",
    default: true,
    label: "Check for Hermes engine updates",
    description:
      "Probes the Hermes engine version (hermes --version) and the latest " +
      "published release at startup, then every 6 hours — the System tab " +
      "reports it without having to open it.",
    scope: "server",
    category: "System",
  },
  {
    key: "hermes.conversations.defaultProject",
    type: "string",
    default: "",
    label: "Folder for first conversations",
    description:
      "ID of the folder where the first conversation is filed — " +
      "server side (settings:get/set); until a folder is chosen, " +
      "the very first conversation can't be created. Empty = to be set.",
    scope: "server",
    category: "Projects",
  },
];

const PREFIX = "hermes-ui:";
const REGISTRY = new Map<string, SettingDef>(
  [...HERMES_SETTINGS, ...FORK_SETTINGS].map((d) => [d.key, d])
);

export function getSettingDef(key: string): SettingDef | undefined {
  return REGISTRY.get(key);
}

function readRaw(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parse(def: SettingDef, raw: string): unknown {
  switch (def.type) {
    case "number": {
      const n = Number(raw);
      return Number.isFinite(n) ? n : def.default;
    }
    case "boolean":
      return raw === "true";
    case "enum":
      return def.options?.includes(raw) ? raw : def.default;
    default:
      return raw;
  }
}

/** Lit un réglage client (valeur du registre si absent ou invalide).
 *  `undefined` quand la clé n'est pas déclarée au registre (ou hors portée
 *  client) : le type le DIT (revue M-10) — une clé fautive ne se déguise plus
 *  en valeur typée, l'appelant choisit son repli. */
export function readClientSetting<T = unknown>(key: string): T | undefined {
  const def = REGISTRY.get(key);
  if (!def || def.scope !== "client") return undefined;
  const raw =
    readRaw(PREFIX + key) ??
    (def.legacyKeys ?? []).reduce<string | null>(
      (acc, k) => acc ?? readRaw(k),
      null
    );
  return (raw === null ? def.default : parse(def, raw)) as T;
}

/** Valeur lue ou repli explicite : la branche `??` vit ICI, pas chez chaque
 *  appelant (cliquet crapper des hooks), et le repli est obligatoire — une
 *  régression de type ne peut pas se glisser en silence. */
export function ouDefaut<T>(valeur: T | null | undefined, defaut: T): T {
  return valeur ?? defaut;
}

/** Écrit un réglage client (silencieusement ignoré si hors registre ou
 *  invalide). Lot audit 2026-11-21 : retourne `false` si l'écriture a été
 *  ignorée (hors registre, valeur invalide, localStorage indisponible —
 *  quota, navigation privée) : l'appelant peut signaler l'échec au lieu
 *  d'un clic mort sans feedback. */
export function writeClientSetting(key: string, value: unknown): boolean {
  const def = REGISTRY.get(key);
  if (!def || def.scope !== "client") return false;
  let stored: string;
  switch (def.type) {
    case "number": {
      const n = Number(value);
      if (!Number.isFinite(n)) return false;
      stored = String(n);
      break;
    }
    case "boolean":
      stored = value ? "true" : "false";
      break;
    case "enum": {
      const v = String(value);
      if (!def.options?.includes(v)) return false;
      stored = v;
      break;
    }
    default:
      stored = String(value ?? "");
  }
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(PREFIX + key, stored);
    // Nettoyage des anciennes clés une fois migrées
    for (const k of def.legacyKeys ?? []) window.localStorage.removeItem(k);
  } catch {
    /* stockage indisponible */
    return false;
  }
  // Application immédiate (page de paramètres, FORK.md §7.4).
  window.dispatchEvent(
    new CustomEvent<SettingsChangedDetail>(SETTINGS_CHANGED_EVENT, {
      detail: { key, value: parse(def, stored) },
    })
  );
  return true;
}

/** Efface un réglage client : la clé redevient absente (retour au défaut
 *  du registre à la relecture). Sans ceci, « vider » un champ numérique
 *  persisterait 0 — Number(null) — au lieu de le retirer (bug F-22). */
export function deleteClientSetting(key: string): void {
  const def = REGISTRY.get(key);
  if (!def || def.scope !== "client") return;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PREFIX + key);
    // Nettoyage des anciennes clés une fois migrées
    for (const k of def.legacyKeys ?? []) window.localStorage.removeItem(k);
  } catch {
    /* stockage indisponible */
    return;
  }
  // Même bus d'application immédiate, avec null = valeur par défaut.
  window.dispatchEvent(
    new CustomEvent<SettingsChangedDetail>(SETTINGS_CHANGED_EVENT, {
      detail: { key, value: null },
    })
  );
}
