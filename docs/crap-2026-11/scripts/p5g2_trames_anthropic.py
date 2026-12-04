"""P5-g (2/2) — consommerTrameAnthropic restait a 34 (SOMME de ses case) :
les trois trames sortent en feuilles.

S'applique APRES p5g_llm_streams_feuilles.py.

Usage : python docs/crap-2026-11/scripts/p5g2_trames_anthropic.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "llm-streams.ts"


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

    attendu(298, "function consommerTrameAnthropic(")
    attendu(303, "): void {")
    attendu(307, "    switch (data.type) {")
    attendu(311, '      case "message_start": {')
    attendu(321, "          };")
    attendu(325, '      case "content_block_delta": {')
    attendu(326, "        const d = data.delta ?? {};")
    attendu(334, "        }")
    attendu(337, '      case "message_delta": {')
    attendu(340, "          etat.usage = {")
    attendu(344, "          };")
    attendu(354, "    }")
    attendu(355, "}")

    debut = bloc(312, 322)      # message_start : modele + usage (accolade du if comprise)
    delta = bloc(326, 334)      # content_block_delta
    usage = bloc(340, 344)      # le bloc usage partage

    feuilles = "\n".join(
        [
            "// ── Feuilles des trames Anthropic (P5-g, 2/2) ─────────────────────────",
            "",
            "function trameUsageAnthropic(u: unknown, etat: EtatFluxDuTour): void {",
            '  if (!u || typeof u !== "object") return;',
            "  const usage = u as Record<string, unknown>;",
            usage.replace("typeof u.input_tokens", "typeof usage.input_tokens")
            .replace("? u.input_tokens", "? usage.input_tokens")
            .replace("typeof u.output_tokens", "typeof usage.output_tokens")
            .replace("? u.output_tokens", "? usage.output_tokens"),
            "}",
            "",
            "function trameMessageStart(data: any, etat: EtatFluxDuTour): void {",
            debut,
            "}",
            "",
            "function trameContentBlockDelta(",
            "  data: any,",
            "  etat: EtatFluxDuTour,",
            "  cb: TurnCallbacks,",
            "): void {",
            delta,
            "}",
        ]
    )

    nouveau_switch = "\n".join(
        [
            "    switch (data.type) {",
            "      // message_start porte usage.input_tokens (jetons du prompt) et le",
            "      // modèle réellement servi — l'ignorer laissait l'usage Anthropic",
            "      // sans entrée « input » jusqu'au message_delta final (F-21).",
            '      case "message_start":',
            "        trameMessageStart(data, etat);",
            "        break;",
            '      case "content_block_delta":',
            "        trameContentBlockDelta(data, etat, cb);",
            "        break;",
            '      case "message_delta":',
            "        trameUsageAnthropic(data.usage, etat);",
            "        break;",
            '      case "error":',
            "        throw new Error(",
            '          `${endpoint.providerLabel} : ${String(data.error?.message ?? "erreur de flux")}`',
            "        );",
            "      default:",
            "        break;",
            "    }",
        ]
    )

    avant = ls[:297]        # lignes 1..297 (avant la fonction)
    apres = ls[355:]        # a partir de la ligne 356
    corps = ls[297:306]     # signature + deux premieres lignes du corps
    sortie = "\n".join(
        avant
        + [feuilles, ""]
        + corps
        + [nouveau_switch]
        + ["}", ""]
        + apres
    )

    for nom in ("trameUsageAnthropic", "trameMessageStart", "trameContentBlockDelta"):
        if sortie.count(f"function {nom}(") != 1:
            raise SystemExit(f"feuille absente ou dupliquee : {nom}")
    if sortie.count("function consommerTrameAnthropic(") != 1:
        raise SystemExit("consommerTrameAnthropic duplique ou absent")
    if 'case "message_start": {' in sortie:
        raise SystemExit("ancien case en bloc restant")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        print(apres.split("function consommerTrameAnthropic(")[0][-2200:])
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
