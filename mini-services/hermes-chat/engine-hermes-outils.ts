// Les hooks shell du moteur (report de la maquette, chantier 4 lot 1 —
// DESIGN-EPURE §84) : ce que le bloc « Hooks » de l'entrée « Tools &
// extensions » lit et écrit. Rien ne vit dans le service : chaque lecture va
// chercher la liste chez le moteur, chaque geste passe par sa porte.
//
// Les portes, lues dans le code du moteur (hermes_cli/web_routers/ops.py,
// mesurées le 27/12 — docs/RELEVE-MOTEUR-PARAMETRES.md) :
//   • GET /api/ops/hooks — les hooks configurés, chacun avec son consentement
//     (`allowed` : la commande figure dans la liste d'approbation du profil),
//     et les événements que le moteur accepte (`valid_events`, 48 ici) ;
//   • POST /api/ops/hooks {event, command, approve} — écrit le bloc `hooks:` du
//     moteur et, avec `approve`, l'approbation. Effet à la prochaine session ;
//   • DELETE /api/ops/hooks {event, command} — retire le hook ET son
//     approbation (un ajout ultérieur redemande).
// Dans cette app, la passerelle ne demande jamais son consentement à un
// terminal (agent/shell_hooks.py) : une commande ajoutée sans approbation ne
// s'enregistre pas. L'approbation se donne donc au geste, ici — c'est l'écran
// qui demande quand « Accept new hook commands without asking » est éteint.
import { engineFetch, type EngineTarget } from "./engine-providers";
import { cause, type Geste, type Lecture } from "./engine-skills";
import type { HookMoteur } from "./shared/cles-hermes";

function texte(v: unknown): string {
  return typeof v === "string" ? v : "";
}

export interface HooksLus {
  hooks: HookMoteur[];
  /** Les événements que le moteur accepte (VALID_HOOKS), pour le menu. */
  evenements: string[];
}

/** Les hooks et les événements du moteur, depuis le corps de GET /api/ops/hooks.
 *  Un corps qui n'est pas celui de cette porte (une erreur, une liste) rend
 *  null — jamais une liste vide mensongère. */
export function hooksDepuis(corps: unknown): HooksLus | null {
  if (!corps || typeof corps !== "object" || Array.isArray(corps)) return null;
  const c = corps as Record<string, unknown>;
  if (!Array.isArray(c.hooks) || !Array.isArray(c.valid_events)) return null;
  const hooks: HookMoteur[] = [];
  for (const brut of c.hooks) {
    if (!brut || typeof brut !== "object") continue;
    const h = brut as Record<string, unknown>;
    const evenement = texte(h.event).trim();
    const commande = texte(h.command).trim();
    if (!evenement || !commande) continue;
    hooks.push({ evenement, commande, approuve: h.allowed === true });
  }
  const evenements = c.valid_events.filter((x): x is string => typeof x === "string" && x.length > 0);
  return { hooks, evenements };
}

/** Lecture : les hooks du moteur et ses événements. */
export async function lireHooks(target: EngineTarget): Promise<Lecture<HooksLus>> {
  const res = await engineFetch(target, "/api/ops/hooks");
  const valeur = res.ok ? hooksDepuis(res.body) : null;
  if (!valeur) return { ok: false, error: cause(res) };
  return { ok: true, valeur };
}

/** Le nom d'un événement de hook : lettres, chiffres et soulignés — la forme
 *  de VALID_HOOKS chez le moteur (hermes_cli/plugins.py). */
export const NOM_EVENEMENT = /^[a-z0-9_]{1,64}$/;

/** L'issue d'un ajout : écrite, et approuvée quand le moteur a retenu l'approbation. */
export type IssueHook = Geste & { approuve?: boolean };

/** Ajoute UN hook : la commande entre sous son événement chez le moteur, avec
 *  l'approbation demandée par l'écran. */
export async function ajouterHook(
  target: EngineTarget,
  hook: { evenement: string; commande: string; approuver: boolean }
): Promise<IssueHook> {
  const res = await engineFetch(target, "/api/ops/hooks", {
    method: "POST",
    body: { event: hook.evenement, command: hook.commande, approve: hook.approuver },
  });
  if (!res.ok) return { ok: false, error: cause(res) };
  const corps = res.body as Record<string, unknown> | null;
  return corps?.approved === true ? { ok: true, approuve: true } : { ok: true };
}

/** Retire UN hook : le moteur retire du même geste son approbation. */
export async function retirerHook(
  target: EngineTarget,
  hook: { evenement: string; commande: string }
): Promise<Geste> {
  const res = await engineFetch(target, "/api/ops/hooks", {
    method: "DELETE",
    body: { event: hook.evenement, command: hook.commande },
  });
  if (!res.ok) return { ok: false, error: cause(res) };
  return { ok: true };
}
