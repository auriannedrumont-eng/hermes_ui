// Handlers « skills » — la source du panneau Skills (panneau réel, lot 3 :
// DESIGN-EPURE §33). Tout vit chez le moteur (engine-skills.ts) : le service
// ne garde AUCUNE copie des skills. Les lectures répondent à l'appel ; un
// geste fait diffuse la liste relue (`skills:changed`) ; les gestes qui
// passent par une commande du moteur (installer, désinstaller, mettre à jour)
// répondent tout de suite et disent l'issue par la même diffusion.
import type { Socket } from "socket.io";
import { ctx } from "./context";
import { repondre } from "./reponse";
import { cibleMoteur } from "./providers-engine";
import type { EngineTarget } from "../engine-providers";
import {
  basculerSkill,
  chercherCatalogue,
  creerSkill,
  ecrireContenuSkill,
  lancerCommandeSkills,
  lireCatalogue,
  lireContenuSkill,
  lireFicheCatalogue,
  lireMisesAJour,
  lireSkills,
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
 *  mettre à jour) : il rend la main tout de suite (`enCours`), suit la
 *  commande jusqu'à sa fin, puis diffuse la liste relue et l'issue dans la
 *  note — `fait`, ou `echec` suivi du mot du moteur. */
async function actionDeFond(cb: Callback, args: string[], fait: string, echec: string): Promise<void> {
  const cible = cibleMoteur();
  if (!cible) {
    repondre(cb, { error: SANS_MOTEUR });
    return;
  }
  repondre(cb, { ok: true, enCours: true });
  const issue = await lancerCommandeSkills(args);
  await diffuser(issue.ok ? fait : `${echec}${issue.detail ? ` : ${issue.detail}` : ""}`);
}

/** Lectures : la liste, le texte d'un skill, le catalogue et ses recherches,
 *  les mises à jour. */
function registerSkillsLectures(socket: Socket): void {
  socket.on("skills:list", (cb?: (data: unknown) => void) => lire(cb, lireSkills, "skills"));
  socket.on("skills:catalogue", (cb?: (data: unknown) => void) =>
    lire(cb, lireCatalogue, "catalogue")
  );
  socket.on("skills:updates", (cb?: (data: unknown) => void) =>
    lire(cb, lireMisesAJour, "misesAJour")
  );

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

/** Les gestes qui passent par une commande du moteur : installer, désinstaller,
 *  mettre à jour. */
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
        ["install", identifiant, "--yes", ...(categorie ? ["--category", categorie] : [])],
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
      ["uninstall", nom, "--yes"],
      `« ${nom} » désinstallé.`,
      `« ${nom} » n'a pas été désinstallé`
    );
  });

  socket.on("skills:update", (cb?: (data: unknown) => void) =>
    // Sans --force : un skill modifié ici est sauté par le moteur, jamais écrasé.
    actionDeFond(cb, ["update"], "Skills mis à jour.", "La mise à jour n'a pas abouti")
  );
}

export function registerSkillsHandlers(socket: Socket): void {
  registerSkillsLectures(socket);
  registerSkillsGestes(socket);
  registerSkillsActions(socket);
}
