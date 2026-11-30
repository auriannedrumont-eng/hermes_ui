"""P3-a phase B (30/11) — runAssistantTurn : les trois chemins de tour
deviennent des feuilles de module, corps découpés PROGRAMMATIQUEMENT depuis le
fichier courant (donc identiques par construction), avec seulement :

  - `signal: controller.signal,` → `signal,` (le signal passe par le ctx) ;
  - `result = …` → `return …` (la feuille renvoie, l'appelant affecte) ;
  - l'orchestré : la fin (modeTagOut/modeFlowOut/trace/result) reste à
    l'appelant — variables `let` du tour ;
  - les types en ligne (opts, result) deviennent OptsTour / ResultatTour.

Usage : --dry-run puis écriture réelle comparée à l'essai.
"""
import argparse
import difflib
from pathlib import Path

FICHIER = Path(__file__).resolve().parents[3] / "mini-services/hermes-chat/turn-runner.ts"

TYPES_MODULE = """type OptsTour = {
    content: string;
    attachments?: Attachment[];
    modelId?: string | null;
    settings?: TurnSettings;
    /** F-09/F-12 : recherche web du tour (clés Tavily/Exa, moteur local). */
    webSearch?: boolean;
    /** Variante de comparaison (F-17) : ce tour n'occupe que SON côté. */
    variant?: "a" | "b";
    /** F-14 : groupe de version — ce tour est une NOUVELLE version de la
     *  réponse qu'il remplace (l'ancienne est conservée, inactive). */
    versionGroup?: string;
    /** Lot audit passe 2 : version affichée AVANT la régénération (capturée
     *  par supersedeTrailingAssistant). En cas d'arrêt/échec à vide, c'est
     *  CETTE version qui revient au fil — restoreLatestVersion réactivait
     *  sinon toujours la plus récente (v2) même si l'utilisateur naviguait
     *  ‹ 1/2 ›. */
    versionRestore?: { group: string; id: string } | null;
};

type ResultatTour = {
  content: string;
  reasoning: string;
  model: string;
  engine?: "pool" | "gateway";
  provider?: string;
  usage?: import("./llm-pool").TurnUsage;
};

"""

# ── appelants (textes exacts qui remplacent les trois branches) ──────────
APPEL_ORCHESTRÉ = """    if (orchestrated) {
      const outcome = await runOrchestreStage({
        conversationId,
        messageId,
        modeState,
        opts,
        history,
        attachments,
        store,
        connector,
        io,
        signal: controller.signal,
        webSources,
        localSystemPrompt,
        gatewayContextSection,
        avalerDelta,
        diffuserStatus,
        liveSync,
      });
      modeTagOut = outcome.tag;
      modeFlowOut = outcome.rows;
      trace("turn", `tour orchestré terminé — ${outcome.tag}`);
      result = {
        content: outcome.content,
        reasoning: outcome.reasoning,
        model: outcome.model,
        usage: outcome.usage,
      };
"""

APPEL_WEBCHAT = """    } else if (turnModelId && isWebchatModel(turnModelId)) {
      result = await runWebchatStage({
        conversationId,
        messageId,
        turnModelId,
        opts,
        store,
        signal: controller.signal,
        modeSection,
        variant,
        emitTool,
        diffuserStatus,
      });
"""

APPEL_CONNECTEUR = """    } else {
      result = await runConnecteurStage({
        conversationId,
        messageId,
        opts,
        history,
        model,
        turnModelId,
        attachments,
        store,
        connector,
        signal: controller.signal,
        modeSection,
        webSources,
        variant,
        avalerDelta,
        diffuserStatus,
        diffuserRaisonnement,
        emitTool,
        writtenFiles,
        localSystemPrompt,
        gatewayContextSection,
      });
"""


def Corps(ouverture: str, ctx: str, retour: str) -> str:
    """Enveloppe de feuille : ctx déstructuré sous les noms d'origine."""
    return (
        ouverture
        + "  const { " + ", ".join(ctx) + " } = ctx;\n"
        + retour
        + "}\n\n"
    )


def couper(txt: str, debut: str, fin: str, start: int = 0) -> tuple[str, int]:
    d = txt.index(debut, start)
    f = txt.index(fin, d)
    return txt[d:f], d


