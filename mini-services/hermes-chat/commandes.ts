// Commandes du moteur dans le chat (26/12) — partie PURE, sans effet de bord.
//
// Règle (annoncée à l'utilisatrice, puis « go ») : un message dont le texte
// commence par « / » est une COMMANDE. Il part au moteur par `slash.exec`,
// pas au modèle — comme dans le terminal Hermes. Le moteur décide, exécute
// et garde ses propres garde-fous (aucune clé transmise à la commande, sortie
// masquée) ; l'application n'ajoute aucun droit.
//
// Contrat lu dans le moteur (gateway/session_commands.py, execute_command) :
//   slash.exec {session_id, command} → {type:'exec', output}           : texte à montrer
//                                    → {type:'send'|'skill', message, notice?} : le client soumet le tour
//   refus = erreur JSON-RPC {code, message, data:{reason, detail?}}     : raison + conseil
//  Une commande rapide « exec » passe par le même chemin (résolution des
//  alias, exécution par le moteur : environnement nettoyé, sortie masquée).

import type { ChatMessage } from "./shared/chat-protocol";

// La règle « / » = commande vit dans shared/ : le front l'importe aussi.
import { nomCommande } from "./shared/commande";
export { texteCommande, nomCommande } from "./shared/commande";

/** Sortie normalisée d'une commande. */
export type SortieCommande =
  /** Le moteur a exécuté : `texte` est à montrer tel quel. */
  | { type: "exec"; texte: string }
  /** Le moteur a préparé un tour (skill) : le client soumet `message`.
   *  `notice` (vide s'il n'y en a pas) a été dit par le moteur en préparant. */
  | { type: "send"; message: string; notice: string };

/** Un message du DIALOGUE (utilisateur ou modèle) — les blocs « Commande »
 *  (sortie d'une commande « /… ») en sont exclus : historique du tour,
 *  historique résumé, lien de partage. */
export function estDialogue(m: Pick<ChatMessage, "kind">): boolean {
  return m.kind !== "command";
}

/** Réponse de `slash.exec` → sortie normalisée. Tolérante : un moteur plus
 *  ancien ou une fausse gateway peuvent répondre autrement (texte nu,
 *  vide, champs absents). */
export function lireSortieCommande(resultat: unknown): SortieCommande {
  const r = lireForme(resultat);
  const message = texteBrut(r.message);
  // « send » (commande à consigne, /plan…) et « skill » (/pdf …) : le moteur a
  // construit un tour — le client le soumet. Sa ligne « display » rend le
  // texte tel que tapé (déjà dans la bulle) : seule sa remarque reste à montrer.
  if ((r.type === "send" || r.type === "skill") && message.trim()) {
    return { type: "send", message, notice: texteBrut(r.notice).trim() };
  }
  return { type: "exec", texte: texteBrut(r.output) };
}

function lireForme(resultat: unknown): Record<"type" | "output" | "message" | "notice", unknown> {
  const r = (resultat ?? {}) as Record<string, unknown>;
  return { type: r.type, output: r.output, message: r.message, notice: r.notice };
}

function texteBrut(valeur: unknown): string {
  return typeof valeur === "string" ? valeur : "";
}

/** Un refus du moteur ? — erreur JSON-RPC dont `data.reason` est connue.
 *  Tout le reste (gateway absente, socket morte) est une erreur de transport. */
export function estRefusMoteur(erreur: unknown): boolean {
  return raisonDeRefus(erreur) !== null;
}

function raisonDeRefus(erreur: unknown): string | null {
  const raison = (erreur as { data?: { reason?: unknown } } | null)?.data?.reason;
  return typeof raison === "string" && raison ? raison : null;
}

function detailDeRefus(erreur: unknown): string {
  const detail = (erreur as { data?: { detail?: unknown } } | null)?.data?.detail;
  return typeof detail === "string" ? detail.trim() : "";
}

function codeDe(erreur: unknown): number {
  const code = (erreur as { code?: unknown } | null)?.code;
  return typeof code === "number" ? code : Number(code);
}

/** Raisons du moteur qui ont un sens pour l'utilisatrice. Les autres
 *  restent nommées telles quelles (jamais maquillées). */
const INTITULES: Record<string, string> = {
  unsupported_command: "Commande indisponible ici",
  command_unavailable: "Commande indisponible dans cette session",
  invalid_params: "Paramètres refusés par le moteur",
  permission_denied: "Le moteur refuse cette commande à cette session",
  cwd_unavailable:
    "La session n'a pas de dossier de travail : la commande ne peut pas tourner ici",
  session_read_only: "Cette conversation est en lecture seule dans le moteur",
  not_found: "Session inconnue du moteur — rouvre la conversation",
  runtime_draining: "Le moteur s'arrête — réessaie dans un instant",
};

/** Codes amont « session occupée » (même contrat que le tour : 4009, 4091). */
const CODES_OCCUPE: readonly number[] = [4009, 4091];

/** Refus du moteur → texte du bloc. Sa raison et son conseil (`detail`) sont
 *  gardés tels quels : le moteur a parlé, on ne le corrige pas. */
export function texteRefusCommande(commande: string, erreur: unknown): string {
  const lignes = [`${intituleRefus(erreur)} : /${nomCommande(commande)}`];
  const detail = detailDeRefus(erreur);
  if (detail) lignes.push("", detail);
  // Sans conseil du moteur, le renvoi à /help reste la meilleure sortie ;
  // avec lui, le moteur a déjà dit quoi faire — on n'ajoute rien.
  if (raisonDeRefus(erreur) === "unsupported_command" && !detail) {
    lignes.push("", "/help liste les commandes qui tournent ici.");
  }
  return lignes.join("\n");
}

function intituleRefus(erreur: unknown): string {
  const raison = raisonDeRefus(erreur);
  const connu = raison === null ? undefined : INTITULES[raison];
  if (connu) return connu;
  if (CODES_OCCUPE.includes(codeDe(erreur))) {
    return "Le moteur est occupé — réessaie après la réponse en cours";
  }
  return `Commande refusée par le moteur (${raison ?? "motif inconnu"})`;
}
