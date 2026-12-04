// Partage public lecture seule (F-13/F-03) — extrait de app/page.tsx
// (audit CRAP 2026-11, P4-a) : état, gardes et callbacks déplacés VERBATIM
// (renommage énuméré chat.activeId → activeId) ; la page consomme
// { share, handleShareCreate, handleShareRevoke }.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import { emitAck } from "@/lib/emit-ack";
import type { ShareView } from "@/lib/chat-types";
import { useToast } from "@/hooks/use-toast";

type ToastFn = ReturnType<typeof useToast>["toast"];

/** Ack `share:get` : le lien de la conversation encore active, sinon rien.
 *  F-03 : garde par ref (l'ancienne comparaison portait sur la variable de la
 *  MÊME closure — toujours vraie si l'ack arrivait après un changement). */
function surLienRecu(
  id: string,
  activeIdRef: { current: string | null },
  setShare: (valeur: ShareView | null) => void
) {
  return (res: { share?: ShareView | null } | null): void => {
    if (id !== activeIdRef.current) return;
    if (res) setShare(res.share ?? null);
  };
}

/** Crée le lien public (snapshot figé) et copie l'URL dans le presse-papier.
 *  Revue M-8 : un service muet rend `null` au bout de 8 s, et l'échec est dit. */
async function creerLienPartage(
  id: string,
  setShare: (valeur: ShareView | null) => void,
  toast: ToastFn
): Promise<ShareView | null> {
  const res = await emitAck<{ share?: ShareView; error?: string }>("share:create", {
    conversationId: id,
  });
  const lien = res?.share;
  if (!lien) {
    toast({
      title: "Partage impossible",
      description: res?.error ?? "Le service n'a pas répondu (8 s) — lien non créé.",
      variant: "destructive",
    });
    return null;
  }
  setShare(lien);
  const url = `${window.location.origin}/shared/${lien.token}`;
  navigator.clipboard
    ?.writeText(url)
    .then(() => {
      toast({
        title: "Lien de partage créé et copié",
        description: `${lien.messageCount} message(s) figés — lecture seule, révocable à tout moment.`,
        duration: 4000,
      });
    })
    .catch(() => {
      toast({ title: "Lien de partage créé", description: url, duration: 6000 });
    });
  return lien;
}

/** Ack `share:revoke` : lien retiré, silence (8 s) dit sans mentir. */
function surRevocation(
  setShare: (valeur: ShareView | null) => void,
  toast: ToastFn
) {
  return (res: { ok?: boolean; error?: string } | null): void => {
    if (res?.ok) {
      setShare(null);
      toast({ title: "Lien révoqué", description: "La vue publique n'est plus accessible.", duration: 3000 });
      return;
    }
    if (res === null) {
      toast({
        title: "Révocation incertaine",
        description: "Le service n'a pas répondu (8 s) — vérifiez le lien avant de le transmettre.",
        variant: "destructive",
      });
    }
  };
}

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
    // Revue M-8 : ack borné (8 s). Silence = on ne conclut rien (le lien
    // affiché reste celui du dernier ack reçu).
    void emitAck<{ share?: ShareView | null }>("share:get", { conversationId: id }).then(
      surLienRecu(id, activeIdRef, setShare)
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
    if (!activeId) return null;
    return creerLienPartage(activeId, setShare, toast);
  }, [activeId, toast]);

  /** Révoque le lien actif (le destinataire voit « lien révoqué »). */
  const handleShareRevoke = useCallback(() => {
    if (!activeId) return;
    void emitAck<{ ok?: boolean; error?: string }>("share:revoke", {
      conversationId: activeId,
    }).then(surRevocation(setShare, toast));
  }, [activeId, toast]);

  return { share, handleShareCreate, handleShareRevoke };
}
