// Les skills, lus et écrits CHEZ LE MOTEUR (hermes-agent servi par la gateway).
//
// Panneau réel, lot 3 (DESIGN-EPURE §33). Le moteur est seul à charger les
// skills : ce module ne touche jamais à ses fichiers — ni data\skills, ni
// .usage.json, ni .hub\lock.json. Il passe par ses routes HTTP officielles
// (ticket natif à usage unique, engine-providers.ts) pour tout ce qui lit ou
// réécrit un skill, et par SA ligne de commande — la même que sa route
// lance elle-même, avec le python de l'application — pour installer,
// désinstaller et mettre à jour.
//
// Ce que le moteur rend, et ce qu'il ne rend pas (lu dans son code au commit
// 0f602c5f6f, mesuré le 17/12) :
//   • GET /api/skills — nom, description, catégorie, provenance (hub > bundled
//     > external > agent), activé, verrouillé, et un NOMBRE d'utilisations.
//     AUCUNE date : « dernière utilisation » n'a pas de source, l'écran ne
//     l'invente pas ;
//   • le dossier d'un skill ne vient qu'avec son texte (une lecture par skill) ;
//   • la fiche du catalogue, la recherche et les mises à jour vont chercher
//     un paquet sur le réseau : de 3 à 11 secondes (mesuré), d'où leur délai ;
//   • installer, désinstaller et mettre à jour : la route du moteur lance
//     « hermes skills … » par son chargeur d'environnement, qui REFUSE dans
//     cette installation (« no dependency environment is committed »,
//     mesuré le 17/12 : l'application loge les dépendances du moteur dans son
//     python portable, hors de son gestionnaire de paquets). La même commande,
//     lancée ici avec ce python, passe ;
//   • seuls les skills IMPORTÉS du catalogue se désinstallent : un skill créé
//     ici ou fourni avec Hermes n'a aucune voie pour partir (il se désactive) ;
//   • un skill de projet ne se charge que dans une session dont le dossier de
//     travail est ce projet — le service n'en donne aucun à ses sessions : la
//     maison « Par projet » n'a pas de source dans l'application.
//
// Panneau réel, lot 4 (DESIGN-EPURE §34) — les portes que l'écran ouvre en plus,
// toutes mesurées le 17/12 sur le moteur de l'application :
//   • `hermes skills list-modified --json` (commande, 3 à 4 s) nomme les fournis
//     dont la copie d'ici diffère de l'origine ; `hermes skills reset <nom>
//     --restore --yes` rend le texte d'origine à l'un d'eux ;
//   • `hermes skills update <nom>` met un importé à jour, lui seul ;
//   • GET /api/curator (35 ms) dit l'état EFFECTIF de la maintenance (activée,
//     en pause, ses seuils, son dernier passage) ; PUT /api/curator/paused la
//     suspend ou la reprend ; `hermes curator run` la lance (commande : la route
//     du moteur meurt ici comme celles du catalogue) ;
//   • GET /api/config (14 ms) rend TOUTE la configuration du moteur : seuls les
//     bloces `skills` et `curator` en sortent, rien d'autre ne remonte au fil ;
//     PUT /api/config (la porte du tableau de bord du moteur, fusion profonde)
//     n'écrit que les clés envoyées — mesuré : deux lignes ajoutées au fichier,
//     rien d'autre ne bouge. Une valeur remise à son défaut par cette porte y
//     reste ÉCRITE (le moteur garde un réglage qu'on a explicitement posé) :
//     même effet, deux lignes de plus dans config.yaml.
import { spawn } from "node:child_process";
import { commandeMoteur } from "./agent-motor";
import { engineErrorText, engineFetch, type EngineTarget } from "./engine-providers";
import type {
  CuratorSettings,
  CuratorState,
  SkillCatalogResult,
  SkillContent,
  SkillHubEntry,
  SkillHubInstalled,
  SkillHubPreview,
  SkillProvenance,
  SkillSearchResult,
  SkillSettingsView,
  SkillsSettings,
  SkillUpdateRow,
  SkillView,
} from "./shared/chat-protocol";

/** Une lecture du moteur : sa valeur, ou la cause de son refus. */
export type Lecture<T> = { ok: true; valeur: T } | { ok: false; error: string };
/** Un geste écrit chez le moteur. */
export type Geste = { ok: true } | { ok: false; error: string };
/** L'issue d'une commande du moteur ; `detail` = la fin de ce qu'elle a dit. */
export type IssueAction = { ok: boolean; detail: string | null };

