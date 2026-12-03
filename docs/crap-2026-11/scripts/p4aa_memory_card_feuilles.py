"""P4-aa (04/12) — MemoryCard (settings/memory-card.tsx, CC 30) : etat et gestes
dans un hook, blocs d'affichage en composants feuille, corps VERBATIM coupes du
HEAD e1eb9d0 (reprises comptees : seules les references sorties de portee
changent de nom).

Egalement deux fonctions pures pour les cadrans de la pastille (tonalite et
libelle) : le corps du ternaire reste VERBATIM, seules les deux bordures de
declaration changent (regle 6h : `return (` obligatoire, ASI).

MemoryCard ne garde que la coquille : un hook, l'en-tete, l'apprentissage,
la zone de notes, le pied. Les reprises sont faites PAR PLAGE DE LIGNES du
bloc extrait, jamais par recopie : aucun corps n'est retape.

Usage : python p4aa_memory_card_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/memory-card.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4aa-memory-card-dry-run.diff")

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


FEUILLES = '''// ── Feuilles de MemoryCard (audit CRAP 2026-11, P4-aa) : état et gestes dans
// un hook, blocs d'affichage en composants. Corps VERBATIM : seules les
// références sorties de portée sont reprises (liste dans la preuve).

/** Tonalité de la pastille : un état vide est NEUTRE. */
function tonaliteMemoire(enabled: boolean, notesValue: string): PastilleTone {
  return (
@@ton@@  );
}

/** Libellé de la pastille, même règle que la tonalité. */
function libelleMemoire(enabled: boolean, notesValue: string): string {
  return (
@@libelle@@  );
}

/** Brouillon, compteur et gestes de la mémoire (bascules verrouillées). */
function useMemoireChamps({ state, onSetEnabled, onSetAuto, onSaveNotes }: MemoryCardProps) {
@@champs@@
  return {
    setDraft,
    saving,
    toggling,
    notesValue,
    maxChars,
    remaining,
    dirty,
    enabled,
    autoLearn,
    toggleEnabled,
    toggleAuto,
    saveNotes,
    erase,
  };
}

interface EnteteMemoireProps {
  enabled: boolean;
  notesValue: string;
  toggling: boolean;
  toggleEnabled: (v: boolean) => Promise<void>;
}

/** En-tête : icône, pastille d'état et interrupteur. */
function EnteteMemoire({ enabled, notesValue, toggling, toggleEnabled }: EnteteMemoireProps) {
  return (
@@entete@@  );
}

interface LigneApprentissageProps {
  enabled: boolean;
  autoLearn: boolean;
  toggling: boolean;
  toggleAuto: (v: boolean) => Promise<void>;
}

/** Préférence d'apprentissage automatique (inerte si la mémoire est éteinte). */
function LigneApprentissage({ enabled, autoLearn, toggling, toggleAuto }: LigneApprentissageProps) {
  return (
@@apprentissage@@  );
}

interface PiedMemoireProps {
  enabled: boolean;
  notesValue: string;
  maxChars: number;
  remaining: number;
  dirty: boolean;
  saving: boolean;
  erase: () => Promise<void>;
  saveNotes: () => Promise<void>;
}

/** Pied : effacement, compteur de caractères et enregistrement. */
function PiedMemoire({
  enabled,
  notesValue,
  maxChars,
  remaining,
  dirty,
  saving,
  erase,
  saveNotes,
}: PiedMemoireProps) {
  return (
@@pied@@  );
}

'''

# nom, premiere ligne (1-based), derniere ligne (1-based), nb attendu,
# texte exact de la premiere ligne, texte exact de la derniere ligne
BLOCS = [
    ("champs", 32, 74, 43,
     "  // Lot 3 (audit L3-2) : brouillon matérialisé UNIQUEMENT sur frappe —",
     "  };"),
    ("entete", 83, 120, 38,
     '      <div className="flex items-center justify-between gap-3">',
     "      </div>"),
    ("apprentissage", 124, 145, 22, "      <Label", "      </Label>"),
    ("pied", 156, 195, 40,
     '      <div className="mt-1.5 flex items-center justify-between">',
     "      </div>"),
]

SITES = {
    "entete": """      <EnteteMemoire
        enabled={enabled}
        notesValue={notesValue}
        toggling={toggling}
        toggleEnabled={toggleEnabled}
      />""",
    "apprentissage": """      <LigneApprentissage
        enabled={enabled}
        autoLearn={autoLearn}
        toggling={toggling}
        toggleAuto={toggleAuto}
      />""",
    "pied": """
      <PiedMemoire
        enabled={enabled}
        notesValue={notesValue}
        maxChars={maxChars}
        remaining={remaining}
        dirty={dirty}
        saving={saving}
        erase={erase}
        saveNotes={saveNotes}
      />""",
}

APPELS = """  const {
    setDraft,
    saving,
    toggling,
    notesValue,
    maxChars,
    remaining,
    dirty,
    enabled,
    autoLearn,
    toggleEnabled,
    toggleAuto,
    saveNotes,
    erase,
  } = useMemoireChamps({ state, onSetEnabled, onSetAuto, onSaveNotes });"""


def extraire_bloc(lignes, nom, debut, fin, attendu, premiere, derniere):
    if lignes[debut - 1] != premiere:
        _echec(f"{nom} : ligne {debut} = {lignes[debut - 1]!r}, attendu {premiere!r}")
    if lignes[fin - 1] != derniere:
        _echec(f"{nom} : ligne {fin} = {lignes[fin - 1]!r}, attendu {derniere!r}")
    if fin - debut + 1 != attendu:
        _echec(f"{nom} : {fin - debut + 1} lignes, {attendu} attendues")
    return lignes[debut - 1:fin]


def remplacer_plage(bloc, nom, ouverture, fermeture, nouveau):
    if bloc.count(ouverture) != 1:
        _echec(f"{nom} : ouverture {ouverture!r} en {bloc.count(ouverture)} exemplaire(s)")
    i = bloc.index(ouverture)
    j = bloc.index(fermeture, i + 1)
    bloc[i:j + 1] = [nouveau]


def corps_verbatim(lignes):
    """Tranches qui doivent se retrouver TELLES QUELLES dans le fichier livre."""
    return [
        ("champs (32-74)", lignes[31:74]),
        ("pastille : ton (96-102)", lignes[95:102]),
        ("pastille : libelle (105-109)", lignes[104:109]),
        ("entete : avant pastille (83-94)", lignes[82:94]),
        ("entete : apres pastille (111-120)", lignes[110:120]),
        ("apprentissage (124-145)", lignes[123:145]),
        ("pied (156-195)", lignes[155:195]),
    ]


def transformer(txt: str) -> str:
    if "***" in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (triple etoile)")
    if "..." in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (points de suspension)")
    lignes = txt.split("\n")
    if len(lignes) != 199 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 198 attendues (HEAD e1eb9d0)")

    blocs = {}
    for nom, debut, fin, attendu, premiere, derniere in BLOCS:
        blocs[nom] = extraire_bloc(lignes, nom, debut, fin, attendu, premiere, derniere)

    # Cadrans de la pastille : corps extrait VERBATIM, bordures de declaration.
    ton = extraire_bloc(lignes, "ton", 96, 102, 7,
                        "              !enabled", '                    "off"')
    libelle = extraire_bloc(lignes, "libelle", 105, 109, 5,
                            "              !enabled", '                  : "vide"')

    remplacer_plage(blocs["entete"], "entete", "            tone={", "            }",
                    "            tone={tonaliteMemoire(enabled, notesValue)}")
    remplacer_plage(blocs["entete"], "entete", "            label={", "            }",
                    "            label={libelleMemoire(enabled, notesValue)}")

    corps = dict(blocs)
    corps["ton"] = ton
    corps["libelle"] = libelle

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
        _echec("marque non substituee")

    # Sites : les trois blocs d'affichage, puis etat + gestes remplaces par le hook.
    remplacements = []
    for nom in SITES:
        debut, fin = next((b[1], b[2]) for b in BLOCS if b[0] == nom)
        remplacements.append((debut - 1, fin - 1, SITES[nom].split("\n")))
    remplacements.append((31, 73, APPELS.split("\n")))
    for i, j, texte in sorted(remplacements, reverse=True):
        lignes[i:j + 1] = texte

    sortie = "\n".join(lignes)

    ancre = "export function MemoryCard({"
    if sortie.count(ancre) != 1:
        _echec(f"ancre de la coquille : {sortie.count(ancre)} occurrence(s)")
    sortie = sortie.replace(ancre, feuilles + ancre)

    impot = 'import { Pastille } from "@/components/settings/bits";'
    if sortie.count(impot) != 1:
        _echec(f"import bits : {sortie.count(impot)} occurrence(s)")
    sortie = sortie.replace(
        impot,
        'import { Pastille, type PastilleTone } from "@/components/settings/bits";',
    )

    for garde, attendu in (
        ("function useMemoireChamps(", 1),
        ("function tonaliteMemoire(", 1),
        ("function libelleMemoire(", 1),
        ("<EnteteMemoire", 1),
        ("<LigneApprentissage", 1),
        ("<PiedMemoire", 1),
        ("tone={tonaliteMemoire(enabled, notesValue)}", 1),
        ("label={libelleMemoire(enabled, notesValue)}", 1),
        ("= useMemoireChamps({ state, onSetEnabled, onSetAuto, onSaveNotes });", 1),
        ("const toggleEnabled = async (v: boolean)", 1),
        ("  // Lot 3 (audit L3-2)", 1),
        ("<Textarea", 1),
        ("const [draft, setDraft] = useState<string | null>(null);", 1),
        ("const notesValue = draft", 1),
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
