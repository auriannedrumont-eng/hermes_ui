// Tour assistant : moteur d'exécution — extrait d'index.ts (découpage
// 2026-11, cf. FORK.md §10). Contient runAssistantTurn, les registres des
// tours en vol (running, liveTurns, liveResync), les helpers de mode
// (comparaison A/B, orchestrateur, webchat) et la lecture/invalidation de
// la compaction. Dépendances passées par createTurnRunner : ce module ne
// fait aucun câblage réseau.
import type { Server } from "socket.io";
import type { Store } from "./store";
import { toHttpBase, type HermesConnector } from "./hermes-connector";
import { ensureConversationMotorLink, motorSessionIdFor } from "./motor-rest";
import { runWebSearch, webSearchSection, type WebSource } from "./web-search";
import { sourcesDuTour } from "./browse-sources";
import type { BrowseHit } from "./shared/chat-protocol";
import { modelLabel, DEFAULT_MODEL_ID } from "./models";
import {
  MODE_LABELS,
  modeModel,
  modeModelProvider,
  resolveMode,
  resolveModePrompt,
  resolveVoiceChars,
  modePromptSection,
  voiceModel,
  voiceProvider,
  type ConversationMode,
  type ModeConfig,
} from "./modes";
import { runOrchestratedTurn, type OrchestratorDeps, type OrchestratorPrompts } from "./orchestrator";
import {
  CUSTOM_INSTRUCTIONS_KEY,
  MEMORY_ENABLED_KEY,
  MEMORY_NOTES_KEY,
  composeLocalSystemPrompt,
} from "./prompts";
import { LOCAL_BASE_PROMPT } from "./local-engine";
import {
  isWebchatModel,
  readWebchatConfig,
  readWebchatFile,
  runWebchatTurn,
  webchatModelLabel,
} from "./webchat/engine";
import { trace } from "./trace";
import { ArtifactTracker } from "./artifacts";
import {
  ecrireArtefactsDansDossier,
  sectionDossierConversation,
} from "./conversation-dossier";
import { buildWrittenFileBlocks, normalizeWrittenPath } from "./file-writes";
import { estDialogue, texteCommande } from "./commandes";
import { tourDeCommande, type DepsTourCommande } from "./tour-commande";
import type {
  Artifact,
  Attachment,
  ChatMessage,
  CompactInfo,
  ModeFlowRow,
  ToolEvent,
  TurnSettings,
} from "./types";

export const MAX_HISTORY = 30;

export interface TurnRunnerDeps {
  store: Store;
  connector: HermesConnector;
  io: Server;
  /** Pipeline de rendu d'un artefact HTML (PNG plein page puis PDF). */
  renderHtmlArtifact: (row: import("./store").ArtifactRow) => Promise<void>;
  /** F-26 : quota du journal de versions + purge des fichiers dérivés. */
  enforceVersionQuota: (conversationId: string, keys: Iterable<string>) => void;
  /** Attache les cartes d'artefacts aux messages d'une conversation
   *  (fullHistory : l'appelant a fourni le fil COMPLET — pas de relecture
   *  SQLite, cf. revue 95). */
  attachArtifactCards: (conversationId: string, messages: ChatMessage[], fullHistory?: boolean) => void;
}

// ── Feuilles de runAssistantTurn (audit CRAP 30/11, P3) : les blocs
// d'émission et de liaison deviennent des fonctions de module, corps
// VERBATIM (idiome varianteSeule remplacé en passant) ; le corps du tour ne
// garde que l'orchestration.

/** Idiome `...(variant ? { variant } : {})` répété à chaque événement du tour. */
const varianteSeule = (v?: "a" | "b") => (v ? { variant: v } : {});

/** Émetteur des cartes d'outils du tour — corrélation par nom (24/11). */
function creerEmetteurOutil(ctx: {
  toolEvents: ToolEvent[];
  io: Server;
  conversationId: string;
  messageId: string;
  variant?: "a" | "b";
  liveSync: (patch?: {
    status?: string;
    toolEvents?: ToolEvent[];
    modeFlow?: import("./types").ModeFlowRow[];
  }) => void;
}) {
  const { toolEvents, io, conversationId, messageId, variant, liveSync } = ctx;
  return (event: {
    name: string;
    status: "running" | "done" | "error";
    detail?: string;
  }) => {
    // Corrélation par nom (24/11) : un done/error ferme la carte « running »
    // du MÊME outil au lieu d'en pousser une nouvelle — sinon le filet de
    // clôture créait une carte de plus et le spinner orphelin restait.
    if (event.status !== "running") {
      for (let i = toolEvents.length - 1; i >= 0; i--) {
        const prev = toolEvents[i];
        if (prev.name === event.name && prev.status === "running") {
          toolEvents[i] = { ...prev, status: event.status, detail: event.detail ?? prev.detail };
          io.emit("stream:tool", {
            conversationId,
            messageId,
            event: toolEvents[i],
            ...(varianteSeule(variant)),
          });
          liveSync({ toolEvents: [...toolEvents] });
          return;
        }
      }
    }
    const toolEvent: ToolEvent = { ...event, at: new Date().toISOString() };
    toolEvents.push(toolEvent);
    io.emit("stream:tool", {
      conversationId,
      messageId,
      event: toolEvent,
      ...(varianteSeule(variant)),
    });
    liveSync({ toolEvents: [...toolEvents] });
  };
}

/** Liaison de la conversation à une session moteur (bascule sessions
 *  natives, 75) — le tour gateway tente le chemin REST et replie sur le
 *  WebSocket ; retourne null sans jamais bloquer. */
async function resoudreSessionMoteur(
  connector: HermesConnector,
  store: Store,
  conversationId: string,
  signal: AbortSignal
): Promise<string | null> {
      const motorSessionId =
        connector.mode === "gateway" && connector.gatewayUrl
          ? (await connector.hasRestContract())
            ? await ensureConversationMotorLink(
                store,
                toHttpBase(connector.gatewayUrl),
                connector.gatewayToken,
                conversationId,
                // Le prompt de conversation gateway (même expression que le
                // tour) : posé à la création de la session, renvoyé à jour
                // dans le body de chaque tour REST (system_message).
                store.getConversationPrompt(conversationId)?.content ?? null,
                signal,
              )
            // Bascule sessions natives, chemin WS (94, corrigé par C5) : sans
            // contrat REST, l'id déterministe part quand même au tour — il
            // est la CLÉ de la session wire de la conversation : premier tour
            // → session.create (rend l'id durable stored_session_id), tours
            // suivants → session réutilisée sur le canal persistant (chaude),
            // reconnexion → session.resume par stored_session_id. Vérifié sur
            // le moteur réel : le champ request_id de session.create est IGNORÉ
            // par le build actuel — l'ancienne lecture (même session dérivée
            // du triplet profil/principal/request_id) n'était validée que par
            // la fausse gateway, la mémoire WS passait à travers.
            : motorSessionIdFor(conversationId)
          : null;
      return motorSessionId;
}

/** Instructions système du chemin gateway (contexte réel F-11/F-18/F-19 +
 *  consigne du mode F-30) : join filtré, ou null si tout est vide. */
function systemPromptGateway(gatewayCtx: string | null, modeSection: string): string | null {
                const withMode = gatewayCtx || modeSection
                  ? [gatewayCtx ?? "", modeSection].filter(Boolean).join("\n\n")
                  : null;
                return withMode || null;
}

