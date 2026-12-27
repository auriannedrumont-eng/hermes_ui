// Fournisseurs & clés + Extensions — état et actions du chantier
// « Paramètres v2.2 » (FORK.md §7.4). Consomme le même singleton socket
// que le hook de chat ; les secrets ne circulent que du client vers le
// service (une fois, à l'ajout) — jamais dans l'autre sens.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import { getSocket } from "@/lib/socket";
import { enAnglais } from "@/lib/providers-anglais";
import type {
  ExtensionCommit,
  ExtensionView,
  KeyStatus,
  ProviderCatalogEntry,
  ProviderKeyView,
  ProviderKind,
  ProviderStrategy,
  ProviderView,
} from "@/lib/chat-types";

interface EmitResult<T> {
  ok?: boolean;
  error?: string;
  skipped?: boolean;
  changed?: boolean;
  detail?: string | null;
  extension?: T;
  commits?: ExtensionCommit[];
}

/** Résultat de l'ajout unifié (registry:install) — le service décide ce
 *  que l'entrée devient : dépôt, serveur MCP ou fournisseur. */
export interface InstallResult {
  what?: "repo" | "mcp" | "provider";
  extension?: ExtensionView;
  provider?: ProviderView;
  commits?: ExtensionCommit[];
  error?: string;
}

/** Compte-rendu du moteur après une clé confiée (il est seul à servir un modèle). */
export interface EngineHandoff {
  ok: boolean;
  via: "key" | "endpoint" | "none";
  models: number;
  envVar?: string | null;
  endpointId?: string | null;
  error?: string;
}

/** Ack `providers:list` : liste seedée une fois (l'état « chargé » suit). */
function surFournisseurs(deps: {
  setProvidersIfChanged: (liste: ProviderView[]) => void;
  setProvidersLoaded: (valeur: boolean) => void;
  setProvidersError: (valeur: boolean) => void;
}) {
  const { setProvidersIfChanged, setProvidersLoaded, setProvidersError } = deps;
  return (res: { providers?: ProviderView[] } | null): void => {
    // Pas de liste (ack perdu ou réponse sans liste) : refus dit, l'état
    // « chargé » ne suit pas — la liste déjà lue reste affichée.
    if (!Array.isArray(res?.providers)) {
      setProvidersError(true);
      return;
    }
    setProvidersError(false);
    setProvidersIfChanged(res.providers);
    setProvidersLoaded(true);
  };
}

/** Ack `providers:catalog`. */
function surCatalogue(setCatalogIfChanged: (liste: ProviderCatalogEntry[]) => void) {
  return (res: { catalog?: ProviderCatalogEntry[] } | null): void => {
    if (Array.isArray(res?.catalog)) setCatalogIfChanged(res.catalog);
  };
}

/** Ack `extensions:list`. */
function surExtensions(setExtensionsIfChanged: (liste: ExtensionView[]) => void) {
  return (res: { extensions?: ExtensionView[] } | null): void => {
    if (Array.isArray(res?.extensions)) setExtensionsIfChanged(res.extensions);
  };
}

