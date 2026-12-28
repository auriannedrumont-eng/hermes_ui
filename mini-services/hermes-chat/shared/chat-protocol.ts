// Protocole fil Hermes — source unique front ↔ back (découpage 2026-11,
// FORK.md §60 « déduplication »). Les interfaces du socket.io vivaient en
// double (src/lib/chat-types.ts ↔ mini-services/hermes-chat/types.ts) et
// avaient divergé : le service ÉMETTAIT engineProviders / gatewayTokenSet /
// memoryChars sans les déclarer, ModelsResult.defaultModel était `string`
// côté back alors que le fallback catalogue peut ne rien fixer. Ce module
// est le référentiel : les deux côtés ré-exportent, et une divergence y
// sera visible dans UN fichier au lieu de deux silencieuses.
//
// RÈGLES :
//  - aucune import React/lucide/icône ici (contraint bun ET next) ;
//  - tout champ ajouté au fil doit l'être ICI d'abord, puis ré-émis ;
//  - champ optionnel (?) = le service peut ne pas l'envoyer (compat
//    ascendante : anciens clients, nouveaux services).

// ── Artefacts : fichiers générés par l'agent, objets de première classe ──

export type ArtifactKind =
  | "html"
  | "code"
  | "markdown"
  | "csv"
  | "json"
  | "svg"
  | "image"
  | "pdf";

export type ArtifactStatus =
  | "generating" // écrit en cours (stream du source)
  | "rendering" // aperçu en cours de rendu (Chrome)
  | "ready" // source final + aperçu (si applicable) disponibles
  | "error"; // rendu en échec (le source reste consultable)

/** Artefact d'une conversation — une version d'un fichier généré. */
export interface Artifact {
  /** Identifiant de CETTE version (une ligne = une version). */
  id: string;
  /** Identité stable dans la conversation : nom de fichier normalisé. */
  key: string;
  conversationId: string;
  /** Message qui a produit cette version. */
  messageId: string;
  /** Message où la carte est ancrée (première version du fichier). */
  anchorMessageId: string;
  version: number;
  kind: ArtifactKind;
  /** Nom de fichier affiché / téléchargé. */
  name: string;
  /** Langage pour kind=code (js, ts, python…). */
  language?: string;
  mime: string;
  /** Taille de la source en octets. */
  size: number;
  status: ArtifactStatus;
  /** Étape en cours, affichée sur la carte (« Rendu de l'aperçu (Chrome)… »). */
  statusLabel?: string;
  error?: string;
  /** Aperçu textuel court (3 lignes) pour les kinds sans vignette. */
  preview?: string;
  /** Téléchargement de la source (attachment). */
  url: string;
  /** Source brute (inline, pour le panneau). */
  rawUrl: string;
  /** Vue « nouvel onglet » (HTML rendu derrière un bac à sable CSP). */
  viewUrl?: string;
  /** Vignette PNG (rendu plein page pour le HTML). */
  thumbnailUrl?: string;
  /** Export PDF vectoriel (HTML rendu par Chrome). */
  pdfUrl?: string;
  pdfSize?: number;
  /** Moteur de rendu, pour le badge de confiance (« chrome-headless-shell »). */
  renderedBy?: string;
  // Versionnage fichiers (F-26) — couche humaine du journal
  /** Étiquette humaine (double-clic dans le journal des versions). */
  label?: string;
  /** Version épinglée : jamais purgée par le quota FIFO. */
  pinned?: boolean;
  /** Numéro de la version restaurée (marqueur ↩ dans le journal). */
  restoredFrom?: number;
  createdAt: string;
}

// ── Modes du compositeur (F-30) : identifiants + config d'une conversation ──
// Les libellés/icônes d'affichage vivent côté front (lib/modes.ts), les
// consignes/prompts côté service (modes.ts) : ici, l'IDENTITÉ partagée.

export type ConversationMode =
  | "chat"
  | "plan"
  | "code"
  | "compare"
  | "debate"
  | "council"
  | "auto";

export const CONVERSATION_MODES: ConversationMode[] = [
  "chat",
  "plan",
  "code",
  "compare",
  "debate",
  "council",
  "auto",
];

/** Valeur inconnue → chat (jamais d'écran cassé, jamais de tour refusé). */
export function resolveMode(value: unknown): ConversationMode {
  return CONVERSATION_MODES.includes(value as ConversationMode)
    ? (value as ConversationMode)
    : "chat";
}

// ── Config d'une conversation (JSON conversations.mode_config) ─────────

