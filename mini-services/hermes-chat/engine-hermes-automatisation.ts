// Les portes d'Automation et de Profiles (report de la maquette, chantier 3
// lot 3 — DESIGN-EPURE §83) : les tâches planifiées, les profils du moteur,
// l'import/export d'un profil, les sessions d'autres agents. Même discipline
// qu'au lot 2 (engine-hermes-reglages.ts) : rien ne vit dans le service —
// chaque lecture va chercher la valeur chez le moteur, chaque geste passe par
// sa porte officielle et l'écran reçoit ce qui est RELU ensuite.
//
// Les portes, lues dans le code du moteur et mesurées le 27/12 (sonde en
// lecture seule, pile allumée, rien écrit) :
//   • RPC `cron.manage` (tui_gateway/methods_tools.py, 5023) — la porte du
//     profil servi : {action:"list", include_disabled:true} rend les tâches,
//     EN PAUSE COMPRISES (sans le drapeau, une tâche en pause se lit comme
//     supprimée) ; {action:"add", name, schedule, prompt} crée UNE tâche ;
//     {action:"pause"|"resume"|"remove", name:<id>} la pilote. Une tâche
//     créée d'ici garde la livraison du moteur (« local ») : son résultat est
//     gardé AVEC la tâche, rien n'arrive dans le chat — l'écran le dit ;
//   • RPC `session.foreign.list` — les sessions de Codex CLI et de Claude
//     Code que ce moteur sait lire sur cette machine (0 ici) ;
//   • GET /api/profiles — la liste des profils du moteur ; GET
//     /api/profiles/active — le profil servi (`current`) et le profil
//     collant des prochains lancements (`active`) ; POST /api/profiles {name}
//     — UN profil, vide (les défauts du moteur s'appliquent) ; POST
//     /api/profiles/{name}/export — l'archive, écrite par le moteur sur CE
//     disque ; POST /api/profiles/import {archive} — un chemin de CE disque.
import { engineFetch, type EngineTarget } from "./engine-providers";
import { rpcGateway, type ReponseRpc } from "./gateway-rpc";
import { cause, type Geste, type Lecture } from "./engine-skills";
import {
  SOURCES_ETRANGERES,
  type ProfilMoteur,
  type ProfilsMoteur,
  type SessionEtrangere,
  type TachePlanifiee,
} from "./shared/automatisation-hermes";

// Les formes partagées avec l'écran (source unique côté fil) : rendues ici à
// ceux qui lisent ce module.
export { SOURCES_ETRANGERES };
export type { ProfilMoteur, ProfilsMoteur, SessionEtrangere, TachePlanifiee };

/** Un refus du moteur ou du service, tel que l'écran le lit. */
type Refus = { ok: false; error: string };
/** Ce qu'un appel RPC rend quand le moteur a répondu. */
type ReussiteRpc = { ok: true; resultat: unknown };

// ── Les tâches planifiées ──────────────────────────────────────────────────

/** Les tâches d'un corps de `cron.manage list` ; null si ce n'est pas ce corps. */
export function tachesDepuis(resultat: unknown): TachePlanifiee[] | null {
  if (!resultat || typeof resultat !== "object" || Array.isArray(resultat)) return null;
  const brut = resultat as { success?: unknown; jobs?: unknown };
  if (brut.success !== true || !Array.isArray(brut.jobs)) return null;
  return brut.jobs
    .filter((j): j is Record<string, unknown> => !!j && typeof j === "object")
    .map((j) => ({
      id: typeof j.job_id === "string" ? j.job_id : "",
      nom: typeof j.name === "string" && j.name.trim() ? j.name.trim() : "(unnamed job)",
      quand: typeof j.schedule === "string" ? j.schedule : "?",
      actif: j.enabled !== false && j.state !== "paused",
      prochaine: typeof j.next_run_at === "string" && j.next_run_at ? j.next_run_at : null,
      dernierEtat: typeof j.last_status === "string" && j.last_status ? j.last_status : null,
    }))
    .filter((t) => t.id);
}

