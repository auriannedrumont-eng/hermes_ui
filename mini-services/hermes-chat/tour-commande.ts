// Tour de COMMANDE (26/12) — la seule partie à effet de bord des commandes
// du moteur dans le chat (cf. commandes.ts pour la règle et le contrat).
//
// Ce que l'écran voit, dans l'ordre : la bulle de l'utilisatrice (le texte
// tapé) ; une ligne d'attente « Commande /status… » ; puis le bloc
// « Commande » avec la sortie du moteur — ou sa raison de refus. Si le
// moteur prépare un tour (skill), un tour de modèle ordinaire part ensuite
// avec le message qu'il a construit.
//
// Le fil reste occupé le temps de l'exécution (même clé qu'un tour) : un
// second envoi attend, Stop ferme l'attente. Une erreur de transport (gateway
// absente) remonte telle quelle : le gardien du tour l'affiche (carte
// [HERMES_OFFLINE]) — elle n'est jamais maquillée en sortie de commande.

import type { Server } from "socket.io";
import type { ChatMessage } from "./shared/chat-protocol";
import type { Store } from "./store";
import { estRefusMoteur, lireSortieCommande, nomCommande, texteRefusCommande } from "./commandes";

export interface DepsTourCommande<Opt> {
  store: Pick<Store, "appendMessage">;
  io: Pick<Server, "emit">;
  /** Clés de tour occupées — les MÊMES que celles des tours de modèle. */
  running: Map<string, AbortController>;
  /** Session moteur de la conversation — même clé que ses tours de modèle. */
  sessionMoteur: (conversationId: string, signal: AbortSignal) => Promise<string | null>;
  /** Le RPC `slash.exec` du connecteur (injecté : les essais le remplacent). */
  executer: (motorSessionId: string | null, commande: string) => Promise<unknown>;
  /** Un tour de modèle ordinaire (skill que le moteur demande de soumettre). */
  lancerTour: (conversationId: string, opts: Opt) => Promise<unknown>;
}

/** Options du tour d'origine : on n'y touche que pour remplacer le texte. */
export interface OptsWithCommande {
  content: string;
  variant?: "a" | "b";
}

const SANS_SORTIE = "(La commande n'a rien renvoyé.)";
const ARRET_COMMANDE = "Commande arrêtée avant sa réponse — le moteur a pu l'exécuter tout de même.";

type IssueCommande =
  | { sort: "interrompu" }
  | { sort: "refus"; erreur: unknown }
  | { sort: "reponse"; valeur: unknown };

type DepsBloc = Pick<DepsTourCommande<never>, "store" | "io">;

interface EnTour {
  messageId: string;
  variante: "a" | "b" | undefined;
}

/** Exécute une commande « /… » pour cette conversation et clôt l'attente.
 *  Rend la main quand le bloc est posé — ou, pour un skill, quand le tour
 *  qui suit est fini. */
export async function tourDeCommande<Opt extends OptsWithCommande>(
  deps: DepsTourCommande<Opt>,
  conversationId: string,
  commande: string,
  opts: Opt,
): Promise<void> {
  const variante = opts.variant;
  const cle = cleDe(conversationId, variante);
  if (deps.running.has(cle)) return;
  const controller = new AbortController();
  deps.running.set(cle, controller);
  const enTour: EnTour = { messageId: crypto.randomUUID(), variante };
  const fin = variante ? { variant: variante } : {};
  deps.io.emit("stream:start", { conversationId, messageId: enTour.messageId, ...fin });
  deps.io.emit("stream:status", {
    conversationId,
    messageId: enTour.messageId,
    status: `Commande /${nomCommande(commande)}…`,
    ...fin,
  });
  try {
    await derouler(deps, conversationId, commande, opts, enTour, controller.signal);
  } finally {
    if (deps.running.get(cle) === controller) deps.running.delete(cle);
  }
}

function cleDe(conversationId: string, variante: "a" | "b" | undefined): string {
  return variante ? `${conversationId}:${variante}` : conversationId;
}

async function derouler<Opt extends OptsWithCommande>(
  deps: DepsTourCommande<Opt>,
  conversationId: string,
  commande: string,
  opts: Opt,
  enTour: EnTour,
  signal: AbortSignal,
): Promise<void> {
  const issue = await attendreIssue(deps.sessionMoteur, deps.executer, conversationId, commande, signal);
  if (issue.sort === "interrompu") {
    // Stop : l'attente se ferme sans attendre le moteur. On n'a pas la sortie
    // — on ne l'invente pas ; le bloc dit l'arrêt, et que le moteur a pu
    // terminer la commande tout de même (seule l'attente est interrompue).
    cloreAvec(deps, conversationId, ARRET_COMMANDE, enTour);
    return;
  }
  if (issue.sort === "refus") {
    cloreAvec(deps, conversationId, texteRefusCommande(commande, issue.erreur), enTour);
    return;
  }
  const sortie = lireSortieCommande(issue.valeur);
  if (sortie.type === "exec") {
    cloreAvec(deps, conversationId, sortie.texte.trim() ? sortie.texte : SANS_SORTIE, enTour);
    return;
  }
  // « send » : le moteur a construit un tour (skill). Sa remarque, s'il y en a
  // une, reste dans le fil comme bloc « Commande » ; puis le tour part avec
  // le message du moteur — le texte tapé reste la bulle de l'utilisatrice.
  if (sortie.notice) {
    deps.io.emit("message:appended", {
      conversationId,
      message: persisterBloc(deps, conversationId, sortie.notice),
    });
  }
  deps.io.emit("stream:done", { conversationId, messageId: enTour.messageId });
  deps.running.delete(cleDe(conversationId, enTour.variante)); // la place est rendue AVANT le tour
  await deps.lancerTour(conversationId, { ...opts, content: sortie.message });
}

function cloreAvec(deps: DepsBloc, conversationId: string, texte: string, enTour: EnTour): void {
  deps.io.emit("stream:done", {
    conversationId,
    messageId: enTour.messageId,
    message: persisterBloc(deps, conversationId, texte),
  });
}

function persisterBloc(deps: DepsBloc, conversationId: string, contenu: string): ChatMessage {
  return deps.store.appendMessage({
    conversationId,
    role: "assistant",
    kind: "command",
    content: contenu,
  });
}

/** Lance la commande ; un arrêt (Stop) ferme l'attente sans attendre le
 *  moteur. Seul un REFUS du moteur est traité ici — toute autre erreur
 *  (transport, gateway absente) est relancée telle quelle. */
async function attendreIssue(
  sessionMoteur: (conversationId: string, signal: AbortSignal) => Promise<string | null>,
  executer: (motorSessionId: string | null, commande: string) => Promise<unknown>,
  conversationId: string,
  commande: string,
  signal: AbortSignal,
): Promise<IssueCommande> {
  if (signal.aborted) return { sort: "interrompu" };
  return new Promise<IssueCommande>((resolve, reject) => {
    const arret = () => resolve({ sort: "interrompu" });
    signal.addEventListener("abort", arret, { once: true });
    sessionMoteur(conversationId, signal)
      .then((id) => executer(id, commande))
      .then(
        (valeur) => resolve({ sort: "reponse", valeur }),
        (erreur: unknown) => {
          if (estRefusMoteur(erreur)) resolve({ sort: "refus", erreur });
          else reject(erreur);
        },
      )
      .finally(() => signal.removeEventListener("abort", arret));
  });
}
