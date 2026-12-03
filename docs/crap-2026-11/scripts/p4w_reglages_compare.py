"""P4-w — preuve DOM : réglages du compositeur SERVI avant/apres (JSON captures
par capture_p4w_reglages.py, gestes reels). Compare OCTET PAR OCTET le
compositeur et le popover du sélecteur de modèle (bloc effort compris).
Sortie : docs/crap-2026-11/p4w-preuve-reglages.txt
"""
import json
from pathlib import Path

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
a = json.loads((DOCS / "p4w-reglages-avant.json").read_text(encoding="utf-8"))
b = json.loads((DOCS / "p4w-reglages-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-w — réglages du compositeur SERVI, AVANT / APRES "
          "(capture_p4w_reglages.py : , 1440x900)", ""]
ok = True
for cle, taille in (("compositeur", "compositeur_len"), ("popover", "popover_len")):
    identique = a[cle] == b[cle]
    ok &= identique
    lignes.append(f"  {cle:11s} : {a[taille]} / {b[taille]} caracteres — "
                  f"{'IDENTIQUE' if identique else 'DIFFERENT'}")
    if not identique:
        for i, (x, y) in enumerate(zip(a[cle], b[cle])):
            if x != y:
                lignes.append(f"    premier ecart a {i} : {x!r} / {y!r}")
                lignes.append("    avant : " + repr(a[cle][max(0, i - 90):i + 90]))
                lignes.append("    apres : " + repr(b[cle][max(0, i - 90):i + 90]))
                break

lignes.append("")
lignes.append("Marqueurs :")
for nom, d in (("avant", a), ("apres", b)):
    lignes.append(f"  {nom:5s} : {len(d['modeles'])} lignes de modele · effort {len(d['effort'])} "
                  f"marqueurs · erreurs console {d['erreurs']}")
lignes.append("")
lignes.append("VERDICT : " + ("COMPOSITEUR ET POPOVER IDENTIQUES OCTET PAR OCTET"
                              if ok else "ECART — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4w-preuve-reglages.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
