"""P4-ab — preuve VERBATIM de la carte artefact : rejoue la transformation sur le
HEAD 736a7a1 (git show) et compare le resultat au fichier livre, OCTET PAR OCTET.
Sortie : docs/crap-2026-11/p4ab-artifact-card-preuve-verbatim.txt
"""
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/artifact-card.tsx"
COMMIT = "736a7a1"
SORTIE = RACINE / "docs/crap-2026-11/p4ab-artifact-card-preuve-verbatim.txt"

sys.path.insert(0, str(Path(__file__).resolve().parent))
import p4ab_artifact_card_feuilles as s  # noqa: E402

rel = FICHIER.relative_to(RACINE).as_posix()
head = subprocess.run(["git", "show", f"{COMMIT}:{rel}"], cwd=RACINE,
                      capture_output=True, check=True).stdout
avant = head.decode("utf-8").replace("\r\n", "\n")
attendu = s.transformer(avant)
attendu_b = (attendu.replace("\n", "\r\n") if s.CRLF else attendu).encode("utf-8")
livre = FICHIER.read_bytes()

lignes = [f"P4-ab — preuve verbatim sur {COMMIT}", ""]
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
lignes.append("Tranches presentes TELLES QUELLES dans le fichier livre :")
for nom, tranche in s.corps_verbatim(avant_l):
    bloc = "\n".join(tranche)
    present = (bloc + "\n") in final
    lignes.append(f"  {nom:40s} {len(tranche):3d} lignes : "
                  f"{'VERBATIM' if present else 'ABSENT'}")
    ok = ok and present

lignes.append("")
lignes.append("Reprises (deux sous-blocs remplaces DANS l'en-tete, bornes")
lignes.append("textuelles, compte = 1 chacun) :")
lignes.append("  entete  <span class=« mt-0.5 … »> (119-147) -> <StatutArtefact … />")
lignes.append("  entete  <div class=« flex shrink-0 … »> (165-203) -> <ActionsArtefact … />")

lignes.append("")
lignes.append("Feuilles presentes dans le fichier livre :")
for nom in ("EnTeteArtefact", "StatutArtefact", "ActionsArtefact", "ZoneApercu"):
    present = f"function {nom}(" in final
    lignes.append(f"  {nom:18s} : {'OUI' if present else 'NON'}")
    ok = ok and present

lignes.append("")
lignes.append(f"Fichier livre : {final.count(chr(10))} lignes "
              f"({final.count(chr(10)) - avant.count(chr(10)):+d} par rapport au HEAD).")
SORTIE.write_text("\n".join(lignes) + "\n", encoding="utf-8")
print("\n".join(lignes))
raise SystemExit(0 if ok else 1)
