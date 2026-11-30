"""P1 — audit CRAP du 30/11 : mini-services/hermes-chat/handlers/conversations.ts.

Phase A — UNE vérité pour l'idiome « cb facultatif » : helper de module
`repondre(cb, data)`. Les formes simples de
`if (typeof cb === "function") cb(...)` sont remplacées ; restent explicites
les formes qui portent un `else` (repli socket.emit) ou un appel de fonction
dans la charge (évaluation paresseuse conservée). La closure locale
`repondre` de projects:unlink (même sémantique, trois lignes) est retirée.

Phase B — un socket.on = une fonction de module : corps VERBATIM (indentation
d'origine conservée, comme les sous-registres de la vague 1), commentaires
d'en-tête déplacés avec leur handler ; le registre ne garde que la pose, dans
l'ordre source d'origine.

    python p1_conversations_handlers.py --phase A --dry-run SORTIE
    python p1_conversations_handlers.py --phase A
    python p1_conversations_handlers.py --phase B [--input ENTREE] --dry-run SORTIE
    python p1_conversations_handlers.py --phase B
"""
import argparse
import re
from pathlib import Path

F = Path(__file__).resolve().parents[3] / "mini-services/hermes-chat/handlers/conversations.ts"

REGISTERS = [
    "registerConversationLifecycleHandlers",
    "registerProjectHandlers",
    "registerTurnHandlers",
    "registerMessageAndStopHandlers",
    "registerCompactionHandlers",
]

# ── scanners (chaînes et commentaires masqués, MÊME LONGUEUR) ─────────────


def mask(s: str) -> str:
    """Même longueur que s : chaînes et commentaires remplacés par des espaces,
    pour localiser les parenthèses du CODE sans décaler les index (les gabarits
    gardent leur contenu : `${...}` est du code)."""
    out = list(s)
    i, n = 0, len(s)
    while i < n:
        c = s[i]
        if s.startswith("//", i):
            j = s.find("\n", i)
            j = n if j < 0 else j
            for k in range(i, j):
                out[k] = " "
            i = j
            continue
        if s.startswith("/*", i):
            j = s.find("*/", i + 2)
            j = n if j < 0 else j + 2
            for k in range(i, j):
                if s[k] != "\n":
                    out[k] = " "
            i = j
            continue
        if c in "\"'":
            j = i + 1
            while j < n and s[j] != c:
                j += 2 if s[j] == "\\" else 1
            j = min(j + 1, n)
            for k in range(i, j):
                out[k] = " "
            i = j
            continue
        i += 1
    return "".join(out)


def match_paren(s: str, open_idx: int) -> int:
    """Index du `)` qui ferme le `(` à open_idx (s est déjà masqué)."""
    depth = 0
    for i in range(open_idx, len(s)):
        if s[i] == "(":
            depth += 1
        elif s[i] == ")":
            depth -= 1
            if depth == 0:
                return i
    raise ValueError("parenthèse non fermée")


def top_level_split(s: str) -> list[str]:
    parts, depth, cur = [], 0, []
    for ch in s:
        if ch in "([{":
            depth += 1
        elif ch in ")]}":
            depth -= 1
        if ch == "," and depth == 0:
            parts.append("".join(cur))
            cur = []
        else:
            cur.append(ch)
    parts.append("".join(cur))
    return parts


def has_call(args: str) -> bool:
    """Vrai si la charge contient un appel de fonction (évaluation à conserver)."""
    return re.search(r"[\w\]\)!]\s*\(", mask(args)) is not None


# ── phase A ────────────────────────────────────────────────────────────────

A1 = re.compile(r'^(\s*)if \(typeof cb === "function"\) cb\((.*)\);\s*$')
A2_HEAD = re.compile(r'^(\s*)if \(typeof cb === "function"\)\s*$')
A4_HEAD = re.compile(r'^(\s*)if \(typeof cb === "function"\) \{\s*$')
A2_CALL = re.compile(r"^\s*cb\((.*)\);\s*$")
A3_OPEN = re.compile(r"^\s*cb\(\{\s*$")
A4_CLOSE = re.compile(r"^\s*\}\s*$")
A3_END = re.compile(r"^\s*\}\);\s*$")
ANCIEN_APPEL = re.compile(r"^(\s*)repondre\((\{.*\})\);\s*$")  # appel à l'ancienne closure (1 argument)
CLOSURE = [
    'const repondre = (data: unknown) => {',
    'if (typeof cb === "function") cb(data);',
    "};",
]

