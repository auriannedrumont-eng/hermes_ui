// Handlers « skills » — la source du panneau Skills (panneau réel, lot 3 :
// DESIGN-EPURE §33 ; lot 4, l'écran : §34). Tout vit chez le moteur
// (engine-skills.ts) : le service ne garde AUCUNE copie des skills. Les
// lectures répondent à l'appel ; un geste fait diffuse la liste relue
// (`skills:changed`) ; les gestes qui passent par une commande du moteur
// (installer, désinstaller, mettre à jour, remettre à son texte d'origine,
// lancer la maintenance) répondent tout de suite et disent l'issue par la
// même diffusion.
import type { Socket } from "socket.io";
import { ctx } from "./context";
import { repondre } from "./reponse";
import { cibleMoteur } from "./providers-engine";
import type { EngineTarget } from "../engine-providers";
import type { SkillSettingsPatch } from "../shared/chat-protocol";
import {
  basculerSkill,
  chercherCatalogue,
  creerSkill,
  ecrireContenuSkill,
  ecrireReglages,
  lancerCommande,
  lireCatalogue,
  lireContenuSkill,
  lireCurateur,
  lireFicheCatalogue,
  lireMisesAJour,
  lireModifies,
  lireReglages,
  lireSkills,
  pauserCurateur,
  type Geste,
  type Lecture,
} from "../engine-skills";

const SANS_MOTEUR = "Hermes ne répond pas — les skills se lisent chez lui.";
const NOM_MANQUANT = "Nom du skill manquant";
const IDENTIFIANT_MANQUANT = "Identifiant du skill manquant";

type Callback = ((data: unknown) => void) | undefined;

/** Le champ texte d'un payload, débarrassé de ses espaces (absent = vide). */
const champ = (valeur: unknown): string => (typeof valeur === "string" ? valeur.trim() : "");

/** Une lecture chez le moteur : sa valeur sous `cle`, ou la cause de son refus. */
async function lire<T>(
  cb: Callback,
  lecture: (cible: EngineTarget) => Promise<Lecture<T>>,
  cle: string
): Promise<void> {
  const cible = cibleMoteur();
  if (!cible) {
    repondre(cb, { error: SANS_MOTEUR });
    return;
  }
  const res = await lecture(cible);
  repondre(cb, res.ok ? { [cle]: res.valeur } : { error: res.error });
}

/** Une lecture qui passe par une COMMANDE du moteur (pas de route pour elle). */
async function lireParCommande<T>(
  cb: Callback,
  commande: () => Promise<Lecture<T>>,
  cle: string
): Promise<void> {
  const res = await commande();
  repondre(cb, res.ok ? { [cle]: res.valeur } : { error: res.error });
}

/** Après un geste : la liste est relue chez le moteur et diffusée aux écrans
 *  ouverts. Si elle ne peut pas l'être, elle n'est PAS remplacée par une liste
 *  vide — l'écran garde la sienne, et la note le dit. */
async function diffuser(note: string | null): Promise<void> {
  const cible = cibleMoteur();
  const liste = cible ? await lireSkills(cible) : null;
  if (liste?.ok) {
    ctx.io.emit("skills:changed", { skills: liste.valeur, note });
    return;
  }
  ctx.io.emit("skills:changed", {
    note: [note, "la liste des skills n'a pas pu être relue"].filter(Boolean).join(" — "),
  });
}

/** Un geste fait chez le moteur : il répond (`reponse` si écrit, la cause
 *  sinon), puis la liste relue est diffusée. */
async function geste(
  cb: Callback,
  ecrit: (cible: EngineTarget) => Promise<Geste>,
  reponse: () => unknown
): Promise<void> {
  const cible = cibleMoteur();
  if (!cible) {
    repondre(cb, { error: SANS_MOTEUR });
    return;
  }
  const res = await ecrit(cible);
  repondre(cb, res.ok ? reponse() : { error: res.error });
  if (res.ok) await diffuser(null);
}

