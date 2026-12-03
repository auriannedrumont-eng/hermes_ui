"""P4-x — preuve DOM : la rangée de saisie SERVIE avant/apres (JSON captures par
capture_p4x_saisie.py, gestes reels : frappe « / », Fleche bas, Echap, effacement).
Sortie : docs/crap-2026-11/p4x-preuve-saisie.txt
"""
import json
from html.parser import HTMLParser
from pathlib import Path


class Canonique(HTMLParser):
    """Rend un fragment comparable : attributs TRIES (leur ordre n'est pas
    semantique ; l'ecart AVANT/APRES observe etait `aria-label` / `disabled`)."""

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.out = []

    def handle_starttag(self, tag, attrs):
        a = "".join(f' {k}="{v}"' if v is not None else f" {k}" for k, v in sorted(attrs))
        self.out.append(f"<{tag}{a}>")

    def handle_startendtag(self, tag, attrs):
        a = "".join(f' {k}="{v}"' if v is not None else f" {k}" for k, v in sorted(attrs))
        self.out.append(f"<{tag}{a}/>")

    def handle_endtag(self, tag):
        self.out.append(f"</{tag}>")

    def handle_data(self, data):
        self.out.append(data)

    def handle_entityref(self, name):
        self.out.append(f"&{name};")

    def handle_charref(self, name):
        self.out.append(f"&#{name};")

    def handle_comment(self, data):
        self.out.append(f"<!--{data}-->")


def canonique(html: str) -> str:
    p = Canonique()
    p.feed(html)
    p.close()
    return "".join(p.out)

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
a = json.loads((DOCS / "p4x-saisie-avant.json").read_text(encoding="utf-8"))
b = json.loads((DOCS / "p4x-saisie-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-x — rangée de saisie SERVIE, AVANT / APRES "
          "(capture_p4x_saisie.py : frappe reelle, 1440x900)", "",
          "Comparaison sur la forme CANONIQUE (attributs tries : leur ordre dans le",
          "HTML serialise n'est pas semantique — seul ecart brut observe).", ""]
ok = True
for cle, taille in (("repos", "repos_len"), ("saisi", "saisi_len"),
                    ("menu", "menu_len"), ("menu_bas", "menu_bas_len")):
    identique = canonique(a[cle]) == canonique(b[cle])
    ok &= identique
    lignes.append(f"  {cle:9s} : {a[taille]} / {b[taille]} caracteres — "
                  f"{'IDENTIQUE' if identique else 'DIFFERENT'}")
    if not identique:
        ca, cb = canonique(a[cle]), canonique(b[cle])
        for i, (x, y) in enumerate(zip(ca, cb)):
            if x != y:
                lignes.append(f"    premier ecart (canonique) a {i} : {x!r} / {y!r}")
                break

lignes.append("")
lignes.append("Comportement (gestes reels) :")
for nom, d in (("avant", a), ("apres", b)):
    lignes.append(f"  {nom:5s} : menu ferme par Echap {d['menu_ferme']} · texte conserve "
                  f"{d['valeur_apres_echap']!r} · champ vide apres effacement "
                  f"{d['valeur_finale']!r} · erreurs console {d['erreurs']}")
ok &= (a["menu_ferme"] == b["menu_ferme"] == True
       and a["valeur_apres_echap"] == b["valeur_apres_echap"] == "/"
       and a["valeur_finale"] == b["valeur_finale"] == "")
lignes.append("")
lignes.append("VERDICT : " + ("RANGEE ET MENU IDENTIQUES (FORME CANONIQUE), COMPORTEMENT IDENTIQUE"
                              if ok else "ECART — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4x-preuve-saisie.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
