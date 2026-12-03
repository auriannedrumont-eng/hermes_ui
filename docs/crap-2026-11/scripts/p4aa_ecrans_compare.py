"""P4-aa — comparaison AVANT / APRES de la carte Memoire servie, en FORME
CANONIQUE : l'ordre des attributs du HTML serialise n'est pas semantique (React
l'ecrit selon les props et le chemin de rendu), donc chaque balise est reecrite
avec ses attributs TRIES avant de comparer. L'ecart brut est dit a cote.

Etats : carte au repos (memoire vide), apres frappe locale de « abcd »
(pastille active, compteur 4), apres effacement (retour a vide). Aucune
sauvegarde : la frappe ne touche que le brouillon local.
"""
import json
import re
from html.parser import HTMLParser
from pathlib import Path

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
ETATS = ["memoire", "memoire_frappe", "memoire_efface"]


class Canonique(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.sortie = []

    def handle_starttag(self, tag, attrs):
        a = " ".join(f'{k}="{v or ""}"' for k, v in sorted(attrs))
        self.sortie.append(f"<{tag}{' ' + a if a else ''}>")

    def handle_startendtag(self, tag, attrs):
        a = " ".join(f'{k}="{v or ""}"' for k, v in sorted(attrs))
        self.sortie.append(f"<{tag}{' ' + a if a else ''}/>")

    def handle_endtag(self, tag):
        self.sortie.append(f"</{tag}>")

    def handle_data(self, d):
        self.sortie.append(d)

    def handle_comment(self, d):
        self.sortie.append(f"<!--{d}-->")

    def handle_entityref(self, n):
        self.sortie.append(f"&{n};")

    def handle_charref(self, n):
        self.sortie.append(f"&#{n};")


def canonique(html: str) -> str:
    p = Canonique()
    p.feed(html)
    p.close()
    return "".join(p.sortie)


def premier_ecart(a: str, b: str):
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            return i, a[max(0, i - 70):i + 70], b[max(0, i - 70):i + 70]
    return -1, "", ""


avant = json.loads((DOCS / "p4aa-ecrans-avant.json").read_text(encoding="utf-8"))
apres = json.loads((DOCS / "p4aa-ecrans-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-aa — carte Memoire servie AVANT (build P4-y) / APRES (build P4-aa)", ""]
ok = True
for etat in ETATS:
    a, b = avant[etat], apres[etat]
    ca, cb = canonique(a), canonique(b)
    brut = "IDENTIQUE" if a == b else "DIFFERE"
    canon = ca == cb
    lignes.append(f"  {etat:16s} brut {len(a):6d}/{len(b):6d} {brut:9s} "
                  f"| canonique {len(ca):6d}/{len(cb):6d} "
                  f"{'IDENTIQUE' if canon else 'DIFFERE'}")
    if not canon:
        ok = False
        i, xa, xb = premier_ecart(ca, cb)
        lignes.append(f"      premier ecart a {i} :\n        AVANT {xa!r}\n        APRES {xb!r}")

lignes.append("")
lignes.append("Branches d'affichage exercees par la sonde :")
lignes.append("  pastille « vide » (tonalite off, libelle vide) : etat memoire et memoire_efface")
lignes.append("  pastille « active » (tonalite ok) : etat memoire_frappe (frappe locale, aucune sauvegarde)")
lignes.append("  compteur : 0 / 12 000 puis 4 / 12 000 puis 0 / 12 000")
lignes.append("  NON exercee a l'ecran : pastille « desactivee » (exigerait de couper la memoire,")
lignes.append("  donc d'ecrire un reglage) — couverte par la preuve verbatim (termaire identique).")
lignes.append("")
lignes.append("VERDICT : " + ("les trois etats sont IDENTIQUES en forme canonique"
                               if ok else "ECART DE STRUCTURE — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4aa-ecrans-compare.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
