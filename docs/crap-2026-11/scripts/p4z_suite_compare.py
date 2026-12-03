"""P4-z — comparaison des noms d'échecs de la suite autonome
(AVANT : worktree detache de HEAD decfbe4 ; APRES : arbre livre, pile arretee)."""
import re
from pathlib import Path

DOCS = Path(r"F:\hermes_web\docs\crap-2026-11")


def verdicts(chemin: Path):
    txt = chemin.read_bytes().decode("utf-8", "replace").replace("\r\n", "\n")
    ok, echec, skip = [], [], []
    for l in txt.split("\n"):
        m = re.match(r"^(OK|ÉCHEC|SKIP)\s+(\S+\.ts)\s", l)
        if m:
            nom = Path(m.group(2)).name
            {"OK": ok, "ÉCHEC": echec, "SKIP": skip}[m.group(1)].append(nom)
    fin = [l for l in txt.split("\n") if re.search(r"\d+/\d+ passé", l)]
    return ok, echec, skip, (fin[-1] if fin else "?")


a_ok, a_e, a_s, a_fin = verdicts(DOCS / "p4z-suite-avant.txt")
b_ok, b_e, b_s, b_fin = verdicts(DOCS / "p4z-suite-apres.txt")
print(f"AVANT (worktree HEAD decfbe4) : {a_fin.strip()} — {len(a_e)} échecs : {', '.join(sorted(a_e))}")
print(f"APRES (arbre livré)           : {b_fin.strip()} — {len(b_e)} échecs : {', '.join(sorted(b_e))}")
sa, sb = set(a_e), set(b_e)
print("SEULEMENT AVANT :", sorted(sa - sb))
print("SEULEMENT APRES :", sorted(sb - sa))
print("NOMS " + ("IDENTIQUES" if sa == sb else "DIFFÉRENTS"))
for nom in sorted(sa ^ sb):
    print(f"  AVANT {'ÉCHEC' if nom in sa else 'OK   '} / APRES {'ÉCHEC' if nom in sb else 'OK   '}  {nom}")
