// Épreuve des clés et des groupes d'outils de l'entrée Hermes (report de la
// maquette, chantier 3 lot 2 — DESIGN-EPURE §82) : ce que le service tire de
// la configuration du moteur, ce qu'il laisse remonter au fil, et ce qu'il
// laisse passer vers lui. AUCUN réseau : les formes sont jugées seules, sur
// des corps tels que le moteur les rend (portes lues dans son code, révision
// eee1db2 — docs/RELEVE-MOTEUR-PARAMETRES.md et DESIGN-EPURE §82).
import {
  groupesDepuis,
  listeApres,
  NOM_GROUPE,
  patchDe,
  valeurDans,
  valeursDepuis,
} from "../mini-services/hermes-chat/engine-hermes-reglages";
import {
  cleValide,
  clesValides,
  listeValide,
  metriquesValides,
  outilValide,
} from "../mini-services/hermes-chat/handlers/hermes-reglages-cles";
import {
  cleConnue,
  cleEcrivable,
  CLE_HERMES,
  CLES_HERMES,
  CLES_AUTOMATION,
  CLES_OUTILS,
  CLES_LIMITES,
  CLES_PERMISSIONS,
  CLES_TERMINAL,
  CLES_VIE_PRIVEE,
} from "../mini-services/hermes-chat/shared/cles-hermes";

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

// ── Des corps de la forme de ceux du moteur ─────────────────────────────────
// GET /api/config (défauts de config_defaults.py ; valeurs seules, seules
// leurs FORMES comptent ici).
const CORPS_CONFIG = {
  model: "glm-5.3-flash",
  providers: { zai: { api_key: "UNE-CLE-QUI-NE-DOIT-PAS-REMONTER" } },
  webapp: { port: 81 },
  agent: { max_turns: null, run_budget_seconds: null, budget_warning_ratio: 0.8 },
  approvals: { mode: "smart", deny: [] },
  command_allowlist: ["git status"],
  security: {
    website_blocklist: { enabled: false, domains: ["example.com"] },
    redact_secrets: true,
    redact_phone_numbers: true,
    allow_private_urls: false,
  },
  checkpoints: {
    enabled: false,
    max_snapshots: 20,
    max_total_size_mb: 500,
    max_file_size_mb: 10,
    auto_prune: true,
    retention_days: 30,
    min_interval_hours: 24,
  },
  privacy: { redact_pii: false },
  // Bloc `terminal` de config_defaults.py (l. 285-338) ; `ssh_host` absent des
  // défauts : il monte null (lue, absente), jamais « undefined ».
  terminal: { backend: "local", timeout: 180, docker_image: "nousresearch/hermes-sandbox:desktop" },
  telemetry: { shared_metrics: { enabled: false, send: false, endpoint: "https://example.invalid/v1/telemetry" } },
  monitoring: {
    install_id: "",
    gateway_health_export: { enabled: false },
    export: { otlp: { enabled: false, endpoint: "", headers_env: {} } },
  },
  tool_loop_guardrails: {
    warnings_enabled: true,
    hard_stop_enabled: false,
    non_interactive_hard_stop_enabled: true,
    warn_after: { exact_failure: 3, same_tool_failure: 3, idempotent_no_progress: 5 },
    hard_stop_after: { exact_failure: 5, same_tool_failure: 5, idempotent_no_progress: 10 },
    loop_caps: { max_web_searches: 0, max_subagents: 0 },
  },
  tool_output: { max_bytes: 50000, max_lines: 2000, max_line_length: 2000 },
  file_read_max_chars: 100000,
  context_file_max_chars: null,
  context_file_read_timeout: 2.0,
  worktrees: {
    archive_dirty: true,
    archive_max_file_mb: 50,
    archive_retention_days: 30,
    max_total_gb: 0,
    install_state_retention_days: 14,
  },
};

// GET /api/tools/toolsets (hermes_cli/web_routers/tools.py : name, label,
// description, platform, platform_label, enabled, available, configured, tools).
const CORPS_TOOLSETS = [
  {
    name: "web",
    label: "Web Search & Scraping",
    description: "web_search, web_extract",
    platform: "cli",
    platform_label: "CLI",
    enabled: true,
    available: true,
    configured: true,
    tools: ["web_search", "web_extract"],
  },
  {
    name: "image_gen",
    label: "Image Generation",
    description: "image_gen",
    platform: "cli",
    platform_label: "CLI",
    enabled: true,
    available: true,
    configured: false,
    tools: ["image_gen"],
  },
  { label: "sans nom", enabled: true },
  { name: "stt", label: "Speech-to-Text", description: "", enabled: false, configured: true },
];

