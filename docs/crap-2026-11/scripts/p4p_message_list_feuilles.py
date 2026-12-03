"""P4-p (03/12) — MessageList (components/chat/message-list.tsx, CC 47) : 13 feuilles,
corps VERBATIM découpés du HEAD (aucun renommage) ; les commentaires qui PRÉCÈDENT un
bloc restent au site d'appel, ceux qui sont DANS un bloc partent avec leur corps.

MessageList garde sa signature et ses props, le store de streams (effectiveStreams,
streaming) et la trame JSX (bandeau / fil / accueil ou messages / bouton bas).
Cinq feuilles de fonction pour la logique d'avant le return :
  useSuiviBas        — refs (scroll, pinned, frame), état showJump, 3 effets,
                       handleScroll, jumpToBottom : les refs restent créés DANS le
                       hook (un hook externe recevant des refs ferait crier
                       exhaustive-deps — décision P4-o) ;
  useReglagesDeroule — flowRev, showFlow, showFlowModels, effet du bus des réglages ;
  etatDeroule        — liveFlowStreaming, liveFlowPending ;
  dernierIdAssistant — l'identifiant de la dernière réponse assistant ;
  etatDuFil          — isEmpty, horsLigne.
Huit composants feuille pour les blocs JSX (fragments : aucun nœud DOM ajouté ; un
bloc `{cond ? ( … ) : null}` RÉÉMET son ouvrant) :
  BandeauHorsLigne · AccueilVide · SkeletonChargement · LignesFil · EnVol (bulle de
  stream + encart du déroulé vivant) · NoticeSilence · CarteErreurTour ·
  BoutonRetourBas.

Usage : python p4p_message_list_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/message-list.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4p-dry-run.diff")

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


FEUILLES = """// ── Feuilles de MessageList (audit CRAP 2026-11, P4-p) : corps VERBATIM découpés
// du HEAD (aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc restent au
// site d'appel, ceux qui sont DANS un bloc partent avec leur corps. Les blocs JSX
// sont des composants en fragment (aucun nœud DOM ajouté) qui RÉÉMETTENT leur
// ouvrant `{cond ? (` ; les valeurs passent par un objet `deps` déstructuré sous
// le MÊME NOM. Les refs du suivi du bas restent créés DANS leur hook.

type Flux = { effectiveStreams: StreamingState[] };
type DepsFil = Pick<MessageListProps, "messages" | "loadingHistory"> & Flux;

/** Suivi du bas de fil : refs, bouton « revenir au dernier message », saut direct et rAF. */
function useSuiviBas(deps: DepsFil) {
  const { messages, loadingHistory, effectiveStreams } = deps;
@@suivi@@  return { scrollRef, showJump, handleScroll, jumpToBottom };
}

/** Réglages du déroulé (hermes.modes.showFlow / showModels), suivis par le bus des réglages. */
function useReglagesDeroule() {
@@reglages@@  return { showFlow, showFlowModels };
}

/** Déroulé vivant : dans la bulle du stream si elle existe déjà, sinon seul en bas de fil. */
function etatDeroule(
  modeFlowLive: NonNullable<MessageListProps["modeFlowLive"]> | null,
  effectiveStreams: StreamingState[],
) {
@@deroule@@  return { liveFlowStreaming, liveFlowPending };
}
type DerouleVivant = ReturnType<typeof etatDeroule>;

/** Identifiant de la dernière réponse assistant (pour « Régénérer »). */
function dernierIdAssistant(messages: ChatMessage[]) {
@@dernier_id@@  return lastAssistantId;
}

/** État du fil : vide (accueil) et bandeau d'avance hors ligne. */
function etatDuFil(deps: DepsFil & Pick<MessageListProps, "gatewayMode">) {
  const { loadingHistory, messages, effectiveStreams, gatewayMode } = deps;
@@etat_fil@@  return { isEmpty, horsLigne };
}

