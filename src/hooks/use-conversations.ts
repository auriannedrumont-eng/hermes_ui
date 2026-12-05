// CRUD conversations extrait de use-hermes-chat.ts (audit CRAP 2026-11, vague 3).
// Corps des callbacks VERBATIM — mêmes identités de dépendances, mêmes tableaux
// de deps. useHermesChat consomme les actions par déstructuration : l'API
// publique du hook ne change pas, la page n'est pas touchée.
"use client";

import { useCallback, type Dispatch, type RefObject, type SetStateAction } from "react";
import { getSocket } from "@/lib/socket";
import { readClientSetting } from "@/lib/settings";
import { emitAck } from "@/lib/emit-ack";
import { resolveMode, type ConversationMode, type ModeConfig } from "@/lib/modes";
import { useToast } from "@/hooks/use-toast";
import { useChatStream } from "@/hooks/use-chat-stream";
import { useArtifactsPanel } from "@/hooks/use-artifacts-panel";
import type {
  ChatMessage,
  CompactInfo,
  ConversationMeta,
  SearchHit,
  ToolEvent,
} from "@/lib/chat-types";

type StreamApi = ReturnType<typeof useChatStream>;
type ArtifactsApi = ReturnType<typeof useArtifactsPanel>;
type ToastFn = ReturnType<typeof useToast>["toast"];

/** ((127)) Verrou « la première conversation doit être rangée » : sans dossier
 *  choisi ni conversation existante, le réglage impose un dossier de projet ou
 *  la création est refusée AVANT le service (le message dit où le définir).
 *  Feuille pure : le callback de création ne gagne aucune branche. */
async function verrouPremiereConversation({
  projectId,
  diskPath,
  conversations,
  lireReglage,
}: {
  projectId: string | null;
  diskPath: string | null;
  conversations: unknown[];
  lireReglage: () => Promise<{ value?: unknown } | null>;
}): Promise<{ projectId: string | null } | { erreur: string }> {
  // ((127)) Une conversation qui porte SON dossier satisfait le verrou.
  if (projectId || diskPath || conversations.length > 0) return { projectId };
  const res = await lireReglage();
  const impose = res && typeof res.value === "string" ? res.value.trim() : "";
  return impose
    ? { projectId: impose }
    : {
        erreur:
          "Choisissez d'abord un dossier par défaut dans Paramètres → Interface — la toute première conversation doit être rangée.",
      };
}

/** Dépendances du CRUD conversations : tout identifiant du hook principal
 *  utilisé par les callbacks, passé tel quel (identités conservées). */
export type ConversationsDeps = {
  toast: ToastFn;
  creatingRef: RefObject<boolean>;
  pendingModeRef: RefObject<{ mode: ConversationMode; config: ModeConfig } | null>;
  activeIdRef: RefObject<string | null>;
  loadingForRef: RefObject<string | null>;
  conversations: ConversationMeta[];
  setConversations: Dispatch<SetStateAction<ConversationMeta[]>>;
  setActiveId: Dispatch<SetStateAction<string | null>>;
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  setLoadingHistory: Dispatch<SetStateAction<boolean>>;
  setCompactInfo: Dispatch<SetStateAction<CompactInfo | null>>;
  setCompacting: Dispatch<SetStateAction<boolean>>;
  setPendingMode: Dispatch<SetStateAction<{ mode: ConversationMode; config: ModeConfig } | null>>;
} & Pick<
  StreamApi,
  | "setTurnError"
  | "resetStreams"
  | "setStreamsRecord"
  | "setModeFlowLive"
  | "bumpActivity"
> &
  Pick<
    ArtifactsApi,
    | "setArtifacts"
    | "setStreamingArtifacts"
    | "setPanelOpen"
    | "setPanelArtifactId"
    | "panelKeyRef"
    | "fetchArtifacts"
  >;

// ── Feuilles de useConversations (audit CRAP 2026-11, P4-h) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes partent avec
// leurs corps. Les valeurs du hook principal passent en deps explicites sous
// le MÊME NOM (déstructurées en tête de feuille : le corps reste verbatim).