export function useProviders() {
  const [providers, setProviders] = useState<ProviderView[]>([]);
  const [catalog, setCatalog] = useState<ProviderCatalogEntry[]>([]);
  const [extensions, setExtensions] = useState<ExtensionView[]>([]);
  // Lot audit 2026-11-21 : distinguer « en chargement » et « vide » — l'état
  // vide s'affichait immédiatement à chaque ouverture lente (« Aucun
  // fournisseur configuré »), trompeur.
  const [providersLoaded, setProvidersLoaded] = useState(false);
  // Panneau réel, lot 2 (DESIGN-EPURE §32) : la liste a-t-elle été REFUSÉE —
  // le service n'a pas acquitté dans les 8 s. La grille le dit et propose
  // « Réessayer » ; sans cet état, un service muet laissait l'écran sur
  // « chargement » sans jamais le dire.
  const [providersError, setProvidersError] = useState(false);
  // Correctif 2026-11-19 (6), suite M-1 : le service reconstruit ses vues à
  // CHAQUE réponse (nouvelles références, contenu identique — la désérialisation
  // JSON côté client ne peut pas faire autrement). Un `setProviders(res…)`
  // systématique re-rendait donc la page à chaque réponse, changée ou non,
  // et changeait l'identité de l'objet `api` (le useMemo du retour dépend de
  // ces tableaux) — carburant de la boucle d'ouverture du volet Paramètres.
  // Garde-fou : les setters n'engagent l'état QUE si le contenu a réellement
  // changé, comparé par signature (les vues sont des objets sérialisables
  // produits par providersWire/extensionsWire — l'ordre des listes est
  // déterministe côté service, ORDER BY stable).
  const lastSigRef = useRef({ providers: "", catalog: "", extensions: "" });
  const setProvidersIfChanged = useCallback((next: ProviderView[]) => {
    const sig = JSON.stringify(next);
    if (sig === lastSigRef.current.providers) return;
    lastSigRef.current.providers = sig;
    setProviders(next);
  }, []);
  const setCatalogIfChanged = useCallback((next: ProviderCatalogEntry[]) => {
    const sig = JSON.stringify(next);
    if (sig === lastSigRef.current.catalog) return;
    lastSigRef.current.catalog = sig;
    setCatalog(next);
  }, []);
  const setExtensionsIfChanged = useCallback((next: ExtensionView[]) => {
    const sig = JSON.stringify(next);
    if (sig === lastSigRef.current.extensions) return;
    lastSigRef.current.extensions = sig;
    setExtensions(next);
  }, []);

  const refresh = useCallback(() => {
    // Revue M-8 : les trois lectures passent par `emitAck` (8 s) — un ack
    // perdu laissait la liste des fournisseurs, le catalogue et les
    // extensions sur l'état précédent, sans jamais le dire.
    void emitAck<{ providers?: ProviderView[] }>("providers:list").then(
      surFournisseurs({ setProvidersIfChanged, setProvidersLoaded, setProvidersError })
    );
    void emitAck<{ catalog?: ProviderCatalogEntry[] }>("providers:catalog").then(
      surCatalogue(setCatalogIfChanged)
    );
    void emitAck<{ extensions?: ExtensionView[] }>("extensions:list").then(
      surExtensions(setExtensionsIfChanged)
    );
  }, []);

  useEffect(() => {
    const socket = getSocket();

    const onProviders = (res: { providers?: ProviderView[] } = {}) => {
      if (Array.isArray(res.providers)) setProvidersIfChanged(res.providers);
    };
    const onExtensions = (res: { extensions?: ExtensionView[] } = {}) => {
      if (Array.isArray(res.extensions)) setExtensionsIfChanged(res.extensions);
    };
    if (socket.connected) refresh();
    socket.on("connect", refresh);
    socket.on("providers:changed", onProviders);
    socket.on("extensions:changed", onExtensions);
    return () => {
      socket.off("connect", refresh);
      socket.off("providers:changed", onProviders);
      socket.off("extensions:changed", onExtensions);
    };
  }, [refresh]);

  /** Émet un événement et renvoie la réponse du service, ou `null` si le
   *  service n'acquitte pas dans le délai (chien de garde emitAck) — les
   *  états « en cours » des boutons ne restent plus figés pour toujours.
   *  L'appelant doit traiter `null` comme un échec visible. */
  const emit = useCallback(
    <T,>(event: string, payload: unknown): Promise<T | null> => emitAck<T>(event, payload),
    []
  );

  // ── Fournisseurs & clés ───────────────────────────────────────────

  /** Ajoute un fournisseur — `name` vient du sélecteur (valeur canonique
   *  du catalogue) ou une adresse https ; `baseUrl` n'est envoyé que si
   *  le champ « endpoint » a été rempli/modifié. */
  const addProvider = useCallback(
    (name: string, kind: ProviderKind, baseUrl?: string) =>
      emit<{ provider?: ProviderView; error?: string }>("providers:add", {
        name,
        kind,
        ...(baseUrl ? { baseUrl } : {}),
      }),
    [emit]
  );

  const removeProvider = useCallback(
    (id: string) => emit<{ ok?: boolean; error?: string }>("providers:remove", { id }),
    [emit]
  );

  const setStrategy = useCallback(
    (id: string, strategy: ProviderStrategy) =>
      emit<{ provider?: ProviderView; error?: string }>("providers:set-strategy", {
        id,
        strategy,
      }),
    [emit]
  );

  /** Adresse (endpoint) éditable, v2.5 — chaîne vide = retour au canon. */
  const setProviderBase = useCallback(
    (id: string, baseUrl: string) =>
      emit<{ provider?: ProviderView; error?: string }>("providers:set-base", {
        id,
        baseUrl,
      }),
    [emit]
  );

  const addKey = useCallback(
    (providerId: string, label: string, secret: string) =>
      emit<{
        key?: ProviderKeyView;
        provider?: ProviderView;
        engine?: EngineHandoff;
        error?: string;
      }>("providers:add-key", {
        providerId,
        label,
        secret,
      }),
    [emit]
  );

  const removeKey = useCallback(
    (keyId: string) => emit<{ ok?: boolean; error?: string }>("providers:remove-key", { keyId }),
    [emit]
  );

  const testKey = useCallback(
    (keyId: string) =>
      emit<{
        ok?: boolean;
        key?: ProviderKeyView | null;
        provider?: ProviderView | null;
        /** Le mot du test, quand la clé n'est plus là pour le porter. */
        detail?: string | null;
        error?: string;
      }>("providers:test-key", { keyId }),
    [emit]
  );

  // ── Extensions ────────────────────────────────────────────────────

  const addExtension = useCallback(
    (kind: "repo" | "mcp", source: string, channel?: string | null) =>
      emit<EmitResult<ExtensionView>>("extensions:add", { kind, source, channel }),
    [emit]
  );

  /** Ajout unifié (v2.6) : un nom (« tavily ») ou une adresse (dépôt
   *  GitHub, serveur https, commande de lancement) — le service résout et
   *  installe seul ; la clé API s'ajoute ensuite sur la fiche. */
  const installAnything = useCallback(
    (source: string) => emit<InstallResult>("registry:install", { source }),
    [emit]
  );

  const toggleExtension = useCallback(
    (id: string, enabled: boolean) =>
      emit<{ extension?: ExtensionView; error?: string }>("extensions:toggle", { id, enabled }),
    [emit]
  );

  const removeExtension = useCallback(
    (id: string) => emit<{ ok?: boolean; error?: string }>("extensions:remove", { id }),
    [emit]
  );

  const pinExtension = useCallback(
    (id: string, pinned: boolean) =>
      emit<{ extension?: ExtensionView; error?: string }>("extensions:pin", { id, pinned }),
    [emit]
  );

  const checkExtension = useCallback(
    (id: string) => emit<EmitResult<ExtensionView>>("extensions:check", { id }),
    [emit]
  );

  const updateExtension = useCallback(
    (id: string) => emit<EmitResult<ExtensionView>>("extensions:update", { id }),
    [emit]
  );

  /** Modifications non encore appliquées (footer du volet, v4). */
  const pendingEngineCount = useMemo(
    () => extensions.filter((e) => e.enabled !== e.applied).length,
    [extensions]
  );

  // Revue 2026-11-19, M-1 (P) : l'objet API doit être stable — le volet
  // Paramètres le met dans les dépendances de son effet d'ouverture
  // (`if (open) api.refresh()`), et un littéral recréé à chaque rendu
  // refermait la boucle : refresh → setState → re-render → nouvel objet
  // `api` → effet re-déclenché → refresh… (3 requêtes socket par cycle,
  // tant que le volet est ouvert). Tous les membres sont déjà des
  // références stables (useCallback sur `emit` lui-même stable) ou des
  // valeurs d'état : le memo ne change que quand l'état change réellement.
  return useMemo(
    () => ({
      providers,
      catalog,
      extensions,
      providersLoaded,
      providersError,
      pendingEngineCount,
      refresh,
      addProvider,
      removeProvider,
      setStrategy,
      setProviderBase,
      addKey,
      removeKey,
      testKey,
      addExtension,
      installAnything,
      toggleExtension,
      removeExtension,
      pinExtension,
      checkExtension,
      updateExtension,
    }),
    [
      providers,
      catalog,
      extensions,
      providersLoaded,
      providersError,
      pendingEngineCount,
      refresh,
      addProvider,
      removeProvider,
      setStrategy,
      setProviderBase,
      addKey,
      removeKey,
      testKey,
      addExtension,
      installAnything,
      toggleExtension,
      removeExtension,
      pinExtension,
      checkExtension,
      updateExtension,
    ]
  );
}

