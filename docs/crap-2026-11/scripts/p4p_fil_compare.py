"""Preuve P4-p — fil de conversation (MessageList) : AVANT (build P4-o) contre APRÈS (build P4-p).

Trois états capturés par le même script à gestes réels : accueil vide, conversation
existante (lecture seule), tour réel « pong » (relevés en vol + fin). Comparaison :
octet par octet, puis après neutralisation des identifiants auto-générés (Radix,
dnd-kit, poignée de redimensionnement) ; pour le tour, SQUELETTES (textes retirés),
phases (contrôle d'arrêt, flux, bulles), bulles utilisateur/assistant, erreurs console.
Les textes de réponse et les durées sont des DONNÉES.

Usage : python p4p_fil_compare.py <avant.json> <apres.json>  >  p4p-preuve-fil.txt
Sortie 0 = structure identique.
"""
import difflib
import json
import re
import sys


def squelette(html: str) -> str:
    s = re.sub(r">[^<]+<", "><", html)
    s = re.sub(r'\s(id|style)="[^"]*"', "", s)
    s = re.sub(r'\s[a-zA-Z:-]+="[^"]*radix-[^"]*"', "", s)
    return s


def normalise(html: str) -> str:
    s = squelette(html)
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", s)
    s = re.sub(r"(Dnd[A-Za-z]+)-\d+", r"\1-N", s)
    s = re.sub(r'data-panel-resize-handle-id="[^"]*"', 'data-panel-resize-handle-id="N"', s)
    return s


def segments(html: str):
    return re.split(r"(?<=>)(?=<)", html)


def montrer_ecarts(nom: str, a: str, b: str, max_aff: int = 6) -> int:
    sa, sb = segments(a), segments(b)
    sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
    ops = [op for op in sm.get_opcodes() if op[0] != "equal"]
    ident = sum(i2 - i1 for tag, i1, i2, _, _ in sm.get_opcodes() if tag == "equal")
    print(f"== {nom} : {len(a)} -> {len(b)} car. ({len(b) - len(a):+d}) ; {len(sa)} -> {len(sb)} segments, {ident} identiques, {len(ops)} écart(s)")
    for tag, i1, i2, j1, j2 in ops[:max_aff]:
        xa, xb = "".join(sa[i1:i2]), "".join(sb[j1:j2])
        print(f"   {tag} : « {xa[:200]} »")
        if xb != xa:
            print(f"            -> « {xb[:200]} »")
    if len(ops) > max_aff:
        print(f"   ... et {len(ops) - max_aff} autres écarts de même nature")
    return len(ops)


def texte(html: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html)).strip()


