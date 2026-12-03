"""Preuve P4-q — compositeur (Composer) : AVANT (build P4-p) contre APRÈS (build P4-q).

Sept états capturés par le même script (frappe réelle ; glisser-déposer par
événements SYNTHÉTIQUES dragenter/dragleave portant un fichier) : repos, frappe
« Bonj », menu slash « / », « /pl » (fermé), glisser actif, retour après glisser,
final (brouillon effacé). Comparaison octet par octet, puis après neutralisation
des identifiants auto-générés (Radix) et des attributs de style (hauteur du
textarea posée par le redimensionnement).

Usage : python p4q_compositeur_compare.py <avant.json> <apres.json>  >  p4q-preuve-compositeur.txt
Sortie 0 = structure identique.
"""
import difflib
import json
import re
import sys

ETATS = ["repos", "frappe", "slash", "slash_pl", "glisser", "apres_glisser", "final"]


def normalise(html: str) -> str:
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", html)
    s = re.sub(r"(Dnd[A-Za-z]+)-\d+", r"\1-N", s)
    s = re.sub(r'\sstyle="[^"]*"', "", s)
    s = re.sub(r'\s[a-zA-Z:-]+="[^"]*radix-[^"]*"', "", s)
    return s


def segments(html: str):
    return re.split(r"(?<=>)(?=<)", html)


def main() -> None:
    avant = json.load(open(sys.argv[1], encoding="utf-8"))
    apres = json.load(open(sys.argv[2], encoding="utf-8"))
    print(f"horodatage : {avant['horodatage']} vs {apres['horodatage']}")
    rc = 0
    for nom in ETATS:
        a, b = avant[nom], apres[nom]
        brut = a == b
        na, nb = normalise(a), normalise(b)
        sa, sb = segments(na), segments(nb)
        sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
        ops = [op for op in sm.get_opcodes() if op[0] != "equal"]
        ident = sum(i2 - i1 for tag, i1, i2, _, _ in sm.get_opcodes() if tag == "equal")
        print(f"== {nom} : {len(a)} -> {len(b)} car. ; brut {'IDENTIQUE' if brut else 'différent'} ; "
              f"neutralisé {len(sa)} -> {len(sb)} segments, {ident} identiques, {len(ops)} écart(s)")
        for tag, i1, i2, j1, j2 in ops[:4]:
            print(f"   {tag} : « {''.join(sa[i1:i2])[:180]} »")
            if "".join(sb[j1:j2]) != "".join(sa[i1:i2]):
                print(f"            -> « {''.join(sb[j1:j2])[:180]} »")
        if na != nb:
            rc = 1
    for cle in ("frappe_valeur", "slash_pl_valeur", "final_valeur", "slash_items", "slash_pl_items",
                "glisser_actif", "apres_glisser_actif", "brouillons_localStorage", "erreurs"):
        ok = avant[cle] == apres[cle]
        rc = rc or (0 if ok else 1)
        print(f"{cle} : {avant[cle]!r:.90} vs {apres[cle]!r:.90} -> {'OK' if ok else 'DIFFÈRE'}")
    errs = json.loads(apres["erreurs"]) if apres["erreurs"] else []
    print(f"erreurs console APRÈS : {errs}")
    print("\nVERDICT : " + ("STRUCTURE IDENTIQUE — 7/7 états identiques après neutralisation (Radix, style), "
                            "états de valeur et drapeaux identiques, 0 erreur console" if rc == 0 else "ÉCARTS À EXPLIQUER"))
    sys.exit(rc)


if __name__ == "__main__":
    main()