export function createTurnRunner({
  store,
  connector,
  io,
  renderHtmlArtifact,
  enforceVersionQuota,
  attachArtifactCards,
}: TurnRunnerDeps) {
const running = new Map<string, AbortController>();

/** Une des clés de tour de cette conversation est-elle active ? */
function isRunning(conversationId: string): boolean {
  return (
    running.has(conversationId) ||
    running.has(`${conversationId}:a`) ||
    running.has(`${conversationId}:b`)
  );
}

/** Interrompt TOUS les tours de la conversation (simple, a et b). */
function abortRunning(conversationId: string): void {
  running.get(conversationId)?.abort();
  running.get(`${conversationId}:a`)?.abort();
  running.get(`${conversationId}:b`)?.abort();
}

/** Interrompt TOUS les tours en vol, toutes conversations confondues.
 *  Loi « jamais bloqué » (2026-11-22) : avant une relance (mise à jour,
 *  redémarrage demandé), le lanceur dépose le drapeau d'arrêt propre —
 *  le service clôt alors chaque tour EN VOL (partiel persisté + événement
 *  terminal stream:done/stream:error) au lieu de mourir dans l'œuf et de
 *  laisser l'écran du client collé sur « Envoi… » sans fin. */
function abortAllRunning(): void {
  for (const controller of running.values()) controller.abort();
}

/** Un tour quelconque est-il en vol (toutes conversations confondues) ?
 *  Loi « le diagnostic dit le présent » (2026-11-22) : la phrase « un tour
 *  en vol restera sans réponse » n'est tracée à la déconnexion que si c'est
 *  VRAI — l'ancien message sortait à CHAQUE déconnexion et faisait passer
 *  une simple coupure pour une réponse perdue (diagnostic du 2026-11-22). */
function hasLiveTurns(): boolean {
  return running.size > 0 || liveTurns.size > 0;
}


// Tours en vol pour la RÉ-ATTACHE : quand le client quitte une conversation
// dont le tour continue puis y revient, son état de stream local est perdu
// (stream:start ne se reproduira pas, deltas sans entrée ignorés) et le
// message assistant n'est pas encore persisté — il ne l'est qu'à la clôture
// du tour. conversations:open renvoie donc ces tours avec leur contenu
// accumulé : le client re-sème son état de stream SANS trou, les deltas
// suivants s'y raccordent (contenu au retour = préfixe exact du final).
interface LiveTurnWire {
  conversationId: string;
  messageId: string;
  /** Variante de comparaison (F-17) — absent = tour simple. */
  variant?: "a" | "b";
  content: string;
  reasoning: string;
  status: string | null;
  toolEvents: ToolEvent[];
  /** Browsing agent (§7.8) : pages consultées — la ré-attache les retrouve. */
  browse?: BrowseHit[];
  /** F-30 : déroulé multi-voix en vol (débat/conseil/auto) — liste complète
   *  des lignes à chaque émission (le client remplace son état en bloc). */
  modeFlow?: import("./types").ModeFlowRow[];
}
const liveTurns = new Map<string, LiveTurnWire>();

// Réalignement de la position d'émission : après un re-semis client, les
// deltas suivants ne doivent porter que la croissance postérieure au
// snapshot (sinon la queue coalescée non encore émise serait dupliquée —
// elle est déjà dans le contenu re-semé).
const liveResync = new Map<string, () => void>();

/** Instantané des tours en vol de cette conversation (simple + variantes
 *  a/b) : contenu accumulé copié, puis position d'émission alignée sur ce
 *  contenu — les deltas suivants raccordent le client sans trou ni doublon. */
function liveTurnsOf(conversationId: string): LiveTurnWire[] {
  const snapshot: LiveTurnWire[] = [];
  for (const k of [conversationId, `${conversationId}:a`, `${conversationId}:b`]) {
    const t = liveTurns.get(k);
    if (!t) continue;
    snapshot.push({
      ...t,
      toolEvents: [...t.toolEvents],
      ...(t.modeFlow ? { modeFlow: [...t.modeFlow] } : {}),
    });
    liveResync.get(k)?.();
  }
  return snapshot;
}

/** Charge compare valide : exactement 2 ids distincts non vides. */
function validCompareIds(raw: unknown): [string, string] | null {
  if (!Array.isArray(raw) || raw.length !== 2) return null;
  const [a, b] = raw;
  if (typeof a !== "string" || typeof b !== "string" || !a || !b || a === b) return null;
  return [a, b];
}

function titleFrom(text: string, attachments?: Attachment[]): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean) return clean.length > 48 ? `${clean.slice(0, 48)}…` : clean;
  const first = attachments?.[0];
  if (first) return first.name.slice(0, 48);
  return "Nouvelle conversation";
}

/** Instructions complètes du tour (moteur local) : base + F-18 (si active) + F-19 + F-11. */
function localSystemPrompt(conversationId: string): string {
  const base = composeLocalSystemPrompt({
    base: LOCAL_BASE_PROMPT,
    memoryNotes: store.getSettingBool(MEMORY_ENABLED_KEY, true)
      ? store.getSetting(MEMORY_NOTES_KEY)
      : null,
    customInstructions: store.getSetting(CUSTOM_INSTRUCTIONS_KEY),
    conversationPrompt: store.getConversationPrompt(conversationId)?.content ?? null,
  });
  // ((127)) Dossier de la conversation — même consigne que le chemin gateway.
  const dossier = sectionDossierConversation(store.getConversationDiskPath(conversationId));
  return dossier ? `${base}\n\n${dossier}` : base;
}

/** Contexte transmis à l'agent RÉEL (gateway) — tout sauf le prompt de base
 *  local (la gateway garde ses instructions propres). Le contrat fermé
 *  prompt.submit n'a PAS de champ prompt système : ces sections partent dans
 *  le TEXTE du tour (bloc en tête posé par hermes-connector) ou dans le
 *  system_message du chemin REST sessions natives. Y compris la mémoire F-18
 *  (si active) et les instructions F-19 — avant ce chantier, elles étaient
 *  construites puis JETÉES sur le chemin WS : l'agent n'en voyait rien.
 *  Libellés de sections identiques à composeLocalSystemPrompt ; recomposé à
 *  chaque envoi. */
function gatewayContextSection(conversationId: string): string | null {
  const sections: string[] = [];
  const memory = store.getSettingBool(MEMORY_ENABLED_KEY, true)
    ? (store.getSetting(MEMORY_NOTES_KEY) ?? "").trim()
    : "";
  if (memory) {
    sections.push(
      `Mémoire de l'utilisateur (ce qu'Hermes retient des échanges) :\n${memory}`
    );
  }
  const custom = (store.getSetting(CUSTOM_INSTRUCTIONS_KEY) ?? "").trim();
  if (custom) {
    sections.push(`Instructions personnalisées de l'utilisateur :\n${custom}`);
  }
  const conv = (store.getConversationPrompt(conversationId)?.content ?? "").trim();
  if (conv) {
    sections.push(`Prompt système de cette conversation :\n${conv}`);
  }
  // ((127)) Dossier de la conversation : le moteur y écrit ses fichiers.
  const dossier = sectionDossierConversation(store.getConversationDiskPath(conversationId));
  if (dossier) sections.push(dossier);
  return sections.join("\n\n") || null;
}

// ── Modes du compositeur (F-30) — le service fait foi, relu à chaque envoi ──

/** État du mode d'une conversation : mode résolu (inconnu → chat), tours
 *  du débat et config (voix → modèles, membres, reprises). */
function conversationModeState(conversationId: string): {
  mode: ConversationMode;
  rounds: number | null;
  config: ModeConfig | null;
} {
  const state = store.getConversationModeState(conversationId);
  return {
    mode: resolveMode(state.mode),
    rounds: state.rounds,
    config: state.config,
  };
}

/** Section « mode » du systemPrompt (chat/plan/code) — recomposée à chaque
 *  envoi : une consigne modifiée s'applique au prochain message, sans
 *  redémarrage. Retourne "" pour les modes orchestrés (consignes par voix).
 */
function modeSystemPromptSection(
  conversationId: string,
  modeState: { mode: ConversationMode; rounds: number | null; config: ModeConfig | null },
): string {
  const mode = modeState.mode;
  if (mode === "debate" || mode === "council" || mode === "auto") return ""; // orchestrateur
  const key = `${mode}.main`;
  const text = resolveModePrompt(store, key);
  if (!text) return "";
  return modePromptSection(MODE_LABELS[mode], text);
}

/** Résout les consignes des voix d'un mode orchestré au moment du tour
 *  (placeholders {angle} {tours} {membres} {reprises} remplacés ici). */
function resolveOrchestratorPrompts(
  mode: ConversationMode,
  rounds: number | null,
  config: ModeConfig | null,
): OrchestratorPrompts {
  const varsBase = {
    tours: Math.round(rounds ?? 3),
    membres: Math.round(config?.members ?? 3),
  };
  if (mode === "debate") {
    return {
      // {angle} reste intact ici : remplacé par l'orchestrateur, voix par voix
      conseiller:
        resolveModePrompt(store, "debate.conseiller", varsBase) ?? "",
      juge: resolveModePrompt(store, "debate.juge", varsBase) ?? "",
    };
  }
  if (mode === "council") {
    return {
      membre: resolveModePrompt(store, "council.membre") ?? "",
      president:
        resolveModePrompt(store, "council.president", varsBase) ?? "",
    };
  }
  return {
    debat: resolveModePrompt(store, "auto.debat") ?? "",
    plan: resolveModePrompt(store, "auto.plan") ?? "",
    code: resolveModePrompt(store, "auto.code") ?? "",
    test: resolveModePrompt(store, "auto.test") ?? "",
    // {reprises} reste intact : remplacé par l'orchestrateur à chaque reprise
    reprise: resolveModePrompt(store, "auto.reprise") ?? "",
  };
}

/** Paire A/B du mode Comparer : voix de la config par conversation,
 *  repli catalogue (A = flagship, B = défaut). Le mécanisme interne
 *  (deux tours parallèles, variantes a|b) ne change pas.
 *  C-08 : les DEUX côtés doivent toujours être DISTINCTS — l'ancien
 *  repli `[a ?? DEFAULT, b ?? (a ? "hermes-4-405b" : "hermes-4-70b")]`
 *  renvoyait ["hermes-4-70b", "hermes-4-70b"] quand aucune voix n'était
 *  configurée : « comparer » un modèle avec lui-même n'a aucun sens. */
function comparePairFromMode(modeState: {
  config: ModeConfig | null;
}): [string, string] {
  const a = voiceModel("compare", modeState.config, "a");
  const b = voiceModel("compare", modeState.config, "b");
  if (a && b && a !== b) return [a, b];
  if (a && b === a) return [a, DEFAULT_MODEL_ID === a ? "hermes-4-405b" : DEFAULT_MODEL_ID];
  // A sans B (ou rien) : B prend le flagship s'il est libre, sinon le défaut —
  // toujours différent de A.
  const fallbackB =
    a === "hermes-4-405b" || !a ? "hermes-4-405b" : "hermes-4-405b" === a ? "hermes-4-70b" : "hermes-4-405b";
  const chosenA = a ?? DEFAULT_MODEL_ID;
  return [chosenA, chosenA === fallbackB ? "hermes-4-70b" : fallbackB];
}