def main() -> None:
    avant = json.load(open(sys.argv[1], encoding="utf-8"))
    apres = json.load(open(sys.argv[2], encoding="utf-8"))
    rc = 0
    for cle in ("horodatage", "lignes_avant", "lignes_apres_creation"):
        print(f"{cle} : {avant[cle]} vs {apres[cle]}")
    print(f"suppression : {avant['suppression']} vs {apres['suppression']}")

    print("\n== 1-2. Accueil et conversation existante : octet par octet, puis identifiants neutralisés ==")
    verifs = []
    for nom in ("accueil", "conversation"):
        a, b = avant[nom], apres[nom]
        brut = a == b
        print(f"-- {nom} : brut {'IDENTIQUE' if brut else 'différent'} ({len(a)} -> {len(b)} car.)")
        if not brut:
            montrer_ecarts(nom + " (brut)", a, b)
        na, nb = normalise(a), normalise(b)
        montrer_ecarts(nom + " (neutralisé)", na, nb)
        verifs.append((f"{nom} neutralisé identique", na == nb))
    print(f"   conversation : « {avant['conversation_titre'][:40]} » | bulles {avant['conversation_bulles']} / {apres['conversation_bulles']}")
    print(f"   squelette conversation : {len(squelette(avant['conversation']))} -> {len(squelette(apres['conversation']))} car.")

    print("\n== 3. Tour réel « pong » ==")
    ta, tb = avant["tour"], apres["tour"]
    print(f"durée : {ta['duree_ms']} ms vs {tb['duree_ms']} ms (donnée)")
    for nom, t in (("AVANT", ta), ("APRÈS", tb)):
        print(f"phases {nom} : " + " | ".join(f"{f['t']}ms arrêt={f['arret']} flux={f['flux']} bulles={f['bulles']}" for f in t["frames"]))
    print(f"réponse AVANT : « {texte(ta['bulle_assistant'])[:80] } » | APRÈS : « {texte(tb['bulle_assistant'])[:80] } »")
    print("\n-- écarts bruts (lecture) --")
    montrer_ecarts("bulle utilisateur (brute)", ta["bulle_utilisateur"], tb["bulle_utilisateur"])
    montrer_ecarts("bulle assistant (brute)", ta["bulle_assistant"], tb["bulle_assistant"])
    fin_a = [v for k, v in ta["squelettes"].items() if "fin" in k][0]
    fin_b = [v for k, v in tb["squelettes"].items() if "fin" in k][0]
    montrer_ecarts("squelette FIN (brut)", fin_a, fin_b)

    print("\n-- après neutralisation des identifiants auto-générés --")
    na = {normalise(v) for v in ta["squelettes"].values()}
    nb = {normalise(v) for v in tb["squelettes"].values()}
    vol_a = {normalise(v) for k, v in ta["squelettes"].items() if "fin" not in k}
    vol_b = {normalise(v) for k, v in tb["squelettes"].items() if "fin" not in k}
    errs = json.loads(tb["erreurs"]) if tb["erreurs"] else []
    # En vol, les relevés sont horodatés (0,3 / 1 / 2,5 / 5 s) : selon la latence du modèle, un côté
    # peut manquer une phase. Règle : chaque squelette vu d'un côté est vu de l'autre, OU est
    # identique (neutralisé) au squelette FIN de l'autre — la phase « raisonnement » en vol a la
    # structure de la bulle finie. Le squelette FIN reste comparé strictement.
    def couverts(vol_x, vol_y, fin_y):
        return [(s in vol_y, s == normalise(fin_y)) for s in vol_x]
    ca, cb = couverts(vol_a, vol_b, fin_b), couverts(vol_b, vol_a, fin_a)
    via_fin_a = sum(1 in c and not c[0] for c in ca if c[0] or c[1]) if ca else 0
    via_fin_b = sum(1 in c and not c[0] for c in cb if c[0] or c[1]) if cb else 0
    vol_ok = all(c[0] or c[1] for c in ca + cb)
    verifs += [
        ("en vol (chaque squelette d'un côté est vu de l'autre, ou identique au squelette FIN de l'autre)", vol_ok),
        ("fin (squelette neutralisé)", normalise(fin_a) == normalise(fin_b)),
        ("bulle utilisateur", normalise(ta["bulle_utilisateur"]) == normalise(tb["bulle_utilisateur"])),
        ("bulle assistant", normalise(ta["bulle_assistant"]) == normalise(tb["bulle_assistant"])),
        ("aucune erreur console APRÈS", not errs),
        ("lignes de la barre latérale revenues au compte d'origine", apres["suppression"]["lignes_apres"] == apres["lignes_avant"]),
    ]
    if not vol_ok:
        for x in vol_a:
            for y in vol_b:
                montrer_ecarts("EN VOL", x, y)
    print(f"   squelettes distincts en vol (neutralisés) : AVANT {len(vol_a)}, APRÈS {len(vol_b)}, communs {len(vol_a & vol_b)} ; "
          f"vus d'AVANT seulement et égaux au FIN d'APRÈS : {via_fin_a} ; vus d'APRÈS seulement et égaux au FIN d'AVANT : {via_fin_b}")
    print(f"   squelette FIN (brut) AVANT == squelette FIN (brut) APRÈS : {fin_a == fin_b}")
    for nom, ok in verifs:
        print(f"   {nom} : {'OK' if ok else 'DIFFÈRE'}")
        rc = rc or (0 if ok else 1)
    print("\nVERDICT : " + ("STRUCTURE IDENTIQUE — les écarts bruts sont des identifiants auto-générés seuls"
                            if rc == 0 else "ÉCARTS DE STRUCTURE À EXPLIQUER"))
    sys.exit(rc)


if __name__ == "__main__":
    main()
