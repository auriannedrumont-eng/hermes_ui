"""P5-e — sortir createLlmPool (CC 69) : runTurn, summarize et la selection de
modele deviennent des feuilles de module ; la fabrique ne fait plus que cabler
le catalogue, le garde de flux et les quatre entrees de l'API.

Les trois closures internes utilisent des noms issus de la fermeture
(`store`, `activeLlmProviders`, `providerModels`, `pickKey`, `stallGuard`).
Les feuilles recoivent ces noms en PARAMETRES DE MEME NOM (ou les
re-destructurent depuis le catalogue) : les corps restent donc copiables TELS
QUELS, sans renommage.

Usage : python docs/crap-2026-11/scripts/p5e_llm_pool_feuilles.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "llm-pool.ts"


def decouper(txt: str) -> str:
    txt = txt.replace("\r\n", "\n")
    if "\r" in txt:
        raise SystemExit("CR isole detecte")
    ls = txt.split("\n")

    def l(n: int) -> str:
        return ls[n - 1]

    def attendu(n: int, valeur: str) -> None:
        if l(n) != valeur:
            raise SystemExit(f"ligne {n} inattendue:\n  attendu {valeur!r}\n  trouve  {l(n)!r}")

    def prefixe(n: int, valeur: str) -> None:
        if not l(n).startswith(valeur):
            raise SystemExit(f"ligne {n} : prefixe {valeur!r} absent\n  trouve  {l(n)!r}")

    def bloc(a: int, b: int) -> str:
        return "\n".join(ls[a - 1:b])

    # ── Bornes verifiees AVANT toute ecriture ─────────────────────────
    attendu(429, "}")
    attendu(431, "export function createLlmPool(store: Store): LlmPoolApi {")
    attendu(439, "  } = createPoolCatalog(store);")
    attendu(445, "  const stallGuard = stallGuardFor(activeStreamEntries);")
    attendu(452, "  async function runTurn(")
    attendu(455, "  ): Promise<PoolTurnResult | null> {")
    attendu(456, "    const actives = activeLlmProviders();")
    attendu(457, "    if (actives.length === 0) return null;")
    prefixe(459, "    // 1. Le mod")
    attendu(490, "    if (!chosen || !modelId) return null;")
    prefixe(492, "    // 3. Porte-cl")
    attendu(525, "        }")
    prefixe(526, "        // Mod")
    attendu(543, "        throw err;")
    attendu(544, "      }")
    attendu(545, "    }")
    attendu(551, "  }")
    attendu(555, "  async function summarize(")
    attendu(557, "  ): Promise<string | null> {")
    attendu(632, "  }")
    attendu(635, "  function activeStreams(): PoolStreamSnapshot[] {")
    attendu(644, "  }")
    attendu(646, "  return { listModels, runTurn, summarize, invalidate, activeProviderNames, activeStreams };")
    attendu(647, "}")

    # ── Tranches verbatim ────────────────────────────────────────────
    selection = bloc(459, 490) + "\n    return { chosen, modelId, chosenList };"
    porte_cles = bloc(492, 525)
    vision = bloc(526, 539) + "\n    return vision.id;\n        }\n  return null;"
    fin_tour = bloc(543, 551)
    resume = bloc(558, 631)
    flux = bloc(636, 643)

    feuilles = "\n".join(
        [
            "// ── Feuilles du pool LLM (P5-e) ──────────────────────────────────────",
            "// Corps repris tels quels des closures de createLlmPool : chaque feuille",
            "// recoit sous le MEME NOM ce que la closure capturait (store, catalogue,",
            "// garde de flux, requete), d'ou l'absence de renommage.",
            "",
            "type CatalogueDuPool = ReturnType<typeof createPoolCatalog>;",
            "type GardeDuPool = ReturnType<typeof stallGuardFor>;",
            "type FournisseurActif = ReturnType<CatalogueDuPool[\"activeLlmProviders\"]>[number];",
            "",
            "type SelectionDeTour = {",
            "  chosen: FournisseurActif;",
            "  modelId: string;",
            "  chosenList: ModelOption[] | null;",
            "};",
            "",
            "async function selectionnerPourLeTour(",
            "  actives: FournisseurActif[],",
            "  req: TurnRequest,",
            "  providerModels: CatalogueDuPool[\"providerModels\"],",
            "): Promise<SelectionDeTour | null> {",
            selection,
            "}",
            "",
            "/** Repli « modele non vision » : renvoie l'id du modele vision a",
            " *  retenter, ou null quand l'erreur ne s'y prete pas. */",
            "function modeleVisionDeRepli(",
            "  err: unknown,",
            "  req: TurnRequest,",
            "  modelId: string,",
            "  chosenList: ModelOption[] | null,",
            "): string | null {",
            vision,
            "}",
            "",
            "async function executerTourDuPool(",
            "  catalogue: CatalogueDuPool,",
            "  store: Store,",
            "  stallGuard: GardeDuPool,",
            "  req: TurnRequest,",
            "  cb: TurnCallbacks,",
            "): Promise<PoolTurnResult | null> {",
            "  const { pickKey, activeLlmProviders, providerModels } = catalogue;",
            bloc(456, 458),
            "    const selection = await selectionnerPourLeTour(actives, req, providerModels);",
            "    if (!selection) return null;",
            "    const chosen = selection.chosen;",
            "    let modelId: string = selection.modelId;",
            "    const chosenList = selection.chosenList;",
            "",
            porte_cles,
            "        const vision = modeleVisionDeRepli(err, req, modelId, chosenList);",
            "        if (vision) {",
            "          modelId = vision;",
            "          continue;",
            "        }",
            fin_tour,
            "",
            "async function resumerParLePool(",
            "  catalogue: CatalogueDuPool,",
            "  store: Store,",
            "  history: { role: \"user\" | \"assistant\"; content: string }[],",
            "): Promise<string | null> {",
            "  const { pickKey, activeLlmProviders, providerModels } = catalogue;",
            resume,
            "}",
            "",
            "/** Instantane des tours LLM en vol (F-31ter) — vide une fois le vol fini. */",
            "function instantaneDesFlux(",
            "  activeStreamEntries: Set<StreamTraceEntry>,",
            "): PoolStreamSnapshot[] {",
            flux,
            "}",
        ]
    )

    fabrique = "\n".join(
        [
            "export function createLlmPool(store: Store): LlmPoolApi {",
            "  const catalogue = createPoolCatalog(store);",
            "  const { listModels, activeProviderNames, invalidate } = catalogue;",
            "  // Tours LLM en vol — rempli par stallGuard à chaque lancement, vidé en",
            "  // finally à chaque fin ; alimente la section pool de /diagnostics (F-31ter).",
            "  const activeStreamEntries = new Set<StreamTraceEntry>();",
            "  // Garde d'inactivité de ce pool, lié au vivier ci-dessus (llm-streams.ts) :",
            "  // la mécanique de streaming est extraite, la fabrique reçoit le suivi live.",
            "  const stallGuard = stallGuardFor(activeStreamEntries);",
            "",
            "  return {",
            "    listModels,",
            "    runTurn: (req, cb) => executerTourDuPool(catalogue, store, stallGuard, req, cb),",
            "    summarize: (history) => resumerParLePool(catalogue, store, history),",
            "    invalidate,",
            "    activeProviderNames,",
            "    activeStreams: () => instantaneDesFlux(activeStreamEntries),",
            "  };",
            "}",
        ]
    )

    avant = ls[:430]
    apres = ls[647:]
    sortie = "\n".join(avant + [""] + [feuilles] + [""] + [fabrique] + apres)

    # ── Gardes d'apres ────────────────────────────────────────────────
    if sortie.count("export function createLlmPool(") != 1:
        raise SystemExit("fabrique dupliquee ou absente")
    for nom in (
        "selectionnerPourLeTour",
        "modeleVisionDeRepli",
        "executerTourDuPool",
        "resumerParLePool",
        "instantaneDesFlux",
    ):
        if f"function {nom}(" not in sortie:
            raise SystemExit(f"feuille absente : {nom}")
    if "continue;" in selection or "continue;" in vision:
        raise SystemExit("un 'continue' hors boucle dans une feuille")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        print(apres.split("export function createLlmPool(")[0][-4000:])
        print("--- dry-run : rien ecrit ---")
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