/** Modèle ET fournisseur du tour, chacun avec SA ligne : une variante de
 *  comparaison suit la voix A/B, un mode sans voix suit son modèle propre,
 *  sinon c'est la ligne du fil. Une paire modèle×fournisseur incohérente est
 *  refusée par le moteur : on ne mélange jamais deux lignes. */
function modeleEtLigneDuTour(
  modeState: { mode: ConversationMode; config: ModeConfig | null },
  variant: "a" | "b" | undefined,
  orchestrated: boolean,
  opts: Pick<OptsTour, "modelId" | "modelProvider">,
): { modelId: string | null; provider: string | null } {
  if (variant) {
    return {
      modelId: opts.modelId ?? null,
      provider: opts.modelProvider ?? voiceProvider("compare", modeState.config, variant),
    };
  }
  if (!orchestrated) {
    const modeModelId = modeModel(modeState.config, modeState.mode);
    if (modeModelId) {
      return {
        modelId: modeModelId,
        provider: modeModelProvider(modeState.config, modeState.mode),
      };
    }
  }
  return { modelId: opts.modelId ?? null, provider: opts.modelProvider ?? null };
}

/** Blocs ``` file réinjectés pour les fichiers produits par un tour webchat
 *  (le site a posé ses artefacts) — le suivi d'artefacts existant les
 *  transforme en cartes versionnées (une carte par fichier, aperçu et
 *  journal inclus). */
function webchatFileBlocks(
  files: { name: string; bytes: number; path: string }[] | undefined,
): string {
  if (!files?.length) return "";
  const wcConfig = readWebchatConfig(store);
  let extra = "";
  for (const f of files) {
    const fileContent = readWebchatFile(f.path, f.name, wcConfig.outDir);
    if (fileContent !== null) {
      const ext = f.name.includes(".") ? f.name.split(".").pop()! : "txt";
      extra += `\n\n\`\`\`${ext} file="${f.name}"\n${fileContent}\n\`\`\``;
    }
  }
  return extra;
}

/** Dépendances de l'orchestrateur : un tour de voix passe par le connecteur
 *  (gateway ou pool de clés) SANS streamer vers le chat — capture silencieuse.
 *  F-30b : une voix peut aussi tourner sur un chat IA web (webchat:<site>)
 *  — le pilote navigateur du site prend le relais ; pas de streaming, la
 *  réponse arrive en un bloc, les statuts du pilote sont affichés honnêtement.
 *  La file du pilote sérialise les voix webchat (un seul navigateur). */
const orchestratorDeps: OrchestratorDeps = {
  runVoiceTurn: async (req, cb) => {
    if (req.modelId && isWebchatModel(req.modelId)) {
      const wc = await runWebchatTurn({
        modelId: req.modelId,
        // Pas de systemPrompt chez un site web : la consigne de la voix est
        // prépendée au message (l'ordre de lecture reste le bon).
        prompt: req.systemPrompt
          ? `${req.systemPrompt}\n\n${req.content}`
          : req.content,
        store,
        cb: { signal: cb.signal, onStatus: (status) => cb.onStatus?.(status) },
      });
      return {
        content: wc.content + webchatFileBlocks(wc.files),
        reasoning: "",
        model: wc.model,
      };
    }
    return connector.runTurn(
      {
        content: req.content,
        history: req.history,
        modelId: req.modelId,
        modelProvider: req.modelProvider ?? null,
        model: req.modelId ? modelLabel(req.modelId) : null,
        attachments: req.attachments,
        settings: req.settings,
        systemPrompt: req.systemPrompt,
      },
      {
        signal: cb.signal,
        onDelta: (delta) => cb.onDelta?.(delta),
        onReasoning: () => {},
        onStatus: (status) => cb.onStatus?.(status),
        onToolEvent: () => {},
      },
    );
  },
};

// ── Compaction : résumé conservé en tête de session ────────────────────
// Stocké dans la table settings (aucune migration SQLite) sous la clé
// `compact:<conversationId>` — l'affichage de la conversation reste intact,
// seul ce qui part au modèle change (résumé + messages postérieurs).

function compactKey(conversationId: string): string {
  return `compact:${conversationId}`;
}

/** D-02.4 : invalide le résumé de compaction si un message COUVERT par le
 *  résumé est édité ou supprimé — sinon le tour suivant envoyait le résumé
 *  PUIS de nouveau, en clair, les messages déjà résumés (jusqu'à
 *  untilMessageId introuvable → untilIdx = -1 → tout le fil partait en
 *  double contexte). L'invalidation est honnête : la conversation repart
 *  en contexte complet, la prochaine compaction la re-résumera. */
function invalidateCompactIfNeeded(conversationId: string, removedIds: string[]): void {
  const compact = readCompact(conversationId);
  if (!compact) return;
  if (removedIds.includes(compact.untilMessageId)) {
    store.setSetting(compactKey(conversationId), "");
  }
}

function readCompact(conversationId: string): (CompactInfo & { summary: string }) | null {
  const raw = store.getSetting(compactKey(conversationId));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.summary === "string" &&
      typeof parsed.untilMessageId === "string" &&
      typeof parsed.at === "string"
    ) {
      return {
        summary: parsed.summary,
        at: parsed.at,
        untilMessageId: parsed.untilMessageId,
        summaryChars: parsed.summary.length,
        summarizedCount: typeof parsed.summarizedCount === "number" ? parsed.summarizedCount : 0,
      };
    }
  } catch {
    /* réglage illisible : ignoré */
  }
  return null;
}

/** Vue « wire » de la compaction pour le client (sans le résumé lui-même). */
function compactInfoWire(conversationId: string): CompactInfo | null {
  const c = readCompact(conversationId);
  if (!c) return null;
  const { summary: _s, ...info } = c;
  return info;
}


// ── Étapes de runAssistantTurn extraites (audit CRAP 2026-11, vague 4) ──
// Corps VERBATIM — seules les frontières changent : les closures de stream
// (liveSync, emitTool, onDelta…) et les accumulateurs (contentAcc,
// reasoningAcc, lastEmit, lastSent) restent dans runAssistantTurn et sont
// passés explicitement aux helpers. store/io/quota/cartes aussi.

type TurnStageDeps = Pick<
  TurnRunnerDeps,
  "store" | "io" | "attachArtifactCards" | "enforceVersionQuota"
>;

type TurnVersionOpts = {
  /** F-14 : groupe de version — ce tour est une NOUVELLE version de la
   *  réponse qu'il remplace (l'ancienne est conservée, inactive). */
  versionGroup?: string;
  /** Lot audit passe 2 : version affichée AVANT la régénération (capturée
   *  par supersedeTrailingAssistant). En cas d'arrêt/échec à vide, c'est
   *  CETTE version qui revient au fil — restoreLatestVersion réactivait
   *  sinon toujours la plus récente (v2) même si l'utilisateur naviguait
   *  ‹ 1/2 ›. */
  versionRestore?: { group: string; id: string } | null;
};

/** Fusionne les messages consécutifs de même rôle (alternance stricte,
 *  94) : contenus joints par \n\n — l'API LLM refuse les historiques qui
 *  empilent deux messages de même rôle (HTTP 400). */
function fuseRoles(
  rows: { role: "user" | "assistant"; content: string }[]
): { role: "user" | "assistant"; content: string }[] {
  const out: { role: "user" | "assistant"; content: string }[] = [];
  for (const row of rows) {
    const prev = out[out.length - 1];
    if (prev && prev.role === row.role) prev.content = `${prev.content}\n\n${row.content}`;
    else out.push({ role: row.role, content: row.content });
  }
  return out;
}

/** Construit l'historique du tour (étape extraite de runAssistantTurn,
 *  vague 4 — corps verbatim) : fil lu en base, filtre de variante (F-17),
 *  coupe au dernier message utilisateur, résumé de compaction en tête
 *  (v2.4), plafond MAX_HISTORY, fusion des rôles consécutifs (94). */
