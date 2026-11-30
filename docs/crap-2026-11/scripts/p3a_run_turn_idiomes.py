"""P3-a phase A (30/11) — runAssistantTurn (CC 77) : idiomes et petites feuilles.

5 familles de remplacements, corps VERBATIM (indentation d'origine conservée) :
  A1. helper module varianteSeule(v) — l'idiome `...(variant ? { variant } : {})`
      répété 14 fois (10 dans runAssistantTurn, 4 dans les étapes vague 4).
  A2. creerEmetteurOutil — le bloc de corrélation des cartes d'outils
      (émetteur d'événements) devient une fonction de module.
  A3. resoudreSessionMoteur — la liaison de session moteur (ternaires
      imbriqués) devient une fonction de module ; commentaire déplacé tel quel.
  A4. systemPromptGateway — l'IIFE du systemPrompt du chemin gateway devient
      une fonction de module.
  A5. diffuserStatus / diffuserRaisonnement / avalerDelta — closures uniques ;
      les callbacks identiques des trois chemins passent par elles.

Usage : --dry-run (essai à blanc) puis écriture réelle comparée à l'essai.
"""
import argparse
import difflib
from pathlib import Path

FICHIER = Path(__file__).resolve().parents[3] / "mini-services/hermes-chat/turn-runner.ts"

FEUILLES_MODULE = '''// ── Feuilles de runAssistantTurn (audit CRAP 30/11, P3) : les blocs
// d'émission et de liaison deviennent des fonctions de module, corps
// VERBATIM (idiome varianteSeule remplacé en passant) ; le corps du tour ne
// garde que l'orchestration.

/** Idiome `...(variant ? { variant } : {})` répété à chaque événement du tour. */
const varianteSeule = (v?: "a" | "b") => (v ? { variant: v } : {});

/** Émetteur des cartes d'outils du tour — corrélation par nom (24/11). */
function creerEmetteurOutil(ctx: {
  toolEvents: ToolEvent[];
  io: Server;
  conversationId: string;
  messageId: string;
  variant?: "a" | "b";
  liveSync: (patch?: Partial<Pick<LiveTurnWire, "status" | "toolEvents" | "modeFlow">>) => void;
}) {
  const { toolEvents, io, conversationId, messageId, variant, liveSync } = ctx;
  return (event: {
    name: string;
    status: "running" | "done" | "error";
    detail?: string;
  }) => {
    // Corrélation par nom (24/11) : un done/error ferme la carte « running »
    // du MÊME outil au lieu d'en pousser une nouvelle — sinon le filet de
    // clôture créait une carte de plus et le spinner orphelin restait.
    if (event.status !== "running") {
      for (let i = toolEvents.length - 1; i >= 0; i--) {
        const prev = toolEvents[i];
        if (prev.name === event.name && prev.status === "running") {
          toolEvents[i] = { ...prev, status: event.status, detail: event.detail ?? prev.detail };
          io.emit("stream:tool", {
            conversationId,
            messageId,
            event: toolEvents[i],
            ...(varianteSeule(variant)),
          });
          liveSync({ toolEvents: [...toolEvents] });
          return;
        }
      }
    }
    const toolEvent: ToolEvent = { ...event, at: new Date().toISOString() };
    toolEvents.push(toolEvent);
    io.emit("stream:tool", {
      conversationId,
      messageId,
      event: toolEvent,
      ...(varianteSeule(variant)),
    });
    liveSync({ toolEvents: [...toolEvents] });
  };
}

/** Liaison de la conversation à une session moteur (bascule sessions
 *  natives, 75) — le tour gateway tente le chemin REST et replie sur le
 *  WebSocket ; retourne null sans jamais bloquer. */
async function resoudreSessionMoteur(
  connector: HermesConnector,
  store: Store,
  conversationId: string,
  signal: AbortSignal
): Promise<string | null> {
      const motorSessionId =
        connector.mode === "gateway" && connector.gatewayUrl
          ? (await connector.hasRestContract())
            ? await ensureConversationMotorLink(
                store,
                toHttpBase(connector.gatewayUrl),
                connector.gatewayToken,
                conversationId,
                // Le prompt de conversation gateway (même expression que le
                // tour) : posé à la création de la session, renvoyé à jour
                // dans le body de chaque tour REST (system_message).
                store.getConversationPrompt(conversationId)?.content ?? null,
                signal,
              )
            // Bascule sessions natives, chemin WS (94, corrigé par C5) : sans
            // contrat REST, l'id déterministe part quand même au tour — il
            // est la CLÉ de la session wire de la conversation : premier tour
            // → session.create (rend l'id durable stored_session_id), tours
            // suivants → session réutilisée sur le canal persistant (chaude),
            // reconnexion → session.resume par stored_session_id. Vérifié sur
            // le moteur réel : le champ request_id de session.create est IGNORÉ
            // par le build actuel — l'ancienne lecture (même session dérivée
            // du triplet profil/principal/request_id) n'était validée que par
            // la fausse gateway, la mémoire WS passait à travers.
            : motorSessionIdFor(conversationId)
          : null;
      return motorSessionId;
}

/** Instructions système du chemin gateway (contexte réel F-11/F-18/F-19 +
 *  consigne du mode F-30) : join filtré, ou null si tout est vide. */
function systemPromptGateway(conversationId: string, modeSection: string): string | null {
                const gatewayCtx = gatewayContextSection(conversationId);
                const withMode = gatewayCtx || modeSection
                  ? [gatewayCtx ?? "", modeSection].filter(Boolean).join("\\n\\n")
                  : null;
                return withMode || null;
}

'''

