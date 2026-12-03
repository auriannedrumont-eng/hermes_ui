"""P4-t — preuve DOM : la carte moteur SERVIE avant/apres (JSON captures par
capture_p4t_moteur.py, gestes reels). Compare OCTET PAR OCTET la section
(#t-motor) et son entete (le bloc decoupe) ; releve les marqueurs d'etat.
Sortie : docs/crap-2026-11/p4t-preuve-dom.txt
"""
import json
import re
from pathlib import Path

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")
a = json.loads((DOCS / "p4t-moteur-avant.json").read_text(encoding="utf-8"))
b = json.loads((DOCS / "p4t-moteur-apres.json").read_text(encoding="utf-8"))

lignes = ["P4-t — carte moteur SERVIE, AVANT / APRES (capture_p4t_moteur.py, :81, 1440x900)", ""]
ok = True
for cle in ("section", "entete"):
    identique = a[cle] == b[cle]
    ok &= identique
    lignes.append(f"  {cle:8s} : {len(a[cle]):5d} / {len(b[cle]):5d} octets — "
                  f"{'IDENTIQUE' if identique else 'DIFFERENT'}")
    if not identique:
        for i, (x, y) in enumerate(zip(a[cle], b[cle])):
            if x != y:
                lignes.append(f"    premier ecart a {i} : {x!r} / {y!r}")
                break

lignes.append("")
lignes.append("Marqueurs releves (identiques des deux cotes) :")
for nom, html in (("avant", a["entete"]), ("apres", b["entete"])):
    lignes.append(
        f"  {nom:5s} : h2#t-motor {html.count('id=\"t-motor\"')} · pastille "
        f"{html.count('aria-hidden=\"true\"')} · <p fil> {html.count('class=\"fil ')} · "
        f"boutons {html.count('<button')} · cause connue "
        f"{int('Cause connue, lue dans le journal' in html)} · libelle "
        f"{re.search(r'</i>(Mise à jour disponible|À jour|Hermes ne répond plus|Hermes non détecté|Reconnexion en cours)</span>', html) is not None}"
    )
lignes.append("")
lignes.append(f"erreurs console : {a['erreurs']} / {b['erreurs']} — "
              f"[HERMES_OFFLINE] : {a['hermes_offline']} / {b['hermes_offline']}")
lignes.append(f"titre : {a['titre']}")
lignes.append("")
lignes.append("VERDICT : " + ("DOM SERVI IDENTIQUE OCTET PAR OCTET" if ok else "ECART — voir ci-dessus"))
print("\n".join(lignes))
(DOCS / "p4t-preuve-dom.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
raise SystemExit(0 if ok else 1)