function buildTurnHistory(
  conversationId: string,
  variant: "a" | "b" | undefined,
  store: Store,
): { role: "user" | "assistant"; content: string }[] {
  // (26/12, commandes) : les blocs « Commande » ne sont pas du dialogue.
  const all = store.getMessages(conversationId).filter(estDialogue);
  // F-17 : en comparaison, chaque modèle revoit le fil comme un dialogue
  // bilatéral — ses propres réponses, pas celles de l'autre variante.
  const existing = variant
    ? all.filter((m) => m.role === "user" || !m.variant || m.variant === variant)
    : all;
  let lastUserIdx = -1;
  for (let i = existing.length - 1; i >= 0; i--) {
    if (existing[i].role === "user") {
      lastUserIdx = i;
      break;
    }
  }
  const cut = lastUserIdx >= 0 ? lastUserIdx : existing.length;
  // Alternance stricte des rôles (94) : la construction ci-dessous peut
  // empiler deux messages de même rôle — le résumé de compaction (un
  // `user`) suivi du premier message postérieur (souvent `user` aussi),
  // un tour échoué sans partiel, une suppression de message assistant,
  // un échec d'une variante en comparaison. L'API LLM refuse ces
  // historiques (HTTP 400). La fusion des consécutifs (contenus joints
  // par \n\n) répare les trois cas d'un seul geste, sans déplacer le
  // résumé (le déplacer dans systemPrompt le perdrait en gateway, dont
  // le contrat WS ne transmet pas de prompt système).
  let history: { role: "user" | "assistant"; content: string }[];
  const compact = readCompact(conversationId);
  if (compact) {
    const untilIdx = existing.findIndex((m) => m.id === compact.untilMessageId);
    const after = existing.slice(untilIdx >= 0 ? untilIdx + 1 : 0, cut);
    // Le résumé est TOUJOURS en tête (c'est le contrat de la compaction :
    // un contexte résumé permanent) — le plafond ne coupe que les messages
    // postérieurs. L'ancien slice(-MAX_HISTORY) sur le tout éliminait le
    // résumé dès le 30e message postérieur, vidant la session de son
    // contexte sans avertissement.
    history = fuseRoles([
      {
        role: "user" as const,
        content:
          `[Résumé des ${compact.summarizedCount} premiers messages de cette conversation — compaction du ${new Date(compact.at).toLocaleString("fr-FR")}]

${compact.summary}`,
      },
      ...after
        .slice(-(MAX_HISTORY - 1))
        .map((m: ChatMessage) => ({ role: m.role, content: m.content })),
    ]);
  } else {
    history = fuseRoles(existing
      .slice(0, cut)
      .slice(-MAX_HISTORY)
      .map((m: ChatMessage) => ({ role: m.role, content: m.content })));
  }
  return history;
}

/** Étape recherche web du tour (F-09/F-12) — corps verbatim de
 *  runAssistantTurn (vague 4). Best effort : un échec n'annule jamais le
 *  tour, l'événement outil l'affiche honnêtement dans la bulle (et le
 *  modèle répond sans contexte). Renvoie les sources à joindre au tour. */
/** Sources du tour et leur origine (Browsing agent §7.8) : le pool (bouton
 *  Web) garde la priorité sur les pages consultées par l'agent — ses sources
 *  sont numérotées et citées [n] par le modèle ; sans aucune page, aucune
 *  source (jamais d'invention). */
function sourcesEtOrigine(
  pool: WebSource[] | undefined,
  pages: BrowseHit[]
): { sources: WebSource[] | undefined; origin: "pool" | "tools" | undefined } {
  if (pool?.length) return { sources: pool, origin: "pool" };
  const duTour = sourcesDuTour(pages);
  return duTour.length ? { sources: duTour, origin: "tools" } : { sources: pool, origin: undefined };
}

async function runWebSearchStage(
  opts: { webSearch?: boolean; content: string },
  connector: HermesConnector,
  emitTool: (event: {
    name: string;
    status: "running" | "done" | "error";
    detail?: string;
  }) => void,
  store: Store,
): Promise<WebSource[] | undefined> {
  let webSources: WebSource[] | undefined;
  if (opts.webSearch) {
    if (connector.mode === "gateway") {
      emitTool({
        name: "Recherche web",
        status: "done",
        detail: "gérée par l'agent Hermes (gateway)",
      });
    } else {
      emitTool({
        name: "Recherche web",
        status: "running",
        detail: opts.content.slice(0, 80),
      });
      const outcome = await runWebSearch(store, opts.content);
      if (outcome.sources?.length) {
        webSources = outcome.sources;
        emitTool({
          name: "Recherche web",
          status: "done",
          detail: `${outcome.sources.length} sources (${outcome.provider})`,
        });
      } else {
        emitTool({
          name: "Recherche web",
          status: "error",
          detail: outcome.error ?? "aucun résultat",
        });
      }
    }
  }
  return webSources;
}

/** F-14 : restaure la version AFFICHÉE avant la régénération (Lot audit
 *  passe 2 — versionRestore.id, repli historique sur la plus récente)
 *  et rediffuse le fil. Bloc partagé par l'arrêt à vide et l'échec du
 *  tour (il était dupliqué deux fois dans runAssistantTurn). */
function restoreDisplayedVersionAndRefresh(
  conversationId: string,
  opts: TurnVersionOpts,
  deps: TurnStageDeps,
) {
  const { store, io, attachArtifactCards } = deps;
  // F-14 : régénération stoppée avant le premier jeton — l'ancienne
  // réponse, passée à version_active = 0 par supersedeTrailingAssistant
  // AVANT le tour, est réactivée au lieu de disparaître définitivement
  // du fil (aucune nouvelle version n'a été insérée).
  if (opts.versionGroup) {
    // Lot audit passe 2 : la version AFFICHÉE avant la régénération
    // (versionRestore.id) redevient active — pas la plus récente du
    // groupe ; repli historique si l'information n'a pas été transmise.
    if (opts.versionRestore?.id && opts.versionRestore.group === opts.versionGroup) {
      store.restoreVersionById(conversationId, opts.versionRestore.id);
    } else {
      store.restoreLatestVersion(conversationId, opts.versionGroup);
    }
    const refreshed = store.getMessages(conversationId);
    attachArtifactCards(conversationId, refreshed, true);
    io.emit("messages:refreshed", { conversationId, messages: refreshed });
  }
}

/** Arrêt avant le premier jeton : rien à conserver, pas de bulle vide —
 *  clôture propre du tour (corps verbatim de runAssistantTurn, vague 4). */
function finishEmptyStoppedTurn({
  deps,
  conversationId,
  messageId,
  variant,
  opts,
  contentAcc,
  reasoningAcc,
  toolEvents,
  stopped,
}: {
  deps: TurnStageDeps;
  conversationId: string;
  messageId: string;
  variant?: "a" | "b";
  opts: TurnVersionOpts;
  contentAcc: string;
  reasoningAcc: string;
  toolEvents: ToolEvent[];
  stopped: boolean;
}) {
  const { store, io, attachArtifactCards } = deps;
  restoreDisplayedVersionAndRefresh(conversationId, opts, deps);
  const conversation = store.touchConversation(conversationId) ?? undefined;
  io.emit("stream:done", {
    conversationId,
    messageId,
    conversation,
    stopped: true,
    ...(varianteSeule(variant)),
  });
}

/** Clôture de tour réussi (corps verbatim de runAssistantTurn, vague 4) :
 *  persistance définitive des artefacts + quota (F-26), INSERT de la
 *  réponse assistant, cartes d'artefacts ancrées, événement stream:done. */
function persistDoneTurn({
  deps,
  conversationId,
  messageId,
  variant,
  opts,
  versionIndex,
  result,
  contentAcc,
  reasoningAcc,
  toolEvents,
  usedModel,
  modeTagOut,
  modeFlowOut,
  webSources,
  sourcesOrigin,
  stopped,
  tracker,
}: {
  deps: TurnStageDeps;
  conversationId: string;
  messageId: string;
  variant?: "a" | "b";
  opts: TurnVersionOpts;
  versionIndex: number | null;
  result: {
    content: string;
    reasoning: string;
    model: string;
    engine?: "pool" | "gateway";
    provider?: string;
    usage?: import("./llm-pool").TurnUsage;
  };
  contentAcc: string;
  reasoningAcc: string;
  toolEvents: ToolEvent[];
  usedModel: string;
  modeTagOut: string | undefined;
  modeFlowOut: import("./types").ModeFlowRow[] | undefined;
  webSources: WebSource[] | undefined;
  /** Browsing agent (§7.8) : origine des sources (« tools » = pages
   *  consultées par l'agent ; « pool » = pré-recherche du bouton Web). */
  sourcesOrigin?: "pool" | "tools";
  stopped: boolean;
  tracker: ArtifactTracker;
}) {
  const { store, io, attachArtifactCards, enforceVersionQuota } = deps;
  // Clôture du suivi des artefacts (persistance définitive) + quota (F-26)
  // Lot audit passe 2 : on transmet `stopped` (et non false en dur) — après
  // un chat:stop, le connecteur résout NORMALEMENT avec le texte partiel et
  // on arrive ici ; false en dur laissait à vie tout artefact ouvert avec
  // status = "generating" en base (jamais clôturé en error).
  const finalizedRows = tracker.finalize(contentAcc, stopped);
  enforceVersionQuota(conversationId, new Set(finalizedRows.map((r) => r.key)));
  // ((127)) Les fichiers produits rejoignent le dossier de la conversation.
  ecrireArtefactsDansDossier(store, conversationId);

  // Persiste la réponse assistant (INSERT avec l'id du tour)
  store.appendMessage({
    id: messageId,
    conversationId,
    role: "assistant",
    content: contentAcc || "(réponse vide)",
    reasoning: reasoningAcc || undefined,
    toolEvents: toolEvents.length ? toolEvents : undefined,
    model: usedModel,
    stopped: stopped || undefined,
    variant,
    modeTag: modeTagOut,
    modeFlow: modeFlowOut,
    // F-21 : jetons réels quand l'API les renvoie (pool de clés)
    usage: result.usage,
    // F-12 : sources de la recherche web du tour (pool) — ou, en gateway,
    // les pages réellement consultées par l'agent (Browsing agent §7.8).
    sources: webSources,
    sourcesOrigin,
    ...(opts.versionGroup
      ? { versionGroup: opts.versionGroup, versionIndex: versionIndex ?? 1, versionActive: 1 }
      : {}),
  });
  const conversation = store.touchConversation(conversationId) ?? undefined;
  const doneMessage: ChatMessage = {
    id: messageId,
    conversationId,
    role: "assistant",
    content: contentAcc || "(réponse vide)",
    reasoning: reasoningAcc || undefined,
    toolEvents: toolEvents.length ? toolEvents : undefined,
    model: usedModel,
    createdAt: new Date().toISOString(),
    stopped: stopped || undefined,
    variant,
    modeTag: modeTagOut,
    modeFlow: modeFlowOut,
    usage: result.usage,
    sources: webSources,
    sourcesOrigin,
    ...(opts.versionGroup
      ? { versions: { group: opts.versionGroup, index: versionIndex ?? 1, count: versionIndex ?? 1 } }
      : {}),
  };
  // Cartes d'artefacts ancrées sur ce message (celles créées par ce tour)
  attachArtifactCards(conversationId, [doneMessage]);
  io.emit("stream:done", {
    conversationId,
    messageId,
    conversation,
    message: doneMessage,
    stopped,
    ...(varianteSeule(variant)),
  });
}