export interface ModeConfig {
  /** Débat : tours par conversation (3–10). */
  rounds?: number;
  /** Conseil : membres par conversation (2–5). */
  members?: number;
  /** Auto : reprises après échec (0–3). */
  retries?: number;
  /** Auto : débat préalable de cadrage (désactivable pour les tâches évidentes). */
  autoDebate?: boolean;
  /** Débat : les voix d'un MÊME tour partent ensemble (voient les tours
   *  précédents, pas celles de leur tour) — ~3× plus rapide, activé par
   *  défaut (F-57). */
  debateParallel?: boolean;
  /** Modèle par voix — null/absent = modèle de la conversation. */
  voices?: Record<string, Record<string, string | null>>;
  /** F-30b : modèle du mode (chat/plan/code) — l'assignment du mode remplace
   *  le modèle de la conversation (aligné avec src/lib/modes.ts et
   *  mini-services/hermes-chat/modes.ts, qui le déclaraient seuls). */
  model?: Record<string, string | null>;
}

// ── Rôles et pièces jointes ─────────────────────────────────────────────

export type Role = "user" | "assistant";

export type AttachmentKind = "image" | "audio" | "video" | "pdf" | "file";

/** Pièce jointe d'un message (vue fil, déjà persistée côté service). */
export interface Attachment {
  id: string;
  name: string;
  mime: string;
  size: number; // octets
  kind: AttachmentKind;
  /** Chemin servi par le mini-service : /uploads/<id>.<ext> */
  url: string;
  /** Transcription automatique (fichiers audio, via ASR). */
  transcript?: string;
}

// ── Messages et conversations ────────────────────────────────────────────

/** Événement d'outil pendant un tour (vue fil). */
export interface ToolEvent {
  name: string;
  status: "running" | "done" | "error";
  /** Détail : arguments/résultat compressés pour l'affichage. */
  detail?: string;
  at: string;
}

/** Page consultée par l'agent pendant un tour (Browsing agent, FORK §7.8) —
 *  extraite des trames d'outils (browse-sources.ts), jamais devinée.
 *  `title` absent = l'interface affiche l'hôte de l'URL. */
export interface BrowseHit {
  tool: string;
  url: string;
  title?: string;
  snippet?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: Role;
  content: string;
  reasoning?: string;
  toolEvents?: ToolEvent[];
  attachments?: Attachment[];
  model?: string;
  createdAt: string;
  /** Cartes d'artefacts ancrées sur ce message (dernière version de chaque clé). */
  artifacts?: Artifact[];
  /** Réponse interrompue par l'utilisateur (bouton Stop) — partiel conservé. */
  stopped?: boolean;
  // ── Comparaison de modèles (F-17) — réponse de la variante a ou b ──
  /** Variante du tour de comparaison (absent = message hors comparaison). */
  variant?: "a" | "b";
  // ── Jetons & coût (F-21) — rempli quand l'API du fournisseur le renvoie ──
  /** Jetons consommés par le tour (réels si fournis par l'API). */
  usage?: { input?: number; output?: number; cost?: number };
  /** Origine des sources : « pool » = pré-recherche Tavily/Exa du bouton
   *  Web (numérotées, citées [n] par le modèle) ; « tools » = pages
   *  réellement consultées par l'agent (trames d'outils du tour gateway).
   *  Le fil nomme la rangée en conséquence. */
  sourcesOrigin?: "pool" | "tools";
  // ── Recherche web (F-12) — sources citées par ce tour ──
  /** Résultats injectés dans le contexte du tour, affichés cliquables. */
  sources?: WebSource[];
  // ── Versions de réponse (F-14) — régénérer conserve l'ancienne ──
  /** Présent uniquement si ce message a plusieurs versions (navigation ‹ n/m ›). */
  versions?: { group: string; index: number; count: number };
  // ── Modes du compositeur (F-30) — déroulé + étiquette du mode ──
  /** Étiquette du mode sur la réponse finale (« Verdict · Débat — 3 tours »). */
  modeTag?: string;
  /** Déroulé du tour multi-voix, affiché dans la conversation au-dessus de la réponse. */
  modeFlow?: ModeFlowRow[];
  // ── Commandes du moteur (26/12) — bloc hors dialogue ──
  /** Marque d'un bloc qui n'est PAS une réponse du modèle : « command » =
   *  sortie d'une commande « /… » que le moteur a exécutée lui-même.
   *  Absent = message ordinaire. */
  kind?: "command";
}