/** Bandeau d'avance : la gateway n'est pas branchée — ouvre Paramètres. */
function BandeauHorsLigne(props: Pick<MessageListProps, "onOpenSettings">) {
  const { onOpenSettings } = props;
  return (
@@bandeau@@  );
}

/** Accueil vide : logo, « Bonjour », suggestions. */
function AccueilVide(props: Pick<MessageListProps, "onSuggestion">) {
  const { onSuggestion } = props;
  return (
@@accueil@@  );
}

/** Squelette de chargement de l'historique. */
function SkeletonChargement(props: Pick<MessageListProps, "loadingHistory">) {
  const { loadingHistory } = props;
  return (
    <>
@@skeleton@@
    </>
  );
}

/** Lignes du fil : une bulle par message, ou une paire de comparaison. */
function LignesFil(deps: {
  messages: ChatMessage[];
  effectiveStreams: StreamingState[];
  isBusy: boolean;
  lastAssistantId: string | null;
  onRegenerate: () => void;
  onRegenerateVariant: (variant: "a" | "b") => void;
  onSetVersion: (message: ChatMessage, index: number) => void;
  onEdit: (messageId: string, content: string) => void;
  onDelete: (messageId: string) => void;
  onFork: (messageId: string) => void;
  artifacts: Artifact[];
  artifactStreams: Record<string, string>;
  onOpenArtifact: (artifact: Artifact) => void;
  onRetryArtifact: (artifactId: string) => void;
  showFlow: boolean;
  showFlowModels: boolean;
  conversationMode: ConversationMode;
}) {
  const {
    messages,
    effectiveStreams,
    isBusy,
    lastAssistantId,
    onRegenerate,
    onRegenerateVariant,
    onSetVersion,
    onEdit,
    onDelete,
    onFork,
    artifacts,
    artifactStreams,
    onOpenArtifact,
    onRetryArtifact,
    showFlow,
    showFlowModels,
    conversationMode,
  } = deps;
  return (
    <>
@@lignes@@
    </>
  );
}

/** En vol : la bulle du stream simple, puis l'encart du déroulé vivant sans bulle. */
function EnVol(deps: {
  streaming: StreamingState | null;
  artifacts: Artifact[];
  artifactStreams: Record<string, string>;
  onOpenArtifact: (artifact: Artifact) => void;
  onRetryArtifact: (artifactId: string) => void;
  liveFlowStreaming: DerouleVivant["liveFlowStreaming"];
  liveFlowPending: DerouleVivant["liveFlowPending"];
  showFlow: boolean;
  showFlowModels: boolean;
  modeFlowLive: NonNullable<MessageListProps["modeFlowLive"]> | null;
  conversationMode: ConversationMode;
}) {
  const {
    streaming,
    artifacts,
    artifactStreams,
    onOpenArtifact,
    onRetryArtifact,
    liveFlowStreaming,
    liveFlowPending,
    showFlow,
    showFlowModels,
    modeFlowLive,
    conversationMode,
  } = deps;
  return (
    <>
@@envol@@
    </>
  );
}

/** F-31 — notice de silence : le tour n'émet plus rien depuis 60 s. */
function NoticeSilence(props: Pick<MessageListProps, "stallNotice">) {
  const { stallNotice } = props;
  return (
    <>
@@notice@@
    </>
  );
}

/** Erreur persistante du dernier tour (F-04) : carte [HERMES_OFFLINE] ou échec brut. */
function CarteErreurTour(
  deps: Flux &
    Pick<MessageListProps, "turnError" | "onOpenSettings" | "onRetryError" | "onDismissError" | "isBusy">,
) {
  const { effectiveStreams, turnError, onOpenSettings, onRetryError, onDismissError, isBusy } = deps;
  return (
    <>
@@erreur@@
    </>
  );
}

/** Bouton « revenir au dernier message » quand le fil n'est pas suivi. */
function BoutonRetourBas(props: { showJump: boolean; jumpToBottom: () => void }) {
  const { showJump, jumpToBottom } = props;
  return (
    <>
@@retour_bas@@
    </>
  );
}