/** Échec du tour (corps verbatim du catch de runAssistantTurn, vague 4) :
 *  partiel sauvegardé + quota (F-26), restauration F-14 à vide, clôture
 *  d'arrêt (stream:done) ou erreur réelle (stream:error, « Réessayer »). */
function persistFailedTurn({
  deps,
  conversationId,
  messageId,
  variant,
  opts,
  versionIndex,
  contentAcc,
  reasoningAcc,
  toolEvents,
  usedModel,
  webSources,
  sourcesOrigin,
  tracker,
  controller,
  liveClose,
  err,
}: {
  deps: TurnStageDeps;
  conversationId: string;
  messageId: string;
  variant?: "a" | "b";
  opts: TurnVersionOpts;
  versionIndex: number | null;
  contentAcc: string;
  reasoningAcc: string;
  toolEvents: ToolEvent[];
  usedModel: string;
  webSources: WebSource[] | undefined;
  sourcesOrigin?: "pool" | "tools";
  tracker: ArtifactTracker;
  controller: AbortController;
  liveClose: () => void;
  err: unknown;
}) {
  const { store, io, attachArtifactCards, enforceVersionQuota } = deps;
  // Échec/arrêt : le tour quitte le registre de ré-attache avant les
  // événements terminaux (même garde d'identité qu'en fin de try).
  liveClose();
  // Sauvegarde du partiel déjà reçu (quota F-26 appliqué aussi aux tours interrompus)
  const finalizedRows = tracker.finalize(contentAcc, true);
  enforceVersionQuota(conversationId, new Set(finalizedRows.map((r) => r.key)));
  // ((127)) Tour interrompu : le partiel déjà produit rejoint aussi le dossier.
  ecrireArtefactsDansDossier(store, conversationId);
  const stopped = controller.signal.aborted;
  let partial: ChatMessage | null = null;
  if (contentAcc || reasoningAcc) {
    partial = store.appendMessage({
      id: messageId,
      conversationId,
      role: "assistant",
      content: contentAcc || "(interrompu)",
      reasoning: reasoningAcc || undefined,
      toolEvents: toolEvents.length ? toolEvents : undefined,
      model: usedModel,
      stopped: stopped || undefined,
      variant,
      // F-12 : la recherche a eu lieu avant l'échec — le partiel garde
      // ses sources (l'événement outil est déjà dans toolEvents).
      sources: webSources,
      sourcesOrigin,
      ...(opts.versionGroup
        ? { versionGroup: opts.versionGroup, versionIndex: versionIndex ?? 1, versionActive: 1 }
        : {}),
    });
  }
  if (stopped) {
    // Abort levé en plein vol : même clôture qu'un arrêt propre
    const conversation = store.touchConversation(conversationId) ?? undefined;
    if (partial) attachArtifactCards(conversationId, [partial]);
    io.emit("stream:done", {
      conversationId,
      messageId,
      conversation,
      message: partial ?? undefined,
      stopped: true,
      ...(varianteSeule(variant)),
    });
  } else {
    // F-14 : tour régénéré en échec avant le premier jeton — même
    // restauration que l'arrêt à vide : sans elle, toutes les versions
    // du groupe restaient à version_active = 0 et la réponse disparaissait
    // définitivement du fil.
    if (!partial && opts.versionGroup) {
      restoreDisplayedVersionAndRefresh(conversationId, opts, deps);
    }
    // Erreur réelle : le partiel persisté part avec l'événement — le client
    // l'affiche dans le fil et propose « Réessayer » (F-04).
    trace(
      "error",
      `tour en échec : ${err instanceof Error ? err.message : "erreur inconnue"}`
    );
    const conversation = contentAcc || reasoningAcc
      ? store.touchConversation(conversationId) ?? undefined
      : undefined;
    if (partial) attachArtifactCards(conversationId, [partial]);
    io.emit("stream:error", {
      conversationId,
      messageId,
      conversation,
      message: partial ?? undefined,
      error: err instanceof Error ? err.message : "Erreur inconnue du tour",
      ...(varianteSeule(variant)),
    });
  }
}

/**
 * Exécute un tour assistant complet : stream, événements d'outils,
 * raisonnement, persistance. Utilisé par chat:send, chat:regenerate
 * et message:edit. Le dernier message utilisateur du fil sert de contenu.
 */
