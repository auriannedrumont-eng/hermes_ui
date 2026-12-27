// Le bloc « Engine » de l'entrée Hermes (report de la maquette, chantier 3
// lot 3 — DESIGN-EPURE §83) : la carte du moteur, TELLE QUELLE, sorti de
// System et rangée ici. Le bloc fermé annonce son état (« Up to date »,
// « Updating… ») : il lui faut l'état du moteur avant que la carte soit
// montée — ce crochet le lit et le suit, sans rien garder d'autre.
"use client";

import { useEffect, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import { getSocket } from "@/lib/socket";
import { libelleMoteurDepuis } from "@/components/settings/agent-motor-card";
import type { MotorJournalEntry as JournalWire, MotorState } from "@/lib/chat-types";

type EtatRecu = (MotorState & { journal?: JournalWire[] }) | { installed?: string | null; journal?: JournalWire[] } | null;

/** L'état du moteur, lu au montage et suivi au fil « agent:motor-changed » —
 *  la même source que la carte (agent:motor-state, agent:journal). */
export function useEtatMoteur(): { etat: MotorState | null; journal: JournalWire[] } {
  const [etat, setEtat] = useState<MotorState | null>(null);
  const [journal, setJournal] = useState<JournalWire[]>([]);

  useEffect(() => {
    let vivant = true;
    const surEtat = (res: EtatRecu) => {
      if (!vivant || !res) return;
      setEtat(res as MotorState);
      setJournal(res.journal ?? []);
    };
    // Ack borné (8 s) ; un moteur muet laisse le titre sur « … ».
    void emitAck<EtatRecu>("agent:motor-state").then(surEtat);
    const socket = getSocket();
    const surChangement = (s: MotorState) => {
      if (!vivant) return;
      setEtat(s);
      void emitAck<{ journal?: JournalWire[] }>("agent:journal").then((r) => {
        if (vivant) setJournal(r?.journal ?? []);
      });
    };
    socket.on("agent:motor-changed", surChangement);
    return () => {
      vivant = false;
      socket.off("agent:motor-changed", surChangement);
    };
  }, []);

  return { etat, journal };
}

/** Ce que le bloc fermé annonce ; « … » tant que le moteur n'a pas répondu. */
export function annonceMoteur(etat: MotorState | null, journal: JournalWire[], connected: boolean): string {
  return libelleMoteurDepuis(etat, journal, connected) ?? "…";
}
