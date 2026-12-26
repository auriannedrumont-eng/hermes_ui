// Les réglages de l'agent Hermes, lus et écrits CHEZ LE MOTEUR (report de la
// maquette des Paramètres, chantier 3 lot 1 — DESIGN-EPURE §81). Comme les
// skills (engine-skills.ts), rien ne vit dans le service : chaque lecture va
// chercher la valeur chez le moteur, chaque geste écrit UNE clé par sa porte
// officielle — jamais le fichier, jamais `/api/config/raw`.
//
// Les portes, lues dans le code du moteur (révision eee1db2, mesuré le 26/12) :
//   • GET /api/model/auxiliary — les tâches auxiliaires et le modèle principal ;
//     POST /api/model/set {scope:"auxiliary", task, provider, model} — UNE
//     tâche ; provider « auto » et modèle vide = le modèle de la conversation ;
//     un modèle coûteux se confirme en deux gestes (confirm_required, puis
//     confirm_expensive_model) — le moteur garde la parole sur le prix ;
//   • GET /api/config — TOUTE sa configuration, défauts compris : seuls les
//     bloces `delegation` et `fallback_providers` en sortent, rien d'autre ne
//     remonte au fil (des adresses et des noms de variables y vivent) ;
//   • PUT /api/config {config:{delegation:{…}}} — fusion profonde du tableau
//     de bord du moteur : ce qui n'est pas envoyé ne bouge pas ;
//   • `fallback_providers` est une LISTE : la porte la remplace entière — le
//     service la relit chez le moteur, fait entrer ou sortir UNE ligne, et la
//     réécrit. Les lignes à adresse et clé propres restent entières ; leurs
//     secrets ne quittent jamais le service.
import { engineFetch, type EngineTarget } from "./engine-providers";
import { cause, ecrire, type Geste, type Lecture } from "./engine-skills";
import type {
  Delegation,
  ModeleRepli,
  ModelesAuxiliaires,
  PatchDelegation,
  PatchRepli,
  TacheAuxiliaire,
} from "./shared/chat-protocol";

/** La valeur texte d'un champ du moteur (absent ou illisible = vide). */
function texte(v: unknown): string {
  return typeof v === "string" ? v : "";
}

/** Un nombre fini du moteur ; `defaut` sinon. */
function nombre(v: unknown, defaut: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : defaut;
}

/** Un interrupteur du moteur ; `defaut` sinon. */
function booleen(v: unknown, defaut: boolean): boolean {
  return typeof v === "boolean" ? v : defaut;
}

