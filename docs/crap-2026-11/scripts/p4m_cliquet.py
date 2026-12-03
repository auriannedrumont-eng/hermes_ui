"""Cliquet crapper P4-m — compare deux rapports d'interface (--no-coverage,
colonnes Function / Namespace / CC) fonction par fonction.

Usage : python p4m_cliquet.py <avant.txt> <apres.txt>  >  p4m-cliquet.txt
"""
import sys
from collections import Counter
from pathlib import Path


def lire_rapport(chemin: Path):
    fonctions = {}
    for ligne in chemin.read_bytes().decode("utf-8", "replace").splitlines():
        parts = ligne.split()
        if len(parts) >= 4 and parts[0] not in ("Function", "Languages:", "Wrote") \
                and parts[2].isdigit() and parts[3] == "N/A":
            nom, ns, cc = parts[0], parts[1], int(parts[2])
            fonctions[(ns, nom)] = fonctions.get((ns, nom), 0) + cc
    return fonctions


def main() -> None:
    avant = lire_rapport(Path(sys.argv[1]))
    apres = lire_rapport(Path(sys.argv[2]))
    max_av = max(avant.values())
    max_ap = max(apres.values())
    print(f"avant : {len(avant)} fonctions, max {max_av} ; après : {len(apres)} fonctions, max {max_ap}")

    grossies = sorted(((k, avant[k], apres[k]) for k in avant if k in apres and apres[k] > avant[k]),
                      key=lambda x: x[1])
    baisses = sorted(((k, avant[k], apres[k]) for k in avant if k in apres and apres[k] < avant[k]),
                     key=lambda x: x[1])
    nouvelles = sorted(((k, apres[k]) for k in apres if k not in avant), key=lambda x: (-x[1], x[0]))
    disparues = sorted(k for k in avant if k not in apres)

    print(f"GROSSIES ({len(grossies)}) :")
    for k, a, b in grossies:
        print(f"    {a:>4} -> {b:>4}  (+{b - a})  {k[1]}")
    print(f"BAISSES ({len(baisses)}) :")
    for k, a, b in baisses:
        print(f"    {a:>4} -> {b:>4}  ({b - a})  {k[1]}")
    print(f"NOUVELLES ({len(nouvelles)}) :")
    for k, b in nouvelles:
        print(f"    {b:>4}              {k[1]}")
    if disparues:
        print(f"DISPARUES ({len(disparues)}) : " + ", ".join(k[1] for k in disparues))

    au_dessus = sum(1 for v in apres.values() if v >= 30)
    au_dessus_av = sum(1 for v in avant.values() if v >= 30)
    print(f"au-dessus de 30 (>= 30) : {au_dessus_av} -> {au_dessus} ; max : {max_av} -> {max_ap}")
    top = sorted(apres.items(), key=lambda kv: (-kv[1], kv[0]))[:10]
    print("top 10 après : " + " · ".join(f"{k[1]} {v}" for k, v in top))
    print()
    if grossies:
        print("CLIQUET : des fonctions existantes ont grossi — ÉCHEC")
        sys.exit(1)
    print("CLIQUET : aucune fonction existante n'a grossi — OK")


if __name__ == "__main__":
    main()
