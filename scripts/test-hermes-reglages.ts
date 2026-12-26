// Épreuve des réglages de l'agent Hermes (report de la maquette, chantier 3
// lot 1 — DESIGN-EPURE §81) : ce que le service tire des réponses du moteur
// et ce qu'il laisse passer vers lui. AUCUN réseau : les formes sont jugées
// seules, sur des corps tels que le moteur les a rendus le 26/12 (relevé en
// lecture seule — docs/RELEVE-MOTEUR-PARAMETRES.md).
import {
  auxiliairesDepuis,
  cleDelegation,
  delegationDepuis,
  listeRepliApres,
  repliDepuis,
} from "../mini-services/hermes-chat/engine-hermes";
import {
  auxiliaireValide,
  delegationValide,
  repliValide,
} from "../mini-services/hermes-chat/handlers/hermes-reglages";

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

// ── Les corps mesurés le 26/12 (lecture seule) ──────────────────────────────
const TACHES = [
  "vision",
  "compression",
  "approval",
  "mcp",
  "title_generation",
  "review",
  "voice_chat",
  "triage_specifier",
  "kanban_decomposer",
  "profile_describer",
  "curator",
].map((task) => ({ task, provider: "auto", model: "", base_url: "", reasoning_effort: null }));

const CORPS_AUXILIAIRES = { tasks: TACHES, main: { provider: "zai", model: "glm-5.3-flash" } };

const CONFIG_MOTEUR = {
  model: "glm-5.3-flash",
  delegation: {
    backend: "default",
    backends: {},
    model: "",
    provider: "",
    fallback_providers: null,
    child_timeout_seconds: 0,
    max_concurrent_children: 10,
    max_spawn_depth: 1,
    subagent_auto_approve: false,
    max_iterations: 250,
    max_summary_chars: 24000,
    inherit_mcp_toolsets: true,
  },
  compression: { enabled: true, threshold: 0.5, threshold_tokens: null, target_ratio: 0.2 },
  fallback_providers: [],
};

const DELEGATION_MESUREE = {
  model: "",
  provider: "",
  maxConcurrentChildren: 10,
  maxSpawnDepth: 1,
  childTimeoutSeconds: 0,
  subagentAutoApprove: false,
};

