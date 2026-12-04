"""P5-b (chantier SERVICE, 04/12) — sortir les corps de handlers d'un registre.

Patron deja eprouve dans conversations.ts : le registre ne pose plus que
`socket.on("x", (p, cb) => feuille(p, cb));` et le corps part VERBATIM dans une
fonction de module, juste apres le registre.

Le decoupage est CALCULE (scan de parentheses/accolades sur le texte), jamais
recopie : l'en-tete (`socket.on(`, la liste de parametres typee, le `=> {`) et
la fermeture (`}` puis `);`) sont identifies structurellement, le corps est la
tranche entre les deux et reste tel quel (indentation d'origine).

Usage : python p5b_sortir_handlers.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(r"F:/hermes_web")
SERVICE = RACINE / "mini-services/hermes-chat/handlers"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p5b-dry-run.diff")

PLANS = {
    "providers-extensions.ts": (
        "registerProvidersMutationsHandlers",
        [
            ("providers:add", "ajouterFournisseur",
             "Ajoute un fournisseur (catalogue connu ou adresse) — kind controle, pas de doublon."),
            ("providers:remove", "retirerFournisseur",
             "Retire un fournisseur de la liste (introuvable = refus)."),
            ("providers:set-strategy", "definirStrategieFournisseur",
             "Change la strategie de cle d'un fournisseur (liste validee ailleurs)."),
            ("providers:set-base", "definirAdresseFournisseur",
             "Change l'adresse (endpoint) d'un fournisseur ; vide = retour au canonique."),
        ],
    ),
    "settings-system.ts": (
        "registerPromptHandlers",
        [
            ("system-prompt:get", "lirePromptConversation",
             "Prompt actif d'une conversation (null si aucun)."),
            ("system-prompt:set", "definirPromptConversation",
             "Definit le prompt d'une conversation — effet au prochain tour."),
            ("system-prompt:clear", "retirerPromptConversation",
             "Retire le prompt d'une conversation."),
            ("system-prompts:list", "listerPresetsPrompt",
             "Bibliotheque de presets de prompt (section Hermes du volet)."),
            ("system-prompts:create", "creerPresetPrompt",
             "Cree un preset de prompt (titre requis, texte valide)."),
            ("system-prompts:update", "modifierPresetPrompt",
             "Modifie un preset existant (id et titre requis)."),
            ("system-prompts:delete", "supprimerPresetPrompt",
             "Supprime un preset (introuvable = refus explicite)."),
        ],
    ),
}


def lit(p: Path) -> str:
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrit(p: Path, txt: str) -> None:
    crlf = b"\r\n" in p.read_bytes()
    p.write_bytes((txt.replace("\n", "\r\n") if crlf else txt).encode("utf-8"))
    if lit(p) != txt:
        raise SystemExit(f"RELECTURE : differe — {p}")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


def trouver_registre(txt: str, nom: str) -> tuple[int, int]:
    """Bornes [debut, fin] de la fonction du registre (accolades equilibrees)."""
    entete = f"function {nom}(socket: Socket) {{"
    if txt.count(entete) != 1:
        _echec(f"{nom} : en-tete en {txt.count(entete)} exemplaire(s)")
    debut = txt.index(entete)
    i = txt.index("{", debut)
    profondeur = 0
    while i < len(txt):
        c = txt[i]
        if c == "{":
            profondeur += 1
        elif c == "}":
            profondeur -= 1
            if profondeur == 0:
                return debut, i
        i += 1
    _echec(f"{nom} : accolade fermante introuvable")


def parametres(txt: str, depart: int, arrivee: int) -> str:
    """Texte de la liste de parametres de la fleche qui finit avant `arrivee`."""
    fin = arrivee
    while fin > depart and txt[fin - 1] in " \n":
        fin -= 1
    if txt[fin - 1] != ")":
        _echec(f"la fleche ne suit pas une parenthese fermante : {txt[fin - 3:fin]!r}")
    i = fin - 1
    profondeur = 0
    while i >= depart:
        c = txt[i]
        if c == ")":
            profondeur += 1
        elif c == "(":
            profondeur -= 1
            if profondeur == 0:
                return txt[i + 1:fin - 1]
        i -= 1
    _echec("liste de parametres introuvable")


def noms(params: str) -> list[str]:
    parts, profondeur, courant = [], 0, ""
    for c in params:
        if c in "({[<":
            profondeur += 1
        elif c in ")}]>":
            profondeur -= 1
        if c == "," and profondeur == 0:
            parts.append(courant)
            courant = ""
        else:
            courant += c
    if courant.strip():
        parts.append(courant)
    resultat = []
    for p in parts:
        nom = p.split(":")[0].split("?")[0].strip()
        if not nom:
            _echec(f"nom de parametre vide dans {p!r}")
        resultat.append(nom)
    return resultat


def sortir(txt: str, registre: str, plan) -> str:
    debut, fin = trouver_registre(txt, registre)
    zone = txt[debut:fin + 1]
    decoupes = []
    for evenement, feuille, doc in plan:
        marque = f'socket.on(\n  "{evenement}",'
        marque_courte = f'socket.on("{evenement}",'
        if zone.count(marque) == 1:
            depart = zone.index(marque)
        elif zone.count(marque_courte) == 1:
            depart = zone.index(marque_courte)
        else:
            _echec(f"{evenement} : ouverture en {zone.count(marque) + zone.count(marque_courte)} exemplaire(s)")
        fleche = zone.index("=> {", depart)
        corps_debut = zone.index("{", fleche) + 1
        profondeur = 1
        i = corps_debut
        while i < len(zone):
            c = zone[i]
            if c == "{":
                profondeur += 1
            elif c == "}":
                profondeur -= 1
                if profondeur == 0:
                    break
            i += 1
        if profondeur != 0:
            _echec(f"{evenement} : corps non ferme")
        corps_fin = i
        apres = corps_fin + 1
        while apres < len(zone) and zone[apres] in " \n":
            apres += 1
        if zone[apres:apres + 2] != ");":
            _echec(f"{evenement} : fermeture d'event inattendue {zone[apres:apres + 6]!r}")
        liste = parametres(zone, depart, fleche)
        decoupes.append({
            "evenement": evenement,
            "debut": depart,
            "fin": apres + 2,
            "params": liste,
            "corps": zone[corps_debut:corps_fin],
            "feuille": feuille,
            "doc": doc,
        })

    # Sites : du dernier au premier, pour ne pas decaler les indices.
    for d in sorted(decoupes, key=lambda x: -x["debut"]):
        args = ", ".join(noms(d["params"]))
        site = f'socket.on("{d["evenement"]}", ({args}) => {d["feuille"]}({args}));'
        zone = zone[:d["debut"]] + site + zone[d["fin"]:]

    feuilles = []
    for d in decoupes:
        corps = d["corps"].strip("\n").rstrip()
        feuilles.append(
            f"/** {d['doc']} */\n"
            f"function {d['feuille']}({d['params'].strip()}) {{\n"
            f"{corps}\n"
            f"}}\n"
        )

    nouveau = txt[:debut] + zone + "\n\n" + "\n".join(feuilles) + txt[fin + 1:]
    for d in decoupes:
        if f"function {d['feuille']}(" not in nouveau:
            _echec(f"{d['feuille']} absente apres ecriture")
        if f"{d['feuille']}(" not in nouveau:
            _echec(f"{d['feuille']} jamais appelee")
    restant = nouveau[debut:nouveau.index("function " + decoupes[0]["feuille"])]
    if "socket.on(" in restant and restant.count("=> {") > 0:
        _echec("le registre porte encore une fleche de handler")
    return nouveau


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    avant, apres = {}, {}
    for nom, (registre, plan) in PLANS.items():
        p = SERVICE / nom
        avant[p] = lit(p)
        apres[p] = sortir(avant[p], registre, plan)
        print(f"{nom:26s} : {len(plan)} handlers sortis de {registre}")

    diff = []
    for p in avant:
        diff += list(difflib.unified_diff(avant[p].split("\n"), apres[p].split("\n"),
                                          p.name + " avant", p.name + " apres",
                                          lineterm="", n=2))
    SORTIE_DIFF.write_text("\n".join(diff), encoding="utf-8")
    print(f"diff : {len(diff)} lignes -> {SORTIE_DIFF}")
    if args.dry_run:
        print("DRY-RUN : rien ecrit")
        return
    for p in avant:
        ecrit(p, apres[p])
        print("ECRIT", p)


if __name__ == "__main__":
    main()
