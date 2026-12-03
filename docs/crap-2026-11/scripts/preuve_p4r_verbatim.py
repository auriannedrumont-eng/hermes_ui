"""Preuve P4-r (03/12) — Sidebar : 10 feuilles de fonction.

Rejoue la transformation de p4r_sidebar_feuilles.py sur l'état d'AVANT
(commit 68bab3b, parent de la livraison) et compare OCTET PAR OCTET au
fichier livré. Corps CALCULÉS (découpés du HEAD par le script, jamais
recopiés à la main) : le fichier livré est donc exactement HEAD + la
transformation, rien d'autre.

Usage : python preuve_p4r_verbatim.py [avant.tsx] [livre.tsx]
  sans argument : avant = git show 68bab3b:src/components/chat/sidebar.tsx
                  livre = src/components/chat/sidebar.tsx (arbre de travail)
Sortie 0 = PREUVE OK.
"""
import difflib
import importlib.util
import subprocess
import sys
from pathlib import Path

sys.dont_write_bytecode = True  # pas de __pycache__ dans le dépôt au rejeu

DOCS = Path(__file__).resolve().parent
RACINE = DOCS.parents[2]
CHEMIN = "src/components/chat/sidebar.tsx"
AVANT_COMMIT = "68bab3b"


def charger_module(nom: str):
    spec = importlib.util.spec_from_file_location(nom, str(DOCS / nom))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def lire(p: Path) -> str:
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def main() -> None:
    if len(sys.argv) >= 3:
        avant = lire(Path(sys.argv[1]))
        livre = lire(Path(sys.argv[2]))
    else:
        avant = subprocess.run(
            ["git", "-C", str(RACINE), "show", f"{AVANT_COMMIT}:{CHEMIN}"],
            capture_output=True, check=True,
        ).stdout.decode("utf-8").replace("\r\n", "\n")
        livre = lire(RACINE / CHEMIN)

    p4r = charger_module("p4r_sidebar_feuilles.py")
    rejoue = p4r.transformer(avant)
    print(f"transformation P4-r rejouée sur {AVANT_COMMIT} ({avant.count(chr(10))} lignes) "
          f"-> {rejoue.count(chr(10))} lignes")

    feuilles = ["useTriDossiers", "useRecherche", "itemPropsDe", "useNonRangees", "useRepliDossier",
                "useRenommageDossier", "useSousDossier", "ouvrirDossierTrouve", "lierDossierDisque",
                "gererDragEnd"]
    manquantes = [f for f in feuilles if f"function {f}(" not in rejoue]
    if manquantes:
        raise SystemExit(f"REFUS — feuilles absentes du rejeu : {manquantes}")
    print(f"{len(feuilles)} feuilles présentes dans le rejeu : {', '.join(feuilles)}")

    # Chaque corps verbatim relu dans l'après doit exister tel quel dans l'avant.
    corps = p4r.trancher_corps(avant[avant.index(p4r.SIGNATURE) + len(p4r.SIGNATURE):
                                     avant.find(p4r.FIN, avant.index(p4r.SIGNATURE))])[0]
    absents = [n for n, c in corps.items() if c not in livre]
    if absents:
        raise SystemExit(f"REFUS — corps absent du fichier livré : {absents}")
    print(f"{len(corps)} tranches verbatim retrouvées telles quelles dans le fichier livré")

    if rejoue == livre:
        print("\nPREUVE OK — le fichier livré est EXACTEMENT l'état d'avant + la "
              "transformation P4-r (octet par octet)")
        return
    diff = list(difflib.unified_diff(rejoue.splitlines(), livre.splitlines(),
                                     "rejoue", "livre", lineterm=""))
    print(f"REFUS — {len(diff)} lignes de divergence, premières :")
    for ligne in diff[:12]:
        print(" ", ligne[:130])
    raise SystemExit(1)


if __name__ == "__main__":
    main()
