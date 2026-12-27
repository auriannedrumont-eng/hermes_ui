// Handlers « hermes » du lot 2 (panneau réel, chantier 3 — DESIGN-EPURE §82) :
// les groupes d'outils (Capabilities) et les clés de configuration
// (Permissions, Privacy, Limits). Même discipline qu'au lot 1
// (hermes-reglages.ts) : tout vit chez le moteur (engine-hermes-reglages.ts),
// le service ne garde AUCUNE copie. Une lecture répond à l'appel ; un geste
// écrit UNE clé par la porte du moteur, répond, puis renvoie la valeur RELUE
// — l'écran ne devine jamais l'état après une écriture, il le reçoit.
// Les valideurs sont exportés pour l'épreuve scripts/test-hermes-reglages.ts
// (aucun réseau : les formes sont jugées seules).
import type { Socket } from "socket.io";
import { repondre } from "./reponse";
import { cibleMoteur } from "./providers-engine";
import type { EngineTarget } from "../engine-providers";
import type { Lecture } from "../engine-skills";
import { cleConnue, cleEcrivable, CLE_HERMES, fuseauValide, type ValeurCle } from "../shared/cles-hermes";
import {
  ecrireCle,
  ecrireListe,
  ecrireMetriques,
  ecrireOutil,
  lireCles,
  lireGroupesOutils,
  NOM_GROUPE,
  type IssueOutil,
} from "../engine-hermes-reglages";

const SANS_MOTEUR = "Hermes is off or did not answer — these settings are read from Hermes itself.";
const CLES_METRIQUES = ["telemetry.shared_metrics.enabled", "telemetry.shared_metrics.send"] as const;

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

/** Valide la demande de lecture : des clés connues, rien d'autre. */
export function clesValides(payload: unknown): string[] | { error: string } {
  const demandes = (payload ?? {}) as { cles?: unknown };
  if (!Array.isArray(demandes.cles)) return { error: "No setting to read." };
  for (const cle of demandes.cles) {
    if (typeof cle !== "string" || !cleConnue(cle)) return { error: `Unknown setting: ${String(cle)}` };
  }
  return demandes.cles as string[];
}

/** Le fuseau, quand la clé est la sienne : connu de la machine, sinon le
 *  refus (relu côté service — la porte du moteur n'en juge pas). */
function refusFuseau(cle: string, valeur: string): string | null {
  if (cle !== "timezone" || fuseauValide(valeur)) return null;
  return "Time zone: a known zone name is expected (example: Europe/Paris), or nothing for this computer's zone.";
}

/** Un choix fermé : une des options de la table, telle que la porte l'écrit. */
function choixValide(
  cle: string,
  libelle: string,
  choix: { options: { valeur: string }[] },
  valeur: unknown
): { cle: string; valeur: ValeurCle } | { error: string } {
  if (typeof valeur !== "string" || !choix.options.some((o) => o.valeur === valeur)) {
    return { error: `${libelle}: one of the proposed choices is expected` };
  }
  return { cle, valeur };
}

/** Valide un geste sur UNE clé : clé connue et non en lecture seule, valeur
 *  dans la forme de la table (interrupteur, nombre entre deux bornes, court
 *  texte) — null quand la clé peut manquer. Une clé hors table est refusée,
 *  jamais ignorée en silence. */
export function cleValide(payload: unknown): { cle: string; valeur: ValeurCle } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const cle = champ(brut.cle);
  if (!cleEcrivable(cle)) return { error: `Unknown setting: ${cle || "?"}` };
  const regle = CLE_HERMES[cle];
  const valeur = brut.valeur;
  const forme = regle.forme;
  if (forme === "booleen") {
    if (typeof valeur !== "boolean") return { error: `${regle.libelle}: a switch is expected` };
    return { cle, valeur };
  }
  if (forme === "liste") return { error: `${regle.libelle}: add or remove one line` };
  if ("texte" in forme) {
    if (typeof valeur !== "string" || valeur.length > forme.texte.max) {
      return { error: `${regle.libelle}: a text of ${forme.texte.max} characters at most is expected` };
    }
    // Un fuseau est connu de la machine (ou vide = celui de la machine). La
    // porte du moteur n'en juge pas : une valeur inconnue y retombe en silence
    // sur le fuseau de la machine — l'écran n'en dirait rien.
    const refus = refusFuseau(cle, valeur);
    if (refus) return { error: refus };
    return { cle, valeur: valeur.trim() };
  }
  // Un choix fermé : une des options de la table, telle que la porte l'écrit.
  if ("choix" in forme) return choixValide(cle, regle.libelle, forme.choix, valeur);
  // Un nombre : entier ou à virgule, entre deux bornes.
  if (valeur === null) {
    return regle.nul ? { cle, valeur: null } : { error: `${regle.libelle}: a number is expected` };
  }
  if (typeof valeur !== "number" || !Number.isFinite(valeur)) {
    return { error: `${regle.libelle}: a number is expected` };
  }
  if ("entier" in forme) {
    const { min, max } = forme.entier;
    if (!Number.isInteger(valeur) || valeur < min || valeur > max) {
      return { error: `${regle.libelle}: a whole number between ${min.toLocaleString("en-US")} and ${max.toLocaleString("en-US")}` };
    }
    return { cle, valeur };
  }
  const { min, max } = forme.decimal;
  if (valeur < min || valeur > max) {
    return { error: `${regle.libelle}: a number between ${min} and ${max}` };
  }
  return { cle, valeur };
}

