"""P5-e (3/3) — createPoolCatalog (CC 35 = SOMME de ses methodes) : les corps
sortent en feuilles de module ; la fabrique ne garde que l'etat (cache, deja
signale) et rend une table de lambdas qui ferment sur cet etat.

S'applique APRES p5e_llm_pool_feuilles.py et p5e2_resume_feuilles.py.

Usage : python docs/crap-2026-11/scripts/p5e3_catalogue_feuilles.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "llm-pool.ts"


def remplacer(texte: str, avant: str, apres: str, fois: int) -> str:
    if texte.count(avant) != fois:
        raise SystemExit(f"remplacement {avant!r} en {texte.count(avant)} exemplaire(s) au lieu de {fois}")
    return texte.replace(avant, apres)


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

    def bloc(a: int, b: int) -> str:
        return "\n".join(ls[a - 1:b])

    # ── Bornes verifiees AVANT toute ecriture ─────────────────────────
    attendu(290, "function createPoolCatalog(store: Store) {")
    attendu(292, "  const modelsCache = new Map<string, ModelOption[] | null>();")
    attendu(294, "  const warned = new Set<string>();")
    attendu(297, "  function keyCandidates(row: ProviderRow): KeyRow[] {")
    attendu(299, "  }")
    attendu(301, "  function pickKey(row: ProviderRow): KeyRow | null {")
    attendu(311, "  }")
    attendu(314, "  function activeLlmProviders(): { row: ProviderRow; endpoint: LlmEndpoint }[] {")
    attendu(329, "  }")
    attendu(334, "  async function providerModels(")
    attendu(337, "  ): Promise<ModelOption[] | null> {")
    attendu(403, "  }")
    attendu(407, "  async function listModels(): Promise<ModelsResult | null> {")
    attendu(416, "  }")
    attendu(418, "  function activeProviderNames(): string[] {")
    attendu(422, "  }")
    attendu(424, "  function invalidate(): void {")
    attendu(426, "  }")
    attendu(428, "  return { pickKey, activeLlmProviders, providerModels, listModels, activeProviderNames, invalidate };")
    attendu(429, "}")

    cle = bloc(298, 298)
    choisir = bloc(302, 310)
    actifs = bloc(315, 328)
    modeles = bloc(338, 402)
    liste = bloc(408, 415)
    noms = bloc(419, 421)

    choisir = remplacer(choisir, "keyCandidates(row)", "clesCandidates(store, row)", 1)
    actifs = remplacer(actifs, "keyCandidates(row)", "clesCandidates(store, row)", 1)
    modeles = remplacer(modeles, "pickKey(row)", "choisirCle(store, row)", 2)
    liste = remplacer(liste, "activeLlmProviders()", "fournisseursLlmActifs(store)", 1)
    liste = remplacer(
        liste,
        "providerModels(a.row, a.endpoint)",
        "modelesDuFournisseur(store, modelsCache, warned, a.row, a.endpoint)",
        1,
    )
    noms = remplacer(noms, "activeLlmProviders()", "fournisseursLlmActifs(store)", 1)

    feuilles = "\n".join(
        [
            "// ── Feuilles du catalogue (P5-e, 3/3) ────────────────────────────────",
            "// Corps repris tels quels de createPoolCatalog ; l'etat du catalogue",
            "// (cache des listes, adresses deja signalees) reste dans la fabrique et",
            "// arrive ici en parametres de meme nom.",
            "",
            "/** Lignes de cles adaptees au contrat de pickActiveKey (providers.ts). */",
            "function clesCandidates(store: Store, row: ProviderRow): KeyRow[] {",
            cle,
            "}",
            "",
            "function choisirCle(store: Store, row: ProviderRow): KeyRow | null {",
            choisir,
            "}",
            "",
            "/** Fournisseurs LLM actionnables : endpoint resolu + cle dispo (ou keyless). */",
            "function fournisseursLlmActifs(store: Store): { row: ProviderRow; endpoint: LlmEndpoint }[] {",
            actifs,
            "}",
            "",
            "async function modelesDuFournisseur(",
            "  store: Store,",
            "  modelsCache: Map<string, ModelOption[] | null>,",
            "  warned: Set<string>,",
            "  row: ProviderRow,",
            "  endpoint: LlmEndpoint,",
            "): Promise<ModelOption[] | null> {",
            modeles,
            "}",
            "",
            "async function listeDesModeles(",
            "  store: Store,",
            "  modelsCache: Map<string, ModelOption[] | null>,",
            "  warned: Set<string>,",
            "): Promise<ModelsResult | null> {",
            liste,
            "}",
            "",
            "function nomsDesFournisseursActifs(store: Store): string[] {",
            noms,
            "}",
        ]
    )

    fabrique = "\n".join(
        [
            "function createPoolCatalog(store: Store) {",
            "  // Cache des listes par fournisseur (vidé par invalidate()).",
            "  const modelsCache = new Map<string, ModelOption[] | null>();",
            "  // Adresses déjà signalées (évite les logs en boucle).",
            "  const warned = new Set<string>();",
            "",
            "  return {",
            "    pickKey: (row: ProviderRow) => choisirCle(store, row),",
            "    activeLlmProviders: () => fournisseursLlmActifs(store),",
            "    providerModels: (row: ProviderRow, endpoint: LlmEndpoint) =>",
            "      modelesDuFournisseur(store, modelsCache, warned, row, endpoint),",
            "    listModels: () => listeDesModeles(store, modelsCache, warned),",
            "    activeProviderNames: () => nomsDesFournisseursActifs(store),",
            "    invalidate: () => modelsCache.clear(),",
            "  };",
            "}",
        ]
    )

    avant = ls[:289]
    apres = ls[429:]
    sortie = "\n".join(avant + [""] + [feuilles] + [""] + [fabrique] + apres)

    if sortie.count("function createPoolCatalog(") != 1:
        raise SystemExit("fabrique dupliquee ou absente")
    for nom in (
        "clesCandidates",
        "choisirCle",
        "fournisseursLlmActifs",
        "modelesDuFournisseur",
        "listeDesModeles",
        "nomsDesFournisseursActifs",
    ):
        if f"function {nom}(" not in sortie:
            raise SystemExit(f"feuille absente : {nom}")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        print(apres.split("function createPoolCatalog(")[0][-3000:])
        print("--- dry-run : rien ecrit ---")
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
