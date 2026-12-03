"""P4-t — preuve VERBATIM : rejoue la transformation sur le HEAD ae7d69d
(git show) et compare le resultat au fichier livre, OCTET PAR OCTET.
Sortie : docs/crap-2026-11/p4t-preuve-verbatim.txt
"""
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/agent-motor-card.tsx"
COMMIT = "ae7d69d"
SORTIE = RACINE / "docs/crap-2026-11/p4t-preuve-verbatim.txt"

sys.path.insert(0, str(Path(__file__).resolve().parent))
import p4t_motor_entete_feuilles as s  # noqa: E402

rel = FICHIER.relative_to(RACINE).as_posix()
head = subprocess.run(["git", "show", f"{COMMIT}:{rel}"], cwd=RACINE,
                      capture_output=True, check=True).stdout
avant = head.decode("utf-8").replace("\r\n", "\n")
attendu = s.transformer(avant)
attendu_b = (attendu.replace("\n", "\r\n") if s.CRLF else attendu).encode("utf-8")
livre = FICHIER.read_bytes()

lignes = [f"P4-t — preuve verbatim sur {COMMIT}", ""]
lignes.append(f"source HEAD : {len(head)} octets, {avant.count(chr(10))} lignes")
lignes.append(f"attendu     : {len(attendu_b)} octets (rejeu du transformer)")
lignes.append(f"livre       : {len(livre)} octets")
ok = attendu_b == livre
lignes.append(f"IDENTIQUE OCTET PAR OCTET : {'OUI' if ok else 'NON'}")
if not ok:
    for i, (a, b) in enumerate(zip(attendu_b, livre)):
        if a != b:
            lignes.append(f"premier ecart a l'octet {i} : attendu {a!r} livre {b!r}")
            lignes.append(repr(attendu_b[max(0, i - 120):i + 120]))
            lignes.append(repr(livre[max(0, i - 120):i + 120]))
            break
    else:
        lignes.append("prefixe identique : l'un est plus long que l'autre")

# Chaque corps decoupe doit se retrouver tel quel dans le fichier livre.
final = livre.decode("utf-8").replace("\r\n", "\n")
lignes.append("")
lignes.append("Tranches verbatim (corps d'origine) presentes telles quelles dans le livre :")
lignes_avant = avant.split("\n")
total = 0
for nom, a, b, _d, _f in s.TRANCHES:
    bloc = list(lignes_avant[a:b])
    if nom in ("tone", "etat"):
        # la premiere ligne (declaration) devient `return (` et le `;` final
        # devient `);` : la preuve porte sur l'EXPRESSION, verbatim.
        bloc = bloc[2:] if nom == "tone" else bloc[1:]
        bloc[-1] = bloc[-1][:-1] if bloc[-1].endswith(";") else bloc[-1]
    corps = "".join(l + "\n" for l in bloc)
    present = corps in final
    total += 1
    lignes.append(f"  {nom:8s} lignes {a + 1}-{b:4d} : {'OK' if present else 'ABSENT'}")
    if not present:
        ok = False
lignes.append(f"  -> {total} tranches")

SORTIE.write_text("\n".join(lignes) + "\n", encoding="utf-8")
print("\n".join(lignes))
raise SystemExit(0 if ok else 1)