REMPLACEMENTS = [
    # A1a. les feuilles de module arrivent avant createTurnRunner.
    (
        "export function createTurnRunner({",
        FEUILLES_MODULE + "export function createTurnRunner({",
    ),
    # A1b. l'idiome de variante, 14 fois (runAssistantTurn + étapes vague 4).
    (
        "...(variant ? { variant } : {}),",
        "...(varianteSeule(variant)),",
    ),
    # A2. le bloc de corrélation des cartes d'outils → feuille de module.
    (
        """  const emitTool = (event: {
    name: string;
    status: "running" | "done" | "error";
    detail?: string;
  }) => {
    // Corrélation par nom (24/11) : un done/error ferme la carte « running »
    // du MÊME outil au lieu d'en pousser une nouvelle — sinon le filet de
    // clôture créait une carte de plus et le spinner orphelin restait.
    if (event.status !== "running") {
      for (let i = toolEvents.length - 1; i >= 0; i--) {
        const prev = toolEvents[i];
        if (prev.name === event.name && prev.status === "running") {
          toolEvents[i] = { ...prev, status: event.status, detail: event.detail ?? prev.detail };
          io.emit("stream:tool", {
            conversationId,
            messageId,
            event: toolEvents[i],
            ...(varianteSeule(variant)),
          });
          liveSync({ toolEvents: [...toolEvents] });
          return;
        }
      }
    }
    const toolEvent: ToolEvent = { ...event, at: new Date().toISOString() };
    toolEvents.push(toolEvent);
    io.emit("stream:tool", {
      conversationId,
      messageId,
      event: toolEvent,
      ...(varianteSeule(variant)),
    });
    liveSync({ toolEvents: [...toolEvents] });
  };""",
        """  const emitTool = creerEmetteurOutil({
    toolEvents,
    io,
    conversationId,
    messageId,
    variant,
    liveSync,
  });""",
    ),
    # A5. les closures d'émission uniques, posées après liveClose.
    (
        """  const liveClose = () => {
    const cur = liveTurns.get(turnKey);
    if (cur?.messageId === messageId) {
      liveTurns.delete(turnKey);
      liveResync.delete(turnKey);
    }
  };""",
        """  const liveClose = () => {
    const cur = liveTurns.get(turnKey);
    if (cur?.messageId === messageId) {
      liveTurns.delete(turnKey);
      liveResync.delete(turnKey);
    }
  };

  // Émissions du tour : un seul endroit par événement (audit CRAP 30/11,
  // P3) — les callbacks des trois chemins (orchestré, webchat, connecteur)
  // passent par ces closures, corps VERBATIM du callback d'origine.
  const diffuserStatus = (status: string) => {
            liveSync({ status });
            io.emit("stream:status", {
              conversationId,
              messageId,
              status,
              ...(varianteSeule(variant)),
            });
  };
  const diffuserRaisonnement = (delta: string) => {
          reasoningAcc += delta;
          liveSync();
          io.emit("stream:reasoning", {
            conversationId,
            messageId,
            delta,
            ...(varianteSeule(variant)),
          });
  };
  const avalerDelta = (delta: string) => {
          contentAcc += delta;
          liveSync();
          const now = Date.now();
          // Coalescence légère des deltas très rapprochés
          if (now - lastEmit > 16) {
            lastEmit = now;
            io.emit("stream:delta", {
              conversationId,
              messageId,
              delta: contentAcc.slice(lastSent),
              ...(varianteSeule(variant)),
            });
            lastSent = contentAcc.length;
            // Naissance / progression des artefacts du tour
            tracker.update(contentAcc);
          }
  };""",
    ),
    # A3. la liaison de session moteur → feuille de module.
    (
        """      // Bascule sessions natives (75) : lie la conversation à une session
      // moteur (id déterministe `ui-<conversationId>`, création idempotente
      // 201/409) puis passe l'identifiant — le tour gateway tente alors le
      // chemin REST (le moteur porte l'historique de SA session) et replie
      // sur le WebSocket à la moindre erreur avant premier delta. Jamais
      // bloquant : échec de liaison → null → WS inchangé, comme avant.
      // (93) : la liaison n'est tentée que si le moteur ANNONCE le contrat
      // sessions natives — sinon aucun POST voué au 405 d'un listener qui
      // ne l'expose pas (le webapp 9120 n'a que le GET), aucune trace
      // d'échec pour un chemin qui n'existe pas.
      const motorSessionId =
        connector.mode === "gateway" && connector.gatewayUrl
          ? (await connector.hasRestContract())
            ? await ensureConversationMotorLink(
                store,
                toHttpBase(connector.gatewayUrl),
                connector.gatewayToken,
                conversationId,
                // Le prompt de conversation gateway (même expression que le
                // tour) : posé à la création de la session, renvoyé à jour
                // dans le body de chaque tour REST (system_message).
                store.getConversationPrompt(conversationId)?.content ?? null,
                controller.signal,
              )
            // Bascule sessions natives, chemin WS (94, corrigé par C5) : sans
            // contrat REST, l'id déterministe part quand même au tour — il
            // est la CLÉ de la session wire de la conversation : premier tour
            // → session.create (rend l'id durable stored_session_id), tours
            // suivants → session réutilisée sur le canal persistant (chaude),
            // reconnexion → session.resume par stored_session_id. Vérifié sur
            // le moteur réel : le champ request_id de session.create est IGNORÉ
            // par le build actuel — l'ancienne lecture (même session dérivée
            // du triplet profil/principal/request_id) n'était validée que par
            // la fausse gateway, la mémoire WS passait à travers.
            : motorSessionIdFor(conversationId)
          : null;""",
        """      // Bascule sessions natives (75) : voir resoudreSessionMoteur (P3).
      const motorSessionId = await resoudreSessionMoteur(
        connector,
        store,
        conversationId,
        controller.signal,
      );""",
    ),
    # A4. l'IIFE du systemPrompt gateway → feuille de module.
    (
        """        systemPrompt:
          connector.mode === "local"
            ? localSystemPrompt(conversationId) +
              (modeSection ? `\\n\\n${modeSection}` : "") +
              (webSources ? webSearchSection(webSources) : "")
            : (() => {
                const gatewayCtx = gatewayContextSection(conversationId);
                const withMode = gatewayCtx || modeSection
                  ? [gatewayCtx ?? "", modeSection].filter(Boolean).join("\\n\\n")
                  : null;
                return withMode || null;
              })(),""",
        """        systemPrompt:
          connector.mode === "local"
            ? localSystemPrompt(conversationId) +
              (modeSection ? `\\n\\n${modeSection}` : "") +
              (webSources ? webSearchSection(webSources) : "")
            : systemPromptGateway(conversationId, modeSection),""",
    ),
    # A5. les callbacks des trois chemins passent par les closures.
    (
        """          onFinalDelta: (delta) => {
            contentAcc += delta;
            liveSync();
            const now = Date.now();
            if (now - lastEmit > 16) {
              lastEmit = now;
              io.emit("stream:delta", {
                conversationId,
                messageId,
                delta: contentAcc.slice(lastSent),
                ...(varianteSeule(variant)),
              });
              lastSent = contentAcc.length;
              tracker.update(contentAcc);
            }
          },""",
        "          onFinalDelta: avalerDelta,",
    ),
    (
        """          onFinalStatus: (status) => {
            liveSync({ status });
            io.emit("stream:status", {
              conversationId,
              messageId,
              status,
              ...(varianteSeule(variant)),
            });
          },""",
        "          onFinalStatus: diffuserStatus,",
    ),
    (
        """          onStatus: (status) => {
            liveSync({ status });
            io.emit("stream:status", {
              conversationId,
              messageId,
              status,
              ...(varianteSeule(variant)),
            });
          },""",
        "          onStatus: diffuserStatus,",
    ),
    (
        """        onDelta: (delta) => {
          contentAcc += delta;
          liveSync();
          const now = Date.now();
          // Coalescence légère des deltas très rapprochés
          if (now - lastEmit > 16) {
            lastEmit = now;
            io.emit("stream:delta", {
              conversationId,
              messageId,
              delta: contentAcc.slice(lastSent),
              ...(varianteSeule(variant)),
            });
            lastSent = contentAcc.length;
            // Naissance / progression des artefacts du tour
            tracker.update(contentAcc);
          }
        },""",
        "        onDelta: avalerDelta,",
    ),
    (
        """        onReasoning: (delta) => {
          reasoningAcc += delta;
          liveSync();
          io.emit("stream:reasoning", {
            conversationId,
            messageId,
            delta,
            ...(varianteSeule(variant)),
          });
        },""",
        "        onReasoning: diffuserRaisonnement,",
    ),
]


