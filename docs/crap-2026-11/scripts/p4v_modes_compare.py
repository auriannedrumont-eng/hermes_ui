"""P4-v — preuve DOM : la section « Modes de chat » SERVIE avant/apres (JSON
captures par capture_p4v_modes.py, gestes reels). Compare OCTET PAR OCTET.
Sortie : docs/crap-2026-11/p4v-preuve-modes.txt
"""
import json
from pathlib import Path

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
a = json.loads((DOCS / "p4v-modes-avant.json").read_text(encoding="utf-8"))
b = json.loads((DOCS / "p4v-modes-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-v — section « Modes de chat » SERVIE, AVANT / APRES "
          "(capture_p4v_modes.py : Parametres > Modes de chat, 1440x900)", ""]
ok = a["section"] == b["section"]
lignes.append(f"  section : {a['longueur']} / {b['longueur']} caracteres — "
              f"{'IDENTIQUE' if ok else 'DIFFERENT'}")
if not ok:
    for i, (x, y) in enumerate(zip(a["section"], b["section"])):
        if x != y:
            lignes.append(f"    premier ecart a {i} : {x!r} / {y!r}")
            lignes.append("    avant : " + repr(a["section"][max(0, i - 80):i + 80]))
            lignes.append("    apres : " + repr(b["section"][max(0, i - 80):i + 80]))
            break
lignes.append("")
lignes.append("Marqueurs :")
for nom, d in (("avant", a), ("apres", b)):
    lignes.append(f"  {nom:5s} : textareas {d['zones']} · erreurs console {d['erreurs']} · "
                  f"titres releves {len(d['cartes'])}")
lignes.append("")
lignes.append("VERDICT : " + ("SECTION IDENTIQUE OCTET PAR OCTET" if ok else "ECART — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4v-preuve-modes.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
