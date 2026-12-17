// Accès aux fournisseurs DU MOTEUR (hermes-agent servi par la gateway).
//
// Constat mesuré (05/12) : l'application tenait un porte-clés qui ne parlait
// qu'à elle. Le sélecteur de modèles, lui, lit la liste du MOTEUR — d'où deux
// incohérences visibles :
//   • un fournisseur ajouté dans Paramètres n'apportait aucun modèle (le
//     moteur ne le connaissait pas) ;
//   • une clé présente dans le .env du moteur (OpenRouter) fournissait des
//     modèles que l'écran Paramètres n'affichait jamais.
// Une seule autorité : le moteur. Ce module lit son inventaire et lui écrit
// les fournisseurs/clés que l'écran valide, par ses routes HTTP officielles
// (ticket natif à usage unique) — jamais en réécrivant sa configuration.
import { mintNativeHttpTicket } from "./gateway-http-ticket";
import { providerCapabilities } from "./providers";

/** Cible : l'origine HTTP du moteur, son jeton éventuel, sa maison (ticket). */
export interface EngineTarget {
  origin: string;
  token: string | null;
  home: string;
}

/** Une variable de crédential du moteur, telle que GET /api/env la rend. */
export interface EngineEnvRow {
  env: string;
  provider: string;
  label: string;
  primary: boolean;
  isSet: boolean;
  preview: string;
}

/** Un point d'accès personnalisé (providers.<id>), tel que GET l'annonce. */
export interface EngineEndpointRow {
  id: string;
  name: string;
  baseUrl: string;
  model: string;
  models: string[];
  hasKey: boolean;
  keyPreview: string;
  isCurrent: boolean;
}

/** Un fournisseur du moteur, avec sa clé et son nombre de modèles. */
export interface EngineProviderRow {
  slug: string;
  label: string;
  /** Variable où ÉCRIRE une clé (celle que le fournisseur lit en priorité). */
  envVar: string | null;
  /** Variable qui PORTE réellement la clé présente (z.ai : GLM_API_KEY est la
   *  principale, mais la clé vit dans ZAI_API_KEY). */
  setVar: string | null;
  hasKey: boolean;
  preview: string;
  modelCount: number;
}

export interface EngineSnapshot {
  ok: boolean;
  /** Raison courte quand ok=false (moteur absent, route muette…). */
  reason?: string;
  providers: EngineProviderRow[];
  endpoints: EngineEndpointRow[];
  env: EngineEnvRow[];
}

const TIMEOUT_MS = 8000;

/** Requête authentifiée sur le moteur : un ticket neuf par appel (usage unique).
 *  Partagée par tout ce qui parle au moteur par ses routes (fournisseurs,
 *  skills — engine-skills.ts). `timeoutMs` : les routes qui vont chercher un
 *  paquet sur le réseau (fiche du catalogue, recherche, mises à jour) prennent
 *  de 3 à 11 secondes, mesuré — le défaut de 8 s les coupait. */
