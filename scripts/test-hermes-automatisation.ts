// Épreuve des portes d'Automation et de Profiles (report de la maquette,
// chantier 3 lot 3 — DESIGN-EPURE §83) : ce que le service tire des tâches
// planifiées, des profils du moteur et des sessions d'autres agents, et ce
// qu'il laisse passer vers eux. AUCUN réseau : les formes sont jugées seules,
// sur des corps tels que le moteur les rend (portes lues dans son code et
// mesurées le 27/12 — docs/RELEVE-MOTEUR-PARAMETRES.md).
import {
  NOM_PROFIL,
  profilsDepuis,
  sessionsDepuis,
  SOURCES_ETRANGERES,
  tachesDepuis,
} from "../mini-services/hermes-chat/engine-hermes-automatisation";
import {
  archiveValide,
  basculeTacheValide,
  nomProfilValide,
  retraitTacheValide,
  tacheValide,
} from "../mini-services/hermes-chat/handlers/hermes-automatisation";
import { cleValide } from "../mini-services/hermes-chat/handlers/hermes-reglages-cles";
import { CLES_AUTOMATION, CLES_HERMES, FUSEAUX, fuseauValide } from "../mini-services/hermes-chat/shared/cles-hermes";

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
// RPC cron.manage {action:"list", include_disabled:true} : _format_job
// (cron/job_args.py) — une tâche allumée, une en pause, une sans nom.
const CORPS_TACHES = {
  success: true,
  count: 3,
  jobs: [
    {
      job_id: "a1b2c3d4",
      name: "Veille du lundi",
      skill: null,
      skills: [],
      prompt_preview: "Lis les nouveautés et résume-les...",
      model: null,
      provider: null,
      pinned: false,
      schedule: "every monday 9am",
      repeat: "forever",
      deliver: "local",
      next_run_at: "2026-12-28T09:00:00",
      last_run_at: "2026-12-21T09:00:03",
      last_status: "ok",
      last_delivery_error: null,
      last_delivery_unverified: null,
      last_fire_error: null,
      last_error: null,
      enabled: true,
      state: "active",
      paused_at: null,
      paused_reason: null,
    },
    {
      job_id: "e5f6a7b8",
      name: "Rapport du mois",
      schedule: "0 9 1 * *",
      deliver: "local",
      next_run_at: null,
      last_run_at: null,
      last_status: null,
      enabled: false,
      state: "paused",
      paused_at: "2026-12-20T10:00:00",
      paused_reason: "User requested pause",
    },
    { job_id: "c9d0e1f2", name: "", prompt_preview: "Un travail sans nom", schedule: "every 2h", enabled: true, state: "active" },
  ],
};

// RPC session.foreign.list : ForeignSessionRow (contrat gateway-contract).
const CORPS_SESSIONS = {
  sessions: [
    { id: "s1", source: "codex", label: "Codex · hier", title: "Refonte du panneau", cwd: "F:\\proj", mtime: 1766800000, turn_count: 12, excerpt: "…" },
    { id: "s2", source: "claude", label: "Claude Code · lundi", title: "", cwd: null, mtime: 1766500000, turn_count: 0, excerpt: "…" },
  ],
  next_offset: null,
  host: "DESKTOP-TEST",
  unreadable: 0,
};

// GET /api/profiles, tel que mesuré le 27/12 (une ligne réelle, valeurs masquées).
const CORPS_PROFILS = {
  profiles: [
    {
      name: "default",
      path: "F:\\hermes_web\\data",
      is_default: true,
      model: "un-modele",
      provider: "un-fournisseur",
      has_env: true,
      skill_count: 60,
      gateway_running: true,
      description: "",
      display_name: "",
    },
    { name: "work", path: "F:\\hermes_web\\data\\profiles\\work", is_default: false, model: null, provider: null, skill_count: 0 },
  ],
};

