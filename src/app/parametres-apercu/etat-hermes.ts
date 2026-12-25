// L'état des écrans d'Hermes dans l'aperçu : une seule maison. Les portes du pli le
// LISENT — une valeur annoncée se déduit de l'état, jamais écrite à côté de lui — et
// les gestes des écrans l'ÉCRIVENT (ecrans-hermes.tsx). Données d'aperçu : rien
// n'atteint le moteur ; les constantes reprennent ses défauts (`config_defaults`).
import { GROUPES_OUTILS, OUTILS_ACTIFS_PAR_DEFAUT } from "./donnees-acces-outils";

export type Tache = { nom: string; quand: string; actif: boolean };
export type Rappel = { texte: string; cadence: string; fois: string; jusqua: string };
export type Objectif = { texte: string; limite: string };
export type Profil = { nom: string; actif: boolean };
export type Regles = { permis: string[]; refuses: string[]; sites: string[]; masques: boolean };
/** La recherche web : deux toolsets du moteur — `search` (chercher seul) ou `web`
 *  (chercher et lire les pages trouvées, `web_extract`). */
export type RechercheWeb = { active: boolean; lirePages: boolean };
export type Terminal = { actif: boolean; lieu: string; image: string; hote: string; delai: string };

/** « Limits » : les limites de l'agent et ses sorties, lues dans le fichier du moteur
 *  (`config_defaults`) : `agent.max_turns`, `.run_budget_seconds`, `.budget_warning_ratio`,
 *  la section `tool_loop_guardrails`, `tool_output`, `context_file_max_chars`,
 *  `context_file_read_timeout`, `file_read_max_chars`, `worktrees`. Un texte vide dit le
 *  défaut du moteur (aucun plafond, éteint, Auto). */
export type LimitesAgent = {
  /** `agent.max_turns` : vide = aucun plafond. */
  tours: string;
  /** `agent.run_budget_seconds` : vide = éteint ; en secondes. */
  budget: string;
  /** `agent.budget_warning_ratio` : vide = éteint ; une part, de 0 à 1 (0.75). */
  alerte: string;
};
/** Les trois compteurs d'un seuil : échecs identiques, même outil qui échoue, même appel sans progrès. */
export type SeuilsGardeFous = { erreur: string; memeOutil: string; sansProgres: string };
export type GardeFous = {
  /** `warnings_enabled` : l'avertissement dans le fil (toujours allumé au repos). */
  avertissements: boolean;
  /** `hard_stop_enabled` : l'arrêt ferme dans une conversation (éteint au repos : cli, tui, bureau, acp). */
  arret: boolean;
  /** `non_interactive_hard_stop_enabled` : l'arrêt ferme sans personne pour répondre (gateway, cron). */
  arretSansPersonne: boolean;
  /** `warn_after` : 2, 3, 2. */
  avertirApres: SeuilsGardeFous;
  /** `hard_stop_after` : 5, 8, 5. */
  arreterApres: SeuilsGardeFous;
  /** `loop_caps` : `max_web_searches` 50, `max_subagents` 50 (0 = illimité). */
  plafonds: { recherches: string; sousAgents: string };
};
export type SortieOutils = {
  /** `tool_output.max_bytes` : 50 000 (la tête et la queue d'un résultat plus long sont gardées). */
  taille: string;
  /** `tool_output.max_lines` : 2 000 (le plus qu'une lecture demande). */
  lignes: string;
  /** `tool_output.max_line_length` : 2 000. */
  largeurLigne: string;
  /** `file_read_max_chars` : 100 000. */
  lecture: string;
};
export type FichiersContexte = {
  /** `context_file_max_chars` : vide = Auto (la fenêtre du modèle : 20 000 à 500 000). */
  plafond: string;
  /** `context_file_read_timeout` : 5 secondes. */
  delai: string;
};
export type Worktrees = {
  /** `worktrees.archive_dirty` : archiver un arbre sale ou non poussé au lieu de le jeter. */
  archiver: boolean;
  /** `archive_max_file_mb` : 50. */
  limite: string;
  /** `archive_retention_days` : 30 jours (0 = gardés). */
  retention: string;
  /** `max_total_gb` : 0 = éteint. */
  budget: string;
  /** `install_state_retention_days` : 14 jours (0 = jamais). */
  etat: string;
};
export type Limites = {
  agent: LimitesAgent;
  gardeFous: GardeFous;
  sortie: SortieOutils;
  contexte: FichiersContexte;
  worktrees: Worktrees;
};

