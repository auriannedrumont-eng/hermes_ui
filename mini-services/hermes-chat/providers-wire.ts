// Vue « fournisseurs » du service : la liste que l'écran Réglages affiche.
//
// Deux origines, une seule vérité (05/12) :
//   • « app »    — le porte-clés de l'application (ses clés, sa stratégie) ;
//   • « engine » — ce que le MOTEUR Hermes sait déjà faire : une clé trouvée
//                  dans son .env (OpenRouter, par exemple) ou un point
//                  d'accès qu'il porte sans que l'écran l'ait créé.
// Sans cette seconde origine, l'écran affirmait « aucun fournisseur » alors
// que le sélecteur de modèles proposait 46 modèles OpenRouter.
//
// L'inventaire du moteur est lu à la demande et gardé quelques secondes :
// `providersWire()` reste SYNCHRONE (hello, diffusions), les handlers
// rafraîchissent avant de répondre.
import type { ProviderKeyView, ProviderView } from "./shared/chat-protocol";
import type { KeyRow, ProviderRow } from "./store";
import { providerCapabilities, toKeyView } from "./providers";
import {
  effectiveBaseUrl,
  readEngine,
  resolveEngineRow,
  type EngineSnapshot,
  type EngineTarget,
} from "./engine-providers";

/** Préfixe des identifiants qui désignent un fournisseur PORTÉ PAR LE MOTEUR. */
export const ENGINE_MARK = "engine:";

let snapshot: EngineSnapshot | null = null;
let snapshotAt = 0;
let snapshotPending: Promise<EngineSnapshot | null> | null = null;
const TTL_MS = 4000;

/** Dernier inventaire connu du moteur (null = jamais lu / moteur absent). */
export function engineSnapshot(): EngineSnapshot | null {
  return snapshot;
}

/** Relit l'inventaire du moteur (dédupliqué, TTL court). */
export async function refreshEngineSnapshot(
  target: EngineTarget | null,
  options: { force?: boolean } = {},
): Promise<EngineSnapshot | null> {
  if (!target) {
    snapshot = null;
    snapshotAt = 0;
    return null;
  }
  if (!options.force && snapshot && Date.now() - snapshotAt < TTL_MS) return snapshot;
  if (snapshotPending) return snapshotPending;
  snapshotPending = readEngine(target)
    .then((snap) => {
      snapshot = snap.ok ? snap : null;
      snapshotAt = Date.now();
      return snapshot;
    })
    .catch(() => {
      snapshot = null;
      snapshotAt = Date.now();
      return null;
    })
    .finally(() => {
      snapshotPending = null;
    });
  return snapshotPending;
}

/** Vrai pour un identifiant synthétique (fournisseur du moteur, pas de la base). */
export function isEngineId(id: string): boolean {
  return id.startsWith(ENGINE_MARK);
}

/** Décompose `engine:<kind>:<valeur>` — kind = « provider » | « endpoint » | « key ». */
export function parseEngineId(id: string): { kind: string; value: string } | null {
  if (!isEngineId(id)) return null;
  const [kind, ...reste] = id.slice(ENGINE_MARK.length).split(":");
  if (!kind) return null;
  return { kind, value: reste.join(":") };
}

/** Identifiant synthétique d'un fournisseur du moteur. */
export function engineProviderId(slug: string): string {
  return `${ENGINE_MARK}provider:${slug}`;
}

/** Identifiant synthétique du point d'accès d'un fournisseur du moteur. */
export function engineEndpointId(id: string): string {
  return `${ENGINE_MARK}endpoint:${id}`;
}

/** Identifiant synthétique d'une clé fournie au moteur (porte sa variable). */
export function engineKeyId(slug: string, envVar: string | null): string {
  return `${ENGINE_MARK}key:${slug}:${envVar ?? ""}`;
}

/** Nombre de modèles que le moteur sert pour ce fournisseur (0 = aucun). */
function compteModeles(
  row: ProviderRow,
  snap: EngineSnapshot | null,
): number {
  if (!snap) return 0;
  if (row.engine_id) {
    const ep = snap.endpoints.find((e) => e.id === row.engine_id);
    if (ep) return ep.models.length;
  }
  const matched = resolveEngineRow(
    snap,
    row.name,
    effectiveBaseUrl(row.base_url, providerCapabilities(row.name, row.base_url)?.defaultBaseUrl),
  );
  return matched?.modelCount ?? 0;
}

