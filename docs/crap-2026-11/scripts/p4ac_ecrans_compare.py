"""P4-ac — comparaison AVANT / APRES du bloc replis de la carte moteur, en
FORME CANONIQUE : l'ordre des attributs du HTML serialise n'est pas semantique,
donc chaque balise est reecrite avec ses attributs TRIES avant de comparer.
L'ecart brut est dit a cote.
"""
import json
from html.parser import HTMLParser
from pathlib import Path

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
ETATS = ["bouton_autre_poste", "formulaire", "historique"]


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


avant = json.loads((DOCS / "p4ac-ecrans-avant.json").read_text(encoding="utf-8"))
apres = json.loads((DOCS / "p4ac-ecrans-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-ac — bloc replis de la carte moteur, AVANT (build P4-ab) / APRES (build P4-ac)", ""]
ok = True
for etat in ETATS:
    a, b = avant[etat] or "", apres[etat] or ""
    ca, cb = canonique(a), canonique(b)
    brut = "IDENTIQUE" if a == b else "DIFFERE"
    canon = ca == cb
    lignes.append(f"  {etat:20s} brut {len(a):5d}/{len(b):5d} {brut:9s} "
                  f"| canonique {len(ca):5d}/{len(cb):5d} "
                  f"{'IDENTIQUE' if canon else 'DIFFERE'}")
    if not canon:
        ok = False
        i, xa, xb = premier_ecart(ca, cb)
        lignes.append(f"      premier ecart a {i} :\n        AVANT {xa!r}\n        APRES {xb!r}")

lignes.append("")
lignes.append("ETATS-DEUX : le formulaire a ete OUVERT par un clic reel sur le lien")
lignes.append("« Hermes est installe sur un autre poste » (etat local advOpen, rien en")
lignes.append("base), capture, puis REFERME par un second clic — aria-expanded verifie")
lignes.append("a false dans les deux passes.")
lignes.append("")
lignes.append("Branches exercees : lien discret + formulaire guide (adresse, code d'acces,")
lignes.append("bouton « Relier cette gateway »), historique replyé. NON exercees a l'ecran :")
lignes.append("branchement et debranchement REELLEMENT valides (ils ecriraient la passerelle")
lignes.append("dans les reglages), bouton « Debrancher » (state.gatewayUrl vide ici), lien")
lignes.append("« Documents generes » (onNavigateStorage non fourni a cet endroit),")
lignes.append("historique non vide (> 0 etape) — corps VERBATIM, preuve par rejeu.")
lignes.append("")
lignes.append("VERDICT : " + ("les trois pieces sont IDENTIQUES en forme canonique"
                               if ok else "ECART DE STRUCTURE — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4ac-ecrans-compare.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