/** Conversation du fil (métadonnées de la liste). */
export interface ConversationMeta {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  preview: string;
  /** Conversation épinglée en haut de la liste. */
  pinned?: boolean;
  /** Projet de rangement (null = « Sans projet »). */
  projectId?: string | null;
  /** ((127)) Dossier de la conversation : choisi à la création hors projet,
   *  hérité du dossier du disque du projet sinon. null = aucun dossier. */
  diskPath?: string | null;
  // ── Modes du compositeur (F-30) — le service fait foi, relu à chaque envoi ──
  /** Mode de la conversation (chat par défaut — valeur inconnue retombe sur chat). */
  mode?: ConversationMode;
  /** Débat : tours (3–10), null = défaut du client. */
  modeRounds?: number | null;
  /** JSON des voix → modèles + membres/reprises/autoDebate (par conversation). */
  modeConfig?: ModeConfig | null;
}

/** Ligne du déroulé multi-voix (F-30). */
export interface ModeFlowRow {
  /** Identifiant stable de la ligne dans le déroulé. */
  id: string;
  /** Libellé affiché (« Tour 1 · Sceptique », « Membre A », « Plan »…). */
  label: string;
  /** Détail : rôle de la voix en cours, extrait de la réponse une fois terminée. */
  detail: string;
  /** Modèle court de la voix (absent = modèle de la conversation). */
  model?: string;
  status: "pending" | "running" | "done" | "error";
}

/** Projet de rangement des conversations (sidebar). */
export interface Project {
  id: string;
  name: string;
  /** Ordre d'affichage dans la sidebar (croissant). */
  position: number;
  createdAt: string;
  updatedAt: string;
  /** F-59 : projet parent (« dossiers », un seul niveau) — null = racine. */
  parentId?: string | null;
  /** F-59 (J5) : dossier du disque lié (informatif, jamais lu) — null = non lié. */
  diskPath?: string | null;
  /** F-60 : dossier archivé (section « Archives » repliée) — false = actif. */
  archived?: boolean;
}

/** Résultat de recherche dans les messages (recherche de la sidebar). */
export interface SearchHit {
  conversationId: string;
  conversationTitle: string;
  messageId: string;
  role: Role;
  excerpt: string;
  createdAt: string;
}

/** Source web citée par un tour avec recherche web (F-09/F-12). */
export interface WebSource {
  /** Rang de citation, 1-based (le modèle cite sous la forme [n]). */
  n: number;
  title: string;
  url: string;
  snippet: string;
}

// ── Moteur Hermes (v0.4.0) : carte du volet Système ─────────────────────
// Types du fil moteur — vivaient en miroir à la main dans la carte client
// (agent-motor-card.tsx) et dans agent-motor.ts (audit v3, B-4) : ils sont
// déplacés ICI, référentiel unique. agent-motor.ts les ré-exporte (ses
// consommateurs internes ne changent pas) ; la carte cliente les importe
// via src/lib/chat-types.ts. Le module agent-motor.ts (node:child_process)
// reste non importable côté client — c'est précisément pour ça que les
// TYPES vivent ici et pas là-bas.

/** Dernière release publiée du moteur Hermes (GitHub public). */
export interface AgentRelease {
  tag: string;
  name: string | null;
  /** Notes de version (markdown brut, tronquées pour le fil). */
  notes: string;
  url: string | null;
  publishedAt: string | null;
  /** Vrai si les notes mentionnent un point de contact de l'interface
   *  (gateway, protocole, API). Alerte honnête — pas une promesse. */
  touchesInterface: boolean;
}

/** Contrôle des sens (agent:check-request) : l'interface vérifie SES
 *  points de contact avec le moteur — elle ne juge pas Hermes, elle
 *  constate qu'elle arrive toujours à lui parler. */
export interface MotorControl {
  at: string;
  ok: boolean;
  liaison: "ok" | "echec";
  modeles: "ok" | "echec";
  versionLue: string | null;
  detail: string;
}

/** Opération en cours sur le moteur (maj / retour) — null au repos. */
export type MotorOp = { kind: "update" | "rollback"; startedAt: string } | null;

/** État du moteur (agent:motor-state / agent:motor-changed). */
export interface MotorState {
  installed: string | null;
  release: AgentRelease | null;
  checkedAt: string | null;
  error: string | null;
  op: MotorOp;
  lastControl: MotorControl | null;
  /** Filet de sécurité : version d'avant la dernière maj (retour arrière). */
  previousVersion: string | null;
  agentDir: string | null;
  gatewayUrl: string | null;
  /** Refonte (69), loi 2 « un échec = cause » : quand la gateway est lancée
   *  mais muette, la cause lue dans SON journal (dernière ligne parlante —
   *  ModuleNotFoundError, port refusé…) — null sinon. */
  gatewayCause: string | null;
}

