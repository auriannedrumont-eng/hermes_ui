"""P4-z — preuve VERBATIM du panneau : rejoue la transformation sur le HEAD
decfbe4 (git show) et compare le resultat au fichier livre, OCTET PAR OCTET.
Sortie : docs/crap-2026-11/p4z-panneau-preuve-verbatim.txt
"""
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/system-prompt-panel.tsx"
COMMIT = "decfbe4"
SORTIE = RACINE / "docs/crap-2026-11/p4z-panneau-preuve-verbatim.txt"

sys.path.insert(0, str(Path(__file__).resolve().parent))
import p4z_system_prompt_panel_feuilles as s  # noqa: E402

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
avant_l = avant.split("\n")
lignes.append("")
lignes.append("Blocs deplaces (chacun present tel quel dans le fichier livre) :")
for nom, debut, fin, attendu_n, depuis in s.BLOCS:
    i, j = s.localiser(avant_l, nom, debut, fin, attendu_n, depuis)
    bloc = "\n".join(s.repriser(nom, avant_l[i:j + 1]))
    present = (bloc + "\n") in final
    reprises = len(s.REPRISES.get(nom, []))
    lignes.append(f"  {nom:16s} lignes {i + 1:3d}-{j + 1:3d} ({attendu_n:2d}) : "
                  f"{'VERBATIM' if present else 'ABSENT'}"
                  f"{'' if not reprises else f' — {reprises} reprise(s)'}")
    ok = ok and present

lignes.append("")
lignes.append("Reprises (renommage des references sorties de portee, compte = 1) :")
for nom, reprises in s.REPRISES.items():
    for avant_txt, apres_txt in reprises:
        lignes.append(f"  {nom:9s} {avant_txt.strip().splitlines()[0][:56]!r} ->"
                      f" {apres_txt.strip().splitlines()[0][:56]!r}")

lignes.append("")
lignes.append("Feuilles presentes dans le fichier livre :")
for nom in ("usePromptBrouillon", "usePromptActes", "classeCompteur", "EntetePanneau",
            "PresetsBibliotheque", "ZoneEdition", "BlocNouveauPreset", "PiedPanneau"):
    present = f"function {nom}(" in final
    lignes.append(f"  {nom:22s} : {'OUI' if present else 'NON'}")
    ok = ok and present

SORTIE.write_text("\n".join(lignes) + "\n", encoding="utf-8")
print("\n".join(lignes))
raise SystemExit(0 if ok else 1)