type DepsNouvelleConversation = Pick<
  ConversationsDeps,
  | "toast"
  | "creatingRef"
  | "pendingModeRef"
  | "activeIdRef"
  | "loadingForRef"
  | "conversations"
  | "setConversations"
  | "setActiveId"
  | "setMessages"
  | "setTurnError"
  | "setCompactInfo"
  | "setModeFlowLive"
  | "setLoadingHistory"
  | "setPendingMode"
>;

/** Crée une conversation (verrou « première conversation » compris) et l'ouvre. */
async function nouvelleConversation(
  projectId: string | null | undefined,
  diskPath: string | null | undefined,
  deps: DepsNouvelleConversation
): Promise<string | null> {
  const {
    toast,
    creatingRef,
    pendingModeRef,
    activeIdRef,
    loadingForRef,
    conversations,
    setConversations,
    setActiveId,
    setMessages,
    setTurnError,
    setCompactInfo,
    setModeFlowLive,
    setLoadingHistory,
    setPendingMode,
  } = deps;
      const socket = getSocket();
      // Lot 3 (audit L3-5) : garde anti double-émission — un double-clic sur
      // « Nouvelle conversation » avant l'ack créait DEUX conversations.
      if (creatingRef.current) return null;
      creatingRef.current = true;
      // ── Verrou « dossier des premières conversations » (2026-11-25) ──
      // Base vide + appel SANS dossier explicite : la première conversation
      // est rangée dans le dossier par défaut du réglage. On le lit ICI pour
      // que l'écran ne crée jamais à l'aveugle : réglage défini → injection ;
      // réglage vide → blocage LOCAL, message qui dit où définir.
      // ((127)) Une conversation qui porte SON dossier (modale « Dossier de
      // la conversation ») satisfait le verrou : le dossier EST le rangement.
      const verrou = await verrouPremiereConversation({
        projectId: projectId ?? null,
        diskPath: diskPath ?? null,
        conversations,
        lireReglage: () =>
          emitAck<{ value?: unknown }>("settings:get", {
            key: "hermes.conversations.defaultProject",
          }),
      });
      if ("erreur" in verrou) {
        creatingRef.current = false;
        toast({
          title: "Première conversation bloquée",
          description: verrou.erreur,
          variant: "destructive",
        });
        return null;
      }
      const targetProjectId = verrou.projectId;
      return new Promise((resolve) => {
        // (audit 2026-11-21) chien de garde : si l'ack n'arrive jamais
        // (service tué net, coupure socket au moment du clic), creatingRef
        // restait vrai pour toujours — plus aucune création possible, sans
        // aucun message. On libère au bout de 10 s.
        const watchdog = setTimeout(() => {
          if (!creatingRef.current) return;
          creatingRef.current = false;
          toast({
            title: "Création impossible",
            description: "Le service n'a pas répondu — vérifiez la connexion puis réessayez.",
            variant: "destructive",
          });
          resolve(null);
        }, 10_000);
        // F-30 : le mode des nouvelles conversations = choix « nouveau » de la
        // pastille, sinon le réglage hermes.modes.defaultMode. Le service le
        // résout et le borne (valeur inconnue → chat).
        const pending = pendingModeRef.current;
        const mode =
          pending?.mode ?? resolveMode(readClientSetting<string>("hermes.modes.defaultMode"));
        socket.emit(
          "conversations:create",
          {
            projectId: targetProjectId ?? null,
            // ((127)) dossier choisi dans la modale (null = aucun)
            diskPath: diskPath ?? null,
            ...(mode !== "chat" ? { mode, modeConfig: pending?.config } : {}),
          },
          (res: { conversation?: ConversationMeta }) => {
            clearTimeout(watchdog);
            if (res.conversation) {
              activeIdRef.current = res.conversation.id;
              setConversations((prev) => [res.conversation as ConversationMeta, ...prev]);
              setActiveId(res.conversation.id);
              setMessages([]);
              setTurnError(null);
              setCompactInfo(null);
              setModeFlowLive(null);
              setPendingMode(null);
              // (audit 2026-11-21) un squelette d'historique resté en attente
              // sur l'ancienne conversation ne doit pas survivre au fil vierge.
              loadingForRef.current = null;
              setLoadingHistory(false);
              creatingRef.current = false;
              resolve(res.conversation.id);
            } else {
              creatingRef.current = false;
              resolve(null);
            }
          }
        );
      });
}