/** Carnet de bord du moteur (fork.agent.journal — liste bornée, 100). */
export interface MotorJournalEntry {
  id: string;
  at: string;
  type: "version" | "maj" | "controle" | "retour";
  label: string;
  version?: string | null;
  resultat: "ok" | "echec" | "info";
  detail?: string;
}

// ── Hello : statut réel du service (carte honnête) ──────────────────────

export type GatewayMode = "gateway" | "local";

/** Hello du service : la carte de statut ne simule rien — chaque champ
 *  reflète une sonde réelle (v2.4). Champ optionnel = le service peut ne
 *  pas l'envoyer : l'écran affiche alors « inconnu », jamais « ok » faux. */
// ── Système (v0.3.0) : carte Mise à jour du volet Système ────────────────

/** Réponse de system:update-check — même forme que l'état `update` du
 *  hello et de l'événement system:update-state (v0.3.3 : le service
 *  vérifie de lui-même au démarrage puis toutes les 6 h). */
export interface UpdateCheckResult {
  /** Révision git installée (7 caractères, null sans .git). */
  installed: string | null;
  /** Révision distante QUAND une version plus récente existe (null =
 *  à jour ou inconnu — voir error). */
  available: string | null;
  /** Date de la dernière vérification aboutie (ISO). */
  checkedAt?: string | null;
  /** Cause d'échec honnête (dépôt injoignable…) — null sinon. */
  error?: string | null;
}

export interface ServerHello {
  app: string;
  version: string;
  mode: GatewayMode;
  model: string;
  gatewayUrl: string | null;
  /** F-02 : true = une URL de gateway est RÉGLÉE dans l'interface (le
   *  champ et le bouton « Débrancher » s'affichent en fonction d'elle) ;
   *  false/null = défaut automatique — rien de configuré à débrancher. */
  gatewayConfigured?: boolean;
  /** Jeton de gateway enregistré côté service (booléen, jamais la valeur). */
  gatewayTokenSet?: boolean;
  /** Fournisseurs LLM actionnables (clé active ou keyless) — la carte de
   *  statut de la sidebar s'appuie dessus pour un état honnête. v2.4. */
  engineProviders?: string[] | null;
  /** Taille des instructions système (estimation honnête de la jauge). */
  systemPromptChars?: number | null;
  /** Révision git du dépôt déployé (null = installation sans git). v2.4. */
  appRevision?: string | null;
  /** Binaire chrome-headless-shell présent ou absent (sonde réelle). v2.4. */
  chromeHeadless?: "present" | "absent";
  /** Mémoire active en caractères (0 = désactivée) — F-18. */
  memoryChars?: number | null;
  /** v0.3.3 : état de mise à jour vérifié par le service (démarrage + 6 h).
   *  update.available non null → une nouvelle version existe sur GitHub :
   *  le front badge l'onglet Système et l'engrenage, même volet fermé. */
  update?: UpdateCheckResult | null;
}

// ── Modèles ─────────────────────────────────────────────────────────────

/** Modèle du catalogue/service (option du sélecteur). */
export interface ModelOption {
  id: string;
  label: string;
  provider: string;
  description?: string;
  badge?: string;
  /** Échelle d'effort portée par le modèle (repli générique off·low·medium·high·max). */
  efforts?: string[];
  /** Libellé de l'échelle (ex. « Nous Portal », « OpenAI »). */
  effortLabel?: string;
  /** Fenêtre de contexte en tokens (absente = 128k estimé). */
  contextWindow?: number;
  /** Fournisseur « chats IA web » (pilotes navigateur) — pas un modèle du moteur. */
  webchat?: boolean;
  /** false = site non vérifié (verifie=false) : INDISPONIBLE, affiché comme tel. */
  available?: boolean;
}

/** Résultat de models:list — defaultModel null si le catalogue n'en fixe
 *  pas (le compositeur retombe alors sur le premier modèle de la liste). */
export interface ModelsResult {
  models: ModelOption[];
  defaultModel: string | null;
  source: "gateway" | "catalogue" | "providers";
}

// ── État de compaction (conversation longue) ───────────────────────────

/** État de compaction d'une conversation (résumé conservé en tête). */
export interface CompactInfo {
  /** Date de la compaction (ISO). */
  at: string;
  /** Dernier message couvert par le résumé (les suivants partent en clair). */
  untilMessageId: string;
  /** Taille du résumé en caractères (comptage de la jauge). */
  summaryChars: number;
  /** Nombre de messages résumés. */
  summarizedCount: number;
}

