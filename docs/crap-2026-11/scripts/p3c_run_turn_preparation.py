"""P3-a phase C (30/11) — runAssistantTurn : la PRÉPARATION du tour devient
une feuille `preparerTour` (mode compare inclus : c'est elle qui délègue aux
deux variantes gardées). Corps VERBATIM de `const variant = opts.variant;` à
`const attachments = …`; seuls :

  - `return;` du chemin compare → `return null;` (la feuille signale
    « tour déjà géré », l'appelant retourne) ;
  - la ligne `const stageDeps = …` reste à l'appelant (utilisée par les
    persistances) ;
  - la feuille retourne l'objet de préparation.

Nettoie aussi les champs de contexte devenus inutilisés dans
runWebchatStage / runConnecteurStage (phase B).
"""
import argparse
import difflib
from pathlib import Path

FICHIER = Path(__file__).resolve().parents[3] / "mini-services/hermes-chat/turn-runner.ts"

DEBUT_SECTION = """  const variant = opts.variant;
  // Deps des étapes extraites (vague 4) : les helpers module-level
  // reçoivent store/io/quota/cartes explicitement — corps verbatim.
  const stageDeps = { store, io, attachArtifactCards, enforceVersionQuota };
"""
FIN_SECTION = "  const attachments = opts.attachments?.length ? opts.attachments : undefined;\n"

APPELANT = """  // Deps des étapes extraites (vague 4) : les helpers module-level
  // reçoivent store/io/quota/cartes explicitement — corps verbatim.
  const stageDeps = { store, io, attachArtifactCards, enforceVersionQuota };
  const prepare = await preparerTour(conversationId, opts, running, runAssistantTurnGuarded);
  if (!prepare) {
    return;
  }
  const { variant, modeState, orchestrated, turnModelId, versionIndex, turnKey, controller, model, attachments } = prepare;
"""

FEUILLE = """/** Préparation du tour : mode compare relu (F-30, le service fait foi —
 *  deux variantes gardées), modèle du mode, clé de tour et reprise du tour
 *  précédent — corps VERBATIM de runAssistantTurn (P3) ; retourne null quand
 *  le chemin compare a déjà tout pris en charge. */
async function preparerTour(
  conversationId: string,
  opts: OptsTour,
  running: Map<string, AbortController>,
  recours: (conversationId: string, opts: OptsTour) => Promise<unknown>
): Promise<{
  variant: "a" | "b" | undefined;
  modeState: { mode: ConversationMode; rounds: number | null; config: ModeConfig | null };
  orchestrated: boolean;
  turnModelId: string | null;
  versionIndex: number | null;
  turnKey: string;
  controller: AbortController;
  model: string | null;
  attachments: Attachment[] | undefined;
} | null> {
{CORPS}
      return {
        variant,
        modeState,
        orchestrated,
        turnModelId,
        versionIndex,
        turnKey,
        controller,
        model,
        attachments,
      };
}
"""

# ── nettoyage des ctx devenus partiellement inutilisés (phase B) ─────────
NETTOYAGE = [
    # appelant webchat : conversationId / messageId / variant ne servent plus
    (
        """      result = await runWebchatStage({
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
      });""",
        """      result = await runWebchatStage({
        turnModelId,
        opts,
        store,
        signal: controller.signal,
        modeSection,
        emitTool,
        diffuserStatus,
      });""",
    ),
    # ctx webchat : type + déstructuration
    (
        "async function runWebchatStage(ctx: {\n  conversationId: string;\n  messageId: string;\n  turnModelId: string;\n",
        "async function runWebchatStage(ctx: {\n  turnModelId: string;\n",
    ),
    (
        "  const { conversationId, messageId, turnModelId, opts, store, signal, modeSection, variant, emitTool, diffuserStatus } = ctx;",
        "  const { turnModelId, opts, store, signal, modeSection, emitTool, diffuserStatus } = ctx;",
    ),
    # appelant connecteur : messageId / variant ne servent plus
    (
        """      result = await runConnecteurStage({
        conversationId,
        messageId,
        opts,
        history,""",
        """      result = await runConnecteurStage({
        conversationId,
        opts,
        history,""",
    ),
    (
        """        modeSection,
        webSources,
        variant,
        avalerDelta,""",
        """        modeSection,
        webSources,
        avalerDelta,""",
    ),
    # ctx connecteur : type + déstructuration (avec contexte unique)
    (
        "async function runConnecteurStage(ctx: {\n  conversationId: string;\n  messageId: string;\n  opts: OptsTour;\n",
        "async function runConnecteurStage(ctx: {\n  conversationId: string;\n  opts: OptsTour;\n",
    ),
    (
        "  modeSection: string;\n  webSources: WebSource[] | undefined;\n  variant?: \"a\" | \"b\";\n  avalerDelta: (delta: string) => void;\n  diffuserStatus: (status: string) => void;\n  diffuserRaisonnement: (delta: string) => void;\n",
        "  modeSection: string;\n  webSources: WebSource[] | undefined;\n  avalerDelta: (delta: string) => void;\n  diffuserStatus: (status: string) => void;\n  diffuserRaisonnement: (delta: string) => void;\n",
    ),
    (
        "  const { conversationId, messageId, opts, history, model, turnModelId, attachments, store, connector, signal, modeSection, webSources, variant, avalerDelta, diffuserStatus, diffuserRaisonnement, emitTool, writtenFiles, localSystemPrompt, gatewayContextSection } = ctx;",
        "  const { conversationId, opts, history, model, turnModelId, attachments, store, connector, signal, modeSection, webSources, avalerDelta, diffuserStatus, diffuserRaisonnement, emitTool, writtenFiles, localSystemPrompt, gatewayContextSection } = ctx;",
    ),
]


def transformer(txt: str) -> str:
    # 1. découpe de la section de préparation
    d = txt.index(DEBUT_SECTION)
    f = txt.index(FIN_SECTION, d) + len(FIN_SECTION)
    section = txt[d:f]
    # le corps garde son indentation d'origine ; le stageDeps reste à l'appelant
    corps = section.replace(
        "  const stageDeps = { store, io, attachArtifactCards, enforceVersionQuota };\n", "", 1
    )
    # la closure gardée passe par le paramètre recours (hors de la fabrique)
    assert corps.count("runAssistantTurnGuarded(") == 2
    corps = corps.replace("runAssistantTurnGuarded(", "recours(")
    assert corps.count("    return;\n") == 1, "return du chemin compare introuvable"
    corps = corps.replace("    return;\n", "    return null;\n", 1)
    feuille = FEUILLE.replace("{CORPS}", corps)

    # 2. l'appelant remplace la section
    txt = txt[:d] + APPELANT + txt[f:]

    # 3. la feuille se pose dans la fabrique, juste avant le chemin orchestré
    #    (OptsTour, conversationModeState et comparePairFromMode y vivent)
    ancre = "async function runOrchestreStage(ctx: {"
    assert txt.count(ancre) == 1
    txt = txt.replace(ancre, feuille + ancre, 1)

    # 4. nettoyage des ctx
    for i, (avant, apres) in enumerate(NETTOYAGE):
        n = txt.count(avant)
        if n != 1:
            raise SystemExit(f"NETTOYAGE {i} : {n} occurrence(s), 1 attendu — abort")
        txt = txt.replace(avant, apres)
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
