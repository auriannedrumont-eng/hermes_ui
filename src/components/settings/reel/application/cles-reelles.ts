// Les clés réelles des six entrées de l'application (lot 3, docs/parametres-appariement/06
// §3.3) : ce que chaque ligne de l'aperçu retient dans l'état plat. Trois familles — les clés du
// registre client (src/lib/settings.ts), les clés serveur lues et écrites par settings:get/set
// (handlers/settings-system.ts), et les sous-clés d'un JSON du registre (modèles par mode, voix,
// favoris), résolues par l'état à la volée. Les clés de vue (tri de l'écran des documents, nom
// saisi d'un preset) n'ont aucune porte : l'état les garde, rien ne s'écrit.
import { getSettingDef } from "@/lib/settings";
import type { ConversationMode } from "@/lib/chat-types";
import { DEFAULT_PROMPTS, MODE_PROMPT_KEYS, VOICE_CHARS_DEFAULT, modeDef } from "@/lib/modes";
import type { OptionChoix, Valeur } from "@/app/parametres-apercu/donnees-types";

export const K = {
  dossier: "hermes.conversations.defaultProject",
  modeDefaut: "hermes.modes.defaultMode",
  triProjets: "fork.projects.sort",
  favoris: "hermes.models.favorites",
  modeles: "hermes.modes.models",
  voix: "hermes.modes.voices",
  tours: "hermes.modes.debateRounds",
  longueurVoix: "hermes.modes.voiceChars",
  membres: "hermes.modes.councilMembers",
  reprises: "hermes.modes.autoRetries",
  debatPrealable: "hermes.modes.autoDebate",
  consignes: "hermes.modes.prompts",
  presetApplique: "hermes.profiles.applied",
  presets: "hermes.profiles",
  theme: "theme",
  raisonnement: "fork.ui.showReasoning",
  etapes: "hermes.modes.showFlow",
  modelesEtapes: "hermes.modes.showModels",
  jauge: "fork.context.gauge",
  largeurColonne: "fork.ui.sidebar.width",
  colonneCachee: "fork.sidebar.hidden",
  son: "fork.notify.sound",
  flash: "fork.notify.flash",
} as const;

/** Les clés de vue : ce que l'écran retient, sans porte — rien à écrire, rien à relire. */
export const VUE = {
  triDocuments: "donnees:documents:tri",
  typeDocuments: "donnees:documents:type",
  rechercheDocuments: "donnees:documents:recherche",
  nomPreset: "presets:nouveau:nom",
  /**
   * Clé de vue de l'écran « Favorite models » : déplier le catalogue entier (les six premiers
   * modèles sont montrés d'abord, comme les six rangées de l'aperçu). Rien ne s'écrit.
   */
  favorisTout: "conversations:modeles-favoris:tous",
} as const;

/** Les ids de l'aperçu : les plis de Conversations et de Data & Privacy, leurs écrans. */
export const ID = {
  dossierDeTravail: "conversations:dossier-de-travail",
  nouvellesConversations: "conversations:nouvelles-conversations",
  modelesEtPrompts: "conversations:modeles-et-prompts",
  favoris: "conversations:modeles-favoris",
  presets: "conversations:presets",
  presetNouveau: "conversations:presets:nouveau",
  vosDonnees: "donnees:vos-donnees",
  documents: "donnees:documents",
} as const;

/** « Main model » : nul chez le moteur et dans les JSON ; l'état retient ce mot — un menu n'a
 *  jamais de valeur vide, et «aucun modèle» se dit. */
export const MAIN = "main";
export const LIBELLE_MAIN = "Main model";

/** « No folder » : le dossier par défaut vide. Un menu n'a jamais de valeur vide — l'état retient
 *  ce mot pour «aucun dossier» et l'état réel garde la chaîne vide. */
export const AUCUN_DOSSIER = "aucun-dossier";
export const LIBELLE_AUCUN_DOSSIER = "No folder";

export const cleModeleDuMode = (mode: ConversationMode) => `${K.modeles}:${mode}`;
export const cleVoix = (mode: ConversationMode, voix: string) => `${K.voix}:${mode}.${voix}`;
export const cleFavori = (id: string) => `${K.favoris}:${id}`;
export const cleConsigne = (sousCle: string) => `${K.consignes}:${sousCle}`;
export const idFichePreset = (id: string) => `${ID.presets}:${id}`;

/** Une sous-clé d'un JSON du registre : sa racine et son chemin — ou rien pour une clé entière. */
export type SousCle = { racine: string; mode?: string; membre: string };
export function sousCleDe(cle: string): SousCle | null {
  if (cle.startsWith(`${K.modeles}:`)) return { racine: K.modeles, membre: cle.slice(K.modeles.length + 1) };
  if (cle.startsWith(`${K.voix}:`)) {
    const reste = cle.slice(K.voix.length + 1);
    const point = reste.indexOf(".");
    return point > 0 ? { racine: K.voix, mode: reste.slice(0, point), membre: reste.slice(point + 1) } : null;
  }
  if (cle.startsWith(`${K.favoris}:`)) return { racine: K.favoris, membre: cle.slice(K.favoris.length + 1) };
  return null;
}

