// Handlers « hermes » du chantier 4, lot 1 (panneau réel — DESIGN-EPURE §84) :
// les hooks shell du bloc « Hooks » de l'entrée « Tools & extensions ». Même
// discipline qu'aux lots précédents (hermes-automatisation.ts) : tout vit chez
// le moteur (engine-hermes-outils.ts), le service ne garde AUCUNE copie. Une
// lecture répond à l'appel ; un geste écrit par la porte du moteur, puis la
// liste est RELUE et rendue — l'écran ne devine jamais l'état après un geste.
// Les valideurs sont exportés pour l'épreuve scripts/test-outils-extensions.ts
// (aucun réseau : les formes sont jugées seules).
import type { Socket } from "socket.io";
import { repondre } from "./reponse";
import { cibleMoteur } from "./providers-engine";
import type { EngineTarget } from "../engine-providers";
import { ajouterHook, lireHooks, NOM_EVENEMENT, retirerHook } from "../engine-hermes-outils";

const SANS_MOTEUR = "Hermes is off or did not answer — these lines are read from Hermes itself.";

type Callback = ((data: unknown) => void) | undefined;

/** Le champ texte d'un payload, débarrassé de ses espaces (absent = vide). */
const champ = (valeur: unknown): string => (typeof valeur === "string" ? valeur.trim() : "");

// ── Les valideurs (exportés pour l'épreuve) ────────────────────────────────

/** Valide l'ajout d'UN hook : un événement de la forme de ceux du moteur (la
 *  porte juge qu'il en fait partie), une commande sur une ligne — et
 *  l'approbation que l'écran a demandée (absente = approuvée : dans cette app,
 *  un hook sans approbation ne s'enregistre jamais). */
export function nouveauHookValide(
  payload: unknown
): { evenement: string; commande: string; approuver: boolean } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const evenement = champ(brut.evenement);
  const commande = champ(brut.commande);
  if (!NOM_EVENEMENT.test(evenement)) {
    return { error: "Event: one of the engine's hook events is expected." };
  }
  if (!commande || commande.length > 1000 || /[\r\n]/.test(commande)) {
    return { error: "Command: a shell command of 1,000 characters at most, on one line, is expected." };
  }
  return { evenement, commande, approuver: brut.approuver !== false };
}

/** Valide le retrait d'UN hook : son événement et sa commande, tels que lus. */
export function retraitHookValide(payload: unknown): { evenement: string; commande: string } | { error: string } {
  const brut = (payload ?? {}) as Record<string, unknown>;
  const evenement = champ(brut.evenement);
  const commande = champ(brut.commande);
  if (!evenement || !commande) return { error: "Hook: its event and command are expected." };
  return { evenement, commande };
}

// ── Le registre ────────────────────────────────────────────────────────────

export function registerHermesOutilsHandlers(socket: Socket): void {
  /** La liste RELUE après un geste : `hooks` et `evenements`, ou l'écran est
   *  prié de relire — il ne garde pas un état que le moteur n'a pas confirmé. */
  const rendreHooks = async (cb: Callback, cible: EngineTarget, suite: Record<string, unknown> = {}) => {
    const relit = await lireHooks(cible);
    repondre(
      cb,
      relit.ok
        ? { ok: true, hooks: relit.valeur.hooks, evenements: relit.valeur.evenements, ...suite }
        : { ok: true, aRelire: true, ...suite }
    );
  };

  /** Un geste écrit chez le moteur ; la cible rendue sert à relire. Le refus
   *  du service ou du moteur est rendu à l'appelant — jamais avalé. */
  const geste = async (cb: Callback, ecrit: (cible: EngineTarget) => Promise<{ ok: boolean; error?: string }>): Promise<EngineTarget | null> => {
    const cible = cibleMoteur();
    if (!cible) {
      repondre(cb, { error: SANS_MOTEUR });
      return null;
    }
    const res = await ecrit(cible);
    if (!res.ok) {
      repondre(cb, { error: res.error ?? "Hermes refused the write." });
      return null;
    }
    return cible;
  };

  socket.on("hermes:hooks", (cb?: Callback) => {
    const cible = cibleMoteur();
    if (!cible) {
      repondre(cb, { error: SANS_MOTEUR });
      return;
    }
    void lireHooks(cible).then((res) =>
      repondre(cb, res.ok ? { hooks: res.valeur.hooks, evenements: res.valeur.evenements } : { error: res.error })
    );
  });

  socket.on("hermes:hook-ajouter", async (payload: unknown, cb?: Callback) => {
    const forme = nouveauHookValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const cible = await geste(cb, (c) => ajouterHook(c, forme));
    if (cible) await rendreHooks(cb, cible, { approuve: forme.approuver });
  });

  socket.on("hermes:hook-retirer", async (payload: unknown, cb?: Callback) => {
    const forme = retraitHookValide(payload);
    if ("error" in forme) {
      repondre(cb, { error: forme.error });
      return;
    }
    const cible = await geste(cb, (c) => retirerHook(c, forme));
    if (cible) await rendreHooks(cb, cible);
  });
}