/** Valide un geste sur une liste du moteur : on ajoute UNE ligne ou on en
 *  retirer UNE — jamais les deux, jamais aucune. Un nom de site n'a pas
 *  d'espace ; un motif de commande peut en avoir. */
export function listeValide(
  payload: unknown
): { cle: string; ajouter?: string; retirer?: string } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const cle = champ(brut.cle);
  if (!cleConnue(cle) || CLE_HERMES[cle].forme !== "liste") {
    return { error: `Unknown setting: ${cle || "?"}` };
  }
  const ajouter = champ(brut.ajouter);
  const retirer = champ(brut.retirer);
  if (Boolean(ajouter) === Boolean(retirer)) {
    return { error: "Add one line, or remove one — one of the two." };
  }
  const ligne = ajouter || retirer;
  if (ligne.length > 300) return { error: "This line is too long (300 characters at most)." };
  if (cle.endsWith(".domains") && /\s/.test(ligne)) {
    return { error: "A site name has no space (example: example.com)." };
  }
  return ajouter ? { cle, ajouter } : { cle, retirer };
}

/** Valide les deux interrupteurs des métriques. */
export function metriquesValides(payload: unknown): { enabled: boolean; send: boolean } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  if (typeof brut.enabled !== "boolean" || typeof brut.send !== "boolean") {
    return { error: "Usage metrics: two switches are expected." };
  }
  // L'envoi n'a de sens qu'avec la collecte : la porte du moteur le retient.
  return { enabled: brut.enabled, send: brut.enabled && brut.send };
}

/** Valide la bascule d'UN groupe d'outils. */
export function outilValide(payload: unknown): { name: string; enabled: boolean } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const name = champ(brut.name);
  if (!NOM_GROUPE.test(name)) return { error: "Unknown toolset." };
  if (typeof brut.enabled !== "boolean") return { error: "Tool access: a switch is expected." };
  return { name, enabled: brut.enabled };
}

export function registerHermesReglagesClesHandlers(socket: Socket): void {
  socket.on("hermes:outils", (cb?: Callback) => lire(cb, lireGroupesOutils, "groupes"));
  socket.on("hermes:cles", (payload: unknown, cb?: Callback) => {
    const forme = clesValides(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    void lire(cb, (cible) => lireCles(cible, forme), "valeurs");
  });

  /** Après un geste réussi : la valeur est RELUE chez le moteur et rendue sous
   *  `cles`. Relecture impossible : le geste est dit fait, et l'écran est prié
   *  de relire — il ne garde pas un état que le moteur n'a pas confirmé. */
  const rendreRelu = async (cb: Callback, cible: EngineTarget, cles: readonly string[], suite: Record<string, unknown> = {}) => {
    const relit = await lireCles(cible, cles);
    repondre(cb, relit.ok ? { ok: true, valeurs: relit.valeur, ...suite } : { ok: true, aRelire: true, ...suite });
  };

  const geste = async (
    cb: Callback,
    ecrit: (cible: EngineTarget) => Promise<{ ok: boolean; error?: string }>,
    cles: readonly string[],
    suite: (issue: { ok: boolean; error?: string }) => Record<string, unknown> = () => ({})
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
    await rendreRelu(cb, cible, cles, suite(res));
  };

  socket.on("hermes:cle-set", async (payload: unknown, cb?: Callback) => {
    const forme = cleValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    await geste(cb, (cible) => ecrireCle(cible, forme.cle, forme.valeur), [forme.cle]);
  });

  socket.on("hermes:liste-set", async (payload: unknown, cb?: Callback) => {
    const forme = listeValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    await geste(
      cb,
      async (cible) => {
        const res = await ecrireListe(cible, forme.cle, forme.ajouter, forme.retirer);
        return res === "sans-changement" ? { ok: true } : res;
      },
      [forme.cle]
    );
  });

  socket.on("hermes:metriques-set", async (payload: unknown, cb?: Callback) => {
    const forme = metriquesValides(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    await geste(cb, (cible) => ecrireMetriques(cible, forme.enabled, forme.send), CLES_METRIQUES);
  });

  socket.on("hermes:outils-set", async (payload: unknown, cb?: Callback) => {
    const forme = outilValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const cible = cibleMoteur();
    if (!cible) {
      repondre(cb, { error: SANS_MOTEUR });
      return;
    }
    const issue: IssueOutil = await ecrireOutil(cible, forme.name, forme.enabled);
    if (!issue.ok) {
      repondre(cb, { error: issue.error });
      return;
    }
    // Un groupe qui s'allume peut lancer son installation en fond : le moteur
    // vient de le dire, l'écran le répète.
    const installation = issue.installation ? { installation: issue.installation } : {};
    const relit = await lireGroupesOutils(cible);
    repondre(cb, relit.ok ? { ok: true, groupes: relit.valeur, ...installation } : { ok: true, aRelire: true, ...installation });
  });
}
