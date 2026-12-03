"""P4-y — preuve DOM : la section « Profils » SERVIE avant/apres (JSON captures
par capture_p4y_profils.py : 5 etats, profil de sonde cree puis supprime).
Comparaison sur la forme CANONIQUE (attributs tries : leur ordre de
serialisation n'est pas semantique).
Sortie : docs/crap-2026-11/p4y-preuve-profils.txt
"""
import json
from html.parser import HTMLParser
from pathlib import Path


class Canonique(HTMLParser):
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


def canonique(html):
    p = Canonique()
    p.feed(html)
    p.close()
    return "".join(p.out)


DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
a = json.loads((DOCS / "p4y-profils-avant.json").read_text(encoding="utf-8"))
b = json.loads((DOCS / "p4y-profils-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-y — section « Profils » SERVIE, AVANT / APRES "
          "(capture_p4y_profils.py : 5 etats, gestes reels)", "",
          "Comparaison sur la forme CANONIQUE (attributs tries).", ""]
ok = True
for cle, taille in (("vide", "vide_len"), ("formulaire", "formulaire_len"),
                    ("creee", "creee_len"), ("dialogue", "dialogue_len"),
                    ("apres", "apres_len")):
    identique = canonique(a[cle]) == canonique(b[cle])
    ok &= identique
    lignes.append(f"  {cle:10s} : {a[taille]:6d} / {b[taille]:6d} caracteres — "
                  f"{'IDENTIQUE' if identique else 'DIFFERENT'}")
    if not identique:
        ca, cb = canonique(a[cle]), canonique(b[cle])
        for i, (x, y) in enumerate(zip(ca, cb)):
            if x != y:
                lignes.append(f"    premier ecart a {i} : {x!r} / {y!r}")
                lignes.append("    avant : " + repr(ca[max(0, i - 90):i + 90]))
                lignes.append("    apres : " + repr(cb[max(0, i - 90):i + 90]))
                break

lignes.append("")
lignes.append("Profil de sonde :")
for nom, d in (("avant", a), ("apres", b)):
    lignes.append(f"  {nom:5s} : {d['profils_avant']} profil(s) avant la sonde, "
                  f"{d['profils_apres']} apres suppression · erreurs console {d['erreurs']}")
ok &= a["profils_avant"] == a["profils_apres"] == 0
ok &= b["profils_avant"] == b["profils_apres"] == 0
lignes.append("")
lignes.append("VERDICT : " + ("5 ETATS IDENTIQUES (FORME CANONIQUE), LISTE RENDUE A ZERO"
                              if ok else "ECART — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4y-preuve-profils.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