"""

# ── Corps du composant (lignes 221-589 du HEAD) : UN bloc découpé, puis tranché par
# LIGNES — chaque bordure est assertée. Indice 0 = ligne 221.
SIGNATURE = "}: MessageListProps) {\n"
FIN = "  );\n}\n"
ANCRE_ORCH = "export function MessageList("

# (nom, a, b, préfixe_ligne_a, préfixe_ligne_b-1)
TRANCHES = [
    ("suivi_a", 0, 3, "  const scrollRef = useRef<HTMLDivElement>(null);", "  const [showJump, setShowJump] = useState(false);"),
    ("reglages", 14, 26, "  // F-30 — réglages du déroulé", "  useEffect(() => onSettingsChanged("),
    ("deroule", 27, 32, "  // Déroulé vivant :", "  const liveFlowPending = modeFlowLive && !liveFlowStreaming;"),
    ("suivi_b", 33, 80, "  // Perf 2026-11-19 — suivi du bas throttlé", "  };"),
    ("dernier_id", 81, 86, "  // Identifiant de la dernière réponse assistant", "  }"),
    ("etat_fil", 87, 97, "  const isEmpty = !loadingHistory", "  const horsLigne = gatewayMode !== null"),
    ("bandeau", 101, 115, "        <button", "        </button>"),
    ("accueil", 125, 155, '          <div className="mx-auto flex h-full', "          </div>"),
    ("skeleton", 157, 169, "            {loadingHistory ? (", "            ) : null}"),
    ("lignes", 169, 212, "            {buildRows(messages, effectiveStreams).map(", "            )}"),
    ("envol", 212, 252, "            {streaming ? (", "            ) : null}"),
    ("notice", 253, 267, "            {/* F-31 — notice de silence", "            ) : null}"),
    ("erreur", 268, 351, "            {/* Erreur persistante du dernier tour", "            ) : null}"),
    ("retour_bas", 356, 367, "      {/* Bouton retour en bas */}", "      ) : null}"),
]
GARDEES = {
    3: "  /** Tour simple (sans variante)",
    13: "  const streaming = effectiveStreams.find(",
    26: "",
    32: "",
    80: "",
    86: "",
    97: "",
    98: "  return (",
    99: '    <div className="relative min-h-0 flex-1">',
    100: "      {horsLigne ? (",
    115: "      ) : null}",
    116: "      <div",
    123: "      >",
    124: "        {isEmpty ? (",
    155: "        ) : (",
    156: '          <div className="mx-auto max-w-3xl',
    252: "",
    267: "",
    351: '            <div className="h-2" />',
    352: "          </div>",
    353: "        )}",
    354: "      </div>",
    355: "",
    367: "    </div>",
}
# Remplacements au site d'appel : a → (b, texte).
REMPLACEMENTS = {
    0: (3, ""),
    14: (26, "  const { showFlow, showFlowModels } = useReglagesDeroule();\n"),
    27: (32, "  const { liveFlowStreaming, liveFlowPending } = etatDeroule(modeFlowLive, effectiveStreams);\n"),
    33: (80, "  const { scrollRef, showJump, handleScroll, jumpToBottom } = useSuiviBas({ messages, loadingHistory, effectiveStreams });\n"),
    81: (86, "  const lastAssistantId = dernierIdAssistant(messages);\n"),
    87: (97, "  const { isEmpty, horsLigne } = etatDuFil({ loadingHistory, messages, effectiveStreams, gatewayMode });\n"),
    101: (115, "        <BandeauHorsLigne onOpenSettings={onOpenSettings} />\n"),
    125: (155, "          <AccueilVide onSuggestion={onSuggestion} />\n"),
    157: (169, "            <SkeletonChargement loadingHistory={loadingHistory} />\n"),
    169: (212, """            <LignesFil
              messages={messages}
              effectiveStreams={effectiveStreams}
              isBusy={isBusy}
              lastAssistantId={lastAssistantId}
              onRegenerate={onRegenerate}
              onRegenerateVariant={onRegenerateVariant}
              onSetVersion={onSetVersion}
              onEdit={onEdit}
              onDelete={onDelete}
              onFork={onFork}
              artifacts={artifacts}
              artifactStreams={artifactStreams}
              onOpenArtifact={onOpenArtifact}
              onRetryArtifact={onRetryArtifact}
              showFlow={showFlow}
              showFlowModels={showFlowModels}
              conversationMode={conversationMode}
            />
