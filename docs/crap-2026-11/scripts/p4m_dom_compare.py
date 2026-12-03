"""Preuve DOM P4-m — page Stockage (section[aria-label="Stockage des documents générés"])
et le dialogue Paramètres qui la contient ([role="dialog"]) : AVANT (build f5de2ac,
ancien StorageSection) contre APRÈS (build P4-m), 7 états, comparaison SEGMENT PAR
SEGMENT (découpe entre '>' et '<') PUIS octet pour octet.

Usage : python p4m_dom_compare.py <avant.json> <apres.json>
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
    identiques_octet = 0
    for nom in sorted(apres):
        for cle in ("app", "page"):
            a, b = avant[nom][cle], apres[nom][cle]
            sa, sb = segments(a), segments(b)
            sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
            ecarts = [op for op in sm.get_opcodes() if op[0] != "equal"]
            identiques = sum(i2 - i1 for tag, i1, i2, _, _ in sm.get_opcodes() if tag == "equal")
            octet = "IDENTIQUE octet pour octet" if a == b else "DIFFÈRE"
            if a == b:
                identiques_octet += 1
            print(f"== {nom} / {cle} : {len(a)} -> {len(b)} car. ({len(b) - len(a):+d}) ; "
                  f"{len(sa)} -> {len(sb)} segments, {identiques} identiques, {len(ecarts)} écart(s) ; {octet}")
            for tag, i1, i2, j1, j2 in ecarts:
                total_ecarts += 1
                print(f"   {tag} : -{i2 - i1} / +{j2 - j1} segment(s) ; +{sum(len(s) for s in sb[j1:j2])} car. "
                      f"« {texte(sb[j1:j2])[:120]} »")
                if tag == "replace":
                    print(f"      (remplace : « {texte(sa[i1:i2])[:120]} »)")
    print(f"\nTOTAL écarts : {total_ecarts} ; captures identiques octet pour octet : "
          f"{identiques_octet}/{2 * len(apres)}")
    sys.exit(0 if total_ecarts == 0 and identiques_octet == 2 * len(apres) else 1)


if __name__ == "__main__":
    main()
