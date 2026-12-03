"""Preuve P4-a (02/12) — HermesWebPage + hook useShareConversation.

Rejoue la transformation sur l'état HEAD de la page et compare OCTET PAR
OCTET au fichier livré ; régénère le hook et compare à l'octet également.
Corps des feuilles CALCULÉS (corps HEAD découpé + renommages énumérés).

Usage : python preuve_p4a_verbatim.py <page-HEAD.tsx> <page-livrée.tsx> <hook-livré.ts>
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


def lire(p: Path) -> str:
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def main() -> None:
    head = lire(Path(sys.argv[1]))
    livre = lire(Path(sys.argv[2]))
    hook_livre = lire(Path(sys.argv[3]))

    p4a = charger_module("p4a_page_feuilles.py")
    page_rejoue, hook_rejoue = p4a.transformer(head)
    print("1/2 transformation P4-a (page) : rejouée sur HEAD")
    print("2/2 hook useShareConversation : régénéré")

    if page_rejoue == livre and hook_rejoue == hook_livre:
        print("\nPREUVE OK — la page ET le hook livrés sont EXACTEMENT HEAD + la transformation P4-a (octet par octet)")
        return
    for nom, rejoue, livr in (("page", page_rejoue, livre), ("hook", hook_rejoue, hook_livre)):
        if rejoue != livr:
            diff = list(difflib.unified_diff(rejoue.splitlines(), livr.splitlines(), "rejoue", "livre", lineterm=""))
            print(f"REFUS {nom} — {len(diff)} lignes de divergence, premières :")
            for l in diff[:12]:
                print(" ", l[:130])
    raise SystemExit(1)


if __name__ == "__main__":
    main()
