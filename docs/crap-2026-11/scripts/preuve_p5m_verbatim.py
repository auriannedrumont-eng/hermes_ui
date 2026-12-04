"""Preuve P5-m : les deux fichiers livres sont EXACTEMENT le rejeu du script sur HEAD.

Usage : python docs/crap-2026-11/scripts/preuve_p5m_verbatim.py
"""

import importlib.util
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
SCRIPT = Path(__file__).with_name("p5m_deux_main_feuilles.py")
CIBLES = [
    ("mini-services/hermes-chat/webchat/driver.ts", "decouper_driver"),
    ("mini-services/hermes-chat/scripts/preuve-debat-parallele.ts", "decouper_preuve"),
]


def main() -> int:
    spec = importlib.util.spec_from_file_location("p5m", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    code = 0
    for chemin, fonction in CIBLES:
        head = subprocess.run(
            ["git", "show", f"HEAD:{chemin}"], cwd=RACINE, capture_output=True, check=True
        ).stdout.decode("utf-8")
        rejoue = getattr(mod, fonction)(head).encode("utf-8")
        livre = (RACINE / chemin).read_bytes()
        if livre.count(b"\n") != livre.count(b"\r\n"):
            print(f"PREUVE ECHOUEE : {chemin} n'est pas 100 % CRLF")
            code = 1
            continue
        if rejoue.replace(b"\r\n", b"\n") == livre.replace(b"\r\n", b"\n"):
            print(f"PREUVE OK : {chemin} — {len(livre)} octets, {livre.count(b'\r\n')} lignes identiques")
            print("  aux lignes du rejeu sur HEAD (fins de ligne normalisees ; livre 100 % CRLF)")
            continue
        a = rejoue.decode("utf-8").split("\n")
        b = livre.decode("utf-8").split("\n")
        print(f"PREUVE ECHOUEE : {chemin} differe du rejeu")
        for i in range(min(len(a), len(b))):
            if a[i] != b[i]:
                print(f"  premiere ligne divergente : {i + 1}")
                print(f"    rejeu : {a[i]!r}")
                print(f"    livre : {b[i]!r}")
                break
        else:
            print(f"  longueurs differentes : rejeu {len(a)} / livre {len(b)}")
        code = 1
    return code


if __name__ == "__main__":
    sys.exit(main())