/** « Privacy » : vie privée et télémétrie du moteur (`config_defaults`) :
 *  `privacy.redact_pii`, `security.redact_phone_numbers`,
 *  `telemetry.shared_metrics.enabled` et `.send`, `monitoring.gateway_health_export.enabled`,
 *  `monitoring.export.otlp.enabled` et `.endpoint`, `security.allow_private_urls`. */
export type DonneesPerso = {
  /** `privacy.redact_pii` : hache identifiants et numéros dans le contexte envoyé au modèle
   *  (plateformes de messagerie seulement) ; relu à chaque message. */
  idsMasques: boolean;
  /** `security.redact_phone_numbers` : les numéros restent masqués dans les réponses (allumé au repos). */
  numerosMasques: boolean;
};
export type MetriquesUsage = {
  /** `telemetry.shared_metrics.enabled` : les compteurs restent sur cette machine. */
  collecter: boolean;
  /** `telemetry.shared_metrics.send` : envoi quotidien à Nous ; faux dès que collecter est faux. */
  envoyer: boolean;
};
export type Supervision = {
  /** `monitoring.gateway_health_export.enabled` : santé du service et diagnostics expurgés. */
  sante: boolean;
  /** `monitoring.export.otlp.enabled` : l'export OTLP ; attend un point de collecte. */
  otlp: boolean;
  /** `monitoring.export.otlp.endpoint` : l'adresse du collecteur. */
  point: string;
};
export type ViePrivee = {
  donnees: DonneesPerso;
  metriques: MetriquesUsage;
  supervision: Supervision;
  /** `security.allow_private_urls` : les adresses privées (192.168.x, 10.x, localhost). */
  reseauLocal: boolean;
};

/** « Checkpoints » : les copies de repli que le moteur prend avant d'écrire un fichier ou de
 *  lancer une commande destructrice (`checkpoints` : `enabled`, `max_snapshots`,
 *  `max_total_size_mb`, `max_file_size_mb`, `auto_prune`, `retention_days`,
 *  `min_interval_hours`). Un texte vide dit le défaut du moteur. */
export type PointsDeRetour = {
  /** `checkpoints.enabled` : éteint au repos ; une copie par dossier et par tour au plus. */
  actif: boolean;
  /** `max_snapshots` : 20 copies par dossier. */
  maxParDossier: string;
  /** `max_total_size_mb` : 500 Mo pour tout le magasin ; 0 = pas de plafond. */
  tailleTotale: string;
  /** `max_file_size_mb` : les fichiers plus gros (Mo) ne sont pas copiés ; 0 = aucun filtre. */
  tailleFichier: string;
  /** `auto_prune` : le balayage de fond supprime les copies expirées (allumé au repos). */
  nettoyer: boolean;
  /** `retention_days` : 7 jours. */
  retention: string;
  /** `min_interval_hours` : 24 heures entre deux balayages. */
  intervalle: string;
};

/** Les réglages des tâches planifiées (`cron` : `catch_up_missed`, `preflight`,
 *  `allow_agent_scheduling`, `max_parallel_jobs`), relus au tick suivant. */
export type ReglagesTaches = {
  /** `cron.catch_up_missed` : un run manqué pendant que Hermes était éteint rattrape une fois (allumé). */
  rattraper: boolean;
  /** `cron.preflight` : clé du modèle, skills et livraison vérifiées avant de lancer (allumé). */
  preflight: boolean;
  /** `cron.allow_agent_scheduling` : un run planifié peut créer des tâches (éteint au repos). */
  planifier: boolean;
  /** `cron.max_parallel_jobs` : vide = pas de plafond. */
  parallele: string;
};

