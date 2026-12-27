// Tools & extensions — l'entrée « outils » du panneau réel (un nom ou une adresse :
// Hermes trouve et installe), rouverte dans l'aperçu pour que le report ne la perde
// pas (retirée au lot 281 : « ça vit dans Outils et extensions »). À plat comme
// General : en tête « What Hermes can do », du panneau réel, dont les trois lignes sont
// des liens vers l'entrée où le réglage vit ; un titre qui ouvre l'écran des dépôts et
// serveurs ajoutés ; fermés en bas, les réglages du moteur que le panneau réel ne montre
// pas encore — serveurs MCP, plugins, hooks — lus dans hermes_cli/config_defaults.py du
// moteur cloné dans l'app, et hooks.md.
// Les liens ne répètent aucun réglage : un réglage a une maison (DESIGN-EPURE §14) ; un
// ACCÈS au réglage peut vivre dans le panneau qui en parle — la demande de
// l'utilisatrice du 24/12 (393).
// État réel de l'app le 24/12 : aucun dépôt ni serveur ajouté (table des extensions
// vide), config.yaml sans mcp, plugins ni hooks — tout au défaut du moteur. Rien
// d'autre ne se dessine : la liste se remplit par le geste.
// Hors de l'aperçu, et pourquoi : mcp.auto_reload_on_config_change (lu seulement par
// « hermes info » dans ce moteur), mcp_single_query_discovery_timeout (la requête
// seule du CLI, jamais l'app).
import { objetsProviders } from "./donnees-providers";
import type { BoutonPied, CibleRenvoi, EcranDonnee, EntreeDonnees, EtatLecture, EtatPage } from "./donnees-types";

/** Les noms saisis dans « Repositories & servers » (groupe 0, ligne 0 de l'écran) :
 *  la porte du pli, la fiche et son « Remove » les relisent. */
export const CLE_LISTE = "outils:ajouter:0:0:ajouts";
/** La fiche ouverte — laquelle : « Remove » la lit. */
export const CLE_OUTIL_OUVERT = "outils:ouvert";
/** Les commandes ajoutées dans « Event hooks » (groupe 0, ligne 1). */
export const CLE_HOOKS = "outils:hooks-evenements:0:1:ajouts";

const liste = (etat: EtatLecture, cle: string): string[] => {
  const v = etat.lire(cle);
  return Array.isArray(v) ? v.filter((n): n is string => typeof n === "string") : [];
};

const nombreAjoutes = (cle: string, mot: string) => (etat: EtatLecture): string | undefined => {
  const n = liste(etat, cle).length;
  return n === 0 ? undefined : `${n} ${mot}${n > 1 ? "s" : ""} added`;
};

/** Ce que le champ a résolu : une adresse de serveur (https://, hôte:port), un dépôt
 *  (owner/repo, github.com/…) — ou un nom nu, dont la page attend dans Providers. */
const natureDe = (nom: string): "serveur" | "depot" | "fournisseur" => {
  if (/^[a-z][a-z0-9+.-]*:\/\/|^[\w.-]+:\d+(\/|$)/i.test(nom)) return "serveur";
  return nom.includes("/") ? "depot" : "fournisseur";
};
const ficheDe = (nom: string) => `outils:${natureDe(nom)}`;

const retirer = (etat: EtatPage) => {
  const ouvert = String(etat.lire(CLE_OUTIL_OUVERT) ?? "");
  etat.changer(CLE_LISTE, liste(etat, CLE_LISTE).filter((nom) => nom !== ouvert));
};
const PIED_RETIRER: BoutonPied = {
  libelle: "Remove",
  variante: "contour",
  apres: "Removed — no longer loaded on the next restart. This can't be undone.",
  action: retirer,
  ecrit: true,
};

/** Les événements qu'un hook shell peut écouter : VALID_HOOKS du moteur (hermes_cli/plugins.py). */
const EVENEMENTS = [
  "agent_loop_stopped",
  "api_request_error",
  "gateway_platform_event",
  "kanban_task_blocked",
  "kanban_task_claimed",
  "kanban_task_completed",
  "on_human_input_request",
  "on_human_input_resolved",
  "on_interim_message",
  "on_kanban_dispatch_tick",
  "on_kanban_task_updated",
  "on_kanban_worker_exited",
  "on_kanban_worker_spawned",
  "on_kanban_worker_stale_claim",
  "on_room_member_activity",
  "on_session_delete",
  "on_session_end",
  "on_session_finalize",
  "on_session_open",
  "on_session_reset",
  "on_session_start",
  "on_skill_lifecycle",
  "on_stream_delta",
  "on_stream_end",
  "on_stream_start",
  "post_api_request",
  "post_approval_response",
  "post_auxiliary_call",
  "post_compaction",
  "post_curator_run",
  "post_gateway_admission",
  "post_llm_call",
  "post_tool_call",
  "pre_api_request",
  "pre_approval_request",
  "pre_auxiliary_call",
  "pre_command",
  "pre_gateway_dispatch",
  "pre_llm_call",
  "pre_tool_call",
  "pre_transcription",
  "pre_verify",
  "subagent_start",
  "subagent_stop",
  "transform_api_error_classification",
  "transform_llm_output",
  "transform_terminal_output",
  "transform_tool_result",
];

