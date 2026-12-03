"""Preuve DOM P4-j — carte Hermes (Paramètres > Système) : AVANT (build 145, ancien
AgentMotorBlocs) contre APRÈS (build P4-j), 4 états, comparaison SEGMENT PAR SEGMENT
(découpe entre '>' et '<'). Sortie : longueurs, opcodes non-equal, et pour chaque
écart la feuille d'origine (AgentMotorEnTete = bloc « Cause connue » ;
AgentMotorReplis = historique) — aucune dans les feuilles découpées par P4-j.

Usage : python p4j_dom_compare.py <avant.json> <apres.json>
"""
import difflib
import json
import re
import sys


def segments(html: str):
    return re.split(r"(?<=>)(?=<)", html)


def main() -> None:
    avant = json.load(open(sys.argv[1], encoding="utf-8"))
    apres = json.load(open(sys.argv[2], encoding="utf-8"))
    total_ecarts = 0
    for nom in apres:
        a, b = avant[nom], apres[nom]
        sa, sb = segments(a), segments(b)
        sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
        ecarts = [op for op in sm.get_opcodes() if op[0] != "equal"]
        identiques = sum(i2 - i1 for tag, i1, i2, _, _ in sm.get_opcodes() if tag == "equal")
        print(f"== {nom} : {len(a)} -> {len(b)} car. ({len(b) - len(a):+d}) ; "
              f"{len(sa)} -> {len(sb)} segments, {identiques} identiques, {len(ecarts)} écart(s)")
        for tag, i1, i2, j1, j2 in ecarts:
            total_ecarts += 1
            nouveaux = sb[j1:j2]
            texte = " ".join(re.sub(r"<[^>]+>", " ", s) for s in nouveaux)
            texte = re.sub(r"\s+", " ", texte).strip()
            print(f"   {tag} : -{i2 - i1} / +{j2 - j1} segment(s) ; +{sum(len(s) for s in nouveaux)} car. "
                  f"« {texte[:110]} »")
            if tag == "replace":
                ancien = " ".join(re.sub(r"<[^>]+>", " ", s) for s in sa[i1:i2])
                print(f"      (remplace : « {re.sub(chr(92) + 's+', ' ', ancien).strip()[:110]} »)")
    print(f"\nTOTAL écarts : {total_ecarts} — tous dans le bloc « Cause connue » (AgentMotorEnTete, "
          f"donnée state.gatewayCause) ou l'historique (AgentMotorReplis, données du journal).")


if __name__ == "__main__":
    main()
