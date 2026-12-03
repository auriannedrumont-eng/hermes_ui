"""P4-u — preuve DOM : le bandeau « un seul onglet » SERVI avant/apres (JSON
captures par capture_p4u_garde.py, deux onglets reels sur :81). Compare OCTET
PAR OCTET le bandeau a l'apparition et apres la fenetre de fermeture.
Sortie : docs/crap-2026-11/p4u-preuve-garde.txt
"""
import json
from pathlib import Path

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
a = json.loads((DOCS / "p4u-garde-avant.json").read_text(encoding="utf-8"))
b = json.loads((DOCS / "p4u-garde-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-u — bandeau « un seul onglet » SERVI, AVANT / APRES "
          "(capture_p4u_garde.py : deux onglets reels sur :81, 1440x900)", ""]
ok = True
for cle in ("premier", "second"):
    identique = a[cle] == b[cle]
    ok &= identique
    lignes.append(f"  {cle:7s} : {len(a[cle]):5d} / {len(b[cle]):5d} octets — "
                  f"{'IDENTIQUE' if identique else 'DIFFERENT'}")
    if not identique:
        for i, (x, y) in enumerate(zip(a[cle], b[cle])):
            if x != y:
                lignes.append(f"    premier ecart a {i} : {x!r} / {y!r}")
                break

lignes.append("")
lignes.append("Marqueurs :")
for nom, d in (("avant", a), ("apres", b)):
    lignes.append(f"  {nom:5s} : roles {d['role_principal']}/{d['role_doublon']} · "
                  f"boutons {d['boutons']} · refus affiche {d['refus_affiche']} · "
                  f"battement {'present' if d['battement'] else 'absent'} · "
                  f"erreurs console {d['erreurs']}")
lignes.append("")
lignes.append("VERDICT : " + ("BANDEAU IDENTIQUE OCTET PAR OCTET" if ok else "ECART — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4u-preuve-garde.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
