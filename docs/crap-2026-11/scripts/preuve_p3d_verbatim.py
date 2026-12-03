"""Preuve P3-d (02/12) — useTurnActions 70 → mesuré après.

Rejoue la transformation sur l'état HEAD et compare OCTET PAR OCTET au
fichier livré : 8 feuilles de module (corps découpés programmatiquement),
wrappers en deps explicites (objets construits avec les noms du tableau —
lint et mémoisation inchangés), signatures Pick<TurnActionsDeps,...>.

Usage : python preuve_p3d_verbatim.py <HEAD.ts> <livre.ts>
Sortie 0 = PREUVE OK.
"""
import difflib
import importlib.util
import sys
from pathlib import Path

DOCS = Path(__file__).resolve().parent


def charger_module(nom: str):
    spec = importlib.util.spec_from_file_location(nom, str(DOCS / nom))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def main() -> None:
    head = Path(sys.argv[1]).read_bytes().decode("utf-8").replace("\r\n", "\n")
    livre = Path(sys.argv[2]).read_bytes().decode("utf-8").replace("\r\n", "\n")

    p3d = charger_module("p3d_turn_actions_feuilles.py")
    rejoue = p3d.transformer(head)
    print("1/1 transformation P3-d : rejouée sur HEAD")

    if rejoue == livre:
        print("\nPREUVE OK — le fichier livré est EXACTEMENT HEAD + la transformation P3-d (octet par octet)")
        return
    diff = list(difflib.unified_diff(rejoue.splitlines(), livre.splitlines(), "rejoue", "livre", lineterm=""))
    print(f"REFUS — {len(diff)} lignes de divergence, premières :")
    for l in diff[:12]:
        print(" ", l[:130])
    raise SystemExit(1)


if __name__ == "__main__":
    main()