// ── Fournisseurs & clés (vue masquée — le secret ne sort JAMAIS) ────────

export type ProviderKind = "llm" | "service";
/** Stratégie de choix de la prochaine clé (pools d'identifiants moteur). */
export type ProviderStrategy = "fill_first" | "round_robin" | "least_used";
export type KeyStatus = "untested" | "ok" | "error" | "exhausted";

export interface ProviderKeyView {
  id: string;
  label: string;
  masked: string;
  status: KeyStatus;
  statusLabel?: string | null;
  lastTestedAt?: string | null;
}

export interface ProviderView {
  id: string;
  name: string;
  kind: ProviderKind;
  strategy: ProviderStrategy;
  baseUrl?: string | null;
  /** Fournisseur local sans clé (Ollama) — la carte l'explique. */
  keyless?: boolean;
  keys: ProviderKeyView[];
  /** Modèles que le MOTEUR sert réellement pour ce fournisseur (0 = aucun). */
  modelCount?: number;
  /** « app » = porte-clés de l'application ; « engine » = déjà fourni au
   *  moteur (clé de son .env, ou point d'accès qu'il porte sans nous). */
  origin?: "app" | "engine";
  /** Point d'accès créé chez le moteur (providers.<id>). */
  engineId?: string | null;
  /** Variable du .env du moteur qui porte la clé active. */
  engineVar?: string | null;
}

/** Entrée du catalogue des fournisseurs connus (sélecteur d'ajout, v2.5).
 *  `name` est la valeur canonique à renvoyer telle quelle à providers:add. */
export interface ProviderCatalogEntry {
  name: string;
  /** Libellé court du sélecteur (p. ex. « z.ai — GLM Coding Plan (abonnement) »). */
  label: string;
  /** Description sous le sélecteur. */
  tagline: string;
  kind: ProviderKind;
  /** Adresse d'appel par défaut (null pour les services testés par requête). */
  defaultBaseUrl: string | null;
  /** Fournisseur local sans clé (Ollama). */
  keyless: boolean;
}

// ── Extensions (v2.6 : Outils & extensions) : dépôts importés + serveurs MCP ──

export type ExtensionKind = "repo" | "mcp";

/** Commit GitHub tel qu'affiché dans « Dernières modifications ». */
export interface ExtensionCommit {
  sha: string;
  message: string;
  author: string;
  date: string;
}

export interface ExtensionView {
  id: string;
  name: string;
  kind: ExtensionKind;
  description?: string | null;
  /** « owner/repo » pour un dépôt ; adresse ou commande pour un serveur. */
  source?: string | null;
  /** Canal de suivi des mises à jour (repo uniquement). */
  channel?: string | null;
  /** Référence figée (commit) — null = suivi du canal. */
  commit?: string | null;
  /** Version installée (tag/commit court). */
  version?: string | null;
  pinned: boolean;
  enabled: boolean;
  /** État réellement chargé par le service (false = au prochain redémarrage). */
  applied: boolean;
  /** Version/commit détecté par « Vérifier » (null = à jour). */
  updateAvailable?: string | null;
  lastCheckedAt?: string | null;
}

// ── Skills (panneau réel, lot 3 : DESIGN-EPURE §33) — lus et écrits chez le moteur ──
// Le moteur est seul à charger les skills : tout vient de ses routes HTTP
// (GET /api/skills…), jamais d'une copie locale au service.

/** D'où vient un skill, tel que le moteur le classe (hub > bundled > external > agent) :
 *  importé du catalogue, fourni avec Hermes, monté d'un dossier externe, ou créé ici. */
export type SkillProvenance = "hub" | "bundled" | "external" | "agent";

/** Un skill du profil (GET /api/skills) — la liste de `skills:list` et de `skills:changed`. */
export interface SkillView {
  /** Nom que le moteur accepte dans tous les gestes — la clé d'un skill. */
  name: string;
  /** Ce qu'il fait (la description de son SKILL.md). */
  description: string;
  /** Son sujet (la catégorie de son dossier) ; chaîne vide = sans sujet. */
  category: string;
  provenance: SkillProvenance;
  /** Activé : le moteur le charge dans chaque nouvelle session. */
  enabled: boolean;
  /** Verrouillé contre les modifications de l'AGENT — celles de l'utilisateur restent libres. */
  locked: boolean;
  /** Utilisations, consultations et modifications comptées par le moteur (0 = jamais).
   *  Ses routes ne rendent AUCUNE date : « dernière utilisation » n'a pas de source. */
  usage: number;
}

