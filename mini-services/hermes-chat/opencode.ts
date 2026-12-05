// OpenCode Zen/Go (opencode.ai) — surfaces et en-tête d'affinité.
//
// Le relais OpenCode exige `x-opencode-session` sur CHAQUE requête HTTP
// (chat, liste des modèles) : sans lui, le service répond
// « 400 MissingSessionID — Request is missing x-opencode-session » (mesuré
// sur la clé réelle, 05/12). La valeur n'a qu'à être OPAQUE et STABLE : le
// relais épingle sur le même backend amont les requêtes qui la partagent
// (cache de prompt chaud). Le moteur Hermes la dérive de la conversation ;
// la surface web en tient une par processus — suffisant pour ne pas casser.
//
// Deux surfaces distinctes, deux abonnements distincts :
//   • OpenCode Go  : https://opencode.ai/zen/go/v1 (abonnement Go)
//   • OpenCode Zen : https://opencode.ai/zen/v1    (recharge à l'usage)
// Une clé Go ne parle PAS à la surface « inference » (402 : le modèle y est
// facturé sur le solde, pas sur l'abonnement).

export const OPENCODE_SESSION_HEADER = "x-opencode-session";
export const OPENCODE_ZEN_BASE = "https://opencode.ai/zen/v1";
export const OPENCODE_GO_BASE = "https://opencode.ai/zen/go/v1";

let porteeProcessus = "";

/** Vrai quand le nom ou l'adresse désigne le relais OpenCode. */
export function estCibleOpencode(
  nom: string | null | undefined,
  baseUrl: string | null | undefined,
): boolean {
  if (/opencode/i.test(String(nom ?? ""))) return true;
  try {
    return new URL(String(baseUrl ?? "")).hostname === "opencode.ai";
  } catch {
    return false;
  }
}

/** En-tête d'affinité OpenCode (vide pour tout autre fournisseur).
 *  `portee` = identifiant de conversation quand on en a un ; sinon une
 *  portée de processus, générée une fois, opaque. */
export function entetesOpencode(
  nom: string | null | undefined,
  baseUrl: string | null | undefined,
  portee?: string | null,
): Record<string, string> {
  if (!estCibleOpencode(nom, baseUrl)) return {};
  const demandee = String(portee ?? "").trim();
  if (demandee) return { [OPENCODE_SESSION_HEADER]: demandee };
  if (!porteeProcessus) {
    porteeProcessus = `webui-${Math.random().toString(16).slice(2, 18)}`;
  }
  return { [OPENCODE_SESSION_HEADER]: porteeProcessus };
}
