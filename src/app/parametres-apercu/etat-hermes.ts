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
  regles: Regles;
  taches: Tache[];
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
  regles: REGLES_VIDES,
  taches: [],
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

export function annonceObjectifs(objectif: Objectif | null, rappels: Rappel[]): string {
  const parts = joindre([objectif ? "1 goal" : "", rappels.length ? pluriel(rappels.length, "reminder") : ""]);
  return parts || "None in this conversation";
}

/** Le pli Automation : ce qui tourne tout seul, tâches et rappels (l'objectif est dit par sa porte). */
export function annonceAutomation(taches: Tache[], rappels: Rappel[]): string {
  const parts = joindre([taches.length ? pluriel(taches.length, "job") : "", rappels.length ? pluriel(rappels.length, "reminder") : ""]);
  return parts || "Nothing scheduled";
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

export function annonceRegles(r: Regles): string {
  const n = r.permis.length + r.refuses.length + r.sites.length;
  const base = n === 0 ? "No rules" : pluriel(n, "rule");
  return r.masques ? base : `${base} · secrets shown`;
}

export function annoncePersonnalite(texte: string): string {
  return texte === SOUL_PAR_DEFAUT ? "Default" : "Custom";
}

export function annonceInstructions(texte: string): string {
  return texte.trim() ? "Custom" : "Default";
}

export function annonceMemoire(texte: string): string {
  return texte.trim() ? "Memory set" : "Memory empty";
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