/** Réponse de `skills:content` — le texte d'un skill et l'endroit où il vit. */
export interface SkillContent {
  name: string;
  /** Le SKILL.md tel qu'il est enregistré. */
  content: string;
  /** Chemin du SKILL.md sur le disque (le dossier s'en déduit). */
  path: string;
}

/** Une source du catalogue (Skills Hub), telle que le moteur la configure. */
export interface SkillHubSource {
  id: string;
  label: string;
  /** Absent = rien à signaler ; false = injoignable (l'index), true = disponible. */
  available?: boolean;
  /** GitHub : limite de requêtes atteinte. */
  rateLimited?: boolean;
  /** false = cette source se lit par l'index (la chercher seule ne sert à rien). */
  searchable: boolean;
}

/** Un skill du catalogue (à la une, ou résultat d'une recherche). */
export interface SkillHubEntry {
  name: string;
  description: string;
  /** Identifiant de sa source (« official », « skills-sh »…). */
  source: string;
  /** À renvoyer tel quel à `skills:install`. */
  identifier: string;
  /** builtin | trusted | community. */
  trustLevel: string;
  repo: string | null;
  tags: string[];
}

/** Un skill importé, selon le verrou du catalogue. */
export interface SkillHubInstalled {
  identifier: string;
  name: string;
  trustLevel: string;
}

/** Réponse de `skills:catalogue` — les sources, les skills à la une, les importés. */
export interface SkillCatalogResult {
  sources: SkillHubSource[];
  /** L'index du moteur répond : ses résultats couvrent plusieurs sources à la fois. */
  indexAvailable: boolean;
  featured: SkillHubEntry[];
  installed: SkillHubInstalled[];
  /** Total de l'index public Hermes (`skill_count` de skills-index.json, lu par le service et
   *  gardé 6 h) — la route du moteur n'en rend aucun. null/absent : l'index n'a pas répondu,
   *  l'écran compte alors les vedettes. */
  total?: number | null;
}

/** Réponse de `skills:recherche`. */
export interface SkillSearchResult {
  results: SkillHubEntry[];
  /** Résultats par source (ceux que l'index a déjà couverts ne cherchent pas seuls). */
  sourceCounts: Record<string, number>;
  /** Sources qui n'ont pas répondu dans le délai du moteur. */
  timedOut: string[];
  installed: SkillHubInstalled[];
}

/** Réponse de `skills:preview` — un skill du catalogue, lu sans l'installer. */
export interface SkillHubPreview {
  name: string;
  description: string;
  source: string;
  identifier: string;
  trustLevel: string;
  repo: string | null;
  tags: string[];
  /** Son SKILL.md. */
  skillMd: string;
  /** Ses fichiers (chemins relatifs). */
  files: string[];
}

/** Réponse de `skills:updates` : les importés dont le moteur a trouvé une mise à jour. */
export interface SkillUpdateRow {
  name: string;
  identifier: string;
  source: string;
}

/** Réponse d'un geste qui passe par une commande du moteur (`skills:install`,
 *  `skills:uninstall`, `skills:update`) : il rend la main tout de suite ; l'issue
 *  arrive par `skills:changed`, dans sa note. */
export interface SkillActionStarted {
  ok: true;
  /** La commande tourne : son issue n'est pas encore connue. */
  enCours: true;
}

/** Diffusion `skills:changed`. Après un geste, la liste est relue : si elle ne
 *  peut pas l'être, `skills` est absent (l'écran garde la sienne) et la note le dit. */
export interface SkillChange {
  skills?: SkillView[];
  /** Ce qu'un geste vient de faire ; null ou absent = rien à dire. */
  note?: string | null;
}

// ── Skills, lot 4 : l'écran (DESIGN-EPURE §34) — les portes que le moteur ouvre en plus ──

/** Réponse de `skills:modifies` : les skills FOURNIS dont la copie d'ici diffère de
 *  l'origine (`hermes skills list-modified --json`, une commande du moteur : 3 à 4 s).
 *  Seuls ceux-là ont « Remettre d'origine ». */
export interface SkillModified {
  modifies: string[];
}

/** La maintenance des skills (le « curator » du moteur), telle qu'il la tient
 *  (GET /api/curator) : ses seuils EFFECTIFS et son dernier passage. */
export interface CuratorState {
  enabled: boolean;
  paused: boolean;
  intervalHours: number | null;
  minIdleHours: number | null;
  staleAfterDays: number | null;
  archiveAfterDays: number | null;
  /** Date du dernier passage (ISO), null = jamais. */
  lastRunAt: string | null;
}

/** Les réglages `skills.*` de la configuration du moteur (GET /api/config, valeurs
 *  effectives : ce qui n'est pas écrit vaut sa valeur par défaut). Écran « Avancé ». */
