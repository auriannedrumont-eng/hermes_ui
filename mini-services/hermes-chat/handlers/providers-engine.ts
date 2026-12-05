// Opérations « côté moteur » du volet Fournisseurs.
//
// Le sélecteur de modèles lit la liste du MOTEUR ; un fournisseur qui n'existe
// que dans la base de l'interface ne peut donc jamais servir un modèle (c'est
// exactement l'incohérence constatée : fournisseur ajouté, zéro modèle).
// Ce module confie au moteur ce que l'écran valide — par SES routes HTTP, avec
// son ticket natif — et ne réécrit jamais sa configuration à la main.
//
// Deux gestes, selon ce que le moteur connaît déjà :
//   • fournisseur intégré (OpenRouter, z.ai, OpenCode Go… ) → sa clé part dans
//     la variable `.env` qu'il attend (PUT /api/env) ;
//   • fournisseur absent (Groq, Mistral, adresse personnalisée…) → un point
//     d'accès `providers.<id>` est créé avec son adresse, ses modèles et sa
//     clé (POST /api/providers/custom-endpoints).
import { hermesHome, toHttpBase } from "../hermes-connector";
import { entetesOpencode } from "../opencode";
import { pickActiveKey, providerCapabilities } from "../providers";
import type { KeyStatus, ProviderStrategy } from "../shared/chat-protocol";
import {
  deleteEndpoint,
  effectiveBaseUrl,
  pushEndpoint,
  pushKey,
  readEngine,
  removeKey,
  resolveEngineRow,
  type EngineSnapshot,
  type EngineTarget,
} from "../engine-providers";
import { ctx } from "./context";
import { engineSnapshot, parseEngineId } from "../providers-wire";
import type { ProviderRow } from "../store";

/** Maison du moteur embarqué (là où vit gateway.sock / le pipe de contrôle). */
function maisonMoteur(): string {
  return hermesHome();
}

/** Cible HTTP du moteur, ou null s'il n'est pas branché (mode local). */
export function cibleMoteur(): EngineTarget | null {
  const connector = ctx.connector;
  if (!connector || connector.mode !== "gateway" || !connector.gatewayUrl) return null;
  return {
    origin: toHttpBase(connector.gatewayUrl),
    token: connector.gatewayToken ?? null,
    home: maisonMoteur(),
  };
}

/** Ce que le geste a produit, pour le dire à l'écran sans mentir. */
export interface ConfierResultat {
  ok: boolean;
  /** « key » = clé posée sur un fournisseur intégré ; « endpoint » = point
   *  d'accès créé ; « none » = rien n'a pu être fait. */
  via: "key" | "endpoint" | "none";
  /** Modèles que le moteur servira (0 tant qu'il n'a rien reçu). */
  models: number;
  /** Variable du .env moteur, quand une clé a été posée. */
  envVar?: string | null;
  /** Point d'accès créé, quand il y en a un. */
  endpointId?: string | null;
  error?: string;
}

/** Identifiant stable d'un point d'accès créé par l'interface. */
export function endpointIdFor(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `hermes-web-${slug || "fournisseur"}`;
}

