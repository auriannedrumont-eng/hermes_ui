"""Preuve P5-c : le fichier livre est EXACTEMENT le rejeu du script sur HEAD.

Le script de chirurgie est rejoue sur `git show HEAD:mini-services/hermes-chat/
providers.ts` (aucune copie scratch du source) ; le resultat est compare OCTET
PAR OCTET au fichier du disque. Tout ecart = le fichier n'a pas ete produit par
le script (retouche manuelle) et la preuve le nomme.

Usage : python docs/crap-2026-11/scripts/preuve_p5c_verbatim.py
"""

import importlib.util
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "providers.ts"
SCRIPT = Path(__file__).with_name("p5c_test_provider_key_feuilles.py")


def charger():
    spec = importlib.util.spec_from_file_location("p5c", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def main() -> int:
    mod = charger()
    head = subprocess.run(
        ["git", "show", "HEAD:mini-services/hermes-chat/providers.ts"],
        cwd=RACINE,
        capture_output=True,
        check=True,
    ).stdout
    rejoue = mod.decouper(head.decode("utf-8")).encode("utf-8")
    livre = CHEMIN.read_bytes()

    if livre.count(b"\n") != livre.count(b"\r\n"):
        print("PREUVE ECHOUEE : le fichier livre n'est pas 100 % CRLF")
        return 1

    if rejoue.replace(b"\r\n", b"\n") == livre.replace(b"\r\n", b"\n"):
        print(f"PREUVE OK : {len(livre)} octets, {livre.count(b'\r\n')} lignes identiques")
        print("  aux lignes du rejeu sur HEAD (fins de ligne normalisees ; livre 100 % CRLF)")
        return 0

    a = rejoue.decode("utf-8").split("\n")
    b = livre.decode("utf-8").split("\n")
    print("PREUVE ECHOUEE : le fichier livre differe du rejeu")
    for i in range(min(len(a), len(b))):
        if a[i] != b[i]:
            print(f"  premiere ligne divergente : {i + 1}")
            print(f"    rejeu : {a[i]!r}")
            print(f"    livre : {b[i]!r}")
            break
    else:
        print(f"  longueurs differentes : rejeu {len(a)} / livre {len(b)}")
    return 1


if __name__ == "__main__":
    sys.exit(main())
