// Données des six entrées du groupe « Application » : Conversations, Modes,
// Appearance, General, Data & Privacy, System. Contenu repris de la maquette de
// référence (design/parametres-v6/05-trois-familles.html) et de l'arbre v4
// (design/parametres-v7/ARBORESCENCE-PARAMETRES-v4.md) : aucun réglage perdu,
// mais sur la ligne « nom + une chose à droite ». Un réglage n'a qu'une maison,
// celle que lui donne l'arbre v4. Données fictives.
import type { EntreeDonnees, EtatLecture, Exception, LigneDonnee, LigneEcran } from "./donnees-types";
import { DEMANDEE, FilUpdate, RECHARGEE, TERMINEE } from "./fil-update";
import { etatEcran } from "./donnees-ajouts";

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
      valeur: "148 messages",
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
// Ce qu'un pli fermé annonce se déduit de l'état, jamais d'une valeur recopiée.
const MODELE_PAR_DEFAUT = "Main model";
const OPTIONS_MODELE: string[] = [MODELE_PAR_DEFAUT, ...MODELES, "Web AI chat"];
const OPTIONS_VOIX: string[] = [MODELE_PAR_DEFAUT, ...MODELES];
const cleModele = (mode: string) => `modes:${mode}:0:0`;
const cleConsigne = (mode: string) => `modes:${mode}:0:1`;
const CONSIGNES: Record<"chat" | "plan" | "code", string> = {
  chat: "",
  plan: "Propose a numbered plan before any action. Wait for my approval before changing anything.",
  code: "Read the file before editing it. Run the tests after each change and show the result.",
};
/** L'annonce d'un mode simple : son modèle, et « Custom instructions » quand une consigne existe —
 *  la même règle pour Chat, Plan et Code (« Main model · Custom instructions », « Web AI chat »). */
const annonceModeSimple =
  (mode: "chat" | "plan" | "code") =>
  (etat: EtatLecture): string => {
    const modele = (etat.lire(cleModele(mode)) as string | undefined) ?? MODELE_PAR_DEFAUT;
    const consigne = (etat.lire(cleConsigne(mode)) as string | undefined) ?? CONSIGNES[mode];
    return [modele, consigne.trim() ? "Custom instructions" : ""].filter(Boolean).join(" · ");
  };
const nombre = (etat: EtatLecture, cle: string, defaut: number) =>
  (etat.lire(cle) as number | undefined) ?? defaut;
const CLE_TOURS = "modes:debat:0:0";
const CLE_MEMBRES = "modes:conseil:0:0";
const CLE_DEBAT_PREALABLE = "modes:auto:0:0";
const membresDuConseil = (etat: EtatLecture) => nombre(etat, CLE_MEMBRES, 3);
/** Une voix de Compare ne prend pas le modèle de l'autre : deux modèles distincts sont requis pour comparer. */
const optionsVoixCompare =
  (cleAutre: string, defautAutre: string) =>
  (etat: EtatLecture): string[] =>
    MODELES.filter((m) => m !== ((etat.lire(cleAutre) as string | undefined) ?? defautAutre));
/** Le Conseil a un membre par lettre, A à E ; sa ligne se montre quand le compte le nomme. */
const MEMBRES_DU_CONSEIL = ["A", "B", "C", "D", "E"].map((lettre, indice) => ({
  kind: "choix" as const,
  nom: `Member ${lettre}`,
  valeur: MODELE_PAR_DEFAUT,
  options: OPTIONS_VOIX,
  alias: ["Default voice models"],
  si: (etat: EtatLecture) => indice < membresDuConseil(etat),
}));