const runAssistantTurn = async (
  conversationId: string,
  opts: OptsTour,
) => {
  // Deps des étapes extraites (vague 4) : les helpers module-level
  // reçoivent store/io/quota/cartes explicitement — corps verbatim.
  const stageDeps = { store, io, attachArtifactCards, enforceVersionQuota };
  const prepare = await preparerTour(conversationId, opts, running, runAssistantTurnGuarded);
  if (!prepare) {
    return;
  }
  const { variant, modeState, orchestrated, turnModelId, turnProvider, versionIndex, turnKey, controller, model, attachments } = prepare;

  // 1. Prépare le tour assistant
  const messageId = crypto.randomUUID();
  io.emit("stream:start", {
    conversationId,
    messageId,
    model,
    ...(varianteSeule(variant)),
  });
  // Ré-attache : le tour se déclare dans le registre dès son départ —
  // liveSync maintient l'instantané au fil des deltas (cf. LiveTurnWire).
  liveTurns.set(turnKey, {
    conversationId,
    messageId,
    variant,
    content: "",
    reasoning: "",
    status: "Hermes réfléchit…",
    toolEvents: [],
    browse: [],
  });

  // Historique : tout ce qui précède le dernier message utilisateur.
  // Si la conversation est compactée, le résumé remplace les messages
  // couverts ; seuls les messages postérieurs partent en clair.
  // Étape extraite dans buildTurnHistory (vague 4) — corps verbatim,
  // fusion des rôles consécutifs dans fuseRoles (même extrait).
  const history = buildTurnHistory(conversationId, variant, store);

  const toolEvents: ToolEvent[] = [];
  // Miroir artefacts (file-writes.ts) : fichiers écrits par l'agent pendant
  // le tour — clé = chemin normalisé (écrire puis patcher la même cible ne
  // donne qu'une entrée), valeur = chemin brut relu sur disque à la clôture.
  const writtenFiles = new Map<string, string>();
  let contentAcc = "";
  let reasoningAcc = "";
  let lastEmit = 0;
  let lastSent = 0;
  let usedModel = model ?? connector.model;
  // F-30 : étiquette du mode et déroulé du tour multi-voix (remplis par
  // l'orchestrateur — absents pour un tour simple ou une comparaison).
  let modeTagOut: string | undefined = undefined;
  let modeFlowOut: import("./types").ModeFlowRow[] | undefined = undefined;

  // Ré-attache : maintient l'instantané du tour en vol (contenu/reasoning
  // accumulés + patch optionnel). No-op si un tour plus récent a déjà
  // repris la clé (même garde que running.delete dans le finally).
  const liveSync = (patch?: Partial<Pick<LiveTurnWire, "status" | "toolEvents" | "modeFlow" | "browse">>) => {
    const cur = liveTurns.get(turnKey);
    if (!cur || cur.messageId !== messageId) return;
    liveTurns.set(turnKey, {
      ...cur,
      content: contentAcc,
      reasoning: reasoningAcc,
      ...(patch ?? {}),
    });
  };
  liveResync.set(turnKey, () => {
    lastSent = contentAcc.length;
  });
  // Clôture du tour dans le registre de ré-attache : même garde
  // d'identité que running.delete — un tour plus récent qui aurait repris
  // la clé ne doit pas être retiré par le finally de l'ancien.
  const liveClose = () => {
    const cur = liveTurns.get(turnKey);
    if (cur?.messageId === messageId) {
      liveTurns.delete(turnKey);
      liveResync.delete(turnKey);
    }
  };

  // Émissions du tour : un seul endroit par événement (audit CRAP 30/11,
  // P3) — les callbacks des trois chemins (orchestré, webchat, connecteur)
  // passent par ces closures, corps VERBATIM du callback d'origine.
  const diffuserStatus = (status: string) => {
            liveSync({ status });
            io.emit("stream:status", {
              conversationId,
              messageId,
              status,
              ...(varianteSeule(variant)),
            });
  };
  const diffuserRaisonnement = (delta: string) => {
          reasoningAcc += delta;
          liveSync();
          io.emit("stream:reasoning", {
            conversationId,
            messageId,
            delta,
            ...(varianteSeule(variant)),
          });
  };
  const avalerDelta = (delta: string) => {
          contentAcc += delta;
          liveSync();
          const now = Date.now();
          // Coalescence légère des deltas très rapprochés
          if (now - lastEmit > 16) {
            lastEmit = now;
            io.emit("stream:delta", {
              conversationId,
              messageId,
              delta: contentAcc.slice(lastSent),
              ...(varianteSeule(variant)),
            });
            lastSent = contentAcc.length;
            // Naissance / progression des artefacts du tour
            tracker.update(contentAcc);
          }
  };

  // Suivi des artefacts générés pendant le tour (blocs fichier du contenu)
  const tracker = new ArtifactTracker(store, conversationId, messageId, {
    onCreated: (artifact) =>
      io.emit("artifact:created", { conversationId, messageId, artifact }),
    onDelta: (p) =>
      io.emit("artifact:delta", {
        conversationId,
        messageId,
        key: p.key,
        delta: p.delta,
      }),
    onUpdated: (artifact) => io.emit("artifact:updated", { conversationId, artifact }),
    onHtmlReady: (row) => {
      void renderHtmlArtifact(row);
    },
  });

  // ── F-09/F-12 : recherche web du tour (clés de services Tavily/Exa) ──
  // Best effort : un échec n'annule jamais le tour, l'événement outil
  // l'affiche honnêtement dans la bulle (et le modèle répond sans contexte).
  let webSources: WebSource[] | undefined;
  let sourcesOrigin: "pool" | "tools" | undefined;
  // Browsing agent (§7.8) : les pages consultées par l'agent, tirées des
  // trames d'outils du tour gateway (browse-sources.ts) — servies en direct
  // à la pastille du composer, puis persistées comme sources du message.
  // Aucune page => aucune source : jamais de pastille vide, jamais de
  // citation inventée.
  const browseHits: BrowseHit[] = [];
  const emitBrowse = (hit: BrowseHit) => {
    browseHits.push(hit);
    liveSync({ browse: [...browseHits] });
    io.emit("stream:browse", {
      conversationId,
      messageId,
      hit,
      ...(varianteSeule(variant)),
    });
  };
  const emitTool = creerEmetteurOutil({
    toolEvents,
    io,
    conversationId,
    messageId,
    variant,
    liveSync,
  });
  // C-07 : le bouton Web n'est plus silencieusement ignoré en mode
  // orchestré — la recherche tourne AVANT l'orchestration et ses sources
  // partent dans le prompt système de CHAQUE voix (webSearchSection du
  // contexte), comme pour un tour simple.
    // Corps de l'étape extrait dans runWebSearchStage (vague 4) — verbatim.
    webSources = await runWebSearchStage(opts, connector, emitTool, store);

  // ── F-30 : consigne du mode — ajoutée au systemPrompt du tour, recomposée
  // à chaque envoi (aucune consigne fantôme possible). Comparer : la consigne
  // commune part sur CHAQUE colonne (variantes a/b — même texte des deux côtés).
  // Débat/conseil/auto : consignes par voix, portées par l'orchestrateur.
  const modeSection = orchestrated
    ? ""
    : modeSystemPromptSection(conversationId, modeState);

  trace(
    "turn",
    `tour démarré — conv ${conversationId.slice(0, 8)}, mode ${orchestrated ? modeState.mode : "chat"}` +
      `, modèle ${opts.modelId ?? "défaut"}${opts.variant ? `, variante ${opts.variant}` : ""}`
  );
  try {
    let result: ResultatTour;
    if (orchestrated) {
      const outcome = await runOrchestreStage({
        conversationId,
        messageId,
        modeState,
        opts,
        history,
        attachments,
        store,
        connector,
        io,
        signal: controller.signal,
        webSources,
        localSystemPrompt,
        gatewayContextSection,
        avalerDelta,
        diffuserStatus,
        liveSync,
      });
      modeTagOut = outcome.tag;
      modeFlowOut = outcome.rows;
      trace("turn", `tour orchestré terminé — ${outcome.tag}`);
      result = {
        content: outcome.content,
        reasoning: outcome.reasoning,
        model: outcome.model,
        usage: outcome.usage,
      };
    } else if (turnModelId && isWebchatModel(turnModelId)) {
      result = await runWebchatStage({
        turnModelId,
        opts,
        store,
        signal: controller.signal,
        modeSection,
        emitTool,
        diffuserStatus,
      });
    } else {
      result = await runConnecteurStage({
        conversationId,
        opts,
        history,
        model,
        turnModelId,
        turnProvider,
        attachments,
        store,
        connector,
        signal: controller.signal,
        modeSection,
        webSources,
        avalerDelta,
        diffuserStatus,
        diffuserRaisonnement,
        emitTool,
        emitBrowse,
        writtenFiles,
        localSystemPrompt,
        gatewayContextSection,
      });
    }

    // Browsing agent (§7.8) : pages des outils ou sources du pool — une
    // seule règle, portée par sourcesEtOrigine.
    ({ sources: webSources, origin: sourcesOrigin } = sourcesEtOrigine(webSources, browseHits));

    // Flush final du contenu restant
    contentAcc = result.content || contentAcc;
    reasoningAcc = result.reasoning || reasoningAcc;
    liveSync();
    if (result.model) {
      usedModel =
        result.engine === "pool" && result.provider
          ? `${result.model} · ${result.provider}`
          : result.model;
    }
    if (lastSent < contentAcc.length) {
      io.emit("stream:delta", {
        conversationId,
        messageId,
        delta: contentAcc.slice(lastSent),
        ...(varianteSeule(variant)),
      });
    }

    // Arrêt utilisateur (chat:stop) : le connecteur revient avec le partiel —
    // ce n'est pas une erreur, le tour se clôt normalement avec le marqueur.
    const stopped = controller.signal.aborted;

    // Le tour touche à sa fin : il quitte le registre de ré-attache AVANT
    // tout événement terminal — un conversations:open pendant la clôture ne
    // doit pas ré-attacher un tour déjà clos.
    liveClose();

    // Arrêt avant le premier jeton : rien à conserver, pas de bulle vide
    // (corps extrait dans finishEmptyStoppedTurn, vague 4 — verbatim).
    if (stopped && !contentAcc && !reasoningAcc && toolEvents.length === 0) {
      finishEmptyStoppedTurn({
        deps: stageDeps,
        conversationId,
        messageId,
        variant,
        opts,
        contentAcc,
        reasoningAcc,
        toolEvents,
        stopped,
      });
      return;
    }

    // Miroir artefacts : les fichiers écrits par l'agent pendant le tour
    // (write_file / patch réussis, hors tuyauterie interne) sont réinjectés
    // en blocs annotés ```ext file="nom" — tracker.finalize (dans
    // persistDoneTurn) en fait des cartes versionnées, le panneau s'ouvre
    // par l'événement artifact:created existant, et stripArtifactBlocks
    // masque ces blocs du fil. Un tour stoppé (partiel) miroite aussi.
    contentAcc += buildWrittenFileBlocks(writtenFiles);

    // Clôture + persistance extraites dans persistDoneTurn (vague 4) —
    // corps verbatim (artefacts, quota F-26, INSERT, cartes, stream:done).
    persistDoneTurn({
      deps: stageDeps,
      conversationId,
      messageId,
      variant,
      opts,
      versionIndex,
      result,
      contentAcc,
      reasoningAcc,
      toolEvents,
      usedModel,
      modeTagOut,
      modeFlowOut,
      webSources,
      sourcesOrigin,
      stopped,
      tracker,
    });
  } catch (err) {
    // Corps du catch extrait dans persistFailedTurn (vague 4) — verbatim.
    persistFailedTurn({
      deps: stageDeps,
      conversationId,
      messageId,
      variant,
      opts,
      versionIndex,
      contentAcc,
      reasoningAcc,
      toolEvents,
      usedModel,
      webSources,
      sourcesOrigin,
      tracker,
      controller,
      liveClose,
      err,
    });
  } finally {
    // Ne retire que SI c'est encore CE tour qui occupe la conversation :
    // un tour plus récent a pu prendre la place entre-temps (chat:send
    // pendant la génération — cf. ack ci-dessous) ; le retirer ici
    // casserait le chat:stop du tour actif.
    if (running.get(turnKey) === controller) {
      running.delete(turnKey);
    }
    // Filet du registre de ré-attache : si aucun chemin terminal n'a
    // retiré l'entrée, le finally reste l'ultime propriétaire du nettoyage.
    liveClose();
  }
};

