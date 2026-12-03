"""P4-r (03/12) — Sidebar (components/chat/sidebar.tsx, CC 44) : 10 feuilles, corps
VERBATIM découpés du HEAD 68bab3b (aucun renommage). Règle des commentaires : un
commentaire qui resterait ORPHELIN après le retrait de son bloc part avec lui
(en-tête du bloc trié, doc de l'état `fermes`, disable/enable eslint de l'effet de
recherche) ; celui qui précède une déclaration dont le site d'appel reste en place
reste au site d'appel (JSDoc d'ouvrirDossier).

Sidebar garde sa signature, ses props, l'état de la requête, le ref du champ de
recherche, les cibles de suppression, le renommage de conversation, la modale de
liaison, les sensors, actifs/archives, racines/sousDossiersDe, baseVide,
actionsDossier (UNE ligne frappée : onSousDossier reçoit commencerSousDossier) et
le JSX. Dix feuilles :
  useTriDossiers      — conversationsDe, réglage de tri (état + effet settings) et
                        conversationsDeTri (le useMemo et son disable-next-line tels quels) ;
  useRecherche        — messageHits, searching, q, enRecherche et l'effet de recherche
                        débouncé (son disable/enable set-state-in-effect va avec) ;
  itemPropsDe         — l'objet ConvItemShared (fonction pure) ;
  useNonRangees       — le useMemo des conversations sans dossier ;
  useRepliDossier     — fermes, basculer, estOuvert ; setFermes retourné pour
                        ouvrirDossierTrouve ;
  useRenommageDossier — renamingProjectId, projectRenameValue, startRename,
                        commitRename, editionDe ;
  useSousDossier      — creatingSubId, newSubName, creerSousDossier, creationDe et
                        commencerSousDossier (le corps d'actionsDossier.onSousDossier
                        devenu const nommé — ouvrant et fermant frappés à la main) ;
  ouvrirDossierTrouve — le corps d'ouvrirDossier (le wrapper garde son ouvrant/fermant) ;
  lierDossierDisque   — le corps d'ajoutDossier (idem) ;
  gererDragEnd        — le corps de handleDragEnd (idem).
Aucune ligne d'import touchée (Dispatch, SetStateAction, DragEndEvent, ConvItemShared,
ConversationMeta déjà importés).

Usage : python p4r_sidebar_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/sidebar.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4r-dry-run.diff")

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


FEUILLES = """// ── Feuilles de Sidebar (audit CRAP 2026-11, P4-r) : corps VERBATIM découpés du HEAD
// (aucun renommage) ; les valeurs passent par un objet `deps` déstructuré sous le
// MÊME NOM ; un commentaire qui resterait orphelin part avec son bloc, celui qui
// précède une déclaration restée en place reste au site d'appel.

/** Conversations d'un dossier (brutes) et triées selon le réglage « fork.projects.sort ». */
function useTriDossiers(deps: Pick<SidebarProps, "conversations">) {
  const { conversations } = deps;
@@tri_a@@
@@tri_b@@  return { conversationsDe, conversationsDeTri };
}

/** Recherche : requête affûtée (2 caractères ou plus), résultats dans les messages, indicateur. */
function useRecherche(deps: Pick<SidebarProps, "onSearchMessages"> & { query: string }) {
  const { query, onSearchMessages } = deps;
@@recherche_a@@
@@recherche_b@@  return { q, enRecherche, messageHits, searching };
}

/** Props partagées des lignes de conversation : ouverture, renommage, épingle, menu, déplacement. */
function itemPropsDe(
  deps: Pick<
    SidebarProps,
    | "conversations"
    | "projects"
    | "onOpen"
    | "onRename"
    | "onTogglePin"
    | "onMoveConversation"
    | "onExportConversation"
    | "onCopyConversationId"
  > & {
    setDeleteConvTarget: Dispatch<SetStateAction<ConversationMeta | null>>;
  }
): ConvItemShared {
  const {
    conversations,
    setDeleteConvTarget,
    onOpen,
    onRename,
    onTogglePin,
    onMoveConversation,
    onExportConversation,
    onCopyConversationId,
    projects,
  } = deps;
@@itemprops@@  return itemProps;
}

/** Conversations « Sans dossier » : épinglées d'abord, puis les plus récentes. */
function useNonRangees(conversations: ConversationMeta[]) {
@@nonrangees@@  return nonRangees;
}

/** Repli des dossiers (chevron) : basculer un dossier, savoir s'il est ouvert. */
function useRepliDossier() {
@@repli_a@@
@@repli_b@@  return { estOuvert, basculer, setFermes };
}