/** Les lectures qui vont chercher un paquet sur le réseau (fiche du
 *  catalogue, recherche, mises à jour) : mesurées de 3 à 11 s. */
const LENT_MS = 35_000;
/** La liste des skills (GET /api/skills) : le moteur parcourt ses dossiers à
 *  chaque appel, et une lecture du catalogue en cours peut le retenir. Le
 *  délai par défaut d'engineFetch (8 s, engine-providers.ts) la coupait avant
 *  sa réponse ; ce plafond-ci lui laisse le temps, et le hook aligne son
 *  acquittement dessus (use-skills.ts, `LISTE`). */
const LISTE_MS = 15_000;
/** Installer télécharge, vérifie et range : quelques minutes peuvent passer. */
const DUREE_MAX_MS = 180_000;

function texte(v: unknown): string {
  return typeof v === "string" ? v : "";
}

/** Un compte du moteur : entier positif, 0 si absent ou illisible. */
function compte(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

/** Les lignes objet d'une liste du moteur (les autres sont écartées). */
function lignes(v: unknown): Record<string, unknown>[] {
  if (!Array.isArray(v)) return [];
  return v.filter((e): e is Record<string, unknown> => !!e && typeof e === "object");
}

/** La cause d'un refus du moteur ; la sienne quand il n'a pas répondu dans
 *  le délai (status 0 : la requête a été abandonnée ici). Partagée avec
 *  engine-hermes.ts (les réglages de l'agent). */
export function cause(res: { status: number; body: unknown }): string {
  return res.status === 0 ? "le moteur n'a pas répondu dans le délai" : engineErrorText(res as { status: number; body: any });
}

/** Une ligne de GET /api/skills, telle quelle : le moteur est la seule voix
 *  sur la provenance — une valeur qu'il ne classait pas encore passe sans
 *  être renommée. */
function vueSkill(r: Record<string, unknown>): SkillView {
  return {
    name: texte(r.name),
    description: texte(r.description),
    category: texte(r.category),
    provenance: texte(r.provenance) as SkillProvenance,
    enabled: r.enabled !== false,
    locked: r.locked === true,
    usage: compte(r.usage),
  };
}

/** Tous les skills chargeables du profil, actifs ou non, par ordre de nom. */
export async function lireSkills(target: EngineTarget): Promise<Lecture<SkillView[]>> {
  const res = await engineFetch(target, "/api/skills", { timeoutMs: LISTE_MS });
  if (!res.ok || !Array.isArray(res.body)) return { ok: false, error: cause(res) };
  const skills = lignes(res.body)
    .filter((r) => texte(r.name))
    .map(vueSkill);
  skills.sort((a, b) => a.name.localeCompare(b.name));
  return { ok: true, valeur: skills };
}

/** Le texte d'un skill et le chemin de son SKILL.md. */
export async function lireContenuSkill(
  target: EngineTarget,
  name: string
): Promise<Lecture<SkillContent>> {
  const res = await engineFetch(target, `/api/skills/content?name=${encodeURIComponent(name)}`);
  const corps = res.body;
  if (!res.ok || !corps || typeof corps !== "object") return { ok: false, error: cause(res) };
  return { ok: true, valeur: { name, content: texte(corps.content), path: texte(corps.path) } };
}

/** Un geste écrit chez le moteur, par l'une de ses routes (PUT ou POST) : sa
 *  route dit son refus (`detail` FastAPI). Partagé avec engine-hermes.ts
 *  (les réglages de l'agent). */
export async function ecrire(
  target: EngineTarget,
  chemin: string,
  methode: "PUT" | "POST",
  corps: unknown
): Promise<Geste> {
  const res = await engineFetch(target, chemin, { method: methode, body: corps });
  if (!res.ok) return { ok: false, error: cause(res) };
  return { ok: true };
}

/** Remplace le SKILL.md d'un skill (réécriture entière, depuis l'éditeur). */
export const ecrireContenuSkill = (target: EngineTarget, name: string, content: string) =>
  ecrire(target, "/api/skills/content", "PUT", { name, content });

/** Active ou désactive un skill : il entre dans les nouvelles sessions, ou en sort. */
export const basculerSkill = (target: EngineTarget, name: string, enabled: boolean) =>
  ecrire(target, "/api/skills/toggle", "PUT", { name, enabled });

/** Crée un skill, avec sa catégorie quand il en porte une. */
export function creerSkill(
  target: EngineTarget,
  name: string,
  content: string,
  category: string | null
): Promise<Geste> {
  return ecrire(target, "/api/skills", "POST", { name, content, ...(category ? { category } : {}) });
}

/** L'issue d'une commande du moteur, avec la fin de ce qu'elle a dit. */
export type IssueCommande = IssueAction & { sortie: string };

/** Lance une commande du moteur avec le python de l'application et attend sa
 *  fin : `ok` = code de sortie nul ; `detail` = ses deux dernières lignes (le
 *  mot du moteur, pour une cause vraie) ; `sortie` = la fin de tout ce qu'elle
 *  a dit (une commande qui répond en JSON s'y lit). */
export function lancerCommande(args: string[]): Promise<IssueCommande> {
  const { cmd, args: complets, cwd, env } = commandeMoteur(args);
  // Sans le python portable et le dossier du moteur, `commandeMoteur` rend le
  // `hermes` du PATH : ce serait l'AUTRE installation qui répondrait ((181)).
  if (!cwd || !env) {
    const absent = { ok: false, detail: "le moteur de l'application est introuvable", sortie: "" };
    return Promise.resolve(absent);
  }
  return new Promise((resoudre) => {
    let sortie = "";
    let finie = false;
    let minuteur: NodeJS.Timeout | undefined;
    const child = spawn(cmd, complets, {
      windowsHide: true,
      cwd,
      env: { ...env, PYTHONIOENCODING: "utf-8" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    const clore = (issue: IssueCommande) => {
      if (finie) return;
      finie = true;
      clearTimeout(minuteur);
      resoudre(issue);
    };
    minuteur = setTimeout(() => {
      child.kill();
      clore({
        ok: false,
        detail: `toujours en cours au bout de ${Math.round(DUREE_MAX_MS / 1000)} secondes`,
        sortie,
      });
    }, DUREE_MAX_MS);
    const garder = (donnees: Buffer) => {
      sortie = (sortie + donnees.toString("utf-8")).slice(-20_000);
    };
    child.stdout.on("data", garder);
    child.stderr.on("data", garder);
    child.on("error", (e) => clore({ ok: false, detail: e.message, sortie }));
    child.on("close", (code) => clore({ ok: code === 0, detail: dernierMots(sortie), sortie: sortie.trim() }));
  });
}

/** Une commande « skills » du moteur — la même que sa route lance elle-même
 *  (« skills install <identifiant> --yes »…). */
export const lancerCommandeSkills = (args: string[]) => lancerCommande(["skills", ...args]);

/** Les derniers mots d'une sortie : ses deux dernières lignes non vides. */
function dernierMots(sortie: string): string | null {
  const lignes = sortie.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return lignes.slice(-2).join(" — ").slice(0, 400) || null;
}

function entreeHub(e: Record<string, unknown>): SkillHubEntry {
  return {
    name: texte(e.name),
    description: texte(e.description),
    source: texte(e.source),
    identifier: texte(e.identifier),
    trustLevel: texte(e.trust_level),
    repo: typeof e.repo === "string" ? e.repo : null,
    tags: Array.isArray(e.tags) ? e.tags.map(String) : [],
  };
}

/** Les skills importés : « identifiant → { nom, confiance } » devient une liste. */
function importes(v: unknown): SkillHubInstalled[] {
  if (!v || typeof v !== "object") return [];
  return Object.entries(v as Record<string, unknown>).map(([identifier, e]) => {
    const ligne = e as Record<string, unknown> | null;
    return { identifier, name: texte(ligne?.name), trustLevel: texte(ligne?.trust_level) };
  });
}

/** L'index public du catalogue Hermes — celui que le moteur lit pour ses recherches. Sa racine
 *  porte `skill_count`, le total des skills publiés ; la route du moteur (`/api/skills/hub/sources`)
 *  n'en rend aucun, d'où cette lecture directe. Gardé 6 h (l'index est reconstruit une fois par
 *  jour) ; échec réseau → le dernier total connu, ou null (l'écran compte alors les vedettes). */
const INDEX_PUBLIC_URL = "https://hermes-agent.nousresearch.com/docs/api/skills-index.json";
const INDEX_PUBLIC_TTL_MS = 6 * 3600 * 1000;
let totalIndex: { valeur: number; luA: number } | null = null;

async function totalDeLIndexPublic(): Promise<number | null> {
  if (totalIndex && Date.now() - totalIndex.luA < INDEX_PUBLIC_TTL_MS) return totalIndex.valeur;
  try {
    const res = await fetch(INDEX_PUBLIC_URL, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return totalIndex?.valeur ?? null;
    const corps = (await res.json()) as { skill_count?: unknown; skills?: unknown };
    const total =
      typeof corps.skill_count === "number"
        ? corps.skill_count
        : Array.isArray(corps.skills)
          ? corps.skills.length
          : null;
    if (total === null) return totalIndex?.valeur ?? null;
    totalIndex = { valeur: total, luA: Date.now() };
    return total;
  } catch {
    return totalIndex?.valeur ?? null;
  }
}

/** Le catalogue tel que le moteur le configure : ses sources, ses skills à la
 *  une (ceux que l'index met en avant), les skills importés, et le total de
 *  l'index public (lu à part, voir `totalDeLIndexPublic`). */
export async function lireCatalogue(target: EngineTarget): Promise<Lecture<SkillCatalogResult>> {
  const [res, total] = await Promise.all([
    engineFetch(target, "/api/skills/hub/sources", { timeoutMs: LENT_MS }),
    totalDeLIndexPublic(),
  ]);
  const corps = res.body;
  if (!res.ok || !corps || typeof corps !== "object") return { ok: false, error: cause(res) };
  return {
    ok: true,
    valeur: {
      sources: lignes(corps.sources).map((s) => ({
        id: texte(s.id),
        label: texte(s.label),
        ...(typeof s.available === "boolean" ? { available: s.available } : {}),
        ...(s.rate_limited === true ? { rateLimited: true } : {}),
        searchable: s.searchable !== false,
      })),
      indexAvailable: corps.index_available === true,
      featured: lignes(corps.featured).map(entreeHub),
      installed: importes(corps.installed),
      total,
    },
  };
}

/** Cherche dans le catalogue (réseau : chaque source a son délai, 30 s au moteur). */
export async function chercherCatalogue(
  target: EngineTarget,
  q: string
): Promise<Lecture<SkillSearchResult>> {
  const res = await engineFetch(target, `/api/skills/hub/search?q=${encodeURIComponent(q)}&limit=30`, {
    timeoutMs: LENT_MS + 5_000,
  });
  const corps = res.body;
  if (!res.ok || !corps || typeof corps !== "object") return { ok: false, error: cause(res) };
  const sourceCounts: Record<string, number> = {};
  if (corps.source_counts && typeof corps.source_counts === "object") {
    for (const [source, n] of Object.entries(corps.source_counts)) {
      if (typeof n === "number") sourceCounts[source] = n;
    }
  }
  return {
    ok: true,
    valeur: {
      results: lignes(corps.results).map(entreeHub),
      sourceCounts,
      timedOut: Array.isArray(corps.timed_out) ? corps.timed_out.map(String) : [],
      installed: importes(corps.installed),
    },
  };
}

/** Un skill du catalogue sans l'installer : ce qu'il fait, d'où il vient, son texte. */
export async function lireFicheCatalogue(
  target: EngineTarget,
  identifier: string
): Promise<Lecture<SkillHubPreview>> {
  const res = await engineFetch(
    target,
    `/api/skills/hub/preview?identifier=${encodeURIComponent(identifier)}`,
    { timeoutMs: LENT_MS }
  );
  const corps = res.body;
  if (!res.ok || !corps || typeof corps !== "object") return { ok: false, error: cause(res) };
  return {
    ok: true,
    valeur: {
      name: texte(corps.name) || identifier,
      description: texte(corps.description),
      source: texte(corps.source),
      identifier: texte(corps.identifier) || identifier,
      trustLevel: texte(corps.trust_level),
      repo: typeof corps.repo === "string" ? corps.repo : null,
      tags: Array.isArray(corps.tags) ? corps.tags.map(String) : [],
      skillMd: texte(corps.skill_md),
      files: Array.isArray(corps.files) ? corps.files.map(String) : [],
    },
  };
}

/** Les importés dont une mise à jour existe chez leur source (réseau). */
export async function lireMisesAJour(target: EngineTarget): Promise<Lecture<SkillUpdateRow[]>> {
  const res = await engineFetch(target, "/api/skills/hub/updates", { timeoutMs: LENT_MS });
  const corps = res.body;
  if (!res.ok || !corps || typeof corps !== "object") return { ok: false, error: cause(res) };
  return {
    ok: true,
    valeur: lignes(corps.updates).map((u) => ({
      name: texte(u.name),
      identifier: texte(u.identifier),
      source: texte(u.source),
    })),
  };
}

/** Les skills FOURNIS dont la copie d'ici diffère de l'origine — ceux qu'« hermes
 *  update » garde au lieu de les écraser. La commande du moteur les nomme en JSON
 *  (3 à 4 s : le temps de son démarrage). */
export async function lireModifies(): Promise<Lecture<string[]>> {
  const issue = await lancerCommandeSkills(["list-modified", "--json"]);
  // La sortie mêle ses journaux éventuels au JSON : on lit du premier crochet au dernier.
  const debut = issue.sortie.indexOf("[");
  const fin = issue.sortie.lastIndexOf("]");
  const json = debut >= 0 && fin > debut ? issue.sortie.slice(debut, fin + 1) : "";
  try {
    const liste: unknown = JSON.parse(json);
    return { ok: true, valeur: Array.isArray(liste) ? liste.map(String) : [] };
  } catch {
    return { ok: false, error: issue.detail ?? "la commande du moteur n'a pas répondu" };
  }
}

/** Un nombre de la configuration du moteur ; null s'il est absent ou illisible. */
function nombre(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

/** Un interrupteur de la configuration du moteur ; son défaut quand il est absent. */
function booleen(v: unknown, defaut: boolean): boolean {
  return typeof v === "boolean" ? v : defaut;
}

/** L'état de la maintenance, tel que le moteur la tient (ses seuils EFFECTIFS). */
export async function lireCurateur(target: EngineTarget): Promise<Lecture<CuratorState>> {
  const res = await engineFetch(target, "/api/curator");
  const corps = res.body;
  if (!res.ok || !corps || typeof corps !== "object") return { ok: false, error: cause(res) };
  return {
    ok: true,
    valeur: {
      enabled: booleen(corps.enabled, true),
      paused: booleen(corps.paused, false),
      intervalHours: nombre(corps.interval_hours),
      minIdleHours: nombre(corps.min_idle_hours),
      staleAfterDays: nombre(corps.stale_after_days),
      archiveAfterDays: nombre(corps.archive_after_days),
      lastRunAt: texte(corps.last_run_at) || null,
    },
  };
}

/** Suspend la maintenance jusqu'à reprise, ou la reprend (le moteur l'écrit lui-même). */
export const pauserCurateur = (target: EngineTarget, paused: boolean) =>
  ecrire(target, "/api/curator/paused", "PUT", { paused });

/** Le bloc `skills` de la configuration, avec ses défauts quand une clé manque. */
function reglagesSkills(v: unknown): SkillsSettings {
  const b = (v ?? {}) as Record<string, unknown>;
  return {
    ledger: booleen(b.ledger, true),
    indexDescLimit: nombre(b.index_desc_limit) ?? 60,
    templateVars: booleen(b.template_vars, true),
    inlineShell: booleen(b.inline_shell, false),
    inlineShellTimeout: nombre(b.inline_shell_timeout) ?? 10,
  };
}

/** Le bloc `curator` de la configuration, avec ses défauts quand une clé manque. */
function reglagesCurateur(v: unknown): CuratorSettings {
  const b = (v ?? {}) as Record<string, unknown>;
  const sauvegarde = (b.backup ?? {}) as Record<string, unknown>;
  return {
    enabled: booleen(b.enabled, true),
    intervalHours: nombre(b.interval_hours) ?? 168,
    staleAfterDays: nombre(b.stale_after_days) ?? 14,
    archiveAfterDays: nombre(b.archive_after_days) ?? 30,
    backupEnabled: booleen(sauvegarde.enabled, true),
  };
}

/** Les réglages des skills et de leur maintenance. Le moteur rend TOUTE sa
 *  configuration (des adresses, des noms de variables) : seuls ces deux bloces en
 *  sortent — rien d'autre ne remonte au fil. */
export async function lireReglages(target: EngineTarget): Promise<Lecture<SkillSettingsView>> {
  const res = await engineFetch(target, "/api/config");
  const corps = res.body;
  if (!res.ok || !corps || typeof corps !== "object") return { ok: false, error: cause(res) };
  return {
    ok: true,
    valeur: {
      skills: corps.skills && typeof corps.skills === "object" ? reglagesSkills(corps.skills) : undefined,
      curator: corps.curator && typeof corps.curator === "object" ? reglagesCurateur(corps.curator) : undefined,
    },
  };
}

/** Écrit les clés changées d'UN bloc, par la porte du tableau de bord du moteur
 *  (fusion profonde : ce qui n'est pas envoyé ne bouge pas). */
export const ecrireReglages = (
  target: EngineTarget,
  section: "skills" | "curator",
  valeurs: Record<string, unknown>
) => ecrire(target, "/api/config", "PUT", { config: { [section]: valeurs } });