def charger() -> str:
    # turn-runner.ts est 100 % CRLF : normaliser à la lecture, réécrire CRLF.
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))


def transformer(txt: str) -> str:
    for i, (avant, apres) in enumerate(REMPLACEMENTS):
        if i == 1:  # l'idiome de variante : exactement 14 occurrences attendues
            n = txt.count(avant)
            if n != 14:
                raise SystemExit(f"ANCRE {i} : {n} occurrences, 14 attendues — abort")
            txt = txt.replace(avant, apres)
            continue
        n = txt.count(avant)
        if n != 1:
            raise SystemExit(f"ANCRE {i} : {n} occurrence(s), 1 attendu — abort")
        txt = txt.replace(avant, apres)
    return txt


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    original = charger()
    transforme = transformer(original)
    if args.dry_run:
        diff = difflib.unified_diff(
            original.splitlines(), transforme.splitlines(), "avant", "apres", lineterm=""
        )
        for ligne in diff:
            print(ligne)
        return
    ecrire(transforme)
    if charger() != transforme:
        raise SystemExit("RELECTURE : le fichier écrit diffère — abort")
    print(f"écrit : {FICHIER}")
    print(f"formes : {len(REMPLACEMENTS)} (idiome variante ×14 inclus)")


if __name__ == "__main__":
    main()