// ── Les tâches planifiées ───────────────────────────────────────────────────
console.log("Lecture — les tâches planifiées");
const taches = tachesDepuis(CORPS_TACHES);
check("trois tâches lues, pausée comprise", taches?.length === 3);
check(
  "une tâche : identifiant, nom, quand, allumée",
  egal(taches?.[0], {
    id: "a1b2c3d4",
    nom: "Veille du lundi",
    quand: "every monday 9am",
    actif: true,
    prochaine: "2026-12-28T09:00:00",
    dernierEtat: "ok",
  })
);
check(
  "une tâche en pause se lit éteinte",
  taches?.[1]?.actif === false && taches?.[1]?.prochaine === null && taches?.[1]?.dernierEtat === null
);
check("une tâche sans nom se lit « unnamed », jamais vide", taches?.[2]?.nom === "(unnamed job)" && taches?.[2]?.quand === "every 2h");
check("une ligne sans identifiant ne remonte pas", tachesDepuis({ success: true, jobs: [{ name: "x" }, CORPS_TACHES.jobs[0]] })?.length === 1);
check(
  "ce qui n'est pas la réponse du moteur rend rien",
  tachesDepuis(null) === null &&
    tachesDesdeOrphelin() &&
    tachesDepuis({ success: false, error: "cron store locked" }) === null &&
    tachesDepuis([]) === null
);
check("la liste vide du moteur se lit vide", egal(tachesDepuis({ success: true, count: 0, jobs: [] }), []));
function tachesDesdeOrphelin(): boolean {
  return tachesDepuis({ jobs: CORPS_TACHES.jobs }) === null && tachesDepuis({ success: true }) === null;
}

console.log("\nÉcritures — les tâches");
const tache = tacheValide({ nom: " Veille ", quand: "every monday 9am", fait: "Résume la semaine." });
check("une tâche passe, débarrassée de ses espaces", !("error" in tache) && tache.nom === "Veille" && tache.fait === "Résume la semaine.");
check(
  "sans nom, sans quand, sans quoi : refusée",
  "error" in tacheValide({ quand: "30m", fait: "x" }) &&
    "error" in tacheValide({ nom: "a", fait: "x" }) &&
    "error" in tacheValide({ nom: "a", quand: "30m" }) &&
    "error" in tacheValide(null) &&
    "error" in tacheValide({ nom: "a", quand: "30m", fait: 12 })
);
check("un nom trop long est refusé", "error" in tacheValide({ nom: "x".repeat(81), quand: "30m", fait: "x" }));
const bascule = basculeTacheValide({ id: "a1b2c3d4", actif: false });
check("un interrupteur passe", !("error" in bascule) && bascule.id === "a1b2c3d4" && bascule.actif === false);
check(
  "un interrupteur sans identifiant ou sans sens est refusé",
  "error" in basculeTacheValide({ actif: true }) && "error" in basculeTacheValide({ id: "a", actif: "off" })
);
check("un retrait porte l'identifiant", !("error" in retraitTacheValide({ id: "a1b2c3d4" })) && "error" in retraitTacheValide({}));

// ── Les sessions d'autres agents ────────────────────────────────────────────
console.log("\nLecture — les sessions d'autres agents");
const sessions = sessionsDepuis(CORPS_SESSIONS);
check("deux sessions lues", sessions?.length === 2);
check(
  "une session : source, titre, tours",
  egal(sessions?.[0], { id: "s1", source: "codex", titre: "Refonte du panneau", tours: 12 })
);
check("une session sans titre garde son étiquette", sessions?.[1]?.titre === "Claude Code · lundi" && sessions?.[1]?.tours === 0);
check("deux sources connues de l'écran", egal(SOURCES_ETRANGERES, ["codex", "claude"]));
check(
  "la liste vide du moteur se lit vide, un autre corps rend rien",
  egal(sessionsDepuis({ sessions: [], host: "H" }), []) && sessionsDepuis({ sessions: "x" }) === null && sessionsDepuis(null) === null
);

