// « Tool access » (Hermes › Capabilities) : les groupes d'outils du moteur — `TOOLSETS`,
// hermes-agent/toolsets.py — LUS, jamais réglés ici. Un jeu d'outils se choisit par surface
// (`toolsets` : `hermes-cli` par défaut, `hermes tools` dans le terminal) ; l'écran montre ce
// que le jeu en service allume. Données d'aperçu relevées le 24/12 sur `hermes-cli` (41 outils) :
// un groupe est allumé quand le jeu contient tous ses outils. Un groupe qui a déjà son réglage
// y mène par un lien (DESIGN-EPURE §14) ; les autres lignes disent leur état, sans interrupteur.
import type { CibleRenvoi } from "./donnees-types";

export type FamilleOutils = "Search & read" | "See & create" | "Act on the computer" | "Organize" | "Communicate";

/** Les cinq familles, dans l'ordre de l'écran. */
export const FAMILLES_OUTILS: FamilleOutils[] = ["Search & read", "See & create", "Act on the computer", "Organize", "Communicate"];

/** La maison d'un groupe : un écran d'Hermes (`ecran`) ou la ligne d'un pli (`ancre`). */
export type MaisonOutils = { libelle: string; ecran?: string } & CibleRenvoi;

export type GroupeOutils = {
  /** Le nom du toolset au moteur. */
  id: string;
  nom: string;
  famille: FamilleOutils;
  allume: boolean;
  ancre: string;
  maison?: MaisonOutils;
};

const HERMES = "hermes";

export const GROUPES_OUTILS: GroupeOutils[] = [
  // ── Search & read ────────────────────────────────────────────────────
  { id: "web", nom: "Web search & read pages", famille: "Search & read", allume: true, ancre: "h-acces-outils-web", maison: { libelle: "Web search", entree: HERMES, ecran: "recherche-web" } },
  { id: "x_search", nom: "X search", famille: "Search & read", allume: false, ancre: "h-acces-outils-x-search" },
  { id: "session_search", nom: "Past conversations", famille: "Search & read", allume: true, ancre: "h-acces-outils-session-search" },
  // ── See & create ─────────────────────────────────────────────────────
  { id: "vision", nom: "Image analysis", famille: "See & create", allume: true, ancre: "h-acces-outils-vision", maison: { libelle: "Capabilities", entree: HERMES, ancre: "h-capabilities-analyse-d-images" } },
  { id: "image_gen", nom: "Image generation", famille: "See & create", allume: true, ancre: "h-acces-outils-image-gen", maison: { libelle: "Capabilities", entree: HERMES, ancre: "h-capabilities-generation-d-images" } },
  { id: "video", nom: "Video analysis", famille: "See & create", allume: false, ancre: "h-acces-outils-video" },
  { id: "video_gen", nom: "Video generation", famille: "See & create", allume: false, ancre: "h-acces-outils-video-gen" },
  { id: "tts", nom: "Voice — read-aloud", famille: "See & create", allume: true, ancre: "h-acces-outils-tts", maison: { libelle: "Conversations › Voice", entree: "conversations", ancre: "pli-conversations:conversations:voix" } },
  // ── Act on the computer ──────────────────────────────────────────────
  { id: "browser", nom: "Browser", famille: "Act on the computer", allume: true, ancre: "h-acces-outils-browser", maison: { libelle: "Capabilities", entree: HERMES, ancre: "h-capabilities-navigateur" } },
  { id: "computer_use", nom: "Computer use", famille: "Act on the computer", allume: true, ancre: "h-acces-outils-computer-use" },
  { id: "terminal", nom: "Terminal", famille: "Act on the computer", allume: true, ancre: "h-acces-outils-terminal", maison: { libelle: "Terminal & files", entree: HERMES, ecran: "terminal-fichiers" } },
  { id: "file", nom: "Files", famille: "Act on the computer", allume: true, ancre: "h-acces-outils-file", maison: { libelle: "Terminal & files", entree: HERMES, ecran: "terminal-fichiers" } },
  { id: "code_execution", nom: "Code execution", famille: "Act on the computer", allume: true, ancre: "h-acces-outils-code-execution" },
  { id: "skills", nom: "Skills", famille: "Act on the computer", allume: true, ancre: "h-acces-outils-skills", maison: { libelle: "Skills", entree: "skills" } },
  { id: "connections", nom: "Connections", famille: "Act on the computer", allume: true, ancre: "h-acces-outils-connections" },
  // ── Organize ─────────────────────────────────────────────────────────
  { id: "cronjob", nom: "Scheduled jobs", famille: "Organize", allume: true, ancre: "h-acces-outils-cronjob", maison: { libelle: "Automation", entree: HERMES, ancre: "h-automation-taches-planifiees" } },
  { id: "todo", nom: "To-do list", famille: "Organize", allume: true, ancre: "h-acces-outils-todo" },
  { id: "memory", nom: "Memory", famille: "Organize", allume: true, ancre: "h-acces-outils-memory", maison: { libelle: "Memory & context", entree: HERMES, ancre: "h-memoire-texte" } },
  { id: "kanban", nom: "Kanban", famille: "Organize", allume: true, ancre: "h-acces-outils-kanban" },
  { id: "delegation", nom: "Subagents", famille: "Organize", allume: true, ancre: "h-acces-outils-delegation", maison: { libelle: "Subagents", entree: HERMES, ecran: "delegues" } },
  // ── Communicate ──────────────────────────────────────────────────────
  { id: "clarify", nom: "Clarifying questions", famille: "Communicate", allume: true, ancre: "h-acces-outils-clarify" },
  { id: "discord", nom: "Discord", famille: "Communicate", allume: false, ancre: "h-acces-outils-discord" },
  { id: "discord_admin", nom: "Discord admin", famille: "Communicate", allume: false, ancre: "h-acces-outils-discord-admin" },
  { id: "feishu_doc", nom: "Feishu docs", famille: "Communicate", allume: false, ancre: "h-acces-outils-feishu-doc" },
  { id: "feishu_drive", nom: "Feishu drive", famille: "Communicate", allume: false, ancre: "h-acces-outils-feishu-drive" },
];

