"""Preuve DOM P4-k — page Système (section[aria-label="Système"]) et sa carte application
(section[aria-labelledby="t-app"] — ce que SystemSection / SystemEnteteApp / SystemFilApp
rendent) : AVANT (build 146, ancien SystemSection) contre APRÈS (build P4-k), 3 états,
comparaison SEGMENT PAR SEGMENT (découpe entre '>' et '<').

Usage : python p4k_dom_compare.py <avant.json> <apres.json>
"""
import difflib
import json
import re
import sys


def segments(html: str):
    return re.split(r"(?<=>)(?=<)", html)


def texte(segs):
    t = " ".join(re.sub(r"<[^>]+>", " ", s) for s in segs)
    return re.sub(r"\s+", " ", t).strip()


def main() -> None:
    avant = json.load(open(sys.argv[1], encoding="utf-8"))
    apres = json.load(open(sys.argv[2], encoding="utf-8"))
    assert set(avant) == set(apres), (sorted(avant), sorted(apres))
    total_ecarts = 0
    for nom in sorted(apres):
        for cle in ("app", "page"):
            a, b = avant[nom][cle], apres[nom][cle]
            sa, sb = segments(a), segments(b)
            sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
            ecarts = [op for op in sm.get_opcodes() if op[0] != "equal"]
            identiques = sum(i2 - i1 for tag, i1, i2, _, _ in sm.get_opcodes() if tag == "equal")
            print(f"== {nom} / {cle} : {len(a)} -> {len(b)} car. ({len(b) - len(a):+d}) ; "
                  f"{len(sa)} -> {len(sb)} segments, {identiques} identiques, {len(ecarts)} écart(s)")
            for tag, i1, i2, j1, j2 in ecarts:
                total_ecarts += 1
                print(f"   {tag} : -{i2 - i1} / +{j2 - j1} segment(s) ; +{sum(len(s) for s in sb[j1:j2])} car. "
                      f"« {texte(sb[j1:j2])[:120]} »")
                if tag == "replace":
                    print(f"      (remplace : « {texte(sa[i1:i2])[:120]} »)")
    print(f"\nTOTAL écarts : {total_ecarts}")


if __name__ == "__main__":
    main()
