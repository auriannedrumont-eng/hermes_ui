// Épreuve du bloc « Tools & extensions » (report de la maquette, chantier 4
// lot 1 — DESIGN-EPURE §84) : les hooks shell que le service tire de la porte
// du moteur et ce qu'il laisse passer vers elle, les neuf clés des trois blocs
// fermés (MCP servers, Plugins, Hooks), et ce que les titres annoncent fermés.
// AUCUN réseau : les formes sont jugées seules, sur des corps tels que le
// moteur les rend (portes lues dans son code et mesurées le 27/12 —
// docs/RELEVE-MOTEUR-PARAMETRES.md).
import { hooksDepuis, NOM_EVENEMENT } from "../mini-services/hermes-chat/engine-hermes-outils";
import { nouveauHookValide, retraitHookValide } from "../mini-services/hermes-chat/handlers/hermes-outils";
import { cleValide } from "../mini-services/hermes-chat/handlers/hermes-reglages-cles";
import { valeursDepuis } from "../mini-services/hermes-chat/engine-hermes-reglages";
import {
  CLES_HERMES,
  CLES_OUTILS,
  cleConnue,
  cleEcrivable,
  CLE_HERMES,
} from "../mini-services/hermes-chat/shared/cles-hermes";
import { annonceDepots, annonceHooks, COMPTE_HOOKS, COMPTE_MCP, COMPTE_PLUGINS } from "../src/components/settings/outils-annonces";

let passed = 0;
let failed = 0;
function check(label: string, ok: boolean, detail = "") {
  if (ok) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
  }
}
const egal = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const refuse = (r: unknown): boolean => typeof r === "object" && r !== null && "error" in r;

// ── Des corps de la forme de ceux du moteur ─────────────────────────────────
// GET /api/ops/hooks (hermes_cli/web_routers/ops.py l.704) : les hooks
// configurés, chacun {event, matcher, command, timeout, allowed, approved_at,
// executable}, et VALID_HOOKS (hermes_cli/plugins.py l.113) — 48 noms, lus
// dans la source du moteur cloné le 27/12.
const VALID_HOOKS = [
  "agent_loop_stopped", "api_request_error", "gateway_platform_event", "kanban_task_blocked",
  "kanban_task_claimed", "kanban_task_completed", "on_human_input_request", "on_human_input_resolved",
  "on_interim_message", "on_kanban_dispatch_tick", "on_kanban_task_updated", "on_kanban_worker_exited",
  "on_kanban_worker_spawned", "on_kanban_worker_stale_claim", "on_room_member_activity", "on_session_delete",
  "on_session_end", "on_session_finalize", "on_session_open", "on_session_reset", "on_session_start",
  "on_skill_lifecycle", "on_stream_delta", "on_stream_end", "on_stream_start", "post_api_request",
  "post_approval_response", "post_auxiliary_call", "post_compaction", "post_curator_run",
  "post_gateway_admission", "post_llm_call", "post_tool_call", "pre_api_request", "pre_approval_request",
  "pre_auxiliary_call", "pre_command", "pre_gateway_dispatch", "pre_llm_call", "pre_tool_call",
  "pre_transcription", "pre_verify", "subagent_start", "subagent_stop", "transform_api_error_classification",
  "transform_llm_output", "transform_terminal_output", "transform_tool_result",
];
const CORPS_HOOKS_VIDE = { hooks: [], valid_events: VALID_HOOKS };
const CORPS_HOOKS = {
  hooks: [
    { event: "pre_tool_call", matcher: null, command: "python notify.py", timeout: 30, allowed: true, approved_at: "2026-12-27T10:00:00", executable: true },
    { event: "on_session_start", matcher: "*", command: "echo bonjour", timeout: null, allowed: false, approved_at: null, executable: false },
    { event: "post_tool_call", matcher: null, command: "", timeout: 30, allowed: true, approved_at: null, executable: true },
    "pas-un-hook",
  ],
  valid_events: VALID_HOOKS,
};

