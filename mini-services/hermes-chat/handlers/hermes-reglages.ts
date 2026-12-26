// Handlers « hermes » — les réglages de l'agent Hermes (panneau réel, chantier 3
// lot 1 : DESIGN-EPURE §81) : modèles auxiliaires, subagents, modèles de
// repli. Tout vit chez le moteur (engine-hermes.ts) : le service ne garde
// AUCUNE copie. Une lecture répond à l'appel ; un geste écrit UNE clé par la
// porte du moteur, répond, puis renvoie la valeur RELUE — l'écran ne devine
// jamais l'état après une écriture, il le reçoit.
// Les trois valideurs sont exportés pour l'épreuve scripts/test-hermes-reglages.ts
// (aucun réseau : les formes sont jugées seules).
import type { Socket } from "socket.io";
import { repondre } from "./reponse";
import { cibleMoteur } from "./providers-engine";
import type { EngineTarget } from "../engine-providers";
import type { Lecture } from "../engine-skills";
import type { PatchDelegation, PatchRepli } from "../shared/chat-protocol";
import {
  ecrireDelegation,
  ecrireModeleAuxiliaire,
  ecrireRepli,
  lireDelegation,
  lireModelesAuxiliaires,
  lireRepli,
  type IssueAuxiliaire,
} from "../engine-hermes";

const SANS_MOTEUR = "Hermes is off or did not answer — these settings are read from Hermes itself.";
const TACHE_MANQUANTE = "The auxiliary task is missing.";
const MODELE_MANQUANT = "Choose a model (and its provider).";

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

/** Après un geste réussi : la valeur est RELUE chez le moteur et rendue sous
 *  `cle`. Relecture impossible : le geste est dit fait, et l'écran est prié de
 *  relire — il ne garde pas un état que le moteur n'a pas confirmé. */
async function rendreRelu<T>(cb: Callback, lecture: Lecture<T> | null, cle: string): Promise<void> {
  if (lecture?.ok) {
    repondre(cb, { ok: true, [cle]: lecture.valeur });
    return;
  }
  repondre(cb, { ok: true, aRelire: true });
}

/** Les clés de délégation qu'un geste a le droit d'écrire, et leur forme : un
 *  interrupteur, un texte, ou un nombre entre deux bornes — celles de l'aperçu
 *  validé (DESIGN-EPURE §17, « Subagents » : 1 à 10 en parallèle, 1 à 3
 *  niveaux). Le délai se choisit dans la liste de l'aperçu. Une clé hors table
 *  est refusée, jamais ignorée en silence. */
const REGLES_DELEGATION: Record<string, "texte" | "booleen" | "delai" | readonly [number, number]> = {
  model: "texte",
  provider: "texte",
  maxConcurrentChildren: [1, 10],
  maxSpawnDepth: [1, 3],
  childTimeoutSeconds: "delai",
  subagentAutoApprove: "booleen",
};

/** Les délais que l'aperçu propose (« No cap », « 30 s », « 1 min », « 5 min »). */
const DELAIS = [0, 30, 60, 300];

/** Valide un geste de délégation : les seules clés connues, dans leur forme.
 *  Vide = rien à écrire (ce n'est pas une faute). */
export function delegationValide(payload: unknown): { patch: PatchDelegation } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};
  for (const cle of Object.keys(brut)) {
    if (!(cle in REGLES_DELEGATION)) return { error: `Unknown setting: ${cle}` };
  }
  for (const [cle, forme] of Object.entries(REGLES_DELEGATION)) {
    const valeur = brut[cle];
    if (valeur === undefined) continue;
    if (forme === "booleen") {
      if (typeof valeur !== "boolean") return { error: `${cle}: a switch is expected` };
      patch[cle] = valeur;
    } else if (forme === "texte") {
      if (typeof valeur !== "string") return { error: `${cle}: a text is expected` };
      patch[cle] = valeur.trim();
    } else if (forme === "delai") {
      if (typeof valeur !== "number" || !DELAIS.includes(valeur)) {
        return { error: `Timeout per agent: choose among ${DELAIS.join(", ")} s` };
      }
      patch[cle] = valeur;
    } else {
      if (typeof valeur !== "number" || !Number.isInteger(valeur) || valeur < forme[0] || valeur > forme[1]) {
        return { error: `${cle}: a whole number between ${forme[0]} and ${forme[1]}` };
      }
      patch[cle] = valeur;
    }
  }
  return { patch: patch as PatchDelegation };
}

