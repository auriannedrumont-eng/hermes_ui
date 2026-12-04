"""P5-d — sortir les corps de buildMessageVersionsMethods (CC 73, SOMME de 10
methodes) en feuilles de module, la fabrique ne rendant plus qu'une table
`nom: feuille`.

Particularite : contrairement aux registres de handlers (P5-b, ou le corps
sortait d'une lambda), ici chaque membre est une METHODE d'objet litteral avec
`this` implicite. La feuille recoit donc `this: Store` en premier parametre, et
l'objet devient `{ countVersions: compterVersions, ... }` — ThisType<Store>
reste, la surface publique est identique.

Le decoupage est STRUCTUREL : le script isole les membres de l'objet par
equilibre d'accolades (verifie membre par membre), separe le docblock (il
documente la methode : il part avec elle), trouve l'accolade du CORPS en
ignorant les accolades de TYPE de retour, puis compose la feuille avec le corps
TEL QUEL. Aucune ligne retapee.

Usage : python docs/crap-2026-11/scripts/p5d_store_versions_feuilles.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "store-messages.ts"

# Ordre attendu et nom de feuille (aucune collision avec un identifiant deja
# present dans le fichier ni dans les modules importes).
FEUILLES = [
    ("countVersions", "compterVersions"),
    ("supersedeTrailingAssistant", "supplanterAssistantFinal"),
    ("setMessageVersion", "definirVersionMessage"),
    ("restoreLatestVersion", "restaurerDerniereVersion"),
    ("restoreVersionById", "restaurerVersionParId"),
    ("getMessage", "lireMessage"),
    ("deleteMessage", "supprimerMessage"),
    ("purgeInactiveVersionsOf", "purgerVersionsInactives"),
    ("deleteTrailingAssistant", "supprimerAssistantFinal"),
    ("editUserMessageAndTruncate", "modifierMessageUtilisateurEtTronquer"),
]


def decouper(txt: str) -> str:
    txt = txt.replace("\r\n", "\n")
    if "\r" in txt:
        raise SystemExit("CR isole detecte")
    ls = txt.split("\n")

    def l(n: int) -> str:
        return ls[n - 1]

    def attendu(n: int, valeur: str) -> None:
        if l(n) != valeur:
            raise SystemExit(f"ligne {n} inattendue:\n  attendu {valeur!r}\n  trouve  {l(n)!r}")

    def prefixe(n: int, valeur: str) -> None:
        if not l(n).startswith(valeur):
            raise SystemExit(f"ligne {n} : prefixe {valeur!r} absent\n  trouve  {l(n)!r}")

    attendu(630, "  };")
    attendu(631, "}")
    attendu(640, "> & ThisType<Store> {")
    attendu(641, "  return {")
    attendu(1051, "  };")
    attendu(1052, "}")

    entete = ls[633:640]          # 634..640 : signature de la fabrique
    interieur = ls[641:1050]      # 642..1050 : membres de l'objet
    if not entete[0].startswith("function buildMessageVersionsMethods("):
        raise SystemExit(f"entete inattendu : {entete[0]!r}")

    # ── Membres : decoupage par equilibre d'accolades, commentaires ignores
    membres: list[list[str]] = []
    courant: list[str] = []
    profondeur = 0
    dans_bloc = False
    for ligne in interieur:
        reste = ligne.strip()
        if profondeur == 1 and reste == "},":
            membres.append(courant)
            courant = []
            profondeur = 0
            continue
        if profondeur == 0 and not reste:
            continue
        courant.append(ligne)
        # Les accolades des commentaires ne comptent pas (docblocks et //
        # citent des ensembles comme {2,3}).
        nue = ligne
        if dans_bloc:
            fin = nue.find("*/")
            if fin < 0:
                continue
            nue = nue[fin + 2:]
            dans_bloc = False
        deb = nue.find("/*")
        if deb >= 0:
            fin = nue.find("*/", deb + 2)
            if fin < 0:
                nue = nue[:deb]
                dans_bloc = True
            else:
                nue = nue[:deb] + nue[fin + 2:]
        deb = nue.find("//")
        if deb >= 0:
            nue = nue[:deb]
        profondeur += nue.count("{") - nue.count("}")
    if courant:
        raise SystemExit("membre non termine : le dernier ne finit pas par '},'")
    if profondeur != 0:
        raise SystemExit(f"equilibre d'accolades final = {profondeur}")
    if len(membres) != len(FEUILLES):
        raise SystemExit(f"{len(membres)} membres trouves, {len(FEUILLES)} attendus")

    def corps_de_membre(membre: list[str]) -> tuple[str, str, list[str], str]:
        """Separe (nom, signature_sans_accolade, lignes_du_docblock, corps)."""
        lignes = list(membre)
        doc: list[str] = []

        def desindente(ligne: str) -> str:
            return ligne[4:] if ligne.startswith("    ") else ligne.strip()

        while lignes and lignes[0].strip().startswith("/**"):
            doc.append(desindente(lignes.pop(0)))
            while not doc[-1].rstrip().endswith("*/"):
                if not lignes:
                    raise SystemExit("docblock non termine")
                doc.append(desindente(lignes.pop(0)))
        if not lignes:
            raise SystemExit("membre vide apres docblock")

        texte = "\n".join(lignes)
        texte = texte.lstrip("\n")
        # Nom du membre
        nom = texte.split("(", 1)[0].strip()
        if not nom.isidentifier():
            raise SystemExit(f"nom de membre inattendu : {nom!r}")

        # Accolade du CORPS : premiere { hors parentheses et hors TYPE de
        # retour (celle qui suit :, | ou &).
        p = 0
        i = 0
        ouvrante = -1
        while i < len(texte):
            c = texte[i]
            if c == "(":
                p += 1
            elif c == ")":
                p -= 1
            elif c == "{" and p == 0:
                avant = ""
                j = i - 1
                while j >= 0 and texte[j] in " \n\t":
                    j -= 1
                if j >= 0:
                    avant = texte[j]
                if avant in ":|&,<=":
                    # Type de retour : sauter jusqu'a son accolade fermante.
                    prof = 0
                    while i < len(texte):
                        if texte[i] == "{":
                            prof += 1
                        elif texte[i] == "}":
                            prof -= 1
                            if prof == 0:
                                break
                        i += 1
                    i += 1
                    continue
                ouvrante = i
                break
            i += 1
        if ouvrante < 0:
            raise SystemExit(f"corps de {nom} introuvable")

        signature = texte[:ouvrante].rstrip()
        corps = texte[ouvrante + 1:].lstrip("\n").rstrip()
        if not corps:
            raise SystemExit(f"corps de {nom} vide")
        if corps.count("{") != corps.count("}"):
            raise SystemExit(f"corps de {nom} desequilibre")
        return nom, signature, doc, corps

    leaves: list[str] = []
    table: list[str] = []
    vus: list[str] = []
    for membre, (nom_attendu, nom_feuille) in zip(membres, FEUILLES):
        nom, signature, doc, corps = corps_de_membre(membre)
        vus.append(nom)
        if nom != nom_attendu:
            raise SystemExit(f"membre {nom!r} a la place de {nom_attendu!r}")
        # Le membre est ecrit avec 4 espaces d'indentation : la feuille reprend
        # son corps tel quel (convention du depot : indentation d'origine).
        deb = signature.find("(")
        apres = signature[deb + 1:]
        insertion = "this: Store," if apres.startswith("\n") else "this: Store, "
        params = "(" + insertion + apres
        leaves.append("\n".join(doc + [f"function {nom_feuille}{params} {{", corps, "}"]))
        table.append(f"    {nom}: {nom_feuille},")

    fabrique = "\n".join(entete + ["  return {"] + table + ["  };", "}"])

    avant = ls[:633]
    apres = ls[1052:]
    sortie = "\n".join(
        avant
        + ["// ── Feuilles du groupe : corps repris tels quels de la fabrique."]
        + [""]
        + leaves_intercalees(leaves, table)
        + [""]
        + [fabrique]
        + apres
    )

    # ── Gardes d'apres ────────────────────────────────────────────────
    if sortie.count("function buildMessageVersionsMethods(") != 1:
        raise SystemExit("fabrique dupliquee ou absente")
    for _, nom_feuille in FEUILLES:
        if sortie.count(f"function {nom_feuille}(") != 1:
            raise SystemExit(
                f"feuille absente ou dupliquee : {nom_feuille} "
                f"({sortie.count(f'function {nom_feuille}(')} occurrences)"
            )
    if "this.db" not in sortie:
        raise SystemExit("corps perdus")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def leaves_intercalees(leaves: list[str], table: list[str]) -> list[str]:
    """Les feuilles, separees par une ligne vide, dans l'ordre de la table."""
    sortie: list[str] = []
    for bloc in leaves:
        sortie.extend(bloc.split("\n"))
        sortie.append("")
    return sortie[:-1]


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        print(apres.split("function buildMessageVersionsMethods(")[0][-3000:])
        print("--- dry-run : rien ecrit ---")
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
