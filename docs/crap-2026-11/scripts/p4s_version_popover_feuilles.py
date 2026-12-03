"""P4-s (03/12) — VersionPopover (components/chat/version-popover.tsx, CC 43) : 9 feuilles
(2 fonctions pures, 1 hook, 6 composants), corps VERBATIM découpés du HEAD 0b9a0b3
(aucun renommage). Fichier CRLF : la réécriture conserve le format.

VersionPopover garde sa signature, sa fonction et son JSX de coquille : Popover + déclencheur
+ PopoverContent (ouvrant, attributs et le commentaire C-04 verbatim), et deux appels de
feuilles dans le contenu. Tout le reste descend :
  appliquerEtiquette / appliquerEpingle — les deux ternaires imbriqués `prev ? prev.map ? : prev`
                        (l'expression seule part ; les callbacks gardent leur if d'erreur) ;
  useJournalVersions   — les 5 états (open, versions, selectedId, editingId, draft, restoring),
                        fetchVersions, handleOpenChange, selected/current et les 4 callbacks
                        (commitLabel, togglePin, restore, download). Les setters sont créés
                        DANS le hook : tableaux de deps des useCallback INCHANGÉS
                        (exhaustive-deps reste muet) ; useToast est appelé dans le hook ;
  EnteteVersions       — l'en-tête (nom, nombre de versions, rappel du double-clic) ;
  CorpsVersions        — le listbox : chargement, journal vide, lignes ; la ligne devient
                        LigneVersion (key passée à l'appel) ;
  LigneVersion         — dérivations isCurrent/isSelected/isEditing + rangée (cn, claviers,
                        ↩, version, date) ; l'étoile et l'étiquette partent en feuilles ;
  EtoileVersion        — le bouton étoile (stopPropagation + togglePin) ;
  EtiquetteVersion     — texte entre guillemets ou champ d'édition inline (fragment) ;
  PiedVersions         — restaurer la sélection / télécharger.

Usage : python p4s_version_popover_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/version-popover.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4s-dry-run.diff")

BRUT = FICHIER.read_bytes()
CRLF = b"\r\n" in BRUT


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes((txt.replace("\n", "\r\n") if CRLF else txt).encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = """type JournalVersions = ReturnType<typeof useJournalVersions>;

/** Applique une étiquette à une version du journal (les autres lignes restent identiques). */
function appliquerEtiquette(
  prev: Artifact[] | null,
  id: string,
  label: string | undefined
): Artifact[] | null {
  return prev ? prev.map((v) => (v.id === id ? { ...v, label } : v)) : prev;
}

/** Applique l'épingle d'une version au journal. */
function appliquerEpingle(prev: Artifact[] | null, updated: Artifact): Artifact[] | null {
  return prev ? prev.map((v) => (v.id === updated.id ? { ...v, pinned: updated.pinned } : v)) : prev;
}

/** Journal des versions : ouverture, chargement, sélection, étiquette, épingle, restauration, téléchargement. */
function useJournalVersions(artifact: Artifact) {
@@toast@@@@etats@@
@@fetch@@
@@ouverture@@
@@selection@@
@@etiquette_a@@          setVersions((prev) => appliquerEtiquette(prev, target.id, res.artifact!.label));
@@etiquette_b@@
@@epingle_a@@          setVersions((prev) => appliquerEpingle(prev, updated));
@@epingle_b@@
@@restauration@@
@@telechargement@@
  return {
    open,
    versions,
    selectedId,
    setSelectedId,
    editingId,
    setEditingId,
    draft,
    setDraft,
    restoring,
    selected,
    current,
    handleOpenChange,
    commitLabel,
    togglePin,
    restore,
    download,
  };
}

/** En-tête : nom du fichier, nombre de versions, rappel du double-clic. */
function EnteteVersions({ artifact, journal }: { artifact: Artifact; journal: JournalVersions }) {
  const { versions } = journal;
  return (
@@entete@@  );
}

/** Corps du popover : chargement, journal vide, ou lignes (la plus récente en tête). */
function CorpsVersions({ artifact, journal }: { artifact: Artifact; journal: JournalVersions }) {
  const { versions } = journal;
  return (
@@corps_a@@            [...versions].reverse().map((v) => (
              <LigneVersion key={v.id} v={v} artifact={artifact} journal={journal} />
            ))
@@corps_b@@  );
}

