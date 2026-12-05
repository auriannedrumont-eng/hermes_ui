// Hook de stream — extrait de use-hermes-chat.ts (découpage 2026-11,
// FORK.md §10) : registre des streams en vol (F-17 variantes a/b), déroulé
// multi-voix vivant (F-30), erreur persistante du tour (F-04) et notice de
// silence (F-31). Les handlers socket stream:* / mode:flow sont créés par
// `buildStreamHandlers` (posés par l'orchestrateur, qui possède les
// dépendances conversationnelles : setMessages, refreshConversations) ;
// l'état et la vigie vivent ici — c'est ce hook que MessageList consommera
// pour ne plus re-rendre toute la page à chaque delta (16 ms).
// P4-n (audit CRAP 2026-11, 03/12) : les corps des handlers stream:* / mode:flow,
// de la notice de silence et du relâchement de la vigie partent en feuilles de
// module (deps déstructurés sous le même nom, enveloppes d'une ligne) — le hook
// garde son état, ses effets et une valeur de retour de même forme.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  streamStore,
  useStreamsRecord,
  useStreamsCount,
  useFirstStreamId,
  useModeFlowLive,
  useTurnError,
  useStallNotice,
} from "@/lib/stream-store";
import { getSocket } from "@/lib/socket";
import type {
  BrowseHit,
  ChatMessage,
  ConversationMeta,
  ModeFlowRow,
  StreamingState,
  ToolEvent,
} from "@/lib/chat-types";

export interface StreamDeps {
  activeIdRef: React.RefObject<string | null>;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  refreshConversations: () => void;
}

// Loi « jamais bloqué » (2026-11-22) : au-delà de ce silence TOTAL, un tour
// encore affiché est déclaré mort par la vigie (effet de release plus bas).
// Toutes les gardes service (120 s pool, ~300 s pilote webchat + dépassement)
// sont expirées bien avant : plus aucun événement terminal ne peut arriver.
const MAX_TURN_SILENCE_MS = 360_000;

// ── Feuilles de useChatStream (audit CRAP 2026-11, P4-n) ──────────────────
// Corps VERBATIM déplacés du hook (aucun renommage) ; les commentaires qui
// PRÉCÈDENT un callback restent au site d'appel, ceux qui sont DANS un corps
// partent avec lui. Les valeurs du hook passent en deps déstructurés sous le
// MÊME NOM (type DepsStream, Pick par feuille) ; chaque handler d'origine
// devient une enveloppe d'une ligne, MÊME paramètre (type PayloadX, lignes
// recopiées de sa signature), recréée à chaque rendu comme avant. Les noms des
// feuilles diffèrent des consts du hook : une feuille homonyme serait masquée
// par la const locale (appel récursif).
//   noticeDeSilence   — la notice de silence DÉRIVÉE au rendu (F-31) ;
//   declarerTourMort  — le relâchement des verrous d'un tour sans vie (360 s) ;
//   ouvrirStream · accumulerDelta · accumulerRaisonnement · poserStatutStream ·
//   ajouterEvenementOutil · cloreStream · echouerStream — les handlers
//   stream:* (F-17, F-30) ;
//   pousserDeroule    — le handler mode:flow (déroulé vivant multi-voix, F-30).

type RefVoix = RefObject<{ label: string; since: number } | null>;

type DepsStream = {
  activeIdRef: StreamDeps["activeIdRef"];
  setMessages: StreamDeps["setMessages"];
  refreshConversations: StreamDeps["refreshConversations"];
  setStreamsRecord: typeof streamStore.setStreamsRecord;
  setModeFlowLive: typeof streamStore.setModeFlowLive;
  setTurnError: typeof streamStore.setTurnError;
  runningVoiceRef: RefVoix;
};

type DepsVigie = {
  lastActivityRef: RefObject<number>;
  runningVoiceRef: RefVoix;
  refreshConversations: StreamDeps["refreshConversations"];
};

type PayloadStreamStart = {
    conversationId: string;
    messageId: string;
    variant?: "a" | "b";
};

type PayloadStreamDelta = {
    conversationId: string;
    messageId: string;
    delta: string;
    variant?: "a" | "b";
};

type PayloadStreamReasoning = {
    conversationId: string;
    messageId: string;
    delta: string;
    variant?: "a" | "b";
};

type PayloadStreamStatus = {
    conversationId: string;
    messageId: string | null;
    status: string;
    variant?: "a" | "b";
};

