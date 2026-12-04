// Hook artefacts + panneau — extrait de use-hermes-chat.ts (découpage
// 2026-11, FORK.md §10) : liste des artefacts de la conversation active,
// contenus en cours de stream, panneau dédié (ouverture, sélection de
// version, retry) et fetch des versions. Les handlers socket artifact:*
// restent dans l'orchestrateur (ils dépendent de la conversation active et
// du toast) ; les états et actions autonomes vivent ici.
"use client";

import { useCallback, useRef, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import type { Artifact } from "@/lib/chat-types";

/** Ack `artifacts:list` : appliqué seulement si la conversation est encore
 *  celle de l'écran (l'ack lent de A n'écrase pas le panneau de B). */
function surListeArtefacts(
  conversationId: string,
  activeIdRef: { current: string | null },
  setArtifacts: (liste: Artifact[]) => void
) {
  return (res: { artifacts?: Artifact[] } | null): void => {
    if (conversationId !== activeIdRef.current) return;
    setArtifacts(res?.artifacts ?? []);
  };
}

/** Ack `artifact:retry` : un refus est tracé, jamais avalé. */
function surRelance(res: { ok?: boolean; error?: string } | null): void {
  if (!res?.ok && res?.error) console.warn("[hermes] retry artefact :", res.error);
}

/** Ack `artifact:versions` : les versions, ou aucune (silence 8 s). */
function versionsRecues(res: { versions?: Artifact[] } | null): Artifact[] {
  return res?.versions ?? [];
}

export interface ArtifactsPanelDeps {
  activeIdRef: React.RefObject<string | null>;
}

export function useArtifactsPanel({ activeIdRef }: ArtifactsPanelDeps) {
  // ── Artefacts de la conversation active + panneau dédié ──────────
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  /** Contenu source en cours de stream, par clé d'artefact (aperçu vivant). */
  const [streamingArtifacts, setStreamingArtifacts] = useState<Record<string, string>>({});
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelArtifactId, setPanelArtifactId] = useState<string | null>(null);
  /** Clé de l'artefact affiché dans le panneau (survit aux changements de version). */
  const panelKeyRef = useRef<string | null>(null);

  /** Charge les artefacts d'une conversation (toutes versions, métadonnées). */
  const fetchArtifacts = useCallback(
    (conversationId: string) => {
      // Revue M-8 : ack borné (8 s) — un service muet laissait le panneau
      // sur la liste précédente sans jamais le dire.
      void emitAck<{ artifacts?: Artifact[] }>("artifacts:list", { conversationId }).then(
        surListeArtefacts(conversationId, activeIdRef, setArtifacts)
      );
    },
    [activeIdRef]
  );

  // ── Artefacts : panneau, retry, versions ──────────────────────────────

  /** Ouvre le panneau sur un artefact précis (clic carte, carte « Ouvrir »). */
  const openArtifact = useCallback((artifact: Artifact) => {
    panelKeyRef.current = artifact.key;
    setPanelArtifactId(artifact.id);
    setPanelOpen(true);
  }, []);

  /** Referme le panneau (l'utilisateur reprend le fil de la conversation). */
  const closePanel = useCallback(() => setPanelOpen(false), []);

  /** Sélectionne une version précise dans le panneau (sans l'ouvrir). */
  const selectArtifactVersion = useCallback((artifact: Artifact) => {
    panelKeyRef.current = artifact.key;
    setPanelArtifactId(artifact.id);
  }, []);

  /** Relance le rendu d'un artefact en erreur. */
  const retryArtifact = useCallback(
    (artifactId: string) => {
      const conversationId = activeIdRef.current;
      if (!conversationId) return;
      void emitAck<{ ok?: boolean; error?: string }>("artifact:retry", {
        conversationId,
        artifactId,
      }).then(surRelance);
    },
    [activeIdRef]
  );

  /** Toutes les versions d'une clé d'artefact (sélecteur + diff du panneau). */
  const fetchArtifactVersions = useCallback(
    (key: string): Promise<Artifact[]> => {
      const conversationId = activeIdRef.current;
      if (!conversationId) return Promise.resolve([]);
      return emitAck<{ versions?: Artifact[] }>("artifact:versions", {
        conversationId,
        key,
      }).then(versionsRecues);
    },
    [activeIdRef]
  );

  return {
    artifacts,
    setArtifacts,
    streamingArtifacts,
    setStreamingArtifacts,
    panelOpen,
    setPanelOpen,
    panelArtifactId,
    setPanelArtifactId,
    panelKeyRef,
    fetchArtifacts,
    openArtifact,
    closePanel,
    selectArtifactVersion,
    retryArtifact,
    fetchArtifactVersions,
  };
}
