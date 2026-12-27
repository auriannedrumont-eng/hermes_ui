// Les hooks shell du moteur, pour le bloc « Hooks » de l'entrée « Tools &
// extensions » (report de la maquette, chantier 4 lot 1 — DESIGN-EPURE §84).
// Mêmes disciplines qu'à use-automatisation : rien ne vit ici, l'écran reçoit
// ce que le moteur rend après chaque geste — il ne devine jamais l'état ; ack
// borné (emitAck), erreur dite et rendue à l'appelant, jamais avalée. Le
// crochet vit dans l'entrée : la ligne « Event hooks » annonce fermée son
// compte — il lui faut la liste du moteur.
"use client";

import { useCallback, useEffect, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import { useToast } from "@/hooks/use-toast";
import type { HookMoteur } from "@/lib/chat-types";
import type { IssueAutomatisation } from "@/hooks/use-automatisation";

type Reponse = Record<string, unknown> & { error?: string; aRelire?: boolean };

/** Ce que le moteur rend : ses hooks et ses événements. */
export interface HooksMoteurLus {
  hooks: HookMoteur[];
  evenements: string[];
}

/** Une liste de hooks telle que le service la rend — ou rien. */
function hooksDans(res: Reponse): HooksMoteurLus | null {
  if (!Array.isArray(res.hooks)) return null;
  return {
    hooks: res.hooks.filter((h): h is HookMoteur => !!h && typeof h === "object"),
    evenements: Array.isArray(res.evenements) ? (res.evenements as string[]).filter((e) => typeof e === "string") : [],
  };
}

export function useHooksMoteur() {
  const { toast } = useToast();
  const [etat, setEtat] = useState<HooksMoteurLus | null>(null);
  const [erreurLecture, setErreurLecture] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  /** Lu à chaque ouverture de l'entrée — jamais une copie. Une lecture qui
   *  échoue n'efface pas ce que l'écran tient déjà — l'erreur le dit. */
  const relire = useCallback(async () => {
    const res = await emitAck<Reponse>("hermes:hooks");
    if (res === null) {
      setErreurLecture("The service didn't respond (8 s).");
      return;
    }
    if (typeof res.error === "string") {
      setErreurLecture(res.error);
      return;
    }
    const lu = hooksDans(res);
    if (lu) setEtat(lu);
    setErreurLecture(null);
  }, []);

  // queueMicrotask : pas de setState synchrone dans le corps d'un effet
  // (règle react-hooks/set-state-in-effect, motif du repo).
  useEffect(() => {
    queueMicrotask(() => void relire());
  }, [relire]);

  /** Un refus du service ou du moteur : rendu à l'appelant et dit une fois à
   *  l'écran — jamais avalé en silence. */
  const refus = useCallback(
    (erreur: string): IssueAutomatisation => {
      toast({ title: "Not done", description: erreur, variant: "destructive" });
      return { ok: false, erreur };
    },
    [toast]
  );

  /** Un geste écrit chez le moteur ; la liste RELUE par le service remplace
   *  celle de l'écran. Geste fait mais liste non relue (`aRelire`) : tout est relu. */
  const geste = useCallback(
    async (evenement: string, payload: unknown): Promise<IssueAutomatisation> => {
      setEnCours(true);
      try {
        const res = await emitAck<Reponse>(evenement, payload);
        if (res === null) return refus("The service didn't respond (8 s).");
        if (typeof res.error === "string") return refus(res.error);
        const lu = hooksDans(res);
        if (res.aRelire === true || !lu) await relire();
        else setEtat(lu);
        return { ok: true, ...res };
      } finally {
        setEnCours(false);
      }
    },
    [relire, refus]
  );

  /** Ajoute UN hook — approuvé sauf refus explicite (dans cette app, un hook
   *  sans approbation ne s'enregistre jamais). */
  const ajouter = useCallback(
    (evenement: string, commande: string) => geste("hermes:hook-ajouter", { evenement, commande }),
    [geste]
  );
  const retirer = useCallback(
    (evenement: string, commande: string) => geste("hermes:hook-retirer", { evenement, commande }),
    [geste]
  );

  return { etat, erreurLecture, enCours, relire, ajouter, retirer };
}

export type HooksMoteur = ReturnType<typeof useHooksMoteur>;
