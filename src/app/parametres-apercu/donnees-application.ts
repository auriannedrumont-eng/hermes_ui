// Données des six entrées du groupe « Application » : Conversations, Modes,
// Appearance, General, Data & Privacy, System. Contenu repris de la maquette de
// référence (design/parametres-v6/05-trois-familles.html) et de l'arbre v4
// (design/parametres-v7/ARBORESCENCE-PARAMETRES-v4.md) : aucun réglage perdu,
// mais sur la ligne « nom + une chose à droite ». Un réglage n'a qu'une maison,
// celle que lui donne l'arbre v4. Données fictives.
import type { EntreeDonnees, EtatLecture, Exception, LigneDonnee } from "./donnees-types";
import { DEFAULT_PROMPTS } from "@/lib/modes";
import { DEMANDEE, FilUpdate, RECHARGEE, TERMINEE } from "./fil-update";
import { etatEcran } from "./donnees-ajouts";
import { VUE_DOCUMENTS, inventaire, recuperable, sansDocuments } from "./documents-generes";
import { ListeDocuments } from "./liste-documents";

const MODELES = ["hermes-4-70b", "hermes-4-405b", "glm-5.4", "glm-4.7"];
/** Les six premiers modèles du catalogue réel (`models:list`, ordre du service) — l'aperçu des
 *  favoris montre ces six rangées, comme le vrai écran ; l'application en a davantage (seul le
 *  haut de la liste est comparé, le reste est « d'un seul côté »). */
const MODELES_FAVORIS = [
  "anthropic/claude-fable-5.2",
  "anthropic/claude-opus-5.6",
  "anthropic/claude-sonnet-5.6",
  "anthropic/claude-haiku-5.5",
  "openai/gpt-6.3-astra",
  "openai/gpt-6.2-astra",
];
/** La note de l'état vide de l'écran Presets — le mot pour mot de l'application (`PRESETS_VIDE`,
 *  `reel/application/entree-conversations.ts`). */
const PRESETS_VIDE = 'No presets — set up the chat the way you like, then "Create a preset" to keep it at hand.';

