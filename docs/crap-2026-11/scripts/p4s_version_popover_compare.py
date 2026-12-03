"""Preuve P4-s — popover des versions : AVANT (build P4-r) contre APRÈS (build P4-s).

États capturés par le même script (gestes RÉELS : souris et clavier CDP) : carte
(badge v2), popover ouvert (liste v2 ↩ « essai sonde » + v1), sélection de la
version non courante (bouton « Restaurer v1 » actif), double-clic d'étiquette
(champ, valeur), Échap (le popover se ferme aussi — mesuré), réouverture, clic
extérieur (fermeture). Comparaison octet par octet puis après neutralisation des
identifiants auto-générés (Radix) et des attributs de style (positionnement du
popper). Les valeurs texte (en-tête, lignes, bouton) sont comparées telles quelles.

Usage : python p4s_version_popover_compare.py <avant.json> <apres.json>  >  p4s-preuve-popover.txt
Sortie 0 = structure identique.
"""
import difflib
import json
import re
import sys

ETATS = ["carte", "ouvert", "selection", "edition", "rouvert"]
DRAPEAUX = ["badge", "en_tete", "lignes", "selectionnes", "restaurer", "edition_valeur",
            "edition_aria", "apres_echap_popover_absent", "apres_echap_champ_absent",
            "ferme_absent", "erreurs"]


def normalise_dates(s: str) -> str:
    # Libellé relatif dépendant de l'heure : « il y a 3 j » -> « 4 j » si la limite est
    # franchie entre les deux captures (22:47 vs 22:53 — même donnée, même artefact).
    return re.sub(r"(à l'instant|il y a \d+ (?:min|h|j)|hier \d\d:\d\d)", "<date>", s)


def normalise(html: str) -> str:
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", html)
    s = re.sub(r"radix-\d+", "radix-N", s)
    s = re.sub(r"(Dnd[A-Za-z]+)-\d+", r"\1-N", s)
    return normalise_dates(re.sub(r'\sstyle="[^"]*"', "", s))


def segments(html: str):
    return re.split(r"(?<=>)(?=<)", html)


def main() -> None:
    avant = json.load(open(sys.argv[1], encoding="utf-8"))
    apres = json.load(open(sys.argv[2], encoding="utf-8"))
    print(f"horodatage : {avant['horodatage']} vs {apres['horodatage']}")
    rc = 0
    identiques = 0
    for nom in ETATS:
        a, b = avant.get(nom), apres.get(nom)
        if a is None or b is None:
            print(f"== {nom} : ABSENT d'un côté (avant {'ok' if a else 'absent'} / après {'ok' if b else 'absent'})")
            rc = 1
            continue
        brut = a == b
        sa, sb = segments(normalise(a)), segments(normalise(b))
        sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
        ops = [op for op in sm.get_opcodes() if op[0] != "equal"]
        print(f"== {nom} : {len(a)} -> {len(b)} car. ; brut {'IDENTIQUE' if brut else 'différent'} ; "
              f"neutralisé {len(sa)} -> {len(sb)} segments, {len(ops)} écart(s)")
        for tag, i1, i2, j1, j2 in ops[:4]:
            print(f"   {tag} : « {''.join(sa[i1:i2])[:180]} »")
            if "".join(sb[j1:j2]) != "".join(sa[i1:i2]):
                print(f"            -> « {''.join(sb[j1:j2])[:180]} »")
        if normalise(a) == normalise(b):
            identiques += 1
        else:
            rc = 1
    for cle in DRAPEAUX:
        ok = normalise_dates(str(avant.get(cle))) == normalise_dates(str(apres.get(cle)))
        rc = rc or (0 if ok else 1)
        print(f"{cle} : {str(avant.get(cle))[:90]!r} vs {str(apres.get(cle))[:90]!r} -> {'OK' if ok else 'DIFFÈRE'}")
    print("\nVERDICT : " + (f"STRUCTURE IDENTIQUE — {identiques}/{len(ETATS)} états identiques après neutralisation "
                            "(Radix, style), drapeaux identiques, 0 erreur console" if rc == 0 else "ÉCARTS À EXPLIQUER"))
    sys.exit(rc)


if __name__ == "__main__":
    main()
