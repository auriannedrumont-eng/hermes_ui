"""Preuve P5-e : le fichier livre est EXACTEMENT le rejeu des TROIS passes sur
HEAD (catalogue, tours, compaction), compare LIGNE A LIGNE au fichier du disque.

Usage : python docs/crap-2026-11/scripts/preuve_p5e_verbatim.py
"""

import importlib.util
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "llm-pool.ts"
PASSES = [
    "p5e_llm_pool_feuilles.py",
    "p5e2_resume_feuilles.py",
    "p5e3_catalogue_feuilles.py",
]


def charger(nom: str):
    spec = importlib.util.spec_from_file_location(nom.split(".")[0], Path(__file__).with_name(nom))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def main() -> int:
    head = subprocess.run(
        ["git", "show", "HEAD:mini-services/hermes-chat/llm-pool.ts"],
        cwd=RACINE,
        capture_output=True,
        check=True,
    ).stdout.decode("utf-8")
    texte = head
    for passe in PASSES:
        texte = charger(passe).decouper(texte)
    rejoue = texte.encode("utf-8")
    livre = CHEMIN.read_bytes()

    if livre.count(b"\n") != livre.count(b"\r\n"):
        print("PREUVE ECHOUEE : le fichier livre n'est pas 100 % CRLF")
        return 1

    if rejoue.replace(b"\r\n", b"\n") == livre.replace(b"\r\n", b"\n"):
        print(f"PREUVE OK : {len(livre)} octets, {livre.count(b'\r\n')} lignes identiques")
        print(f"  aux lignes du rejeu des {len(PASSES)} passes sur HEAD "
              "(fins de ligne normalisees ; livre 100 % CRLF)")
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
