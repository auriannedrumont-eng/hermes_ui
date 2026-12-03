"""Preuve P4-n — deux tours réels (AVANT / APRÈS) de la page de chat, capturés
pendant le vol : comparaison des SQUELETTES (balises + attributs, textes
retirés), des libellés de phase, des erreurs console et des bulles.

Les écarts BRUTS sont imprimés pour lecture ; le VERDICT ne dépend que de la
comparaison après neutralisation des identifiants auto-générés (Radix
`radix-_r_1c_`, glisser-déposer `DndDescribedBy-0`), qui changent selon
l'ordre de montage de la session, et des erreurs console.

Usage : python p4n_tour_compare.py <avant.json> <apres.json>  >  p4n-preuve-tour.txt
Sortie 0 = structure identique (les textes de réponse sont des données).
"""
import difflib
import json
import re
import sys


def squelette(html: str) -> str:
    s = re.sub(r">[^<]+<", "><", html)  # textes retirés
    s = re.sub(r'\s(id|style)="[^"]*"', "", s)
    s = re.sub(r'\s[a-zA-Z:-]+="[^"]*radix-[^"]*"', "", s)
    return s


def normalise(html: str) -> str:
    """Squelette + numéros auto-générés neutralisés (Radix, dnd-kit)."""
    s = squelette(html)
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", s)
    s = re.sub(r"(Dnd[A-Za-z]+)-\d+", r"\1-N", s)
    # Poignée de redimensionnement de la barre latérale (react-resizable-panels,
    # identifiant React useId : _r_u_ / _R_gqaudb_ selon le montage).
    s = re.sub(r'data-panel-resize-handle-id="[^"]*"', 'data-panel-resize-handle-id="N"', s)
    return s


def segments(html: str):
    return re.split(r"(?<=>)(?=<)", html)


def montrer_ecarts(nom: str, a: str, b: str, max_aff: int = 4) -> int:
    sa, sb = segments(a), segments(b)
    sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
    ops = [op for op in sm.get_opcodes() if op[0] != "equal"]
    ident = sum(i2 - i1 for tag, i1, i2, _, _ in sm.get_opcodes() if tag == "equal")
    print(f"== {nom} : {len(a)} -> {len(b)} car. ; {len(sa)} -> {len(sb)} segments, "
          f"{ident} identiques, {len(ops)} écart(s)")
    for tag, i1, i2, j1, j2 in ops[:max_aff]:
        xa, xb = "".join(sa[i1:i2]), "".join(sb[j1:j2])
        print(f"   {tag} : « {xa[:220]} »")
        if xb != xa:
            print(f"            -> « {xb[:220]} »")
    if len(ops) > max_aff:
        print(f"   ... et {len(ops) - max_aff} autres écarts de même nature")
    return len(ops)


def texte(html: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html)).strip()


def main() -> None:
    avant = json.load(open(sys.argv[1], encoding="utf-8"))
    apres = json.load(open(sys.argv[2], encoding="utf-8"))
    for cle in ("horodatage", "duree_ms"):
        print(f"{cle} : {avant[cle]} vs {apres[cle]}")
    for nom, d in (("AVANT", avant), ("APRÈS", apres)):
        print(f"phases {nom} : " + " | ".join(
            f"{f['t']} ms attente={f['attente']} flux={f['flux']} arret={f['arret']} bulles={f['bulles']}" for f in d['frames']))

    # 1-3. Écarts bruts, pour lecture.
    print("\n== Écarts bruts (lecture) ==")
    montrer_ecarts("repos", avant['repos_squelette'], apres['repos_squelette'])
    print(f"   page {avant['repos_longueur']} -> {apres['repos_longueur']} car. ; "
          f"lignes de la barre latérale {avant['repos']['lignes']} -> {apres['repos']['lignes']}")

    def classes(d):
        fin = [k for k, v in d['squelettes'].items() if "fin" in v]
        vol = [k for k in d['squelettes'] if k not in fin]
        return vol, fin

    (va, fa), (vb, fb) = classes(avant), classes(apres)
    print(f"squelettes distincts pendant le tour : en vol {len(va)} / {len(vb)}, fin {len(fa)} / {len(fb)}")
    for x in va:
        for y in vb:
            montrer_ecarts("EN VOL", x, y)
    for x in fa:
        for y in fb:
            montrer_ecarts("FIN", x, y)
    print(f"bulle utilisateur : « {texte(avant['bulle_utilisateur'])[:120]} »")
    montrer_ecarts("BULLE ASSISTANT (brute)", avant['bulle_assistant'], apres['bulle_assistant'])
    print(f"   texte AVANT : « {texte(avant['bulle_assistant'])[:160]} »")
    print(f"   texte APRÈS : « {texte(apres['bulle_assistant'])[:160]} »")

    # 4. Erreurs console.
    errs = json.loads(apres['erreurs'])
    print(f"\n[erreurs console] AVANT : {avant['erreurs'][:300]} | APRÈS : {apres['erreurs'][:300]}")

    # 5. Verdict : après neutralisation des identifiants auto-générés.
    print("\n== Après neutralisation des identifiants auto-générés (Radix, dnd-kit) ==")
    na, nb = {normalise(s) for s in avant['squelettes']}, {normalise(s) for s in apres['squelettes']}
    verifs = [
        ("repos", normalise(avant['repos_squelette']) == normalise(apres['repos_squelette'])),
        ("en vol + fin (ensemble des squelettes vus pendant le tour)", na == nb),
        ("bulle utilisateur", normalise(avant['bulle_utilisateur']) == normalise(apres['bulle_utilisateur'])),
        ("bulle assistant", normalise(avant['bulle_assistant']) == normalise(apres['bulle_assistant'])),
        ("aucune erreur console APRÈS", not errs),
    ]
    for nom, ok in verifs:
        print(f"   {nom} : {'OK' if ok else 'DIFFÈRE'}")
    print(f"   squelettes distincts pendant le tour (neutralisés) : AVANT {len(na)}, APRÈS {len(nb)}, communs {len(na & nb)}")
    rc = 0 if all(ok for _, ok in verifs) else 1
    print("\nVERDICT : " + ("STRUCTURE IDENTIQUE — les écarts bruts sont des identifiants auto-générés seuls"
                            if rc == 0 else "ÉCARTS DE STRUCTURE À EXPLIQUER"))
    sys.exit(rc)


if __name__ == "__main__":
    main()