export const MODES: EntreeDonnees = {
  id: "modes",
  titre: "Modes",
  plis: [
    {
      id: "modes:chat",
      titre: "Chat",
      valeur: annonceModeSimple("chat"),
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Mode model", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_MODELE, alias: ["Default mode models"] },
            { kind: "texte", nom: "Mode instructions", valeur: CONSIGNES.chat, placement: "E.g.: reply in French, briefly", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:plan",
      titre: "Plan",
      valeur: annonceModeSimple("plan"),
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Mode model", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_MODELE, alias: ["Default mode models"] },
            { kind: "texte", nom: "Mode instructions", valeur: CONSIGNES.plan, lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:code",
      titre: "Code",
      valeur: annonceModeSimple("code"),
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Mode model", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_MODELE, alias: ["Default mode models"] },
            { kind: "texte", nom: "Mode instructions", valeur: CONSIGNES.code, lignes: 3 },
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
            { kind: "choix", nom: "Voice A", valeur: "hermes-4-405b", options: optionsVoixCompare("modes:comparer:0:1", "hermes-4-70b"), alias: ["Models A and B", "Default voice models"] },
            { kind: "choix", nom: "Voice B", valeur: "hermes-4-70b", options: optionsVoixCompare("modes:comparer:0:0", "hermes-4-405b"), alias: ["Default voice models"] },
            { kind: "texte", nom: "Shared instructions", valeur: "", placement: "Optional", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:debat",
      titre: "Debate",
      valeur: (etat) => `${nombre(etat, CLE_TOURS, 3)} turns`,
      groupes: [
        {
          lignes: [
            { kind: "compteur", nom: "Default turns", valeur: 3, min: 3, max: 10, alias: ["Debate rounds"] },
            { kind: "compteur", nom: "Statement length (characters)", valeur: 2000, min: 500, max: 8000, pas: 500, alias: ["Length of a statement"] },
            { kind: "valeur", nom: "Advisor angles", valeur: "Skeptic, Pragmatist, Innovator" },
          ],
        },
        {
          libelle: "Voice models",
          lignes: [
            { kind: "choix", nom: "Skeptic", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_VOIX, alias: ["Default voice models"] },
            { kind: "choix", nom: "Pragmatist", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_VOIX, alias: ["Default voice models"] },
            { kind: "choix", nom: "Innovator", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_VOIX, alias: ["Default voice models"] },
            { kind: "choix", nom: "Judge", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_VOIX, alias: ["Default voice models"] },
          ],
        },
        {
          lignes: [
            {
              kind: "texte",
              nom: "Voice instructions",
              valeur: "One statement per turn, {angle}, {tours} turns in total.",
              lignes: 3,
              note: "{angle} = the advisor's stance · {tours} = the number of debate turns",
            },
          ],
        },
      ],
    },
    {
      id: "modes:conseil",
      titre: "Council",
      valeur: (etat) => `${membresDuConseil(etat)} members`,
      groupes: [
        {
          lignes: [{ kind: "compteur", nom: "Default members", valeur: 3, min: 2, max: 5, alias: ["Council members"] }],
          note: "Read-only: members answer without being able to change anything — only the chair writes the final response.",
        },
        {
          libelle: "Voice models",
          lignes: [
            ...MEMBRES_DU_CONSEIL,
            { kind: "choix", nom: "Chair", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_VOIX, alias: ["Default voice models"] },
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
      valeur: (etat) => `${((etat.lire(CLE_DEBAT_PREALABLE) as boolean | undefined) ?? true) ? 4 : 3} steps`,
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Preliminary debate", valeur: true },
            { kind: "compteur", nom: "Retries after failure", valeur: 2, min: 0, max: 3, alias: ["Auto retries"] },
          ],
        },
        {
          libelle: "Step models",
          lignes: [
            { kind: "choix", nom: "Debate", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_VOIX, selon: "Preliminary debate", alias: ["Default voice models"] },
            { kind: "choix", nom: "Plan", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_VOIX, alias: ["Default voice models"] },
            { kind: "choix", nom: "Code", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_VOIX, alias: ["Default voice models"] },
            { kind: "choix", nom: "Test", valeur: MODELE_PAR_DEFAUT, options: OPTIONS_VOIX, alias: ["Default voice models"] },
          ],
        },
        {
          libelle: "Step instructions",
          lignes: [
            { kind: "texte", nom: "Debate", valeur: "Frame the need in three short questions before proposing.", lignes: 3, selon: "Preliminary debate" },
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
// Plat : Theme, In the conversation, Columns. Un réglage sans source (panneau réel, registre,
// moteur) ne se dessine pas (DESIGN-EPURE §60) : Fonts & size, Increased contrast, Animations,
// Timestamp before each message et Tool verbosity sont retirés de l'écran — l'arbre v4 garde
// les deux premiers comme chantiers. Le registre dit « Sidebar width » / « Sidebar hidden
// (desktop) » : la loupe les cherche (alias), l'écran dit la colonne. « Models in the steps »
// n'a rien à habiter sans « Steps in the conversation » (selon).
export const APPEARANCE: EntreeDonnees = {
  id: "appearance",
  titre: "Appearance",
  plat: true,
  plis: [
    {
      id: "appearance:theme",
      titre: "Theme",
      valeur: "Dark",
      groupes: [
        {
          lignes: [{ kind: "segmente", nom: "Theme", valeur: "Dark", options: ["System", "Light", "Dark"] }],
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
            { kind: "interrupteur", nom: "Steps in the conversation", valeur: true },
            { kind: "interrupteur", nom: "Models in the steps", valeur: true, selon: "Steps in the conversation" },
            { kind: "interrupteur", nom: "Context gauge", valeur: true },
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
            { kind: "curseur", nom: "Conversations column width", valeur: 19, min: 12, max: 34, unite: "%", alias: ["Sidebar width"] },
            { kind: "interrupteur", nom: "Conversations column hidden", valeur: false, alias: ["Sidebar hidden", "Sidebar hidden (desktop)"] },
          ],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {},
};

// ── General ───────────────────────────────────────────────────────────────
// Arbre v4 : Notifications, Keyboard shortcuts — à plat comme Appearance : six
// lignes se lisent sans clic. Un réglage sans source ne se dessine pas
// (DESIGN-EPURE §61) : langue de l'interface (aucun choix de langue dans
// l'application), rouvrir la dernière conversation, lancer avec Windows (le
// lanceur n'écrit aucun démarrage), alertes de mise à jour (le point de la
// molette renvoie à System), Ctrl+, (aucune touche n'ouvre les réglages),
// fonctions en essai (le labo se rejoint par une adresse).
// Sources du son et du clignotement : lib/notify.ts — les deux ne jouent que
// la page en arrière-plan ; les raccourcis sont ceux de gesteClavier (page
// d'accueil) : Ctrl+Maj+O démarre une conversation, Échap ferme le panneau des
// artefacts, puis arrête la réponse en cours.
export const GENERAL: EntreeDonnees = {
  id: "general",
  titre: "General",
  plat: true,
  plis: [
    {
      id: "general:notifications",
      titre: "Notifications",
      valeur: "Sound and flash on",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "End-of-response sound", valeur: true },
            { kind: "interrupteur", nom: "Flash the tab title when a response ends", valeur: true },
          ],
          note: "Sound and flash play when Hermes Web is in the background.",
        },
      ],
    },
    {
      id: "general:raccourcis-clavier",
      titre: "Keyboard shortcuts",
      valeur: "4 shortcuts",
      groupes: [
        {
          // Une valeur ne se cherche pas : la touche entre en alias pour la loupe.
          lignes: [
            { kind: "valeur", nom: "New conversation", valeur: "Ctrl+Shift+O", alias: ["Ctrl+Shift+O"] },
            { kind: "valeur", nom: "Open the command palette", valeur: "Ctrl+K", alias: ["Ctrl+K"] },
            { kind: "valeur", nom: "Close the open panel", valeur: "Esc", alias: ["Esc"] },
            { kind: "valeur", nom: "Stop the response in progress", valeur: "Esc", alias: ["Esc"] },
          ],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {},
};

// ── Data & Privacy ──────────────────────────────────────────────────────
// Arbre v4 : Storage, Export & delete, Shared links, Data sharing. À plat
// comme Appearance et General : trois lignes se lisent sans clic. Un réglage
// sans source ne se dessine pas (DESIGN-EPURE §62) : le partage de diagnostic
// et la télémétrie (le diagnostic de l'application se copie, rien ne s'envoie),
// les préférences de l'application (aucun export, import ou remise à zéro), la
// liste des liens publics (un lien se crée et se révoque depuis l'en-tête d'une
// conversation ; aucune liste n'existe). Sources : la page Storage réelle (les
// versions par projet, le nettoyage PAR projet, l'annulation de 7 secondes), et
// l'export d'une conversation — Markdown, JSON ou PDF — dans son menu.
const sansDocuments = (etat: EtatLecture) => {
  const ecran = etatEcran(etat);
  return ecran === "vide" || ecran === "premier-demarrage";
};
/** Les tailles en Mo, comme les écrit la page Storage (« 12 MB », « 7.4 MB »). */
const mo = (n: number) => (n === 0 ? "0 B" : Number.isInteger(n) ? `${n} MB` : `${n.toFixed(1)} MB`);
const PROJETS = [
  { nom: "Hermes projects", versions: 21, taille: 7.4, vieilles: 6, recup: 1.2 },
  { nom: "Showcase site", versions: 11, taille: 3.1, vieilles: 4, recup: 0.6 },
  { nom: "Sales tracking", versions: 6, taille: 1.5, vieilles: 2, recup: 0.3 },
];
const nettoyes = (etat: EtatLecture) => PROJETS.filter((_, i) => etat.lire(`donnees:documents:1:${i}:fait`) === true);
/** Ce qu'un nettoyage a déjà libéré. */
const recupFait = (etat: EtatLecture) => nettoyes(etat).reduce((n, p) => n + p.recup, 0);
/** L'inventaire suit le geste : chaque projet nettoyé retire ses versions dépassées. */
const inventaire = (etat: EtatLecture) => {
  if (sansDocuments(etat)) return "No documents yet";
  const faits = nettoyes(etat);
  const versions = PROJETS.reduce((n, p) => n + p.versions, 0) - faits.reduce((n, p) => n + p.vieilles, 0);
  return `${versions} versions · ${mo(PROJETS.reduce((n, p) => n + p.taille, 0) - recupFait(etat))}`;
};
/** Ce que le nettoyage peut encore libérer : nul quand tout est nettoyé. */
const recuperable = (etat: EtatLecture) => mo(PROJETS.reduce((n, p) => n + p.recup, 0) - recupFait(etat));
const CONVERSATIONS_EXEMPLES = ["Pricing page rewrite", "Roadmap draft", "Support macro", "Release notes"];
const supprimee = (etat: EtatLecture, titre: string) => etat.lire(`donnees:supprime:${titre}`) === true;
/** Sans conversation à montrer : premier démarrage, vide, ou tout a été supprimé par le geste. */
const aucune = (etat: EtatLecture) => sansDocuments(etat) || CONVERSATIONS_EXEMPLES.every((titre) => supprimee(etat, titre));
const desConversations = (etat: EtatLecture) => !aucune(etat);
/** Ce que montre la liste tant qu'aucun geste ne l'a pas déplacée. */
const PREMIERE = CONVERSATIONS_EXEMPLES[0];

export const DONNEES: EntreeDonnees = {
  id: "donnees",
  titre: "Data & Privacy",
  plat: true,
  plis: [
    {
      id: "donnees:vos-donnees",
      titre: "Your data",
      valeur: inventaire,
      groupes: [
        {
          lignes: [
            // « Storage » est le nom de la page réelle : la loupe le cherche, l'écran garde le sien.
            { kind: "porte", nom: "Generated documents", alias: ["Storage"], valeur: inventaire, ecran: "donnees:documents" },
            { kind: "porte", nom: "Export or delete", alias: ["Export a conversation", "Delete a conversation"], valeur: (etat) => (aucune(etat) ? "No conversations yet" : undefined), ecran: "donnees:exporter-ou-supprimer" },
            { kind: "valeur", nom: "Public links", valeur: "From a conversation's header", alias: ["Public link", "Revoke"] },
          ],
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "donnees:documents",
      titre: "Generated documents",
      resume:
        "All documents generated by your conversations, grouped by project. Outdated versions can be cleaned up; pinned documents are always kept.",
      note: "Clean up runs project by project; every deletion can be undone for 7 seconds.",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Inventory", valeur: inventaire },
            { kind: "valeur", nom: "Recoverable by cleaning up", valeur: recuperable, si: (etat) => !sansDocuments(etat) },
          ],
        },
        {
          libelle: "By project",
          lignes: PROJETS.map((p): LigneEcran => ({
            kind: "bouton",
            nom: p.nom,
            note: `${p.versions} versions · ${mo(p.taille)} · ${p.vieilles} outdated`,
            libelle: "Clean up",
            apres: `${p.vieilles} versions deleted · ${mo(p.recup)} freed`,
            marque: "donnees:documents:nettoyage",
            // Le geste se cherche par son nom (« Clean up »), pas par celui du projet.
            alias: ["Clean up"],
            ecrit: true,
            si: (etat) => !sansDocuments(etat),
          })),
        },
      ],
      pied: [
        {
          libelle: "Undo",
          variante: "contour",
          ecrit: true,
          apres: "Undo done.",
          si: (etat) => etat.lire("donnees:documents:nettoyage") === true,
          action: (etat) => {
            PROJETS.forEach((_, i) => etat.changer(`donnees:documents:1:${i}:fait`, false));
            etat.changer("donnees:documents:nettoyage", false);
          },
        },
      ],
    },
    {
      id: "donnees:exporter-ou-supprimer",
      titre: "Export or delete",
      groupes: [
        {
          lignes: [
            // Sans conversation (premier démarrage, vide), l'écran le dit : la liste d'exemples ne se montre pas.
            { kind: "valeur", nom: "Conversations", valeur: "None yet", si: aucune },
            {
              kind: "choix",
              nom: "Conversation",
              valeur: PREMIERE,
              options: (etat) => CONVERSATIONS_EXEMPLES.filter((titre) => !supprimee(etat, titre)),
              si: desConversations,
              formulaire: true,
            },
            { kind: "segmente", nom: "Format", valeur: "Markdown", options: ["Markdown", "JSON", "PDF"], si: desConversations, formulaire: true },
            // L'export télécharge depuis le navigateur : il n'attend pas le moteur.
            { kind: "bouton", nom: "Export", libelle: "Export…", confirme: "Conversation exported.", si: desConversations },
          ],
        },
      ],
      pied: [
        {
          libelle: "Delete…",
          variante: "contour",
          ecrit: true,
          apres: "Conversation deleted.",
          si: desConversations,
          action: (etat, ecran) => {
            // La liste ne retient son choix qu'après un geste : sans lui, c'est la première conversation.
            const cle = `${ecran.id}:0:1`;
            const titre = etat.lire(cle) ?? PREMIERE;
            if (typeof titre !== "string") return;
            etat.changer(`donnees:supprime:${titre}`, true);
            const reste = CONVERSATIONS_EXEMPLES.filter((t) => t !== titre && !supprimee(etat, t));
            if (reste.length > 0) etat.changer(cle, reste[0]);
          },
        },
      ],
    },
  ],
  ecransNonDessines: {},
};

// ── System ────────────────────────────────────────────────────────────────
// Arbre : App updates, Health check — l'application et son service ; le moteur
// vit dans Hermes › Engine. Les deux cartes de la page System réelle
// (system-section.tsx, sante-card.tsx) : un état en pastille et UN bouton par
// état ; la liste des contrôles que le lanceur écrit au démarrage
// (desktop/runtime/sante.json). Sans source, retirés (DESIGN-EPURE §63) :
// « Installed version » (l'application ne montre pas sa version),
// « Automatic check » et « Check frequency » (la vérification automatique des
// 6 h est celle du MOTEUR, déjà dans Hermes › Engine), « Update history »
// (aucun journal de versions n'existe). Le fil en direct d'une mise à jour et
// l'état « Interrupted » restent à bâtir (§63).
const VERIFIEE = "systeme:application:verifiee";
/** À jour : au premier démarrage, ou après « Reload the page ». */
const aJour = (etat: EtatLecture) => etat.lire(RECHARGEE) === true || etatEcran(etat) === "premier-demarrage";
/** « Update » posé, le fil court (fil-update.tsx) : il pose TERMINEE quand la mise à jour est finie. */
const enCours = (etat: EtatLecture) => !aJour(etat) && etat.lire(DEMANDEE) === true && etat.lire(TERMINEE) !== true;
const installee = (etat: EtatLecture) => !aJour(etat) && etat.lire(TERMINEE) === true;
/** La pastille de la carte Application : un état et un seul, comme la vraie. */
const etatApplication = (etat: EtatLecture) =>
  aJour(etat) ? "Up to date" : enCours(etat) ? "Updating…" : installee(etat) ? "Update installed" : "Update available";
/** L'orange ne va qu'aux deux états qui attendent un geste. */
const exceptionApplication = (etat: EtatLecture): Exception | undefined => (aJour(etat) ? undefined : "action");
/** Ce que le lanceur a vérifié au dernier démarrage : ses sept contrôles, puis son verdict. */
const CONTROLES: [string, string][] = [
  ["Git (in the folder)", "2.51.0 — updates and agent install active"],
  ["Portable Python (in the folder)", "3.14.3 — no dependency on Windows' Python"],
  ["pip (in the portable)", "OK"],
  ["Interface runtime (bun)", "OK"],
  ["Gateway (caddy)", "OK"],
  ["Write permission on the folder", "OK"],
  ["Disk space", "355.6 GB free"],
  ["Hermes agent", "certified"],
  ["Checks responding", "4/4"],
];

/** Ce que la mise à jour apporte : les commits entre les deux révisions — le lanceur connaît
 *  `$before` et `$upstream` (hermes-ui.ps1), l'application lit `git log` entre les deux. Ici les
 *  quatre vrais envois du 23/12 (371 à 374), sujets traduits de leur français d'origine. */
const CHANGEMENTS: [string, string][] = [
  ["Settings preview — Data & Privacy: first pass — nothing fake on screen, flat entry on the real Storage, what writes waits (371)", "Dec 23, 01:32"],
  ["Docs — Data & Privacy: critique and first pass, journal 371 and 372, section 62, lexicon, POSITION.md (372)", "Dec 23, 02:00"],
  ["Settings preview — System: first pass — the two real cards, one state and one button per state, nothing fake on screen (373)", "Dec 23, 02:20"],
  ["Docs — System: critique and first pass, journal 373 and 374, section 63, lexicon, POSITION.md (374)", "Dec 23, 02:26"],
];
/** Une mise à jour a été installée dans cet aperçu (le fil a fini) : la carte dit ce qui est entré.
 *  Au premier démarrage, rien ne l'a été aujourd'hui — le changelog parle de « cette version ». */
const installeAujourdhui = (etat: EtatLecture) => etat.lire(TERMINEE) === true;

export const SYSTEME: EntreeDonnees = {
  id: "systeme",
  titre: "System",
  plis: [
    {
      id: "systeme:application",
      titre: "Application",
      valeur: etatApplication,
      exception: exceptionApplication,
      groupes: [
        {
          lignes: [
            {
              kind: "valeur",
              nom: "Last check",
              valeur: (etat) => (etat.lire(VERIFIEE) === true ? "Just now. Your version is the latest." : "Today at 09:12. Your version is the latest."),
              si: aJour,
            },
            {
              kind: "bouton",
              nom: "Update",
              alias: ["Updating", "Checking"],
              // La phrase de la vraie carte, mot pour mot.
              note: 'Installed by the little program "Hermes Web" that launched the app: it picks up the request within 15 seconds, updates everything, then restarts on its own. If you had modified any of the app\'s files, they are set aside in a dated backup — never lost.',
              libelle: "Update",
              apres: "Request sent.",
              si: (etat) => !aJour(etat) && etat.lire(DEMANDEE) !== true,
            },
            {
              kind: "bouton",
              nom: "Reload the page",
              libelle: "Reload",
              apres: "Up to date — last check today at 09:12. Your version is the latest.",
              marque: RECHARGEE,
              // La phrase de la vraie carte une fois la mise à jour finie.
              note: "Done at 09:13 — your conversations and settings are untouched.",
              si: installee,
            },
            {
              kind: "bouton",
              nom: "Check now",
              libelle: "Check now",
              apres: "Checked just now — your version is the latest.",
              marque: VERIFIEE,
              si: aJour,
            },
            // Le changelog : les commits entre les deux révisions, avant et après l'installation (DESIGN-EPURE §65).
            {
              kind: "porte",
              nom: "What's new",
              valeur: (etat) => (installeAujourdhui(etat) ? "4 changes installed today at 09:13" : aJour(etat) ? "4 changes in this version" : "4 changes to install"),
              ecran: "systeme:nouveautes",
              si: (etat) => !enCours(etat),
            },
            {
              kind: "porte",
              nom: "Update history",
              alias: ["changelog", "versions"],
              valeur: (etat) => (installeAujourdhui(etat) ? "2 updates" : "1 update"),
              ecran: "systeme:historique",
              si: (etat) => !enCours(etat),
            },
          ],
          // Le fil en direct : sous la ligne « Update », de la demande au verdict (DESIGN-EPURE §64).
          complement: FilUpdate,
        },
      ],
    },
    {
      id: "systeme:demarrage",
      titre: "Last startup",
      valeur: "All on · today at 09:10",
      groupes: [
        {
          note: "What the launcher checked before turning anything on — the same list as in its window.",
          lignes: CONTROLES.map(([nom, valeur], i): LigneDonnee => ({
            kind: "valeur",
            nom,
            valeur,
            // Les états de la carte se cherchent par son verdict.
            alias: i === CONTROLES.length - 2 ? ["All on", "In progress", "Interrupted", "Startup stopped"] : undefined,
          })),
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "systeme:nouveautes",
      titre: "What's new in this update",
      resume: "One line per change this update brings, oldest first.",
      groupes: [
        { lignes: CHANGEMENTS.map(([texte, date]): LigneEcran => ({ kind: "valeur", nom: texte, valeur: date, entier: true })) },
      ],
    },
    {
      id: "systeme:historique",
      titre: "Update history",
      resume: "Each update the little program installed on this machine.",
      groupes: [
        {
          lignes: [
            // La seule mise à jour datée que le lanceur a gardée (desktop/runtime/maj-sauvegarde-20261123-173402).
            // Pas de « · » dans un nom : la couverture le lit comme un diacritique (U+00B7) et le retire.
            { kind: "valeur", nom: "Update installed — your local changes were set aside, changes not recorded", valeur: "Nov 23, 17:34", entier: true },
            { kind: "valeur", nom: "Update installed — 4 changes, see What's new", valeur: "Today at 09:13", entier: true, si: installeAujourdhui },
          ],
        },
      ],
    },
  ],
  ecransNonDessines: {},
};

export const ENTREES_APPLICATION = [CONVERSATIONS, MODES, APPEARANCE, GENERAL, DONNEES, SYSTEME];