// GET /api/config — le sous-ensemble mesuré le 27/12 : tout au défaut.
const CORPS_CONFIG = {
  model: { provider: "zai", default: "glm-5.4" },
  mcp_discovery_timeout: 1.5,
  mcp: { auto_reload_on_config_change: true, discovery_concurrency: 4 },
  plugins: {
    clone_timeout_seconds: 300,
    hook_callback_timeout: 30,
    load_timeout_seconds: 10,
    auto_update_check_hours: 24,
    auto_apply: false,
    isolation: "in_process",
    host: { launcher: [] },
  },
  hooks_auto_accept: false,
};

// ── 1. Les hooks, depuis le corps de la porte ───────────────────────────────
console.log("Hooks — lecture de GET /api/ops/hooks");
const vide = hooksDepuis(CORPS_HOOKS_VIDE);
check("au repos : liste vide, 48 événements", vide !== null && vide.hooks.length === 0 && vide.evenements.length === 48);
const lu = hooksDepuis(CORPS_HOOKS);
check(
  "deux hooks retenus, sous leur forme à l'écran (consentement compris)",
  lu !== null &&
    egal(lu.hooks, [
      { evenement: "pre_tool_call", commande: "python notify.py", approuve: true },
      { evenement: "on_session_start", commande: "echo bonjour", approuve: false },
    ]),
  JSON.stringify(lu)
);
check("un hook sans commande et une entrée qui n'en est pas un sont sautés", lu !== null && lu.hooks.length === 2);
const bruite = hooksDepuis({ hooks: [], valid_events: [VALID_HOOKS[0], 7, "", null] });
check("les événements non textuels sont écartés", bruite !== null && egal(bruite.evenements, [VALID_HOOKS[0]]));
check(
  "un corps qui n'est pas celui de la porte rend null — jamais une liste vide mensongère",
  [null, undefined, [], "hooks", {}, { hooks: [] }, { valid_events: [] }, { hooks: "x", valid_events: [] }].every(
    (c) => hooksDepuis(c) === null
  )
);
check(
  "les 48 noms de VALID_HOOKS passent la forme d'un événement",
  VALID_HOOKS.length === 48 && VALID_HOOKS.every((n) => NOM_EVENEMENT.test(n))
);

// ── 2. Ce que le service laisse passer vers la porte ────────────────────────
console.log("\nHooks — les valideurs des gestes");
check(
  "un hook bien formé passe, approuvé d'office (absent = approuvé)",
  egal(nouveauHookValide({ evenement: "pre_tool_call", commande: "  python notify.py " }), {
    evenement: "pre_tool_call",
    commande: "python notify.py",
    approuver: true,
  })
);
check(
  "l'écran peut refuser l'approbation explicitement",
  egal(nouveauHookValide({ evenement: "pre_tool_call", commande: "x", approuver: false }), {
    evenement: "pre_tool_call",
    commande: "x",
    approuver: false,
  })
);
check(
  "événement refusé : vide, absent, avec espace, majuscule, tiret, trop long",
  ["", "pre tool", "Pre_Tool_Call", "pre-tool-call", "a".repeat(65)].every((e) =>
    refuse(nouveauHookValide({ evenement: e, commande: "x" }))
  ) && refuse(nouveauHookValide({ commande: "x" })) && refuse(nouveauHookValide(undefined))
);
check(
  "commande refusée : vide, absente, deux lignes, plus de 1 000 signes",
  refuse(nouveauHookValide({ evenement: "pre_tool_call", commande: "   " })) &&
    refuse(nouveauHookValide({ evenement: "pre_tool_call" })) &&
    refuse(nouveauHookValide({ evenement: "pre_tool_call", commande: "a\nb" })) &&
    refuse(nouveauHookValide({ evenement: "pre_tool_call", commande: "a\r\nb" })) &&
    refuse(nouveauHookValide({ evenement: "pre_tool_call", commande: "x".repeat(1001) }))
);
check(
  "1 000 signes passent ; un tiret, un point, une espace, une variable passent",
  !refuse(nouveauHookValide({ evenement: "post_compaction", commande: "x".repeat(1000) })) &&
    !refuse(nouveauHookValide({ evenement: "post_compaction", commande: "$HOME/scripts/notify.py --once" }))
);
check(
  "retrait : l'événement et la commande tels que lus passent ; l'un sans l'autre est refusé",
  egal(retraitHookValide({ evenement: "pre_tool_call", commande: "python notify.py" }), {
    evenement: "pre_tool_call",
    commande: "python notify.py",
  }) &&
    refuse(retraitHookValide({ evenement: "pre_tool_call" })) &&
    refuse(retraitHookValide({ commande: "x" })) &&
    refuse(retraitHookValide(null))
);

