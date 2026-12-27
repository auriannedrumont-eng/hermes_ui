// Handlers « hermes » du lot 3 (panneau réel, chantier 3 — DESIGN-EPURE §83) :
// les tâches planifiées (Automation), les profils du moteur, l'import/export,
// les sessions d'autres agents (Profiles). Même discipline qu'au lot 2
// (hermes-reglages-cles.ts) : tout vit chez le moteur
// (engine-hermes-automatisation.ts), le service ne garde AUCUNE copie. Une
// lecture répond à l'appel ; un geste écrit par la porte du moteur, puis la
// liste est RELUE et rendue — l'écran ne devine jamais l'état après un geste.
// Les valideurs sont exportés pour l'épreuve scripts/test-hermes-automatisation.ts
// (aucun réseau : les formes sont jugées seules).
import type { Socket } from "socket.io";
import { repondre } from "./reponse";
import { cibleMoteur } from "./providers-engine";
import type { EngineTarget } from "../engine-providers";
import type { Geste, Lecture } from "../engine-skills";
import {
  basculerTache,
  creerProfil,
  creerTache,
  exporterProfil,
  lireProfils,
  lireSessionsEtrangeres,
  lireTaches,
  NOM_PROFIL,
  restaurerProfil,
  retirerTache,
  type NouvelleTache,
} from "../engine-hermes-automatisation";

const SANS_MOTEUR = "Hermes is off or did not answer — these lines are read from Hermes itself.";

type Callback = ((data: unknown) => void) | undefined;

/** Le champ texte d'un payload, débarrassé de ses espaces (absent = vide). */
const champ = (valeur: unknown): string => (typeof valeur === "string" ? valeur.trim() : "");

/** La cible du moteur, ou rien — et la cause dite à l'appelant. */
function cibleOuRefus(cb: Callback): EngineTarget | null {
  const cible = cibleMoteur();
  if (!cible) repondre(cb, { error: SANS_MOTEUR });
  return cible;
}

/** Une lecture chez le moteur : sa valeur sous `cle`, ou la cause de son refus. */
async function lire<T>(
  cb: Callback,
  lecture: (cible: EngineTarget) => Promise<Lecture<T>>,
  cle: string
): Promise<void> {
  const cible = cibleOuRefus(cb);
  if (!cible) return;
  const res = await lecture(cible);
  repondre(cb, res.ok ? { [cle]: res.valeur } : { error: res.error });
}

// ── Les valideurs (exportés pour l'épreuve) ────────────────────────────────

/** Valide la création d'UNE tâche : un nom, quand elle tourne, ce qu'elle fait
 *  — dans les formes que la porte du moteur attend. */
export function tacheValide(payload: unknown): NouvelleTache | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const nom = champ(brut.nom);
  const quand = champ(brut.quand);
  const fait = champ(brut.fait);
  if (!nom || nom.length > 80) return { error: "Name: a name of 80 characters at most is expected." };
  if (!quand || quand.length > 120) {
    return { error: "When: when the job runs is expected (example: every monday 9am)." };
  }
  if (!fait || fait.length > 4000) {
    return { error: "Do: what the job does is expected (4,000 characters at most)." };
  }
  return { nom, quand, fait };
}

/** Valide l'interrupteur d'UNE tâche : son identifiant chez le moteur et son sens. */
export function basculeTacheValide(payload: unknown): { id: string; actif: boolean } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const id = champ(brut.id);
  if (!id || id.length > 128) return { error: "Scheduled job: its identifier is expected." };
  if (typeof brut.actif !== "boolean") return { error: "Scheduled job: on or off is expected." };
  return { id, actif: brut.actif };
}

/** Valide le retrait d'UNE tâche : son identifiant chez le moteur. */
export function retraitTacheValide(payload: unknown): { id: string } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const id = champ(brut.id);
  if (!id || id.length > 128) return { error: "Scheduled job: its identifier is expected." };
  return { id };
}

/** Valide le nom d'un profil du moteur (la porte refuse « default » : c'est
 *  le profil intégré). */
export function nomProfilValide(payload: unknown): { nom: string } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const nom = champ(brut.nom).toLowerCase();
  if (!NOM_PROFIL.test(nom)) {
    return {
      error:
        "Profile name: lowercase letters, numbers, « - » or « _ », starting with a letter or a number (example: work).",
    };
  }
  if (nom === "default") return { error: "Profile name: « default » is the built-in profile." };
  return { nom };
}