/** Vue d'un fournisseur de l'application (porte-clés local). */
export function providerWire(
  row: ProviderRow,
  keys: KeyRow[],
  snap: EngineSnapshot | null = snapshot,
): ProviderView {
  const caps = providerCapabilities(row.name, row.base_url);
  return {
    id: row.id,
    name: row.name,
    kind: row.kind as ProviderView["kind"],
    strategy: row.strategy as ProviderView["strategy"],
    baseUrl: row.base_url,
    keyless: caps?.keyless ?? false,
    keys: keys.map(toKeyView),
    modelCount: compteModeles(row, snap),
    origin: "app",
    engineId: row.engine_id,
    engineVar: row.engine_var,
  };
}

/** Une clé déjà fournie au moteur (son secret ne quitte jamais le moteur). */
function cleDuMoteur(slug: string, envVar: string | null, preview: string): ProviderKeyView {
  return {
    id: engineKeyId(slug, envVar),
    label: "Fournie au moteur",
    masked: preview || "clé présente",
    status: "ok",
    statusLabel: "clé présente dans le .env du moteur",
    lastTestedAt: null,
  };
}

/** Lignes synthétiques : ce que le moteur sait déjà et que l'écran ignore. */
function fournisseursDuMoteur(
  rows: ProviderRow[],
  snap: EngineSnapshot,
): ProviderView[] {
  // Un fournisseur du moteur déjà REPRÉSENTÉ par une ligne de l'application
  // n'est pas réaffiché : la résolution passe par le même lien déclaré que la
  // confiance d'une clé (sinon « opencode » et « OpenCode Go » — la même
  // surface — apparaissaient deux fois, mesure 05/12).
  const servis = new Set<string>();
  for (const row of rows) {
    const caps = providerCapabilities(row.name, row.base_url);
    const cible = resolveEngineRow(
      snap,
      row.name,
      effectiveBaseUrl(row.base_url, caps?.defaultBaseUrl ?? null),
    );
    if (cible) servis.add(cible.slug);
    if (row.engine_id) servis.add(row.engine_id);
  }
  const norm = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  const noms = new Set(rows.map((r) => norm(r.name)));
  const out: ProviderView[] = [];
  for (const p of snap.providers) {
    if (!p.hasKey) continue; // sans clé : rien à montrer, rien à servir
    if (servis.has(p.slug) || noms.has(norm(p.label))) continue;
    out.push({
      id: engineProviderId(p.slug),
      name: p.label,
      kind: "llm",
      strategy: "fill_first",
      baseUrl: null,
      keyless: false,
      keys: [cleDuMoteur(p.slug, p.setVar ?? p.envVar, p.preview)],
      modelCount: p.modelCount,
      origin: "engine",
      engineId: null,
      engineVar: p.setVar ?? p.envVar,
    });
  }
  for (const ep of snap.endpoints) {
    if (servis.has(ep.id) || noms.has(norm(ep.name))) continue;
    out.push({
      id: engineEndpointId(ep.id),
      name: ep.name,
      kind: "llm",
      strategy: "fill_first",
      baseUrl: ep.baseUrl,
      keyless: false,
      keys: ep.hasKey ? [cleDuMoteur(ep.id, null, ep.keyPreview)] : [],
      modelCount: ep.models.length,
      origin: "engine",
      engineId: ep.id,
      engineVar: null,
    });
  }
  return out;
}

/** Liste complète : porte-clés de l'application puis fournisseurs du moteur. */
export function providersWire(
  rows: ProviderRow[],
  keysOf: (providerId: string) => KeyRow[],
  snap: EngineSnapshot | null = snapshot,
): ProviderView[] {
  const app = rows.map((p) => providerWire(p, keysOf(p.id), snap));
  return snap ? [...app, ...fournisseursDuMoteur(rows, snap)] : app;
}