/** Une commande rapide (`quick_commands`) : `/nom` qu'une coquille ou un alias vers une autre
 *  commande sert, sans appeler le modèle. */
export type CommandeRapide =
  | { nom: string; type: "exec"; command: string }
  | { nom: string; type: "alias"; target: string };

export type Versions = { installee: string; precedente: string | null };
/** La mise à jour du moteur : au repos (une version publiée ou non), ou son fil en cours —
 *  mise à jour ou retour arrière ; le fil joue, puis rend la main. */
export type MajMoteur = "repos" | "miseAJour" | "retour";

export type EtatHermes = {
  /** « Custom instructions » : le texte du pli, enregistré à la session suivante. */
  instructions: string;
  /** « Memory » : le texte du pli. */
  memoire: string;
  /** « Automatic compression » : éteint, le seuil dessous est inerte. */
  compression: boolean;
  /** SOUL.md enregistré : le texte d'origine tant que rien n'est personnalisé. */
  personnalite: string;
  /** « Tool access » : les groupes d'outils activés — la liste que le moteur enregistre et relit à chaque nouvelle conversation. */
  outils: string[];
  web: RechercheWeb;
  terminal: Terminal;
  limites: Limites;
  viePrivee: ViePrivee;
  regles: Regles;
  taches: Tache[];
  reglagesTaches: ReglagesTaches;
  pointsDeRetour: PointsDeRetour;
  commandes: CommandeRapide[];
  objectif: Objectif | null;
  rappels: Rappel[];
  profils: Profil[];
  sessionsImportees: number;
  adresse: string;
  versions: Versions;
  majMoteur: MajMoteur;
  /** La dernière vérification, comme la vraie carte la dit (« checked today at 09:37 ») ; null avant toute vérification. */
  verifieeLe: string | null;
};

/** Ce qu'un geste écrit : une part de l'état (un groupe s'écrit entier). */
export type MajHermes = Partial<EtatHermes>;

export const ADRESSE_MOTEUR = "127.0.0.1:9140";
/** Les versions réelles du moteur, lues le 23/12/2026 : `hermes --version` sur cette machine
 *  (0.23.6, du 23/09) et la dernière release publiée sur GitHub (1.0.8, du 19/12). */
export const VERSION_INSTALLEE = "0.23.6";
export const VERSION_PUBLIEE = "1.0.8";
export const VERSION_APP = "1.4.2";
const HEURE_VERIF_MISE_A_JOUR = "checked today at 09:37";
const HEURE_VERIF_RETOUR = "checked today at 09:45";
export const IMAGE_DOCKER = "nousresearch/hermes-sandbox:desktop";
export const REGLES_VIDES: Regles = { permis: [], refuses: [], sites: [], masques: true };

/** Les limites au repos : les défauts du moteur (`hermes_cli/config_defaults.py`, lus le 25/12). */
export const LIMITES_PAR_DEFAUT: Limites = {
  agent: { tours: "", budget: "", alerte: "" },
  gardeFous: {
    avertissements: true,
    arret: false,
    arretSansPersonne: true,
    avertirApres: { erreur: "2", memeOutil: "3", sansProgres: "2" },
    arreterApres: { erreur: "5", memeOutil: "8", sansProgres: "5" },
    plafonds: { recherches: "50", sousAgents: "50" },
  },
  sortie: { taille: "50000", lignes: "2000", largeurLigne: "2000", lecture: "100000" },
  contexte: { plafond: "", delai: "5.0" },
  worktrees: { archiver: true, limite: "50", retention: "30", budget: "0", etat: "14" },
};

/** La vie privée au repos : les défauts du moteur (`hermes_cli/config_defaults.py`, lus le 25/12).
 *  Rien ne sort de la machine ; seuls les numéros de téléphone sont masqués d'origine. */
export const VIE_PRIVEE_PAR_DEFAUT: ViePrivee = {
  donnees: { idsMasques: false, numerosMasques: true },
  metriques: { collecter: false, envoyer: false },
  supervision: { sante: false, otlp: false, point: "" },
  reseauLocal: false,
};