export interface SkillsSettings {
  ledger: boolean;
  indexDescLimit: number;
  templateVars: boolean;
  inlineShell: boolean;
  inlineShellTimeout: number;
}

/** Les réglages `curator.*` de la configuration du moteur. Écran « Maintenance ». */
export interface CuratorSettings {
  enabled: boolean;
  intervalHours: number;
  staleAfterDays: number;
  archiveAfterDays: number;
  backupEnabled: boolean;
}

/** Réponse de `skills:reglages` : les deux bloces, lus chez le moteur ; absents quand
 *  il ne les rend pas. */
export interface SkillSettingsView {
  skills?: SkillsSettings;
  curator?: CuratorSettings;
}

/** Ce que `skills:reglages-set` écrit : UN bloc, les seules clés changées. Le service
 *  ne laisse passer que les clés connues de ce bloc (table du service). */
export interface SkillSettingsPatch {
  section: "skills" | "curator";
  valeurs: Partial<SkillsSettings & CuratorSettings>;
}

// ── Réglages de l'agent Hermes, tenus par le moteur (chantier 3 lot 1 — DESIGN-EPURE §81) ──
// Rien ne vit dans le service : chaque forme est LUE chez le moteur, chaque
// geste écrit une clé par sa porte officielle (engine-hermes.ts). Aucune clé,
// aucune adresse ne remonte au fil : les lignes gardent leur nom et leur modèle.

/** Une tâche auxiliaire du moteur (titre, compression, vision…) et le modèle
 *  qui la sert : `provider` « auto » et `model` vide = le modèle de la conversation. */
export interface TacheAuxiliaire {
  task: string;
  provider: string;
  model: string;
}

/** Réponse de `hermes:auxiliaires` : les tâches, dans l'ordre du moteur, et son modèle principal. */
export interface ModelesAuxiliaires {
  taches: TacheAuxiliaire[];
  principal: { provider: string; model: string };
}

/** Les subagents du moteur (`delegation.*`), tels qu'il les tient, défauts compris. */
export interface Delegation {
  /** Modèle des agents ; vide = celui de la conversation. */
  model: string;
  provider: string;
  maxConcurrentChildren: number;
  maxSpawnDepth: number;
  /** Secondes ; 0 = sans limite. */
  childTimeoutSeconds: number;
  subagentAutoApprove: boolean;
}

/** Les clés de délégation qu'un geste peut écrire, avec leur forme. */
export type PatchDelegation = Partial<
  Pick<
    Delegation,
    | "model"
    | "provider"
    | "maxConcurrentChildren"
    | "maxSpawnDepth"
    | "childTimeoutSeconds"
    | "subagentAutoApprove"
  >
>;

/** Un modèle de repli : essayé quand le modèle principal est épuisé. */
export interface ModeleRepli {
  provider: string;
  model: string;
  /** La ligne porte sa propre adresse et sa clé : elle reste entière, l'écran ne la réécrit pas. */
  personnalise: boolean;
}

/** Ce que `hermes:repli-set` fait entrer ou sortir de la liste — l'un des deux. */
export interface PatchRepli {
  ajouter?: { provider: string; model: string };
  retirer?: { provider: string; model: string };
}


// ── Comptes (connecteurs hébergés — maison « Comptes » de Providers, 285+) ──
// Tout vient de la gateway du moteur (méthodes `connectors.*`, owner account),
// qui relaie le portail Nous : rien n'est tenu par le service ni par l'écran.

/** Un connecteur du catalogue public (`connectors.catalog`) — 61 au 17/12. */
export interface ConnecteurCatalogue {
  slug: string;
  name: string;
  description: string;
  category: string;
  logoUrl: string | null;
}

/** L'état d'un compte connecté, tel que le moteur le classe. */
export type EtatCompte = "pending" | "active" | "failed" | "expired" | "revoked" | "inactive";

/** La ligne d'état d'un connecteur pour le compte (`connectors.list {owner: account}`). */
export interface CompteConnecteur {
  connector: string;
  enabled: boolean;
  connected: boolean;
  status: EtatCompte | null;
  statusReason: string | null;
}

/** Un compte connecté (`connectors.accounts`). */
export interface CompteHote {
  connectionId: string;
  connector: string;
  status: EtatCompte;
  statusReason: string | null;
  label: string;
  alias: string | null;
  active: boolean;
  disabled: boolean;
}

/** Une cible d'une opération de connexion : son état, et le lien à ouvrir
 *  (`connectUrl` — lien d'autorisation, jamais un secret). */
