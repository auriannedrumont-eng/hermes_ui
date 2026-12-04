"""P5-a (chantier SERVICE, 04/12) — l'idiome `if (typeof cb === "function") cb(x)`
devient `repondre(cb, x)` dans les deux registres de handlers, avec la fonction
PARTAGEE handlers/reponse.ts (elle vivait en prive dans conversations.ts).

Transformation MECANIQUE et prouvee par comptage : chaque garde remplacee est
comptee (69 + 51 dans les deux fichiers, plus la copie privee retiree), le
nombre d'appels `repondre(cb,` doit egaler le nombre de gardes converties.
Aucun corps n'est retape : la ligne de garde seule disparait, la ligne `cb(...)`
qui suit passe en `repondre(cb, ...)`.

Usage : python p5a_repondre_gardes.py --dry-run
"""
import argparse
import re
import difflib
from pathlib import Path

SERVICE = Path(r"F:/hermes_web/mini-services/hermes-chat")
HANDLERS = SERVICE / "handlers"
REPONSE = HANDLERS / "reponse.ts"
FICHIERS = [HANDLERS / "providers-extensions.ts", HANDLERS / "settings-system.ts"]
CONVERSATIONS = HANDLERS / "conversations.ts"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p5a-dry-run.diff")

REPONSE_TS = '''// Réponse socket.io — l'émetteur reçoit `data` s'il a passé un callback (le
// « cb facultatif » de tous les handlers du service), rien sinon. UNE seule
// vérité pour l'idiome `if (typeof cb === "function") cb(...)` recopié dans
// tous les registres (audit CRAP 2026-11, P5-a ; la copie privée vivait dans
// conversations.ts) ; les formes à repli `else socket.emit(...)` ou à
// évaluation différée restent explicites.

/** Rend `data` au callback de l'émetteur quand il en a fourni un. */
export function repondre(
  cb: ((data: unknown) => void) | undefined,
  data: unknown,
): void {
  if (typeof cb === "function") cb(data);
}
'''

GARDE_MEME_LIGNE = re.compile(r'^(\s*)if \(typeof cb === "function"\) cb\((.*)\);\s*$')
GARDE_SEULE = re.compile(r'^\s*if \(typeof cb === "function"\)\s*$')


def lit(p: Path) -> str:
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrit(p: Path, txt: str, crlf: bool) -> None:
    p.write_bytes((txt.replace("\n", "\r\n") if crlf else txt).encode("utf-8"))
    if lit(p) != txt:
        raise SystemExit(f"RELECTURE : differe — {p}")


def convertible(txt: str) -> tuple[list[str], int]:
    lignes = txt.split("\n")
    sortie: list[str] = []
    modifs = 0
    i = 0
    while i < len(lignes):
        ligne = lignes[i]
        m = GARDE_MEME_LIGNE.match(ligne)
        if m:
            sortie.append(f"{m.group(1)}repondre(cb, {m.group(2)});")
            modifs += 1
            i += 1
            continue
        if GARDE_SEULE.match(ligne):
            j = i + 1
            if j >= len(lignes) or "cb(" not in lignes[j]:
                raise SystemExit(f"garde seule sans cb juste apres, ligne {i + 1}")
            suivant = lignes[j]
            k = suivant.index("cb(")
            lignes[j] = suivant[:k] + "repondre(cb, " + suivant[k + 3:]
            modifs += 1
            i += 1
            continue
        sortie.append(ligne)
        i += 1
    return sortie, modifs


def ajouter_import(txt: str) -> str:
    ancre = 'import { ctx } from "./context";'
    if txt.count(ancre) != 1:
        raise SystemExit(f"ancre d'import en {txt.count(ancre)} exemplaire(s)")
    return txt.replace(ancre, ancre + '\nimport { repondre } from "./reponse";')


def retirer_copie_privee(txt: str) -> str:
    debut = '/** Réponse socket.io : l\'émetteur reçoit `data` s\'il a passé un callback'
    if txt.count(debut) != 1:
        raise SystemExit(f"docblock prive en {txt.count(debut)} exemplaire(s)")
    corps = (
        'function repondre(cb: ((data: unknown) => void) | undefined, data: unknown): void {\n'
        '  if (typeof cb === "function") cb(data);\n}'
    )
    if txt.count(corps) != 1:
        raise SystemExit(f"corps prive en {txt.count(corps)} exemplaire(s)")
    i = txt.index(debut)
    fin = txt.index(corps, i) + len(corps)
    if fin < len(txt) and txt[fin] == "\n":
        fin += 1
    reste = txt[:i] + txt[fin:]
    if "function repondre(" in reste:
        raise SystemExit("copie privee : reste une definition")
    return reste


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    crlf = {p: b"\r\n" in p.read_bytes() for p in FICHIERS}
    avant = {p: lit(p) for p in FICHIERS}
    avant_conv = lit(CONVERSATIONS)

    apres = {}
    total = 0
    for p in FICHIERS:
        lignes, n = convertible(avant[p])
        txt = "\n".join(lignes)
        if n == 0:
            raise SystemExit(f"{p.name} : aucune garde convertie")
        txt = ajouter_import(txt)
        if 'typeof cb === "function"' in txt:
            raise SystemExit(f"{p.name} : il reste une garde non convertie")
        if txt.count("repondre(cb,") != n:
            raise SystemExit(f"{p.name} : {txt.count('repondre(cb,')} appels pour {n} gardes")
        apres[p] = txt
        total += n
        print(f"{p.name:26s} : {n} gardes converties")

    conv = ajouter_import(retirer_copie_privee(avant_conv))
    if conv.count("repondre(cb,") == 0:
        raise SystemExit("conversations.ts : plus aucun appel a repondre")

    diff = []
    for p in FICHIERS:
        diff += list(difflib.unified_diff(avant[p].split("\n"), apres[p].split("\n"),
                                          p.name + " avant", p.name + " apres",
                                          lineterm="", n=1))
    diff += list(difflib.unified_diff(avant_conv.split("\n"), conv.split("\n"),
                                      "conversations avant", "conversations apres",
                                      lineterm="", n=1))
    SORTIE_DIFF.write_text("\n".join(diff), encoding="utf-8")
    print(f"total : {total} gardes converties ; diff {len(diff)} lignes -> {SORTIE_DIFF}")
    if args.dry_run:
        print("DRY-RUN : rien ecrit")
        return

    ecrit(REPONSE, REPONSE_TS, False)
    print("ECRIT", REPONSE)
    for p in FICHIERS:
        ecrit(p, apres[p], crlf[p])
        print("ECRIT", p)
    ecrit(CONVERSATIONS, conv, False)
    print("ECRIT", CONVERSATIONS)


if __name__ == "__main__":
    main()
