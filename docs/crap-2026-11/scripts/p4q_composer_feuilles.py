"""P4-q (03/12) — Composer (components/chat/composer.tsx, CC 45) : 6 feuilles, corps
VERBATIM découpés du HEAD (aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc
restent au site d'appel, ceux qui sont DANS un bloc partent avec leur corps.

Composer garde sa signature, ses props, useComposerAttachments, fileInputRef,
permDialogOpen, la jauge visible, useDictation et le JSX.
Six feuilles de fonction pour la logique d'avant le return et les handlers inline :
  useSaisie        — value, textareaRef, tout le bloc des brouillons persistants
                     (ajustement pendant le rendu + cleanup, synchro, focus,
                     debounce, redimensionnement) et les deux useCallback à deps []
                     insertText / applyPrompt : setters et refs créés DANS le hook
                     (laissés dans l'orchestrateur, ils étaient lus depuis un hook :
                     deux avertissements exhaustive-deps nouveaux — refusé) ;
  useDepotGlisser  — dragOver, dragDepthRef et les 4 handlers de glisser-déposer
                     (consts nommés, corps des handlers verbatim, type de l'événement
                     explicite : ReactDragEvent<HTMLDivElement>) ;
  useSlash         — slashIndex, slashMatches, slashDismissed, showSlash, ajustement ;
  etatEnvoi        — ready, uploading, hasBlocking, canSend ;
  useJaugeContexte — le useMemo contextUsage tel quel ;
  envoyer          — le corps de submit (le wrapper garde sa ligne d'ouverture).
Import react : ajout de `type DragEvent as ReactDragEvent` (seule ligne d'import
touchée).

Usage : python p4q_composer_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/composer.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4q-dry-run.diff")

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


FEUILLES = """// ── Feuilles de Composer (audit CRAP 2026-11, P4-q) : corps VERBATIM découpés du HEAD
// (aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc restent au site
// d'appel, ceux qui sont DANS un bloc partent avec leur corps. Les valeurs passent
// par un objet `deps` déstructuré sous le MÊME NOM ; les refs restent créés DANS
// leur hook (un hook externe les recevant ferait crier exhaustive-deps — P4-o).

/** Saisie et brouillon persistant : valeur, textarea, effets de brouillon, insertion de texte (dictée) et application d'un gabarit. */
function useSaisie(draftKey: string) {
@@brouillon_a@@@@brouillon_b@@
@@brouillon_c@@
@@brouillon_d@@  return { value, setValue, textareaRef, insertText, applyPrompt };
}

/** Glisser-déposer de fichiers : profondeur de drag, état « déposer ici », 4 handlers. */
function useDepotGlisser(deps: { addFiles: ReturnType<typeof useComposerAttachments>["addFiles"] }) {
  const { addFiles } = deps;
@@depot_a@@@@depot_b@@
  const onDragEnter = (e: ReactDragEvent<HTMLDivElement>) => {
@@h_enter@@  };
  const onDragOver = (e: ReactDragEvent<HTMLDivElement>) => {
@@h_over@@  };
  const onDragLeave = (e: ReactDragEvent<HTMLDivElement>) => {
@@h_leave@@  };
  const onDrop = (e: ReactDragEvent<HTMLDivElement>) => {
@@h_drop@@  };
  return { dragOver, onDragEnter, onDragOver, onDragLeave, onDrop };
}

/** Commandes slash : jeton courant, correspondances, état « fermé par Échap », index clavier. */
function useSlash(value: string) {
@@slash_a@@
@@slash_b@@  return { slashMatches, showSlash, slashIndex, setSlashIndex, setSlashDismissed };
}

/** Pièces jointes prêtes / en cours / bloquantes et verdict « envoi possible ». */
function etatEnvoi(deps: { pending: PendingAttachment[]; disabled: boolean; isBusy: boolean; value: string }) {
  const { pending, disabled, isBusy, value } = deps;
@@envoi@@  return { ready, uploading, hasBlocking, canSend };
}