(async () => {
  console.log("\nHermes — réglages de l'agent (chantier 3 lot 1)");

  // ── Lectures : ce que le service tire des corps du moteur ────────────────
  console.log("\nLectures");
  const aux = auxiliairesDepuis(CORPS_AUXILIAIRES);
  check(
    "11 tâches auxiliaires, dans l'ordre du moteur",
    aux?.taches.length === 11 && aux.taches[0].task === "vision" && aux.taches[10].task === "curator"
  );
  check("toute tâche : « auto », sans modèle", aux !== null && aux.taches.every((t) => t.provider === "auto" && t.model === ""));
  check("le modèle principal est rendu tel quel", egal(aux?.principal, { provider: "zai", model: "glm-5.3-flash" }));
  const fil = JSON.stringify(aux);
  check("ni adresse ni clé ne remontent d'une tâche", !fil.includes("base_url") && !fil.includes("reasoning_effort"));
  const sansFournisseur = auxiliairesDepuis({ tasks: [{ task: "review", model: "glm-5.4" }], main: {} });
  check("une tâche sans fournisseur se lit « auto »", sansFournisseur?.taches[0].provider === "auto" && sansFournisseur.taches[0].model === "glm-5.4");
  const sansNom = auxiliairesDepuis({ tasks: [{ task: "", provider: "auto" }, { task: "review" }], main: {} });
  check("une tâche sans nom est écartée", sansNom?.taches.length === 1 && sansNom.taches[0].task === "review");
  check("un corps sans liste de tâches : null (rien à montrer)", auxiliairesDepuis({ main: {} }) === null && auxiliairesDepuis(null) === null);

  const del = delegationDepuis(CONFIG_MOTEUR);
  check("délégation : les valeurs du moteur, défauts compris", egal(del, DELEGATION_MESUREE));
  check("délégation : seules les six clés de l'écran sortent", del !== null && Object.keys(del).length === 6);
  check("délégation : un bloc vide prend les défauts du moteur", egal(delegationDepuis({ delegation: {} }), DELEGATION_MESUREE));
  check("délégation : un bloc absent prend les défauts du moteur (rien d'écrit chez lui)", egal(delegationDepuis({}), DELEGATION_MESUREE) && egal(delegationDepuis({ delegation: null }), DELEGATION_MESUREE));
  const plancher = delegationDepuis({ delegation: { max_concurrent_children: 0, max_spawn_depth: -3 } });
  check("délégation : plancher 1 sur les deux compteurs", plancher?.maxConcurrentChildren === 1 && plancher.maxSpawnDepth === 1);
  check("délégation : un bloc illisible est refusé, jamais deviné", delegationDepuis({ delegation: "x" }) === null && delegationDepuis({ delegation: [] }) === null);

  check("repli : absent = aucune ligne", egal(repliDepuis({}), []) && egal(repliDepuis(null), []) && egal(repliDepuis(CONFIG_MOTEUR), []));
  const repli = repliDepuis({
    fallback_providers: [
      { provider: "openrouter", model: "x/y" },
      { provider: "zai", model: "glm-5.4", base_url: "https://relais.example", api_key: "${UNE_CLE}" },
      { model: "sans-fournisseur" },
      "pas-un-objet",
    ],
  });
  check(
    "repli : nom et modèle seuls ; l'adresse et la clé restent chez le moteur",
    egal(repli, [
      { provider: "openrouter", model: "x/y", personnalise: false },
      { provider: "zai", model: "glm-5.4", personnalise: true },
    ])
  );
  check("repli : une liste illisible est refusée, jamais vidée", repliDepuis({ fallback_providers: "x" }) === null);

  // ── Écritures : ce que le service envoie au moteur ───────────────────────
  console.log("\nÉcritures");
  check(
    "délégation : les six clés prennent leur nom du moteur",
    egal(
      cleDelegation({
        model: "glm-5.4",
        provider: "zai",
        maxConcurrentChildren: 3,
        maxSpawnDepth: 2,
        childTimeoutSeconds: 60,
        subagentAutoApprove: true,
      }),
      {
        model: "glm-5.4",
        provider: "zai",
        max_concurrent_children: 3,
        max_spawn_depth: 2,
        child_timeout_seconds: 60,
        subagent_auto_approve: true,
      }
    )
  );
  check("délégation : seules les clés changées partent", egal(cleDelegation({ childTimeoutSeconds: 300 }), { child_timeout_seconds: 300 }));
  check("délégation : « même modèle que la conversation » = deux textes vides", egal(cleDelegation({ model: "", provider: "" }), { model: "", provider: "" }));
  check("délégation : rien à écrire = rien envoyé", egal(cleDelegation({}), {}));

  const listeMoteur = [
    { provider: "openrouter", model: "x/y", base_url: "https://relais.example", api_key: "${UNE_CLE}" },
    { provider: "zai", model: "glm-5.4" },
  ];
  const ajoutee = listeRepliApres(listeMoteur, { ajouter: { provider: "nous", model: "hermes-4-70b" } });
  check("repli : la ligne entre en fin de liste", Array.isArray(ajoutee) && ajoutee.length === 3 && egal(ajoutee[2], { provider: "nous", model: "hermes-4-70b" }));
  check("repli : les autres lignes restent ENTIERES (adresse et clé comprises)", Array.isArray(ajoutee) && egal(ajoutee[0], listeMoteur[0]) && egal(ajoutee[1], listeMoteur[1]));
  check("repli : une ligne déjà là n'entre pas deux fois", listeRepliApres(listeMoteur, { ajouter: { provider: "zai", model: "glm-5.4" } }) === "sans-changement");
  const retiree = listeRepliApres(listeMoteur, { retirer: { provider: "zai", model: "glm-5.4" } });
  check("repli : la ligne sort, l'autre reste entière", Array.isArray(retiree) && retiree.length === 1 && egal(retiree[0], listeMoteur[0]));
  check("repli : la dernière ligne sort → liste vide (écrite telle quelle)", egal(listeRepliApres([{ provider: "zai", model: "glm-5.4" }], { retirer: { provider: "zai", model: "glm-5.4" } }), []));
  check("repli : une liste illisible chez le moteur → rien n'est réécrit", listeRepliApres("x", { ajouter: { provider: "a", model: "b" } }) === null);

  // ── Ce que l'écran a le droit d'envoyer ───────────────────────────────────
  console.log("\nGestes de l'écran");
  const d = delegationValide({ maxConcurrentChildren: 4, maxSpawnDepth: 3, childTimeoutSeconds: 30, subagentAutoApprove: true });
  check("délégation : les quatre valeurs passent", "patch" in d && egal(d.patch, { maxConcurrentChildren: 4, maxSpawnDepth: 3, childTimeoutSeconds: 30, subagentAutoApprove: true }));
  check("délégation : 11 en parallèle est refusé (l'aperçu : 1 à 10)", "error" in delegationValide({ maxConcurrentChildren: 11 }));
  check("délégation : 0 niveau est refusé (l'aperçu : 1 à 3)", "error" in delegationValide({ maxSpawnDepth: 0 }));
  check("délégation : 4 niveaux est refusé (l'aperçu : 1 à 3)", "error" in delegationValide({ maxSpawnDepth: 4 }));
  check("délégation : 45 s est refusé (30 s, 1 min, 5 min, ou sans limite)", "error" in delegationValide({ childTimeoutSeconds: 45 }));
  check("délégation : 3,5 n'est pas un entier", "error" in delegationValide({ maxConcurrentChildren: 3.5 }));
  check("délégation : une clé hors table est refusée, jamais ignorée", "error" in delegationValide({ max_iterations: 10 }));
  check("délégation : un interrupteur n'accepte pas un texte", "error" in delegationValide({ subagentAutoApprove: "oui" }));
  const vide = delegationValide({});
  check("délégation : un geste vide n'écrit rien", "patch" in vide && egal(cleDelegation(vide.patch), {}));

  check("repli : ajouter passe", "patch" in repliValide({ ajouter: { provider: "zai", model: "glm-5.4" } }));
  check("repli : retirer passe", "patch" in repliValide({ retirer: { provider: "zai", model: "glm-5.4" } }));
  check("repli : ni l'un ni l'autre est refusé", "error" in repliValide({}) && "error" in repliValide(null));
  check(
    "repli : les deux à la fois est refusé",
    "error" in repliValide({ ajouter: { provider: "a", model: "b" }, retirer: { provider: "a", model: "b" } })
  );
  check("repli : un modèle sans fournisseur est refusé", "error" in repliValide({ ajouter: { model: "seul" } }));

  const a = auxiliaireValide({ task: "review", provider: "zai", model: "glm-5.4" });
  check("auxiliaire : une tâche et son modèle passent", !("error" in a) && a.provider === "zai" && a.model === "glm-5.4" && a.confirmer === false);
  const meme = auxiliaireValide({ task: "review" });
  check("auxiliaire : sans modèle = celui de la conversation (« auto »)", !("error" in meme) && meme.provider === "auto" && meme.model === "");
  const autoSeul = auxiliaireValide({ task: "review", provider: "auto", model: "" });
  check("auxiliaire : « auto » seul (ce que le menu envoie) = celui de la conversation", !("error" in autoSeul) && autoSeul.provider === "auto" && autoSeul.model === "");
  check("auxiliaire : un fournisseur sans modèle est refusé", "error" in auxiliaireValide({ task: "review", provider: "zai" }));
  check("auxiliaire : sans tâche, refusé", "error" in auxiliaireValide({ provider: "zai", model: "glm-5.4" }));
  const accord = auxiliaireValide({ task: "review", provider: "zai", model: "x", confirmer: true });
  const pasAccord = auxiliaireValide({ task: "review", provider: "zai", model: "x", confirmer: "oui" });
  check("auxiliaire : l'accord sur le prix ne se devine pas (vrai, et seulement vrai)", !("error" in accord) && accord.confirmer === true && !("error" in pasAccord) && pasAccord.confirmer === false);

  console.log(`\n${passed} réussites, ${failed} échecs`);
  process.exit(failed ? 1 : 0);
})();