HELPER = '''/** Réponse socket.io : l'émetteur reçoit `data` s'il a passé un callback
 *  (le « cb facultatif » de tous les handlers du domaine), rien sinon. Une
 *  seule vérité pour l'idiome `if (typeof cb === "function") cb(...)`
 *  recopié 76 fois dans ce fichier (audit CRAP 30/11, P1) ; les formes à repli
 *  `else socket.emit(...)` ou à évaluation différée restent explicites. */
function repondre(cb: ((data: unknown) => void) | undefined, data: unknown): void {
  if (typeof cb === "function") cb(data);
}
'''


def phase_a(text: str) -> tuple[str, dict]:
    lines = text.split("\n")
    out, stats = [], {"A1": 0, "A2": 0, "A3": 0, "A4": 0, "closure": 0, "appels_closure": 0, "laissez": []}
    i = 0
    portee_closure = False  # dans projects:unlink : les appels à l'ancienne closure prennent cb explicitement
    while i < len(lines):
        ln = lines[i]
        stripped = ln.lstrip()
        if portee_closure and stripped.startswith("socket.on("):
            portee_closure = False
        m_app = ANCIEN_APPEL.match(ln) if portee_closure else None
        if m_app:
            out.append(f"{m_app.group(1)}repondre(cb, {m_app.group(2)});")
            stats["appels_closure"] += 1
            i += 1
            continue
        # closure locale repondre de projects:unlink (3 lignes)
        if (
            stripped == CLOSURE[0]
            and lines[i + 1].lstrip() == CLOSURE[1]
            and lines[i + 2].lstrip() == CLOSURE[2]
        ):
            stats["closure"] += 1
            portee_closure = True
            i += 3
            continue
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        m = A1.match(ln)
        if m and not nxt.lstrip().startswith("else") and not has_call(m.group(2)):
            out.append(f"{m.group(1)}repondre(cb, {m.group(2)});")
            stats["A1"] += 1
            i += 1
            continue
        m2 = A2_HEAD.match(ln)
        m4 = A4_HEAD.match(ln)
        head = m2 or m4
        if head:
            ind = head.group(1)
            c = A2_CALL.match(nxt)
            after = lines[i + 2] if i + 2 < len(lines) else ""
            simple_ok = bool(c) and not has_call(c.group(1)) and not after.lstrip().startswith("else")
            if simple_ok and (m2 or A4_CLOSE.match(after)):
                out.append(f"{ind}repondre(cb, {c.group(1)});")
                stats["A2" if m2 else "A4"] += 1
                i += 2 if m2 else 3
                continue
            if A3_OPEN.match(nxt):
                j = i + 2
                while not A3_END.match(lines[j]):
                    j += 1
                if A4_CLOSE.match(lines[j + 1]):
                    out.append(f"{ind}repondre(cb, {{")
                    out.extend(x[2:] if x.startswith("  ") else x for x in lines[i + 2 : j])
                    out.append(f"{ind}}});")
                    stats["A3"] += 1
                    i = j + 2
                    continue
        if 'typeof cb === "function"' in ln:
            stats["laissez"].append(ln.strip())
        out.append(ln)
        i += 1
    new = "\n".join(out)
    # le helper prend place juste après validDiskPath (premier helper du fichier)
    anchor = "/** ((108)) Supprime une conversation PARTOUT"
    assert new.count(anchor) == 1
    new = new.replace(anchor, HELPER + "\n" + anchor)
    return new, stats


# ── phase B ────────────────────────────────────────────────────────────────

FN_NAME = re.compile(r"^function (register\w+)\(socket: Socket\) \{$")


def fn_name(event: str) -> str:
    head, *rest = event.split(":")
    tail = "".join(p[:1].upper() + p[1:] for p in "-".join(rest).split("-")) if rest else ""
    return head + tail


