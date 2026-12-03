"""P4-z — comparaison AVANT / APRES des écrans servis (panneau du prompt et
modale d'ajout d'un dossier), en FORME CANONIQUE : l'ordre des attributs du HTML
sérialisé n'est pas sémantique (React l'écrit selon les props et le chemin de
rendu), donc chaque balise est réécrite avec ses attributs TRIÉS avant de
comparer. L'écart brut est dit à côté.
"""
import json
import re
from html.parser import HTMLParser
from pathlib import Path

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
ETATS = ["panneau", "panneau_frappe", "panneau_preset",
         "modale", "modale_dossier", "modale_retour", "modale_champ"]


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
            return i, a[max(0, i - 60):i + 60], b[max(0, i - 60):i + 60]
    return -1, "", ""


avant = json.loads((DOCS / "p4z-ecrans-avant.json").read_text(encoding="utf-8"))
apres = json.loads((DOCS / "p4z-ecrans-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-z — ecrans servis AVANT (build P4-y) / APRES (build P4-z)", ""]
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
lignes.append(f"Donnees de sonde : textarea « {apres.get('reste_textarea')!r} » "
              f"(frappe locale, aucune sauvegarde) ; premier lecteur {apres.get('premier_lecteur')!r} ; "
              f"panneau rouvert apres fermeture : {apres.get('panneau_rouvert')} ; "
              f"ferme : panneau {apres.get('panneau_ferme')} / modale {apres.get('modale_ferme')}")
lignes.append(f"Erreurs console : AVANT {avant.get('erreurs')} / APRES {apres.get('erreurs')}")
lignes.append("")
lignes.append("VERDICT : " + ("les six etats sont IDENTIQUES en forme canonique"
                               if ok else "ECART DE STRUCTURE — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4z-ecrans-compare.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