/** Un geste qui passe par une commande du moteur (installer, désinstaller,
 *  mettre à jour, remettre à son texte d'origine, lancer la maintenance) : il
 *  rend la main tout de suite (`enCours`), suit la commande jusqu'à sa fin,
 *  puis diffuse la liste relue et l'issue dans la note — `fait`, ou `echec`
 *  suivi du mot du moteur. `args` est la commande ENTIÈRE du moteur.
 *  `direLeMoteur` joint ses derniers mots même quand il réussit : une mise à
 *  jour sans rien à faire sort en code 0 en disant « No updates available. »
 *  — sans ses mots, la note dirait « mise à jour terminée » à tort. */
async function actionDeFond(
  cb: Callback,
  args: string[],
  fait: string,
  echec: string,
  direLeMoteur = false
): Promise<void> {
  const cible = cibleMoteur();
  if (!cible) {
    repondre(cb, { error: SANS_MOTEUR });
    return;
  }
  repondre(cb, { ok: true, enCours: true });
  const issue = await lancerCommande(args);
  if (issue.ok) {
    await diffuser(direLeMoteur && issue.detail ? `${fait} — ${issue.detail}` : fait);
    return;
  }
  await diffuser(`${echec}${issue.detail ? ` : ${issue.detail}` : ""}`);
}

/** Les réglages que l'écran a le droit d'écrire chez le moteur, et leur forme :
 *  un interrupteur, ou un nombre entre deux bornes (celles de l'aperçu validé,
 *  DESIGN-EPURE §25 — le moteur n'en fixe aucune). Une clé hors table est
 *  refusée, jamais ignorée en silence. */
const REGLES: Record<"skills" | "curator", Record<string, true | readonly [number, number]>> = {
  skills: {
    ledger: true,
    index_desc_limit: [60, 1024],
    template_vars: true,
    inline_shell: true,
    inline_shell_timeout: [1, 120],
  },
  curator: {
    enabled: true,
    interval_hours: [24, 720],
    stale_after_days: [7, 180],
    archive_after_days: [30, 365],
    "backup.enabled": true,
  },
};

/** La charge utile d'un `skills:reglages-set` : les clés connues, bien typées,
 *  sous la forme du moteur (« backup.enabled » devient `backup: { enabled }`) ;
 *  ou la cause du refus, en mots. */
function chargeUtile(
  section: "skills" | "curator",
  valeurs: Record<string, unknown>
): Record<string, unknown> | string {
  const charge: Record<string, unknown> = {};
  for (const [cle, valeur] of Object.entries(valeurs)) {
    const regle = REGLES[section][cle];
    if (regle === undefined) return `Réglage inconnu : ${cle}`;
    if (regle === true) {
      if (typeof valeur !== "boolean") return `${cle} : interrupteur attendu`;
      charge[cle] = valeur;
      continue;
    }
    const n = Number(valeur);
    if (!Number.isInteger(n) || n < regle[0] || n > regle[1]) {
      return `${cle} : nombre entier attendu, de ${regle[0]} à ${regle[1]}`;
    }
    const [pere, fils] = cle.split(".");
    if (fils) charge[pere] = { [fils]: n };
    else charge[cle] = n;
  }
  return charge;
}

/** Lectures : la liste, le texte d'un skill, le catalogue et ses recherches,
 *  les mises à jour, les fournis modifiés, la maintenance et les réglages. */
