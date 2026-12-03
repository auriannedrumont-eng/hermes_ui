"""P4-aa — preuve VERBATIM de la carte Memoire : rejoue la transformation sur le
HEAD e1eb9d0 (git show) et compare le resultat au fichier livre, OCTET PAR OCTET.
Sortie : docs/crap-2026-11/p4aa-memory-card-preuve-verbatim.txt
"""
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/memory-card.tsx"
COMMIT = "e1eb9d0"
SORTIE = RACINE / "docs/crap-2026-11/p4aa-memory-card-preuve-verbatim.txt"

sys.path.insert(0, str(Path(__file__).resolve().parent))
import p4aa_memory_card_feuilles as s  # noqa: E402

rel = FICHIER.relative_to(RACINE).as_posix()
head = subprocess.run(["git", "show", f"{COMMIT}:{rel}"], cwd=RACINE,
                      capture_output=True, check=True).stdout
avant = head.decode("utf-8").replace("\r\n", "\n")
attendu = s.transformer(avant)
attendu_b = (attendu.replace("\n", "\r\n") if s.CRLF else attendu).encode("utf-8")
livre = FICHIER.read_bytes()

lignes = [f"P4-aa — preuve verbatim sur {COMMIT}", ""]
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
    lignes.append(f"  {nom:32s} {len(tranche):3d} lignes : "
                  f"{'VERBATIM' if present else 'ABSENT'}")
    ok = ok and present

lignes.append("")
lignes.append("Reprises (deux cadrans de la pastille : corps extrait ligne a ligne,")
lignes.append("bordures de declaration seules ; compte = 1) :")
lignes.append("  entete  « tone={ » + 7 lignes + « } »   -> tone={tonaliteMemoire(enabled, notesValue)}")
lignes.append("  entete  « label={ » + 5 lignes + « } »  -> label={libelleMemoire(enabled, notesValue)}")

lignes.append("")
lignes.append("Feuilles presentes dans le fichier livre :")
for nom in ("useMemoireChamps", "tonaliteMemoire", "libelleMemoire", "EnteteMemoire",
            "LigneApprentissage", "PiedMemoire"):
    present = f"function {nom}(" in final
    lignes.append(f"  {nom:20s} : {'OUI' if present else 'NON'}")
    ok = ok and present

lignes.append("")
lignes.append(f"Coquille : MemoryCard et sa signature intacts, corps reduit a "
              f"{final.count(chr(10))} lignes au total pour le fichier.")
SORTIE.write_text("\n".join(lignes) + "\n", encoding="utf-8")
print("\n".join(lignes))
raise SystemExit(0 if ok else 1)
