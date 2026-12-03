"""P4-ab — comparaison AVANT / APRES des cartes artefact servies, en FORME
CANONIQUE : l'ordre des attributs du HTML serialise n'est pas semantique, donc
chaque balise est reecrite avec ses attributs TRIES avant de comparer. L'ecart
brut est dit a cote.
"""
import json
from html.parser import HTMLParser
from pathlib import Path

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
ETATS = ["cree un petit jeu", "crée-moi un petit jeu en html"]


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


avant = json.loads((DOCS / "p4ab-ecrans-avant.json").read_text(encoding="utf-8"))
apres = json.loads((DOCS / "p4ab-ecrans-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-ab — cartes artefact servies AVANT (build P4-aa) / APRES (build P4-ab)", ""]
ok = True
for etat in ETATS:
    a, b = avant[etat], apres[etat]
    if len(a) != len(b):
        lignes.append(f"  {etat!r} : {len(a)} / {len(b)} cartes — ECART DE COMPTE")
        ok = False
        continue
    for i, (x, y) in enumerate(zip(a, b)):
        cx, cy = canonique(x), canonique(y)
        brut = "IDENTIQUE" if x == y else "DIFFERE"
        canon = cx == cy
        lignes.append(f"  {etat!r:34s} carte {i + 1} : brut {len(x):5d}/{len(y):5d} {brut:9s} "
                      f"| canonique {len(cx):5d}/{len(cy):5d} "
                      f"{'IDENTIQUE' if canon else 'DIFFERE'}")
        if not canon:
            ok = False
            k, xa, xb = premier_ecart(cx, cy)
            lignes.append(f"      premier ecart a {k} :\n        AVANT {xa!r}\n        APRES {xb!r}")

lignes.append("")
lignes.append("Branches d'affichage exercees : statut « prêt » (type · taille · heure),")
lignes.append("bouton « Ouvrir dans un nouvel onglet », bouton « Télécharger », aperçu.")
lignes.append("NON exercees a l'ecran : génération en vol (squelette + source), rendu Chrome")
lignes.append("en cours, erreur avec « Réessayer », badge de version (artifact.version > 1),")
lignes.append("surcharge PDF — elles exigeraient un artefact fabrique ; leurs blocs sont")
lignes.append("VERBATIM (preuve par rejeu).")
lignes.append("")
lignes.append("VERDICT : " + ("les cartes sont IDENTIQUES en forme canonique"
                               if ok else "ECART DE STRUCTURE — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4ab-ecrans-compare.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
