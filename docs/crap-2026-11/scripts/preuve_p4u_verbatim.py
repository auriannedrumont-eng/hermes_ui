"""P4-u — preuve VERBATIM : rejoue la transformation sur le HEAD e1ceaf1
(git show) et compare le resultat au fichier livre, OCTET PAR OCTET.
Sortie : docs/crap-2026-11/p4u-preuve-verbatim.txt
"""
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/single-tab-guard.tsx"
COMMIT = "e1ceaf1"
SORTIE = RACINE / "docs/crap-2026-11/p4u-preuve-verbatim.txt"

sys.path.insert(0, str(Path(__file__).resolve().parent))
import p4u_single_tab_guard_feuilles as s  # noqa: E402

rel = FICHIER.relative_to(RACINE).as_posix()
head = subprocess.run(["git", "show", f"{COMMIT}:{rel}"], cwd=RACINE,
                      capture_output=True, check=True).stdout
avant = head.decode("utf-8").replace("\r\n", "\n")
attendu = s.transformer(avant)
attendu_b = (attendu.replace("\n", "\r\n") if s.CRLF else attendu).encode("utf-8")
livre = FICHIER.read_bytes()

lignes = [f"P4-u — preuve verbatim sur {COMMIT}", ""]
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

# Les corps d'origine se retrouvent dans le livre : verbatim pour claim/standBy/
# reload/cleanup/jsx, et apres les reprises listees pour les autres.
final = livre.decode("utf-8").replace("\r\n", "\n")
lignes_avant = avant.split("\n")
lignes.append("")
lignes.append("Tranches (verification par corps) :")
total = 0
for nom, a, b, _d, _f in s.TRANCHES:
    bloc = list(lignes_avant[a - 1:b])
    if nom in s.SANS_ENVELOPPE:
        bloc = bloc[1:-1]
    corps = "".join(l + "\n" for l in bloc)
    if s.REPRISES.get(nom):
        etat = "repris (voir script)"
    else:
        etat = "OK" if corps in final else "ABSENT"
        ok = ok and corps in final
    total += 1
    lignes.append(f"  {nom:10s} lignes {a:3d}-{b:3d} : {etat}")
lignes.append(f"  -> {total} tranches")
lignes.append("")
lignes.append("Reprises de nom (chacune attestee a l'execution, compte = 1) :")
for nom, reprises in s.REPRISES.items():
    for avant_txt, apres_txt in reprises:
        lignes.append(f"  {nom:10s} {avant_txt.strip()[:70]!r} -> {apres_txt.strip()[:70]!r}")

SORTIE.write_text("\n".join(lignes) + "\n", encoding="utf-8")
print("\n".join(lignes))
raise SystemExit(0 if ok else 1)
