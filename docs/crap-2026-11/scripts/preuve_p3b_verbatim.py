"""Preuve P3-b (02/12) — useHermesChat 88 → mesuré après.

Rejoue la transformation sur l'état HEAD et compare OCTET PAR OCTET au
fichier livré :

  transformer (découpes verbatim + 8 remplacements + feuilles insérées)

Les corps déplacés le sont programmatiquement (découpés entre marqueurs
uniques du fichier HEAD), donc identiques par construction ; les seuls
changements de texte sont les 8 remplacements d'appel, les 2 idiomes
prompt → promptInfoDe et le bloc de feuilles inséré (gabarit du script).
Si l'octet coïncide, le fichier livré est EXACTEMENT HEAD + ces formes.

Usage : python preuve_p3b_verbatim.py <HEAD.ts> <livre.ts>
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

    p3b = charger_module("p3b_hermes_chat_feuilles.py")
    rejoue = p3b.transformer(head)
    print("1/1 transformation P3-b : rejouée sur HEAD")

    if rejoue == livre:
        print("\nPREUVE OK — le fichier livré est EXACTEMENT HEAD + la transformation P3-b (octet par octet)")
        return
    diff = list(difflib.unified_diff(rejoue.splitlines(), livre.splitlines(), "rejoue", "livre", lineterm=""))
    print(f"REFUS — {len(diff)} lignes de divergence, premières :")
    for l in diff[:12]:
        print(" ", l[:130])
    raise SystemExit(1)


if __name__ == "__main__":
    main()
