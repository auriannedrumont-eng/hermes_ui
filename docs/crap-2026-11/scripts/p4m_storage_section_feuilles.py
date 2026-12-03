"""P4-m (03/12) — StorageSection (components/settings/storage-section.tsx, CC 54) :
6 feuilles de fonction, corps VERBATIM découpés du HEAD (aucun renommage) ; les
commentaires qui PRÉCÈDENT un callback restent au site d'appel, ceux qui sont
DANS un corps partent avec lui. Tout l'état reste dans l'orchestrateur : ses
valeurs passent en deps déstructurés sous le MÊME NOM (types Dispatch /
SetStateAction / RefObject déjà importés par le fichier), le useCallback /
useMemo d'origine devient un wrapper — tableau de deps INCHANGÉ. Les noms des
feuilles diffèrent des consts locales : une feuille homonyme serait masquée
par la const de l'orchestrateur (appel récursif).

Six corps coupés par ancres (lignes de corps assertées, HEAD f5de2ac) :
  demandeInventaire (l. 678-700, 23 lignes) -> chargerInventaire(deps, silencieux)
  resultatsDe      (l. 741-742,  2 lignes) -> resultatsDuGroupe(qNorm, type, g)
                     — l'ancre avale `      ),` (parenthèse de filter + virgule
                     d'argument) ; la feuille RÉÉMET la parenthèse, puis ferme
                     son `return (` ;
  totaux           (l. 749-758, 10 lignes) -> totauxDe(groupes, entries, maxByDoc)
  undo             (l. 775-805, 31 lignes) -> annulerSuppression(deps, token, bytes, n)
  deleteVersion    (l. 811-860, 50 lignes) -> supprimerVersion(deps, e)
  cleanProject     (l. 864-913, 50 lignes) -> nettoyerProjet(deps, g)
StorageSection garde signature, props, tout l'état, pushToast, fetchEntries,
l'effet de montage, finFiltrage et le JSX (verbatim).

Usage : python p4m_storage_section_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/storage-section.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4m-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


def extraire(txt: str, nom: str, signature: str, fermeture: str, attendu: int,
             wrapper: str) -> tuple:
    """Coupe [signature .. fermeture) de txt : `signature` (unique) et
    `fermeture` (en DÉBUT de ligne) sont avalées, le corps (`attendu` lignes)
    part en feuille, `wrapper` remplace le tout."""
    if txt.count(signature) != 1:
        _echec(f"{nom} : signature {txt.count(signature)} occurrence(s)")
    i0 = txt.index(signature)
    i = i0 + len(signature)
    k = txt.find("\n" + fermeture, i)
    if k < 0:
        _echec(f"{nom} : fermeture introuvable en début de ligne")
    j = k + 1
    corps = txt[i:j]
    if corps.count("\n") != attendu:
        _echec(f"{nom} : corps de {corps.count(chr(10))} lignes, {attendu} attendues")
    return txt[:i0] + wrapper + txt[j + len(fermeture):], corps


# ── Gabarits frappés à la main (contrairement aux corps) ──────────────────────
FEUILLES = """// ── Feuilles de fonction de StorageSection (audit CRAP 2026-11, P4-m) ──────
// Corps VERBATIM déplacés de l'orchestrateur (aucun renommage) ; les
// commentaires qui PRÉCÈDENT un callback restent au site d'appel, ceux qui
// sont DANS un corps partent avec lui. Tout l'état reste dans StorageSection :
// ses valeurs passent en deps déstructurés sous le MÊME NOM, le useCallback /
// useMemo d'origine devient un wrapper — tableau de deps inchangé. Les noms
// des feuilles diffèrent des consts de l'orchestrateur : une feuille homonyme
// serait masquée par la const locale (appel récursif).
//   chargerInventaire   — la demande d'inventaire au service (chien de garde 8 s) ;
//   resultatsDuGroupe   — les lignes d'un groupe sous le filtre courant (§4.2) ;
//   totauxDe            — les compteurs globaux (docs, octets, récupérables) ;
//   annulerSuppression  — storage:undo (bandeau « Annuler » 7 s, §4.5) ;
//   supprimerVersion    — storage:deleteVersion (verrou global, chien de garde) ;
//   nettoyerProjet      — storage:cleanProject (verrou global, chien de garde).

