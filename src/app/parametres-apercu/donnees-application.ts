// Données des six entrées du groupe « Application » : Conversations, Modes,
// Appearance, General, Data & Privacy, System. Contenu repris de la maquette de
// référence (design/parametres-v6/05-trois-familles.html) et de l'arbre v4
// (design/parametres-v7/ARBORESCENCE-PARAMETRES-v4.md) : aucun réglage perdu,
// mais sur la ligne « nom + une chose à droite ». Un réglage n'a qu'une maison,
// celle que lui donne l'arbre v4. Données fictives.
import type { EntreeDonnees } from "./donnees-types";

const MODELES = ["hermes-4-70b", "hermes-4-405b", "glm-5.4", "glm-4.7"];

// ── Conversations ─────────────────────────────────────────────────────────
// Les groupes nommés d'UI-SECTIONS §5, plus le pli « Nouvelles conversations »
// (arbre : Defaults). Arbre : Composer, Voice, Prompt library, Defaults,
// Favorite models, Presets, Projects & folders, History, Artifacts.
// Découpe du 18/12 (303, DESIGN-EPURE §38) : « Dossiers et historique » (8 lignes,
// 4 sujets) devient trois plis — Dossier de travail, Historique, Documents ; le
// classement des premières conversations rejoint « Nouvelles conversations » ;
// les deux lignes de saisie rejoignent « Barre d'envoi » ; le pli « Voix » ne
// garde que la voix et ajoute la dictée (arbre : Voice — dictée, lecture à voix
// haute) ; les chiffres d'usage quittent le pli des réglages pour un écran, sur
// une porte. Puis (305) : le dossier de travail en tête — c'est le contexte de tout le
// reste — et neuf libellés obscurs renommés (DESIGN-EPURE §38).
// L'écart à la valeur d'origine (§40) : deux exemples visibles dès l'ouverture, dans
// « Historique » — l'ordre des conversations par nom, les conversations éphémères allumées.
// Ni l'une ni l'autre ne touche à l'archivage : la valeur du bloc fermé reste vraie.
export const CONVERSATIONS: EntreeDonnees = {
  id: "conversations",
  titre: "Conversations",
  plis: [
    {
      id: "conversations:dossier-de-travail",
      titre: "Working folder",
      valeur: "None",
      groupes: [
        {
          lignes: [
            { kind: "texte", nom: "Folder location", valeur: "", placement: "No folder" },
            { kind: "valeur", nom: "Folder rules (AGENTS.md)", valeur: "Missing" },
            { kind: "bouton", nom: "Create the rules file", libelle: "Create", apres: "Created" },
          ],
        },
      ],
    },
    {
      id: "conversations:nouvelles-conversations",
      titre: "New conversations",
      valeur: "Chat",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Mode for new conversations", valeur: "Chat", options: ["Chat", "Plan", "Code", "Compare", "Debate", "Council", "Auto"] },
            { kind: "interrupteur", nom: "Steps above the response", valeur: true },
            { kind: "interrupteur", nom: "Model for each step", valeur: true },
            { kind: "choix", nom: "Project for the first conversation", valeur: "Hermes projects", options: ["Hermes projects", "Showcase site", "Ask"] },
          ],
        },
      ],
    },
    {
      id: "conversations:barre-envoi",
      titre: "Composer",
      valeur: "Web, mic, image, agents",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Web button", valeur: true },
            { kind: "interrupteur", nom: "Mic button", valeur: true },
            { kind: "interrupteur", nom: "Image button", valeur: true },
            { kind: "interrupteur", nom: "Agents button", valeur: true },
            { kind: "segmente", nom: "Enter key", valeur: "Enter: send", options: ["Enter: send", "Enter: new line"] },
            { kind: "interrupteur", nom: "Collapse long pasted text", valeur: true },
            { kind: "interrupteur", nom: "Slash commands from the engine", valeur: true },
          ],
        },
      ],
    },
    {
      id: "conversations:voix",
      titre: "Voice",
      valeur: "System voice",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Read-aloud voice", valeur: "System voice", options: ["System voice", "Other…"] },
            { kind: "interrupteur", nom: "Automatic read-aloud", valeur: false },
            { kind: "interrupteur", nom: "Voice dictation", valeur: true },
            { kind: "valeur", nom: "Wake word", valeur: "Coming soon" },
          ],
        },
      ],
    },
    {
      id: "conversations:pendant-un-tour",
      titre: "During a turn",
      valeur: "Queue",
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Send during a turn", valeur: "Queue", options: ["Queue", "Interrupt", "Redirect"] },
            { kind: "interrupteur", nom: "Quick question", valeur: true },
            { kind: "interrupteur", nom: "Background task", valeur: true },
          ],
        },
      ],
    },
    {
      id: "conversations:modeles-et-prompts",
      titre: "Models & prompts",
      valeur: "3 favorites · 2 prompts",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "Favorite models", valeur: "3 pinned", ecran: "conversations:modeles-favoris" },
            { kind: "porte", nom: "Prompt library", valeur: "2 prompts", ecran: "conversations:prompts" },
            { kind: "porte", nom: "Presets", valeur: "3 presets", ecran: "conversations:presets" },
          ],
        },
      ],
    },
    {
      id: "conversations:historique",
      titre: "History",
      valeur: "No automatic archiving",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Conversation order", valeur: "Name (A → Z)", origine: "Recent", options: ["Recent", "Name (A → Z)"] },
            { kind: "interrupteur", nom: "Automatic archiving", valeur: false },
            { kind: "choix", nom: "Archive after", valeur: "90 days", options: ["30 days", "90 days", "1 year"], selon: "Automatic archiving" },
            { kind: "interrupteur", nom: "Ephemeral conversations by default", valeur: true, origine: false },
          ],
        },
      ],
    },
    {
      id: "conversations:documents",
      titre: "Documents",
      valeur: "Panel and preview on",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Open the documents panel", valeur: true },
            { kind: "interrupteur", nom: "Preview documents", valeur: true },
          ],
        },
      ],
    },
    {
      id: "conversations:statistiques",
      titre: "Usage statistics",
      valeur: "$0.42",
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Period", valeur: "7 days", options: ["7 days", "30 days"] },
            { kind: "porte", nom: "Usage figures", valeur: "12 sessions · 148 messages", ecran: "conversations:chiffres-usage" },
          ],
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "conversations:modeles-favoris",
      titre: "Favorite models",
      note: "Up to three",
      groupes: [
        {
          libelle: "Pinned at the top of the picker",
          lignes: [
            { kind: "interrupteur", nom: MODELES[0], valeur: true },
            { kind: "interrupteur", nom: MODELES[1], valeur: true },
            { kind: "interrupteur", nom: MODELES[2], valeur: true },
            { kind: "interrupteur", nom: MODELES[3], valeur: false },
            { kind: "interrupteur", nom: "deepseek-v4.1-flash", valeur: false },
            { kind: "interrupteur", nom: "qwen-4-flash", valeur: false },
          ],
        },
      ],
    },
    {
      id: "conversations:prompts",
      titre: "Prompt library",
      groupes: [
        {
          lignes: [
            {
              kind: "ajout",
              nom: "Add a prompt",
              placement: "Prompt title",
              libelle: "Add",
              etat: "Never used",
              vide: "No prompts",
              elements: [
                { nom: "Strict code review", etat: "Used yesterday" },
                { nom: "Plain-language writing", etat: "Used on Dec 2" },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "conversations:presets",
      titre: "Presets",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Default · hermes-4-70b · Medium · web", libelle: "Apply", confirme: "Preset \"Default\" applied." },
            { kind: "bouton", nom: "Evening code · hermes-4-405b · High · no web", libelle: "Apply", confirme: "Preset \"Evening code\" applied." },
            { kind: "bouton", nom: "Writing · glm-5.4 · no effort · web", libelle: "Apply", confirme: "Preset \"Writing\" applied." },
          ],
        },
      ],
      pied: [
        { libelle: "Duplicate…", variante: "contour", apres: "Preset duplicated." },
        { libelle: "Create a preset", variante: "plein", apres: "Preset created from the current settings." },
      ],
    },
    {
      id: "conversations:chiffres-usage",
      titre: "Usage figures",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Sessions", valeur: "12" },
            { kind: "valeur", nom: "Messages", valeur: "148" },
            { kind: "valeur", nom: "Cost", valeur: "$0.42" },
          ],
        },
      ],
    },
  ],
  ecransNonDessines: {},
};