/** Valide le chemin d'une archive à restaurer : un chemin de CE disque (le
 *  moteur juge le reste — son refus remonte tel quel). */
export function archiveValide(payload: unknown): { chemin: string } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const chemin = champ(brut.chemin);
  if (!chemin || chemin.length > 500) {
    return { error: "Archive: the path of a profile archive on this computer is expected." };
  }
  return { chemin };
}

// ── Le registre ────────────────────────────────────────────────────────────

export function registerHermesAutomatisationHandlers(socket: Socket): void {
  /** La liste des profils RELUE : `profils` et le profil servi `courant`,
   *  sous deux champs — ou l'écran est prié de relire. */
  const rendreProfils = async (cb: Callback, cible: EngineTarget, suite: Record<string, unknown> = {}) => {
    const relit = await lireProfils(cible);
    repondre(
      cb,
      relit.ok
        ? { ok: true, profils: relit.valeur.profils, courant: relit.valeur.courant, ...suite }
        : { ok: true, aRelire: true, ...suite }
    );
  };

  /** Après un geste sur les tâches : la liste est RELUE et rendue sous
   *  `taches`. Relecture impossible : le geste est dit fait, et l'écran est
   *  prié de relire — il ne garde pas un état que le moteur n'a pas confirmé. */
  const rendreTaches = async (cb: Callback, cible: EngineTarget, suite: Record<string, unknown> = {}) => {
    const relit = await lireTaches(cible);
    repondre(cb, relit.ok ? { ok: true, taches: relit.valeur, ...suite } : { ok: true, aRelire: true, ...suite });
  };

  /** Un geste écrit chez le moteur ; la cible rendue sert à relire. Le refus
   *  du service ou du moteur est rendu à l'appelant — jamais avalé. */
  const geste = async (cb: Callback, ecrit: (cible: EngineTarget) => Promise<Geste>): Promise<EngineTarget | null> => {
    const cible = cibleOuRefus(cb);
    if (!cible) return null;
    const res = await ecrit(cible);
    if (!res.ok) {
      repondre(cb, { error: res.error ?? "Hermes refused the write." });
      return null;
    }
    return cible;
  };

  socket.on("hermes:taches", (cb?: Callback) => {
    void lire(cb, lireTaches, "taches");
  });
  socket.on("hermes:profils", async (cb?: Callback) => {
    const cible = cibleOuRefus(cb);
    if (cible) await rendreProfils(cb, cible);
  });
  socket.on("hermes:sessions-etrangeres", (cb?: Callback) => {
    void lire(cb, lireSessionsEtrangeres, "sessions");
  });

  socket.on("hermes:tache-creer", async (payload: unknown, cb?: Callback) => {
    const forme = tacheValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const cible = await geste(cb, (c) => creerTache(c, forme));
    if (cible) await rendreTaches(cb, cible);
  });

  socket.on("hermes:tache-basculer", async (payload: unknown, cb?: Callback) => {
    const forme = basculeTacheValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const cible = await geste(cb, (c) => basculerTache(c, forme.id, forme.actif));
    if (cible) await rendreTaches(cb, cible);
  });

  socket.on("hermes:tache-retirer", async (payload: unknown, cb?: Callback) => {
    const forme = retraitTacheValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const cible = await geste(cb, (c) => retirerTache(c, forme.id));
    if (cible) await rendreTaches(cb, cible);
  });

  socket.on("hermes:profil-creer", async (payload: unknown, cb?: Callback) => {
    const forme = nomProfilValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const cible = await geste(cb, (c) => creerProfil(c, forme.nom));
    if (cible) await rendreProfils(cb, cible);
  });

  socket.on("hermes:profil-exporter", async (payload: unknown, cb?: Callback) => {
    const forme = nomProfilValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const cible = cibleOuRefus(cb);
    if (!cible) return;
    const res = await exporterProfil(cible, forme.nom);
    repondre(cb, res.ok ? { ok: true, archive: res.archive } : { error: res.error });
  });

  socket.on("hermes:profil-restaurer", async (payload: unknown, cb?: Callback) => {
    const forme = archiveValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const cible = cibleOuRefus(cb);
    if (!cible) return;
    const res = await restaurerProfil(cible, forme.chemin);
    if (!res.ok) {
      repondre(cb, { error: res.error });
      return;
    }
    await rendreProfils(cb, cible, { nom: res.nom });
  });
}