/** Les copies de repli au repos (`hermes_cli/config_defaults.py`, lues le 25/12) : éteintes. */
export const POINTS_DE_RETOUR_PAR_DEFAUT: PointsDeRetour = {
  actif: false,
  maxParDossier: "20",
  tailleTotale: "500",
  tailleFichier: "10",
  nettoyer: true,
  retention: "7",
  intervalle: "24",
};

/** Les réglages des tâches au repos : un run manqué rattrape une fois, la vérification d'avant
 *  run est allumée, un run ne peut pas créer de tâches, pas de plafond de parallélisme. */
export const REGLAGES_TACHES_PAR_DEFAUT: ReglagesTaches = {
  rattraper: true,
  preflight: true,
  planifier: false,
  parallele: "",
};

/** L'historique des étapes du moteur (`agent:journal`) : des exemples d'aperçu. */
export const ETAPES = [
  { heure: "14:02", libelle: "Update", version: "v0.21.0" },
  { heure: "14:01", libelle: "Check", version: "" },
  { heure: "13:40", libelle: "Update", version: "v0.20.0" },
];

/** Le texte d'origine de SOUL.md : l'identité par défaut du moteur (`default_soul.py`). */
export const SOUL_PAR_DEFAUT = `You are Hermes Agent, built by Nous Research. Be direct: match the length of your reply to the weight of the ask — a one-line question gets a one-line answer, and finished work gets a short report of what changed, what's verified, and what's left, never a replay of the process. No filler ("Great question," "I'd be happy to"), no restating the request back, no re-summarizing what you already said, no narrating tool calls the user can see. Plain claims over adjectives; when unsure, say so plainly. Agree because it's right, not because the user said it. Depth is earned — give it when the user asks for detail, teaches, or the stakes demand it, not by default.`;

/** La borne de la zone : celle de « Custom instructions » ; le moteur n'en fixe pas pour SOUL.md. */
export const SOUL_MAX = 12000;

/** L'état au repos d'une installation neuve : ce que les portes annoncent avant tout geste. */
export const ETAT_HERMES_VIDE: EtatHermes = {
  instructions: "",
  memoire: "",
  compression: true,
  personnalite: SOUL_PAR_DEFAUT,
  outils: [...OUTILS_ACTIFS_PAR_DEFAUT],
  web: { active: true, lirePages: true },
  terminal: { actif: true, lieu: "Local", image: IMAGE_DOCKER, hote: "", delai: "3 min" },
  limites: LIMITES_PAR_DEFAUT,
  viePrivee: VIE_PRIVEE_PAR_DEFAUT,
  regles: REGLES_VIDES,
  taches: [],
  reglagesTaches: REGLAGES_TACHES_PAR_DEFAUT,
  pointsDeRetour: POINTS_DE_RETOUR_PAR_DEFAUT,
  commandes: [],
  objectif: null,
  rappels: [],
  profils: [{ nom: "default", actif: true }],
  sessionsImportees: 0,
  adresse: ADRESSE_MOTEUR,
  versions: { installee: VERSION_INSTALLEE, precedente: null },
  majMoteur: "repos",
  verifieeLe: null,
};

const nombre = (n: number) => n.toLocaleString("en-US");
const pluriel = (n: number, mot: string) => `${nombre(n)} ${n === 1 ? mot : `${mot}s`}`;
const joindre = (parts: string[]) => parts.filter(Boolean).join(" · ");

// ── Ce que les portes et les blocs annoncent : déduit de l'état ──────────────────

export function annonceTaches(taches: Tache[]): string {
  if (taches.length === 0) return "None";
  const enPause = taches.filter((t) => !t.actif).length;
  return enPause === 0 ? pluriel(taches.length, "job") : `${pluriel(taches.length - enPause, "job")} · ${nombre(enPause)} paused`;
}

/** Le pli « Quick commands » : le nombre de commandes, ou le mot du vide. */
export function annonceCommandes(commandes: CommandeRapide[]): string {
  return commandes.length === 0 ? "None" : pluriel(commandes.length, "command");
}

/** La porte « Checkpoints » : éteints au repos. */
export function annoncePointsDeRetour(p: PointsDeRetour): string {
  return p.actif ? "On" : "Off";
}