function registerSkillsLectures(socket: Socket): void {
  socket.on("skills:list", (cb?: (data: unknown) => void) => lire(cb, lireSkills, "skills"));
  socket.on("skills:catalogue", (cb?: (data: unknown) => void) =>
    lire(cb, lireCatalogue, "catalogue")
  );
  socket.on("skills:updates", (cb?: (data: unknown) => void) =>
    lire(cb, lireMisesAJour, "misesAJour")
  );
  socket.on("skills:modifies", (cb?: (data: unknown) => void) =>
    lireParCommande(cb, lireModifies, "modifies")
  );
  socket.on("skills:curateur", (cb?: (data: unknown) => void) => lire(cb, lireCurateur, "curateur"));
  socket.on("skills:reglages", (cb?: (data: unknown) => void) => lire(cb, lireReglages, "reglages"));

  socket.on("skills:content", async (payload: { name?: string }, cb?: (data: unknown) => void) => {
    const nom = champ(payload?.name);
    if (!nom) {
      repondre(cb, { error: NOM_MANQUANT });
      return;
    }
    await lire(cb, (cible) => lireContenuSkill(cible, nom), "contenu");
  });

  socket.on("skills:preview", async (payload: { identifier?: string }, cb?: (data: unknown) => void) => {
    const identifiant = champ(payload?.identifier);
    if (!identifiant) {
      repondre(cb, { error: IDENTIFIANT_MANQUANT });
      return;
    }
    await lire(cb, (cible) => lireFicheCatalogue(cible, identifiant), "fiche");
  });

  socket.on("skills:recherche", async (payload: { q?: string }, cb?: (data: unknown) => void) => {
    const q = champ(payload?.q);
    if (!q) {
      repondre(cb, { error: "Recherche vide" });
      return;
    }
    await lire(cb, (cible) => chercherCatalogue(cible, q), "recherche");
  });
}

/** Les gestes faits chez le moteur : activer ou désactiver, écrire le texte,
 *  créer. */
function registerSkillsGestes(socket: Socket): void {
  socket.on(
    "skills:toggle",
    (payload: { name?: string; enabled?: boolean }, cb?: (data: unknown) => void) => {
      const nom = champ(payload?.name);
      const enabled = payload?.enabled;
      if (!nom || typeof enabled !== "boolean") {
        repondre(cb, { error: "Nom ou état du skill manquant" });
        return;
      }
      return geste(cb, (cible) => basculerSkill(cible, nom, enabled), () => ({ ok: true, name: nom, enabled }));
    }
  );

  socket.on(
    "skills:set-content",
    (payload: { name?: string; content?: string }, cb?: (data: unknown) => void) => {
      const nom = champ(payload?.name);
      const content = typeof payload?.content === "string" ? payload.content : "";
      if (!nom || !content.trim()) {
        repondre(cb, { error: "Nom ou texte du skill manquant" });
        return;
      }
      return geste(cb, (cible) => ecrireContenuSkill(cible, nom, content), () => ({ ok: true }));
    }
  );

  socket.on(
    "skills:create",
    (
      payload: { name?: string; content?: string; category?: string | null },
      cb?: (data: unknown) => void
    ) => {
      const nom = champ(payload?.name);
      const content = typeof payload?.content === "string" ? payload.content : "";
      if (!nom || !content.trim()) {
        repondre(cb, { error: "Nom ou texte du skill manquant" });
        return;
      }
      const categorie = champ(payload?.category) || null;
      return geste(cb, (cible) => creerSkill(cible, nom, content, categorie), () => ({ ok: true, name: nom }));
    }
  );
}

/** La maintenance et les réglages : la maintenance se suspend et se reprend ;
 *  les réglages `skills.*` et `curator.*` s'écrivent par la porte du tableau
 *  de bord du moteur — un bloc à la fois, les seules clés changées. */