type DepsOuverture = Pick<
  ConversationsDeps,
  | "setLoadingHistory"
  | "loadingForRef"
  | "activeIdRef"
  | "setActiveId"
  | "resetStreams"
  | "setTurnError"
  | "setCompactInfo"
  | "setCompacting"
  | "setModeFlowLive"
  | "setPendingMode"
  | "setPanelOpen"
  | "setPanelArtifactId"
  | "panelKeyRef"
  | "setArtifacts"
  | "setStreamingArtifacts"
  | "setMessages"
  | "setStreamsRecord"
  | "bumpActivity"
  | "fetchArtifacts"
>;

type OuvertureAck = {
          conversationId: string;
          messages: ChatMessage[];
          compact?: CompactInfo | null;
          /** Ré-attache : tours en vol de cette conversation (contenu accumulé). */
          live?: {
            messageId: string;
            variant?: "a" | "b";
            content?: string;
            reasoning?: string;
            status?: string | null;
            toolEvents?: ToolEvent[];
            browse?: import("@/lib/chat-types").BrowseHit[];
            modeFlow?: import("@/lib/chat-types").ModeFlowRow[];
          }[];
};

type MajConversations = Dispatch<SetStateAction<ConversationMeta[]>>;

// ── Réponses d'ack `conversations:*` (revue M-8) ─────────────────────────
// Corps HORS du hook : leurs branches ne comptent plus dans useConversations
// (cliquet crapper) ; le hook ne fait que passer la fabrique à `emitAck`.

/** Ack `conversations:rename`. */
function surRenommageConversation(id: string, maj: MajConversations) {
  return (res: { conversation?: ConversationMeta } | null): void => {
    const renommee = res?.conversation;
    if (!renommee) return;
    maj((prev) => prev.map((c) => (c.id === id ? { ...c, title: renommee.title } : c)));
  };
}

/** Ack `conversations:pin` : la pastille remonte, tri recalculé. */
function surEpinglageConversation(maj: MajConversations) {
  return (res: { conversation?: ConversationMeta } | null): void => {
    const conv = res?.conversation;
    if (!conv) return;
    maj((prev) =>
      prev
        .map((c) => (c.id === conv.id ? { ...c, pinned: conv.pinned } : c))
        .sort(
          (a, b) =>
            Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt.localeCompare(a.updatedAt)
        )
    );
  };
}

/** Ack `conversations:fork` : id du duplicata, ou `null`. */
function idDuplicata(res: { conversation?: ConversationMeta } | null): string | null {
  return res?.conversation?.id ?? null;
}

/** Ack `conversations:search` : résultats, ou aucun (silence 8 s). */
function resultatsRecherche(res: { results?: SearchHit[] } | null): SearchHit[] {
  return res?.results ?? [];
}

/** Ack `conversations:move` : le projet de la ligne déplacée. */
function surDeplacement(id: string, maj: MajConversations) {
  return (res: { conversation?: ConversationMeta } | null): void => {
    const deplacee = res?.conversation;
    if (!deplacee) return;
    maj((prev) =>
      prev.map((c) => (c.id === id ? { ...c, projectId: deplacee.projectId ?? null } : c))
    );
  };
}