type PayloadStreamBrowse = {
  conversationId: string;
  messageId: string;
  hit: BrowseHit;
  variant?: "a" | "b";
};

type PayloadStreamTool = {
    conversationId: string;
    messageId: string;
    event: ToolEvent;
    variant?: "a" | "b";
};

type PayloadStreamDone = {
    conversationId: string;
    messageId: string;
    conversation?: ConversationMeta;
    message?: ChatMessage;
    stopped?: boolean;
};

type PayloadStreamError = {
    conversationId: string;
    messageId?: string;
    conversation?: ConversationMeta;
    message?: ChatMessage;
    error: string;
};

type PayloadModeFlow = {
    conversationId: string;
    messageId: string;
    rows: ModeFlowRow[];
};

/** Corps VERBATIM du useMemo derivedStallNotice (P4-n) : notice de silence
 *  dérivée au rendu (F-31). */
function noticeDeSilence(
  turnState: "idle" | "streaming" | "stopped" | "error",
  lastActivityRef: RefObject<number>,
  runningVoiceRef: RefVoix
): string | null {
    if (turnState !== "streaming") return null;
    // Revue P1-P7 (B14) : horodatage jamais posé (F5 pendant un tour, acks
    // invisibles de onAny) — 0 n'est pas un silence de 55 ans, la vigie ne
    // juge pas avant le premier vrai signe de vie.
    if (lastActivityRef.current === 0) return null;
    const silentS = Math.round((Date.now() - lastActivityRef.current) / 1000);
    if (silentS < 60) return null;
    const voice = runningVoiceRef.current;
    return voice
      ? `${voice.label} travaille depuis ${Math.round(
          (Date.now() - voice.since) / 1000,
        )} s — réponse lente mais en vol (gardes côté service : 120 s pool, ` +
        `~240 s pilote webchat). Pour voir si des octets arrivent encore : ` +
        `icône clé à molette → « Copier le diagnostic » (section pool.streams).`
      : `Aucun signe d'activité depuis ${silentS} s — soit le fournisseur est lent ` +
        `(gardes côté service : 120 s pool, ~240 s pilote webchat), soit le service est ` +
        `mort. Ouvrez le dépannage (icône clé à molette en haut à droite, ou ?debug=1 ` +
        `dans l'adresse) puis « Copier le diagnostic » pour voir lequel.`;
}

/** Corps VERBATIM du release de la vigie « jamais bloqué » (P4-n). */
function declarerTourMort({ lastActivityRef, runningVoiceRef, refreshConversations }: DepsVigie) {
      // Revue P1-P7 (B14) : horodatage jamais posé (0) — pas un silence de
      // 55 ans : le tour vivant ré-attaché n'est pas tué au premier tick.
      if (lastActivityRef.current === 0) return;
      const silentMs = Date.now() - lastActivityRef.current;
      if (silentMs < MAX_TURN_SILENCE_MS) return;
      const first = Object.values(streamStore.get().streamsRecord)[0];
      // Lecture du silence puis vidage : synchrones, donc aucun stream:start
      // ne peut s'intercaler (un nouveau tour aurait déjà remonté
      // lastActivityRef via socket.onAny et court-circuité ce release).
      streamStore.setStreamsRecord(() => ({}), { flush: true, reopen: true });
      streamStore.setModeFlowLive(null);
      streamStore.setStallNotice(null);
      runningVoiceRef.current = null;
      streamStore.setTurnError({
        messageId: first?.messageId ?? "",
        error:
          `Réponse perdue : plus aucun signe de vie depuis ` +
          `${Math.max(1, Math.round(silentMs / 60_000))} min — le service a ` +
          `probablement été relancé en pleine génération. Réenvoyez votre ` +
          `message : vos messages déjà envoyés sont bien enregistrés.`,
      });
      // Le tour mort a pu persister un partiel côté service : le fil (et les
      // pastilles de conversations) se resynchronisent.
      refreshConversations();
}