const ECRAN_AJOUTER: EcranDonnee = {
  id: "outils:ajouter",
  titre: "Repositories & servers",
  groupes: [
    {
      lignes: [
        {
          kind: "ajout",
          nom: "Add",
          placement: "A name (tavily) or an address (GitHub repository, https)",
          libelle: "Add",
          etat: "Added",
          vide: "No repository or server yet — paste an address in the field above.",
          fiche: { ecran: ficheDe, cle: CLE_OUTIL_OUVERT },
          ecrit: true,
          attend: "redemarrage",
        },
      ],
    },
  ],
};

const FICHE_DEPOT: EcranDonnee = {
  id: "outils:depot",
  titre: "Repository",
  groupes: [
    {
      lignes: [
        { kind: "interrupteur", nom: "Enabled", valeur: true, attend: "redemarrage", ecrit: true },
        { kind: "bouton", nom: "Pin to this version", libelle: "Pin", apres: "Pinned", ecrit: true },
        {
          kind: "bouton",
          nom: "Check",
          libelle: "Check",
          apres: "Nothing to report",
          note: "\"Check\" pulls the latest repository changes.",
          ecrit: true,
        },
      ],
    },
  ],
  pied: [PIED_RETIRER],
};

const FICHE_SERVEUR: EcranDonnee = {
  id: "outils:serveur",
  titre: "Server",
  groupes: [
    {
      lignes: [{ kind: "interrupteur", nom: "Enabled", valeur: true, attend: "redemarrage", ecrit: true }],
    },
  ],
  pied: [PIED_RETIRER],
};

/** « Open its page » : la fiche, chez Providers, du fournisseur qui porte ce nom quand il y a
 *  déjà une carte — sinon son entrée (retouche du 26/12 : le lien ouvrait Providers sans la fiche). */
const pageDuFournisseur = (etat: EtatLecture): CibleRenvoi => {
  const nom = String(etat.lire(CLE_OUTIL_OUVERT) ?? "").trim().toLowerCase();
  const objet = objetsProviders(etat).find((candidat) => candidat.donnees.nom.toLowerCase() === nom);
  return objet ? { entree: "providers", ecran: `providers:fiche:${objet.donnees.id}` } : { entree: "providers" };
};

const FICHE_FOURNISSEUR: EcranDonnee = {
  id: "outils:fournisseur",
  titre: "Waiting in Providers",
  note: "Its page is waiting in Providers — add its key there.",
  groupes: [
    {
      lignes: [
        {
          kind: "renvoi",
          nom: "Open its page",
          valeur: "Providers",
          cible: "Providers",
          entree: "providers",
          selonEtat: pageDuFournisseur,
        },
      ],
    },
  ],
  pied: [PIED_RETIRER],
};

const ECRAN_HOOKS: EcranDonnee = {
  id: "outils:hooks-evenements",
  titre: "Event hooks",
  note: "A hook runs each time its event fires. The first run of a new command asks for consent.",
  groupes: [
    {
      lignes: [
        { kind: "choix", nom: "Event", valeur: "pre_tool_call", options: EVENEMENTS },
        {
          kind: "ajout",
          nom: "Command",
          placement: "A shell command",
          libelle: "Add",
          etat: "Asks before the first run",
          vide: "No hook yet.",
          ecrit: true,
        },
      ],
    },
  ],
};