def transformer(txt: str) -> str:
    # ── 1. types nommés (opts et result) ──────────────────────────────
    ancien_opts = txt[txt.index("  opts: {\n"):txt.index("  }\n) => {\n") + len("  }\n")]
    corps_opts = ancien_opts[len("  opts: {\n"):-len("  }\n")]
    assert "versionRestore" in corps_opts, "type opts inattendu"
    txt = txt.replace(ancien_opts, "  opts: OptsTour,\n", 1)

    ancien_result = txt[txt.index("    let result: {\n"):txt.index("    };\n    if (orchestrated)") + len("    };\n")]
    corps_result = ancien_result[len("    let result: {\n"):-len("    };\n")]
    assert "engine" in corps_result, "type result inattendu"
    txt = txt.replace(ancien_result, "    let result: ResultatTour;\n", 1)

    # ── 2. découpe des trois branches ─────────────────────────────────
    b1, d1 = couper(txt, "    if (orchestrated) {\n", "    } else if (turnModelId && isWebchatModel(turnModelId)) {")
    b2, d2 = couper(txt, "    } else if (turnModelId && isWebchatModel(turnModelId)) {\n", "    } else {\n", d1)
    b3, d3 = couper(txt, "    } else {\n", "    }\n\n    // Flush final du contenu restant", d2)

    # corps B1 : sans l'if, sans le `}` final, sans la fin (let du tour)
    corps1 = b1.split("\n")[1:-1]
    plein1 = "\n".join(corps1) + "\n"
    marqueur1 = "      );\n      modeTagOut = outcome.tag;"
    assert marqueur1 in plein1, "fin du runOrchestratedTurn introuvable"
    avant1, fin1 = plein1.split(marqueur1)
    # la fin du chemin (modeTagOut/modeFlowOut/trace/result) est déjà dans le
    # texte d'appelant — on la vérifie au lieu de la recopier
    assert fin1.strip() and all(l.strip() in APPEL_ORCHESTRÉ for l in fin1.strip().splitlines()), "fin du chemin orchestré inattendue"
    assert "signal: controller.signal," in avant1
    corps1_final = (
        avant1.replace("          signal: controller.signal,", "          signal,")
        + "      );\n"
        + "      return outcome;\n"
    )
    nouveau_b1 = APPEL_ORCHESTRÉ

    # corps B2 : sans le else-if, sans le `}` final
    corps2 = "\n".join(b2.split("\n")[1:-1]) + "\n"
    assert corps2.count("signal: controller.signal,") == 1, corps2.count("signal: controller.signal,")
    corps2 = corps2.replace("          signal: controller.signal,", "          signal,")
    assert "    result = {" in corps2
    corps2 = corps2.replace("    result = {", "    return {", 1)
    nouveau_b2 = APPEL_WEBCHAT

    # corps B3 : sans le else, sans le `}` final
    corps3 = "\n".join(b3.split("\n")[1:-1]) + "\n"
    # la bride du moteur passe par ctx (pas de controller dans la feuille)
    assert corps3.count("        controller.signal,\n      );") == 1
    corps3 = corps3.replace("        controller.signal,\n      );", "        signal,\n      );", 1)
    # le troisième onStatus (retrait de 8 espaces, non couvert par la phase A)
    ancien_onstatus3 = """        onStatus: (status) => {
          liveSync({ status });
          io.emit("stream:status", {
            conversationId,
            messageId,
            status,
            ...(varianteSeule(variant)),
          });
        },"""
    assert corps3.count(ancien_onstatus3) == 1
    corps3 = corps3.replace(ancien_onstatus3, "        onStatus: diffuserStatus,", 1)
    assert corps3.count("signal: controller.signal,") == 1
    corps3 = corps3.replace("        signal: controller.signal,", "        signal,")
    assert "    result = await connector.runTurn(" in corps3
    corps3 = corps3.replace("    result = await connector.runTurn(", "    return await connector.runTurn(", 1)
    nouveau_b3 = APPEL_CONNECTEUR

    # b1/b2 ne portent PAS d'accolade fermante : la ligne `} else …` qui suit
    # fait partie de la chaîne if/else ; b3 non plus (le `}` final vit dans la
    # tranche qui suit)
    txt = txt.replace(b1, nouveau_b1, 1)
    txt = txt.replace(b2, nouveau_b2, 1)
    txt = txt.replace(b3, nouveau_b3, 1)

    # ── 3. les feuilles de module, posées avant le wrapper gardé ──────
    ancres_garde = "// (audit 2026-11-21) Filet global du tour."
    assert txt.count(ancres_garde) == 1
    feuilles = TYPES_MODULE
    feuilles += "/** Débat / Conseil / Auto : l'orchestrateur enchaîne les voix et NE\n"
    feuilles += " *  CONSERVE qu'une réponse (verdict / fusion / bilan) — chemin orchestré\n"
    feuilles += " *  de runAssistantTurn, corps VERBATIM (P3) ; le signal passe par ctx. */\n"
    feuilles += "async function runOrchestreStage(ctx: {\n"
    feuilles += "  conversationId: string;\n  messageId: string;\n"
    feuilles += "  modeState: { mode: ConversationMode; rounds: number | null; config: ModeConfig | null };\n"
    feuilles += "  opts: OptsTour;\n"
    feuilles += "  history: ReturnType<typeof buildTurnHistory>;\n"
    feuilles += "  attachments: Attachment[] | undefined;\n"
    feuilles += "  store: Store;\n  connector: HermesConnector;\n  io: Server;\n  signal: AbortSignal;\n"
    feuilles += "  webSources: WebSource[] | undefined;\n"
    feuilles += "  localSystemPrompt: (conversationId: string) => string;\n"
    feuilles += "  gatewayContextSection: (conversationId: string) => string | null;\n"
    feuilles += "  avalerDelta: (delta: string) => void;\n"
    feuilles += "  diffuserStatus: (status: string) => void;\n"
    feuilles += "  liveSync: (patch?: { modeFlow?: import(\"./types\").ModeFlowRow[] }) => void;\n"
    feuilles += "}) {\n"
    feuilles += "  const { conversationId, messageId, modeState, opts, history, attachments, store, connector, io, signal, webSources, localSystemPrompt, gatewayContextSection, avalerDelta, diffuserStatus, liveSync } = ctx;\n"
    feuilles += corps1_final + "}\n\n"
    feuilles += "/** Fournisseur « chats IA web » : le tour part sur le pilote navigateur\n"
    feuilles += " *  du site — chemin webchat de runAssistantTurn, corps VERBATIM (P3). */\n"
    feuilles += "async function runWebchatStage(ctx: {\n"
    feuilles += "  conversationId: string;\n  messageId: string;\n  turnModelId: string;\n"
    feuilles += "  opts: OptsTour;\n  store: Store;\n  signal: AbortSignal;\n  modeSection: string;\n"
    feuilles += "  variant?: \"a\" | \"b\";\n"
    feuilles += "  emitTool: (event: { name: string; status: \"running\" | \"done\" | \"error\"; detail?: string }) => void;\n"
    feuilles += "  diffuserStatus: (status: string) => void;\n"
    feuilles += "}) {\n"
    feuilles += "  const { conversationId, messageId, turnModelId, opts, store, signal, modeSection, variant, emitTool, diffuserStatus } = ctx;\n"
    feuilles += corps2 + "}\n\n"
    feuilles += "/** Chemin connecteur (pool local ou gateway) : liaison de session moteur\n"
    feuilles += " *  puis runTurn avec les émissions du tour — corps VERBATIM (P3). */\n"
    feuilles += "async function runConnecteurStage(ctx: {\n"
    feuilles += "  conversationId: string;\n  messageId: string;\n  opts: OptsTour;\n"
    feuilles += "  history: ReturnType<typeof buildTurnHistory>;\n"
    feuilles += "  model: string | null;\n  turnModelId: string | null;\n"
    feuilles += "  attachments: Attachment[] | undefined;\n"
    feuilles += "  store: Store;\n  connector: HermesConnector;\n  signal: AbortSignal;\n"
    feuilles += "  modeSection: string;\n  webSources: WebSource[] | undefined;\n  variant?: \"a\" | \"b\";\n"
    feuilles += "  avalerDelta: (delta: string) => void;\n"
    feuilles += "  diffuserStatus: (status: string) => void;\n"
    feuilles += "  diffuserRaisonnement: (delta: string) => void;\n"
    feuilles += "  emitTool: (event: { name: string; status: \"running\" | \"done\" | \"error\"; detail?: string }) => void;\n"
    feuilles += "  writtenFiles: Map<string, string>;\n"
    feuilles += "  localSystemPrompt: (conversationId: string) => string;\n"
    feuilles += "  gatewayContextSection: (conversationId: string) => string | null;\n"
    feuilles += "}) {\n"
    feuilles += "  const { conversationId, messageId, opts, history, model, turnModelId, attachments, store, connector, signal, modeSection, webSources, variant, avalerDelta, diffuserStatus, diffuserRaisonnement, emitTool, writtenFiles, localSystemPrompt, gatewayContextSection } = ctx;\n"
    feuilles += corps3 + "}\n\n"
    txt = txt.replace(ancres_garde, feuilles + ancres_garde, 1)
    return txt


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    original = FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")
    transforme = transformer(original)
    if args.dry_run:
        diff = difflib.unified_diff(
            original.splitlines(), transforme.splitlines(), "avant", "apres", lineterm=""
        )
        for ligne in diff:
            print(ligne)
        return
    FICHIER.write_bytes(transforme.replace("\n", "\r\n").encode("utf-8"))
    if FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n") != transforme:
        raise SystemExit("RELECTURE : le fichier écrit diffère — abort")
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