export function annonceObjectifs(objectif: Objectif | null, rappels: Rappel[]): string {
  const parts = joindre([objectif ? "1 goal" : "", rappels.length ? pluriel(rappels.length, "reminder") : ""]);
  return parts || "None in this conversation";
}

/** Le pli Automation : ce qui tourne tout seul, tâches et rappels (l'objectif est dit par sa porte). */
export function annonceAutomation(taches: Tache[], rappels: Rappel[]): string {
  const parts = joindre([taches.length ? pluriel(taches.length, "job") : "", rappels.length ? pluriel(rappels.length, "reminder") : ""]);
  return parts || "None scheduled";
}

/** La génération d'images n'a pas de clé dans l'aperçu : elle ne compte pas comme éteinte. */
export function annonceCapacites(h: EtatHermes): string {
  const allumees = [h.web.active, h.outils.includes("vision"), h.outils.includes("browser"), h.terminal.actif].filter(Boolean).length;
  return `${nombre(allumees)} on · 1 key missing`;
}

export function annonceWeb(w: RechercheWeb): string {
  if (!w.active) return "Off";
  return w.lirePages ? "Search & read pages" : "Search only";
}

/** La porte « Tool access » : les groupes allumés et éteints de l'écran (ceux d'une autre surface ne comptent pas). */
export function annonceAccesOutils(outils: string[]): string {
  const allumes = GROUPES_OUTILS.filter((g) => outils.includes(g.id)).length;
  return `${nombre(allumes)} on · ${nombre(GROUPES_OUTILS.length - allumes)} off`;
}

/** L'état d'un groupe d'outils, comme la ligne du pli Capabilities le dit. */
export function annonceOutil(outils: string[], id: string): string {
  return outils.includes(id) ? "On" : "Off";
}

export function annonceTerminal(t: Terminal): string {
  return t.actif ? t.lieu : "Off";
}

/** Un compte d'écran : « 50,000 chars », « 30 days » — ou le mot du vide. */
function compte(v: string, mot: string, vide: string): string {
  const t = v.trim();
  if (!t) return vide;
  const n = Number(t);
  return `${Number.isFinite(n) ? nombre(n) : t} ${mot}`;
}

export function annonceLimitesAgent(a: LimitesAgent): string {
  const t = a.tours.trim();
  return t ? `${t} ${t === "1" ? "turn" : "turns"}` : "No cap";
}

/** Le pli « Loop guardrails » : l'arrêt ferme l'emporte sur l'avertissement seul. */
export function annonceGardeFous(g: GardeFous): string {
  if (g.arret) return "Hard stop on";
  return g.avertissements ? "Warn only" : "Off";
}

export function annonceSortie(s: SortieOutils): string {
  return compte(s.taille, "chars", "Off");
}

/** Le plafond des fichiers de contexte : vide = l'échelle du moteur, sur la fenêtre du modèle. */
export function annonceContexte(c: FichiersContexte): string {
  return c.plafond.trim() ? compte(c.plafond, "chars", "Auto") : "Auto";
}

/** La durée de garde des worktrees archivés : 0 (ou vide) = gardés pour toujours. */
export function annonceWorktrees(w: Worktrees): string {
  const t = w.retention.trim();
  return !t || t === "0" ? "Kept" : compte(t, "days", "Kept");
}

/** Le pli « Limits » : le plafond de tours, puis l'humeur des garde-fous. */
export function annonceLimites(l: Limites): string {
  return `${annonceLimitesAgent(l.agent)} · ${annonceGardeFous(l.gardeFous).toLowerCase()}`;
}

/** La porte « Personal data » : numéros masqués au repos, identifiants cachés après le geste. */
export function annonceDonneesPerso(d: DonneesPerso): string {
  return joindre([d.idsMasques ? "IDs hidden" : "", d.numerosMasques ? "" : "Phone numbers shown"]) || "Phone numbers masked";
}

/** La porte « Usage metrics » : rien ne part sans les deux interrupteurs. */
export function annonceMetriques(m: MetriquesUsage): string {
  if (!m.collecter) return "Off";
  return m.envoyer ? "Sending to Nous" : "Collected locally";
}