export interface CompteCible {
  name: string;
  state: string;
  resolved: boolean;
  detail: string | null;
  instructions: string | null;
  connectUrl: string | null;
  alias: string | null;
  connectionId: string | null;
}

/** Une opération de connexion (`connectors.connect` / `operation.status`). */
export interface CompteConnexion {
  opId: string;
  seq: number;
  settled: boolean;
  targets: CompteCible[];
}

// ── Bornes des modes (miroir obligatoire : saisie UI ↔ revalidation) ────
// Le front affiche et borne la saisie, le service revalide : les bornes
// vivent ICI pour ne jamais diverger (une valeur est acceptée par l'écran
// puis rejetée par le tour = bug silencieux).

export const DEBATE_ROUNDS_MIN = 3;
export const DEBATE_ROUNDS_MAX = 10;
export const COUNCIL_MEMBERS_MIN = 2;
export const COUNCIL_MEMBERS_MAX = 5;
export const AUTO_RETRIES_MIN = 0;
export const AUTO_RETRIES_MAX = 3;
export const MAX_MODE_PROMPT_CHARS = 4_000;

/** Clé du registre (client ET serveur) de la taille des voix. */
export const VOICE_CHARS_KEY = "hermes.modes.voiceChars";
export const VOICE_CHARS_MIN = 500;
export const VOICE_CHARS_MAX = 8000;
export const VOICE_CHARS_DEFAULT = 2000;

// ── Échelle d'effort générique (affichée quand le modèle n'en déclare pas) ──

export const GENERIC_EFFORTS = ["off", "low", "medium", "high", "max"];

// ── Présentation (libellés FR, octets) — mêmes règles des deux côtés ────

/** Libellé humain du type d'artefact (carte, panneau, export). */
export function artifactKindLabel(kind: ArtifactKind): string {
  switch (kind) {
    case "html":
      return "Page HTML";
    case "code":
      return "Code";
    case "markdown":
      return "Markdown";
    case "csv":
      return "CSV";
    case "json":
      return "JSON";
    case "svg":
      return "SVG";
    case "image":
      return "Image";
    case "pdf":
      return "PDF";
  }
  return kind;
}

/** Octets en o / Ko / Mo (même logique côté service : formatBytes). */
export function formatArtifactBytes(n: number): string {
  if (n < 1024) return `${n} o`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} Ko`;
  return `${(n / 1024 / 1024).toFixed(1)} Mo`;
}

// ── Stockage (v0.3.0) : page Stockage, inventaire et mutations ──────────

/** Fenêtre d'annulation des suppressions (spec §4.5). */
export const STORAGE_UNDO_MS = 7_000;

/** Canonicité du « nettoyable » (spec §5.2) : dépassée ET non épinglée.
 *  Même formule côté front (libellés) et côté back (nettoyage).
 *  `pinned` tolère la forme SQL (0/1) ET la forme protocole (booléen). */
export function isStorageCleanable(
  e: { pinned: number | boolean; version: number },
  maxVersion: number
): boolean {
  return !e.pinned && e.version < maxVersion;
}

/** Entrée d'inventaire de la page Stockage (une version d'un document). */
export interface StorageEntry {
  /** Identifiant de la ligne d'artefact (une version précise). */
  id: string;
  conversationId: string;
  conversationTitle: string;
  projectId: string | null;
  projectName: string;
  key: string;
  kind: string;
  name: string;
  version: number;
  size: number;
  pinned: boolean;
  createdAt: string;
}

/** Réponse de storage:list. */
export interface StorageListResult {
  entries: StorageEntry[];
}

/** Réponse OK d'une mutation (deleteVersion / cleanProject). */
export interface StorageMutationResult {
  ok: true;
  /** Nombre de lignes réellement supprimées. */
  removed: number;
  /** Octets réellement libérés — MESURE, jamais estimation (§5.3). */
  bytesFreed: number;
  /** Jeton d'annulation valable STORAGE_UNDO_MS (annulé au retour).
   *  Revue P1-P7 : null quand il n'y avait RIEN à supprimer
   *  (cleanProject sans aucune ligne condamnée). */
  undoToken: string | null;
}

/** Réponse OK de storage:undo. */
export interface StorageUndoResult {
  ok: true;
  /** Nombre de lignes restaurées. */
  restored: number;
}

/** Refus d'une mutation : code machine + message humain. */
export interface StorageMutationError {
  ok: false;
  /** 409 épinglée · 404 absente · 410 fenêtre expirée. */
  code: "pinned" | "notfound" | "gone";
  error: string;
}

