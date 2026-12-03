"""Preuve P4-c (03/12) — ProviderCard : 7 feuilles de module + 5 composants feuille.

Rejoue la transformation de p4c_provider_card_feuilles.py sur l'état d'AVANT
(commit 304dcdc, parent de la livraison) et compare OCTET PAR OCTET au
fichier livré. Corps CALCULÉS (découpés du HEAD par le script, jamais
recopiés à la main) : le fichier livré est donc exactement HEAD + la
transformation, rien d'autre.

Usage : python preuve_p4c_verbatim.py [avant.tsx] [livre.tsx]
  sans argument : avant = git show 304dcdc:src/components/settings/providers-section.tsx
                  livre = src/components/settings/providers-section.tsx (arbre de travail)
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
CHEMIN = "src/components/settings/providers-section.tsx"
AVANT_COMMIT = "304dcdc"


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

    p4c = charger_module("p4c_provider_card_feuilles.py")
    rejoue = p4c.transformer(avant)
    print(f"transformation P4-c rejouée sur {AVANT_COMMIT} ({avant.count(chr(10))} lignes) "
          f"-> {rejoue.count(chr(10))} lignes")

    # Chaque corps déplacé doit se retrouver TEL QUEL dans l'avant (le rejeu le
    # garantit par construction ; le contrôle nominatif le rend lisible).
    feuilles = ["ajouterCle", "testerCle", "retirerCle", "retirerFournisseur",
                "appliquerStrategie", "enregistrerAdresseAvancee", "reinitialiserAdresse",
                "EnTeteCarte", "GardesDestructives", "ListeCles",
                "FormulaireAjoutCle", "ReglagesAvancesFournisseur"]
    manquantes = [f for f in feuilles if f"function {f}(" not in rejoue]
    if manquantes:
        raise SystemExit(f"REFUS — feuilles absentes du rejeu : {manquantes}")
    print(f"12 feuilles présentes dans le rejeu : {', '.join(feuilles)}")

    if rejoue == livre:
        print("\nPREUVE OK — le fichier livré est EXACTEMENT l'état d'avant + la "
              "transformation P4-c (octet par octet)")
        return
    diff = list(difflib.unified_diff(rejoue.splitlines(), livre.splitlines(),
                                     "rejoue", "livre", lineterm=""))
    print(f"REFUS — {len(diff)} lignes de divergence, premières :")
    for ligne in diff[:12]:
        print(" ", ligne[:130])
    raise SystemExit(1)


if __name__ == "__main__":
    main()
