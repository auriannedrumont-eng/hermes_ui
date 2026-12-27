"use client";
// Ce que les lignes des six entrées nomment : les dossiers réels (projects:list) et les modèles
// réels du service (models:list). La coquille qui possède déjà ces listes (useHermesChat) les passe
// en options ; sans elles, le catalogue les lit lui-même au montage. Une liste non reçue reste
// `null` et se dit « … » — jamais un exemple.
import { useEffect, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import type { ModelOption, Project } from "@/lib/chat-types";

export type OptionsCatalogue = { projets?: Project[]; modeles?: ModelOption[] };

export type Catalogue = {
  projets: Project[];
  modeles: ModelOption[];
  /** Les listes lues (ou reçues) : avant, les lignes qui en dépendent disent « … ». */
  charges: { projets: boolean; modeles: boolean };
  /** Une lecture restée sans réponse : la ligne du dossier le dit par sa note. */
  erreurs: { projets: boolean; modeles: boolean };
};

export function useCatalogue(opts: OptionsCatalogue = {}): Catalogue {
  const donnes = Boolean(opts.projets) && Boolean(opts.modeles);
  const [lus, setLus] = useState<{ projets: Project[] | null; modeles: ModelOption[] | null }>({ projets: null, modeles: null });
  const [erreurs, setErreurs] = useState({ projets: false, modeles: false });
  useEffect(() => {
    if (donnes) return;
    let montes = true;
    if (!opts.projets) {
      void emitAck<{ projects?: Project[] }>("projects:list").then((res) => {
        if (!montes) return;
        if (!res || !Array.isArray(res.projects)) return setErreurs((e) => ({ ...e, projets: true }));
        setErreurs((e) => ({ ...e, projets: false }));
        setLus((l) => ({ ...l, projets: res.projects ?? [] }));
      });
    }
    if (!opts.modeles) {
      void emitAck<{ models?: ModelOption[] }>("models:list").then((res) => {
        if (!montes) return;
        if (!res || !Array.isArray(res.models)) return setErreurs((e) => ({ ...e, modeles: true }));
        setErreurs((e) => ({ ...e, modeles: false }));
        setLus((l) => ({ ...l, modeles: res.models ?? [] }));
      });
    }
    return () => {
      montes = false;
    };
    // Les listes reçues sont suivies par leur propriétaire ; les nôtres se lisent au montage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [donnes]);
  return {
    projets: opts.projets ?? lus.projets ?? [],
    modeles: opts.modeles ?? lus.modeles ?? [],
    charges: { projets: Boolean(opts.projets) || lus.projets !== null, modeles: Boolean(opts.modeles) || lus.modeles !== null },
    erreurs,
  };
}
