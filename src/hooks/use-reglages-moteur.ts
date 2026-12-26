// Les réglages de l'agent Hermes, lus et écrits CHEZ LE MOTEUR (report de la
// maquette, chantier 3 lot 1 — DESIGN-EPURE §81) : modèles auxiliaires,
// subagents, modèles de repli. Rien ne vit ici : l'écran reçoit ce que le
// moteur rend après chaque geste — il ne devine jamais l'état. Mêmes
// disciplines que les autres panneaux : ack borné (emitAck), erreur dite et
// rendue à l'appelant, jamais avalée.
"use client";

import { useCallback, useEffect, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import type {
  Delegation,
  ModeleRepli,
  ModelesAuxiliaires,
  PatchDelegation,
  PatchRepli,
} from "@/lib/chat-types";

/** L'issue d'un geste, pour l'écran : écrit ; refusé (`erreur`, la parole du
 *  service ou du moteur) ; ou à confirmer — le moteur demande son accord pour
 *  un modèle coûteux et dit pourquoi. */
export interface IssueGeste {
  ok: boolean;
  erreur?: string;
  confirmation?: string;
}

type ReponseGeste = Record<string, unknown> & { error?: string; confirmation?: string; aRelire?: boolean };

/** Une lecture : la valeur sous `cle`, ou la cause du refus. */
async function lireValeur<T>(evenement: string, cle: string): Promise<{ valeur: T } | { erreur: string }> {
  const res = await emitAck<Record<string, unknown>>(evenement);
  if (res === null) return { erreur: "The service didn't respond (8 s)." };
  if (typeof res.error === "string") return { erreur: res.error };
  return { valeur: res[cle] as T };
}

export function useReglagesMoteur() {
  const [auxiliaires, setAuxiliaires] = useState<ModelesAuxiliaires | null>(null);
  const [delegation, setDelegation] = useState<Delegation | null>(null);
  const [repli, setRepli] = useState<ModeleRepli[] | null>(null);
  const [erreurLecture, setErreurLecture] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  /** Les trois lectures, ensemble ; une liste qui ne peut pas être lue n'est
   *  PAS remplacée par une vide — l'écran garde la sienne, et l'erreur le dit. */
  const relire = useCallback(async () => {
    const [a, d, r] = await Promise.all([
      lireValeur<ModelesAuxiliaires>("hermes:auxiliaires", "auxiliaires"),
      lireValeur<Delegation>("hermes:delegation", "delegation"),
      lireValeur<ModeleRepli[]>("hermes:repli", "repli"),
    ]);
    if ("valeur" in a) setAuxiliaires(a.valeur);
    if ("valeur" in d) setDelegation(d.valeur);
    if ("valeur" in r) setRepli(r.valeur);
    const erreurs = [a, d, r].filter((x): x is { erreur: string } => "erreur" in x);
    setErreurLecture(erreurs.length ? erreurs[0].erreur : null);
  }, []);

  // Lu à l'ouverture du bloc qui le montre (le contenu d'un bloc fermé n'est
  // pas monté) : chaque ouverture relit chez le moteur, jamais une copie.
  // queueMicrotask : pas de setState synchrone dans le corps d'un effet
  // (règle react-hooks/set-state-in-effect, motif du repo).
  useEffect(() => {
    queueMicrotask(() => void relire());
  }, [relire]);

  /** Un geste écrit chez le moteur ; la valeur relue par le service remplace
   *  celle de l'écran. Geste fait mais valeur non relue (`aRelire`) : les
   *  trois listes sont relues. */
  const geste = useCallback(
    async <T,>(
      evenement: string,
      payload: unknown,
      cle: string,
      poser: (valeur: T) => void
    ): Promise<IssueGeste> => {
      setEnCours(true);
      try {
        const res = await emitAck<ReponseGeste>(evenement, payload);
        if (res === null) return { ok: false, erreur: "The service didn't respond (8 s)." };
        if (typeof res.confirmation === "string") return { ok: false, confirmation: res.confirmation };
        if (typeof res.error === "string") return { ok: false, erreur: res.error };
        if (res.aRelire === true || !(cle in res)) await relire();
        else poser(res[cle] as T);
        return { ok: true };
      } finally {
        setEnCours(false);
      }
    },
    [relire]
  );

  const ecrireAuxiliaire = useCallback(
    (task: string, provider: string, model: string, confirmer = false) =>
      geste("hermes:auxiliaires-set", { task, provider, model, confirmer }, "auxiliaires", setAuxiliaires),
    [geste]
  );
  const ecrireDelegation = useCallback(
    (patch: PatchDelegation) =>
      geste("hermes:delegation-set", patch, "delegation", setDelegation),
    [geste]
  );
  const ecrireRepli = useCallback(
    (patch: PatchRepli) => geste("hermes:repli-set", patch, "repli", setRepli),
    [geste]
  );

  return {
    auxiliaires,
    delegation,
    repli,
    erreurLecture,
    enCours,
    relire,
    ecrireAuxiliaire,
    ecrireDelegation,
    ecrireRepli,
  };
}