/** Jauge de contexte : base du fil + brouillon en direct + pièces jointes prêtes. */
function useJaugeContexte(deps: {
  contextBase: ComposerProps["contextBase"];
  ready: PendingAttachment[];
  value: string;
}) {
  const { contextBase, ready, value } = deps;
@@jauge@@  return contextUsage;
}

/** Corps de submit : le brouillon n'est vidé QU'APRÈS acceptation de l'envoi. */
function envoyer(deps: {
  canSend: boolean;
  value: string;
  ready: PendingAttachment[];
  onSend: ComposerProps["onSend"];
  setValue: Dispatch<SetStateAction<string>>;
  draftKey: string;
  clearAll: () => void;
  fileInputRef: RefObject<HTMLInputElement | null>;
}) {
  const { canSend, value, ready, onSend, setValue, draftKey, clearAll, fileInputRef } = deps;
@@envoyer@@}

"""

SIGNATURE = "}: ComposerProps) {\n"
FIN = "  );\n}\n"
ANCRE_ORCH = "export function Composer("
ANCRE_IMPORT = "  type Dispatch,\n  type RefObject,\n"
IMPORT_NOUVEAU = "  type Dispatch,\n  type DragEvent as ReactDragEvent,\n  type RefObject,\n"

# (nom, a, b, préfixe_ligne_a, préfixe_ligne_b-1) — indice 0 = ligne 738.
TRANCHES = [
    ("brouillon_a", 0, 1, '  const [value, setValue] = useState("");', '  const [value, setValue] = useState("");'),
    ("depot_a", 10, 11, "  const [dragOver, setDragOver] = useState(false);", "  const [dragOver, setDragOver] = useState(false);"),
    ("slash_a", 11, 12, "  const [slashIndex, setSlashIndex] = useState(0);", "  const [slashIndex, setSlashIndex] = useState(0);"),
    ("brouillon_b", 13, 14, "  const textareaRef = useRef<HTMLTextAreaElement>(null);", "  const textareaRef = useRef<HTMLTextAreaElement>(null);"),
    ("depot_b", 15, 16, "  const dragDepthRef = useRef(0);", "  const dragDepthRef = useRef(0);"),
    ("brouillon_c", 31, 116, "  // ── Brouillons persistants", "  }, []);"),
    ("slash_b", 122, 140, "  // ── Commandes slash", "  }"),
    ("brouillon_d", 141, 150, "  const applyPrompt = useCallback(", "  }, []);"),
    ("envoi", 153, 158, "  const ready = pending.filter", "    !disabled && !isBusy && !uploading && !hasBlocking && (value.trim().length > 0 || ready.length > 0);"),
    ("jauge", 159, 185, "  // ── Jauge de contexte", "  }, [contextBase, ready, value]);"),
    ("envoyer", 187, 206, "    if (!canSend) return;", "    });"),
    # handlers de glisser-déposer : corps entre ouvrant et fermant (assertés)
    ("h_enter", 212, 215, "          e.preventDefault();", '          if (e.dataTransfer?.types?.includes("Files")) setDragOver(true);'),
    ("h_over", 217, 219, "          e.preventDefault();", '          if (e.dataTransfer?.types?.includes("Files")) setDragOver(true);'),
    ("h_leave", 221, 224, "          e.preventDefault();", "          if (dragDepthRef.current === 0) setDragOver(false);"),
    ("h_drop", 226, 230, "          e.preventDefault();", "          if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);"),
]
OUVRANTS = {211: "        onDragEnter={(e) => {", 216: "        onDragOver={(e) => {",
            220: "        onDragLeave={(e) => {", 225: "        onDrop={(e) => {"}
FERMANTS = {215: "        }}", 219: "        }}", 224: "        }}", 230: "        }}"}
GARDEES = {
    1: "  // Pièces jointes en attente",
    9: "  } = useComposerAttachments(",
    12: "  const [permDialogOpen, setPermDialogOpen] = useState(false);",
    14: "  const fileInputRef = useRef<HTMLInputElement>(null);",
    16: "",
    17: "  // Visibilité de la jauge",
    29: "  );",
    30: "",
    107: "",
    108: "  // ── Dictée vocale",
    116: "",
    117: "  const dictation = useDictation({",
    121: "",
    140: "",
    150: "",
    151: "  // (Pièces jointes",
    152: "",
    158: "",
    185: "",
    186: "  const submit = () => {",
    206: "  };",
    207: "",
    208: "  return (",
    209: '    <div className="mx-auto w-full max-w-3xl',
    210: "      <div",
    231: "        className={`relative rounded-2xl",
}
REMPLACEMENTS = {
    0: (1, "  const { value, setValue, textareaRef, insertText, applyPrompt } = useSaisie(draftKey);\n"),
    10: (11, "  const { dragOver, onDragEnter, onDragOver, onDragLeave, onDrop } = useDepotGlisser({ addFiles });\n"),
    11: (12, "  const { slashMatches, showSlash, slashIndex, setSlashIndex, setSlashDismissed } = useSlash(value);\n"),
    13: (14, ""),
    15: (16, ""),
    31: (116, ""),
    122: (140, ""),
    141: (150, ""),
    153: (158, "  const { ready, uploading, hasBlocking, canSend } = etatEnvoi({ pending, disabled, isBusy, value });\n"),
    159: (185, "  const contextUsage = useJaugeContexte({ contextBase, ready, value });\n"),
    187: (206, "    envoyer({ canSend, value, ready, onSend, setValue, draftKey, clearAll, fileInputRef });\n"),
    211: (231, "        onDragEnter={onDragEnter}\n        onDragOver={onDragOver}\n        onDragLeave={onDragLeave}\n        onDrop={onDrop}\n"),
}


def tranche(lignes, a: int, b: int, debut: str, fin: str) -> str:
    if not lignes[a].startswith(debut):
        _echec(f"corps ligne {a} : « {lignes[a][:70]} » au lieu de « {debut[:70]} »")
    if not lignes[b - 1].startswith(fin):
        _echec(f"corps ligne {b - 1} : « {lignes[b - 1][:70]} » au lieu de « {fin[:70]} »")
    return "".join(l + "\n" for l in lignes[a:b])


def trancher_corps(chunk: str):
    lignes = chunk.split("\n")
    if len(lignes) != 313 or lignes[-1] != "":
        _echec(f"corps : {len(lignes) - 1} lignes, 312 attendues (l. 738-1049 ; l. 1050 = ancre de fin)")
    for i, prefixe in GARDEES.items():
        if not lignes[i].startswith(prefixe):
            _echec(f"ligne gardée {i} : « {lignes[i][:70]} » au lieu de « {prefixe[:70]} »")
    for i, attendu in OUVRANTS.items():
        if lignes[i] != attendu:
            _echec(f"ouvrant handler {i} : « {lignes[i]} »")
    for i, attendu in FERMANTS.items():
        if lignes[i] != attendu:
            _echec(f"fermant handler {i} : « {lignes[i]} »")
    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = tranche(lignes, a, b, debut, fin)
    sortie = []
    i = 0
    while i < 312:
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
    for nom_gab, gabarit in (("FEUILLES", FEUILLES), ("IMPORT_NOUVEAU", IMPORT_NOUVEAU),
                             *((f"remplacement {k}", v[1]) for k, v in REMPLACEMENTS.items())):
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    if txt.count(ANCRE_IMPORT) != 1:
        _echec(f"ancre import react : {txt.count(ANCRE_IMPORT)} occurrence(s)")
    txt = txt.replace(ANCRE_IMPORT, IMPORT_NOUVEAU)
    if txt.count(SIGNATURE) != 1:
        _echec(f"signature Composer : {txt.count(SIGNATURE)} occurrence(s)")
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
        i = transforme.index(ANCRE_ORCH)
        print("\n===== ORCHESTRATEUR APRES =====")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