/** Renommage d'un dossier : identifiant et valeur en cours de saisie, validation, annulation. */
function useRenommageDossier(deps: Pick<SidebarProps, "projects" | "onRenameProject">) {
  const { projects, onRenameProject } = deps;
@@renommage_a@@
@@renommage_b@@@@renommage_c@@  return { startRename, editionDe };
}

/** Sous-dossier en cours de création (un niveau) : champ ouvert, validation, annulation. */
function useSousDossier(deps: Pick<SidebarProps, "onCreateProject">) {
  const { onCreateProject } = deps;
@@sous_a@@
@@sous_b@@@@sous_c@@  const commencerSousDossier = (id: string) => {
@@sous_d@@  };
  return { creationDe, commencerSousDossier };
}

/** Ouvre un dossier trouvé par la recherche : la requête s'efface, la lignée se déplie, la ligne vient à l'écran. */
function ouvrirDossierTrouve(
  deps: Pick<SidebarProps, "projects"> & {
    setQuery: Dispatch<SetStateAction<string>>;
    setFermes: Dispatch<SetStateAction<Set<string>>>;
  },
  id: string
) {
  const { projects, setQuery, setFermes } = deps;
@@ouvrir@@}

/** Liaison d'un dossier du disque : sélecteur natif du navigateur d'abord, modale maison en repli. */
async function lierDossierDisque(
  deps: Pick<SidebarProps, "onCreateProject"> & {
    setAttachDiskOpen: Dispatch<SetStateAction<boolean>>;
  }
) {
  const { onCreateProject, setAttachDiskOpen } = deps;
@@lier@@}

/** Fin de glisser-déposer : déposer une conversation sur un dossier, réordonner les racines. */
function gererDragEnd(
  deps: Pick<
    SidebarProps,
    "conversations" | "projects" | "onMoveConversation" | "onReorderProjects"
  >,
  event: DragEndEvent
) {
  const { conversations, projects, onMoveConversation, onReorderProjects } = deps;
@@dragend@@}

