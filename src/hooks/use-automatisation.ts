// Les portes d'Automation et de Profiles (report de la maquette, chantier 3
// lot 3 — DESIGN-EPURE §83) : les tâches planifiées, les profils du moteur,
// les sessions d'autres agents. Rien ne vit ici : l'écran reçoit ce que le
// moteur rend après chaque geste — il ne devine jamais l'état. Mêmes
// disciplines qu'au lot 2 (use-reglages-cles) : ack borné (emitAck), erreur
// dite et rendue à l'appelant, jamais avalée. Le crochet vit dans
// HermesSection : un bloc fermé n'est pas monté, et son titre annonce
// pourtant son état — il lui faut les listes du moteur.
"use client";

import { useCallback, useEffect, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import { useToast } from "@/hooks/use-toast";
import type { ProfilMoteur, SessionEtrangere, TachePlanifiee } from "@/lib/chat-types";

type Reponse = Record<string, unknown> & { error?: string; aRelire?: boolean };

/** Une lecture : la réponse du service, ou la cause de son refus. */
async function lireBrut(evenement: string): Promise<{ res: Reponse } | { erreur: string }> {
  const res = await emitAck<Reponse>(evenement);
  if (res === null) return { erreur: "The service didn't respond (8 s)." };
  if (typeof res.error === "string") return { erreur: res.error };
  return { res };
}

/** Ce qu'un geste rend : fait, avec ce que le moteur a dit (une archive, un
 *  nom, les listes relues) — ou refusé, avec la cause. */
export type IssueAutomatisation = { ok: true } & Reponse | { ok: false; erreur: string };

export interface ProfilsMoteurLus {
  profils: ProfilMoteur[];
  /** Le profil servi par la passerelle en cours. */
  courant: string | null;
}

export function useAutomatisation() {
  const { toast } = useToast();
  const [taches, setTaches] = useState<TachePlanifiee[] | null>(null);
  const [moteur, setMoteur] = useState<ProfilsMoteurLus | null>(null);
  const [sessions, setSessions] = useState<SessionEtrangere[] | null>(null);
  const [erreurLecture, setErreurLecture] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  /** Trois lectures en une passe ; une lecture qui échoue n'efface pas ce que
   *  l'écran tient déjà — l'erreur le dit. */
  const relire = useCallback(async () => {
    const [t, p, s] = await Promise.all([
      lireBrut("hermes:taches"),
      lireBrut("hermes:profils"),
      lireBrut("hermes:sessions-etrangeres"),
    ]);
    if ("res" in t && Array.isArray(t.res.taches)) setTaches(t.res.taches as TachePlanifiee[]);
    if ("res" in p && Array.isArray(p.res.profils)) {
      setMoteur({ profils: p.res.profils as ProfilMoteur[], courant: (p.res.courant as string | null) ?? null });
    }
    if ("res" in s && Array.isArray(s.res.sessions)) setSessions(s.res.sessions as SessionEtrangere[]);
    const erreurs = [t, p, s].filter((x): x is { erreur: string } => "erreur" in x);
    setErreurLecture(erreurs.length ? erreurs[0].erreur : null);
  }, []);

  // Lu à l'ouverture de l'entrée Hermes : chaque ouverture relit chez le
  // moteur, jamais une copie. queueMicrotask : pas de setState synchrone dans
  // le corps d'un effet (règle react-hooks/set-state-in-effect, motif du repo).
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

  /** Un geste écrit chez le moteur ; les listes RELUES par le service
   *  remplacent celles de l'écran. Geste fait mais listes non relues
   *  (`aRelire`) : tout est relu. */
  const geste = useCallback(
    async (evenement: string, payload: unknown): Promise<IssueAutomatisation> => {
      setEnCours(true);
      try {
        const res = await emitAck<Reponse>(evenement, payload);
        if (res === null) return refus("The service didn't respond (8 s).");
        if (typeof res.error === "string") return refus(res.error);
        if (res.aRelire === true) await relire();
        else {
          if (Array.isArray(res.taches)) setTaches(res.taches as TachePlanifiee[]);
          if (Array.isArray(res.profils)) {
            setMoteur({ profils: res.profils as ProfilMoteur[], courant: (res.courant as string | null) ?? null });
          }
        }
        return { ok: true, ...res };
      } finally {
        setEnCours(false);
      }
    },
    [relire, refus]
  );

  const creerTache = useCallback(
    (tache: { nom: string; quand: string; fait: string }) => geste("hermes:tache-creer", tache),
    [geste]
  );
  const basculerTache = useCallback(
    (id: string, actif: boolean) => geste("hermes:tache-basculer", { id, actif }),
    [geste]
  );
  const retirerTache = useCallback((id: string) => geste("hermes:tache-retirer", { id }), [geste]);
  const creerProfil = useCallback((nom: string) => geste("hermes:profil-creer", { nom }), [geste]);
  const exporterProfil = useCallback((nom: string) => geste("hermes:profil-exporter", { nom }), [geste]);
  const restaurerProfil = useCallback(
    (chemin: string) => geste("hermes:profil-restaurer", { chemin }),
    [geste]
  );

  return {
    taches,
    moteur,
    sessions,
    erreurLecture,
    enCours,
    relire,
    creerTache,
    basculerTache,
    retirerTache,
    creerProfil,
    exporterProfil,
    restaurerProfil,
  };
}

export type Automatisation = ReturnType<typeof useAutomatisation>;
