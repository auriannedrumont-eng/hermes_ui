"""Preuve P1 — aucun comportement observable ne change dans conversations.ts.

    python preuve_p1_verbatim.py <HEAD> <ETAPE_A> <ETAPE_B>

HEAD   : git show HEAD:mini-services/hermes-chat/handlers/conversations.ts > fichier
ETAPE_A: sortie de `p1_conversations_handlers.py --phase A --dry-run`
ETAPE_B: sortie de `p1_conversations_handlers.py --phase B --input ETAPE_A --dry-run`

Vérifications (toutes must-pass, toute différence = exit 1) :
  1. HEAD → A : chaque ligne changée est une forme de l'idiome remplacée par
     `repondre(cb, X)` avec X IDENTIQUE à l'argument de l'appel d'origine ;
     rien d'autre ne change hors le helper et la closure locale retirée.
  2. A → B : pour chacun des 26 handlers, le corps de la fonction de module
     est IDENTIQUE, ligne à ligne, au corps du socket.on d'origine.
  3. A → B : l'ordre des socket.on de chaque registre est inchangé, et la
     fonction posée est bien celle de l'événement.
  4. A → B : tout ce qui n'est ni un registre ni un handler est inchangé
     (helpers de tête, imports, point d'entrée), hors note P1 et « 24 → 26 ».
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from p1_conversations_handlers import (  # noqa: E402
    A1, A2_CALL, A2_HEAD, A3_END, A3_OPEN, A4_CLOSE, A4_HEAD, CLOSURE, FN_NAME,
    fn_name, parse_handlers, phase_b, REGISTERS,
)

failures: list[str] = []


def check(cond: bool, msg: str) -> None:
    if not cond:
        failures.append(msg)


def read(p: str) -> list[str]:
    with open(p, encoding="utf-8", newline="") as fh:
        return fh.read().replace("\r\n", "\n").rstrip("\n").split("\n")


def registers(lines: list[str]) -> dict[str, tuple[int, int]]:
    out = {}
    for i, ln in enumerate(lines):
        m = FN_NAME.match(ln)
        if m:
            e = i + 1
            while lines[e] != "}":
                e += 1
            out[m.group(1)] = (i, e)
    return out


def etape_a(head: list[str], a: list[str]) -> None:
    """1. HEAD → A : seules les formes de l'idiome changent, argument identique.
    Marche à deux pointeurs : toute ligne hors forme reconnue = échec."""
    formes = {"A1": 0, "A2": 0, "A3": 0, "A4": 0, "closure": 0, "appels": 0, "helper": 0}
    i = j = 0
    while i < len(head) and j < len(a):
        if head[i] == a[j]:
            i += 1
            j += 1
            continue
        if a[j].startswith("/** Réponse socket.io"):
            check(
                a[j + 7] == "}" and a[j + 6].strip() == 'if (typeof cb === "function") cb(data);',
                "helper : forme inattendue",
            )
            formes["helper"] += 1
            j += 8
            if a[j] == "":  # ligne vide qui suit le helper
                j += 1
            continue
        if [x.strip() for x in head[i : i + 3]] == CLOSURE:
            formes["closure"] += 1
            i += 3
            continue
        ln = head[i]
        if ln.lstrip().startswith("repondre(") and a[j] == ln.replace("repondre(", "repondre(cb, ", 1):
            formes["appels"] += 1  # appel à l'ancienne closure : cb passé explicitement, charge identique
            i += 1
            j += 1
            continue
        ind = ln[: len(ln) - len(ln.lstrip())]
        m = A1.match(ln)
        if m:
            check(a[j] == f"{ind}repondre(cb, {m.group(2)});", f"A1 : {ln.strip()!r} → {a[j].strip()!r}")
            formes["A1"] += 1
            i += 1
            j += 1
            continue
        if A2_HEAD.match(ln) or A4_HEAD.match(ln):
            c = A2_CALL.match(head[i + 1])
            n = 3 if A4_HEAD.match(ln) else 2
            if A4_HEAD.match(ln) and A3_OPEN.match(head[i + 1]):
                e = i + 2
                while not A3_END.match(head[e]):
                    e += 1
                inner_r = [x[2:] for x in head[i + 2 : e]]
                inner_a = a[j + 1 : j + 1 + len(inner_r)]
                check(a[j] == f"{ind}repondre(cb, {{", f"A3 ouverture : {a[j].strip()!r}")
                check(inner_r == inner_a, "A3 : contenu de la charge modifié")
                check(a[j + 1 + len(inner_r)] == f"{ind}}});", "A3 fermeture")
                check(A4_CLOSE.match(head[e + 1]) is not None, "A3 : accolade fermante du if attendue")
                formes["A3"] += 1
                i = e + 2
                j += len(inner_r) + 2
                continue
            check(c is not None, f"appel cb illisible après {ln.strip()!r}")
            if n == 3:
                check(A4_CLOSE.match(head[i + 2]) is not None, f"accolade fermante attendue après {ln.strip()!r}")
            check(a[j] == f"{ind}repondre(cb, {c.group(1)});", f"A2/A4 : {ln.strip()!r} → {a[j].strip()!r}")
            formes["A2" if n == 2 else "A4"] += 1
            i += n
            j += 1
            continue
        check(False, f"HORS PÉRIMÈTRE : HEAD {ln.strip()!r} / A {a[j].strip()!r}")
        i += 1
        j += 1
    check(head[i:] == a[j:], f"fin de fichier différente : {head[i:]!r} vs {a[j:]!r}")
    total = sum(v for k, v in formes.items() if k != "helper")
    print(f"1. HEAD → A : {formes} — chaque remplacement porte l'argument IDENTIQUE à l'appel d'origine")
    check(total == 81, f"attendu 81 formes (76 idiome + closure + 4 appels), obtenu {total}")
    check(formes["appels"] == 4, "appels à l'ancienne closure : attendu exactement 4")
    check(formes["helper"] == 1, "helper : attendu exactement 1")


def etape_b(a: list[str], b: list[str]) -> None:
    """2-3. A → B : corps VERBATIM et ordre de pose inchangé."""
    ra, rb = registers(a), registers(b)
    check(list(ra) == list(rb) == REGISTERS, f"registres : {list(ra)} vs {list(rb)}")
    total, n_on = 0, 0
    for reg, (i, e) in ra.items():
        hs = parse_handlers(a, i, e)
        total += len(hs)
        poses = [ln for ln in b[rb[reg][0] : rb[reg][1]] if ln.startswith("socket.on(")]
        check(len(poses) == len(hs), f"{reg} : {len(poses)} poses pour {len(hs)} handlers")
        for h, pose in zip(hs, poses):
            m = re.match(r'^socket\.on\("([^"]+)", (?:async )?\(([^)]*)\) => (\w+)\(socket, ([^)]*)\)\);$', pose)
            check(m is not None, f"pose illisible : {pose}")
            if m is None:
                continue
            check(m.group(1) == h["event"], f"{reg} : ordre de pose modifié ({m.group(1)} vs {h['event']})")
            check(m.group(3) == fn_name(h["event"]), f"pose vers la mauvaise fonction : {pose}")
            check(m.group(2) == m.group(4) == ", ".join(h["names"]), f"arguments de pose : {pose}")
            fi = next((k for k, ln in enumerate(b) if re.match(rf"^(async )?function {m.group(3)}\(", ln)), None)
            check(fi is not None, f"fonction {m.group(3)} introuvable")
            if fi is None:
                continue
            k = fi  # fin de l'en-tête (paramètres mono- ou multi-lignes)
            while not b[k].endswith(") {"):
                k += 1
            fe = k + 1
            while b[fe] != "}":
                fe += 1
            check(b[k + 1 : fe] == h["body"], f"{m.group(3)} : corps différent du socket.on d'origine")
            n_on += 1
    print(f"2. A → B : {n_on} handlers, corps identiques ligne à ligne, ordre de pose inchangé")
    check(total == 26, f"attendu 26 handlers, obtenu {total}")
    # 4. hors registres/handlers : le reste du fichier est inchangé
    reb, _ = phase_b("\n".join(a) + "\n")
    check(reb.rstrip("\n").split("\n") == b, "4. B n'est pas la sortie reproductible de phase_b(A)")
    print("4. A → B : reproductible (B == phase_b(A))")
    ta, tb = a[: ra[REGISTERS[0]][0]], b[: rb[REGISTERS[0]][0]]
    note = "// (30/11, P1) Chaque socket.on pose une FONCTION DE MODULE (corps VERBATIM,"
    tb_sans = [x for x in tb if not x.startswith(note) and not x.startswith("// indentation d'origine conservée)")]
    check(ta == tb_sans, "tête du fichier (imports, helpers) modifiée au-delà de la note P1")
    entry = "export function registerConversationsHandlers(socket: Socket) {"
    qa, qb = a[a.index(entry) :], b[b.index(entry) :]
    check([x.replace("24 socket.on", "26 socket.on") for x in qa] == qb, "point d'entrée modifié au-delà de « 24 → 26 »")
    print("4 bis. tête (imports, helpers) et queue (point d'entrée) : identiques hors note P1 et « 24 → 26 »")


if __name__ == "__main__":
    head, a, b = (read(p) for p in sys.argv[1:4])
    etape_a(head, a)
    etape_b(a, b)
    if failures:
        print(f"\nÉCHEC — {len(failures)} différence(s) :")
        for f in failures:
            print("  -", f)
        sys.exit(1)
    print("\nPREUVE OK — aucune différence de comportement observable")