// ── Les profils du moteur ───────────────────────────────────────────────────
console.log("\nLecture — les profils du moteur");
const profils = profilsDepuis(CORPS_PROFILS);
check("deux profils lus", profils?.length === 2);
check(
  "le profil défaut : marqué, avec son modèle et son compte de skills",
  egal(profils?.[0], {
    nom: "default",
    defaut: true,
    modele: "un-modele",
    fournisseur: "un-fournisseur",
    competences: 60,
  })
);
check(
  "un profil sans modèle se lit sans modèle (null), jamais vide",
  profils?.[1]?.modele === null && profils?.[1]?.defaut === false && profils?.[1]?.competences === 0
);
check(
  "un autre corps rend rien",
  profilsDepuis([]) === null && profilsDepuis({ profiles: "x" }) === null && profilsDepuis(null) === null && profilsDepuis({ ok: true }) === null
);

console.log("\nÉcritures — les profils");
const nom = nomProfilValide({ nom: " Work-2 " });
check("un nom passe, en minuscules", !("error" in nom) && nom.nom === "work-2");
check(
  "un nom hors règle du moteur est refusé",
  ["", "mon profil", "Work!", "-work", "work/", "a".repeat(65), "é"].every((n) => "error" in nomProfilValide({ nom: n })) &&
    "error" in nomProfilValide(null)
);
check("« default » est refusé : c'est le profil intégré", "error" in nomProfilValide({ nom: "Default" }));
check("la règle du moteur : une lettre ou un chiffre au début, puis lettres, chiffres, tiret, souligné", NOM_PROFIL.test("work") && NOM_PROFIL.test("a1_b-2") && !NOM_PROFIL.test("-a"));
const archive = archiveValide({ chemin: " C:\\Users\\caums\\Downloads\\work.tar.gz " });
check("un chemin passe, débarrassé de ses espaces", !("error" in archive) && archive.chemin.endsWith("work.tar.gz"));
check("sans chemin, refusé", "error" in archiveValide({}) && "error" in archiveValide({ chemin: "x".repeat(501) }));

// ── Les clés d'Automation ───────────────────────────────────────────────────
console.log("\nLes clés d'Automation");
check("six clés, toutes dans la table", CLES_AUTOMATION.length === 6 && CLES_AUTOMATION.every((c) => CLES_HERMES.includes(c)));
const fuseau = cleValide({ cle: "timezone", valeur: " Europe/Paris " });
check("un fuseau connu passe, débarrassé de ses espaces", !("error" in fuseau) && fuseau.valeur === "Europe/Paris");
const sansFuseau = cleValide({ cle: "timezone", valeur: "" });
check("un fuseau vide passe (= celui de la machine)", !("error" in sansFuseau) && sansFuseau.valeur === "");
check(
  "un fuseau inconnu est refusé (le moteur le laisserait passer)",
  "error" in cleValide({ cle: "timezone", valeur: "Europe/Pariss" }) && "error" in cleValide({ cle: "timezone", valeur: "martien" })
);
check(
  "la liste de la machine connaît Paris et l'UTC",
  FUSEAUX.length > 300 && FUSEAUX.includes("Europe/Paris") && FUSEAUX.includes("UTC") && fuseauValide("Europe/Paris") && fuseauValide(" ")
);
const paralleles = cleValide({ cle: "cron.max_parallel_jobs", valeur: null });
check("« Runs at once » sans limite passe (null)", !("error" in paralleles) && paralleles.valeur === null);
check(
  "« Runs at once » : un entier entre 1 et 64, ou rien",
  "error" in cleValide({ cle: "cron.max_parallel_jobs", valeur: 0 }) && "error" in cleValide({ cle: "cron.max_parallel_jobs", valeur: 65 })
);
check(
  "les trois interrupteurs du moteur passent, un nombre est refusé",
  ["cron.catch_up_missed", "cron.preflight", "cron.allow_agent_scheduling"].every(
    (c) => !("error" in cleValide({ cle: c, valeur: false })) && "error" in cleValide({ cle: c, valeur: 1 })
  )
);
check("« Goal turn limit » : 20 passe, 0 est refusé", !("error" in cleValide({ cle: "goals.max_turns", valeur: 20 })) && "error" in cleValide({ cle: "goals.max_turns", valeur: 0 }));

console.log(`\n${passed} réussites, ${failed} échecs`);
process.exit(failed ? 1 : 0);