def parse_handlers(lines: list[str], start: int, end: int) -> list[dict]:
    hs, k = [], start + 1
    while k < end:
        if not lines[k].startswith("socket.on("):
            k += 1
            continue
        h_end = k
        while not lines[h_end].rstrip().endswith(") => {"):
            h_end += 1
        header = "\n".join(lines[k : h_end + 1])
        code = mask(header)  # mêmes index que header
        m = re.match(r'socket\.on\(\s*"([^"]+)"', header)  # nom lu sur le brut
        assert m, header
        event = m.group(1)
        open_idx = code.index("(", m.end())  # parenthèse de la liste de paramètres
        is_async = "async" in code[m.end() : open_idx]
        close = match_paren(code, open_idx)
        assert code[close + 1 :].strip() == "=> {", header
        params = header[open_idx + 1 : close].strip("\n").rstrip()
        e = h_end + 1
        while lines[e] not in (");", "});"):
            e += 1
        body = lines[h_end + 1 : e - 1] if lines[e] == ");" else lines[h_end + 1 : e]
        if lines[e] == ");":
            assert lines[e - 1] == "  }", event
        c = k
        while c > start and lines[c - 1].startswith("//"):
            c -= 1
        names = [re.match(r"\s*(\w+)\??\s*:", p).group(1) for p in top_level_split(mask(params))]
        hs.append(
            {
                "event": event,
                "async": is_async,
                "params": params,
                "names": names,
                "comment_start": c,
                "start": k,
                "end": e,
                "body": body,
            }
        )
        k = e + 1
    return hs


def function_text(h: dict, comment: list[str]) -> list[str]:
    fn = fn_name(h["event"])
    head = f'{"async " if h["async"] else ""}function {fn}('
    if "\n" in h["params"]:
        out = [head, "    socket: Socket,", h["params"], "  ) {"]
    else:
        out = [f'{head}socket: Socket, {h["params"]}) {{']
    return [*comment, *out, *h["body"], "}"]


def phase_b(text: str) -> tuple[str, dict]:
    lines = text.split("\n")
    out, i, total = [], 0, 0
    while i < len(lines):
        m = FN_NAME.match(lines[i])
        if not m:
            out.append(lines[i])
            i += 1
            continue
        reg = m.group(1)
        assert reg in REGISTERS, reg
        end = i + 1
        while lines[end] != "}":
            end += 1
        hs = parse_handlers(lines, i, end)
        total += len(hs)
        by_start = {h["comment_start"]: h for h in hs}
        out.append(lines[i])
        k = i + 1
        while k < end:
            h = by_start.get(k)
            if h is None:
                if lines[k].startswith("//"):  # bannière de domaine : conservée, suivie d'une ligne vide
                    out.append(lines[k])
                    out.append("")
                k += 1
                continue
            a = "async " if h["async"] else ""
            args = ", ".join(h["names"])
            out.append(f'socket.on("{h["event"]}", {a}({args}) => {fn_name(h["event"])}(socket, {args}));')
            out.append("")
            k = h["end"] + 1
        while out[-1] == "":
            out.pop()
        out.append("}")
        out.append("")
        out.append(f"// ── Handlers posés par {reg} — un socket.on = une fonction de module")
        out.append("// (audit CRAP 30/11, P1) : corps VERBATIM, ordre source d'origine ; le registre")
        out.append("// ci-dessus ne garde que la pose.")
        for h in hs:
            comment = lines[h["comment_start"] : h["start"]]
            out.append("")
            out.extend(function_text(h, comment))
        i = end + 1
    new = "\n".join(out)
    # en-tête de découpage : la ligne P1 s'ajoute au bloc existant
    old_note = "// l'ordre de pose et les identifiants ctx.* sont inchangés.\n"
    assert new.count(old_note) == 1
    new = new.replace(
        old_note,
        old_note
        + "// (30/11, P1) Chaque socket.on pose une FONCTION DE MODULE (corps VERBATIM,\n"
        + "// indentation d'origine conservée) : le registre ne garde que la pose.\n",
    )
    assert new.count("pose les 24 socket.on du") == 1
    new = new.replace("pose les 24 socket.on du", "pose les 26 socket.on du")
    return new, {"handlers": total}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--phase", choices=["A", "B"], required=True)
    ap.add_argument("--dry-run", help="écrire le résultat dans ce fichier au lieu du dépôt")
    ap.add_argument("--input", help="lire ce fichier au lieu du dépôt (essai de B après un essai à blanc de A)")
    a = ap.parse_args()
    with open(a.input or F, encoding="utf-8", newline="") as fh:
        src = fh.read().replace("\r\n", "\n")
    new, stats = phase_a(src) if a.phase == "A" else phase_b(src)
    new = new.rstrip("\n") + "\n"
    print(stats)
    print(f"{len(src.splitlines())} -> {len(new.splitlines())} lignes")
    if a.dry_run:
        with open(a.dry_run, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(new)
        print("essai à blanc :", a.dry_run)
    else:
        with open(F, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(new)
        print("écrit :", F)
