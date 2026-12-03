// Partage public lecture seule (F-13/F-03) — extrait de app/page.tsx
// (audit CRAP 2026-11, P4-a) : état, gardes et callbacks déplacés VERBATIM
// (renommage énuméré chat.activeId → activeId) ; la page consomme
// { share, handleShareCreate, handleShareRevoke }.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import type { ShareView } from "@/lib/chat-types";
import { useToast } from "@/hooks/use-toast";

type ToastFn = ReturnType<typeof useToast>["toast"];

export function useShareConversation(
  activeId: string | null,
  toast: ToastFn
): {
  share: ShareView | null;
  handleShareCreate: () => Promise<ShareView | null>;
  handleShareRevoke: () => void;
} {
  const [share, setShare] = useState<ShareView | null>(null);
  const activeIdRef = useRef<string | null>(activeId);
  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);
  // F-03 : purge du lien de partage au changement de conversation, pendant
  // le rendu (motif React « adjust state on prop change » — pas d'effet,
  // l'ancien `if (!id) return` laissait le lien de la conversation
  // précédente affiché quand activeId passait à null).
  const [shareConvId, setShareConvId] = useState<string | null>(activeId);
  if (activeId !== shareConvId) {
    setShareConvId(activeId);
    setShare(null);
  }
  useEffect(() => {
    const id = activeId;
    if (!id) return;
    const socket = getSocket();
    socket.emit(
      "share:get",
      { conversationId: id },
      (res: { share?: ShareView | null } = {}) => {
        // F-03 : garde par ref (l'ancienne comparaison comparait la
        // variable de la MÊME closure — toujours vraie si l'ack arrivait
        // après un changement de conversation).
        if (id !== activeIdRef.current) return;
        setShare(res.share ?? null);
      }
    );
  }, [activeId]);
  useEffect(() => {
    const socket = getSocket();
    const onShareChanged = (p: { conversationId: string; share?: ShareView | null }) => {
      if (p.conversationId !== activeId) return;
      setShare(p.share ?? null);
    };
    socket.on("share:changed", onShareChanged);
    return () => {
      socket.off("share:changed", onShareChanged);
    };
  }, [activeId]);

  /** Crée le lien public (snapshot figé) et copie l'URL dans le presse-papier. */
  const handleShareCreate = useCallback(async (): Promise<ShareView | null> => {
    const id = activeId;
    if (!id) return null;
    return new Promise((resolve) => {
      getSocket().emit(
        "share:create",
        { conversationId: id },
        (res: { share?: ShareView; error?: string } = {}) => {
          if (res.share) {
            setShare(res.share);
            const url = `${window.location.origin}/shared/${res.share.token}`;
            navigator.clipboard
              ?.writeText(url)
              .then(() => {
                toast({
                  title: "Lien de partage créé et copié",
                  description: `${res.share!.messageCount} message(s) figés — lecture seule, révocable à tout moment.`,
                  duration: 4000,
                });
              })
              .catch(() => {
                toast({
                  title: "Lien de partage créé",
                  description: url,
                  duration: 6000,
                });
              });
          } else if (res.error) {
            toast({
              title: "Partage impossible",
              description: res.error,
              variant: "destructive",
            });
          }
          resolve(res.share ?? null);
        }
      );
    });
  }, [activeId, toast]);

  /** Révoque le lien actif (le destinataire voit « lien révoqué »). */
  const handleShareRevoke = useCallback(() => {
    const id = activeId;
    if (!id) return;
    getSocket().emit(
      "share:revoke",
      { conversationId: id },
      (res: { ok?: boolean } = {}) => {
        if (res.ok) {
          setShare(null);
          toast({ title: "Lien révoqué", description: "La vue publique n'est plus accessible.", duration: 3000 });
        }
      }
    );
  }, [activeId, toast]);
  return { share, handleShareCreate, handleShareRevoke };
}