/** Un appel RPC au moteur, sous forme de geste : le moteur dit `success` et
 *  `error` dans son résultat — ou il refuse (erreur JSON-RPC), ou il se tait. */
function gesteRpc(reponse: ReponseRpc): ReussiteRpc | Refus {
  if (reponse.erreur) return { ok: false, error: reponse.erreur.message ?? "Hermes refused the request." };
  if (reponse.muet || reponse.resultat === undefined) {
    return { ok: false, error: "Hermes did not respond in time." };
  }
  const brut = reponse.resultat as { success?: unknown; error?: unknown } | null;
  if (brut && typeof brut === "object" && brut.success === false) {
    return {
      ok: false,
      error: typeof brut.error === "string" && brut.error ? brut.error : "Hermes refused the request.",
    };
  }
  return { ok: true, resultat: reponse.resultat };
}

export async function lireTaches(target: EngineTarget): Promise<Lecture<TachePlanifiee[]>> {
  const reponse = await rpcGateway(target.home, "cron.manage", { action: "list", include_disabled: true });
  const geste = gesteRpc(reponse);
  if (!geste.ok) return { ok: false, error: geste.error };
  const taches = tachesDepuis(geste.resultat);
  return taches ? { ok: true, valeur: taches } : { ok: false, error: "Hermes did not return its scheduled jobs." };
}

export interface NouvelleTache {
  nom: string;
  quand: string;
  fait: string;
}

/** Ce que dit le moteur d'une tâche créée (ses mots, à l'écran). */
export type IssueTache = { ok: true; message?: string; id?: string } | Refus;

export async function creerTache(target: EngineTarget, tache: NouvelleTache): Promise<IssueTache> {
  const geste = gesteRpc(
    await rpcGateway(target.home, "cron.manage", {
      action: "add",
      name: tache.nom,
      schedule: tache.quand,
      prompt: tache.fait,
      deliver: "local",
    })
  );
  if (!geste.ok) return geste;
  const brut = (geste.resultat ?? {}) as { message?: unknown; job_id?: unknown };
  return {
    ok: true,
    ...(typeof brut.message === "string" && brut.message ? { message: brut.message } : {}),
    ...(typeof brut.job_id === "string" && brut.job_id ? { id: brut.job_id } : {}),
  };
}

/** Un interrupteur de tâche : allumé = reprise, éteint = pause. */
export async function basculerTache(target: EngineTarget, id: string, actif: boolean): Promise<Geste> {
  return gesteRpc(await rpcGateway(target.home, "cron.manage", { action: actif ? "resume" : "pause", name: id }));
}

/** Retire une tâche (la porte du moteur la supprime). */
export async function retirerTache(target: EngineTarget, id: string): Promise<Geste> {
  return gesteRpc(await rpcGateway(target.home, "cron.manage", { action: "remove", name: id }));
}

// ── Les sessions d'autres agents ───────────────────────────────────────────

export function sessionsDepuis(resultat: unknown): SessionEtrangere[] | null {
  if (!resultat || typeof resultat !== "object" || Array.isArray(resultat)) return null;
  const brut = resultat as { sessions?: unknown };
  if (!Array.isArray(brut.sessions)) return null;
  return brut.sessions
    .filter((s): s is Record<string, unknown> => !!s && typeof s === "object")
    .map((s) => ({
      id: typeof s.id === "string" ? s.id : "",
      source: typeof s.source === "string" ? s.source : "",
      titre:
        (typeof s.title === "string" && s.title.trim()) || (typeof s.label === "string" && s.label.trim())
          ? (typeof s.title === "string" && s.title.trim() ? s.title.trim() : String(s.label).trim())
          : "(untitled session)",
      tours: typeof s.turn_count === "number" && Number.isFinite(s.turn_count) ? s.turn_count : null,
    }))
    .filter((s) => s.id);
}

