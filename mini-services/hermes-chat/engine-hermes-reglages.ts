// Les réglages de l'entrée Hermes, lot 2 (report de la maquette — DESIGN-EPURE
// §82) : les groupes d'outils (Capabilities) et les clés de configuration
// (Permissions, Privacy, Limits), lus et écrits CHEZ LE MOTEUR. Comme au lot 1
// (engine-hermes.ts), rien ne vit dans le service : chaque lecture va chercher
// la valeur chez le moteur, chaque geste écrit UNE clé par sa porte officielle
// — jamais le fichier, jamais `/api/config/raw`.
//
// Les portes, lues dans le code du moteur (révision eee1db2, mesuré le 26/12) :
//   • GET /api/tools/toolsets — les groupes d'outils qui ont un interrupteur
//     (25 chez ce moteur), chacun avec son état et ce que le moteur y trouve
//     (`configured` : une clé, un abonnement) ;
//   • PUT /api/tools/toolsets/{name} {enabled} — UNE bascule, SANS identifiant
//     de conversation (avec lui, le moteur redémarre l'agent en cours et casse
//     son contexte caché) ; effet à la prochaine conversation. Certains groupes
//     lancent leur installation en fond à l'allumage (`post_setup_started`) ;
//   • GET /api/config — TOUTE sa configuration, défauts compris : seules les
//     clés de la table (shared/cles-hermes.ts) en sortent, rien d'autre ne
//     remonte au fil (des adresses et des noms de variables y vivent) ;
//   • PUT /api/config {config:{…}} — fusion profonde : ce qui n'est pas envoyé
//     ne bouge pas ; une LISTE est REMPLACÉE entière — le service la relit,
//     fait entrer ou sortir UNE ligne, et la réécrit ;
//   • PUT /api/shared-metrics/consent {enabled, send} — la porte officielle
//     des métriques partagées : elle garde la fenêtre de consentement.
import { engineFetch, type EngineTarget } from "./engine-providers";
import { cause, ecrire, type Geste, type Lecture } from "./engine-skills";
import { cleConnue, CLE_HERMES, type FormeCle, type GroupeOutil, type ValeurCle } from "./shared/cles-hermes";

