"""Preuve P3-c (02/12) — useChatSocketEvents 81 → mesuré après.

Rejoue la transformation sur l'état HEAD et compare OCTET PAR OCTET au
fichier livré :

  transformer (24 feuilles de module, corps découpés programmatiquement
  entre marqueurs uniques + wrappers d'appel)

Les corps déplacés le sont programmatiquement, donc identiques par
construction ; les seuls changements de texte sont les 24 remplacements
d'appel et le bloc de feuilles inséré (gabarit du script). Si l'octet
coïncide, le fichier livré est EXACTEMENT HEAD + ces formes.

Usage : python preuve_p3c_verbatim.py <HEAD.ts> <livre.ts>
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

    p3c = charger_module("p3c_socket_events_feuilles.py")
    rejoue = p3c.transformer(head)
    print("1/1 transformation P3-c : rejouée sur HEAD")

    if rejoue == livre:
        print("\nPREUVE OK — le fichier livré est EXACTEMENT HEAD + la transformation P3-c (octet par octet)")
        return
    diff = list(difflib.unified_diff(rejoue.splitlines(), livre.splitlines(), "rejoue", "livre", lineterm=""))
    print(f"REFUS — {len(diff)} lignes de divergence, premières :")
    for l in diff[:12]:
        print(" ", l[:130])
    raise SystemExit(1)


if __name__ == "__main__":
    main()