type DepsAckOuverture = {
  loadingForRef: RefObject<string | null>;
  setLoadingHistory: Dispatch<SetStateAction<boolean>>;
  activeIdRef: RefObject<string | null>;
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  setCompactInfo: Dispatch<SetStateAction<CompactInfo | null>>;
  setStreamsRecord: StreamApi["setStreamsRecord"];
  setModeFlowLive: (valeur: StreamApi["modeFlowLive"]) => void;
  bumpActivity: () => void;
};

/** Ack `conversations:open` (revue M-8 : borné 8 s). Corps HORS du hook :
 *  ses branches ne comptent plus dans ouvrirConversation (cliquet crapper). */
function surOuverture(id: string, deps: DepsAckOuverture) {
  const { loadingForRef, setLoadingHistory, activeIdRef, setMessages, setCompactInfo, setStreamsRecord, setModeFlowLive, bumpActivity } = deps;
  return (res: OuvertureAck | null): void => {

    // Garde de course (Lot 1, audit L1-5) : l'ack compare à la
    // conversation ACTIVE (activeIdRef), pas à la closure — navigation
    // A→B→C rapide, l'ack tardif de A ne doit rien écrire dans le fil
    // de C ni couper prématurément son spinner d'historique.
    // (audit 2026-11-21) Le squelette ne doit jamais rester collé :
    // on n'écrit le fil que si la conversation est toujours active,
    // mais on lève le spinner dès que CET ack correspond au chargement
    // en cours — sinon un ack écarté (navigation A→B, nouvelle
    // conversation, suppression pendant le chargement) laissait
    // loadingHistory vrai pour toujours.
    if (loadingForRef.current === id) {
      loadingForRef.current = null;
      setLoadingHistory(false);
    }
    if (id !== activeIdRef.current) return;
    // Silence (8 s) : le spinner est déjà levé, on n'écrit rien.
    if (!res) return;
    if (res.conversationId === id) {
      setMessages(res.messages ?? []);
      setCompactInfo(res.compact ?? null);
      // Ré-attache des tours en vol : quitter puis revenir pendant une
      // génération a effacé l'état de stream local (setStreamsRecord({})
      // au changement) et le message n'est pas encore persisté — sans
      // re-semis, les deltas suivants étaient jetés (pas d'entrée) et le
      // tour paraissait mort. Le service renvoie le contenu accumulé ;
      // les deltas suivants s'y raccordent sans trou ni doublon.
      for (const t of res.live ?? []) {
        if (!t?.messageId) continue;
        // reopen (M-11) : la ré-attache est une réouverture EXPPLICITE
        // du store scellé par resetStreams() au changement — ce sont
        // des tours vivants de CETTE conversation, pas des orphelins.
        setStreamsRecord(
          (prev) =>
            prev[t.messageId]
              ? prev
              : {
                  ...prev,
                  [t.messageId]: {
                    messageId: t.messageId,
                    conversationId: id,
                    variant: t.variant,
                    content: t.content ?? "",
                    reasoning: t.reasoning ?? "",
                    status: t.status ?? null,
                    toolEvents: t.toolEvents ?? [],
                    browse: t.browse ?? [],
                  },
                },
          { reopen: true }
        );
        // Ré-attache du déroulé multi-voix (débat/conseil/auto, F-30) :
        // sans re-semis, le bloc des voix disparaît au retour dans la
        // conversation et ne revient qu'au prochain mode:flow (voix
        // suivante) ou à la persistance en fin de tour. Les lignes sont
        // poussées complètes à chaque émission : remplacement en bloc.
        if (t.modeFlow?.length) {
          setModeFlowLive({ messageId: t.messageId, rows: t.modeFlow });
        }
      }
      // Revue P1-P7 (B14) : un tour ré-attaché est un signe de vie —
      // après F5, lastActivityRef vaut 0 (socket.onAny ne voit pas
      // les acks) et la vigie tuait le tour VIVANT au premier tick.
      if (res.live?.length) bumpActivity();
    }
        
  };
}