type OptsTour = {
    content: string;
    attachments?: Attachment[];
    modelId?: string | null;
    /** Fournisseur de la ligne choisie pour `modelId` (slug du moteur). Deux
     *  surfaces peuvent servir le même id : ce champ dit LAQUELLE l'utilisateur
     *  a cliquée. Absent = le moteur décide (comportement historique). */
    modelProvider?: string | null;
    settings?: TurnSettings;
    /** F-09/F-12 : recherche web du tour (clés Tavily/Exa, moteur local). */
    webSearch?: boolean;
    /** Variante de comparaison (F-17) : ce tour n'occupe que SON côté. */
    variant?: "a" | "b";
    /** F-14 : groupe de version — ce tour est une NOUVELLE version de la
     *  réponse qu'il remplace (l'ancienne est conservée, inactive). */
    versionGroup?: string;
    /** Lot audit passe 2 : version affichée AVANT la régénération (capturée
     *  par supersedeTrailingAssistant). En cas d'arrêt/échec à vide, c'est
     *  CETTE version qui revient au fil — restoreLatestVersion réactivait
     *  sinon toujours la plus récente (v2) même si l'utilisateur naviguait
     *  ‹ 1/2 ›. */
    versionRestore?: { group: string; id: string } | null;
};

type ResultatTour = {
  content: string;
  reasoning: string;
  model: string;
  engine?: "pool" | "gateway";
  provider?: string;
  usage?: import("./llm-pool").TurnUsage;
};

/** Débat / Conseil / Auto : l'orchestrateur enchaîne les voix et NE
 *  CONSERVE qu'une réponse (verdict / fusion / bilan) — chemin orchestré
 *  de runAssistantTurn, corps VERBATIM (P3) ; le signal passe par ctx. */
/** Préparation du tour : mode compare relu (F-30, le service fait foi —
 *  deux variantes gardées), modèle du mode, clé de tour et reprise du tour
 *  précédent — corps VERBATIM de runAssistantTurn (P3) ; retourne null quand
 *  le chemin compare a déjà tout pris en charge. */
async function preparerTour(
  conversationId: string,
  opts: OptsTour,
  running: Map<string, AbortController>,
  recours: (conversationId: string, opts: OptsTour) => Promise<unknown>
): Promise<{
  variant: "a" | "b" | undefined;
  modeState: { mode: ConversationMode; rounds: number | null; config: ModeConfig | null };
  orchestrated: boolean;
  turnModelId: string | null;
  turnProvider: string | null;
  versionIndex: number | null;
  turnKey: string;
  controller: AbortController;
  model: string | null;
  attachments: Attachment[] | undefined;
} | null> {
  const variant = opts.variant;
  // Deps des étapes extraites (vague 4) : les helpers module-level
  // reçoivent store/io/quota/cartes explicitement — corps verbatim.
  // ── F-30 : le mode de la conversation est relu ICI, à chaque envoi —
  // le service fait foi, jamais l'écran. Comparer devient un mode : deux
  // tours parallèles (variantes a/b, mécanisme F-17 inchangé) avec les
  // modèles des voix A/B ; débat, conseil et auto passent par l'orchestrateur.
  const modeState = conversationModeState(conversationId);
  if (!variant && modeState.mode === "compare") {
    const [idA, idB] = comparePairFromMode(modeState);
    // Chaque colonne garde SA ligne (deux surfaces peuvent servir le même
    // identifiant) — le fournisseur suit le modèle de la voix A/B.
    const pa = voiceProvider("compare", modeState.config, "a");
    const pb = voiceProvider("compare", modeState.config, "b");
    // Revue P1-P7 (B19) : chaque variante passe par le wrapper GARDÉ —
    // l'ancien appel direct laissait une erreur de préparation de a
    // remonter au wrapper SANS variante, qui ne purgeait que la clé
    // `conversationId` : conv:a restait dans `running`, isRunning vrai à
    // vie (plus aucun envoi possible sur la conversation).
    await Promise.all([
      recours(conversationId, { ...opts, modelId: idA, modelProvider: pa, variant: "a" }),
      recours(conversationId, { ...opts, modelId: idB, modelProvider: pb, variant: "b" }),
    ]);
    return null;
  }
  const orchestrated =
    !variant &&
    (modeState.mode === "debate" || modeState.mode === "council" || modeState.mode === "auto");
  // F-30b : modèle du mode (chat/plan/code) — l'assignment du mode remplace
  // le modèle de la conversation, moteur OU chat IA web. Les modes multi-acteurs
  // ne l'utilisent pas : chaque voix garde son propre choix (variantes A/B,
  // conseillers, membres, étapes) et l'orchestrateur route déjà le webchat.
  // Modèle ET ligne du tour : la variante de comparaison ou le mode imposent
  // leur ligne, sinon c'est celle du fil (modeleEtLigneDuTour).
  const { modelId: turnModelId, provider: turnProvider } = modeleEtLigneDuTour(
    modeState,
    variant,
    orchestrated,
    opts,
  );
  const versionIndex = opts.versionGroup
    ? store.countVersions(opts.versionGroup) + 1
    : null;
  // Un seul tour actif par conversation. L'ANCIEN tour est aborté, mais
  // son finally ne doit JAMAIS retirer le contrôleur du NOUVEAU (course
  // critique : le finally du tour précédent exécutait running.delete()
  // après coup, supprimant le contrôleur remplaçant → chat:stop devenait
  // inopérant et deux tours s'entrelacaient). Chaque tour ne retire que
  // SA propre entrée.
  // F-17 : un tour de comparaison n'aborte PAS l'autre côté — chaque
  // variante vit sous sa propre clé (conv:a / conv:b).
  const turnKey = variant ? `${conversationId}:${variant}` : conversationId;
  const previous = running.get(turnKey);
  previous?.abort();
  const controller = new AbortController();
  running.set(turnKey, controller);

  // 0. Résout le modèle sélectionné (libellé d'affichage)
  const model = turnModelId
    ? modelLabel(turnModelId) || webchatModelLabel(turnModelId) || turnModelId
    : null;
  const attachments = opts.attachments?.length ? opts.attachments : undefined;

      return {
        variant,
        modeState,
        orchestrated,
        turnModelId,
        turnProvider,
        versionIndex,
        turnKey,
        controller,
        model,
        attachments,
      };
}
async function runOrchestreStage(ctx: {
  conversationId: string;
  messageId: string;
  modeState: { mode: ConversationMode; rounds: number | null; config: ModeConfig | null };
  opts: OptsTour;
  history: ReturnType<typeof buildTurnHistory>;
  attachments: Attachment[] | undefined;
  store: Store;
  connector: HermesConnector;
  io: Server;
  signal: AbortSignal;
  webSources: WebSource[] | undefined;
  localSystemPrompt: (conversationId: string) => string;
  gatewayContextSection: (conversationId: string) => string | null;
  avalerDelta: (delta: string) => void;
  diffuserStatus: (status: string) => void;
  liveSync: (patch?: { modeFlow?: import("./types").ModeFlowRow[] }) => void;
}) {
  const { conversationId, messageId, modeState, opts, history, attachments, store, connector, io, signal, webSources, localSystemPrompt, gatewayContextSection, avalerDelta, diffuserStatus, liveSync } = ctx;
      // ── Débat / Conseil / Auto : l'orchestrateur enchaîne les voix et
      // NE CONSERVE qu'une réponse (verdict / fusion / bilan). Le déroulé
      // vit dans la conversation : chaque ligne est poussée en direct via
      // `mode:flow`, puis persistée avec la réponse (mode_flow).
      const flowEmit = (rows: import("./types").ModeFlowRow[]) => {
        // Ré-attache : le déroulé vivant fait partie de l'état du tour —
        // sans lui, le bloc multi-voix disparaît au retour dans la
        // conversation jusqu'au prochain mode:flow (ou à la clôture).
        liveSync({ modeFlow: rows });
        io.emit("mode:flow", { conversationId, messageId, rows });
      };
      const outcome = await runOrchestratedTurn(
        {
          conversationId,
          messageId,
          mode: modeState.mode as "debate" | "council" | "auto",
          config: modeState.config,
          rounds: modeState.rounds,
          voiceChars: resolveVoiceChars(store),
          // C-07 : le modèle choisi dans le compositeur devient le
          // « modèle de la conversation » des voix sans modèle propre.
          modelId: opts.modelId ?? null,
          modelProvider: opts.modelProvider ?? null,
          // C-07 : instructions locales composées (base + mémoire F-18 +
          // instructions F-19 + prompt de conversation F-11) — chaque
          // voix les reçoit au-dessus de sa consigne de rôle. En gateway :
          // le contexte réel (mémoire F-18 + instructions F-19 + prompt F-11,
          // sans la base locale) — l'orchestrateur le compose au-dessus de la
          // consigne de rôle et le connecteur le transmet à l'agent.
          localSystemPrompt: connector.mode === "local"
            ? localSystemPrompt(conversationId)
            : gatewayContextSection(conversationId),
          // C-07/F-09 : sources web du tour (si le bouton Web est actif).
          webSearchSection: webSources ? webSearchSection(webSources) : null,
          userContent: opts.content,
          history,
          attachments,
          settings: opts.settings,
          prompts: resolveOrchestratorPrompts(
            modeState.mode,
            modeState.rounds,
            modeState.config,
          ),
          signal,
          onFlow: flowEmit,
          onFinalDelta: avalerDelta,
          onFinalStatus: diffuserStatus,
        },
        orchestratorDeps,
      );
      return outcome;
}