export async function engineFetch(
  target: EngineTarget,
  path: string,
  init: { method?: string; body?: unknown; timeoutMs?: number } = {},
): Promise<{ ok: boolean; status: number; body: any }> {
  const grant = await mintNativeHttpTicket(target.home);
  try {
    const res = await fetch(`${target.origin.replace(/\/+$/, "")}${path}`, {
      redirect: "error",
      method: init.method ?? "GET",
      headers: {
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(target.token ? { Authorization: `Bearer ${target.token}` } : {}),
        ...(grant ? { "x-hermes-gateway-ticket": grant.ticket } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(init.timeoutMs ?? TIMEOUT_MS),
    });
    let body: any = null;
    try {
      body = await res.json();
    } catch {
      /* corps non JSON (204, texte) : null suffit */
    }
    return { ok: res.ok, status: res.status, body };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      body: { detail: err instanceof Error ? err.message : String(err) },
    };
  }
}

/** Message lisible d'une erreur du moteur (detail FastAPI ou texte). */
export function engineErrorText(res: { status: number; body: any }): string {
  const detail = res.body?.detail ?? res.body?.message ?? res.body?.error;
  if (typeof detail === "string" && detail.trim()) return detail.trim();
  if (detail !== undefined) return JSON.stringify(detail).slice(0, 200);
  return res.status ? `le moteur a répondu HTTP ${res.status}` : "le moteur n'a pas répondu";
}

function texte(v: unknown): string {
  return typeof v === "string" ? v : "";
}

/** Variables de crédential du moteur (celles qui ont un fournisseur). */
async function lireEnv(target: EngineTarget): Promise<EngineEnvRow[] | null> {
  const res = await engineFetch(target, "/api/env");
  if (!res.ok || !res.body || typeof res.body !== "object") return null;
  const rows: EngineEnvRow[] = [];
  for (const [env, raw] of Object.entries(res.body as Record<string, any>)) {
    if (!raw || typeof raw !== "object") continue;
    if (raw.category !== "provider" || raw.channel_managed) continue;
    rows.push({
      env,
      provider: texte(raw.provider),
      label: texte(raw.provider_label),
      primary: raw.provider_primary === true,
      isSet: raw.is_set === true,
      preview: texte(raw.redacted_value),
    });
  }
  return rows;
}

/** Points d'accès personnalisés (providers.<id>) — la liste que lit l'écran Desktop. */
async function lireEndpoints(target: EngineTarget): Promise<EngineEndpointRow[] | null> {
  const res = await engineFetch(target, "/api/providers/custom-endpoints");
  if (!res.ok || !res.body || typeof res.body !== "object") return null;
  const rows = Array.isArray(res.body.endpoints) ? res.body.endpoints : [];
  return rows.map((e: any) => ({
    id: texte(e.id),
    name: texte(e.name) || texte(e.id),
    baseUrl: texte(e.base_url),
    model: texte(e.model),
    models: Array.isArray(e.models) ? e.models.map(String) : [],
    hasKey: e.has_api_key === true,
    keyPreview: texte(e.api_key_preview),
    isCurrent: e.is_current === true,
  }));
}

/** Nombre de modèles servis par fournisseur (slug → compte) + slug → libellé. */
async function lireModeles(
  target: EngineTarget,
): Promise<{ counts: Map<string, number>; labels: Map<string, string> } | null> {
  // Pas d'« include_unconfigured » : le moteur rend par défaut les
  // fournisseurs qu'il peut VRAIMENT servir ; demander les autres faisait
  // apparaître 48 fournisseurs à zéro modèle (mesuré) et, plus grave, des
  // modèles sans clé.
  const res = await engineFetch(target, "/api/model/options");
  if (!res.ok || !res.body || typeof res.body !== "object") return null;
  const rows = Array.isArray(res.body.providers) ? res.body.providers : [];
  const counts = new Map<string, number>();
  const labels = new Map<string, string>();
  for (const p of rows) {
    const slug = texte(p.slug);
    if (!slug) continue;
    const models = Array.isArray(p.models) ? p.models : [];
    // Un fournisseur non authentifié ne sert rien : ses modèles ne doivent
    // pas entrer dans le sélecteur (mesure : OpenRouter sans clé, 46 lignes).
    if (p.authenticated === false) continue;
    counts.set(slug, models.length);
    const label = texte(p.name);
    if (label) labels.set(slug, label);
  }
  return { counts, labels };
}

/** Inventaire complet : fournisseurs à clé, points d'accès, comptes de modèles. */
export async function readEngine(target: EngineTarget): Promise<EngineSnapshot> {
  const [env, endpoints, modeles] = await Promise.all([
    lireEnv(target),
    lireEndpoints(target),
    lireModeles(target),
  ]);
  if (!env || !endpoints || !modeles) {
    return {
      ok: false,
      reason: "le moteur Hermes ne répond pas (inventaire des fournisseurs)",
      providers: [],
      endpoints: [],
      env: [],
    };
  }
  // Un fournisseur par slug : sa variable principale (ou la première définie).
  const bySlug = new Map<string, EngineProviderRow>();
  for (const row of env) {
    if (!row.provider) continue;
    const existing = bySlug.get(row.provider);
    if (!existing) {
      bySlug.set(row.provider, {
        slug: row.provider,
        label: row.label || modeles.labels.get(row.provider) || row.provider,
        envVar: row.primary ? row.env : null,
        setVar: row.isSet ? row.env : null,
        hasKey: row.isSet,
        preview: row.isSet ? row.preview : "",
        modelCount: modeles.counts.get(row.provider) ?? 0,
      });
      continue;
    }
    if (row.isSet && !existing.hasKey) {
      existing.hasKey = true;
      existing.preview = row.preview;
      existing.setVar = row.env;
    }
    if (!existing.envVar && row.primary) {
      existing.envVar = row.env;
    }
  }
  // Fournisseurs modèles sans variable connue (points d'accès, pool) : on les
  // garde pour le comptage, sans clé affichable.
  for (const [slug, count] of modeles.counts) {
    if (bySlug.has(slug)) continue;
    bySlug.set(slug, {
      slug,
      label: modeles.labels.get(slug) ?? slug,
      envVar: null,
      setVar: null,
      hasKey: true,
      preview: "",
      modelCount: count,
    });
  }
  return {
    ok: true,
    providers: [...bySlug.values()],
    endpoints,
    env,
  };
}

/** Normalisation de comparaison : minuscules, sans diacritiques ni séparateurs. */
function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Fournisseur du moteur correspondant à un fournisseur de l'écran.
 * Comparaison sur le libellé puis sur le slug, normalisés ; un nom plus court
 * que le libellé l'accepte s'il en est le préfixe (≥ 4 lettres) — « openai »
 * trouve « openai-api », « z.ai » trouve « zai ». null = pas d'équivalent :
 * le fournisseur sera enregistré comme point d'accès personnalisé.
 */
export function matchEngineProvider(
  snapshot: EngineSnapshot,
  name: string,
  baseUrl?: string | null,
): EngineProviderRow | null {
  const cible = norm(name);
  if (!cible) return null;
  const exact = snapshot.providers.find(
    (p) => norm(p.label) === cible || norm(p.slug) === cible,
  );
  if (exact) return exact;
  if (cible.length < 4) return null;
  const prefixe = snapshot.providers
    .filter((p) => norm(p.label).startsWith(cible) || norm(p.slug).startsWith(cible))
    .sort((a, b) => a.slug.length - b.slug.length)[0];
  if (prefixe) return prefixe;
  // Adresse identique à un point d'accès déjà enregistré : même fournisseur.
  const base = (baseUrl ?? "").replace(/\/+$/, "");
  if (base) {
    const ep = snapshot.endpoints.find((e) => e.baseUrl.replace(/\/+$/, "") === base);
    if (ep) {
      return {
        slug: ep.id,
        label: ep.name,
        envVar: null,
        setVar: null,
        hasKey: ep.hasKey,
        preview: ep.keyPreview,
        modelCount: ep.models.length,
      };
    }
  }
  return null;
}

/** Adresse d'appel effective d'un fournisseur (enregistrée ou par défaut). */
export function effectiveBaseUrl(
  baseUrl: string | null | undefined,
  fallback: string | null | undefined,
): string {
  return (baseUrl || fallback || "").replace(/\/+$/, "");
}

/**
 * Ligne du moteur qui sert réellement ce fournisseur de l'écran.
 * Priorité au lien DÉCLARÉ par le catalogue (`engine`, p. ex. « opencode Go »
 * → `opencode-go`) : deux surfaces peuvent partager un préfixe de nom, et le
 * moteur les distingue par leur slug. À défaut, comparaison par nom puis par
 * adresse (points d'accès).
 */
export function resolveEngineRow(
  snapshot: EngineSnapshot,
  name: string,
  baseUrl?: string | null,
): EngineProviderRow | null {
  const caps = providerCapabilities(name, baseUrl ?? undefined);
  if (caps?.engine) {
    const declare = snapshot.providers.find((p) => p.slug === caps.engine);
    if (declare) return declare;
  }
  return matchEngineProvider(snapshot, name, baseUrl);
}

/** Écrit (ou met à jour) un point d'accès ; la clé part dans le .env du moteur. */
export async function pushEndpoint(
  target: EngineTarget,
  input: {
    id: string;
    name: string;
    baseUrl: string;
    model: string;
    models?: string[];
    apiKey?: string | null;
  },
): Promise<{ ok: boolean; id?: string; error?: string; hasKey?: boolean }> {
  const res = await engineFetch(target, "/api/providers/custom-endpoints", {
    method: "POST",
    body: {
      id: input.id,
      name: input.name,
      base_url: input.baseUrl,
      model: input.model,
      discover_models: true,
      ...(input.models?.length ? { models: input.models } : {}),
      ...(input.apiKey ? { api_key: input.apiKey } : {}),
    },
  });
  if (!res.ok) return { ok: false, error: engineErrorText(res) };
  const entry = Array.isArray(res.body?.endpoints)
    ? res.body.endpoints.find((e: any) => texte(e.id) === (texte(res.body?.id) || input.id))
    : null;
  return { ok: true, id: texte(res.body?.id) || input.id, hasKey: entry?.has_api_key === true };
}

/** Retire un point d'accès (le moteur retire sa clé du .env si personne d'autre ne la lit). */
export async function deleteEndpoint(
  target: EngineTarget,
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const res = await engineFetch(
    target,
    `/api/providers/custom-endpoints/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
  if (!res.ok) return { ok: false, error: engineErrorText(res) };
  return { ok: true };
}

/** Pose une clé dans le .env du moteur (remplace la valeur existante). */
export async function pushKey(
  target: EngineTarget,
  envVar: string,
  secret: string,
): Promise<{ ok: boolean; error?: string }> {
  const res = await engineFetch(target, "/api/env", {
    method: "PUT",
    body: { key: envVar, value: secret },
  });
  if (!res.ok) return { ok: false, error: engineErrorText(res) };
  return { ok: true };
}

/** Retire une clé du .env du moteur (et ses miroirs). */
export async function removeKey(
  target: EngineTarget,
  envVar: string,
): Promise<{ ok: boolean; error?: string }> {
  const res = await engineFetch(target, "/api/env", {
    method: "DELETE",
    body: { key: envVar },
  });
  // 404 = déjà absente : le résultat voulu est atteint.
  if (!res.ok && res.status !== 404) return { ok: false, error: engineErrorText(res) };
  return { ok: true };
}