/** Une ligne du journal : étoile, ↩ de restauration, version, date relative, étiquette. */
function LigneVersion({
  v,
  artifact,
  journal,
}: {
  v: Artifact;
  artifact: Artifact;
  journal: JournalVersions;
}) {
  const { selectedId, editingId, setSelectedId, setEditingId, setDraft } = journal;
@@ligne_a@@                  <EtoileVersion v={v} journal={journal} />
@@ligne_b@@                  <EtiquetteVersion v={v} isEditing={isEditing} journal={journal} />
@@ligne_c@@}

/** Étoile d'épinglage : le clic ne remonte pas à la ligne (stopPropagation). */
function EtoileVersion({ v, journal }: { v: Artifact; journal: JournalVersions }) {
  const { togglePin } = journal;
  return (
@@etoile@@  );
}

/** Étiquette d'une ligne : texte entre guillemets, ou champ d'édition inline. */
function EtiquetteVersion({
  v,
  isEditing,
  journal,
}: {
  v: Artifact;
  isEditing: boolean;
  journal: JournalVersions;
}) {
  const { draft, setDraft, setEditingId, commitLabel } = journal;
  return (
    <>
@@etiquette_ligne@@    </>
  );
}

/** Pied : restaurer la version sélectionnée, ou télécharger. */
function PiedVersions({ journal }: { journal: JournalVersions }) {
  const { selected, current, restoring, restore, download } = journal;
  return (
@@pied@@  );
}

