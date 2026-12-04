"""P5-e (2/2) — resumerParLePool restait a CC 33 : la compaction sort en trois
feuilles (prompt, entetes, appel de surface) et la boucle ne garde que les
gardes et la trace.

S'applique APRES p5e_llm_pool_feuilles.py (les bornes ci-dessous sont celles du
fichier produit par la passe 1).

Usage : python docs/crap-2026-11/scripts/p5e2_resume_feuilles.py [--dry-run]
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

    def bloc(a: int, b: int) -> str:
        return "\n".join(ls[a - 1:b])

    # ── Bornes verifiees AVANT toute ecriture ─────────────────────────
    attendu(580, "async function resumerParLePool(")
    attendu(585, "  const { pickKey, activeLlmProviders, providerModels } = catalogue;")
    attendu(586, "    const actives = activeLlmProviders();")
    attendu(596, "      const prompt =")
    attendu(604, "          .slice(0, 60_000);")
    attendu(605, "      try {")
    attendu(606, "        const headers: Record<string, string> = {")
    attendu(611, "        };")
    attendu(612, '        let text = "";')
    attendu(643, "        }")
    attendu(644, "        if (key) store.markKeyUsed(key.id);")
    attendu(645, "        if (text) {")
    attendu(651, "        }")
    attendu(652, "      } catch (err) {")
    attendu(657, "      }")
    attendu(658, "    }")
    attendu(659, "    return null;")
    attendu(660, "}")

    prompt = bloc(596, 604)
    entetes = bloc(606, 611)
    surface = bloc(612, 643)
    trace = bloc(644, 651)
    captures = bloc(652, 657)

    feuilles = "\n".join(
        [
            "// ── Feuilles de la compaction (P5-e, 2/2) ────────────────────────────",
            "",
            "function promptDeCompaction(",
            '  history: { role: "user" | "assistant"; content: string }[],',
            "): string {",
            prompt,
            "  return prompt;",
            "}",
            "",
            "function entetesDeCompaction(",
            "  a: FournisseurActif,",
            "  secret: string | null,",
            "): Record<string, string> {",
            entetes,
            "  return headers;",
            "}",
            "",
            "async function compacterSurSurface(",
            "  sumEndpoint: LlmEndpoint,",
            "  list: ModelOption[],",
            "  prompt: string,",
            "  headers: Record<string, string>,",
            "): Promise<string> {",
            surface,
            "  return text;",
            "}",
        ]
    )

    fabrique = "\n".join(
        [
            "async function resumerParLePool(",
            "  catalogue: CatalogueDuPool,",
            "  store: Store,",
            '  history: { role: "user" | "assistant"; content: string }[],',
            "): Promise<string | null> {",
            "  const { pickKey, activeLlmProviders, providerModels } = catalogue;",
            "  const actives = activeLlmProviders();",
            "  if (actives.length === 0) return null;",
            "  // Premier fournisseur actif exposant des modèles.",
            "  for (const a of actives) {",
            "    const list = await providerModels(a.row, a.endpoint);",
            "    if (!list || list.length === 0) continue;",
            "    const key = a.endpoint.keyless ? null : pickKey(a.row);",
            "    if (!a.endpoint.keyless && !key) continue;",
            "    const secret = key?.secret ?? null;",
            "    const sumEndpoint = routeZaiCoding(a.endpoint, secret);",
            "    const prompt = promptDeCompaction(history);",
            "    try {",
            "      const headers = entetesDeCompaction(a, secret);",
            "      const text = await compacterSurSurface(sumEndpoint, list, prompt, headers);",
            trace,
            captures,
            "  }",
            "  return null;",
            "}",
        ]
    )

    avant = ls[:579]
    apres = ls[660:]
    sortie = "\n".join(avant + [""] + [feuilles] + [""] + [fabrique] + apres)

    if sortie.count("async function resumerParLePool(") != 1:
        raise SystemExit("fabrique dupliquee ou absente")
    for nom in ("promptDeCompaction", "entetesDeCompaction", "compacterSurSurface"):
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
        print(apres.split("async function resumerParLePool(")[0][-2500:])
        print("--- dry-run : rien ecrit ---")
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