"""),
    212: (252, """            <EnVol
              streaming={streaming}
              artifacts={artifacts}
              artifactStreams={artifactStreams}
              onOpenArtifact={onOpenArtifact}
              onRetryArtifact={onRetryArtifact}
              liveFlowStreaming={liveFlowStreaming}
              liveFlowPending={liveFlowPending}
              showFlow={showFlow}
              showFlowModels={showFlowModels}
              modeFlowLive={modeFlowLive}
              conversationMode={conversationMode}
            />
"""),
    253: (267, "            <NoticeSilence stallNotice={stallNotice} />\n"),
    268: (351, """            <CarteErreurTour
              effectiveStreams={effectiveStreams}
              turnError={turnError}
              onOpenSettings={onOpenSettings}
              onRetryError={onRetryError}
              onDismissError={onDismissError}
              isBusy={isBusy}
            />
"""),
    356: (367, "      <BoutonRetourBas showJump={showJump} jumpToBottom={jumpToBottom} />\n"),
}


def tranche(lignes, a: int, b: int, debut: str, fin: str) -> str:
    if not lignes[a].startswith(debut):
        _echec(f"corps ligne {a} : « {lignes[a][:70]} » au lieu de « {debut[:70]} »")
    if not lignes[b - 1].startswith(fin):
        _echec(f"corps ligne {b - 1} : « {lignes[b - 1][:70]} » au lieu de « {fin[:70]} »")
    return "".join(l + "\n" for l in lignes[a:b])


def trancher_corps(chunk: str):
    lignes = chunk.split("\n")
    if len(lignes) != 369 or lignes[-1] != "":
        _echec(f"corps : {len(lignes) - 1} lignes, 368 attendues (l. 221-588 ; l. 589 = ancre de fin)")
    for i, prefixe in GARDEES.items():
        if not lignes[i].startswith(prefixe):
            _echec(f"ligne gardée {i} : « {lignes[i][:70]} » au lieu de « {prefixe[:70]} »")
    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = tranche(lignes, a, b, debut, fin)
    corps["suivi"] = corps.pop("suivi_a") + corps.pop("suivi_b")
    sortie = []
    i = 0
    while i < 369:
        if i in REMPLACEMENTS:
            b, texte = REMPLACEMENTS[i]
            sortie.append(texte)
            i = b
        else:
            sortie.append(lignes[i] + "\n")
            i += 1
    return corps, "".join(sortie)


def transformer(txt: str) -> str:
    for nom_gab, gabarit in (("FEUILLES", FEUILLES),):
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    if txt.count(SIGNATURE) != 1:
        _echec(f"signature MessageList : {txt.count(SIGNATURE)} occurrence(s)")
    p = txt.index(SIGNATURE) + len(SIGNATURE)
    k = txt.find(FIN, p)
    if k < 0:
        _echec("fin du composant : introuvable après la signature")
    corps, nouveau_corps = trancher_corps(txt[p:k])
    txt = txt[:p] + nouveau_corps + txt[k:]

    if txt.count(ANCRE_ORCH) != 1:
        _echec(f"ancre orchestrateur : {txt.count(ANCRE_ORCH)} occurrence(s)")
    feuilles = FEUILLES
    marques = set(feuilles.split("@@")[1::2])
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