// ── 3. Les neuf clés des trois blocs ────────────────────────────────────────
console.log("\nClés — la table et ses portes");
check(
  "neuf clés, toutes connues, toutes lisibles et écrivables par la porte une clé par geste",
  CLES_OUTILS.length === 9 &&
    CLES_OUTILS.every((c) => cleConnue(c) && cleEcrivable(c) && CLES_HERMES.includes(c))
);
const n = (cle: string, valeur: unknown) => cleValide({ cle, valeur });
check(
  "« First-turn wait for servers (s) » : 1,5 et 0 passent ; 61, une chaîne, un négatif sont refusés",
  !refuse(n("mcp_discovery_timeout", 1.5)) && !refuse(n("mcp_discovery_timeout", 0)) && !refuse(n("mcp_discovery_timeout", 60)) &&
    refuse(n("mcp_discovery_timeout", 61)) && refuse(n("mcp_discovery_timeout", "1.5")) && refuse(n("mcp_discovery_timeout", -1))
);
check(
  "« Servers connected at once » : 4 et 0 (illimité) passent ; 33 et 1,5 sont refusés",
  !refuse(n("mcp.discovery_concurrency", 4)) && !refuse(n("mcp.discovery_concurrency", 0)) &&
    refuse(n("mcp.discovery_concurrency", 33)) && refuse(n("mcp.discovery_concurrency", 1.5))
);
check(
  "« Update check every (hours) » : 24 et 0 (off) passent ; 169 et -1 sont refusés",
  !refuse(n("plugins.auto_update_check_hours", 24)) && !refuse(n("plugins.auto_update_check_hours", 0)) &&
    refuse(n("plugins.auto_update_check_hours", 169)) && refuse(n("plugins.auto_update_check_hours", -1))
);
check(
  "« Apply updates without asking » : true et false passent ; « yes » et 1 sont refusés",
  !refuse(n("plugins.auto_apply", true)) && !refuse(n("plugins.auto_apply", false)) &&
    refuse(n("plugins.auto_apply", "yes")) && refuse(n("plugins.auto_apply", 1))
);
const isolation = CLE_HERMES["plugins.isolation"];
const optionsIso = typeof isolation.forme === "object" && "choix" in isolation.forme ? isolation.forme.choix.options : [];
check(
  "« Third-party plugins run » : un menu fermé de deux choix, dans l'ordre de la maquette",
  egal(optionsIso, [
    { valeur: "in_process", libelle: "In the engine process" },
    { valeur: "host", libelle: "In a separate host" },
  ])
);
check(
  "isolation : « in_process » et « host » passent tels quels ; « sandbox », vide, null sont refusés",
  egal(n("plugins.isolation", "in_process"), { cle: "plugins.isolation", valeur: "in_process" }) &&
    !refuse(n("plugins.isolation", "host")) &&
    refuse(n("plugins.isolation", "sandbox")) && refuse(n("plugins.isolation", "")) && refuse(n("plugins.isolation", null))
);
check(
  "« Clone timeout (s) » : 300 passe ; 9 et 3 601 sont refusés",
  !refuse(n("plugins.clone_timeout_seconds", 300)) && refuse(n("plugins.clone_timeout_seconds", 9)) && refuse(n("plugins.clone_timeout_seconds", 3601))
);
check(
  "« Load timeout (s) » : 10 et 0 (aucun) passent ; 601 est refusé",
  !refuse(n("plugins.load_timeout_seconds", 10)) && !refuse(n("plugins.load_timeout_seconds", 0)) && refuse(n("plugins.load_timeout_seconds", 601))
);
check(
  "« Plugin hook timeout (s) » : 30 et 0 (aucun) passent ; -1 et 601 sont refusés",
  !refuse(n("plugins.hook_callback_timeout", 30)) && !refuse(n("plugins.hook_callback_timeout", 0)) &&
    refuse(n("plugins.hook_callback_timeout", -1)) && refuse(n("plugins.hook_callback_timeout", 601))
);
check(
  "« Accept new hook commands without asking » : false et true passent ; 0 est refusé",
  !refuse(n("hooks_auto_accept", false)) && !refuse(n("hooks_auto_accept", true)) && refuse(n("hooks_auto_accept", 0))
);
check("la clé d'un réglage hors tableau reste refusée (rien ne passe par effraction)", refuse(n("mcp.auto_reload_on_config_change", true)));