(async () => {
  console.log("\nHermes — clés du moteur et groupes d'outils (chantier 3 lot 2)");

  console.log("\nLa table");
  // Lot 3 et chantier 4 : les blocs Automation et Tools & extensions se jugent
  // par leur propre épreuve (scripts/test-hermes-automatisation.ts,
  // scripts/test-outils-extensions.ts) ; ici, ils entrent dans la liste unique.
  const partout = [...CLES_PERMISSIONS, ...CLES_VIE_PRIVEE, ...CLES_LIMITES, ...CLES_AUTOMATION, ...CLES_OUTILS, ...CLES_TERMINAL];
  check("les six blocs ne se recouvrent pas", new Set(partout).size === partout.length);
  check("chaque clé des blocs est dans la table", partout.every((c) => cleConnue(c)));
  check("la liste unique est celle des six blocs", egal(CLES_HERMES, partout));
  check("chaque ligne a un nom", Object.values(CLE_HERMES).every((r) => r.libelle.length > 3));
  check("une clé inconnue n'est pas connue", !cleConnue("webapp.port") && !cleConnue("model") && !cleConnue("__proto__"));
  check("seules les clés en lecture seule ou de la porte consent ne s'écrivent pas", !cleEcrivable("approvals.mode") && !cleEcrivable("monitoring.install_id") && !cleEcrivable("telemetry.shared_metrics.send") && cleEcrivable("checkpoints.enabled"));

  console.log("\nLectures");
  const valeurs = valeursDepuis(CORPS_CONFIG, CLES_HERMES);
  check("rien que les clés de la table ne remonte", egal(Object.keys(valeurs).sort(), [...CLES_HERMES].sort()));
  check("le modèle, les fournisseurs, le port ne remontent pas", !("model" in valeurs) && !("providers" in valeurs) && !("webapp" in valeurs) && !JSON.stringify(valeurs).includes("UNE-CLE"));
  check("une clé à points se lit au fond", valeurs["tool_loop_guardrails.warn_after.exact_failure"] === 3 && valeurs["monitoring.export.otlp.endpoint"] === "");
  check("un interrupteur éteint reste « faux », jamais « absent »", valeurs["checkpoints.enabled"] === false && valeurs["privacy.redact_pii"] === false);
  check("« sans limite » reste null", valeurs["agent.max_turns"] === null && valeurs["context_file_max_chars"] === null);
  check("une liste reste une liste", egal(valeurs["security.website_blocklist.domains"], ["example.com"]) && egal(valeurs.command_allowlist, ["git status"]));
  check("un nombre illisible se lit null", valeurDans({ a: "texte" }, "a") === "texte" && valeursDepuis({ file_read_max_chars: "beaucoup" }, ["file_read_max_chars"]).file_read_max_chars === null);
  check("une clé absente chez le moteur remonte null (lue, absente), jamais undefined", valeursDepuis({}, ["context_file_read_timeout"]).context_file_read_timeout === null);
  check("un faux état ne se fabrique pas", valeursDepuis({ checkpoints: { enabled: "oui" } }, ["checkpoints.enabled"])["checkpoints.enabled"] === null && valeursDepuis({ command_allowlist: "une chaîne" }, ["command_allowlist"]).command_allowlist === null && valeursDepuis({ approvals: { mode: 4 } }, ["approvals.mode"])["approvals.mode"] === null);
  check("le corps n'est pas un objet : rien ne monte", egal(valeursDepuis("Erreur 500", CLES_HERMES), {}));

  check("UNE clé à points ne part que par ses points", egal(patchDe("tool_output.max_bytes", 40000), { tool_output: { max_bytes: 40000 } }) && egal(patchDe("file_read_max_chars", 1), { file_read_max_chars: 1 }));
  check(
    "la liste après ajout, sans doublon, après retrait, et l'illisible",
    egal(listeApres(["a", "b"], "c"), ["a", "b", "c"]) &&
      listeApres(["a"], "a") === "sans-changement" &&
      egal(listeApres(["a", "b"], undefined, "a"), ["b"]) &&
      egal(listeApres(undefined, "x"), ["x"]) &&
      egal(listeApres([], undefined, "x"), []) &&
      listeApres("pas une liste", "x") === null
  );

  const groupes = groupesDepuis(CORPS_TOOLSETS);
  check("les groupes d'outils se lisent, un sans nom est écarté", groupes !== null && groupes.length === 3 && groupes.every((g) => g.name));
  check("l'état et la clé manquante sont gardés", groupes !== null && groupes[0].enabled && groupes[0].configured && !groupes[1].configured && groupes[1].enabled && !groupes[2].enabled);
  check("un corps qui n'est pas une liste : rien", groupesDepuis({ error: "x" }) === null && groupesVides());

  console.log("\nÉcritures — une clé");
  const snapshot = cleValide({ cle: "checkpoints.max_snapshots", valeur: 30 });
  check("un nombre entre ses bornes passe", !("error" in snapshot) && snapshot.valeur === 30);
  check("hors bornes ou à virgule, refusé", "error" in cleValide({ cle: "checkpoints.max_snapshots", valeur: 0 }) && "error" in cleValide({ cle: "checkpoints.max_snapshots", valeur: 2.5 }) && "error" in cleValide({ cle: "agent.max_turns", valeur: 100_001 }));
  check("là où la clé peut manquer, null passe (« No cap »)", !("error" in cleValide({ cle: "agent.max_turns", valeur: null })) && !("error" in cleValide({ cle: "context_file_max_chars", valeur: null })));
  check("là où elle ne peut pas, null est refusé", "error" in cleValide({ cle: "checkpoints.max_snapshots", valeur: null }));
  check("la part d'avertissement : entre 0.01 et 0.99", !("error" in cleValide({ cle: "agent.budget_warning_ratio", valeur: 0.8 })) && "error" in cleValide({ cle: "agent.budget_warning_ratio", valeur: 0 }) && "error" in cleValide({ cle: "agent.budget_warning_ratio", valeur: 1 }) && "error" in cleValide({ cle: "agent.budget_warning_ratio", valeur: 1.5 }));
  const eteint = cleValide({ cle: "security.redact_secrets", valeur: false });
  check("un interrupteur éteint part comme « faux »", !("error" in eteint) && eteint.valeur === false);
  check("un interrupteur ne prend pas un mot", "error" in cleValide({ cle: "security.redact_secrets", valeur: "off" }) && "error" in cleValide({ cle: "security.redact_secrets" }));
  const adresse = cleValide({ cle: "monitoring.export.otlp.endpoint", valeur: "  http://collector:4318/v1/traces " });
  check("un texte court passe, débarrassé de ses espaces ; vide = effacé", !("error" in adresse) && adresse.valeur === "http://collector:4318/v1/traces" && !("error" in cleValide({ cle: "monitoring.export.otlp.endpoint", valeur: "" })));
  check("un texte trop long est refusé", "error" in cleValide({ cle: "monitoring.export.otlp.endpoint", valeur: "x".repeat(301) }));
  check("une liste ne passe pas par la clé", "error" in cleValide({ cle: "command_allowlist", valeur: ["git status"] }));
  check("le mode d'approbation et l'identifiant d'install sont lus, pas écrits", "error" in cleValide({ cle: "approvals.mode", valeur: "off" }) && "error" in cleValide({ cle: "monitoring.install_id", valeur: "x" }));
  check("les métriques passent par leur porte", "error" in cleValide({ cle: "telemetry.shared_metrics.enabled", valeur: true }) && "error" in cleValide({ cle: "telemetry.shared_metrics.send", valeur: true }));
  check("ce que l'entrée Hermes n'écrira jamais", ["webapp.port", "model", "providers", "skills", "platform_toolsets.cli", "approvals"].every((c) => "error" in cleValide({ cle: c, valeur: true })));
  check("une clé inconnue est refusée, jamais ignorée", "error" in cleValide({ cle: "inconnue", valeur: 1 }) && "error" in cleValide({}) && "error" in cleValide(null) && "error" in cleValide({ cle: "", valeur: 1 }));

  console.log("\nÉcritures — une liste");
  const ajout = listeValide({ cle: "command_allowlist", ajouter: "git status" });
  check("ajouter une ligne passe", !("error" in ajout) && ajout.ajouter === "git status" && ajout.retirer === undefined);
  const retrait = listeValide({ cle: "approvals.deny", retirer: "git push --force*" });
  check("retirer une ligne passe", !("error" in retrait) && retrait.retirer === "git push --force*" && retrait.ajouter === undefined);
  check("ni l'un ni l'autre, ou les deux : refusés", "error" in listeValide({ cle: "command_allowlist" }) && "error" in listeValide({ cle: "command_allowlist", ajouter: "a", retirer: "a" }));
  check("un nom de site n'a pas d'espace", "error" in listeValide({ cle: "security.website_blocklist.domains", ajouter: "example.com autre" }) && !("error" in listeValide({ cle: "security.website_blocklist.domains", ajouter: "example.com" })));
  check("une commande, si", !("error" in listeValide({ cle: "command_allowlist", ajouter: "git push --force*" })));
  check("une ligne trop longue est refusée", "error" in listeValide({ cle: "command_allowlist", ajouter: "x".repeat(301) }));
  check("une clé qui n'est pas une liste est refusée", "error" in listeValide({ cle: "checkpoints.enabled", ajouter: "a" }) && "error" in listeValide({ cle: "webapp.port", ajouter: "a" }));

  console.log("\nÉcritures — les métriques et les outils");
  const deux = metriquesValides({ enabled: true, send: true });
  check("les deux interrupteurs passent", !("error" in deux) && deux.enabled && deux.send);
  const sansCollecte = metriquesValides({ enabled: false, send: true });
  check("l'envoi sans la collecte est ramené à l'envoi éteint", !("error" in sansCollecte) && !sansCollecte.enabled && !sansCollecte.send);
  check("une valeur qui n'est pas un interrupteur est refusée", "error" in metriquesValides({ enabled: "true", send: false }) && "error" in metriquesValides(null));

  const outil = outilValide({ name: "web", enabled: false });
  check("un groupe et son interrupteur passent", !("error" in outil) && outil.name === "web" && outil.enabled === false);
  check("un nom qui n'est pas un groupe est refusé", ["", "../web", "a/b", "a.b", "web extra", "WEB", "x".repeat(65), "a?b=1"].every((n) => "error" in outilValide({ name: n, enabled: true })));
  check("le nom gardé par l'expression du chemin", NOM_GROUPE.test("discord_admin") && NOM_GROUPE.test("computer_use") && !NOM_GROUPE.test("a-b"));
  check("un interrupteur qui n'en est pas un est refusé", "error" in outilValide({ name: "web", enabled: "true" }) && "error" in outilValide({ name: "web" }));

  console.log("\nTerminal — les quatre clés du bloc `terminal` (lot 2 de l'appariement)");
  check(
    "quatre clés, toutes dans la table, toutes écrivables par la porte générique",
    CLES_TERMINAL.length === 4 && CLES_TERMINAL.every((c) => cleConnue(c) && cleEcrivable(c) && CLES_HERMES.includes(c))
  );
  const terminal = valeursDepuis(CORPS_CONFIG, CLES_TERMINAL);
  check(
    "le lieu, le délai et l'image se lisent au fond du bloc ; l'hôte SSH absent monte null",
    terminal["terminal.backend"] === "local" && terminal["terminal.timeout"] === 180 && terminal["terminal.docker_image"] === "nousresearch/hermes-sandbox:desktop" && terminal["terminal.ssh_host"] === null
  );
  check("sans bloc terminal chez le moteur : tout monte null", CLES_TERMINAL.every((c) => valeursDepuis({ model: "x" }, CLES_TERMINAL)[c] === null));
  const lieu = cleValide({ cle: "terminal.backend", valeur: "docker" });
  check("un des trois lieux passe ; un bac à sable du moteur ou un mot est refusé", !("error" in lieu) && lieu.valeur === "docker" && ["modal", "Local", "", 1].every((v) => "error" in cleValide({ cle: "terminal.backend", valeur: v })));
  const delai = cleValide({ cle: "terminal.timeout", valeur: 60 });
  check("le délai passe entre 1 s et 1 h ; 0, null ou une minute et demi sont refusés", !("error" in delai) && delai.valeur === 60 && [0, 3601, null, 1.5].every((v) => "error" in cleValide({ cle: "terminal.timeout", valeur: v })));
  const image = cleValide({ cle: "terminal.docker_image", valeur: "python:3.12" });
  check("l'image est un texte court, vide permis", !("error" in image) && image.valeur === "python:3.12" && !("error" in cleValide({ cle: "terminal.docker_image", valeur: "" })) && "error" in cleValide({ cle: "terminal.docker_image", valeur: "x".repeat(201) }));
  const hote = cleValide({ cle: "terminal.ssh_host", valeur: "" });
  check("l'hôte SSH s'efface par un texte vide (la clé manque aux défauts du moteur) ; le délai, lui, ne s'efface pas", !("error" in hote) && hote.valeur === "" && "error" in cleValide({ cle: "terminal.timeout", valeur: null }));
  check("UNE clé du bloc ne part que par ses points, en fusion profonde", egal(patchDe("terminal.backend", "ssh"), { terminal: { backend: "ssh" } }) && egal(patchDe("terminal.ssh_host", "hote.example"), { terminal: { ssh_host: "hote.example" } }));

  console.log("\nLecture demandée");
  check("des clés connues passent", !("error" in clesValides({ cles: ["agent.max_turns", "checkpoints.enabled"] })));
  check("une clé inconnue dans la demande est refusée", "error" in clesValides({ cles: ["agent.max_turns", "providers"] }) && "error" in clesValides({ cles: [1] }));
  check("sans liste, refusé", "error" in clesValides({}) && "error" in clesValides(null));

  console.log(`\n${passed} réussites, ${failed} échecs`);
  process.exit(failed ? 1 : 0);
})();

function groupesVides(): boolean {
  return groupesDepuis([])?.length === 0;
}