/** Le bloc objet d'une configuration, ou un bloc vide. */
function bloc(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

// ── Les modèles auxiliaires ─────────────────────────────────────────────────

/** Les tâches auxiliaires telles que GET /api/model/auxiliary les rend ; null
 *  si le moteur n'en rend pas la forme attendue. Les tâches sans nom sont
 *  écartées ; le reste passe tel quel — une tâche qu'un plugin ajoute
 *  s'affiche sans attendre le service. */
export function auxiliairesDepuis(corps: unknown): ModelesAuxiliaires | null {
  const tachesBrutes = (corps as { tasks?: unknown } | null)?.tasks;
  if (!Array.isArray(tachesBrutes)) return null;
  const taches: TacheAuxiliaire[] = tachesBrutes
    .filter((t): t is Record<string, unknown> => !!t && typeof t === "object")
    .map((t) => ({
      task: texte(t.task),
      provider: texte(t.provider) || "auto",
      model: texte(t.model),
    }))
    .filter((t) => t.task);
  const principal = bloc((corps as { main?: unknown } | null)?.main);
  return {
    taches,
    principal: { provider: texte(principal.provider), model: texte(principal.model) },
  };
}

/** Lecture : les tâches auxiliaires et le modèle principal. */
export async function lireModelesAuxiliaires(
  target: EngineTarget
): Promise<Lecture<ModelesAuxiliaires>> {
  const res = await engineFetch(target, "/api/model/auxiliary");
  const valeur = res.ok ? auxiliairesDepuis(res.body) : null;
  if (!valeur) return { ok: false, error: cause(res) };
  return { ok: true, valeur };
}

/** L'issue d'un geste sur une tâche auxiliaire : écrit, refusé, ou à confirmer
 *  — le moteur demande alors son accord pour un modèle coûteux et dit pourquoi. */
export type IssueAuxiliaire = Geste | { ok: false; confirmation: string };

/** Écrit le modèle d'UNE tâche auxiliaire. `confirmer` = l'utilisatrice a dit
 *  oui au prix que le moteur vient d'annoncer. */
export async function ecrireModeleAuxiliaire(
  target: EngineTarget,
  task: string,
  provider: string,
  model: string,
  confirmer = false
): Promise<IssueAuxiliaire> {
  const res = await engineFetch(target, "/api/model/set", {
    method: "POST",
    body: { scope: "auxiliary", task, provider, model, confirm_expensive_model: confirmer },
  });
  const corps = res.body as Record<string, unknown> | null;
  if (res.ok && corps?.confirm_required === true) {
    return {
      ok: false,
      confirmation: texte(corps.confirm_message) || "Le moteur demande à confirmer ce modèle.",
    };
  }
  if (!res.ok || corps?.ok === false) return { ok: false, error: cause(res) };
  return { ok: true };
}

// ── Les subagents (`delegation.*`) ───────────────────────────────────────────

/** Le bloc `delegation` de la configuration du moteur, défauts compris ; null
 *  s'il n'est pas un bloc. Bloc absent ou vide = les défauts du moteur (10 en
 *  parallèle, 1 niveau, sans limite de délai, pas d'approbation automatique) :
 *  c'est ainsi qu'il les lit, clé par clé. */
export function delegationDepuis(corps: unknown): Delegation | null {
  const brut = (corps as { delegation?: unknown } | null)?.delegation;
  if (brut !== undefined && brut !== null && (typeof brut !== "object" || Array.isArray(brut))) {
    return null;
  }
  const d = bloc(brut);
  return {
    model: texte(d.model),
    provider: texte(d.provider),
    maxConcurrentChildren: Math.max(1, Math.floor(nombre(d.max_concurrent_children, 10))),
    maxSpawnDepth: Math.max(1, Math.floor(nombre(d.max_spawn_depth, 1))),
    childTimeoutSeconds: Math.max(0, nombre(d.child_timeout_seconds, 0)),
    subagentAutoApprove: booleen(d.subagent_auto_approve, false),
  };
}

/** Lecture : les subagents du moteur. */
export async function lireDelegation(target: EngineTarget): Promise<Lecture<Delegation>> {
  const res = await engineFetch(target, "/api/config");
  const valeur = res.ok ? delegationDepuis(res.body) : null;
  if (!valeur) return { ok: false, error: cause(res) };
  return { ok: true, valeur };
}

/** Les clés d'un geste de délégation sous leur nom du moteur — les seules
 *  envoyées : la fusion profonde du moteur laisse le reste tel quel. */
export function cleDelegation(patch: PatchDelegation): Record<string, unknown> {
  const valeurs: Record<string, unknown> = {};
  if (patch.model !== undefined) valeurs.model = patch.model;
  if (patch.provider !== undefined) valeurs.provider = patch.provider;
  if (patch.maxConcurrentChildren !== undefined) {
    valeurs.max_concurrent_children = patch.maxConcurrentChildren;
  }
  if (patch.maxSpawnDepth !== undefined) valeurs.max_spawn_depth = patch.maxSpawnDepth;
  if (patch.childTimeoutSeconds !== undefined) {
    valeurs.child_timeout_seconds = patch.childTimeoutSeconds;
  }
  if (patch.subagentAutoApprove !== undefined) {
    valeurs.subagent_auto_approve = patch.subagentAutoApprove;
  }
  return valeurs;
}

/** Écrit les seules clés de délégation changées. */
export async function ecrireDelegation(
  target: EngineTarget,
  patch: PatchDelegation
): Promise<Geste> {
  const valeurs = cleDelegation(patch);
  if (Object.keys(valeurs).length === 0) return { ok: true };
  return ecrire(target, "/api/config", "PUT", { config: { delegation: valeurs } });
}

// ── Les modèles de repli (`fallback_providers`) ──────────────────────────────

type LigneRepli = { brute: Record<string, unknown>; vue: ModeleRepli };

/** Les lignes de repli telles que le moteur les tient ; `brute` garde la
 *  ligne entière pour la réécrire telle quelle. */
function lignesRepli(v: unknown): LigneRepli[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((e): e is Record<string, unknown> => !!e && typeof e === "object")
    .map((brute) => ({
      brute,
      vue: {
        provider: texte(brute.provider),
        model: texte(brute.model),
        personnalise: Boolean(texte(brute.base_url) || texte(brute.api_key)),
      },
    }))
    .filter((l) => l.vue.provider && l.vue.model);
}

/** La liste de repli de la configuration du moteur — null si la liste n'est
 *  pas une liste (le moteur la tient ainsi : absente = aucune). */
export function repliDepuis(corps: unknown): ModeleRepli[] | null {
  const brut = (corps as { fallback_providers?: unknown } | null)?.fallback_providers;
  if (brut === undefined || brut === null) return [];
  if (!Array.isArray(brut)) return null;
  return lignesRepli(brut).map((l) => l.vue);
}

/** Lecture : les modèles de repli. */
export async function lireRepli(target: EngineTarget): Promise<Lecture<ModeleRepli[]>> {
  const res = await engineFetch(target, "/api/config");
  const valeur = res.ok ? repliDepuis(res.body) : null;
  if (valeur === null) return { ok: false, error: cause(res) };
  return { ok: true, valeur };
}

/** La liste de repli après qu'UNE ligne est entrée ou sortie. Les autres
 *  lignes sont gardées entières (une ligne à adresse et clé propres ne perd
 *  rien : rien de ce qu'elle porte ne remonte au fil). La ligne qu'on ajoute
 *  et qui y est déjà n'entre pas deux fois (`sans-changement`). null : la
 *  liste du moteur n'est pas une liste — on ne réécrit rien. */
export function listeRepliApres(
  brute: unknown,
  patch: PatchRepli
): Record<string, unknown>[] | "sans-changement" | null {
  if (!Array.isArray(brute)) return null;
  const lignes = lignesRepli(brute);
  if (patch.ajouter) {
    const { provider, model } = patch.ajouter;
    if (lignes.some((l) => l.vue.provider === provider && l.vue.model === model)) {
      return "sans-changement";
    }
    return [...lignes.map((l) => l.brute), { provider, model }];
  }
  if (patch.retirer) {
    const { provider, model } = patch.retirer;
    return lignes
      .filter((l) => !(l.vue.provider === provider && l.vue.model === model))
      .map((l) => l.brute);
  }
  return lignes.map((l) => l.brute);
}

/** Fait entrer ou sortir UNE ligne de la liste de repli. La liste entière est
 *  relue chez le moteur juste avant (voir `listeRepliApres`). */
export async function ecrireRepli(
  target: EngineTarget,
  patch: PatchRepli
): Promise<Geste | "sans-changement"> {
  const res = await engineFetch(target, "/api/config");
  if (!res.ok) return { ok: false, error: cause(res) };
  const suite = listeRepliApres(
    (res.body as { fallback_providers?: unknown } | null)?.fallback_providers,
    patch
  );
  if (suite === "sans-changement") return "sans-changement";
  if (suite === null) {
    return { ok: false, error: "Hermes holds its fallback model list in an unreadable form — nothing was rewritten." };
  }
  return ecrire(target, "/api/config", "PUT", { config: { fallback_providers: suite } });
}
