"""Assembleur des maquettes « Paramètres » v6.

Chaque maquette vit dans son dossier (NNN-nom/) : body.html, stance.css, stance.js.
Le squelette commun (commun/squelette.html) reçoit le socle (base.css, base.js),
la coquille de l'app et la partie propre à la maquette, puis est écrit en UN
fichier autonome : design/parametres-v6/NNN-nom.html.

    python design/parametres-v6/assembler.py            # les quatre
    python design/parametres-v6/assembler.py 02         # une seule

Directives :  <!--@include chemin/depuis/v6-->   et   {{TITRE}} {{NUM}} {{SHEET_W}}
{{STANCE_CSS}} {{STANCE_BODY}} {{STANCE_JS}}.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent
MAQUETTES = [
    ("01", "01-volet-regroupe", "Volet regroupé", "860px"),
    ("02", "02-page-unique", "Une seule page", "960px"),
    ("03", "03-etat-dabord", "État d'abord", "860px"),
    ("04", "04-liste-directe", "Liste directe", "860px"),
    ("05", "05-trois-familles", "Trois familles", "860px"),
]
INCLUDE = re.compile(r"<!--@include\s+([^\s]+?)\s*-->")


def inclusions(texte: str, dossier: Path) -> str:
    def remplacer(m: re.Match) -> str:
        cible = (RACINE / m.group(1)).resolve()
        if not cible.exists():
            raise SystemExit(f"@include introuvable : {m.group(1)} (depuis {dossier})")
        return inclusions(cible.read_text(encoding="utf-8"), cible.parent)
    return INCLUDE.sub(remplacer, texte)


def assembler(num: str, dossier: str, titre: str, largeur: str) -> Path:
    source = RACINE / dossier
    squelette = inclusions((RACINE / "commun" / "squelette.html").read_text(encoding="utf-8"), RACINE)
    corps = inclusions((source / "body.html").read_text(encoding="utf-8"), source)
    css = (source / "stance.css").read_text(encoding="utf-8")
    js = (source / "stance.js").read_text(encoding="utf-8") if (source / "stance.js").exists() else "/* pas de script propre */"
    sortie = squelette
    for cle, valeur in {
        "{{NUM}}": num, "{{TITRE}}": titre, "{{SHEET_W}}": largeur,
        "{{BASE_CSS}}": (RACINE / "commun" / "base.css").read_text(encoding="utf-8"),
        "{{BASE_JS}}": (RACINE / "commun" / "base.js").read_text(encoding="utf-8"),
        "{{STANCE_CSS}}": css, "{{STANCE_BODY}}": corps, "{{STANCE_JS}}": js,
    }.items():
        sortie = sortie.replace(cle, valeur)
    reste = re.findall(r"\{\{[A-Z_]+\}\}", sortie)
    if reste:
        raise SystemExit(f"jetons non remplacés dans {dossier} : {sorted(set(reste))}")
    cible = RACINE / f"{dossier}.html"
    cible.write_text(sortie, encoding="utf-8")
    return cible


def main(argv: list[str]) -> None:
    vus = 0
    for num, dossier, titre, largeur in MAQUETTES:
        if len(argv) > 1 and argv[1] != num:
            continue
        if not (RACINE / dossier / "body.html").exists():
            print(f"  – {dossier}: absent (pas encore écrit)")
            continue
        p = assembler(num, dossier, titre, largeur)
        vus += 1
        print(f"  ✓ {p.name}  ({p.stat().st_size:,} octets)")
    if not vus:
        raise SystemExit("aucune maquette assemblée")


if __name__ == "__main__":
    main(sys.argv)
