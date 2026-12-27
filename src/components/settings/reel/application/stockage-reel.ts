"use client";
// L'inventaire des documents générés, tel que la vraie page Storage le lisait (storage-section.tsx) :
// `storage:list` borné par la garde d'ack (emitAck, 8 s : le service muet se dit, jamais une liste
// vide déguisée), et `storage:changed` qui relance la lecture en silence. Une lecture en erreur
// vide la liste : « a cleanup tool never shows stale data ».
import { useCallback, useEffect, useRef, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import { getSocket } from "@/lib/socket";
import type { StorageEntry } from "@/lib/chat-types";

/** Le chien de garde d'une lecture, et la fenêtre d'annulation d'une suppression — les deux
 *  constantes de la vraie page. */
export const GARDE_STOCKAGE_MS = 8_000;
export const FENETRE_ANNULATION_MS = 7_000;

export const TEXTES_STOCKAGE = {
  muet: "The service didn't respond (8 s).",
  illisible: "The inventory couldn't be read — a cleanup tool never shows stale data.",
  vide: "No generated documents yet — the files produced by your conversations will appear here, grouped by project.",
} as const;

type EtatInventaire = { entrees: StorageEntry[] | null; enChargement: boolean; erreur: string | null };

export type InventaireStockage = EtatInventaire & { relancer: () => void };

export function useInventaireStockage(): InventaireStockage {
  const [etat, setEtat] = useState<EtatInventaire>({ entrees: null, enChargement: true, erreur: null });
  const requete = useRef(0);

  const charger = useCallback(async (silencieux: boolean) => {
    const numero = ++requete.current;
    if (!silencieux) setEtat((e) => ({ ...e, enChargement: true }));
    const res = await emitAck<{ entries?: StorageEntry[] }>("storage:list", undefined, GARDE_STOCKAGE_MS);
    if (requete.current !== numero) return;
    // Sans réponse dans les 8 s (`null`) : le service est muet, on le dit. Une réponse mal formée
    // est une lecture illisible — dans les deux cas la liste reste vide, jamais périmée.
    if (res === null) {
      return setEtat({ entrees: null, enChargement: false, erreur: TEXTES_STOCKAGE.muet });
    }
    if (!Array.isArray(res.entries)) {
      return setEtat({ entrees: null, enChargement: false, erreur: TEXTES_STOCKAGE.illisible });
    }
    setEtat({ entrees: res.entries, enChargement: false, erreur: null });
  }, []);

  useEffect(() => {
    queueMicrotask(() => void charger(false));
    const socket = getSocket();
    const surChangement = () => void charger(true);
    socket.on("storage:changed", surChangement);
    return () => {
      socket.off("storage:changed", surChangement);
    };
  }, [charger]);

  return { ...etat, relancer: () => void charger(false) };
}