function registerSkillsReglages(socket: Socket): void {
  socket.on("skills:curateur-pause", (payload: { paused?: boolean }, cb?: (data: unknown) => void) => {
    const paused = payload?.paused;
    if (typeof paused !== "boolean") {
      repondre(cb, { error: "État de la maintenance manquant" });
      return;
    }
    return geste(cb, (cible) => pauserCurateur(cible, paused), () => ({ ok: true, paused }));
  });

  socket.on("skills:reglages-set", (payload: SkillSettingsPatch, cb?: (data: unknown) => void) => {
    const section = payload?.section;
    if (section !== "skills" && section !== "curator") {
      repondre(cb, { error: "Bloc de réglages inconnu" });
      return;
    }
    const charge = chargeUtile(section, payload.valeurs ?? {});
    if (typeof charge === "string") {
      repondre(cb, { error: charge });
      return;
    }
    return geste(cb, (cible) => ecrireReglages(cible, section, charge), () => ({ ok: true }));
  });
}

/** Les gestes qui passent par une commande du moteur : installer,
 *  désinstaller, mettre à jour (un skill ou tous), remettre un fourni à son
 *  texte d'origine, lancer la maintenance. */
function registerSkillsActions(socket: Socket): void {
  socket.on(
    "skills:install",
    (payload: { identifier?: string; category?: string | null }, cb?: (data: unknown) => void) => {
      const identifiant = champ(payload?.identifier);
      if (!identifiant) {
        repondre(cb, { error: IDENTIFIANT_MANQUANT });
        return;
      }
      // La catégorie ne se demande qu'aux skills qui n'en portent pas (le
      // sujet vient avec le skill) : la commande du moteur la prend ici.
      const categorie = champ(payload?.category);
      return actionDeFond(
        cb,
        ["skills", "install", identifiant, "--yes", ...(categorie ? ["--category", categorie] : [])],
        "Le skill est installé — il est dans « Importé ».",
        "L'installation n'a pas abouti"
      );
    }
  );

  socket.on("skills:uninstall", (payload: { name?: string }, cb?: (data: unknown) => void) => {
    const nom = champ(payload?.name);
    if (!nom) {
      repondre(cb, { error: NOM_MANQUANT });
      return;
    }
    return actionDeFond(
      cb,
      ["skills", "uninstall", nom, "--yes"],
      `« ${nom} » désinstallé.`,
      `« ${nom} » n'a pas été désinstallé`
    );
  });

  socket.on("skills:update", (cb?: (data: unknown) => void) =>
    // Sans --force : un skill modifié ici est sauté par le moteur, jamais écrasé.
    actionDeFond(cb, ["skills", "update"], "Mise à jour des skills terminée.", "La mise à jour n'a pas abouti", true)
  );

  socket.on("skills:update-one", (payload: { name?: string }, cb?: (data: unknown) => void) => {
    const nom = champ(payload?.name);
    if (!nom) {
      repondre(cb, { error: NOM_MANQUANT });
      return;
    }
    return actionDeFond(
      cb,
      ["skills", "update", nom],
      `« ${nom} » : mise à jour terminée.`,
      `« ${nom} » n'a pas été mis à jour`,
      true
    );
  });

  // « reset » rend à un skill FOURNI son texte d'origine (le moteur efface la
  // copie d'ici et recopie la sienne) : l'écran ne l'offre qu'aux fournis dont
  // la copie diffère — `skills:modifies`.
  socket.on("skills:reset", (payload: { name?: string }, cb?: (data: unknown) => void) => {
    const nom = champ(payload?.name);
    if (!nom) {
      repondre(cb, { error: NOM_MANQUANT });
      return;
    }
    return actionDeFond(
      cb,
      ["skills", "reset", nom, "--restore", "--yes"],
      `« ${nom} » est remis à son texte d'origine.`,
      `« ${nom} » n'a pas été remis à son texte d'origine`
    );
  });

  socket.on("skills:maintenance-run", (cb?: (data: unknown) => void) =>
    actionDeFond(cb, ["curator", "run"], "Maintenance des skills exécutée.", "La maintenance n'a pas abouti")
  );
}

export function registerSkillsHandlers(socket: Socket): void {
  registerSkillsLectures(socket);
  registerSkillsGestes(socket);
  registerSkillsReglages(socket);
  registerSkillsActions(socket);
}