/** Corps VERBATIM de onStreamStart (P4-n). */
function ouvrirStream(
  { activeIdRef, setTurnError, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setTurnError" | "setStreamsRecord">,
  p: PayloadStreamStart
) {
    if (p.conversationId !== activeIdRef.current) return;
    setTurnError(null); // un nouveau tour efface l'erreur précédente
    // flush : la bulle doit apparaître immédiatement (perf 2026-11-19 —
    // seuls les deltas d'accumulation sont coalescés, cf. stream-store).
    // reopen (M-11) : un stream:start rouvre le store après un reset
    // (changement de conversation) — la frontière étanche ne bloque
    // que les accumulations orphelines, jamais un vrai nouveau tour.
    setStreamsRecord(
      (prev) => ({
        ...prev,
        [p.messageId]: {
          messageId: p.messageId,
          conversationId: p.conversationId,
          variant: p.variant,
          content: "",
          reasoning: "",
          status: "Hermes réfléchit…",
          toolEvents: [],
          browse: [],
        },
      }),
      { flush: true, reopen: true }
    );
}

/** Corps VERBATIM de onStreamDelta (P4-n). */
function accumulerDelta(
  { activeIdRef, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setStreamsRecord">,
  p: PayloadStreamDelta
) {
    if (p.conversationId !== activeIdRef.current) return;
    setStreamsRecord((prev) => {
      const s = prev[p.messageId];
      if (!s) return prev;
      return {
        ...prev,
        [p.messageId]: { ...s, content: s.content + p.delta, status: null },
      };
    });
}

/** Corps VERBATIM de onStreamReasoning (P4-n). */
function accumulerRaisonnement(
  { activeIdRef, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setStreamsRecord">,
  p: PayloadStreamReasoning
) {
    if (p.conversationId !== activeIdRef.current) return;
    setStreamsRecord((prev) => {
      const s = prev[p.messageId];
      if (!s) return prev;
      return { ...prev, [p.messageId]: { ...s, reasoning: s.reasoning + p.delta } };
    });
}

/** Corps VERBATIM de onStreamStatus (P4-n). */
function poserStatutStream(
  { activeIdRef, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setStreamsRecord">,
  p: PayloadStreamStatus
) {
    if (p.conversationId !== activeIdRef.current) return;
    setStreamsRecord((prev) => {
      const next: Record<string, StreamingState> = {};
      for (const [id, s] of Object.entries(prev)) {
        // Statut global (messageId null, ex. arrêt) → tous les côtés.
        next[id] = !p.messageId || p.messageId === id ? { ...s, status: p.status } : s;
      }
      return next;
    });
}

/** Corps VERBATIM de onStreamTool (P4-n). */
function ajouterEvenementOutil(
  { activeIdRef, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setStreamsRecord">,
  p: PayloadStreamTool
) {
    if (p.conversationId !== activeIdRef.current) return;
    setStreamsRecord((prev) => {
      const s = prev[p.messageId];
      if (!s) return prev;
      // Corrélation par nom (24/11) : un done/error REMPLACE la carte
      // « running » du même outil au lieu d'empiler — plus jamais un
      // spinner orphelin à côté du ✓ de sa propre fermeture.
      if (p.event.status !== "running") {
        const idx = s.toolEvents.findLastIndex(
          (t) => t.name === p.event.name && t.status === "running"
        );
        if (idx >= 0) {
          const next = [...s.toolEvents];
          next[idx] = { ...next[idx], status: p.event.status, detail: p.event.detail ?? next[idx].detail };
          return { ...prev, [p.messageId]: { ...s, toolEvents: next, status: null } };
        }
      }
      return {
        ...prev,
        [p.messageId]: { ...s, toolEvents: [...s.toolEvents, p.event], status: null },
      };
    });
}

/** Browsing agent (§7.8) : une page consultée s'ajoute au tour en vol de SA
 *  conversation (même garde que les autres handlers stream:*). Dédoublonnage
 *  par URL : la pastille compte des PAGES, pas des appels d'outil. */
function ajouterPageConsultee(
  { activeIdRef, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setStreamsRecord">,
  p: PayloadStreamBrowse
) {
    if (p.conversationId !== activeIdRef.current) return;
    if (!p.hit?.url) return;
    setStreamsRecord((prev) => {
      const s = prev[p.messageId];
      if (!s) return prev;
      if (s.browse.some((b) => b.url === p.hit.url)) return prev;
      return { ...prev, [p.messageId]: { ...s, browse: [...s.browse, p.hit] } };
    });
}

/** Corps VERBATIM de onStreamDone (P4-n). */
function cloreStream(
  {
    activeIdRef,
    refreshConversations,
    setMessages,
    setModeFlowLive,
    setStreamsRecord,
    setTurnError,
  }: Pick<
    DepsStream,
    "activeIdRef" | "refreshConversations" | "setMessages" | "setModeFlowLive" | "setStreamsRecord" | "setTurnError"
  >,
  p: PayloadStreamDone
) {
    if (p.conversationId !== activeIdRef.current) {
      refreshConversations();
      setStreamsRecord(
        (prev) => {
          if (!(p.messageId in prev)) return prev;
          const next = { ...prev };
          delete next[p.messageId];
          return next;
        },
        { flush: true }
      );
      return;
    }
    if (p.message) {
      // Lot 3 (audit L3-5) : dédoublonnage — un stream:done reçu deux fois
      // (rediffusion après reconnexion) dupliquait la réponse dans le fil.
      const done = p.message;
      setMessages((prev) =>
        prev.some((m) => m.id === done.id) ? prev : [...prev, done as ChatMessage]
      );
    }
    // F-30 : le déroulé vivant a fini de courir — la réponse persistée le
    // porte désormais (messages.mode_flow) ; le live ne sert qu'en vol.
    setModeFlowLive((cur) => (cur?.messageId === p.messageId ? null : cur));
    // F-17 : ne retirer que CE tour — l'autre variante peut couler encore.
    // flush : la bulle en vol doit céder la place au message persisté
    // immédiatement, sinon le contenu coalescé reste affiché ~200 ms.
    setStreamsRecord(
      (prev) => {
        if (!(p.messageId in prev)) return prev;
        const next = { ...prev };
        delete next[p.messageId];
        return next;
      },
      { flush: true }
    );
    setTurnError(null); // arrêt (stopped) ou succès : ce tour est clos
    refreshConversations();
}

/** Corps VERBATIM de onStreamError (P4-n). */
function echouerStream(
  {
    activeIdRef,
    refreshConversations,
    setMessages,
    setModeFlowLive,
    setStreamsRecord,
    setTurnError,
  }: Pick<
    DepsStream,
    "activeIdRef" | "refreshConversations" | "setMessages" | "setModeFlowLive" | "setStreamsRecord" | "setTurnError"
  >,
  p: PayloadStreamError
) {
    if (p.conversationId !== activeIdRef.current) return;
    // Le partiel persisté (s'il existe) rejoint le fil immédiatement —
    // plus besoin de recharger la conversation pour le voir.
    if (p.message) {
      const partial = p.message;
      setMessages((prev) =>
        prev.some((m) => m.id === partial.id) ? prev : [...prev, partial]
      );
    }
    setTurnError({ messageId: p.messageId ?? p.message?.id ?? "", error: p.error });
    // F-30 : un déroulé vivant s'arrête avec son tour (la réponse partielle
    // ne porte pas de déroulé — rien ne reste « en cours » à l'écran).
    setModeFlowLive((cur) =>
      !p.messageId || cur?.messageId === p.messageId ? null : cur
    );
    // F-17 : un côté peut échouer pendant que l'autre termine — on ne
    // retire que le tour concerné. flush : l'erreur doit s'afficher sans
    // attendre la fenêtre de coalescence.
    setStreamsRecord(
      (prev) => {
        // Lot 3 (audit L3-5) : l'ancien code renvoyait {} dès que la cible
        // était absente — une erreur service sans messageId (ou visant un
        // tour déjà clos) VIDAIT tous les streams en vol, y compris l'autre
        // côté d'une comparaison qui, lui, continue normalement.
        const key = p.messageId ?? p.message?.id;
        if (!key || !(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      },
      { flush: true }
    );
    refreshConversations();
}

/** Corps VERBATIM de onModeFlow (P4-n). */
function pousserDeroule(
  { activeIdRef, setModeFlowLive, runningVoiceRef }: Pick<DepsStream, "activeIdRef" | "setModeFlowLive" | "runningVoiceRef">,
  p: PayloadModeFlow
) {
    if (p.conversationId !== activeIdRef.current) return;
    setModeFlowLive({ messageId: p.messageId, rows: p.rows ?? [] });
    // Suivi de la voix en vol pour la notice de silence (F-31).
    const running = (p.rows ?? []).find((r) => r.status === "running");
    if (running) {
      if (runningVoiceRef.current?.label !== running.label) {
        runningVoiceRef.current = { label: running.label, since: Date.now() };
      }
    } else {
      runningVoiceRef.current = null;
    }
}

export function useChatStream({ activeIdRef, setMessages, refreshConversations }: StreamDeps) {
  // F-17 — comparaison : DEUX réponses streament en parallèle (variantes
  // a/b). L'état vit dans une map par messageId ; `streaming` (première
  // entrée active) reste l'indicateur d'occupation pour tout le hook.
  // ── Store externe (bonus perf 2026-11) : les deltas à ~16 ms ne
  // re-rendent plus la PAGE — seuls les consommateurs ciblés (MessageList)
  // s'abonnent via useSyncExternalStore. Ce hook reste le SEUL écrivain.
  const setStreamsRecord = streamStore.setStreamsRecord;
  const setModeFlowLive = streamStore.setModeFlowLive;
  const setTurnError = streamStore.setTurnError;
  const setStallNotice = streamStore.setStallNotice;
  // Attention : useStreamsRecord() re-rend à CHAQUE delta — ce hook est
  // appelé par l'orchestrateur (page) : il ne doit suivre que les signaux
  // LENTS. Le registre complet vit dans le store, lu par MessageList.
  const streamsCount = useStreamsCount();
  // `streaming` = identité figée du tour en vol (booléen d'occupation pour
  // l'orchestrateur : !== null quand un tour court, sans suivre les deltas).
  const streaming = useFirstStreamId();
  /** Déroulé vivant du tour multi-voix (modes débat / conseil / auto).
   *  La réponse finale le porte en persistance — ce live n'est que le chemin. */
  const modeFlowLive = useModeFlowLive();
  /** Erreur persistante du dernier tour (F-04) : affichée dans le fil jusqu'à
   *  réessai / changement de conversation — plus d'effacement automatique. */
  const turnError = useTurnError();
  // ── Pont de dépannage (F-31) : silence du tour ──────────────────────
  // Le service a ses gardes (120 s pool, ~240 s pilote webchat) ; mais si le
  // SERVICE meurt ou que la connexion tombe, plus aucun événement n'arrive et
  // l'écran resterait « Hermes réfléchit… » sans fin. Un filtre d'activité
  // (tout événement socket = signe de vie) rend ce silence visible.
  const lastActivityRef = useRef<number>(0);
  // Voix en vol (F-30/F-31) : le déroulé mode:flow dit QUI travaille — la
  // notice de silence s'en sert pour dire la vérité (« la voix tourne depuis
  // N s ») au lieu de crier au blocage pendant une réponse lente mais vivante.
  const runningVoiceRef = useRef<{ label: string; since: number } | null>(null);
  const stallNotice = useStallNotice();

  /** Machine à états du tour (F-01) : idle → streaming → done | stopped | error.
   *  L'état « stopped » est affiné par l'orchestrateur (dernier message du fil). */
  const turnState: "idle" | "streaming" | "stopped" | "error" = useMemo(() => {
    if (streaming) return "streaming";
    if (turnError) return "error";
    return "idle";
  }, [streaming, turnError]);

  // F-31 — vigie de silence : pendant un tour, un service vivant émet des
  // signes de vie (deltas, statuts, déroulé). Sans RIEN pendant 60 s, l'écran
  // le dit honnêtement au lieu de rester figé sur « réfléchit… ».
  // Notice DÉRIVÉE au rendu (pas d'écriture d'état dans un effet) : le
  // dernier signe de vie (bumpActivity, callback socket) et la voix en vol
  // sont les seuls états ; l'écran se raffraîchit par un intervalle de
  // re-rendu léger uniquement PENDANT un tour (1 tick / 10 s).
  const [tick, setTick] = useState(0);
  const derivedStallNotice: string | null = useMemo(
    // eslint-disable-next-line react-hooks/refs -- dérivation VOLONTAIRE au rendu depuis de refs (cf. ci-dessus) : un état React bougerait à chaque delta socket et re-rendrait le fil
    () => noticeDeSilence(turnState, lastActivityRef, runningVoiceRef),
    // tick : relance la dérivation quand l'horloge avance pendant un tour
    [turnState, tick]
  );

  useEffect(() => {
    if (turnState !== "streaming") return;
    const timer = setInterval(() => setTick((t) => t + 1), 10_000);
    return () => clearInterval(timer);
  }, [turnState]);

  // La notice dérivée rejoint le store : les consommateurs LENTS (page,
  // MessageList) s'y abonnent sans suivre les ticks de ce hook.
  useEffect(() => {
    streamStore.setStallNotice(derivedStallNotice);
  }, [derivedStallNotice]);

  // Loi « jamais bloqué » — durée de vie des verrous : pendant un tour, si
  // AUCUN signe de vie socket n'arrive pendant plus de MAX_TURN_SILENCE_MS,
  // le verrou se relâche TOUT SEUL au lieu de rester collé jusqu'à un F5
  // (cas réel du 2026-11-22 : service relancé par la mise à jour pendant une
  // génération — plus aucun « tour en vol » côté service, mais l'écran
  // gardait « Envoi… » pour toujours et jetait chaque envoi en silence).
  // La réponse perdue est déclarée perdue avec une phrase honnête.
  useEffect(() => {
    if (turnState !== "streaming") return;
    const release = () => declarerTourMort({ lastActivityRef, runningVoiceRef, refreshConversations });
    const timer = setInterval(release, 10_000);
    return () => clearInterval(timer);
  }, [turnState, refreshConversations]);

  /** Signe de vie (callback socket — système externe, setState autorisé). */
  const bumpActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  /** Masque l'erreur du dernier tour (le partiel éventuel reste dans le fil). */
  const dismissTurnError = useCallback(() => setTurnError(null), []);

  // ── Handlers stream:* / mode:flow — posés par l'orchestrateur ───────────
  // (Ils référencent setMessages / refreshConversations : créés ici, retournés,
  // l'orchestrateur les attache à la socket dans son grand useEffect.)

  const onStreamStart = (p: PayloadStreamStart) =>
    ouvrirStream({ activeIdRef, setTurnError, setStreamsRecord }, p);

  const onStreamDelta = (p: PayloadStreamDelta) =>
    accumulerDelta({ activeIdRef, setStreamsRecord }, p);

  const onStreamReasoning = (p: PayloadStreamReasoning) =>
    accumulerRaisonnement({ activeIdRef, setStreamsRecord }, p);

  const onStreamStatus = (p: PayloadStreamStatus) =>
    poserStatutStream({ activeIdRef, setStreamsRecord }, p);

  const onStreamTool = (p: PayloadStreamTool) =>
    ajouterEvenementOutil({ activeIdRef, setStreamsRecord }, p);

  const onStreamBrowse = (p: PayloadStreamBrowse) =>
    ajouterPageConsultee({ activeIdRef, setStreamsRecord }, p);

  const onStreamDone = (p: PayloadStreamDone) =>
    cloreStream(
      { activeIdRef, refreshConversations, setMessages, setModeFlowLive, setStreamsRecord, setTurnError },
      p
    );

  const onStreamError = (p: PayloadStreamError) =>
    echouerStream(
      { activeIdRef, refreshConversations, setMessages, setModeFlowLive, setStreamsRecord, setTurnError },
      p
    );

  // F-30 — déroulé vivant du tour multi-voix (débat, conseil, auto) :
  // chaque étape est poussée par le service, la réponse finale portera
  // le déroulé en persistance.
  const onModeFlow = (p: PayloadModeFlow) =>
    pousserDeroule({ activeIdRef, setModeFlowLive, runningVoiceRef }, p);

  return {
    // ── Écritures (stables — l'orchestrateur reste le seul écrivain) ──
    setStreamsRecord,
    setModeFlowLive,
    setTurnError,
    /** Frontière étanche (M-11) : vidage COMPLET du store + scellement —
     *  les écritures d'accumulation postérieures sont ignorées jusqu'au
     *  prochain stream:start / ré-attache (reopen). À utiliser au changement
     *  de conversation (openConversation). */
    resetStreams: streamStore.reset,
    // ── Signaux LENTS (ne changent pas à chaque delta) ──
    /** Nombre de streams en vol (0/1/2) — booléen d'occupation pour la page. */
    streamsCount,
    /** Premier stream en vol (référence stable entre deltas de CE stream :
     *  mise à jour seulement aux transitions de tour — la page suit le
     *  début/fin, pas les 16 ms). */
    streaming,
    modeFlowLive,
    turnError,
    dismissTurnError,
    stallNotice,
    // ── Références et dérivés internes ──
    bumpActivity,
    lastActivityRef,
    runningVoiceRef,
    turnState,
    // ── Handlers socket (l'orchestrateur les attache) ──
    onStreamStart,
    onStreamDelta,
    onStreamReasoning,
    onStreamStatus,
    onStreamTool,
    onStreamBrowse,
    onStreamDone,
    onStreamError,
    onModeFlow,
  };
}
