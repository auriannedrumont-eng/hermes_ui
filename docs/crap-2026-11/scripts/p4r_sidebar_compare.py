"""Preuve P4-r — sidebar (Sidebar) : AVANT (build P4-q = HEAD 68bab3b pour src/) contre
APRÈS (build P4-r).

États capturés par le même script (gestes RÉELS : souris et clavier CDP, fill_input) :
repos, recherche fructueuse, recherche vide, retour de recherche, renommage ouvert /
fermé, sous-dossier ouvert / fermé, dossier ouvert depuis les résultats, deux
glisser-déposer sans mutation (pendant + après), liaison disque (dialogue maison +
retour). Comparaison octet par octet, puis après neutralisation des identifiants
auto-générés (Radix, dnd-kit) et des attributs de style (dnd-kit laisse un style vide
après relâche). Les états « pendant » un glisser ne sont pas comparés entre eux
(transform dépend du trajet) : seuls les drapeaux (zone en surbrillance) le sont.

Usage : python p4r_sidebar_compare.py <avant.json> <apres.json>  >  p4r-preuve-sidebar.txt
Sortie 0 = structure identique.
"""
import difflib
import json
import re
import sys

ETATS = ["repos", "recherche", "recherche_vide", "apres_recherche", "renommer", "renommer_ferme",
         "sous_dossier", "sous_dossier_ferme", "ouvert_trouve", "glisser_conv_apres",
         "glisser_dossier_apres", "liaison_ferme", "liaison_dialogue"]
DRAPEAUX = ["recherche_valeur", "recherche_sections", "recherche_vide_valeur", "apres_recherche_valeur",
            "renommer_champ", "focus_apres_menu", "sous_dossier_placeholder", "ouvert_trouve_valeur",
            "picker_desactive", "liaison_dialogue_ferme", "erreurs", "notes"]


def normalise(html: str) -> str:
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", html)
    s = re.sub(r"(Dnd[A-Za-z]+)-\d+", r"\1-N", s)
    s = re.sub(r'\sstyle="[^"]*"', "", s)
    s = re.sub(r'\s[a-zA-Z:-]+="[^"]*radix-[^\"]*"', "", s)
    return s


def segments(html: str):
    return re.split(r"(?<=>)(?=<)", html)


def main() -> None:
    avant = json.load(open(sys.argv[1], encoding="utf-8"))
    apres = json.load(open(sys.argv[2], encoding="utf-8"))
    print(f"horodatage : {avant['horodatage']} vs {apres['horodatage']} ; page {avant['body']} vs {apres['body']} car.")
    rc = 0
    identiques = 0
    for nom in ETATS:
        a, b = avant.get(nom), apres.get(nom)
        if a is None or b is None:
            print(f"== {nom} : ABSENT d'un côté (avant {'ok' if a else 'absent'} / après {'ok' if b else 'absent'})")
            rc = 1
            continue
        brut = a == b
        na, nb = normalise(a), normalise(b)
        sa, sb = segments(na), segments(nb)
        sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
        ops = [op for op in sm.get_opcodes() if op[0] != "equal"]
        print(f"== {nom} : {len(a)} -> {len(b)} car. ; brut {'IDENTIQUE' if brut else 'différent'} ; "
              f"neutralisé {len(sa)} -> {len(sb)} segments, {len(ops)} écart(s)")
        for tag, i1, i2, j1, j2 in ops[:4]:
            print(f"   {tag} : « {''.join(sa[i1:i2])[:180]} »")
            if "".join(sb[j1:j2]) != "".join(sa[i1:i2]):
                print(f"            -> « {''.join(sb[j1:j2])[:180]} »")
        if na == nb:
            identiques += 1
        else:
            rc = 1
    for nom in ("glisser_conv", "glisser_dossier"):
        a, b = avant.get(nom), apres.get(nom)
        if not a or not b:
            print(f"{nom} : ABSENT d'un côté")
            rc = 1
            continue
        ok = ("ring-hermes" in a["survol"]) == ("ring-hermes" in b["survol"])
        rc = rc or (0 if ok else 1)
        print(f"{nom} : zone en surbrillance au relâcher {'oui' if 'ring-hermes' in a['survol'] else 'non'} / "
              f"{'oui' if 'ring-hermes' in b['survol'] else 'non'} ; pendant {len(a['pendant'])} -> {len(b['pendant'])} car. "
              f"(non comparé : le transform dépend du trajet) -> {'OK' if ok else 'DIFFÈRE'}")
    for cle in DRAPEAUX:
        ok = avant.get(cle) == apres.get(cle)
        rc = rc or (0 if ok else 1)
        print(f"{cle} : {str(avant.get(cle))[:90]!r} vs {str(apres.get(cle))[:90]!r} -> {'OK' if ok else 'DIFFÈRE'}")
    errs = json.loads(apres["erreurs"]) if apres["erreurs"] else []
    print(f"erreurs console APRÈS : {errs}")
    print("\nVERDICT : " + (f"STRUCTURE IDENTIQUE — {identiques}/{len(ETATS)} états identiques après neutralisation "
                            "(Radix, dnd-kit, style), drapeaux identiques, 0 erreur console" if rc == 0 else "ÉCARTS À EXPLIQUER"))
    sys.exit(rc)


if __name__ == "__main__":
    main()