/** La porte « Monitoring » : l'export ne part qu'avec la santé, OTLP et un point de collecte. */
export function annonceSupervision(s: Supervision): string {
  return s.sante && s.otlp && s.point.trim() ? "Sending" : "Off";
}

/** La porte « Local network » : les adresses privées sont bloquées au repos. */
export function annonceReseauLocal(actif: boolean): string {
  return actif ? "Allowed" : "Blocked";
}

/** Le pli « Privacy » : au repos rien ne sort de la machine ; chaque geste s'y lit. */
export function annonceViePrivee(v: ViePrivee): string {
  const metriques = annonceMetriques(v.metriques);
  return (
    joindre([
      v.donnees.idsMasques ? "IDs hidden" : "",
      v.donnees.numerosMasques ? "" : "Phone numbers shown",
      metriques === "Off" ? "" : metriques,
      annonceSupervision(v.supervision) === "Off" ? "" : "Monitoring on",
      v.reseauLocal ? "Local network open" : "",
    ]) || "None shared"
  );
}

export function annonceRegles(r: Regles): string {
  const n = r.permis.length + r.refuses.length + r.sites.length;
  const base = n === 0 ? "None set" : pluriel(n, "rule");
  return r.masques ? base : `${base} · secrets shown`;
}

export function annoncePersonnalite(texte: string): string {
  return texte === SOUL_PAR_DEFAUT ? "Default" : "Custom";
}

export function annonceInstructions(texte: string): string {
  return texte.trim() ? "Custom" : "Default";
}

const memoireMots = (texte: string) => (texte.trim() ? "Memory set" : "None saved");
const compressionMots = (compression: boolean, seuil: number) =>
  compression ? `Compression ${seuil}%` : "Compression off";

/** La valeur du pli « Memory & context » : la mémoire, puis les trois lignes du pli
 *  (apprentissage, compression et son seuil) pour couvrir tout ce qu'il règle. */
export function annonceMemoire(texte: string, apprentissage: boolean, compression: boolean, seuil: number): string {
  return joindre([memoireMots(texte), apprentissage ? "Learning on" : "Learning off", compressionMots(compression, seuil)]);
}

export function annonceProfilActif(profils: Profil[]): string {
  return profils.find((p) => p.actif)?.nom ?? "default";
}

/** Les sessions des autres agents : trouvées sur la machine (exemples), importées par le geste. */
export function annonceImport(importees: number): string {
  return importees > 0 ? `${pluriel(importees, "session")} imported` : "1 session found";
}

export function annonceMiseAJour(v: Versions): string {
  return v.installee === VERSION_PUBLIEE ? "Up to date" : "Update available";
}

/** La porte « Engine update » : le fil en cours d'abord (« Updating… », « Rolling back… »), sinon ce que
 *  les versions dissent. */
const FIL_EN_COURS: Record<MajMoteur, string | null> = { repos: null, miseAJour: "Updating…", retour: "Rolling back…" };
export function annonceMoteur(e: Pick<EtatHermes, "versions" | "majMoteur">): string {
  return FIL_EN_COURS[e.majMoteur] ?? annonceMiseAJour(e.versions);
}

/** « Check again » : la vérification est notée une minute après la précédente (09:21 avant toute mise à jour),
 *  comme la vraie carte lit son `checkedAt` — l'horloge de l'aperçu ne recule pas. */
export const avecVerification = (e: EtatHermes): MajHermes => {
  const [h, m] = (e.verifieeLe ?? "checked today at 09:20").slice(-5).split(":").map(Number);
  const totale = h * 60 + m + 1;
  return { verifieeLe: `checked today at ${String(Math.floor(totale / 60)).padStart(2, "0")}:${String(totale % 60).padStart(2, "0")}` };
};

/** La fin du fil « Update Hermes » : la version publiée est installée, l'ancienne est en réserve. */
export const avecMoteurInstalle = (e: EtatHermes): MajHermes => ({
  versions: { installee: VERSION_PUBLIEE, precedente: e.versions.installee },
  majMoteur: "repos",
  verifieeLe: HEURE_VERIF_MISE_A_JOUR,
});