export const OUTILS: EntreeDonnees = {
  id: "outils",
  titre: "Tools & extensions",
  plat: true,
  plis: [
    // Ce que Hermes sait faire, comme dans le panneau réel — en liens (choix de
    // l'utilisatrice, 24/12) : la place se lit à droite, un clic ouvre le panneau du
    // réglage (retouche 400 : l'écran quand le réglage y vit, pas le pli qui le porte)
    // et met sa ligne en vue.
    {
      id: "outils:capacites",
      titre: "What Hermes can do",
      valeur: "3 links",
      entete: true,
      groupes: [
        {
          lignes: [
            { kind: "renvoi", nom: "Web search", cible: "Hermes › Web search", entree: "hermes", ancre: "h-recherche-web-interrupteur" },
            { kind: "renvoi", nom: "Image analysis", cible: "Hermes › Tool access", entree: "hermes", ancre: "h-acces-outils-vision" },
            { kind: "renvoi", nom: "Skills", cible: "Skills", entree: "skills" },
          ],
        },
      ],
    },
    // Un titre qui ouvre l'écran des dépôts et serveurs, du même rang que les trois plis
    // fermés (choix de l'utilisatrice, 24/12) : rien à droite au repos, « N tools added »
    // après le geste.
    {
      id: "outils:depots",
      titre: "Add a repository or server",
      valeur: nombreAjoutes(CLE_LISTE, "tool"),
      ecran: "outils:ajouter",
      groupes: [],
    },
    // Les clés du moteur, à leur défaut ; l'alias est le nom de la clé — la loupe la cherche.
    {
      id: "outils:mcp",
      titre: "MCP servers",
      valeur: "2 settings",
      avance: true,
      groupes: [
        {
          note: "When a conversation opens, Hermes looks for the servers added above: how long it waits for them on the first turn, and how many it connects at once (0 = unlimited). Applies to new conversations.",
          lignes: [
            {
              kind: "compteur",
              nom: "First-turn wait for servers (s)",
              valeur: 1.5,
              min: 0,
              max: 60,
              pas: 0.5,
              attend: "conversation",
              ecrit: true,
              alias: ["mcp_discovery_timeout"],
            },
            {
              kind: "compteur",
              nom: "Servers connected at once (0 = unlimited)",
              valeur: 4,
              min: 0,
              max: 32,
              attend: "conversation",
              ecrit: true,
              alias: ["discovery_concurrency"],
            },
          ],
        },
      ],
    },
    {
      id: "outils:plugins",
      titre: "Plugins",
      valeur: "6 settings",
      avance: true,
      groupes: [
        {
          note: "Plugins extend Hermes with tools of their own. These lines are read when Hermes starts: they take effect after it restarts. The two timeouts apply at once.",
          lignes: [
            {
              kind: "compteur",
              nom: "Update check every (hours, 0 = off)",
              valeur: 24,
              min: 0,
              max: 168,
              attend: "redemarrage",
              ecrit: true,
              alias: ["auto_update_check_hours"],
            },
            {
              kind: "interrupteur",
              nom: "Apply updates without asking",
              valeur: false,
              attend: "redemarrage",
              ecrit: true,
              alias: ["auto_apply"],
            },
            {
              kind: "choix",
              nom: "Third-party plugins run",
              valeur: "In the engine process",
              options: ["In the engine process", "In a separate host"],
              attend: "redemarrage",
              ecrit: true,
              alias: ["isolation", "in_process", "host"],
            },
            {
              kind: "compteur",
              nom: "Clone timeout (s)",
              valeur: 300,
              min: 10,
              max: 3600,
              ecrit: true,
              alias: ["clone_timeout_seconds"],
            },
            {
              kind: "compteur",
              nom: "Load timeout (s, 0 = none)",
              valeur: 10,
              min: 0,
              max: 600,
              attend: "redemarrage",
              ecrit: true,
              alias: ["load_timeout_seconds"],
            },
            {
              kind: "compteur",
              nom: "Plugin hook timeout (s, 0 = none)",
              valeur: 30,
              min: 0,
              max: 600,
              attend: "session",
              ecrit: true,
              alias: ["hook_callback_timeout"],
            },
          ],
        },
      ],
    },
    {
      id: "outils:hooks",
      titre: "Hooks",
      valeur: "1 setting",
      avance: true,
      groupes: [
        {
          lignes: [
            {
              kind: "interrupteur",
              nom: "Accept new hook commands without asking",
              valeur: false,
              ecrit: true,
              alias: ["hooks_auto_accept"],
            },
            {
              kind: "porte",
              nom: "Event hooks",
              valeur: nombreAjoutes(CLE_HOOKS, "hook"),
              ecran: "outils:hooks-evenements",
            },
          ],
        },
      ],
    },
  ],
  ecrans: [ECRAN_AJOUTER, FICHE_DEPOT, FICHE_SERVEUR, FICHE_FOURNISSEUR, ECRAN_HOOKS],
  ecransNonDessines: {},
};