"""

SIGNATURE = "}: SidebarProps) {\n"
FIN = "  );\n}\n"
ANCRE_ORCH = "export function Sidebar("

# (nom, a, b, préfixe_ligne_a, préfixe_ligne_b-1) — indice 0 = ligne 388.
TRANCHES = [
    ("recherche_a", 2, 4, "  const [messageHits, setMessageHits]", "  const [searching, setSearching]"),
    ("renommage_a", 8, 10, "  const [renamingProjectId,", "  const [projectRenameValue,"),
    ("sous_a", 11, 13, "  const [creatingSubId,", "  const [newSubName,"),
    ("repli_a", 13, 15, "  /** Dossiers repliés", "  const [fermes, setFermes]"),
    ("tri_a", 19, 20, "  const conversationsDe = (id: string)", "  const conversationsDe = (id: string)"),
    ("tri_b", 21, 33, "  // Tri des conversations", "  );"),
    ("recherche_b", 34, 61, "  const q = query.trim();", "  /* eslint-enable react-hooks/set-state-in-effect */"),
    ("itemprops", 62, 75, "  const itemProps: ConvItemShared = {", "  };"),
    ("nonrangees", 81, 88, "  const nonRangees = useMemo(", "  );"),
    ("repli_b", 90, 98, "  const basculer = (id: string) =>", "  const estOuvert = (id: string) => !fermes.has(id);"),
    ("renommage_b", 99, 110, "  const startRename = (id: string) => {", "  };"),
    ("sous_b", 110, 126, "  const creerSousDossier = async () => {", "  };"),
    ("renommage_c", 126, 135, "  const editionDe = (id: string): EditionDossier | null =>", "      : null;"),
    ("sous_c", 135, 148, "  const creationDe = (id: string): CreationSousDossier | null =>", "      : null;"),
    ("ouvrir", 152, 163, "    const p = projects.find((x) => x.id === id);", "    }, 60);"),
    ("lier", 166, 172, "    const picked = await pickWindowsDirectory();", "    setAttachDiskOpen(true);"),
    ("dragend", 175, 188, "    const { active, over } = event;", "    }"),
    ("sous_d", 193, 195, "      setCreatingSubId(id);", '      setNewSubName("");'),
]
GARDEES = {
    0: '  const [query, setQuery] = useState("");',
    1: "  const champRecherche = useRef<HTMLInputElement>(null);",
    4: "  const [deleteConvTarget, setDeleteConvTarget]",
    5: "  const [deleteProjectTarget, setDeleteProjectTarget]",
    6: "  const [renamingId, setRenamingId]",
    7: '  const [renameValue, setRenameValue] = useState("");',
    10: "  const [attachDiskOpen, setAttachDiskOpen] = useState(false);",
    15: "  const sensors = useSensors(",
    16: "",
    17: "  const actifs = useMemo(",
    18: "  const archives = useMemo(",
    20: "",
    33: "",
    61: "",
    75: "",
    76: "  const racines = actifs",
    80: "    actifs.filter((p) => p.parentId === id).sort((a, b) => a.position - b.position);",
    88: "  const baseVide = conversations.length === 0 && projects.length === 0;",
    89: "",
    98: "",
    148: "",
    149: "  /** Résultat de recherche « dossier »",
    151: "  const ouvrirDossier = (id: string) => {",
    163: "  };",
    164: "",
    165: "  const ajoutDossier = async () => {",
    172: "  };",
    173: "",
    174: "  const handleDragEnd = (event: DragEndEvent) => {",
    188: "  };",
    189: "",
    190: "  const actionsDossier = {",
    191: "    onNouvelle: (id: string) => onNew(id),",
    192: "    onSousDossier: (id: string) => {",
    196: "    onRenommer: startRename,",
    200: "  };",
    201: "",
    202: "  return (",
    302: "    </DndContext>",
}
REMPLACEMENTS = {
    2: (4, ""),
    8: (10, ""),
    11: (13, ""),
    13: (15, ""),
    19: (20, "  const { conversationsDe, conversationsDeTri } = useTriDossiers({ conversations });\n"),
    21: (33, ""),
    34: (61, "  const { q, enRecherche, messageHits, searching } = useRecherche({ query, onSearchMessages });\n"),
    62: (75, "  const itemProps: ConvItemShared = itemPropsDe({\n"
             "    conversations,\n    setDeleteConvTarget,\n    onOpen,\n    onRename,\n"
             "    onTogglePin,\n    onMoveConversation,\n    onExportConversation,\n"
             "    onCopyConversationId,\n    projects,\n  });\n"),
    81: (88, "  const nonRangees = useNonRangees(conversations);\n"),
    90: (98, "  const { estOuvert, basculer, setFermes } = useRepliDossier();\n"),
    99: (148, "  const { startRename, editionDe } = useRenommageDossier({ projects, onRenameProject });\n"
              "  const { creationDe, commencerSousDossier } = useSousDossier({ onCreateProject });\n"),
    152: (163, "    ouvrirDossierTrouve({ projects, setQuery, setFermes }, id);\n"),
    166: (172, "    await lierDossierDisque({ onCreateProject, setAttachDiskOpen });\n"),
    175: (188, "    gererDragEnd({ conversations, projects, onMoveConversation, onReorderProjects }, event);\n"),
    192: (196, "    onSousDossier: commencerSousDossier,\n"),
}


def tranche(lignes, a: int, b: int, debut: str, fin: str) -> str:
    if not lignes[a].startswith(debut):
        _echec(f"corps ligne {a} : « {lignes[a][:70]} » au lieu de « {debut[:70]} »")
    if not lignes[b - 1].startswith(fin):
        _echec(f"corps ligne {b - 1} : « {lignes[b - 1][:70]} » au lieu de « {fin[:70]} »")
    return "".join(l + "\n" for l in lignes[a:b])


def trancher_corps(chunk: str):
    lignes = chunk.split("\n")
    if len(lignes) != 304 or lignes[-1] != "":
        _echec(f"corps : {len(lignes) - 1} lignes, 303 attendues (l. 388-690 ; l. 691 = ancre de fin)")
    for i, prefixe in GARDEES.items():
        if not lignes[i].startswith(prefixe):
            _echec(f"ligne gardée {i} : « {lignes[i][:70]} » au lieu de « {prefixe[:70]} »")
    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = tranche(lignes, a, b, debut, fin)
    sortie = []
    i = 0
    while i < 303:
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
    for nom_gab, gabarit in (("FEUILLES", FEUILLES),
                             *((f"remplacement {k}", v[1]) for k, v in REMPLACEMENTS.items())):
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    if txt.count(SIGNATURE) != 1:
        _echec(f"signature Sidebar : {txt.count(SIGNATURE)} occurrence(s)")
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
        i = transforme.index("// ── Feuilles de Sidebar")
        print("\n===== FEUILLES + ORCHESTRATEUR APRES =====")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