// ── 4. Lecture : les valeurs telles que le moteur les rend ──────────────────
console.log("\nClés — lecture d'une configuration du moteur");
const valeurs = valeursDepuis(CORPS_CONFIG, CLES_OUTILS);
check(
  "les neuf valeurs au défaut se lisent : 1,5 ; 4 ; 24 ; faux ; « in_process » ; 300 ; 10 ; 30 ; faux",
  valeurs["mcp_discovery_timeout"] === 1.5 &&
    valeurs["mcp.discovery_concurrency"] === 4 &&
    valeurs["plugins.auto_update_check_hours"] === 24 &&
    valeurs["plugins.auto_apply"] === false &&
    valeurs["plugins.isolation"] === "in_process" &&
    valeurs["plugins.clone_timeout_seconds"] === 300 &&
    valeurs["plugins.load_timeout_seconds"] === 10 &&
    valeurs["plugins.hook_callback_timeout"] === 30 &&
    valeurs["hooks_auto_accept"] === false,
  JSON.stringify(valeurs)
);
const sansBloc = valeursDepuis({ model: { provider: "zai" } }, CLES_OUTILS);
check(
  "sans `mcp`, `plugins` ni la clé des hooks : tout se lit nul — jamais un défaut deviné",
  CLES_OUTILS.every((c) => sansBloc[c] === null),
  JSON.stringify(sansBloc)
);
const ailleurs = valeursDepuis(
  { mcp_discovery_timeout: 3, mcp: { discovery_concurrency: 0 }, plugins: { isolation: "host", auto_apply: true } },
  CLES_OUTILS
);
check(
  "une valeur fixée ailleurs se lit telle quelle (3 ; 0 ; « host » ; vrai), pas remplacée par le défaut",
  ailleurs["mcp_discovery_timeout"] === 3 &&
    ailleurs["mcp.discovery_concurrency"] === 0 &&
    ailleurs["plugins.isolation"] === "host" &&
    ailleurs["plugins.auto_apply"] === true
);
const formeIso = CLE_HERMES["plugins.isolation"].forme;
const isoHorsOptions =
  typeof formeIso === "object" && "choix" in formeIso
    ? valeursDepuis({ plugins: { isolation: "subprocess" } }, ["plugins.isolation"])["plugins.isolation"]
    : undefined;
check("une valeur hors options se lit telle quelle (« subprocess ») — l'écran la montre, il ne la masque pas", isoHorsOptions === "subprocess");
check("un corps qui n'est pas une configuration ne rend rien", Object.keys(valeursDepuis([1, 2], CLES_OUTILS)).length === 0);

// ── 5. Ce que les titres annoncent fermés ───────────────────────────────────
console.log("\nAnnonces — blocs fermés");
check(
  "« Add a repository or server » : rien au repos (liste vide ou pas encore lue), « N tools added » ensuite",
  annonceDepots([]) === undefined && annonceDepots(undefined) === undefined &&
    annonceDepots([{ id: "a" }]) === "1 tool added" && annonceDepots([{ id: "a" }, { id: "b" }, { id: "c" }]) === "3 tools added"
);
check(
  "« Event hooks » : rien au repos, « N hooks added » ensuite",
  annonceHooks([]) === undefined && annonceHooks(undefined) === undefined &&
    annonceHooks([{ evenement: "pre_tool_call", commande: "x", approuve: true }]) === "1 hook added" &&
    annonceHooks([
      { evenement: "pre_tool_call", commande: "x", approuve: true },
      { evenement: "post_tool_call", commande: "y", approuve: false },
    ]) === "2 hooks added"
);
check(
  "les trois blocs de clés disent leur compte : 2, 6, 1",
  COMPTE_MCP === "2 settings" && COMPTE_PLUGINS === "6 settings" && COMPTE_HOOKS === "1 setting"
);

console.log(`\n${passed} passé(s), ${failed} échec(s)`);
process.exit(failed ? 1 : 0);