/** Valide un geste sur la liste de repli : on ajoute UNE ligne ou on en retire
 *  UNE — jamais les deux, jamais aucune. */
export function repliValide(payload: unknown): { patch: PatchRepli } | { error: string } {
  const brut = (payload ?? {}) as Record<string, Record<string, unknown> | undefined>;
  const ajouter = brut.ajouter;
  const retirer = brut.retirer;
  if (Boolean(ajouter) === Boolean(retirer)) {
    return { error: "Choose a model to add, or the one to remove — one of the two." };
  }
  const ligne = (ajouter ?? retirer) as Record<string, unknown>;
  const provider = champ(ligne.provider);
  const model = champ(ligne.model);
  if (!provider || !model) return { error: MODELE_MANQUANT };
  return ajouter ? { patch: { ajouter: { provider, model } } } : { patch: { retirer: { provider, model } } };
}

/** Le modèle d'UNE tâche auxiliaire, tel que l'écran l'envoie : « Same as
 *  conversation » = ni fournisseur ni modèle (ou « auto » seul) — le moteur
 *  lit ainsi « le modèle de la conversation » ; sinon un fournisseur ET un
 *  modèle. */
export function auxiliaireValide(
  payload: unknown
): { task: string; provider: string; model: string; confirmer: boolean } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const task = champ(brut.task);
  if (!task) return { error: TACHE_MANQUANTE };
  const provider = champ(brut.provider);
  const model = champ(brut.model);
  const memeModele = model === "" && (provider === "" || provider === "auto");
  if (!memeModele && !(provider && provider !== "auto" && model)) {
    return { error: MODELE_MANQUANT };
  }
  return {
    task,
    provider: memeModele ? "auto" : provider,
    model: memeModele ? "" : model,
    confirmer: brut.confirmer === true,
  };
}

export function registerHermesReglagesHandlers(socket: Socket): void {
  socket.on("hermes:auxiliaires", (cb?: Callback) => lire(cb, lireModelesAuxiliaires, "auxiliaires"));
  socket.on("hermes:delegation", (cb?: Callback) => lire(cb, lireDelegation, "delegation"));
  socket.on("hermes:repli", (cb?: Callback) => lire(cb, lireRepli, "repli"));

  /** Un geste écrit chez le moteur, puis la valeur est relue et rendue. */
  const geste = async (
    cb: Callback,
    ecrit: (cible: EngineTarget) => Promise<{ ok: boolean; error?: string }>,
    relit: (cible: EngineTarget) => Promise<Lecture<unknown>>,
    cle: string
  ): Promise<void> => {
    const cible = cibleMoteur();
    if (!cible) {
      repondre(cb, { error: SANS_MOTEUR });
      return;
    }
    const res = await ecrit(cible);
    if (!res.ok) {
      repondre(cb, { error: res.error ?? "Hermes refused the write." });
      return;
    }
    await rendreRelu(cb, await relit(cible), cle);
  };

  socket.on("hermes:auxiliaires-set", async (payload: unknown, cb?: Callback) => {
    const cible = cibleMoteur();
    if (!cible) {
      repondre(cb, { error: SANS_MOTEUR });
      return;
    }
    const forme = auxiliaireValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const issue: IssueAuxiliaire = await ecrireModeleAuxiliaire(
      cible, forme.task, forme.provider, forme.model, forme.confirmer
    );
    if ("confirmation" in issue) {
      repondre(cb, { confirmation: issue.confirmation });
      return;
    }
    if (!issue.ok) {
      repondre(cb, { error: issue.error });
      return;
    }
    await rendreRelu(cb, await lireModelesAuxiliaires(cible), "auxiliaires");
  });

  socket.on("hermes:delegation-set", async (payload: unknown, cb?: Callback) => {
    const forme = delegationValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    await geste(cb, (cible) => ecrireDelegation(cible, forme.patch), lireDelegation, "delegation");
  });

  socket.on("hermes:repli-set", async (payload: unknown, cb?: Callback) => {
    const forme = repliValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    // « sans-changement » (la ligne y est déjà) n'est pas un refus : la liste
    // est rendue telle quelle.
    await geste(
      cb,
      async (cible) => {
        const res = await ecrireRepli(cible, forme.patch);
        return res === "sans-changement" ? { ok: true } : res;
      },
      lireRepli,
      "repli"
    );
  });
}