/** Une ligne des bandeaux d'annulation (même forme que l'état toasts). */
type ToastStockage = StorageToastsProps["toasts"][number];

type DepsInventaire = {
  mountedRef: RefObject<boolean>;
  reqSeqRef: RefObject<number>;
  setLoading: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string | null>>;
  setEntries: Dispatch<SetStateAction<StorageEntry[] | null>>;
};

/** Corps VERBATIM du useCallback demandeInventaire (P4-m). */
function chargerInventaire(
  { mountedRef, reqSeqRef, setLoading, setError, setEntries }: DepsInventaire,
  silencieux: boolean
) {
@@inventaire@@}

/** Corps VERBATIM du useCallback resultatsDe (P4-m) : l'appel filter, tel quel. */
function resultatsDuGroupe(qNorm: string, type: string, g: ProjectGroup) {
  return (
@@resultats@@    )
  );
}

/** Corps VERBATIM du useMemo totaux (P4-m). */
function totauxDe(groupes: ProjectGroup[], entries: StorageEntry[] | null, maxByDoc: Map<string, number>) {
@@totaux@@}

type DepsAnnulation = {
  mountedRef: RefObject<boolean>;
  setFreedTotal: Dispatch<SetStateAction<{ n: number; bytes: number }>>;
  pushToast: (t: Omit<ToastStockage, "key" | "expireAt">) => void;
};

type DepsMutationStockage = {
  busy: string | null;
  setBusy: Dispatch<SetStateAction<string | null>>;
  setFreedTotal: Dispatch<SetStateAction<{ n: number; bytes: number }>>;
  pushToast: (t: Omit<ToastStockage, "key" | "expireAt">) => void;
  mountedRef: RefObject<boolean>;
};

/** Corps VERBATIM du useCallback undo (P4-m). */
function annulerSuppression(
  { mountedRef, setFreedTotal, pushToast }: DepsAnnulation,
  token: string,
  bytes: number,
  n: number
) {
@@undo@@}

/** Corps VERBATIM de deleteVersion (P4-m). */
function supprimerVersion({ busy, setBusy, setFreedTotal, pushToast, mountedRef }: DepsMutationStockage, e: StorageEntry) {
@@delete@@}

/** Corps VERBATIM de cleanProject (P4-m). */
function nettoyerProjet({ busy, setBusy, setFreedTotal, pushToast, mountedRef }: DepsMutationStockage, g: ProjectGroup) {
@@clean@@}

"""

# ── Wrappers (les commentaires qui précèdent restent au site d'appel) ──────────
W_DEMANDE = """  const demandeInventaire = useCallback(
    (silencieux: boolean) =>
      chargerInventaire({ mountedRef, reqSeqRef, setLoading, setError, setEntries }, silencieux),
    []
  );
"""
W_RESULTATS = """  const resultatsDe = useCallback(
    (g: ProjectGroup) => resultatsDuGroupe(qNorm, type, g),
    [qNorm, type]
  );
"""
W_TOTAUX = "  const totaux = useMemo(() => totauxDe(groupes, entries, maxByDoc), [groupes, entries, maxByDoc]);\n"
W_UNDO = """  const undo = useCallback(
    (token: string, bytes: number, n: number) =>
      annulerSuppression({ mountedRef, setFreedTotal, pushToast }, token, bytes, n),
    [pushToast]
  );
"""
W_DELETE = """  const deleteVersion = (e: StorageEntry) =>
    supprimerVersion({ busy, setBusy, setFreedTotal, pushToast, mountedRef }, e);
