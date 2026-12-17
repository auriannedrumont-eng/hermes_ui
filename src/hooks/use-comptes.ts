"use client";

// Comptes — les connecteurs hébergés (maison « Comptes » de Providers). Le
// service relaie la gateway du moteur (`connectors.*`) : l'écran ne tient
// aucune copie. Les lectures se font à l'ouverture de la page Providers (le
// catalogue vient du portail Nous : 600 ms mesurés au premier appel).
// « Connecter » ouvre une opération chez le moteur (il crée l'identité invitée
// au besoin et rend le lien d'autorisation) ; l'opération se suit toutes les
// 2 s jusqu'à son règlement, puis les listes se relisent.
import { useCallback, useEffect, useMemo, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import type {
  CompteConnexion,
  CompteConnecteur,
  CompteHote,
  ConnecteurCatalogue,
} from "@/lib/chat-types";

/** Le portail Nous + la gateway : 600 ms mesurés au premier appel, marge large. */
const LENT = 30_000;
/** « Connecter » : le moteur ouvre l'opération (45 s côté moteur). */
const OUVERTURE = 60_000;
const PAS_SUIVI_MS = 2_000;
/** Au-delà, l'opération du moteur a expiré (échéance 600 s) : on arrête de lire. */
const SUIVI_MAX_MS = 12 * 60_000;
const SILENCE_SERVICE = "Le service n'a pas répondu.";

/** Le retour de « Connecter » / « Reconnecter » : l'opération ouverte, ou le refus. */
export type RetourConnexion = { connexion: CompteConnexion } | { error: string };

/** Les trois lectures d'un coup : catalogue, liste du moteur, comptes connectés. */
function lireTout() {
  return Promise.all([
    emitAck<{ catalogue?: ConnecteurCatalogue[]; error?: string }>("comptes:catalogue", undefined, LENT),
    emitAck<{ liste?: { available: boolean; connecteurs: CompteConnecteur[] }; error?: string }>(
      "comptes:liste",
      undefined,
      LENT
    ),
    emitAck<{ comptes?: CompteHote[]; error?: string }>("comptes:comptes", undefined, LENT),
  ]);
}

type Lectures = Awaited<ReturnType<typeof lireTout>>;

/** La cause d'un refus des lectures (la première dite par le service), ou
 *  null quand les trois sont complètes. */
function motifRefus([cat, liste, hote]: Lectures): string | null {
  const complet = Boolean(cat?.catalogue && liste?.liste && Array.isArray(hote?.comptes));
  return complet ? null : (cat?.error ?? liste?.error ?? hote?.error ?? SILENCE_SERVICE);
}

async function demanderConnexion(slug: string): Promise<RetourConnexion> {
  const res = await emitAck<{ connexion?: CompteConnexion; error?: string }>(
    "comptes:connecter",
    { slug },
    OUVERTURE
  );
  return res?.connexion
    ? { connexion: res.connexion }
    : { error: res?.error ?? SILENCE_SERVICE };
}

async function demanderReconnexion(slug: string, connectionId: string): Promise<RetourConnexion> {
  const res = await emitAck<{ connexion?: CompteConnexion; error?: string }>(
    "comptes:reconnecter",
    { slug, connectionId },
    OUVERTURE
  );
  return res?.connexion
    ? { connexion: res.connexion }
    : { error: res?.error ?? SILENCE_SERVICE };
}

async function demanderRetrait(connectionId: string): Promise<{ ok: true } | { error: string }> {
  const res = await emitAck<{ ok?: boolean; error?: string }>(
    "comptes:retirer",
    { connectionId },
    OUVERTURE
  );
  return res?.ok ? { ok: true } : { error: res?.error ?? SILENCE_SERVICE };
}

/** Le suivi de l'opération ouverte : une lecture toutes les 2 s ; au règlement,
 *  les listes se relisent (le compte passe actif, ou le refus se lit). */
function useSuiviOperation(
  operation: CompteConnexion | null,
  surNouvelle: (connexion: CompteConnexion) => void,
  surReglement: () => void
) {
  const opId = operation?.opId ?? "";
  const regle = operation?.settled === true;
  useEffect(() => {
    if (!opId || regle) return;
    const debut = Date.now();
    const minuterie = setInterval(() => {
      if (Date.now() - debut > SUIVI_MAX_MS) {
        clearInterval(minuterie);
        return;
      }
      void emitAck<{ connexion?: CompteConnexion; error?: string }>(
        "comptes:operation",
        { opId },
        LENT
      ).then((res) => {
        if (!res?.connexion) return;
        surNouvelle(res.connexion);
        if (res.connexion.settled) {
          clearInterval(minuterie);
          surReglement();
        }
      });
    }, PAS_SUIVI_MS);
    return () => clearInterval(minuterie);
  }, [opId, regle, surNouvelle, surReglement]);
}

export function useComptes() {
  const [catalogue, setCatalogue] = useState<ConnecteurCatalogue[] | null>(null);
  const [connecteurs, setConnecteurs] = useState<CompteConnecteur[]>([]);
  const [comptes, setComptes] = useState<CompteHote[]>([]);
  const [charge, setCharge] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [operation, setOperation] = useState<CompteConnexion | null>(null);
  const [enCours, setEnCours] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const lectures = await lireTout();
    const [cat, liste, hote] = lectures;
    if (cat?.catalogue) setCatalogue(cat.catalogue);
    if (liste?.liste) setConnecteurs(liste.liste.connecteurs);
    if (Array.isArray(hote?.comptes)) setComptes(hote.comptes);
    setErreur(motifRefus(lectures));
    setCharge(true);
  }, []);

  // queueMicrotask : pas de setState synchrone dans le corps d'un effet
  // (règle react-hooks/set-state-in-effect, motif du repo).
  useEffect(() => {
    queueMicrotask(() => void refresh());
  }, [refresh]);

  useSuiviOperation(operation, setOperation, refresh);

  const connecter = useCallback(async (slug: string): Promise<RetourConnexion> => {
    setEnCours(slug);
    const res = await demanderConnexion(slug);
    setEnCours(null);
    if ("connexion" in res) setOperation(res.connexion);
    return res;
  }, []);

  const reconnecter = useCallback(
    async (slug: string, connectionId: string): Promise<RetourConnexion> => {
      setEnCours(slug);
      const res = await demanderReconnexion(slug, connectionId);
      setEnCours(null);
      if ("connexion" in res) setOperation(res.connexion);
      return res;
    },
    []
  );

  const retirer = useCallback(
    async (connectionId: string): Promise<{ ok: true } | { error: string }> => {
      const res = await demanderRetrait(connectionId);
      if ("ok" in res) void refresh();
      return res;
    },
    [refresh]
  );

  return useMemo(
    () => ({
      catalogue,
      connecteurs,
      comptes,
      charge,
      erreur,
      operation,
      enCours,
      refresh,
      connecter,
      reconnecter,
      retirer,
    }),
    [catalogue, connecteurs, comptes, charge, erreur, operation, enCours, refresh, connecter, reconnecter, retirer]
  );
}

export type ComptesApi = ReturnType<typeof useComptes>;
