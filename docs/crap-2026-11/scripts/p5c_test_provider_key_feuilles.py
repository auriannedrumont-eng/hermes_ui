"""P5-c — sortir le corps de testProviderKey (CC 73) en feuilles de module.

Le fichier est 100 % CRLF : le script normalise en LF, tranche par INDICES
1-based verifies un a un (chaque borne est relue avant toute ecriture), puis
reecrit en CRLF. Les corps sont copies TELS QUELS (aucune retape).

Usage : python docs/crap-2026-11/scripts/p5c_test_provider_key_feuilles.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "providers.ts"


def decouper(txt: str) -> str:
    # HEAD est stocke en LF (git convertit a la sortie) ; le fichier du disque
    # est en CRLF. Le decoupage se fait en LF, la sortie reprend le CRLF local.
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

    # ── Bornes : verifiees AVANT toute ecriture ────────────────────────
    attendu(643, "}")
    prefixe(645, "/** Teste une cl")
    attendu(650, "export async function testProviderKey(")
    attendu(654, "): Promise<KeyTestResult> {")

    attendu(659, "  if (baseUrl) {")
    attendu(671, "  }")
    prefixe(673, "  // Test canonique")
    attendu(675, "  let testUrl: string | null = caps ? caps.test.url : null;")
    attendu(679, "  if (!testUrl) {")
    attendu(684, "  }")
    prefixe(685, "  // Adresse explicite")
    attendu(692, '  if (baseUrl && caps && caps.kind === "llm" && caps.defaultBaseUrl) {')
    attendu(708, "  }")
    prefixe(709, "  // z.ai : deux portefeuilles")
    attendu(712, '  if (caps && (caps.name === "z.ai" || caps.name === "z.ai Coding Plan")) {')
    attendu(748, "  }")
    attendu(749, "  try {")
    prefixe(750, "    const res = await fetch(testUrl")
    attendu(759, "    });")
    attendu(760, "    if (res.status === 200) {")
    attendu(770, "      if (")
    attendu(785, "      }")
    attendu(786, "      const models = countModels(json);")
    attendu(810, "      };")
    attendu(811, "    }")
    attendu(812, "    if (res.status === 429) {")
    attendu(828, "    };")
    attendu(829, "  } catch (err) {")
    attendu(836, '    return { status: "error", statusLabel: "service injoignable" };')
    attendu(838, "}")

    # ── Tranches verbatim ─────────────────────────────────────────────
    garde = bloc(659, 671)        # garde d'adresse (https / localhost)
    adresse = bloc(675, 678)      # canon ou convention /models
    explicite = bloc(692, 708)    # adresse explicite (llm) / origine
    zai = bloc(712, 748)          # surfaces z.ai
    appel = bloc(750, 759)        # fetch du test
    corps200 = bloc(770, 785)     # erreur d'auth glissee dans un 200
    entete200 = bloc(761, 766)    # lecture JSON du 200
    fin200 = bloc(786, 810)       # modeles, sonde opencode, retour ok
    verdict200 = "\n".join(
        [
            entete200,
            "      // Piège z.ai : certaines surfaces renvoient l'erreur d'authentification",
            "      // dans un corps JSON HTTP 200 ({\"code\":401,\"success\":false}) observé sur",
            "      // la surface Anthropic) — un 200 n'est PAS une garantie de réussite.",
            "      const refus = refusDansLeCorps200(json);",
            "      if (refus) return refus;",
            fin200,
        ]
    )
    verdictErr = bloc(812, 828)   # 429 / 401-403 / inattendu
    reseau = bloc(830, 836)       # panne reseau

    # ── Feuilles ──────────────────────────────────────────────────────
    feuilles = "\n".join(
        [
            "// ── Feuilles du test de clé (P5-c) ────────────────────────────────────",
            "// Le test, plus bas, n'enchaîne plus que ces feuilles : garde d'adresse,",
            "// adresse de test, adresse explicite, surfaces z.ai, appel, verdicts.",
            "// Corps repris tels quels du test d'origine.",
            "",
            "function refuserAdresseDeTest(",
            "  baseUrl: string | null | undefined,",
            "): KeyTestResult | null {",
            garde,
            "  return null;",
            "}",
            "",
            "function adresseDeTest(",
            "  caps: KnownProvider | null,",
            "  baseUrl: string | null | undefined,",
            "): string | null {",
            adresse,
            "  return testUrl;",
            "}",
            "",
            "function appliquerAdresseDeTest(",
            "  caps: KnownProvider | null,",
            "  baseUrl: string | null | undefined,",
            "  testUrl: string,",
            "): string {",
            explicite,
            "  return testUrl;",
            "}",
            "",
            "async function testerSurfacesZaiDeTest(",
            "  caps: KnownProvider | null,",
            "  testUrl: string,",
            "  secret: string | null,",
            "  zaiJwt: boolean,",
            "): Promise<KeyTestResult | null> {",
            zai,
            "  return null;",
            "}",
            "",
            "function refusDansLeCorps200(json: unknown): KeyTestResult | null {",
            corps200,
            "  return null;",
            "}",
            "",
            "async function lancerAppelDeTest(",
            "  testUrl: string,",
            "  caps: KnownProvider | null,",
            "  secret: string | null,",
            "): Promise<Response> {",
            appel,
            "  return res;",
            "}",
            "",
            "async function resultatHttp200DeTest(",
            "  res: Response,",
            "  caps: KnownProvider | null,",
            "  secret: string | null,",
            "  baseUrl: string | null | undefined,",
            "): Promise<KeyTestResult> {",
            verdict200,
            "}",
            "",
            "async function resultatHttpErreurDeTest(res: Response): Promise<KeyTestResult> {",
            verdictErr,
            "}",
            "",
            "function echecReseauDeTest(err: unknown): KeyTestResult {",
            reseau,
            "}",
        ]
    )

    orchestre = "\n".join(
        [
            bloc(645, 649),  # docblock d'origine, inchange
            "export async function testProviderKey(",
            "  name: string,",
            "  baseUrl: string | null | undefined,",
            "  secret: string | null,",
            "): Promise<KeyTestResult> {",
            "  const caps = providerCapabilities(name, baseUrl);",
            "  // Audit passe 3, F-06 : la baseUrl vient du client — le test de clé",
            "  // n'interroge que https, ou http strictement local (Ollama et compagnie).",
            "  // Interdit : http vers le réseau — le test ne doit pas servir de sonde.",
            "  const refusAdresse = refuserAdresseDeTest(baseUrl);",
            "  if (refusAdresse) return refusAdresse;",
            "  const zaiJwt = Boolean(caps?.name === \"z.ai\" && secret && looksLikeZaiJwt(secret));",
            "  // Test canonique du fournisseur, ou convention /models (fournisseur",
            "  // personnalisé — adresse collée).",
            "  let testUrl: string | null = adresseDeTest(caps, baseUrl);",
            bloc(679, 684),
            "  // Adresse explicite (champ « endpoint » éditable, v2.5) :",
            "  //  • fournisseur LLM connu avec base d'appel — règle complète : adresse",
            "  //    inchangée = canon ; avec chemin = base COMPLÈTE ; origine seule =",
            "  //    hôte du canon (applyExplicitBase). Le test interroge ce que le",
            "  //    moteur utilisera réellement ;",
            "  //  • services et cas sans base d'appel — règle d'origine : seule",
            "  //    l'origine du test canonique est remplacée, le chemin est conservé.",
            "  testUrl = appliquerAdresseDeTest(caps, baseUrl, testUrl);",
            "  // z.ai : deux portefeuilles étanches — le test décide de la surface.",
            "  // Les surfaces sont dérivées de la MÊME origine que le test (adresse",
            "  // explicite / proxy respecté — la clé ne fuit jamais vers api.z.ai).",
            "  const zai = await testerSurfacesZaiDeTest(caps, testUrl, secret, zaiJwt);",
            "  if (zai) return zai;",
            "  try {",
            "    const res = await lancerAppelDeTest(testUrl, caps, secret);",
            "    if (res.status === 200) return await resultatHttp200DeTest(res, caps, secret, baseUrl);",
            "    return await resultatHttpErreurDeTest(res);",
            "  } catch (err) {",
            "    return echecReseauDeTest(err);",
            "  }",
            "}",
        ]
    )

    # ── Assemblage : feuilles AVANT le test, corps remplace ───────────
    avant = ls[:643]          # lignes 1..643
    apres = ls[838:]          # lignes 839..fin (838 = "}" du test)
    if ls[837] != "}" or ls[838] != "":
        raise SystemExit("apres 838 : ligne vide attendue")

    sortie = "\n".join(avant + [""] + [feuilles] + [""] + [orchestre] + apres)

    # ── Gardes d'apres (posees APRES assemblage) ─────────────────────
    if sortie.count("export async function testProviderKey(") != 1:
        raise SystemExit("testProviderKey duplique ou absent")
    for nom in (
        "refuserAdresseDeTest",
        "adresseDeTest",
        "appliquerAdresseDeTest",
        "testerSurfacesZaiDeTest",
        "refusDansLeCorps200",
        "lancerAppelDeTest",
        "resultatHttp200DeTest",
        "resultatHttpErreurDeTest",
        "echecReseauDeTest",
    ):
        if f"function {nom}(" not in sortie:
            raise SystemExit(f"feuille absente : {nom}")
    if "    if (res.status === 429) {" in sortie.split("export async function testProviderKey(")[1]:
        raise SystemExit("le corps du test n'a pas ete remplace")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")

    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        print(apres.split("export async function testProviderKey(")[1][:2000])
        print("--- dry-run : rien ecrit ---")
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