export async function lireSessionsEtrangeres(target: EngineTarget): Promise<Lecture<SessionEtrangere[]>> {
  const geste = gesteRpc(await rpcGateway(target.home, "session.foreign.list", {}));
  if (!geste.ok) return { ok: false, error: geste.error };
  const sessions = sessionsDepuis(geste.resultat);
  return sessions ? { ok: true, valeur: sessions } : { ok: false, error: "Hermes did not return these sessions." };
}

// ── Les profils du moteur ──────────────────────────────────────────────────

/** Les profils d'un corps de GET /api/profiles ; null si ce n'est pas ce corps. */
export function profilsDepuis(corps: unknown): ProfilMoteur[] | null {
  if (!corps || typeof corps !== "object" || Array.isArray(corps)) return null;
  const brut = corps as { profiles?: unknown };
  if (!Array.isArray(brut.profiles)) return null;
  return brut.profiles
    .filter((p): p is Record<string, unknown> => !!p && typeof p === "object")
    .map((p) => ({
      nom: typeof p.name === "string" ? p.name : "",
      defaut: p.is_default === true,
      modele: typeof p.model === "string" && p.model ? p.model : null,
      fournisseur: typeof p.provider === "string" && p.provider ? p.provider : null,
      competences: typeof p.skill_count === "number" && Number.isFinite(p.skill_count) ? p.skill_count : null,
    }))
    .filter((p) => p.nom);
}

export async function lireProfils(target: EngineTarget): Promise<Lecture<ProfilsMoteur>> {
  const liste = await engineFetch(target, "/api/profiles");
  if (!liste.ok) return { ok: false, error: cause(liste) };
  const profils = profilsDepuis(liste.body);
  if (!profils) return { ok: false, error: "Hermes did not return its profiles." };
  const actif = await engineFetch(target, "/api/profiles/active");
  const courant =
    actif.ok && actif.body && typeof actif.body.current === "string" && actif.body.current
      ? actif.body.current
      : null;
  return { ok: true, valeur: { profils, courant } };
}

/** Un nom de profil du moteur, tel que sa porte le juge (hermes_cli/profiles.py :
 *  lettres minuscules, chiffres, « - » ou « _ », une lettre ou un chiffre au
 *  début, 64 caractères au plus). */
export const NOM_PROFIL = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

/** Ce que dit le moteur d'un profil créé. */
export type IssueProfil = { ok: true; chemin?: string } | Refus;

export async function creerProfil(target: EngineTarget, nom: string): Promise<IssueProfil> {
  const res = await engineFetch(target, "/api/profiles", { method: "POST", body: { name: nom } });
  if (!res.ok) return { ok: false, error: cause(res) };
  const chemin =
    res.body && typeof res.body.path === "string" && res.body.path ? res.body.path : undefined;
  return { ok: true, ...(chemin ? { chemin } : {}) };
}

export async function exporterProfil(
  target: EngineTarget,
  nom: string
): Promise<{ ok: true; archive: string } | Refus> {
  const res = await engineFetch(target, `/api/profiles/${encodeURIComponent(nom)}/export`, {
    method: "POST",
    body: {},
    timeoutMs: 60_000,
  });
  if (!res.ok) return { ok: false, error: cause(res) };
  const archive = res.body && typeof res.body.archive === "string" ? res.body.archive : "";
  return archive ? { ok: true, archive } : { ok: false, error: "Hermes did not say where the archive is." };
}

export async function restaurerProfil(
  target: EngineTarget,
  archive: string
): Promise<{ ok: true; nom: string } | Refus> {
  const res = await engineFetch(target, "/api/profiles/import", {
    method: "POST",
    body: { archive },
    timeoutMs: 60_000,
  });
  if (!res.ok) return { ok: false, error: cause(res) };
  const nom =
    res.body && typeof res.body.name === "string" && res.body.name
      ? res.body.name
      : typeof res.body?.profile === "string"
        ? res.body.profile
        : "";
  return { ok: true, nom: nom || archive };
}
