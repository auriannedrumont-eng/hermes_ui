// Les réglages de l'entrée Hermes, lot 2 (report de la maquette, chantier 3 —
// DESIGN-EPURE §82) : les groupes d'outils (Capabilities) et les clés de
// configuration du moteur (Permissions, Privacy, Limits). Rien ne vit ici :
// l'écran reçoit ce que le moteur rend après chaque geste — il ne devine
// jamais l'état. Mêmes disciplines qu'au lot 1 (use-reglages-moteur) : ack
// borné (emitAck), erreur dite et rendue à l'appelant, jamais avalée.
// Le crochet vit dans HermesSection : un bloc fermé n'est pas monté, et son
// titre annonce pourtant son état — il lui faut les valeurs du moteur.
"use client";

import { useCallback, useEffect, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import { useToast } from "@/hooks/use-toast";
import { CLES_HERMES, type GroupeOutil, type ValeurCle } from "@/lib/chat-types";
import type { IssueGeste } from "@/hooks/use-reglages-moteur";

type ReponseGeste = Record<string, unknown> & {
  error?: string;
  aRelire?: boolean;
  valeurs?: Record<string, ValeurCle>;
  groupes?: GroupeOutil[];
  installation?: string;
};

/** Une lecture : la valeur sous `cle`, ou la cause du refus. */
async function lireValeur<T>(evenement: string, payload: unknown, cle: string): Promise<{ valeur: T } | { erreur: string }> {
  const res = await emitAck<Record<string, unknown>>(evenement, payload);
  if (res === null) return { erreur: "The service didn't respond (8 s)." };
  if (typeof res.error === "string") return { erreur: res.error };
  return { valeur: res[cle] as T };
}

export function useReglagesCles() {
  const { toast } = useToast();
  const [groupes, setGroupes] = useState<GroupeOutil[] | null>(null);
  const [valeurs, setValeurs] = useState<Record<string, ValeurCle>>({});
  const [erreurLecture, setErreurLecture] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  /** Les deux lectures, ensemble ; une lecture qui échoue n'efface pas ce que
   *  l'écran tient déjà — l'erreur le dit. */
  const relire = useCallback(async () => {
    const [g, v] = await Promise.all([
      lireValeur<GroupeOutil[]>("hermes:outils", undefined, "groupes"),
      lireValeur<Record<string, ValeurCle>>("hermes:cles", { cles: CLES_HERMES }, "valeurs"),
    ]);
    if ("valeur" in g) setGroupes(g.valeur);
    if ("valeur" in v) setValeurs((avant) => ({ ...avant, ...v.valeur }));
    const erreurs = [g, v].filter((x): x is { erreur: string } => "erreur" in x);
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
    (erreur: string): IssueGeste => {
      toast({ title: "Setting not saved", description: erreur, variant: "destructive" });
      return { ok: false, erreur };
    },
    [toast]
  );

  /** Un geste écrit chez le moteur ; les valeurs relues par le service
   *  remplacent celles de l'écran. Geste fait mais valeurs non relues
   *  (`aRelire`) : tout est relu. */
  const geste = useCallback(
    async (evenement: string, payload: unknown): Promise<IssueGeste> => {
      setEnCours(true);
      try {
        const res = await emitAck<ReponseGeste>(evenement, payload);
        if (res === null) return refus("The service didn't respond (8 s).");
        if (typeof res.error === "string") return refus(res.error);
        if (res.aRelire === true) await relire();
        else {
          if (res.valeurs) setValeurs((avant) => ({ ...avant, ...res.valeurs }));
          if (res.groupes) setGroupes(res.groupes);
        }
        // Un groupe qui s'allume peut lancer son installation en fond : le
        // moteur vient de le dire, l'écran le répète une fois.
        if (typeof res.installation === "string" && res.installation) {
          toast({
            title: "Installation started in the background",
            description: `Hermes is installing what this tool needs (${res.installation}).`,
          });
        }
        return { ok: true };
      } finally {
        setEnCours(false);
      }
    },
    [relire, refus, toast]
  );

  const basculerOutil = useCallback(
    (name: string, enabled: boolean) => geste("hermes:outils-set", { name, enabled }),
    [geste]
  );
  const ecrireCle = useCallback(
    (cle: string, valeur: ValeurCle) => geste("hermes:cle-set", { cle, valeur }),
    [geste]
  );
  const liste = useCallback(
    (cle: string, ajouter?: string, retirer?: string) => geste("hermes:liste-set", { cle, ajouter, retirer }),
    [geste]
  );
  const ecrireMetriques = useCallback(
    (enabled: boolean, send: boolean) => geste("hermes:metriques-set", { enabled, send }),
    [geste]
  );

  return {
    groupes,
    valeurs,
    erreurLecture,
    enCours,
    relire,
    basculerOutil,
    ecrireCle,
    liste,
    ecrireMetriques,
  };
}

export type ReglagesCles = ReturnType<typeof useReglagesCles>;