/** Ouvre une conversation : fil vidé, historique chargé, tours en vol ré-attachés. */
function ouvrirConversation(id: string, deps: DepsOuverture): void {
  const {
    setLoadingHistory,
    loadingForRef,
    activeIdRef,
    setActiveId,
    resetStreams,
    setTurnError,
    setCompactInfo,
    setCompacting,
    setModeFlowLive,
    setPendingMode,
    setPanelOpen,
    setPanelArtifactId,
    panelKeyRef,
    setArtifacts,
    setStreamingArtifacts,
    setMessages,
    setStreamsRecord,
    bumpActivity,
    fetchArtifacts,
  } = deps;
      setLoadingHistory(true);
      loadingForRef.current = id;
      activeIdRef.current = id;
      setActiveId(id);
      // M-11 (revue 2026-11-19) : frontière étanche — resetStreams vide le
      // store ET le scelle : les deltas d'un ancien tour arrivant après le
      // changement de conversation ne peuvent plus reconstruire d'accumulation
      // orpheline. La ré-attache ci-dessous (tours en vol) et le prochain
      // stream:start rouvrent explicitement.
      resetStreams();
      setTurnError(null);
      setCompactInfo(null);
      // (audit 2026-11-21) le spinner « Compaction… » appartient à la
      // conversation quittée : sans reset, un broadcast reçu pendant qu'une
      // AUTRE conversation est ouverte (filtré par activeIdRef) le laissait
      // collé jusqu'au rechargement.
      setCompacting(false);
      setModeFlowLive(null);
      setPendingMode(null);
      // Le panneau appartient à la conversation : on le referme au changement
      setPanelOpen(false);
      setPanelArtifactId(null);
      panelKeyRef.current = null;
      setArtifacts([]);
      setStreamingArtifacts({});
      // Revue M-8 : ack borné (8 s) — le spinner d'historique est levé par la
      // branche `loadingForRef` ci-dessous, ack reçu ou non.
      void emitAck<OuvertureAck>("conversations:open", { id }).then(
        surOuverture(id, {
          loadingForRef,
          setLoadingHistory,
          activeIdRef,
          setMessages,
          setCompactInfo,
          setStreamsRecord,
          setModeFlowLive,
          bumpActivity,
        })
      );
      fetchArtifacts(id);
}

