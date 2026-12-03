"""P4-h (03/12) — useConversations (hooks/use-conversations.ts, CC 46) : deux
feuilles de module, corps VERBATIM découpés du HEAD (aucun renommage) ; les
commentaires internes partent avec leurs corps, ceux qui PRÉCÈDENT un bloc
restent au site d'appel.

Feuilles : nouvelleConversation (ex-corps de newConversation, async — garde
anti double-clic, verrou « première conversation », émission + chien de garde)
· ouvrirConversation (ex-corps d'openConversation — reset du fil, émission
« conversations:open », ré-attache des tours en vol, artefacts). Les valeurs du
hook principal passent en deps explicites sous le MÊME NOM (déstructurées en
tête de feuille : le corps reste verbatim) ; les useCallback d'origine deviennent
des wrappers — leurs tableaux de deps et les commentaires qui les précèdent
sont inchangés.

Usage : python p4h_conversations_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/hooks/use-conversations.ts"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4h-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = """// ── Feuilles de useConversations (audit CRAP 2026-11, P4-h) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes partent avec
// leurs corps. Les valeurs du hook principal passent en deps explicites sous
// le MÊME NOM (déstructurées en tête de feuille : le corps reste verbatim).

type DepsNouvelleConversation = Pick<
  ConversationsDeps,
  | "toast"
  | "creatingRef"
  | "pendingModeRef"
  | "activeIdRef"
  | "loadingForRef"
  | "conversations"
  | "setConversations"
  | "setActiveId"
  | "setMessages"
  | "setTurnError"
  | "setCompactInfo"
  | "setModeFlowLive"
  | "setLoadingHistory"
  | "setPendingMode"
>;

/** Crée une conversation (verrou « première conversation » compris) et l'ouvre. */
async function nouvelleConversation(
  projectId: string | null | undefined,
  diskPath: string | null | undefined,
  deps: DepsNouvelleConversation
): Promise<string | null> {
  const {
    toast,
    creatingRef,
    pendingModeRef,
    activeIdRef,
    loadingForRef,
    conversations,
    setConversations,
    setActiveId,
    setMessages,
    setTurnError,
    setCompactInfo,
    setModeFlowLive,
    setLoadingHistory,
    setPendingMode,
  } = deps;
@@corps_nouvelle@@
}

type DepsOuverture = Pick<
  ConversationsDeps,
  | "setLoadingHistory"
  | "loadingForRef"
  | "activeIdRef"
  | "setActiveId"
  | "resetStreams"
  | "setTurnError"
  | "setCompactInfo"
  | "setCompacting"
  | "setModeFlowLive"
  | "setPendingMode"
  | "setPanelOpen"
  | "setPanelArtifactId"
  | "panelKeyRef"
  | "setArtifacts"
  | "setStreamingArtifacts"
  | "setMessages"
  | "setStreamsRecord"
  | "bumpActivity"
  | "fetchArtifacts"
>;

/** Ouvre une conversation : fil vidé, historique chargé, tours en vol ré-attachés. */
function ouvrirConversation(id: string, deps: DepsOuverture): void {
  const {
    setLoadingHistory,
    loadingForRef,
    activeIdRef,
    setActiveId,
    resetStreams,
    setTurnError,
    setCompactInfo,
    setCompacting,
    setModeFlowLive,
    setPendingMode,
    setPanelOpen,
    setPanelArtifactId,
    panelKeyRef,
    setArtifacts,
    setStreamingArtifacts,
    setMessages,
    setStreamsRecord,
    bumpActivity,
    fetchArtifacts,
  } = deps;
@@corps_ouverture@@
}

"""

# ── Callbacks : (signature avalée, fermeture `    },` avalée) — le corps entre
#    les deux part en feuille ; la signature vit dans le wrapper.
FERMETURE = "\n    },\n"
CALLBACKS = [
    (
        "nouvelle",
        "  const newConversation = useCallback(\n"
        "    async (projectId?: string | null, diskPath?: string | null): Promise<string | null> => {\n",
        "  const newConversation = useCallback(\n"
        "    async (projectId?: string | null, diskPath?: string | null): Promise<string | null> =>\n"
        "      nouvelleConversation(projectId, diskPath, {\n"
        "        toast,\n"
        "        creatingRef,\n"
        "        pendingModeRef,\n"
        "        activeIdRef,\n"
        "        loadingForRef,\n"
        "        conversations,\n"
        "        setConversations,\n"
        "        setActiveId,\n"
        "        setMessages,\n"
        "        setTurnError,\n"
        "        setCompactInfo,\n"
        "        setModeFlowLive,\n"
        "        setLoadingHistory,\n"
        "        setPendingMode,\n"
        "      }),\n",
    ),
    (
        "ouverture",
        "  const openConversation = useCallback(\n"
        "    (id: string) => {\n",
        "  const openConversation = useCallback(\n"
        "    (id: string) =>\n"
        "      ouvrirConversation(id, {\n"
        "        setLoadingHistory,\n"
        "        loadingForRef,\n"
        "        activeIdRef,\n"
        "        setActiveId,\n"
        "        resetStreams,\n"
        "        setTurnError,\n"
        "        setCompactInfo,\n"
        "        setCompacting,\n"
        "        setModeFlowLive,\n"
        "        setPendingMode,\n"
        "        setPanelOpen,\n"
        "        setPanelArtifactId,\n"
        "        panelKeyRef,\n"
        "        setArtifacts,\n"
        "        setStreamingArtifacts,\n"
        "        setMessages,\n"
        "        setStreamsRecord,\n"
        "        bumpActivity,\n"
        "        fetchArtifacts,\n"
        "      }),\n",
    ),
]

ANCRE_HOOK = "export function useConversations(deps: ConversationsDeps) {\n"


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main (contrairement aux corps) —
    # un reste de saisie (« *** », « ... ») doit avorter AVANT toute écriture.
    for nom_gab, gabarit in (("FEUILLES", FEUILLES),
                             *((f"wrapper {n}", w) for n, _, w in CALLBACKS)):
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    corps = {}
    for nom, signature, wrapper in CALLBACKS:
        if txt.count(signature) != 1:
            _echec(f"{nom} : signature {txt.count(signature)} occurrence(s)")
        i = txt.index(signature)
        j = txt.find(FERMETURE, i + len(signature))
        if j < 0:
            _echec(f"{nom} : fermeture introuvable")
        corps[nom] = txt[i + len(signature):j]
        txt = txt[:i] + wrapper + txt[j + len(FERMETURE):]

    if txt.count(ANCRE_HOOK) != 1:
        _echec("hook : ancre non unique")
    feuilles = FEUILLES
    for nom, valeur in corps.items():
        marque = f"@@corps_{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@corps_" in feuilles:
        _echec("marque non substituée")
    return txt.replace(ANCRE_HOOK, feuilles + ANCRE_HOOK)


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
        i = transforme.index("export function useConversations(")
        j = transforme.index("  const deleteConversation")
        print(transforme[i:j])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