"""

SIGNATURE = "}: VersionPopoverProps) {\n"
FIN = "  );\n}\n"
ANCRE_ORCH = "export function VersionPopover("

# (nom, a, b, préfixe_ligne_a, préfixe_ligne_b-1) — indice 0 = ligne 55.
TRANCHES = [
    ("toast", 0, 1, "  const { toast } = useToast();", "  const { toast } = useToast();"),
    ("etats", 1, 7, "  const [open, setOpen]", "  const [restoring, setRestoring]"),
    ("fetch", 8, 18, "  /** Charge le journal", "  }, [artifact.conversationId, artifact.key]);"),
    ("ouverture", 19, 35, "  /**", "  );"),
    ("selection", 36, 38, "  const selected = versions?.find", "  const current = versions?.find"),
    ("etiquette_a", 39, 50, "  /** Étiqueter", "          }"),
    ("etiquette_b", 55, 61, "        }", "  );"),
    ("epingle_a", 62, 74, "  /** Épingler / détacher", "          const updated = res.artifact!;"),
    ("epingle_b", 79, 84, "        }", "  );"),
    ("restauration", 85, 107, "  /** Restaurer", "  }, [selected, current, artifact, toast]);"),
    ("telechargement", 108, 113, "  /** Télécharger", "  }, [selected, artifact]);"),
    ("entete", 129, 137, "        <div className=\"border-b border-border/60 px-3 py-2\">", "        </div>"),
    ("corps_a", 139, 153, "        <div", "          ) : ("),
    ("ligne_a", 154, 178, "              const isCurrent = v.version === artifact.version;", "                  {/* Étoile = épinglée (jamais purgée) */}"),
    ("etoile", 178, 197, "                  <button", "                  </button>"),
    ("ligne_b", 197, 216, "                  {/* ↩ = née d'une restauration */}", "                  {/* Étiquette : texte ou édition inline (double-clic) */}"),
    ("etiquette_ligne", 216, 236, "                  {isEditing ? (", "                  )}"),
    ("ligne_c", 236, 238, "                </div>", "              );"),
    ("corps_b", 239, 241, "          )}", "        </div>"),
    ("pied", 243, 270, "        <div className=\"flex items-center justify-between gap-2 border-t border-border/60 px-3 py-2\">", "        </div>"),
]
GARDEES = {
    7: "",
    18: "",
    35: "",
    38: "",
    61: "",
    84: "",
    107: "",
    113: "",
    114: "  return (",
    128: "",
    137: "",
    138: "        {/* Journal : une ligne = étoile / ↩ / vN / date / étiquette */}",
    241: "",
    242: "        {/* Pied : les deux seules actions — restaurer et télécharger */}",
    270: "      </PopoverContent>",
    271: "    </Popover>",
}
REMPLACEMENTS = {
    0: (113, "  const journal = useJournalVersions(artifact);\n  const { open, handleOpenChange } = journal;\n"),
    129: (137, "          <EnteteVersions artifact={artifact} journal={journal} />\n"),
    139: (241, "          <CorpsVersions artifact={artifact} journal={journal} />\n"),
    243: (270, "          <PiedVersions journal={journal} />\n"),
}


def tranche(lignes, a: int, b: int, debut: str, fin: str) -> str:
    if not lignes[a].startswith(debut):
        _echec(f"corps ligne {a} : « {lignes[a][:70]} » au lieu de « {debut[:70]} »")
    if not lignes[b - 1].startswith(fin):
        _echec(f"corps ligne {b - 1} : « {lignes[b - 1][:70]} » au lieu de « {fin[:70]} »")
    return "".join(l + "\n" for l in lignes[a:b])


def trancher_corps(chunk: str):
    lignes = chunk.split("\n")
    if len(lignes) != 273 or lignes[-1] != "":
        _echec(f"corps : {len(lignes) - 1} lignes, 272 attendues (l. 55-326 ; l. 327 = ancre de fin)")
    for i, prefixe in GARDEES.items():
        if not lignes[i].startswith(prefixe):
            _echec(f"ligne gardée {i} : « {lignes[i][:70]} » au lieu de « {prefixe[:70]} »")
    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = tranche(lignes, a, b, debut, fin)
    sortie = []
    i = 0
    while i < 272:
        if i in REMPLACEMENTS:
            b, texte = REMPLACEMENTS[i]
            sortie.append(texte)
            i = b
        else:
            sortie.append(lignes[i] + "\n")
            i += 1
    corps_txt = "".join(sortie)
    # Les blocs retirés laissent des lignes vides consécutives ; l'original n'en a
    # jamais deux de suite (asserté) : on replie, corps de l'orchestrateur seulement.
    if "\n\n\n" in chunk:
        _echec("l'original contient des lignes vides consécutives — repli impossible")
    while "\n\n\n" in corps_txt:
        corps_txt = corps_txt.replace("\n\n\n", "\n\n")
    return corps, corps_txt


def transformer(txt: str) -> str:
    spreads = ("{ ...v, label }", "{ ...v, pinned: updated.pinned }", "[...versions]")

    def gabarit_sain(nom_gab: str, gabarit: str) -> None:
        if "***" in gabarit:
            _echec(f"{nom_gab} : gabarit corrompu (« *** »)")
        reste = gabarit
        for s in spreads:  # les spreads JS sont légitimes ; tout autre « ... » = code élidé
            reste = reste.replace(s, "")
        if "..." in reste:
            _echec(f"{nom_gab} : gabarit corrompu (« ... »)")

    for nom_gab, gabarit in (("FEUILLES", FEUILLES),
                             *((f"remplacement {k}", v[1]) for k, v in REMPLACEMENTS.items())):
        gabarit_sain(nom_gab, gabarit)
    if txt.count(SIGNATURE) != 1:
        _echec(f"signature VersionPopover : {txt.count(SIGNATURE)} occurrence(s)")
    p = txt.index(SIGNATURE) + len(SIGNATURE)
    k = txt.find(FIN, p)
    if k < 0:
        _echec("fin du composant : introuvable après la signature")
    corps, nouveau_corps = trancher_corps(txt[p:k])
    txt = txt[:p] + nouveau_corps + txt[k:]

    if txt.count(ANCRE_ORCH) != 1:
        _echec(f"ancre orchestrateur : {txt.count(ANCRE_ORCH)} occurrence(s)")
    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}  # deux marques collées → jeton vide, ignoré
    if marques != set(corps):
        _echec(f"marques {sorted(marques)} ≠ corps {sorted(corps)}")
    for nom, valeur in corps.items():
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@" in feuilles:
        _echec("marque non substituée")
    return txt.replace(ANCRE_ORCH, feuilles + ANCRE_ORCH)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    original = charger()
    transforme = transformer(original)
    if args.dry_run:
        diff = list(difflib.unified_diff(
            original.splitlines(), transforme.splitlines(), "avant", "apres", lineterm=""
        ))
        SORTIE_DIFF.parent.mkdir(parents=True, exist_ok=True)
        SORTIE_DIFF.write_bytes(("\n".join(diff) + "\n").encode("utf-8"))
        plus = sum(1 for l in diff if l.startswith("+") and not l.startswith("+++"))
        moins = sum(1 for l in diff if l.startswith("-") and not l.startswith("---"))
        print(f"dry-run : {original.count(chr(10))} -> {transforme.count(chr(10))} lignes ; "
              f"-{moins} / +{plus} ; diff complète dans {SORTIE_DIFF}")
        i = transforme.index("type JournalVersions")
        print("\n===== FEUILLES + ORCHESTRATEUR APRES =====")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