// ── Modes ─────────────────────────────────────────────────────────────────
// Un pli par mode — Chat, Plan, Code, Compare, Debate, Council, Auto : modèle
// et consigne. Le mode de départ vit dans Conversations (arbre : Defaults).
export const MODES: EntreeDonnees = {
  id: "modes",
  titre: "Modes",
  plis: [
    {
      id: "modes:chat",
      titre: "Chat",
      valeur: "Main model",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Mode model", valeur: "Main model", options: ["Main model", ...MODELES.slice(1), "Web AI chat"] },
            { kind: "texte", nom: "Mode instructions", valeur: "", placement: "E.g.: reply in French, briefly", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:plan",
      titre: "Plan",
      valeur: "Custom instructions",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Mode model", valeur: "Main model", options: ["Main model", MODELES[1], MODELES[0]] },
            { kind: "texte", nom: "Mode instructions", valeur: "Propose a numbered plan before any action. Wait for my approval before changing anything.", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:code",
      titre: "Code",
      valeur: "Custom instructions",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Mode model", valeur: "Main model", options: ["Main model", MODELES[2]] },
            { kind: "texte", nom: "Mode instructions", valeur: "Read the file before editing it. Run the tests after each change and show the result.", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:comparer",
      titre: "Compare",
      valeur: "2 voices",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Voice A", valeur: MODELES[1], options: MODELES },
            { kind: "choix", nom: "Voice B", valeur: MODELES[0], options: MODELES },
            { kind: "texte", nom: "Shared instructions", valeur: "", placement: "Optional", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:debat",
      titre: "Debate",
      valeur: "3 turns",
      groupes: [
        {
          lignes: [
            { kind: "compteur", nom: "Default turns", valeur: 3, min: 3, max: 10 },
            { kind: "compteur", nom: "Length of a statement (characters)", valeur: 2000, min: 500, max: 8000, pas: 500 },
            { kind: "valeur", nom: "Advisor angles", valeur: "Skeptic, Pragmatist, Innovator" },
          ],
        },
        {
          libelle: "Voice models",
          lignes: [
            { kind: "choix", nom: "Skeptic", valeur: "Main model", options: ["Main model", ...MODELES] },
            { kind: "choix", nom: "Pragmatist", valeur: "Main model", options: ["Main model", ...MODELES] },
            { kind: "choix", nom: "Innovator", valeur: "Main model", options: ["Main model", ...MODELES] },
            { kind: "choix", nom: "Judge", valeur: "Main model", options: ["Main model", ...MODELES] },
          ],
        },
        {
          lignes: [
            { kind: "texte", nom: "Voice instructions", valeur: "One statement per turn, {angle}, {tours} turns in total.", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:conseil",
      titre: "Council",
      valeur: "3 members",
      groupes: [
        {
          lignes: [
            { kind: "compteur", nom: "Default members", valeur: 3, min: 2, max: 5 },
            { kind: "valeur", nom: "Read-only", valeur: "Always on" },
          ],
        },
        {
          libelle: "Voice models",
          lignes: [
            { kind: "choix", nom: "Member A", valeur: "Main model", options: ["Main model", ...MODELES] },
            { kind: "choix", nom: "Member B", valeur: "Main model", options: ["Main model", ...MODELES] },
            { kind: "choix", nom: "Chair", valeur: "Main model", options: ["Main model", ...MODELES] },
          ],
        },
        {
          lignes: [{ kind: "texte", nom: "Voice instructions", valeur: "", placement: "Optional", lignes: 3 }],
        },
      ],
    },
    {
      id: "modes:auto",
      titre: "Auto",
      valeur: "4 steps",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Preliminary debate", valeur: true },
            { kind: "compteur", nom: "Retries after failure", valeur: 2, min: 0, max: 3 },
          ],
        },
        {
          libelle: "Step models",
          lignes: [
            { kind: "choix", nom: "Debate", valeur: "Main model", options: ["Main model", ...MODELES] },
            { kind: "choix", nom: "Plan", valeur: "Main model", options: ["Main model", ...MODELES] },
            { kind: "choix", nom: "Code", valeur: "Main model", options: ["Main model", ...MODELES] },
            { kind: "choix", nom: "Test", valeur: "Main model", options: ["Main model", ...MODELES] },
          ],
        },
        {
          libelle: "Step instructions",
          lignes: [
            { kind: "texte", nom: "Debate", valeur: "Frame the need in three short questions before proposing.", lignes: 3 },
            { kind: "texte", nom: "Plan", valeur: "", placement: "Optional", lignes: 3 },
            { kind: "texte", nom: "Code", valeur: "", placement: "Optional", lignes: 3 },
            { kind: "texte", nom: "Test", valeur: "", placement: "Optional", lignes: 3 },
          ],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {},
};

// ── Appearance ────────────────────────────────────────────────────────────
// Arbre : Theme, Layout, Fonts & size, Reasoning blocks, Context gauge,
// Timestamps (+ Animations, Contraste renforcé, Barre latérale de la passe A).
export const APPEARANCE: EntreeDonnees = {
  id: "appearance",
  titre: "Appearance",
  plat: true,
  plis: [
    {
      id: "appearance:theme-et-texte",
      titre: "Theme & text",
      valeur: "Dark",
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Theme", valeur: "Dark", options: ["System", "Light", "Dark"] },
            { kind: "choix", nom: "Fonts & size", valeur: "System · 14px", options: ["System · 14px", "System · 15px", "System · 16px"] },
            { kind: "interrupteur", nom: "Increased contrast", valeur: false },
            { kind: "segmente", nom: "Animations", valeur: "Follow the system", options: ["Follow the system", "Reduced", "Normal"] },
          ],
        },
      ],
    },
    {
      id: "appearance:dans-la-conversation",
      titre: "In the conversation",
      valeur: "Reasoning shown",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Show reasoning", valeur: true },
            { kind: "interrupteur", nom: "Context space around the send button", valeur: true },
            { kind: "interrupteur", nom: "Timestamp before each message", valeur: false },
          ],
        },
      ],
    },
    {
      id: "appearance:colonnes",
      titre: "Columns",
      valeur: "19%",
      groupes: [
        {
          lignes: [
            { kind: "curseur", nom: "Conversations column width", valeur: 19, min: 12, max: 40, unite: "%" },
            { kind: "interrupteur", nom: "Conversations column hidden", valeur: false },
          ],
        },
      ],
    },
    {
      id: "appearance:avance",
      titre: "Advanced",
      valeur: "1 advanced setting",
      avance: true,
      // Le nom vient de l'arbre v4 (passe A : « Avancé — 1 : verbosité des
      // outils ») ; la maquette ne donne aucun choix : la valeur se lit.
      groupes: [
        {
          lignes: [{ kind: "valeur", nom: "Tool verbosity", valeur: "Normal" }],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {},
};

// ── General ───────────────────────────────────────────────────────────────
// Arbre : Language, Startup, Notifications, Keyboard shortcuts, Experimental features.
export const GENERAL: EntreeDonnees = {
  id: "general",
  titre: "General",
  plis: [
    {
      id: "general:langue-et-demarrage",
      titre: "Language & startup",
      valeur: "French",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Interface language", valeur: "French", options: ["French", "English"] },
            { kind: "interrupteur", nom: "Reopen the last conversation", valeur: true },
            { kind: "interrupteur", nom: "Launch with Windows", valeur: false },
          ],
        },
      ],
    },
    {
      id: "general:notifications",
      titre: "Notifications",
      valeur: "Sound and alerts on",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "End-of-response sound", valeur: true },
            { kind: "interrupteur", nom: "Flashing window when a response ends", valeur: true },
            { kind: "interrupteur", nom: "Update alerts", valeur: true },
          ],
        },
      ],
    },
    {
      id: "general:raccourcis-clavier",
      titre: "Keyboard shortcuts",
      valeur: "Ctrl+, opens Settings",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Open Settings", valeur: "Ctrl+," },
            { kind: "valeur", nom: "Open the command palette", valeur: "Ctrl+K" },
            { kind: "valeur", nom: "Open folders", valeur: "Ctrl+Shift+O" },
            { kind: "valeur", nom: "Close the open panel or menu", valeur: "Esc" },
          ],
        },
      ],
    },
    {
      id: "general:fonctions-en-essai",
      titre: "Experimental features",
      valeur: "Off",
      groupes: [
        {
          lignes: [{ kind: "interrupteur", nom: "Experimental features", valeur: false }],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {},
};

// ── Data & Privacy ────────────────────────────────────────────────────────
// Arbre : Storage, Export & delete, Shared links, Data sharing (+ les
// préférences de l'application, passe A). Le partage de diagnostic —
// l'autorisation et le geste — vit ici et nulle part ailleurs (DESIGN-EPURE §14).
export const DONNEES: EntreeDonnees = {
  id: "donnees",
  titre: "Data & Privacy",
  plis: [
    {
      id: "donnees:vos-donnees",
      titre: "Your data",
      valeur: "38 files · 12 MB",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "Generated documents", valeur: "38 files · 12 MB", ecran: "donnees:documents" },
            { kind: "porte", nom: "Export or delete", ecran: "donnees:exporter-ou-supprimer" },
            { kind: "porte", nom: "App preferences", ecran: "donnees:preferences" },
            { kind: "porte", nom: "Public links", valeur: "None", ecran: "donnees:liens-publics" },
            { kind: "interrupteur", nom: "Diagnostics and telemetry sharing", valeur: false },
            { kind: "bouton", nom: "Send diagnostics", libelle: "Share…", confirme: "Diagnostics shared." },
          ],
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "donnees:documents",
      titre: "Generated documents",
      groupes: [
        {
          libelle: "By project",
          lignes: [
            { kind: "valeur", nom: "Hermes projects", valeur: "21 files · 7.4 MB" },
            { kind: "valeur", nom: "Showcase site", valeur: "11 files · 3.1 MB" },
            { kind: "valeur", nom: "Sales tracking", valeur: "6 files · 1.5 MB" },
          ],
        },
        {
          lignes: [
            { kind: "valeur", nom: "Pinned documents", valeur: "3 files" },
            { kind: "valeur", nom: "Outdated versions", valeur: "6 to clean up" },
          ],
        },
      ],
      pied: [{ libelle: "Clean up outdated versions", variante: "contour", apres: "6 outdated versions deleted." }],
    },
    {
      id: "donnees:exporter-ou-supprimer",
      titre: "Export or delete",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Export a conversation", libelle: "Export…", confirme: "Conversation exported as Markdown." },
            { kind: "bouton", nom: "Delete a conversation", libelle: "Delete…", confirme: "Conversation deleted." },
          ],
        },
      ],
    },
    {
      id: "donnees:preferences",
      titre: "App preferences",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Export preferences", libelle: "Export…", confirme: "Preferences exported." },
            { kind: "bouton", nom: "Restore preferences", libelle: "Import…", confirme: "Preferences restored." },
            { kind: "bouton", nom: "Reset preferences", libelle: "Reset…", confirme: "Preferences reset." },
          ],
        },
      ],
    },
    {
      id: "donnees:liens-publics",
      titre: "Public links",
      groupes: [
        {
          lignes: [{ kind: "valeur", nom: "Links created from the header", valeur: "None" }],
        },
      ],
    },
  ],
  ecransNonDessines: {},
};