export type ProvidersApi = ReturnType<typeof useProviders>;

/** Statut dérivé d'une carte fournisseur (pastille v4).
 *  Lot audit 2026-11-21 : `ok` est testé AVANT `exhausted` — un porte-clés
 *  [ok, exhausted] affichait rouge « à réparer » alors qu'une clé
 *  fonctionnelle existe et que `fill_first` la sautera. */
export function providerCardStatus(p: ProviderView): {
  tone: "ok" | "warn" | "err" | "off";
  label?: string;
} {
  if (p.keyless) return { tone: "off" };
  if (p.keys.length === 0) return { tone: "off" };
  if (p.keys.some((k) => k.status === "ok")) return { tone: "ok" };
  if (p.keys.some((k) => k.status === "exhausted")) return { tone: "err", label: "Fix needed" };
  if (p.keys.some((k) => k.status === "error")) return { tone: "err", label: "Fix needed" };
  return { tone: "warn", label: "Untested" };
}

/** Libellé du statut d'une clé. Le service l'écrit en français : traduit ici,
 *  à l'AFFICHAGE seulement (table fermée, src/lib/providers-anglais.ts). */
export function keyStatusLabel(status: KeyStatus, statusLabel?: string | null): string | null {
  if (status === "untested") return "Untested";
  return statusLabel == null ? null : enAnglais(statusLabel);
}