/** Le texte d'un champ du moteur (absent ou illisible = vide). */
function texte(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

/** La valeur d'une clé à points dans la configuration du moteur ; `undefined`
 *  si le chemin n'y est pas (le moteur la tient alors à son défaut). */
export function valeurDans(corps: unknown, cle: string): unknown {
  let v: unknown = corps;
  for (const morceau of cle.split(".")) {
    if (v === null || typeof v !== "object" || Array.isArray(v)) return undefined;
    v = (v as Record<string, unknown>)[morceau];
  }
  return v;
}

/** L'objet imbriqué d'UNE clé à points : « a.b.c » → {a:{b:{c:v}}}. */
export function patchDe(cle: string, valeur: unknown): Record<string, unknown> {
  const morceaux = cle.split(".");
  const racine: Record<string, unknown> = {};
  let noeud = racine;
  for (const m of morceaux.slice(0, -1)) {
    const suivant: Record<string, unknown> = {};
    noeud[m] = suivant;
    noeud = suivant;
  }
  noeud[morceaux[morceaux.length - 1]] = valeur;
  return racine;
}

/** Une valeur du moteur mise sous LA FORME de sa clé : un interrupteur, un
 *  nombre fini, un texte, une liste de textes. Ce qui n'a pas cette forme, ou
 *  qui manque, remonte null — l'écran dit « sans valeur », jamais un faux état. */
function valeurSelonForme(v: unknown, forme: FormeCle): ValeurCle {
  if (forme === "booleen") return typeof v === "boolean" ? v : null;
  if (forme === "liste") return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : null;
  if (typeof forme === "string") return null;
  // Texte et choix fermé : la valeur du moteur telle quelle — un choix hors
  //  options s'affiche brut (fixé ailleurs), jamais masqué.
  if ("texte" in forme || "choix" in forme) return typeof v === "string" ? v : null;
  // Number.isFinite ne convertit rien : ce qui n'est pas un nombre fini rend null.
  return Number.isFinite(v) ? (v as number) : null;
}

/** Les valeurs des clés demandées — les SEULES qui remontent au fil. Une clé
 *  absente chez le moteur remonte null (lue, absente), jamais « non lue ». */
export function valeursDepuis(corps: unknown, cles: readonly string[]): Record<string, ValeurCle> {
  const valeurs: Record<string, ValeurCle> = {};
  // Un corps qui n'est pas celui d'une configuration (une page d'erreur, une
  // liste) : rien ne monte — tout lire « absent » mentirait.
  if (!corps || typeof corps !== "object" || Array.isArray(corps)) return valeurs;
  for (const cle of cles) {
    if (!cleConnue(cle)) continue;
    valeurs[cle] = valeurSelonForme(valeurDans(corps, cle), CLE_HERMES[cle].forme);
  }
  return valeurs;
}

/** Lecture : les valeurs des clés demandées, chez le moteur. */
export async function lireCles(
  target: EngineTarget,
  cles: readonly string[]
): Promise<Lecture<Record<string, ValeurCle>>> {
  const res = await engineFetch(target, "/api/config");
  if (!res.ok) return { ok: false, error: cause(res) };
  const valeur = valeursDepuis(res.body, cles);
  if (cles.length > 0 && Object.keys(valeur).length === 0) {
    return { ok: false, error: "Hermes did not return its configuration." };
  }
  return { ok: true, valeur };
}

/** Écrit UNE clé du moteur — les seuls points envoyés sont les siens. */
export async function ecrireCle(target: EngineTarget, cle: string, valeur: unknown): Promise<Geste> {
  if (!cleConnue(cle)) return { ok: false, error: `Unknown setting: ${cle}` };
  return ecrire(target, "/api/config", "PUT", { config: patchDe(cle, valeur) });
}

// ── Les listes (toujours remplacées entières par la porte) ─────────────────

/** La liste du moteur après qu'UNE ligne entre ou sort. Les autres lignes
 *  restent telles quelles ; celle qu'on ajoute et qui y est déjà n'entre pas
 *  deux fois (`sans-changement`). null : la liste du moteur n'est pas une
 *  liste — on ne réécrit rien. */
export function listeApres(
  brute: unknown,
  ajouter?: string,
  retirer?: string
): string[] | "sans-changement" | null {
  if (brute === undefined || brute === null) brute = [];
  if (!Array.isArray(brute)) return null;
  const lignes = brute.filter((x): x is string => typeof x === "string");
  if (ajouter) {
    if (lignes.includes(ajouter)) return "sans-changement";
    return [...lignes, ajouter];
  }
  if (retirer) return lignes.filter((l) => l !== retirer);
  return lignes;
}

/** Fait entrer ou sortir UNE ligne d'une liste du moteur. La liste entière est
 *  relue chez le moteur juste avant (voir `listeApres`). */
export async function ecrireListe(
  target: EngineTarget,
  cle: string,
  ajouter?: string,
  retirer?: string
): Promise<Geste | "sans-changement"> {
  const res = await engineFetch(target, "/api/config");
  if (!res.ok) return { ok: false, error: cause(res) };
  const suite = listeApres(valeurDans(res.body, cle), ajouter, retirer);
  if (suite === "sans-changement") return "sans-changement";
  if (suite === null) {
    return { ok: false, error: `Hermes holds the “${CLE_HERMES[cle]?.libelle ?? cle}” list in an unreadable form — nothing was rewritten.` };
  }
  return ecrire(target, "/api/config", "PUT", { config: patchDe(cle, suite) });
}

// ── Les métriques partagées (porte officielle du moteur) ───────────────────

/** Écrit les deux interrupteurs des métriques : l'envoi n'a de sens qu'avec la
 *  collecte — la porte du moteur le retient elle-même. */
export async function ecrireMetriques(
  target: EngineTarget,
  enabled: boolean,
  send: boolean
): Promise<Geste> {
  return ecrire(target, "/api/shared-metrics/consent", "PUT", { enabled, send });
}

// ── Les groupes d'outils (Capabilities) ────────────────────────────────────

/** Les groupes d'outils tels que GET /api/tools/toolsets les rend ; null si le
 *  moteur n'en rend pas la forme attendue. Un groupe sans nom est écarté. */
export function groupesDepuis(corps: unknown): GroupeOutil[] | null {
  if (!Array.isArray(corps)) return null;
  return corps
    .filter((g): g is Record<string, unknown> => !!g && typeof g === "object" && !Array.isArray(g))
    .map((g) => ({
      name: texte(g.name),
      label: texte(g.label) || texte(g.name),
      description: texte(g.description),
      enabled: g.enabled === true,
      configured: g.configured !== false,
    }))
    .filter((g) => g.name);
}

/** Lecture : les groupes d'outils du moteur. */
export async function lireGroupesOutils(target: EngineTarget): Promise<Lecture<GroupeOutil[]>> {
  const res = await engineFetch(target, "/api/tools/toolsets");
  const valeur = res.ok ? groupesDepuis(res.body) : null;
  if (!valeur) return { ok: false, error: cause(res) };
  return { ok: true, valeur };
}

/** Le nom d'un groupe, tel qu'il entre dans le chemin de sa porte : lettres,
 *  chiffres et souligné — jamais un slash, jamais un point. */
export const NOM_GROUPE = /^[a-z0-9_]{1,64}$/;

/** L'issue d'une bascule : écrite, et l'installation que le moteur vient de
 *  lancer en fond s'il y en a une. */
export type IssueOutil = Geste & { installation?: string };

/** Allume ou éteint UN groupe d'outils — sans conversation : l'état vaut pour
 *  les suivantes. */
export async function ecrireOutil(
  target: EngineTarget,
  name: string,
  enabled: boolean
): Promise<IssueOutil> {
  if (!NOM_GROUPE.test(name)) return { ok: false, error: "Unknown toolset." };
  const res = await engineFetch(target, `/api/tools/toolsets/${encodeURIComponent(name)}`, {
    method: "PUT",
    body: { enabled },
  });
  if (!res.ok) return { ok: false, error: cause(res) };
  const corps = res.body as Record<string, unknown> | null;
  return texte(corps?.post_setup_started) ? { ok: true, installation: texte(corps?.post_setup_started) } : { ok: true };
}