"""
W_CLEAN = """  const cleanProject = (g: ProjectGroup) =>
    nettoyerProjet({ busy, setBusy, setFreedTotal, pushToast, mountedRef }, g);
"""

# ── Bandeau « Découpage en feuilles » (vague 7) : note P4-m ajoutée après lui ──
ANCRE_BANDEAU = "// fragment — aucun nœud DOM ajouté.\n"
NOTE_P4M = """//
// P4-m (audit CRAP 2026-11, 03/12) : les corps des callbacks lourds de
// l'orchestrateur partent en six feuilles de fonction (chargerInventaire,
// resultatsDuGroupe, totauxDe, annulerSuppression, supprimerVersion,
// nettoyerProjet) — corps VERBATIM, valeurs de l'orchestrateur en deps
// déstructurés sous le même nom, useCallback / useMemo d'origine en wrappers
// à deps inchangés. Tout l'état reste dans StorageSection ; DOM inchangé.
"""


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main (contrairement aux corps) —
    # un reste de saisie (« *** », « ... ») doit avorter AVANT toute écriture.
    gabarits = {"FEUILLES": FEUILLES, "NOTE_P4M": NOTE_P4M, "W_DEMANDE": W_DEMANDE,
                "W_RESULTATS": W_RESULTATS, "W_TOTAUX": W_TOTAUX, "W_UNDO": W_UNDO,
                "W_DELETE": W_DELETE, "W_CLEAN": W_CLEAN}
    for nom_gab, gabarit in gabarits.items():
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    corps = {}

    # 1. Six corps coupés du HEAD, dans l'ordre du fichier.
    txt, corps["inventaire"] = extraire(
        txt, "demandeInventaire",
        "  const demandeInventaire = useCallback((silencieux: boolean) => {\n",
        "  }, []);\n", 23, W_DEMANDE)
    txt, corps["resultats"] = extraire(
        txt, "resultatsDe",
        "  const resultatsDe = useCallback(\n    (g: ProjectGroup) =>\n",
        "      ),\n    [qNorm, type]\n  );\n", 2, W_RESULTATS)
    txt, corps["totaux"] = extraire(
        txt, "totaux", "  const totaux = useMemo(() => {\n",
        "  }, [groupes, entries, maxByDoc]);\n", 10, W_TOTAUX)
    txt, corps["undo"] = extraire(
        txt, "undo",
        "  const undo = useCallback(\n    (token: string, bytes: number, n: number) => {\n",
        "    },\n    [pushToast]\n  );\n", 31, W_UNDO)
    txt, corps["delete"] = extraire(
        txt, "deleteVersion", "  const deleteVersion = (e: StorageEntry) => {\n",
        "  };\n", 50, W_DELETE)
    txt, corps["clean"] = extraire(
        txt, "cleanProject", "  const cleanProject = (g: ProjectGroup) => {\n",
        "  };\n", 50, W_CLEAN)

    # 2. Gabarits substitués, insérés avant StorageSection.
    feuilles = FEUILLES
    attendues = set(feuilles.split("@@")[1::2])
    if attendues != set(corps):
        _echec(f"marques {sorted(attendues)} ≠ corps {sorted(corps)}")
    for nom, valeur in corps.items():
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@" in feuilles:
        _echec("marque non substituée")

    # 3. Bandeau : note P4-m.
    if txt.count(ANCRE_BANDEAU) != 1:
        _echec(f"bandeau : {txt.count(ANCRE_BANDEAU)} occurrence(s)")
    txt = txt.replace(ANCRE_BANDEAU, ANCRE_BANDEAU + NOTE_P4M)

    ancre = "export function StorageSection({ initialProject }"
    if txt.count(ancre) != 1:
        _echec(f"ancre StorageSection : {txt.count(ancre)} occurrence(s)")
    return txt.replace(ancre, feuilles + ancre)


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
        i = transforme.index("export function StorageSection(")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
