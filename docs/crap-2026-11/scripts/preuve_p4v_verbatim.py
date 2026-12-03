"""P4-v — preuve VERBATIM : rejoue la transformation sur le HEAD 5511190
(git show) et compare le resultat au fichier livre, OCTET PAR OCTET.
Sortie : docs/crap-2026-11/p4v-preuve-verbatim.txt
"""
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/modes-section.tsx"
COMMIT = "5511190"
SORTIE = RACINE / "docs/crap-2026-11/p4v-preuve-verbatim.txt"

sys.path.insert(0, str(Path(__file__).resolve().parent))
import p4v_modes_section_feuilles as s  # noqa: E402

rel = FICHIER.relative_to(RACINE).as_posix()
head = subprocess.run(["git", "show", f"{COMMIT}:{rel}"], cwd=RACINE,
                      capture_output=True, check=True).stdout
avant = head.decode("utf-8").replace("\r\n", "\n")
attendu = s.transformer(avant)
attendu_b = (attendu.replace("\n", "\r\n") if s.CRLF else attendu).encode("utf-8")
livre = FICHIER.read_bytes()

lignes = [f"P4-v — preuve verbatim sur {COMMIT}", ""]
lignes.append(f"source HEAD : {len(head)} octets, {avant.count(chr(10))} lignes")
lignes.append(f"attendu     : {len(attendu_b)} octets (rejeu du transformer)")
lignes.append(f"livre       : {len(livre)} octets")
ok = attendu_b == livre
lignes.append(f"IDENTIQUE OCTET PAR OCTET : {'OUI' if ok else 'NON'}")
if not ok:
    for i, (a, b) in enumerate(zip(attendu_b, livre)):
        if a != b:
            lignes.append(f"premier ecart a l'octet {i} : {a!r} / {b!r}")
            break

final = livre.decode("utf-8").replace("\r\n", "\n")
lignes_avant = avant.split("\n")
lignes.append("")
lignes.append("Tranches (verification par corps) :")
for nom, a, b, _d, _f in s.TRANCHES:
    bloc = list(lignes_avant[a - 1:b])
    txt = "\n".join(bloc)
    if s.REPRISES.get(nom):
        applique = s.appliquer(nom, bloc)
        present = applique in final
        lignes.append(f"  {nom:10s} lignes {a:4d}-{b:4d} : repris ({len(s.REPRISES[nom])}) — "
                      f"{'present' if present else 'ABSENT'}")
        ok = ok and present
    else:
        corps = txt + "\n"
        present = corps in final
        lignes.append(f"  {nom:10s} lignes {a:4d}-{b:4d} : {'OK' if present else 'ABSENT'}")
        ok = ok and present
lignes.append(f"  -> {len(s.TRANCHES)} tranches")
lignes.append("")
lignes.append("Reprises de code (chacune attestee a l'execution, compte = 1) :")
for nom, reprises in s.REPRISES.items():
    for avant_txt, apres_txt in reprises:
        lignes.append(f"  {nom:10s} {avant_txt.strip()[:60]!r} -> {apres_txt.strip()[:40]!r}")
lignes.append("")
lignes.append("Corps reassembles dans l'orchestrateur (verifies presents) :")
for nom in s.CORPS_ORCH:
    corps = "\n".join(lignes_avant[s.TRANCHES[[t[0] for t in s.TRANCHES].index(nom)][1] - 1:
                                 s.TRANCHES[[t[0] for t in s.TRANCHES].index(nom)][2]]) + "\n"
    present = corps in final
    lignes.append(f"  {nom:14s} : {'OK' if present else 'ABSENT'}")
    ok = ok and present

SORTIE.write_text("\n".join(lignes) + "\n", encoding="utf-8")
print("\n".join(lignes))
raise SystemExit(0 if ok else 1)