/** Fournisseur « chats IA web » : le tour part sur le pilote navigateur
 *  du site — chemin webchat de runAssistantTurn, corps VERBATIM (P3). */
async function runWebchatStage(ctx: {
  turnModelId: string;
  opts: OptsTour;
  store: Store;
  signal: AbortSignal;
  modeSection: string;
  variant?: "a" | "b";
  emitTool: (event: { name: string; status: "running" | "done" | "error"; detail?: string }) => void;
  diffuserStatus: (status: string) => void;
}) {
  const { turnModelId, opts, store, signal, modeSection, emitTool, diffuserStatus } = ctx;
      // ── Fournisseur « chats IA web » — le tour ne part pas sur un moteur
      // LLM mais sur le pilote navigateur du site (spec « Piloter des chats
      // IA web », §4/§6). Réponse en un bloc : le statut explique où on en
      // est (navigateur, envoi, génération), jamais de streaming factice.
      // F-30 : la consigne du mode est prépendée au message — un site web n'a
      // pas de systemPrompt, l'ordre de lecture reste le bon.
      const wc = await runWebchatTurn({
        modelId: turnModelId,
        prompt: modeSection
          ? `${modeSection}\n\n${opts.content}`
          : opts.content,
        store,
        cb: {
          signal,
          onStatus: diffuserStatus,
          onToolEvent: (event) => emitTool(event),
        },
      });
      // Fichiers produits par le site : réinjectés en blocs nommés — le
      // suivi d'artefacts existant les transforme en cartes versionnées
      // (une carte par fichier, aperçu et journal de versions inclus).
      return {
        content: wc.content + webchatFileBlocks(wc.files),
        reasoning: "",
        model: wc.model,
        provider: wc.provider,
      };
}

/** Chemin connecteur (pool local ou gateway) : liaison de session moteur
 *  puis runTurn avec les émissions du tour — corps VERBATIM (P3). */
async function runConnecteurStage(ctx: {
  conversationId: string;
  opts: OptsTour;
  history: ReturnType<typeof buildTurnHistory>;
  model: string | null;
  turnModelId: string | null;
  /** Slug du fournisseur de la ligne choisie (null = le moteur décide). */
  turnProvider: string | null;
  attachments: Attachment[] | undefined;
  store: Store;
  connector: HermesConnector;
  signal: AbortSignal;
  modeSection: string;
  webSources: WebSource[] | undefined;
  avalerDelta: (delta: string) => void;
  diffuserStatus: (status: string) => void;
  diffuserRaisonnement: (delta: string) => void;
  emitTool: (event: { name: string; status: "running" | "done" | "error"; detail?: string }) => void;
  /** Browsing agent (§7.8) : page consultée poussée à la pastille en direct. */
  emitBrowse: (hit: BrowseHit) => void;
  writtenFiles: Map<string, string>;
  localSystemPrompt: (conversationId: string) => string;
  gatewayContextSection: (conversationId: string) => string | null;
}) {
  const { conversationId, opts, history, model, turnModelId, turnProvider, attachments, store, connector, signal, modeSection, webSources, avalerDelta, diffuserStatus, diffuserRaisonnement, emitTool, emitBrowse, writtenFiles, localSystemPrompt, gatewayContextSection } = ctx;
      // Bascule sessions natives (75) : voir resoudreSessionMoteur (P3).
      const motorSessionId = await resoudreSessionMoteur(
        connector,
        store,
        conversationId,
        signal,
      );
      return await connector.runTurn(
      {
        content: opts.content,
        history,
        model,
        modelId: turnModelId,
        modelProvider: turnProvider,
        attachments,
        motorSessionId,
        // Réglages du tour : effort/permissions du composer. Les NOTES de
        // mémoire vivent dans systemPrompt des DEUX moteurs (local
        // composeLocalSystemPrompt / gateway gatewayContextSection) — les
        // anciens champs memoryNotes ET memoryAutoLearn de ce littéral
        // n'étaient lus par AUCUN connecteur (audit 25/11, retirés) :
        // l'apprentissage mémoire est celui de la configuration de l'agent.
        settings: {
          ...opts.settings,
        },
        // Instructions système du tour (F-11/F-19) : composées par le
        // service sans agent (pool de clés) ; en mode gateway, le CONTEXTE
        // réel (mémoire F-18 + instructions F-19 + prompt de conversation
        // F-11 — gatewayContextSection) + la consigne du mode F-30. Le
        // connecteur transmet cet ensemble à l'agent : system_message sur
        // le chemin REST, bloc en tête du texte sur le chemin WS.
        // F-12 : les résultats de recherche web sont ajoutés en fin de
        // prompt système du tour local (pool).
        // F-30 : la consigne du mode (chat/plan/code) est ajoutée dans les
        // deux cas — recomposée à chaque envoi, jamais stockée fantôme.
        systemPrompt:
          connector.mode === "local"
            ? localSystemPrompt(conversationId) +
              (modeSection ? `\n\n${modeSection}` : "") +
              (webSources ? webSearchSection(webSources) : "")
            : systemPromptGateway(gatewayContextSection(conversationId), modeSection),
      },
      {
        signal,
        onDelta: avalerDelta,
        onReasoning: diffuserRaisonnement,
        onStatus: diffuserStatus,
        onToolEvent: (event) => emitTool(event),
        onBrowse: (hit) => emitBrowse(hit),
        onFileWrite: (info) => {
          writtenFiles.set(normalizeWrittenPath(info.path), info.path);
        },
      }
      );
}

/** (26/12, commandes) Un message-commande « /… » part au moteur sans tour de
 *  modèle (tour-commande.ts) ; tout le reste suit le tour assistant. Placé
 *  dans le filet du tour : un refus du moteur S'ÉCRIT (tour-commande), une
 *  erreur de transport (gateway absente) remonte au filet ci-dessous. */
async function deroulerTour(
  conversationId: string,
  opts: OptsTour,
  deps: DepsTourCommande<OptsTour>,
): Promise<void> {
  const commande = texteCommande(opts.content);
  if (commande) return tourDeCommande(deps, conversationId, commande, opts);
  return runAssistantTurn(conversationId, opts);
}

// (audit 2026-11-21) Filet global du tour. La phase de PRÉPARATION
// (lectures SQLite, compaction, consigne de mode) est HORS du try/finally
// interne : une exception là laissait running/liveTurns remplis — isRunning
// restait vrai (plus aucun envoi possible sur la conversation) et
// conversations:open ré-attachait un tour mort. Pire : la promesse remontait
// au handler chat:send sans catch → rejection non gérée → le process pouvait
// mourir. Le wrapper purge les registres, émet un stream:error (le client
// déroule son spinner) et AVALE l'erreur — même contrat que le catch interne.
// Sans risque pour un tour remplaçant : aucun nouveau tour ne peut démarrer
// tant que la clé est occupée (isRunning refuse chat:send/regenerate).
const runAssistantTurnGuarded = async (
  conversationId: string,
  opts: Parameters<typeof runAssistantTurn>[1]
) => {
  const turnKey = opts.variant ? `${conversationId}:${opts.variant}` : conversationId;
  try {
    return await deroulerTour(conversationId, opts, depsCommande);
  } catch (err) {
    // Revue P1-P7 (B19) : filet — purge aussi les clés de VARIANTE quand
    // l'erreur remonte sans variante : une préparation de Comparer qui
    // échappe encore au gardé ne doit pas laisser isRunning vrai à vie.
    for (const k of [
      turnKey,
      ...(opts.variant ? [] : [`${conversationId}:a`, `${conversationId}:b`]),
    ]) {
      running.delete(k);
      liveTurns.delete(k);
    }
    console.error(
      `[hermes-chat] tour en échec (phase préparation) : ${err instanceof Error ? err.message : "erreur inconnue"}`
    );
    io.emit("stream:error", {
      conversationId,
      error: err instanceof Error ? err.message : "Erreur inconnue du tour",
      ...(opts.variant ? { variant: opts.variant } : {}),
    });
    // Contrat = Promise<void> (aucun appelant ne lit le résultat — la
    // persistance et les événements terminaux ont déjà été émis, ou ne
    // peuvent pas l'être : c'est la phase préparation qui a échoué).
    return;
  }
};
  // (26/12, commandes) : un message « /… » part au moteur sans tour de modèle
  // (tour-commande.ts) — même session moteur, même clés de tour, même fil.
  const depsCommande: DepsTourCommande<OptsTour> = {
    store,
    io,
    running,
    sessionMoteur: (id, signal) => resoudreSessionMoteur(connector, store, id, signal),
    executer: (id, commande) => connector.executerCommande(id, commande),
    lancerTour: (id, o) => runAssistantTurnGuarded(id, o),
  };
  return {
    runAssistantTurn: runAssistantTurnGuarded,
    isRunning,
    abortRunning,
    abortAllRunning,
    hasLiveTurns,
    liveTurnsOf,
    validCompareIds,
    titleFrom,
    conversationModeState,
    comparePairFromMode,
    compactKey,
    readCompact,
    compactInfoWire,
    invalidateCompactIfNeeded,
  };
}
