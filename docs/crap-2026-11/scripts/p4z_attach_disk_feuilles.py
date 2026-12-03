"""P4-z (04/12) — AttachDiskDialog (chat/attach-disk-dialog.tsx, CC 31) :
dix feuilles de module (chargements, liaisons, gestes de navigation, dérivation
du dossier courant) et basename remonté au niveau module. Corps VERBATIM du
HEAD decfbe4 ; la coquille garde ses états, l'effet d'ouverture et le JSX
(bloc du champ « nouveau dossier » et bandeau d'erreur INCHANGÉS).

Usage : python p4z_attach_disk_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/attach-disk-dialog.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4z-attach-dry-run.diff")

BRUT = FICHIER.read_bytes()
CRLF = b"\r\n" in BRUT


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes((txt.replace("\n", "\r\n") if CRLF else txt).encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : differe — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = '''// ── Feuilles d'AttachDiskDialog (audit CRAP 2026-11, P4-z) : chargements,
// liaisons et gestes de navigation en fonctions de module ; les corps sont
// VERBATIM du HEAD, les dépendances arrivent par un objet `deps` déstructuré.

type AttachFn = (
  name: string,
  diskPath: string,
  parentId: string | null
) => Promise<Project | null>;
type UnlinkFn = (diskPath: string) => Promise<ProjectsUnlinkResult>;
type ChargeFn = (path?: string) => void;
type LierFn = (name: string, path: string, parentId: string | null) => void;
type DelierFn = (name: string, path: string) => void;

interface LienDeps {
  setError: Dispatch<SetStateAction<string | null>>;
  setAttaching: Dispatch<SetStateAction<string | null>>;
}

interface ChargeurDeps {
  setLoading: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string | null>>;
  setVue: Dispatch<SetStateAction<VueCourante | null>>;
}

/** Nom du dernier segment d'un chemin (Windows ou POSIX). */
@@basename@@
/** Lecteurs du poste : la vue « Ce PC » de la modale. */
async function chargerLecteurs(deps: ChargeurDeps): Promise<void> {
  const { setLoading, setError, setVue } = deps;
@@drives@@}

/** Contenu d'un dossier (ou des lecteurs si `path` manque). */
async function chargerDossier(path: string | undefined, deps: ChargeurDeps): Promise<void> {
  const { setLoading, setError, setVue } = deps;
@@dossier@@}

/** Coche un dossier : crée la liaison, un échec se lit sur place. */
async function lierDossier(
  name: string,
  path: string,
  parentId: string | null,
  deps: LienDeps & { onAttach: AttachFn }
): Promise<void> {
  const { setError, setAttaching, onAttach } = deps;
@@lier@@}

/** Décoche un dossier : le projet quitte la sidebar, rien n'est supprimé. */
async function delierDossier(
  name: string,
  path: string,
  deps: LienDeps & { onDelier: UnlinkFn }
): Promise<void> {
  const { setError, setAttaching, onDelier } = deps;
@@delier@@}

/** Le dossier courant est-il déjà un projet ? (casse et séparateurs tolérés) */
function projetLieDe(vue: VueCourante | null, projects: Project[]): Project | undefined {
@@projet_lie@@}

/** Retour au parent, ou « Ce PC » à la racine d'un lecteur. */
function gesteRetourParent(
  vue: VueCourante | null,
  deps: { load: ChargeFn; loadDrives: () => void }
): void {
  const { load, loadDrives } = deps;
@@geste_parent@@}

/** Recharge le dossier affiché (le disque a pu changer). */
function gesteRafraichir(vue: VueCourante | null, deps: { load: ChargeFn }): void {
  const { load } = deps;
@@geste_rafraichir@@}

/** Coche le dossier courant. */
function gesteLierCourant(vue: VueCourante | null, deps: { lier: LierFn }): void {
  const { lier } = deps;
@@geste_lier_courant@@}

/** Décoche le dossier courant. */
function gesteDelierCourant(vue: VueCourante | null, deps: { delier: DelierFn }): void {
  const { delier } = deps;
@@geste_delier_courant@@}

/** Coche une case : sous-dossier du courant si celui-ci est coché. */
function gesteLierCase(
  name: string,
  path: string,
  sousCourant: boolean,
  deps: { projetLie: Project | undefined; lier: LierFn }
): void {
  const { projetLie, lier } = deps;
@@geste_lier_case@@}

'''

# (nom, première ligne exacte, dernière ligne exacte, nb de lignes, depuis, mode)
BLOCS = [
    ("drives", "  const loadDrives = useCallback(async () => {", "  }, []);", 12, 55, "declaration"),
    ("dossier", "  const load = useCallback(async (path?: string) => {", "  }, []);", 12, 73, "declaration"),
    ("lier", "  const lier = async (", "  };", 14, 109, "declaration"),
    ("delier", "  const delier = async (name: string, path: string) => {", "  };", 10, 125, "declaration"),
    ("basename", "  const basename = (p: string) => p.split(/[\\\\/]/).filter(Boolean).pop() ?? p;",
     "", 2, 136, "ligne_plus_vide"),
    ("projet_lie", "  const projetLie =", "      : undefined;", 4, 140, "entier"),
    ("geste_parent", "          onParent={() => {", "          }}", 6, 160, "interieur"),
    ("geste_rafraichir", "          onRafraichir={() => {", "          }}", 3, 167, "interieur"),
    ("geste_lier_courant", "          onLierCourant={() => {", "          }}", 4, 193, "interieur"),
    ("geste_delier_courant", "          onDelierCourant={() => {", "          }}", 4, 197, "interieur"),
    ("geste_lier_case", "          onLier={(name, path, sousCourant) => {", "          }}", 5, 201, "interieur"),
]

REPRISES = {
    "basename": [("  const basename =", "const basename =")],
    "projet_lie": [("  const projetLie =", "  return ("),
                   ("      : undefined;", "      : undefined\n  );")],
}

SITES = {
    "drives": "  const loadDrives = useCallback(() => chargerLecteurs({ setLoading, setError, setVue }), []);",
    "dossier": "  const load = useCallback((path?: string) => chargerDossier(path, { setLoading, setError, setVue }), []);",
    "lier": """  const lier = (name: string, path: string, parentId: string | null) =>
    lierDossier(name, path, parentId, { setError, setAttaching, onAttach });""",
    "delier": """  const delier = (name: string, path: string) =>
    delierDossier(name, path, { setError, setAttaching, onDelier });""",
    "basename": "",
    "projet_lie": "  const projetLie = projetLieDe(vue, projects);",
    "geste_parent": "          onParent={() => gesteRetourParent(vue, { load, loadDrives })}",
    "geste_rafraichir": "          onRafraichir={() => gesteRafraichir(vue, { load })}",
    "geste_lier_courant": "          onLierCourant={() => gesteLierCourant(vue, { lier })}",
    "geste_delier_courant": "          onDelierCourant={() => gesteDelierCourant(vue, { delier })}",
    "geste_lier_case": "          onLier={(name, path, sousCourant) => gesteLierCase(name, path, sousCourant, { projetLie, lier })}",
}


def localiser(lignes, nom, debut, fin, attendu, depuis, mode):
    i = None
    for k in range(depuis, len(lignes)):
        if lignes[k] == debut:
            i = k
            break
    if i is None:
        _echec(f"{nom} : début introuvable « {debut[:60]} »")
    if mode == "ligne":
        return i, i
    if mode == "ligne_plus_vide":
        if lignes[i + 1] != "":
            _echec(f"{nom} : la ligne suivante n'est pas vide")
        return i, i + 1
    j = None
    for k in range(i + 1, len(lignes)):
        if lignes[k] == fin:
            j = k
            break
    if j is None:
        _echec(f"{nom} : fin introuvable « {fin[:60]} »")
    if j - i + 1 != attendu:
        _echec(f"{nom} : {j - i + 1} lignes, {attendu} attendues")
    return i, j


def repriser(nom, bloc):
    txt = "\n".join(bloc)
    for avant, apres in REPRISES.get(nom, []):
        if txt.count(avant) != 1:
            _echec(f"{nom} : reprise {avant.strip()[:40]!r} en {txt.count(avant)} exemplaire(s)")
        txt = txt.replace(avant, apres)
    return txt.split("\n")


def collecter(lignes):
    """Découpe les tranches ; rend (corps, bornes) — partagé avec la preuve."""
    if len(lignes) != 220 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 219 attendues (HEAD decfbe4)")
    corps = {}
    bornes = {}
    for nom, debut, fin, attendu, depuis, mode in BLOCS:
        i, j = localiser(lignes, nom, debut, fin, attendu, depuis, mode)
        bloc = lignes[i:j + 1]
        if mode == "interieur":
            if not bloc[0].rstrip().endswith("=> {") or bloc[-1] != "          }}":
                _echec(f"{nom} : bornes d'une flèche inattendues")
            bloc = bloc[1:-1]
        elif mode == "declaration":
            if not bloc[-1].startswith("  }"):
                _echec(f"{nom} : dernière ligne de déclaration inattendue")
            ouvert = [k for k, l in enumerate(bloc) if l.rstrip().endswith("=> {")]
            if len(ouvert) != 1:
                _echec(f"{nom} : {len(ouvert)} ligne(s) « => {{ » dans la déclaration")
            bloc = bloc[ouvert[0] + 1:-1]
        elif mode == "ligne_plus_vide":
            bloc = bloc[:1]
        bornes[nom] = (i, j)
        corps[nom] = repriser(nom, bloc)
    return corps, bornes


def transformer(txt: str) -> str:
    if "***" in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« *** »)")
    if "..." in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« ... »)")
    lignes = txt.split("\n")
    corps, bornes = collecter(lignes)

    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}
    if marques != set(corps):
        _echec(f"marques {sorted(marques)} != corps {sorted(corps)}")
    for nom in sorted(corps):
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, "".join(l + "\n" for l in corps[nom]))
    if "@@" in feuilles:
        _echec("marque non substituée")

    remplacements = [(bornes[n][0], bornes[n][1], SITES[n].split("\n") if SITES[n] else [])
                     for n in SITES]
    for i, j, texte in sorted(remplacements, reverse=True):
        lignes[i:j + 1] = texte

    sortie = "\n".join(lignes)
    ancre = "export function AttachDiskDialog({"
    if sortie.count(ancre) != 1:
        _echec(f"ancre AttachDiskDialog : {sortie.count(ancre)} occurrence(s)")
    sortie = sortie.replace(ancre, feuilles + ancre)

    impot = 'import { useCallback, useEffect, useState } from "react";'
    if sortie.count(impot) != 1:
        _echec(f"import react : {sortie.count(impot)} occurrence(s)")
    sortie = sortie.replace(
        impot,
        'import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";',
    )
    for garde, attendu in (
        ("function chargerLecteurs(", 1),
        ("function chargerDossier(", 1),
        ("function lierDossier(", 1),
        ("function delierDossier(", 1),
        ("function projetLieDe(", 1),
        ("function gesteRetourParent(", 1),
        ("function gesteLierCase(", 1),
        ("= projetLieDe(vue, projects);", 1),
        ("  const basename = ", 0),
        ('if (vue?.vue !== "dossier") return;', 3),
        ("onDelier={(name, path) => void delier(name, path)}", 1),
    ):
        if sortie.count(garde) != attendu:
            _echec(f"orchestrateur : « {garde} » en {sortie.count(garde)} exemplaire(s), {attendu} attendu(s)")

    return sortie


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    avant = charger()
    apres = transformer(avant)
    diff = list(difflib.unified_diff(avant.split("\n"), apres.split("\n"),
                                     "avant", "apres", lineterm="", n=2))
    SORTIE_DIFF.write_text("\n".join(diff), encoding="utf-8")
    print(f"diff : {len(diff)} lignes -> {SORTIE_DIFF}")
    print(f"ajoutees : {sum(1 for l in diff if l.startswith('+') and not l.startswith('+++'))}")
    if args.dry_run:
        print("DRY-RUN : rien écrit")
        return
    ecrire(apres)
    print("ECRIT", FICHIER)


if __name__ == "__main__":
    main()
