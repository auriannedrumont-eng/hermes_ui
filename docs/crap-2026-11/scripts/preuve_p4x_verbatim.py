"""P4-x — preuve VERBATIM : rejoue la transformation sur le HEAD 62335e3
(git show) et compare le resultat au fichier livre, OCTET PAR OCTET.
Sortie : docs/crap-2026-11/p4x-preuve-verbatim.txt
"""
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/composer.tsx"
COMMIT = "62335e3"
SORTIE = RACINE / "docs/crap-2026-11/p4x-preuve-verbatim.txt"

sys.path.insert(0, str(Path(__file__).resolve().parent))
import p4x_composer_saisie_feuilles as s  # noqa: E402

rel = FICHIER.relative_to(RACINE).as_posix()
head = subprocess.run(["git", "show", f"{COMMIT}:{rel}"], cwd=RACINE,
                      capture_output=True, check=True).stdout
avant = head.decode("utf-8").replace("\r\n", "\n")
attendu = s.transformer(avant)
attendu_b = (attendu.replace("\n", "\r\n") if s.CRLF else attendu).encode("utf-8")
livre = FICHIER.read_bytes()

lignes = [f"P4-x — preuve verbatim sur {COMMIT}", ""]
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
    corps = "\n".join(lignes_avant[a - 1:b]) + "\n"
    present = corps in final
    lignes.append(f"  {nom:11s} lignes {a:3d}-{b:3d} : {'OK' if present else 'ABSENT'}")
    ok = ok and present
a, b, d, f = s.TEXTE_HAUT
haut = "\n".join(lignes_avant[a - 1:b]) + "\n"
a2, b2, d2, f2 = s.TEXTE_BAS
bas = "\n".join(lignes_avant[a2 - 1:b2]) + "\n"
for nom, bloc in (("texte_haut", haut), ("texte_bas", bas)):
    present = bloc in final
    lignes.append(f"  {nom:11s} lignes : {'OK' if present else 'ABSENT'}")
    ok = ok and present
lignes.append("  les trois gestionnaires du textarea sont devenus des appels "
              "(toucheSaisie / collerFichiers / texteInvite) : voir le script")

SORTIE.write_text("\n".join(lignes) + "\n", encoding="utf-8")
print("\n".join(lignes))
raise SystemExit(0 if ok else 1)