// ── System ────────────────────────────────────────────────────────────────
// Arbre : App updates, Health check — l'application et son service ; le moteur
// vit dans Hermes › Engine. La liste d'états du dernier démarrage a le droit de
// dire l'état d'une autre maison (DESIGN-EPURE §14) : ce sont des états, pas
// des réglages.
export const SYSTEME: EntreeDonnees = {
  id: "systeme",
  titre: "System",
  plis: [
    {
      id: "systeme:application",
      titre: "Application",
      valeur: "Update available",
      exception: "action",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Installed version", valeur: "1.4.2" },
            { kind: "bouton", nom: "Install update 1.4.3", libelle: "Update", apres: "Installed" },
            { kind: "interrupteur", nom: "Automatic check", valeur: true },
            { kind: "choix", nom: "Check frequency", valeur: "Every 6 hours", options: ["Every 6 hours", "Once a day", "At startup"] },
            { kind: "porte", nom: "Update history", valeur: "3 updates", ecran: "systeme:historique" },
          ],
        },
      ],
    },
    {
      id: "systeme:demarrage",
      titre: "Last startup",
      valeur: "Today at 09:10",
      groupes: [
        {
          libelle: "Application",
          lignes: [
            { kind: "valeur", nom: "Portable Python", valeur: "3.12.4" },
            { kind: "valeur", nom: "Bun", valeur: "1.2.21" },
            { kind: "valeur", nom: "Interface", valeur: "Up to date" },
          ],
        },
        {
          libelle: "Service and engine",
          lignes: [
            { kind: "valeur", nom: "Chat service", valeur: "4 out of 4 checks" },
            { kind: "valeur", nom: "Hermes engine", valeur: "Connected · 4 out of 4" },
            { kind: "valeur", nom: "Key files", valeur: "3 providers read" },
          ],
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "systeme:historique",
      titre: "Update history",
      groupes: [
        {
          libelle: "1.4.2 · Installed on Dec 18",
          lignes: [
            { kind: "valeur", nom: "Settings search finds settings inside screens", valeur: "New" },
            { kind: "valeur", nom: "A failed provider test keeps the pasted key", valeur: "Fixed" },
            { kind: "valeur", nom: "The chat keeps its place when a reply arrives", valeur: "Fixed" },
          ],
        },
        {
          libelle: "1.4.1 · Installed on Dec 5",
          lignes: [
            { kind: "valeur", nom: "Projects share one set of instructions", valeur: "New" },
            { kind: "valeur", nom: "A mode can be duplicated", valeur: "New" },
            { kind: "valeur", nom: "Long conversations summarize on time", valeur: "Fixed" },
          ],
        },
        {
          libelle: "1.4.0 · Installed on Nov 21",
          lignes: [
            { kind: "valeur", nom: "Skills show their topic and can be filtered", valeur: "New" },
            { kind: "valeur", nom: "The settings rail groups sections by subject", valeur: "New" },
            { kind: "valeur", nom: "Skill scripts accept paths with spaces", valeur: "Fixed" },
          ],
        },
      ],
    },
  ],
  ecransNonDessines: {},
};

export const ENTREES_APPLICATION = [CONVERSATIONS, MODES, APPEARANCE, GENERAL, DONNEES, SYSTEME];
