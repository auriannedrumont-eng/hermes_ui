"""P4-z — preuve VERBATIM : rejoue la transformation sur le HEAD decfbe4
(git show) et compare le resultat au fichier livre, OCTET PAR OCTET.
Sortie : docs/crap-2026-11/p4z-preuve-verbatim.txt
"""
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/hooks/use-system-prompts.ts"
COMMIT = "decfbe4"
SORTIE = RACINE / "docs/crap-2026-11/p4z-preuve-verbatim.txt"

sys.path.insert(0, str(Path(__file__).resolve().parent))
import p4z_system_prompts_feuilles as s  # noqa: E402

rel = FICHIER.relative_to(RACINE).as_posix()
head = subprocess.run(["git", "show", f"{COMMIT}:{rel}"], cwd=RACINE,
                      capture_output=True, check=True).stdout
avant = head.decode("utf-8").replace("\r\n", "\n")
attendu = s.transformer(avant)
attendu_b = (attendu.replace("\n", "\r\n") if s.CRLF else attendu).encode("utf-8")
livre = FICHIER.read_bytes()

lignes = [f"P4-z — preuve verbatim sur {COMMIT}", ""]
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
corps, _coupes = s.collecter(avant.split("\n"))
lignes.append("")
lignes.append("Corps deplaces (chacun present tel quel dans le fichier livre) :")
for nom in ("refresh", "save", "clear", "create", "update", "delete", "instructions"):
    bloc = "\n".join(corps[nom])
    present = (bloc + "\n") in final
    lignes.append(f"  {nom:13s} {len(corps[nom]):3d} lignes : {'VERBATIM' if present else 'ABSENT'}")
    ok = ok and present

lignes.append("")
lignes.append("Feuilles presentes dans le fichier livre :")
for nom in ("resoudreSauvegardePrompt", "resoudreRetraitPrompt", "resoudreCreationPreset",
            "resoudreMajPreset", "resoudreSuppressionPreset", "resoudreInstructions",
            "rafraichirBibliotheque"):
    present = f"function {nom}(" in final
    lignes.append(f"  {nom:26s} : {'OUI' if present else 'NON'}")
    ok = ok and present

SORTIE.write_text("\n".join(lignes) + "\n", encoding="utf-8")
print("\n".join(lignes))
raise SystemExit(0 if ok else 1)