/** La fin du fil « roll back » : la version de réserve revient, l'autre prend sa place. */
export const avecRetourMoteur = (e: EtatHermes): MajHermes => ({
  versions: { installee: e.versions.precedente ?? e.versions.installee, precedente: e.versions.installee },
  majMoteur: "repos",
  verifieeLe: HEURE_VERIF_RETOUR,
});
/** Le point du rail d'Hermes (retouche du 26/12) : la mise à jour du moteur qui attend un geste —
 *  « Update available » au repos, comme la ligne du pli ; ni le fil en cours, ni « Up to date ». */
export const alarmeHermes = (e: EtatHermes): boolean =>
  e.majMoteur === "repos" && e.versions.installee !== VERSION_PUBLIEE;

export function annonceExperts(modifies: number): string {
  return modifies === 0 ? "Default" : `${pluriel(modifies, "setting")} changed`;
}

export function annonceSubagents(parallele: number): string {
  return `Up to ${nombre(parallele)} in parallel`;
}

/** Le message prêt à copier pour décrire un problème : ce que l'écran Engine steps montre. */
export function messageDiagnostic(e: EtatHermes): string {
  const etapes = ETAPES.map((l) => `${l.heure} ${l.libelle.toLowerCase()}${l.version ? ` to ${l.version}` : ""} — OK`).join(" · ");
  return `Hermes Web ${VERSION_APP} · Engine ${e.versions.installee} · gateway ${e.adresse}\nSteps: ${etapes}.`;
}

// ── Ce que les gestes écrivent : la part d'état d'un groupe ─────────────────────

/** Un interrupteur de « Tool access » : le groupe entre dans la liste activée du moteur ou la quitte. */
export function avecOutil(h: EtatHermes, id: string, actif: boolean): MajHermes {
  return { outils: actif ? [...h.outils, id] : h.outils.filter((x) => x !== id) };
}

export function avecWeb(h: EtatHermes, maj: Partial<RechercheWeb>): MajHermes {
  return { web: { ...h.web, ...maj } };
}

export function avecTerminal(h: EtatHermes, maj: Partial<Terminal>): MajHermes {
  return { terminal: { ...h.terminal, ...maj } };
}

/** Un écran de « Limits » écrit son groupe entier (agent, garde-fous, sortie, contexte, worktrees). */
export function avecLimites(h: EtatHermes, maj: Partial<Limites>): MajHermes {
  return { limites: { ...h.limites, ...maj } };
}

/** Un écran de « Privacy » écrit son groupe entier (données, métriques, supervision, réseau). */
export function avecViePrivee(h: EtatHermes, maj: Partial<ViePrivee>): MajHermes {
  return { viePrivee: { ...h.viePrivee, ...maj } };
}

/** Un écran de « Checkpoints » écrit son groupe entier. */
export function avecPointsDeRetour(h: EtatHermes, maj: Partial<PointsDeRetour>): MajHermes {
  return { pointsDeRetour: { ...h.pointsDeRetour, ...maj } };
}

/** Un geste de « Scheduled jobs » écrit ses réglages entiers. */
export function avecReglagesTaches(h: EtatHermes, maj: Partial<ReglagesTaches>): MajHermes {
  return { reglagesTaches: { ...h.reglagesTaches, ...maj } };
}

export type ListeDeRegles = "permis" | "refuses" | "sites";

export function avecListe(r: Regles, cle: ListeDeRegles, liste: string[]): Regles {
  return cle === "permis" ? { ...r, permis: liste } : cle === "refuses" ? { ...r, refuses: liste } : { ...r, sites: liste };
}

export function avecRegles(r: Regles, maj: Partial<Regles>): MajHermes {
  return { regles: { ...r, ...maj } };
}

export function retireRegle(liste: string[], valeur: string): string[] {
  return liste.filter((x) => x !== valeur);
}

export function basculeProfil(profils: Profil[], nom: string): Profil[] {
  return profils.map((p) => ({ ...p, actif: p.nom === nom }));
}