/** Les groupes d'une autre surface (bureau, onboarding, catalogue…) : éteints ici, repliés. */
export const HORS_APPLICATION: { id: string; nom: string }[] = [
  { id: "project", nom: "Projects" },
  { id: "desktop_ui", nom: "Desktop panes" },
  { id: "onboarding", nom: "Onboarding" },
  { id: "catalog", nom: "Catalog" },
  { id: "bot_room", nom: "Group chat" },
  { id: "context_engine", nom: "Context engine" },
];

export const PROFIL_EN_USAGE = "hermes-cli";

/** Un jeu par surface (`hermes-<surface>`) et trois toolkits (`coding`, `safe`, `debugging`) :
 *  choisis ailleurs, repliés. */
export const PROFILS_OUTILS: { id: string; nom: string; enUsage?: boolean }[] = [
  { id: "hermes-cli", nom: "CLI", enUsage: true },
  { id: "coding", nom: "Coding" },
  { id: "safe", nom: "Safe" },
  { id: "debugging", nom: "Debugging" },
  { id: "hermes-acp", nom: "ACP editors" },
  { id: "hermes-api-server", nom: "API server" },
  { id: "hermes-cron", nom: "Cron" },
  { id: "hermes-gateway", nom: "Gateway" },
  { id: "hermes-telegram", nom: "Telegram" },
  { id: "hermes-discord", nom: "Discord" },
  { id: "hermes-whatsapp", nom: "WhatsApp" },
  { id: "hermes-slack", nom: "Slack" },
  { id: "hermes-signal", nom: "Signal" },
  { id: "hermes-bluebubbles", nom: "BlueBubbles" },
  { id: "hermes-email", nom: "Email" },
  { id: "hermes-mattermost", nom: "Mattermost" },
  { id: "hermes-matrix", nom: "Matrix" },
  { id: "hermes-dingtalk", nom: "DingTalk" },
  { id: "hermes-feishu", nom: "Feishu" },
  { id: "hermes-weixin", nom: "Weixin" },
  { id: "hermes-qqbot", nom: "QQBot" },
  { id: "hermes-wecom", nom: "WeCom" },
  { id: "hermes-wecom-callback", nom: "WeCom callback" },
  { id: "hermes-sms", nom: "SMS" },
  { id: "hermes-webhook", nom: "Webhook" },
];

/** Ce que la ligne du pli annonce : les allumés et les éteints de l'écran. */
export function annonceAccesOutils(): string {
  const allumes = GROUPES_OUTILS.filter((g) => g.allume).length;
  return `${allumes} on · ${GROUPES_OUTILS.length - allumes} off`;
}
