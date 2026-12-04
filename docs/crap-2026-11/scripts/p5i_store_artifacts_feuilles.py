"""P5-i — la fabrique des artefacts du store sort en feuilles : buildArtifacts (49).

Meme patron que P5-d / P5-h : chaque methode d'objet devient une feuille qui
recoit `this: Store` en premier parametre, et la fabrique rend `nom: feuille`.
Le decoupage est STRUCTUREL (equilibre d'accolades, commentaires neutralises,
docblock ET commentaire de section emportes avec leur methode, accolade du
CORPS trouvee en ignorant les types de retour).

Ecart avec le gabarit P5-h : ici le DERNIER membre de l'objet se termine par
`}` sans virgule (P5-h avait une virgule trainante) — le separateur de membres
accepte cette fin, a l'indentation 4 uniquement, et seulement en fin de bloc.

Usage : python docs/crap-2026-11/scripts/p5i_store_artifacts_feuilles.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "store-artifacts.ts"

ARTIFACTS = {
    "entete": 63,
    "return": 64,
    "fin": 491,
    "membres": [
        ("insertArtifact", "insererArtefact"),
        ("latestArtifactRow", "lireDerniereLigneArtefact"),
        ("previousArtifactRow", "lireLigneArtefactPrecedente"),
        ("deleteArtifactRow", "supprimerLigneArtefact"),
        ("nextArtifactVersion", "numeroProchaineVersionArtefact"),
        ("getArtifactRow", "lireLigneArtefact"),
        ("listConversationArtifacts", "listerArtefactsConversation"),
        ("listArtifactVersions", "listerVersionsArtefact"),
        ("updateArtifact", "mettreAJourArtefact"),
        ("deleteConversationArtifacts", "supprimerArtefactsConversation"),
        ("deleteArtifactsOfMessages", "supprimerArtefactsMessages"),
        ("sweepOrphanArtifacts", "balayerArtefactsOrphelins"),
        ("setArtifactLabel", "etiquetterArtefact"),
        ("setArtifactPinned", "epinglerArtefact"),
        ("restoreArtifactVersion", "restaurerVersionArtefact"),
        ("purgeArtifactVersions", "purgerVersionsArtefact"),
        ("copyArtifactsToFork", "copierArtefactsVersFork"),
    ],
}


def corps_de_membre(membre: list[str]):
    lignes = list(membre)
    doc: list[str] = []

    def desindente(ligne: str) -> str:
        return ligne[4:] if ligne.startswith("    ") else ligne.strip()

    while lignes:
        tete = lignes[0].strip()
        if not tete:
            lignes.pop(0)
            continue
        if tete.startswith("//"):
            doc.append(desindente(lignes.pop(0)))
            continue
        if tete.startswith("/**"):
            doc.append(desindente(lignes.pop(0)))
            while not doc[-1].rstrip().endswith("*/"):
                if not lignes:
                    raise SystemExit("docblock non termine")
                doc.append(desindente(lignes.pop(0)))
            continue
        break
    if not lignes:
        raise SystemExit("membre vide apres docblock")

    texte = "\n".join(lignes).lstrip("\n")
    nom = texte.split("(", 1)[0].strip()
    if not nom.isidentifier():
        raise SystemExit(f"nom de membre inattendu : {nom!r}")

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
            j = i - 1
            while j >= 0 and texte[j] in " \n\t":
                j -= 1
            avant = texte[j] if j >= 0 else ""
            if avant in ":|&,<=":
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


def membres_du_bloc(interieur: list[str]) -> list[list[str]]:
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
        # Dernier membre sans virgule trainante : il se termine par `    }`
        # (indentation 4, fermeture de methode) et l'equilibre est retabli.
        if profondeur != 0 or len(courant) < 2 or courant[-1] != "    }":
            raise SystemExit("membre non termine")
        courant.pop()
        membres.append(courant)
    if profondeur != 0:
        raise SystemExit(f"equilibre d'accolades final = {profondeur}")
    return membres


def transformer(ls: list[str], spec: dict) -> list[str]:
    entete = ls[spec["entete"] - 1:spec["return"] - 1]
    if "function build" not in entete[0]:
        raise SystemExit(f"entete inattendu : {entete[0]!r}")
    if ls[spec["return"] - 1].strip() != "return {":
        raise SystemExit(f"ligne {spec['return']} : 'return {{' attendu")
    if ls[spec["fin"] - 2].strip() != "};":
        raise SystemExit(f"ligne {spec['fin'] - 1} : '}};' attendu")
    if ls[spec["fin"] - 1].strip() != "}":
        raise SystemExit(f"ligne {spec['fin']} : '}}' attendu")

    interieur = ls[spec["return"]:spec["fin"] - 2]
    membres = membres_du_bloc(interieur)
    if len(membres) != len(spec["membres"]):
        raise SystemExit(f"{len(membres)} membres, {len(spec['membres'])} attendus")

    leaves: list[str] = []
    table: list[str] = []
    for membre, (nom_attendu, nom_feuille) in zip(membres, spec["membres"]):
        nom, signature, doc, corps = corps_de_membre(membre)
        if nom != nom_attendu:
            raise SystemExit(f"membre {nom!r} a la place de {nom_attendu!r}")
        deb = signature.find("(")
        apres = signature[deb + 1:]
        insertion = "this: Store," if apres.startswith("\n") else "this: Store, "
        params = "(" + insertion + apres
        leaves.append("\n".join(doc + [f"function {nom_feuille}{params} {{", corps, "}"]))
        table.append(f"    {nom}: {nom_feuille},")

    prefixe = ls[:spec["entete"] - 1]
    while prefixe and not prefixe[-1].strip():
        prefixe.pop()
    fabrique = entete + ["  return {"] + table + ["  };", "}"]
    return (
        prefixe
        + [""]
        + leaves
        + [""]
        + fabrique
        + ls[spec["fin"]:]
    )


def decouper(txt: str) -> str:
    txt = txt.replace("\r\n", "\n")
    if "\r" in txt:
        raise SystemExit("CR isole detecte")
    ls = txt.split("\n")
    ls = transformer(ls, ARTIFACTS)
    sortie = "\n".join(ls)

    for nom_attendu, nom_feuille in ARTIFACTS["membres"]:
        if sortie.count(f"function {nom_feuille}(") != 1:
            raise SystemExit(f"feuille absente ou dupliquee : {nom_feuille}")
        if txt.count(f"function {nom_feuille}(") != 0:
            raise SystemExit(f"nom de feuille deja present dans HEAD : {nom_feuille}")
    if sortie.count("function buildArtifacts(") != 1:
        raise SystemExit("fabrique dupliquee ou absente : buildArtifacts")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        lignes = apres.split("\r\n")
        debut = next(i for i, l in enumerate(lignes) if l.startswith("function insererArtefact("))
        fin = next(i for i, l in enumerate(lignes) if l.startswith("export function buildArtifacts("))
        print(f"{len(lignes)} lignes ; feuilles l. {debut + 1} a {fin} ; fabrique l. {fin + 1}")
        for l in lignes[debut - 3:debut + 6]:
            print(repr(l))
        print("...")
        for l in lignes[fin - 4:]:
            print(repr(l))
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
