"""P4-ab (04/12) — ArtifactCard (components/chat/artifact-card.tsx, CC 30) :
quatre composants feuille, corps VERBATIM coupes du HEAD 736a7a1 ; les deux
sous-blocs (statut, actions) sont remplaces DANS l'en-tete par bornes
textuelles, jamais par recopie.

ArtifactCard ne garde que l'etat (imgError), les cinq derivations, la coquille
de carte et les deux appels de feuille.

Usage : python p4ab_artifact_card_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/artifact-card.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4ab-artifact-card-dry-run.diff")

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


FEUILLES = '''// ── Feuilles d'ArtifactCard (audit CRAP 2026-11, P4-ab) : en-tête, statut,
// actions et zone d'aperçu en composants. Corps VERBATIM : seules les
// références sorties de portée sont reprises (liste dans la preuve).

interface EnTeteArtefactProps {
  artifact: Artifact;
  isGenerating: boolean;
  isRendering: boolean;
  isError: boolean;
  onOpen: (artifact: Artifact) => void;
  onRetry: (artifactId: string) => void;
}

interface StatutArtefactProps {
  artifact: Artifact;
  isGenerating: boolean;
  isRendering: boolean;
  isError: boolean;
}

interface ActionsArtefactProps {
  artifact: Artifact;
  isError: boolean;
  onRetry: (artifactId: string) => void;
}

interface ZoneApercuProps {
  artifact: Artifact;
  isError: boolean;
  isGenerating: boolean;
  isRendering: boolean;
  hasThumb: boolean;
  showStream: boolean;
  streamingContent?: string;
  setImgError: (valeur: boolean) => void;
}

/** Ligne de statut : génération, rendu, erreur, ou type · taille · heure. */
function StatutArtefact({ artifact, isGenerating, isRendering, isError }: StatutArtefactProps) {
  return (
@@statut@@  );
}

/** Actions de la carte (réessayer, ouvrir dans un onglet, télécharger). */
function ActionsArtefact({ artifact, isError, onRetry }: ActionsArtefactProps) {
  return (
@@actions@@  );
}

/** En-tête : bouton d'ouverture, badge de version et actions. */
function EnTeteArtefact({
  artifact,
  isGenerating,
  isRendering,
  isError,
  onOpen,
  onRetry,
}: EnTeteArtefactProps) {
  return (
@@entete@@  );
}

/** Zone d'aperçu : erreur, vignette, source en vol, attente, extrait. */
function ZoneApercu({
  artifact,
  isError,
  isGenerating,
  isRendering,
  hasThumb,
  showStream,
  streamingContent,
  setImgError,
}: ZoneApercuProps) {
  return (
    <>
@@apercu@@    </>
  );
}

'''

# nom, premiere ligne (1-based), derniere ligne (1-based), nb attendu,
# texte exact de la premiere ligne, texte exact de la derniere ligne
BLOCS = [
    ("entete", 103, 204, 102,
     '      <div className="flex items-center gap-2.5 px-3 py-2.5">', "      </div>"),
    ("statut", 119, 147, 29,
     '            <span className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">',
     "            </span>"),
    ("actions", 165, 203, 39,
     '        <div className="flex shrink-0 items-center gap-0.5">', "        </div>"),
    ("apercu", 207, 261, 55, "      {isError ? (", "      ) : null}"),
]

SITES = {
    "entete": """      <EnTeteArtefact
        artifact={artifact}
        isGenerating={isGenerating}
        isRendering={isRendering}
        isError={isError}
        onOpen={onOpen}
        onRetry={onRetry}
      />""",
    "apercu": """      <ZoneApercu
        artifact={artifact}
        isError={isError}
        isGenerating={isGenerating}
        isRendering={isRendering}
        hasThumb={hasThumb}
        showStream={showStream}
        streamingContent={streamingContent}
        setImgError={setImgError}
      />""",
}


def extraire_bloc(lignes, nom, debut, fin, attendu, premiere, derniere):
    if lignes[debut - 1] != premiere:
        _echec(f"{nom} : ligne {debut} = {lignes[debut - 1]!r}, attendu {premiere!r}")
    if lignes[fin - 1] != derniere:
        _echec(f"{nom} : ligne {fin} = {lignes[fin - 1]!r}, attendu {derniere!r}")
    if fin - debut + 1 != attendu:
        _echec(f"{nom} : {fin - debut + 1} lignes, {attendu} attendues")
    return lignes[debut - 1:fin]


def remplacer_plage(bloc, nom, ouverture, fermeture, nouveau):
    """Remplace une plage par bornes TEXTUELLES (prefixe de ligne) dans un bloc."""
    debuts = [k for k, l in enumerate(bloc) if l.startswith(ouverture)]
    if len(debuts) != 1:
        _echec(f"{nom} : ouverture {ouverture!r} en {len(debuts)} exemplaire(s)")
    i = debuts[0]
    fermetures = [k for k in range(i + 1, len(bloc)) if bloc[k].startswith(fermeture)]
    if not fermetures:
        _echec(f"{nom} : fermeture {fermeture!r} introuvable apres la ligne {i}")
    bloc[i:fermetures[0] + 1] = [nouveau]


def corps_verbatim(lignes):
    """Tranches qui doivent se retrouver TELLES QUELLES dans le fichier livre."""
    return [
        ("statut (119-147)", lignes[118:147]),
        ("actions (165-203)", lignes[164:203]),
        ("apercu (207-261)", lignes[206:261]),
        ("entete : avant statut (103-118)", lignes[102:118]),
        ("entete : entre statut et actions (148-164)", lignes[147:164]),
        ("entete : apres actions (204)", lignes[203:204]),
    ]


def transformer(txt: str) -> str:
    if "***" in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (triple etoile)")
    if "..." in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (points de suspension)")
    lignes = txt.split("\n")
    if len(lignes) != 265 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 264 attendues (HEAD 736a7a1)")

    blocs = {}
    for nom, debut, fin, attendu, premiere, derniere in BLOCS:
        blocs[nom] = extraire_bloc(lignes, nom, debut, fin, attendu, premiere, derniere)

    remplacer_plage(blocs["entete"], "entete", '            <span className="mt-0.5 flex',
                    "            </span>",
                    "            <StatutArtefact\n"
                    "              artifact={artifact}\n"
                    "              isGenerating={isGenerating}\n"
                    "              isRendering={isRendering}\n"
                    "              isError={isError}\n"
                    "            />")
    # Le second <span ...> de l'en-tete est la LIGNE DE STATUT deja remplacee :
    # la plage des actions se borne sur son ouverture de div.
    remplacer_plage(blocs["entete"], "entete",
                    '        <div className="flex shrink-0 items-center gap-0.5">', "        </div>",
                    "        <ActionsArtefact\n"
                    "          artifact={artifact}\n"
                    "          isError={isError}\n"
                    "          onRetry={onRetry}\n"
                    "        />")

    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}
    if marques != set(blocs):
        _echec(f"marques {sorted(marques)} != corps {sorted(blocs)}")
    for nom in sorted(blocs):
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, "".join(l + "\n" for l in blocs[nom]))
    if "@@" in feuilles:
        _echec("marque non substituee")

    remplacements = []
    for nom in SITES:
        debut, fin = next((b[1], b[2]) for b in BLOCS if b[0] == nom)
        remplacements.append((debut - 1, fin - 1, SITES[nom].split("\n")))
    for i, j, texte in sorted(remplacements, reverse=True):
        lignes[i:j + 1] = texte

    sortie = "\n".join(lignes)

    ancre = "export function ArtifactCard({"
    if sortie.count(ancre) != 1:
        _echec(f"ancre de la coquille : {sortie.count(ancre)} occurrence(s)")
    sortie = sortie.replace(ancre, feuilles + ancre)

    for garde, attendu in (
        ("function EnTeteArtefact(", 1),
        ("function StatutArtefact(", 1),
        ("function ActionsArtefact(", 1),
        ("function ZoneApercu(", 1),
        ("<EnTeteArtefact", 1),
        ("<ZoneApercu", 1),
        ("<StatutArtefact", 1),
        ("<ActionsArtefact", 1),
        ("KIND_TINT[artifact.kind]", 1),
        ("onError={() => setImgError(true)}", 1),
        ("const [imgError, setImgError] = useState(false);", 1),
        ("codePreviewTail(streamingContent!)", 1),
        ("const hasThumb = !!artifact.thumbnailUrl && !imgError;", 1),
    ):
        if sortie.count(garde) != attendu:
            _echec(f"apres : « {garde} » en {sortie.count(garde)} exemplaire(s), {attendu} attendu(s)")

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
    print(f"retirees : {sum(1 for l in diff if l.startswith('-') and not l.startswith('---'))}")
    if args.dry_run:
        print("DRY-RUN : rien ecrit")
        return
    ecrire(apres)
    print("ECRIT", FICHIER)


if __name__ == "__main__":
    main()
