// Modes du compositeur (F-30) — miroir d'affichage du référentiel service
// (mini-services/hermes-chat/modes.ts fait foi). Sept modes : le sélecteur
// de la zone de message, le panneau « qui travaille » et la section
// Paramètres « Modes de chat » rendent ces données.
// Toute valeur inconnue retombe sur « chat » (resolveMode), comme au service.
import {
  Code2,
  Columns2,
  MessagesSquare,
  ScrollText,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

// ── Identifiants et bornes (miroir du service — revalidées à l'envoi) ───

export type ConversationMode =
  | "chat"
  | "plan"
  | "code"
  | "compare"
  | "debate"
  | "council"
  | "auto";

export const CONVERSATION_MODES: ConversationMode[] = [
  "chat",
  "plan",
  "code",
  "compare",
  "debate",
  "council",
  "auto",
];

export function resolveMode(value: unknown): ConversationMode {
  return CONVERSATION_MODES.includes(value as ConversationMode)
    ? (value as ConversationMode)
    : "chat";
}

export const DEBATE_ROUNDS_MIN = 3;
export const DEBATE_ROUNDS_MAX = 10;
export const COUNCIL_MEMBERS_MIN = 2;
export const COUNCIL_MEMBERS_MAX = 5;
export const AUTO_RETRIES_MIN = 0;
export const AUTO_RETRIES_MAX = 3;
export const MAX_MODE_PROMPT_CHARS = 4_000;

export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

// ── Config par conversation (miroir conversations.mode_config) ─────────

export interface ModeConfig {
  /** Débat : tours par conversation (3–10). */
  rounds?: number;
  /** Conseil : membres par conversation (2–5). */
  members?: number;
  /** Auto : reprises après échec (0–3). */
  retries?: number;
  /** Auto : débat préalable de cadrage (désactivable pour les tâches évidentes). */
  autoDebate?: boolean;
  /** Débat : les voix d'un MÊME tour partent ensemble (voient les tours
   *  précédents, pas celles de leur tour) — ~3× plus rapide, activé par
   *  défaut (F-57). */
  debateParallel?: boolean;
  /** Modèle par voix — null/absent = modèle de la conversation. */
  voices?: Record<string, Record<string, string | null>>;
  /** Fournisseur de la LIGNE choisie pour le modèle d'une voix (slug moteur,
   *  même forme que `voices`) — deux surfaces peuvent servir le même id. */
  voiceProviders?: Record<string, Record<string, string | null>>;
  /** Modèle par mode (chat/plan/code — modes sans voix) : remplace le modèle
   *  de la conversation quand le mode est actif. Peut être un modèle du moteur
   *  OU un chat IA web (webchat:<site> — une entrée par site). null/absent =
   *  modèle du fil. */
  model?: Record<string, string | null>;
  /** Fournisseur de la ligne choisie pour le modèle du mode. */
  modelProviders?: Record<string, string | null>;
}

/** Ramène un id de chat IA web au format fusionné (webchat:<site>) — l'ancien
 *  webchat:<site>:<mode> (Réponse / Fichiers) reste accepté : il pointe vers
 *  le même site, la forme de la réponse étant observée par le pilote. Id non
 *  webchat → inchangé. */
export function normalizeWebchatModelId(id: string): string {
  const m = /^webchat:([a-z-]+)(?::(answer|build))?$/.exec(id.trim());
  return m ? `webchat:${m[1]}` : id.trim();
}

// ── Longueur visée des interventions du débat (F-58) — miroir du service :
// réglage CÔTÉ SERVICE (table settings, relu à chaque tour par
// resolveVoiceChars) ; la page Paramètres écrit via settings:get/set.
export const VOICE_CHARS_KEY = "hermes.modes.voiceChars";
export const VOICE_CHARS_MIN = 500;
export const VOICE_CHARS_MAX = 8000;
export const VOICE_CHARS_DEFAULT = 2000;
/** Pas du compteur de la page Paramètres — les valeurs lues du service sont
 *  realignées sur ce multiple (une valeur hors grille ne doit pas faire
 *  « sauter » le compteur au premier clic). */
export const VOICE_CHARS_STEP = 500;

/** Valeurs par défaut des voix (réglage hermes.modes.voices — page Paramètres).
 *  F-30b : null partout = « Modèle de la conversation » — les défauts ne
 *  forcent PLUS des ids du catalogue Hermes (sinon Débat/Conseil/Auto
 *  ignoraient le modèle choisi, et échouaient chez un utilisateur de
 *  Webchat sans clé API ni gateway). Seul Comparer garde sa paire par
 *  défaut (deux modèles distincts sont requis pour comparer). */
export const DEFAULT_VOICES: Record<string, Record<string, string | null>> = {
  debate: { sceptique: null, pragmatique: null, innovateur: null, juge: null },
  council: { "membre-a": null, "membre-b": null, "membre-c": null, president: null },
  auto: { debat: null, plan: null, code: null, test: null },
  compare: { a: "hermes-4-405b", b: "hermes-4-70b" },
};

/** Fusionne la config d'une conversation sur les défauts du registre :
 *  le panneau « qui travaille » montre toujours une valeur par voix. */
export function mergedVoices(
  mode: ConversationMode,
  config: ModeConfig | null | undefined,
  defaults: Record<string, Record<string, string | null>>,
): Record<string, string | null> {
  const base = defaults[mode] ?? {};
  const perConv = config?.voices?.[mode] ?? {};
  return { ...base, ...perConv };
}

/** Modèle du mode effectif (chat/plan/code) : le choix de la conversation
 *  gagne (même null), sinon le défaut du registre client, sinon null =
 *  modèle de la conversation. Mêmes règles que mergedVoices. */
export function mergedModeModel(
  mode: ConversationMode,
  config: ModeConfig | null | undefined,
  defaults: Record<string, string | null>,
): string | null {
  const perConv = config?.model?.[mode];
  return perConv !== undefined ? perConv : defaults[mode] ?? null;
}

// ── Le référentiel affiché (libellés simples, sans jargon) ──────────────

export interface ModeDef {
  id: ConversationMode;
  label: string;
  /** Une ligne dans le sélecteur — ce que fait le mode, dit simplement. */
  desc: string;
  /** Note du pied du sélecteur (détail honnête du fonctionnement). */
  note: string;
  icon: LucideIcon;
  /** Le mode fait travailler plusieurs voix (« qui travaille »). */
  hasVoices: boolean;
  /** Le mode déroule ses tours dans la conversation. */
  orchestrated: boolean;
}

export const MODES: ModeDef[] = [
  {
    id: "chat",
    label: "Chat",
    desc: "Plain conversation — nothing is added.",
    note: "The main model answers directly. Nothing else.",
    icon: MessagesSquare,
    hasVoices: false,
    orchestrated: false,
  },
  {
    id: "plan",
    label: "Plan",
    desc: "A step plan first — nothing is changed.",
    note: "Hermes acts as project manager: numbered steps, no time estimates, and nothing changes until the plan is approved.",
    icon: ScrollText,
    hasVoices: false,
    orchestrated: false,
  },
  {
    id: "code",
    label: "Code",
    desc: "Read before changing — every change is proven.",
    note: "Hermes reads the files before changing anything, and proves each change with a command and its output — never \"done\" without the proof.",
    icon: Code2,
    hasVoices: false,
    orchestrated: false,
  },
  {
    id: "compare",
    label: "Compare",
    desc: "The same message to two models, side by side.",
    note: "Your message goes to two models — A and B — and both responses appear side by side; each side can be regenerated on its own. It's the former Compare toggle, now a mode.",
    icon: Columns2,
    hasVoices: true,
    orchestrated: false,
  },
  {
    id: "debate",
    label: "Debate",
    desc: "3 advisors debate, a judge decides.",
    note: "The advisors answer each other turn after turn and contradict on facts, not generalities. At the end, a judge decides — the verdict is the only response kept.",
    icon: MessagesSquare,
    hasVoices: true,
    orchestrated: true,
  },
  {
    id: "council",
    label: "Council",
    desc: "Anonymized opinions in parallel — the chair brings them together.",
    note: "Members answer in parallel, without seeing each other and without changing anything — anonymized (A, B, C). The chair then compares their opinions, merges them and says what it sets aside.",
    icon: Users,
    hasVoices: true,
    orchestrated: true,
  },
  {
    id: "auto",
    label: "Auto",
    desc: "Debate, plan, code, test — and it retries on failure.",
    note: "Hermes runs the whole chain on its own: debate, plan, code, test — without asking for confirmation. On failure, it fixes the real cause then retries (retries are adjustable).",
    icon: Workflow,
    hasVoices: true,
    orchestrated: true,
  },
];

export function modeDef(mode: ConversationMode): ModeDef {
  return MODES.find((m) => m.id === mode) ?? MODES[0];
}

/** Libellé de la pastille du composer (l'état reste visible sans ouvrir le menu). */
export function modePillLabel(
  mode: ConversationMode,
  config: ModeConfig | null | undefined,
): string {
  switch (mode) {
    case "debate":
      return `Debate · ${clampInt(config?.rounds, DEBATE_ROUNDS_MIN, DEBATE_ROUNDS_MAX, DEBATE_ROUNDS_MIN)} turns`;
    case "council":
      return `Council · ${clampInt(config?.members, COUNCIL_MEMBERS_MIN, COUNCIL_MEMBERS_MAX, COUNCIL_MEMBERS_MIN)} members`;
    case "auto":
      return `Auto · ${clampInt(config?.retries, AUTO_RETRIES_MIN, AUTO_RETRIES_MAX, 2)} retries`;
    case "compare":
      return "Compare · 2 models";
    default:
      return modeDef(mode).label;
  }
}

// ── Voix « qui travaille » (miroir de l'orchestrateur) ─────────────────

export interface ModeVoiceView {
  id: string;
  name: string;
  role: string;
}

export function voicesFor(
  mode: ConversationMode,
  config: ModeConfig | null | undefined,
): ModeVoiceView[] {
  if (mode === "debate") {
    return [
      { id: "sceptique", name: "Skeptic", role: "advisor — looks for what breaks" },
      { id: "pragmatique", name: "Pragmatist", role: "advisor — weighs the real cost" },
      { id: "innovateur", name: "Innovator", role: "advisor — looks for the fresh angle" },
      { id: "juge", name: "Judge", role: "compares the turns, gives the verdict" },
    ];
  }
  if (mode === "council") {
    const members = clampInt(
      config?.members,
      COUNCIL_MEMBERS_MIN,
      COUNCIL_MEMBERS_MAX,
      COUNCIL_MEMBERS_MIN,
    );
    const letters = ["A", "B", "C", "D", "E"];
    const out: ModeVoiceView[] = [];
    for (let i = 0; i < members; i++) {
      out.push({
        id: `membre-${letters[i].toLowerCase()}`,
        name: `Member ${letters[i]}`,
        role: "read-only — doesn't see the others",
      });
    }
    out.push({ id: "president", name: "Chair", role: "compares the anonymized opinions, merges" });
    return out;
  }
  if (mode === "compare") {
    return [
      { id: "a", name: "Voice A", role: "first column" },
      { id: "b", name: "Voice B", role: "second column" },
    ];
  }
  if (mode === "auto") {
    const out: ModeVoiceView[] = [];
    if (config?.autoDebate !== false)
      out.push({ id: "debat", name: "Debate", role: "preliminary framing — 3 turns" });
    out.push({ id: "plan", name: "Plan", role: "project manager — steps" });
    out.push({ id: "code", name: "Code", role: "builder — applies" });
    out.push({ id: "test", name: "Test", role: "tester — proves" });
    return out;
  }
  return [];
}

/** Texte « Qui travaille — … » : combien de voix ont leur modèle. */
export function whoTextFor(
  voices: ModeVoiceView[],
  modelByVoice: Record<string, string | null>,
): string {
  if (!voices.length) return "Who's working — the main model decides";
  const custom = voices.filter((v) => modelByVoice[v.id]).length;
  if (custom === 0)
    return `Who's working — ${voices.length} voice${voices.length > 1 ? "s" : ""}, all on the conversation`;
  return `Who's working — ${custom} on their own model, ${voices.length - custom} on the conversation`;
}

// ── Les 13 consignes (miroir du service — l'édition vit dans Paramètres) ──

export const DEFAULT_PROMPTS: Record<string, string> = {
  "chat.main": "",
  "plan.main":
    "Tu es chef de projet. Avant toute modification, propose un plan d'étapes numérotées — une seule fin par étape, jamais d'estimation de durée. Ne modifie rien tant que le plan n'est pas accepté.",
  "code.main":
    "Lis avant de changer : ouvre les fichiers concernés, ne renomme rien sans raison, prouve chaque modification par une commande et sa sortie. Jamais de « c'est fait » sans la preuve qui le montre.",
  "debate.conseiller":
    "Tu es conseiller ({angle}) dans un débat de {tours} tours. Chaque tour voit ce qui a été dit avant : contredis sur des faits, jamais sur des généralités. Cite ce qui casse, ce qui tient, et à quelles conditions.",
  "debate.juge":
    "Tu rends le verdict après {tours} tours. Compare les arguments réellement tenus, tranche une seule position, dis ce que tu écartes et pourquoi. Une position tranchée vaut mieux qu'une synthèse tiède.",
  "council.membre":
    "Tu es membre d'un conseil en lecture seule : tu ne vois ni les autres membres ni leurs avis, tu ne peux rien modifier. Donne un avis autonome en points fermes, avec ce qui reste à vérifier.",
  "council.president":
    "{membres} avis anonymisés t'ont été remis, sans attribution. Compare-les, dis ce que tu écartes et pourquoi, puis fusionne en une seule réponse qui tranche — la fusion est signée de toi seul.",
  "auto.debat":
    "Cadrage express avant d'agir : ce qui fait consensus, ce qui reste ouvert, l'angle d'attaque retenu. Pas de code à ce stade.",
  "auto.plan":
    "Établis le plan d'exécution : étapes numérotées, critère de réussite par étape, fichiers concernés. Rien n'est modifié à ce stade.",
  "auto.code":
    "Applique le plan, une étape à la fois : preuve par commande et sortie pour chaque modification. Ne renomme rien sans raison.",
  "auto.test":
    "Prouve que ça tient : rejoue les critères du plan et montre la sortie qui les valide. Tout écart devient la cause racine de la reprise.",
  "auto.reprise":
    "L'échec est prouvé : identifie LA cause racine — jamais la rustine au jugé — corrige à cet endroit précis, puis repasse le test. Reprises restantes : {reprises}.",
  "compare.main": "",
};

export const MODE_PROMPT_KEYS = Object.keys(DEFAULT_PROMPTS);

/** Libellés d'affichage des consignes (clé « mode.voix » → titre + rôle). */
export const PROMPT_META: Record<
  string,
  { title: string; used: string; placeholders?: string[] }
> = {
  "chat.main": {
    title: "Chat mode instructions",
    used: "added to every message as is — optional",
  },
  "plan.main": {
    title: "Plan mode instructions",
    used: "applied to every message in a conversation in Plan mode",
  },
  "code.main": {
    title: "Code mode instructions",
    used: "applied to every message in a conversation in Code mode",
  },
  "debate.conseiller": {
    title: "Advisor",
    used: "used by each advisor — Skeptic · Pragmatist · Innovator",
    placeholders: ["{angle}", "{tours}"],
  },
  "debate.juge": {
    title: "Judge",
    used: "used on the verdict turn — once per debate",
    placeholders: ["{tours}"],
  },
  "council.membre": {
    title: "Member",
    used: "used by each member, in parallel and without seeing each other",
  },
  "council.president": {
    title: "Chair",
    used: "used after the anonymized collection A, B, C…",
    placeholders: ["{membres}"],
  },
  "auto.debat": {
    title: "Debate",
    used: "framing step — if Preliminary debate is on",
  },
  "auto.plan": { title: "Plan", used: "planning step" },
  "auto.code": { title: "Code", used: "editing step" },
  "auto.test": { title: "Test", used: "proof step" },
  "auto.reprise": {
    title: "Retry",
    used: "after a proven failure — 0 to 3 times, depending on the conversation's setting",
    placeholders: ["{reprises}"],
  },
  "compare.main": {
    title: "Shared instructions",
    used: "added to both columns if set — otherwise the message is sent as is",
  },
};

/** Icône d'un mode (usage hors sélecteur : déroulé, section Paramètres). */
export const SparklesIcon = Sparkles;