// ── Conversations ─────────────────────────────────────────────────────────
// Trois plis gardent une porte réelle (06 §1.1) : le dossier de travail
// (hermes.conversations.defaultProject), le mode des nouvelles conversations
// (hermes.modes.defaultMode), et « Models & prompts » — les favoris
// (hermes.models.favorites), la bibliothèque de prompts (renvoi vers Hermes ›
// Instructions, 06 §7.2) et les presets (hermes.profiles). Les plis sans
// donnée réelle ni porte — Composer, Voice, During a turn, History, Documents,
// Usage statistics — sont retirés de l'aperçu (règle du lot 6 : l'aperçu perd
// ce qui n'a pas de porte).
export const CONVERSATIONS: EntreeDonnees = {
  id: "conversations",
  titre: "Conversations",
  plis: [
    {
      id: "conversations:dossier-de-travail",
      titre: "Working folder",
      valeur: "No folder",
      groupes: [
        {
          lignes: [
            // Un menu des dossiers réels : sans dossier choisi, la note dit ce qui bloque.
            {
              kind: "choix",
              nom: "Folder location",
              valeur: "No folder",
              options: ["No folder", "Hermes projects", "Showcase site"],
              placement: "No folder",
              note: "Until a folder is chosen, the first conversation is blocked.",
            },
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
          lignes: [{ kind: "choix", nom: "Mode for new conversations", valeur: "Chat", options: ["Chat", "Plan", "Code", "Compare", "Debate", "Council", "Auto"] }],
        },
      ],
    },
    {
      id: "conversations:modeles-et-prompts",
      titre: "Models & prompts",
      valeur: "3 favorites · 3 presets",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "Favorite models", valeur: "3 pinned", ecran: "conversations:modeles-favoris" },
            // La bibliothèque de prompts du système vit dans Hermes › Instructions : la ligne y renvoie (06 §7.2).
            { kind: "renvoi", nom: "Prompt library", cible: "Hermes › Instructions", entree: "hermes", ancre: "pli-hermes:instructions" },
            { kind: "porte", nom: "Presets", valeur: "3 presets", ecran: "conversations:presets" },
          ],
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "conversations:modeles-favoris",
      titre: "Favorite models",
      groupes: [
        {
          libelle: "Pinned at the top of the picker",
          lignes: MODELES_FAVORIS.map((nom, indice) => ({ kind: "interrupteur" as const, nom, valeur: indice < 3 })),
        },
      ],
    },
    {
      id: "conversations:presets",
      titre: "Presets",
      note: PRESETS_VIDE,
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Presets", valeur: "None", formulaire: true },
          ],
        },
      ],
      pied: [{ libelle: "Create a preset", variante: "plein", ouvre: "conversations:presets:nouveau" }],
    },
    {
      id: "conversations:presets:fiche:default",
      titre: "Default",
      resume: "hermes-4-70b · effort medium · approval on request · web on",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Not applied", libelle: "Apply", confirme: 'Preset "Default" applied — takes effect on the next turn.' },
            { kind: "bouton", nom: "Duplicate", libelle: "Duplicate", confirme: 'Preset duplicated: "Default (copy)".' },
            { kind: "bouton", nom: "Delete", libelle: "Delete", confirme: 'Preset "Default" deleted.' },
          ],
        },
      ],
    },
    {
      id: "conversations:presets:fiche:evening-code",
      titre: "Evening code",
      resume: "hermes-4-405b · effort high · auto approval · web off",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Not applied", libelle: "Apply", confirme: 'Preset "Evening code" applied — takes effect on the next turn.' },
            { kind: "bouton", nom: "Duplicate", libelle: "Duplicate", confirme: 'Preset duplicated: "Evening code (copy)".' },
            { kind: "bouton", nom: "Delete", libelle: "Delete", confirme: 'Preset "Evening code" deleted.' },
          ],
        },
      ],
    },
    {
      id: "conversations:presets:fiche:writing",
      titre: "Writing",
      resume: "glm-5.4 · approval on request · web on",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Not applied", libelle: "Apply", confirme: 'Preset "Writing" applied — takes effect on the next turn.' },
            { kind: "bouton", nom: "Duplicate", libelle: "Duplicate", confirme: 'Preset duplicated: "Writing (copy)".' },
            { kind: "bouton", nom: "Delete", libelle: "Delete", confirme: 'Preset "Writing" deleted.' },
          ],
        },
      ],
    },
    {
      id: "conversations:presets:nouveau",
      titre: "Create a preset",
      note: '"Create" captures the current settings; "Apply" puts them back instantly.',
      groupes: [
        {
          lignes: [
            { kind: "texte", nom: "Name", valeur: "", placement: "Preset name", max: 60, formulaire: true },
            { kind: "valeur", nom: "Will be captured", valeur: "hermes-4-70b · effort medium · approval on request · web on", formulaire: true },
          ],
        },
      ],
      pied: [
        { libelle: "Cancel", variante: "contour", ouvre: "conversations:presets" },
        { libelle: "Create", variante: "plein", ouvre: "conversations:presets", apres: "Preset created from the current settings." },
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
/** Le plafond réel d'une consigne (MAX_MODE_PROMPT_CHARS, lib/modes) : le compte « N / 4,000 » et « Reset ». */
const PLAFOND_CONSIGNE = 4_000;
/** Les exemples de consignes de l'aperçu SONT les défauts réels de `lib/modes` : le compte
 *  « N / 4,000 » lit la longueur du texte, donc un exemple plus court affichait un autre nombre
 *  (écart TEXTE au relevé c7-2d). Les lire dans `DEFAULT_PROMPTS` les garde à jour d'un seul endroit. */
const CONSIGNES: Record<"chat" | "plan" | "code", string> = {
  chat: DEFAULT_PROMPTS["chat.main"],
  plan: DEFAULT_PROMPTS["plan.main"],
  code: DEFAULT_PROMPTS["code.main"],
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
            { kind: "texte", nom: "Mode instructions", valeur: CONSIGNES.chat, placement: "E.g.: reply in French, briefly", lignes: 3, max: PLAFOND_CONSIGNE, reset: true },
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
            { kind: "texte", nom: "Mode instructions", valeur: CONSIGNES.plan, lignes: 3, max: PLAFOND_CONSIGNE, reset: true },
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
            { kind: "texte", nom: "Mode instructions", valeur: CONSIGNES.code, lignes: 3, max: PLAFOND_CONSIGNE, reset: true },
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
            { kind: "texte", nom: "Shared instructions", valeur: "", placement: "Optional", lignes: 3, max: PLAFOND_CONSIGNE, reset: true },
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
              valeur: DEFAULT_PROMPTS["debate.conseiller"],
              lignes: 3,
              max: PLAFOND_CONSIGNE,
              reset: true,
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
          lignes: [{ kind: "texte", nom: "Voice instructions", valeur: DEFAULT_PROMPTS["council.membre"], placement: "Optional", lignes: 3, max: PLAFOND_CONSIGNE, reset: true }],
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
            { kind: "texte", nom: "Debate", valeur: DEFAULT_PROMPTS["auto.debat"], lignes: 3, max: PLAFOND_CONSIGNE, reset: true, selon: "Preliminary debate" },
            { kind: "texte", nom: "Plan", valeur: DEFAULT_PROMPTS["auto.plan"], placement: "Optional", lignes: 3, max: PLAFOND_CONSIGNE, reset: true },
            { kind: "texte", nom: "Code", valeur: DEFAULT_PROMPTS["auto.code"], placement: "Optional", lignes: 3, max: PLAFOND_CONSIGNE, reset: true },
            { kind: "texte", nom: "Test", valeur: DEFAULT_PROMPTS["auto.test"], placement: "Optional", lignes: 3, max: PLAFOND_CONSIGNE, reset: true },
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
      valeur: "3 shortcuts",
      groupes: [
        {
          // Une valeur ne se cherche pas : la touche entre en alias pour la loupe.
          lignes: [
            { kind: "valeur", nom: "New conversation", valeur: "Ctrl+Shift+O", alias: ["Ctrl+Shift+O"] },
            { kind: "valeur", nom: "Open the command palette", valeur: "Ctrl+K", alias: ["Ctrl+K"] },
            // Une touche, deux effets dans l'ordre (chantier 7, 411) : le panneau ouvert
            // se ferme d'abord ; sans panneau ouvert, Échap arrête la réponse en cours.
            { kind: "valeur", nom: "Close the open panel, else stop the response", valeur: "Esc", alias: ["Esc"] },
          ],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {},
};

// ── Data & Privacy ──────────────────────────────────────────────────────
// À plat comme Appearance et General : les lignes se lisent sans clic. Un
// réglage sans source ne se dessine pas (DESIGN-EPURE §62) : le partage de
// diagnostic, la télémétrie, les préférences de l'application et la liste des
// liens publics (un lien se crée et se révoque depuis l'en-tête d'une
// conversation ; aucune liste n'existe). « Export or delete » n'a pas de porte
// dans les Paramètres — l'export et la suppression vivent dans le menu d'une
// conversation — : la ligne et son écran sont retirés (règle du lot 6).
// L'écran « Generated documents » dessine l'inventaire réel : ses compteurs,
// la recherche, le tri et le filtre par type en lignes (lot 6), puis la liste
// par projet (documents-generes.ts, lue dans la base le 23/12).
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
            // Les vrais fichiers se cherchent depuis la loupe : ils mènent à leur écran.
            { kind: "porte", nom: "Generated documents", alias: ["Storage", "invaders-neon.html", "2048-neon.html", "compteur-clics.html"], valeur: inventaire, ecran: "donnees:documents" },
            // Le réglage de vie privée du moteur vit dans Hermes › Privacy (DESIGN-EPURE §71) : le nom de l'entrée tient sa promesse.
            { kind: "renvoi", nom: "Privacy settings", cible: "Hermes › Privacy", entree: "hermes", ancre: "pli-hermes:privacy" },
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
        "Every file your conversations generated, grouped by project. Delete one file, or clean up a project's outdated versions — every deletion can be undone for 7 seconds.",
      note: "Clean up runs project by project; every deletion can be undone for 7 seconds.",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Inventory", valeur: inventaire },
            // Rien à récupérer quand tout est en dernière version : la ligne se retire.
            { kind: "valeur", nom: "Recoverable by cleaning up", valeur: recuperable, si: (etat) => !sansDocuments(etat) && recuperable(etat) !== "0 B" },
            // La barre de la page réelle : recherche, tri, filtre par type — des clés de vue que la liste lit.
            { kind: "texte", nom: "Search files", cle: VUE_DOCUMENTS.recherche, valeur: "", placement: "Search files…", formulaire: true },
            {
              kind: "choix",
              nom: "Sort versions",
              cle: VUE_DOCUMENTS.tri,
              valeur: "taille",
              options: [
                { valeur: "taille", libelle: "Size" },
                { valeur: "date", libelle: "Date" },
                { valeur: "nom", libelle: "Name" },
              ],
              formulaire: true,
            },
            {
              kind: "choix",
              nom: "File type",
              cle: VUE_DOCUMENTS.type,
              valeur: "All",
              options: [
                { valeur: "All", libelle: "All" },
                { valeur: "html", libelle: "HTML" },
              ],
              formulaire: true,
            },
          ],
        },
        // La liste par projet, dessinée à la main : les vrais fichiers, la corbeille à l'unité, l'annulation (DESIGN-EPURE §67).
        { lignes: [], complement: ListeDocuments },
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
// 6 h est celle du MOTEUR, déjà dans Hermes › Engine). Portes retirées au lot 3d :
// « What's new » et « Update history » — `system:update-log` est le journal du
// lanceur, pas un journal de versions (le lanceur n'écrit ni avant ni après) ;
// l'aperçu perd ce qui n'a pas de porte réelle. L'état de repos (Normal) est
// « Up to date », l'état réel de l'application servie (le dépôt local est en
// avance sur GitHub : `available` est nul).
const VERIFIEE = "systeme:application:verifiee";
/** À jour : au repos (état Normal de l'aperçu), au premier démarrage, ou après « Reload the page ». */
const aJour = (etat: EtatLecture) =>
  etat.lire(RECHARGEE) === true || etatEcran(etat) === "normal" || etatEcran(etat) === "premier-demarrage";
/** « Update » posé, le fil court (fil-update.tsx) : il pose TERMINEE quand la mise à jour est finie. */
const enCours = (etat: EtatLecture) => !aJour(etat) && etat.lire(DEMANDEE) === true && etat.lire(TERMINEE) !== true;
const installee = (etat: EtatLecture) => !aJour(etat) && etat.lire(TERMINEE) === true;
/** La pastille de la carte Application : un état et un seul, comme la vraie. */
const etatApplication = (etat: EtatLecture) =>
  aJour(etat) ? "Up to date" : enCours(etat) ? "Updating…" : installee(etat) ? "Update installed" : "Update available";
/** L'orange ne va qu'aux deux états qui attendent un geste. */
const exceptionApplication = (etat: EtatLecture): Exception | undefined => (aJour(etat) ? undefined : "action");
/** Le point du rail de System suit sa carte : allumé tant qu'elle attend — « Up to date » seul
 *  l'éteint (retouche du 26/12 : un échantillon fixe restait allumé après « Reload the page »). */
export const alarmeSysteme = (etat: EtatLecture): boolean => exceptionApplication(etat) === "action";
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
  ecrans: [],
  ecransNonDessines: {},
};

export const ENTREES_APPLICATION = [CONVERSATIONS, MODES, APPEARANCE, GENERAL, DONNEES, SYSTEME];