export function useConversations(deps: ConversationsDeps) {
  const {
    toast,
    creatingRef,
    pendingModeRef,
    activeIdRef,
    loadingForRef,
    conversations,
    setConversations,
    setActiveId,
    setMessages,
    setLoadingHistory,
    setTurnError,
    setCompactInfo,
    setCompacting,
    setPendingMode,
    resetStreams,
    setStreamsRecord,
    setModeFlowLive,
    bumpActivity,
    setPanelOpen,
    setPanelArtifactId,
    panelKeyRef,
    setArtifacts,
    setStreamingArtifacts,
    fetchArtifacts,
  } = deps;

  const newConversation = useCallback(
    async (projectId?: string | null, diskPath?: string | null): Promise<string | null> =>
      nouvelleConversation(projectId, diskPath, {
        toast,
        creatingRef,
        pendingModeRef,
        activeIdRef,
        loadingForRef,
        conversations,
        setConversations,
        setActiveId,
        setMessages,
        setTurnError,
        setCompactInfo,
        setModeFlowLive,
        setLoadingHistory,
        setPendingMode,
      }),
    // Vague 3 : la liste couvre TOUTES les valeurs réactives du corps (le
    // compilateur React l'exige quand les deps traversent la frontière du
    // hook) — ce sont des setters useState et des refs : identités stables,
    // le callback garde la même fréquence de re-création qu'avant.
    // 2026-11-25 : `conversations` rejoint la liste — le verrou « première
    // conversation » lit sa LONGUEUR (base vide ou non) dans le corps.
    [
      toast,
      creatingRef,
      pendingModeRef,
      activeIdRef,
      loadingForRef,
      conversations,
      setConversations,
      setActiveId,
      setMessages,
      setTurnError,
      setCompactInfo,
      setModeFlowLive,
      setLoadingHistory,
      setPendingMode,
    ]
  );

  const openConversation = useCallback(
    (id: string) =>
      ouvrirConversation(id, {
        setLoadingHistory,
        loadingForRef,
        activeIdRef,
        setActiveId,
        resetStreams,
        setTurnError,
        setCompactInfo,
        setCompacting,
        setModeFlowLive,
        setPendingMode,
        setPanelOpen,
        setPanelArtifactId,
        panelKeyRef,
        setArtifacts,
        setStreamingArtifacts,
        setMessages,
        setStreamsRecord,
        bumpActivity,
        fetchArtifacts,
      }),
    // (même règle : deps complètes — setters/refs à identité stable)
    [
      setLoadingHistory,
      loadingForRef,
      activeIdRef,
      setActiveId,
      resetStreams,
      setTurnError,
      setCompactInfo,
      setCompacting,
      setModeFlowLive,
      setPendingMode,
      setPanelOpen,
      setPanelArtifactId,
      panelKeyRef,
      setArtifacts,
      setStreamingArtifacts,
      setMessages,
      setStreamsRecord,
      bumpActivity,
      fetchArtifacts,
    ]
  );

  const deleteConversation = useCallback((id: string) => {
    getSocket().emit("conversations:delete", { id });
  }, []);

  const renameConversation = useCallback(
    (id: string, title: string) => {
      // Revue M-8 : ack borné (8 s) ; `res.conversation` capturé une fois
      // (plus de `res.conversation!` dans la closure du setState).
      void emitAck<{ conversation?: ConversationMeta }>("conversations:rename", {
        id,
        title,
      }).then(surRenommageConversation(id, setConversations));
    },
    // (deps complètes : setter useState à identité stable)
    [setConversations]
  );

  /** Épingle / détache une conversation. */
  const togglePin = useCallback(
    (id: string) => {
      const current = conversations.find((c) => c.id === id);
      const pinned = !current?.pinned;
      // Revue M-8 : ack borné (8 s).
      void emitAck<{ conversation?: ConversationMeta }>("conversations:pin", {
        id,
        pinned,
      }).then(surEpinglageConversation(setConversations));
    },
    // (deps complètes : état + setter, tous deux réactifs ici)
    [conversations, setConversations]
  );

  /** Duplique la conversation active (entière ou jusqu'à un message). */
  const forkConversation = useCallback(
    async (fromMessageId?: string): Promise<string | null> => {
      const conversationId = activeIdRef.current;
      if (!conversationId) return null;
      // Revue M-8 : ack borné (8 s) — la duplication rend `null` au lieu de
      // laisser l'appelant en attente pour toujours.
      const res = await emitAck<{ conversation?: ConversationMeta }>("conversations:fork", {
        conversationId,
        fromMessageId,
      });
      return idDuplicata(res);
    },
    // (dep complète : ref du hook parent — identité stable)
    [activeIdRef]
  );

  /** Recherche plein-texte dans les messages de toutes les conversations. */
  const searchMessages = useCallback((query: string): Promise<SearchHit[]> => {
    const q = query.trim();
    if (q.length < 2) return Promise.resolve([]);
    // Revue M-8 : ack borné (8 s) — silence → aucun résultat (pas d'attente).
    return emitAck<{ results?: SearchHit[] }>("conversations:search", { query: q }).then(
      resultatsRecherche
    );
  }, []);

  /** Déplace une conversation vers un projet (null = « Sans projet »). */
  const moveConversation = useCallback((id: string, projectId: string | null) => {
    // Revue M-8 : ack borné (8 s).
    void emitAck<{ conversation?: ConversationMeta }>("conversations:move", {
      id,
      projectId,
    }).then(surDeplacement(id, setConversations));
    // (dep complète : setter useState à identité stable)
  }, [setConversations]);

  return {
    newConversation,
    openConversation,
    deleteConversation,
    renameConversation,
    togglePin,
    forkConversation,
    searchMessages,
    moveConversation,
  };
}