// ── Les JSON du registre, lus et réécrits clé par clé ────────────────────

export function lireJson(brut: unknown): Record<string, unknown> | null {
  if (typeof brut !== "string" || !brut) return null;
  try {
    const lu: unknown = JSON.parse(brut);
    return lu && typeof lu === "object" && !Array.isArray(lu) ? (lu as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Le modèle d'un mode (chat, plan, code) : l'id, ou « Main model » quand le registre ne le dit pas. */
export function lireModeleDuMode(brut: unknown, mode: ConversationMode): string {
  const id = lireJson(brut)?.[mode];
  return typeof id === "string" && id ? id : MAIN;
}

export function ecrireModeleDuMode(brut: unknown, mode: ConversationMode, id: string): string {
  return JSON.stringify({ ...(lireJson(brut) ?? {}), [mode]: id === MAIN ? null : id });
}

/** Le modèle d'une voix (les conseillers du débat, les membres du conseil, les étapes d'Auto, les
 *  deux colonnes de Compare) : l'id, ou « Main model ». */
export function lireVoix(brut: unknown, mode: string, voix: string): string {
  const duMode = lireJson(brut)?.[mode];
  const id = duMode && typeof duMode === "object" ? (duMode as Record<string, unknown>)[voix] : undefined;
  return typeof id === "string" && id ? id : MAIN;
}

export function ecrireVoix(brut: unknown, mode: string, voix: string, id: string): string {
  const racine = lireJson(brut) ?? {};
  const duMode = racine[mode] && typeof racine[mode] === "object" ? (racine[mode] as Record<string, unknown>) : {};
  return JSON.stringify({ ...racine, [mode]: { ...duMode, [voix]: id === MAIN ? null : id } });
}

export function lireFavoris(brut: unknown): string[] {
  if (typeof brut !== "string" || !brut) return [];
  try {
    const lu: unknown = JSON.parse(brut);
    return Array.isArray(lu) ? lu.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function ecrireFavoris(brut: unknown, id: string, present: boolean): string {
  const ids = lireFavoris(brut);
  return JSON.stringify(present ? [...new Set([...ids, id])] : ids.filter((x) => x !== id));
}

// ── Les origines : ce que « Restore » rend — lu, jamais écrit ────────────

/** L'origine d'une clé du registre : son défaut (`default`). Absent (défaut nul) : pas d'origine
 *  lisible — la ligne ne portera ni point ni « Restore ». */
export function origineDuRegistre(cle: string): Valeur | undefined {
  const defaut = getSettingDef(cle)?.default;
  if (defaut === null || defaut === undefined) return undefined;
  if (typeof defaut === "string" || typeof defaut === "number" || typeof defaut === "boolean") return defaut;
  return undefined;
}

export const ORIGINE = {
  dossier: "",
  longueurVoix: VOICE_CHARS_DEFAULT,
  // Le fournisseur de thème pose defaultTheme="dark" (src/app/layout.tsx).
  theme: "Dark",
  // Le registre (src/lib/settings.ts) : hermes.modes.defaultMode → "chat".
  modeDefaut: "chat",
  modele: MAIN,
  voix: MAIN,
  favori: false,
  consigne: (sousCle: string) => DEFAULT_PROMPTS[sousCle] ?? "",
} as const;

/** Les 13 consignes, par sous-clé (`chat.main`, `debate.conseiller`…) : l'ordre de lib/modes.ts. */
export const CONSIGNES = MODE_PROMPT_KEYS;

// ── Les libellés à l'écran des valeurs brutes ────────────────────────────

export const LIBELLE_MODE: Record<ConversationMode, string> = {
  chat: modeDef("chat").label,
  plan: modeDef("plan").label,
  code: modeDef("code").label,
  compare: modeDef("compare").label,
  debate: modeDef("debate").label,
  council: modeDef("council").label,
  auto: modeDef("auto").label,
};

/** Le tri des conversations (fork.projects.sort) : le registre garde l'id, l'écran dit le mot. */
export const LIBELLE_TRI_PROJETS: Record<string, string> = { updated: "Recent", created: "Created", title: "Name" };

/** Le tri des versions dans l'écran des documents (une clé de vue). */
export const LIBELLE_TRI_DOCUMENTS: Record<string, string> = { taille: "Size", date: "Date", nom: "Name" };

/** Les options d'un menu de tri : les `{ valeur, libellé }` du modèle, dans l'ordre du registre. */
export const optionsDeTri = (libelles: Record<string, string>, ordre: string[]): OptionChoix[] =>
  ordre.map((valeur) => ({ valeur, libelle: libelles[valeur] }));

/** Les tailles en anglais, comme l'interface (la page réelle dit encore « Ko »/« Mo » par
 *  formatArtifactBytes, partagé avec le chat — hors périmètre). */
export const octets = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1).replace(/\.0$/, "")} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

export const plural = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;