/** Liste des identifiants de modèles servis par une adresse OpenAI-compatible. */
export async function probeModels(
  baseUrl: string,
  secret: string | null,
  name: string,
): Promise<string[]> {
  const base = baseUrl.replace(/\/+$/, "");
  if (!base) return [];
  try {
    const res = await fetch(`${base}/models`, {
      redirect: "error",
      headers: {
        ...(secret ? { Authorization: `Bearer ${secret}` } : {}),
        ...entetesOpencode(name, base),
      },
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return [];
    const json: any = await res.json().catch(() => null);
    const arr = Array.isArray(json) ? json : (json?.data ?? json?.models);
    if (!Array.isArray(arr)) return [];
    return arr
      .map((m: any) => (typeof m === "string" ? m : String(m?.id ?? m?.model_id ?? "")))
      .filter(Boolean);
  } catch {
    return [];
  }
}

/** Clé active d'un fournisseur (même règle que le pool : ok ou non testée,
 *  ordre de la stratégie enregistrée). */
export function cleActiveDe(provider: ProviderRow): { secret: string; label: string } | null {
  const keys = ctx.store.listKeyRows(provider.id).map((k) => ({
    id: k.id,
    status: k.status as KeyStatus,
    position: k.position,
    usedCount: k.used_count,
    raw: k,
  }));
  const picked = pickActiveKey(provider.id, provider.strategy as ProviderStrategy, keys);
  return picked ? { secret: picked.raw.secret, label: picked.raw.label } : null;
}

/** Adresse d'appel du fournisseur : la sienne, ou le canon du catalogue. */
function adresseFournisseur(provider: ProviderRow): string {
  const caps = providerCapabilities(provider.name, provider.base_url);
  return effectiveBaseUrl(provider.base_url, caps?.defaultBaseUrl ?? null);
}

/** Écrit sous forme de vœu le geste effectué (journal du service). */
function journal(message: string): void {
  console.log(`[hermes-chat] ${message}`);
}

/**
 * Confie au moteur la clé d'un fournisseur. Renvoie ce qui a été fait :
 * l'écran affiche le nombre de modèles réellement obtenus, ou la raison.
 */
export async function confierAuMoteur(
  provider: ProviderRow,
  secret: string,
): Promise<ConfierResultat> {
  const target = cibleMoteur();
  if (!target) {
    return {
      ok: false,
      via: "none",
      models: 0,
      error: "moteur Hermes injoignable — la clé reste dans l'interface (mode local)",
    };
  }
  const snap = await readEngine(target);
  if (!snap.ok) {
    return { ok: false, via: "none", models: 0, error: snap.reason ?? "moteur muet" };
  }
  const base = adresseFournisseur(provider);
  const matched = resolveEngineRow(snap, provider.name, base);

  // Fournisseur intégré : sa clé va dans la variable qu'il attend.
  if (matched && matched.envVar) {
    if (matched.hasKey) {
      return {
        ok: false,
        via: "none",
        models: matched.modelCount,
        envVar: matched.envVar,
        error: `le moteur a déjà une clé pour ${matched.label} (${matched.envVar}) — celle-ci reste en secours`,
      };
    }
    const res = await pushKey(target, matched.envVar, secret);
    if (!res.ok) {
      return { ok: false, via: "none", models: 0, envVar: matched.envVar, error: res.error ?? "clé refusée par le moteur" };
    }
    ctx.store.setProviderEngine(provider.id, null, matched.envVar);
    const apres = await readEngine(target);
    const compte = apres.ok
      ? (apres.providers.find((p) => p.slug === matched.slug)?.modelCount ?? matched.modelCount)
      : matched.modelCount;
    journal(`${provider.name} : clé confiée au moteur (${matched.envVar}) — ${compte} modèle(s)`);
    return { ok: true, via: "key", models: compte, envVar: matched.envVar };
  }

  // Fournisseur que le moteur ne connaît pas : point d'accès personnalisé.
  if (!base) {
    return { ok: false, via: "none", models: 0, error: "adresse d'appel inconnue pour ce fournisseur" };
  }
  const models = await probeModels(base, secret, provider.name);
  if (!models.length) {
    return {
      ok: false,
      via: "none",
      models: 0,
      error: `aucun modèle listé par ${base} avec cette clé`,
    };
  }
  const id = provider.engine_id ?? endpointIdFor(provider.name);
  const res = await pushEndpoint(target, {
    id,
    name: provider.name,
    baseUrl: base,
    model: models[0],
    models,
    apiKey: secret,
  });
  if (!res.ok) {
    return { ok: false, via: "none", models: 0, error: res.error ?? "le moteur a refusé le fournisseur" };
  }
  ctx.store.setProviderEngine(provider.id, id, null);
  journal(`${provider.name} : point d'accès ${id} créé au moteur — ${models.length} modèle(s)`);
  return { ok: true, via: "endpoint", models: models.length, endpointId: id };
}

/** Met à jour le point d'accès (adresse ou clé active changée). */
export async function actualiserAuMoteur(
  provider: ProviderRow,
  secret: string | null,
): Promise<ConfierResultat> {
  const target = cibleMoteur();
  if (!target) return { ok: false, via: "none", models: 0, error: "moteur injoignable" };
  if (!provider.engine_id && !provider.engine_var) {
    // Rien n'a encore été confié : c'est le moment si une clé existe.
    return secret
      ? confierAuMoteur(provider, secret)
      : { ok: true, via: "none", models: 0 };
  }
  // Fournisseur intégré : la variable .env ne dépend pas de l'adresse, mais
  // une bascule de surface (z.ai coding) exige un point d'accès dédié.
  if (provider.engine_var) {
    const snap = await readEngine(target);
    const matched = snap.ok ? resolveEngineRow(snap, provider.name, adresseFournisseur(provider)) : null;
    if (matched?.envVar) return { ok: true, via: "key", models: matched.modelCount, envVar: matched.envVar };
    // L'équivalent intégré a disparu (adresse changée) : on crée un point d'accès.
    if (secret) return confierAuMoteur(provider, secret);
    return { ok: true, via: "none", models: 0 };
  }
  const base = adresseFournisseur(provider);
  const id = provider.engine_id ?? endpointIdFor(provider.name);
  const models = await probeModels(base, secret, provider.name);
  if (!models.length) {
    return { ok: true, via: "endpoint", models: 0, endpointId: id };
  }
  const res = await pushEndpoint(target, {
    id,
    name: provider.name,
    baseUrl: base,
    model: models[0],
    models,
    apiKey: secret,
  });
  if (!res.ok) return { ok: false, via: "none", models: 0, error: res.error ?? "mise à jour refusée" };
  ctx.store.setProviderEngine(provider.id, id, null);
  return { ok: true, via: "endpoint", models: models.length, endpointId: id };
}

/** Retire du moteur ce que l'interface y avait confié (clé, point d'accès). */
export async function oublierAuMoteur(provider: ProviderRow): Promise<string | null> {
  const target = cibleMoteur();
  if (!target) return null;
  let erreur: string | null = null;
  if (provider.engine_id) {
    const res = await deleteEndpoint(target, provider.engine_id);
    if (!res.ok) erreur = res.error ?? "point d'accès non retiré";
  }
  if (provider.engine_var) {
    const res = await removeKey(target, provider.engine_var);
    if (!res.ok) erreur = res.error ?? "clé non retirée";
  }
  if (!erreur) ctx.store.setProviderEngine(provider.id, null, null);
  return erreur;
}

/** Remplace la clé d'un fournisseur déjà fourni au moteur (ligne « engine »). */
export async function remplacerCleMoteur(
  id: string,
  secret: string,
): Promise<{ ok: boolean; error?: string }> {
  const target = cibleMoteur();
  if (!target) return { ok: false, error: "moteur injoignable" };
  const cible = parseEngineId(id);
  if (!cible) return { ok: false, error: "identifiant de fournisseur invalide" };
  const snap = await readEngine(target);
  if (!snap.ok) return { ok: false, error: snap.reason ?? "moteur muet" };
  if (cible.kind === "provider") {
    const row = snap.providers.find((p) => p.slug === cible.value);
    const envVar = row?.envVar;
    if (!envVar) return { ok: false, error: "ce fournisseur n'a pas de variable de clé chez le moteur" };
    const res = await pushKey(target, envVar, secret);
    if (res.ok) journal(`clé du moteur remplacée (${envVar})`);
    return res;
  }
  if (cible.kind === "endpoint") {
    const ep = snap.endpoints.find((e) => e.id === cible.value);
    if (!ep) return { ok: false, error: "point d'accès introuvable chez le moteur" };
    const res = await pushEndpoint(target, {
      id: ep.id,
      name: ep.name,
      baseUrl: ep.baseUrl,
      model: ep.model || ep.models[0] || "",
      models: ep.models,
      apiKey: secret,
    });
    if (res.ok) journal(`clé du point d'accès ${ep.id} remplacée`);
    return { ok: res.ok, error: res.error };
  }
  return { ok: false, error: "type de fournisseur inconnu" };
}

/** Remplace la clé d'un fournisseur déjà fourni au moteur (ligne « engine »). */
export async function remplacerCleDuMoteur(
  envVar: string,
  secret: string,
): Promise<{ ok: boolean; error?: string }> {
  const target = cibleMoteur();
  if (!target) return { ok: false, error: "moteur injoignable" };
  const res = await pushKey(target, envVar, secret);
  if (res.ok) journal(`clé du moteur remplacée (${envVar})`);
  return res;
}

/** Retire une clé fournie au moteur (ligne « engine »). */
export async function retirerCleDuMoteur(envVar: string): Promise<{ ok: boolean; error?: string }> {
  const target = cibleMoteur();
  if (!target) return { ok: false, error: "moteur injoignable" };
  const res = await removeKey(target, envVar);
  if (res.ok) journal(`clé retirée du moteur (${envVar})`);
  return res;
}

/** Retire un point d'accès du moteur (ligne « engine » sans clé d'interface). */
export async function retirerPointDAcces(id: string): Promise<{ ok: boolean; error?: string }> {
  const target = cibleMoteur();
  if (!target) return { ok: false, error: "moteur injoignable" };
  const res = await deleteEndpoint(target, id);
  if (res.ok) journal(`point d'accès retiré du moteur (${id})`);
  return res;
}

/** Confie au moteur les fournisseurs déjà enregistrés (migration au démarrage). */
export async function confierLesFournisseursExistants(): Promise<void> {
  if (!cibleMoteur()) return;
  for (const provider of ctx.store.listProviderRows()) {
    if (provider.kind !== "llm" || provider.engine_id || provider.engine_var) continue;
    const cle = cleActiveDe(provider);
    if (!cle) continue;
    const res = await confierAuMoteur(provider, cle.secret);
    if (!res.ok) journal(`${provider.name} : non confié au moteur — ${res.error ?? "raison inconnue"}`);
  }
}

/** Snapshot courant, exposé aux handlers qui affichent des compteurs. */
export function instantane(): EngineSnapshot | null {
  return engineSnapshot();
}
