"""Preuve P3 (30/11) — runAssistantTurn 77 → 28.

Rejoue la CHAÎNE complète des transformations sur l'état HEAD et compare
OCTET PAR OCTET au fichier livré :

  transformer_p3a (idiomes + petites feuilles) → corrections de types
  (feuilles au niveau module : liveSync structurel, systemPromptGateway par
  paramètre) → transformer_p3b (les trois chemins en feuilles) →
  transformer_p3c (preparerTour + ctx nettoyés).

Les corps déplacés le sont programmatiquement (découpés depuis le fichier
courant), donc identiques par construction ; les seuls changements de texte
sont les formes listées dans les scripts (idiome varianteSeule, callbacks →
closures, signal/return/renommages). Si l'octet coincide, le fichier livré
est EXACTEMENT HEAD + ces formes reconnues.

Usage : python preuve_p3_verbatim.py <HEAD.ts> <livre.ts>
Sortie 0 = PREUVE OK.
"""
import importlib.util
import sys
from pathlib import Path

DOCS = Path(__file__).resolve().parent


def charger_module(nom: str):
    spec = importlib.util.spec_from_file_location(nom, str(DOCS / nom))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


# corrections de types appliquées après la phase A (feuilles au niveau
# module : LiveTurnWire et gatewayContextSection vivent DANS la fabrique)
CORRECTIFS_TYPES = [
    (
        '  liveSync: (patch?: Partial<Pick<LiveTurnWire, "status" | "toolEvents" | "modeFlow">>) => void;',
        "  liveSync: (patch?: {\n    status?: string;\n    toolEvents?: ToolEvent[];\n    modeFlow?: import(\"./types\").ModeFlowRow[];\n  }) => void;",
    ),
    (
        "function systemPromptGateway(conversationId: string, modeSection: string): string | null {\n                const gatewayCtx = gatewayContextSection(conversationId);\n",
        "function systemPromptGateway(gatewayCtx: string | null, modeSection: string): string | null {\n",
    ),
    (
        "            : systemPromptGateway(conversationId, modeSection),",
        "            : systemPromptGateway(gatewayContextSection(conversationId), modeSection),",
    ),
]


def appliquer_correctifs(txt: str) -> str:
    for avant, apres in CORRECTIFS_TYPES:
        assert txt.count(avant) == 1, f"correctif introuvable : {avant[:60]!r}"
        txt = txt.replace(avant, apres)
    return txt


def main() -> None:
    head = Path(sys.argv[1]).read_bytes().decode("utf-8").replace("\r\n", "\n")
    livre = Path(sys.argv[2]).read_bytes().decode("utf-8").replace("\r\n", "\n")

    p3a = charger_module("p3a_run_turn_idiomes.py")
    p3b = charger_module("p3b_run_turn_chemins.py")
    p3c = charger_module("p3c_run_turn_preparation.py")

    etape = p3a.transformer(head)
    print("1/4 phase A (idiomes + feuilles) : rejouée")
    etape = appliquer_correctifs(etape)
    print("2/4 corrections de types : rejouées")
    etape = p3b.transformer(etape)
    print("3/4 phase B (trois chemins) : rejouée")
    etape = p3c.transformer(etape)
    print("4/4 phase C (preparerTour) : rejouée")

    if etape == livre:
        print("\nPREUVE OK — le fichier livré est EXACTEMENT HEAD + la chaîne des transformations P3 (octet par octet)")
        return
    import difflib
    diff = list(difflib.unified_diff(etape.splitlines(), livre.splitlines(), "rejoue", "livre", lineterm=""))
    print(f"REFUS — {len(diff)} lignes de divergence, premières :")
    for l in diff[:12]:
        print(" ", l[:130])
    raise SystemExit(1)


if __name__ == "__main__":
    main()
