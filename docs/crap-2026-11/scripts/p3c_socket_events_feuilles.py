"""P3-c (02/12) — useChatSocketEvents (CC 81) : chaque handler socket devient
une feuille de module pure (payload + deps déstructuré sous SON NOM), corps
VERBATIM découpé programmatiquement entre marqueurs uniques (identique par
construction). onConnect / onDisconnect restent dans le hook : ils possèdent
le `disconnectTimer` partagé (let réassigné par des callbacks). Le câblage
on/off et le tableau de deps du useEffect ne bougent pas — les wrappers
gardent le même nom, donc le même nettoyage.

Usage :
  python p3c_socket_events_feuilles.py --dry-run
  python p3c_socket_events_feuilles.py
"""
import argparse
import difflib
from pathlib import Path

FICHIER = Path(__file__).resolve().parents[3] / "src/hooks/use-chat-socket-events.ts"

FIN_HANDLER = "\n    };"


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : le fichier écrit diffère — abort")


# ── Handlers extraits : (nom, commentaire déplacé, déclaration sans " => {",
#    feuille, nom du paramètre, deps déstructurées, sig de feuille éventuel) ──
H = []


def h(name, comment, decl, leaf, paramvar, deps, leaf_sig=None):
    H.append(dict(name=name, comment=comment, decl=decl, leaf=leaf,
                  paramvar=paramvar, deps=deps, leaf_sig=leaf_sig))


h("onHello", """    // v2.4 : le service rediffuse le hello quand le porte-clés change —
    // la carte de statut de la sidebar suit l état réel du moteur en direct.
    // v0.3.3 : le hello porte aussi update (état de mise à jour vérifié
    // par le service lui-même) — fusion ici, source unique côté front.
""", "    const onHello = (info: ServerHello)",
   "surHello", "info",
   ["setServerInfo", "setUpdateState", "screenOutdatedDismissedRef", "screenOutdatedRef", "setScreenOutdated"])

h("onUpdateState", """    // v0.3.3 : état de mise à jour poussé par le service (6 h) — le point
    // orange suit sans ouvrir la page Système. Toast UNE fois par session
    // (au PREMIER passage à « disponible » uniquement).
""", "    const onUpdateState = (state?: unknown)",
   "surEtatMiseAJour", "state",
   ["setUpdateState", "updateToastShownRef", "toast"],
   leaf_sig="(state: unknown")

h("onConversationsDeleted", "",
   "    const onConversationsDeleted = (p: { id: string })",
   "surConversationSupprimee", "p",
   ["setConversations", "activeIdRef", "setActiveId", "setMessages", "setTurnError",
    "setCompactInfo", "setArtifacts", "setStreamingArtifacts", "setPanelOpen",
    "setPanelArtifactId", "panelKeyRef"])

h("onConversationCompacted", """    // Compaction terminée côté service : le résumé est en tête de session,
    // la jauge et le popover reflètent le nouveau contexte envoyé au modèle.
""", "    const onConversationCompacted = (p: { conversationId: string; compact?: CompactInfo })",
   "surConversationCompactee", "p",
   ["setCompacting", "activeIdRef", "setCompactInfo", "toast"])

h("onArtifactCreated", "",
   "    const onArtifactCreated = (p: {\n      conversationId: string;\n      messageId: string;\n      artifact: Artifact;\n    })",
   "surArtefactCree", "p",
   ["activeIdRef", "setArtifacts", "setStreamingArtifacts", "panelKeyRef",
    "setPanelArtifactId", "setPanelOpen"])

h("onArtifactDelta", "",
   "    const onArtifactDelta = (p: { conversationId: string; key: string; delta: string })",
   "surArtefactDelta", "p",
   ["activeIdRef", "setStreamingArtifacts"])

h("onArtifactUpdated", "",
   "    const onArtifactUpdated = (p: { conversationId: string; artifact: Artifact })",
   "surArtefactMisAJour", "p",
   ["activeIdRef", "setArtifacts", "setStreamingArtifacts", "panelKeyRef", "setPanelArtifactId"])

h("onMessageAppended", """    // Le serveur confirme la persistance du message utilisateur :
    // remplace le message optimiste (id local-) par l'id réel.
""", "    const onMessageAppended = (p: { conversationId: string; message: ChatMessage })",
   "surMessageAjoute", "p",
   ["activeIdRef", "setMessages"])

h("onMessageDeleted", """    // Suppression d'un message (broadcast)
""", "    const onMessageDeleted = (p: { conversationId: string; messageId: string })",
   "surMessageSupprime", "p",
   ["activeIdRef", "setMessages"])

h("onMessagesRemoved", """    // Messages supprimés côté serveur (régénération)
""", "    const onMessagesRemoved = (p: { conversationId: string; messageIds: string[] })",
   "surMessagesRetires", "p",
   ["activeIdRef", "setMessages"])

h("onMessageUpdated", """    // Message modifié + tronqué (broadcast d'une autre session)
""", "    const onMessageUpdated = (p: {\n      conversationId: string;\n      message: ChatMessage;\n      removedIds: string[];\n    })",
   "surMessageMisAJour", "p",
   ["activeIdRef", "setMessages"])

h("onConversationsPinned", """    // Conversation épinglée (broadcast)
""", "    const onConversationsPinned = (p: { conversation: ConversationMeta })",
   "surConversationsEpinglees", "p",
   ["setConversations"])

h("onConversationsCreated", """    // Nouvelle conversation créée (fork depuis une autre session)
""", "    const onConversationsCreated = (p: { conversation: ConversationMeta })",
   "surConversationsCreees", "p",
   ["setConversations"])

h("onConversationsRenamed", """    // Renommage (broadcast d'une autre session) : le titre de la liste
    // suivait uniquement dans la fenêtre qui avait renommé.
""", "    const onConversationsRenamed = (p: { conversation?: ConversationMeta })",
   "surConversationsRenommees", "p",
   ["setConversations"])

h("onProjectCreated", "",
   "    const onProjectCreated = (p: { project?: Project })",
   "surProjetCree", "p",
   ["setProjects"])

h("onProjectRenamed", "",
   "    const onProjectRenamed = (p: { project?: Project })",
   "surProjetRenomme", "p",
   ["setProjects"])

h("onProjectDeleted", "",
   "    const onProjectDeleted = (p: { id: string; projects?: Project[] })",
   "surProjetSupprime", "p",
   ["projectsRef", "setConversations", "setProjects"])
# NB : le commentaire F-59 de ce handler vit DANS le corps (6 espaces) —
# il part avec le corps verbatim, pas avec la déclaration.

h("onProjectsReordered", "",
   "    const onProjectsReordered = (p: { projects?: Project[] })",
   "surProjetsReordonnes", "p",
   ["setProjects"])

h("onProjectUpdated", """    // F-60 : un dossier a changé d'état (archivé/désarchivé) ici ou dans une
    // autre session — le broadcast emporte la liste complète à jour
    // (propagation aux sous-dossiers faite côté service).
""", "    const onProjectUpdated = (p: { projects?: Project[] })",
   "surProjetsMisAJour", "p",
   ["setProjects"])

h("onConversationMoved", "",
   "    const onConversationMoved = (p: { conversation?: ConversationMeta })",
   "surConversationDeplacee", "p",
   ["setConversations"])

h("onConversationMode", """    // F-30 — mode changé (depuis cette session ou une autre) : toutes les
    // fenêtres suivent la conversation en direct.
""", "    const onConversationMode = (p: {\n      conversationId: string;\n      conversation?: ConversationMeta;\n    })",
   "surConversationModeChange", "p",
   ["setConversations"])

h("onMessagesSuperseded", """    // F-14 : réponse remplacée par une nouvelle version (régénération)
    // et fil rediffusé après bascule de version affichée.
""", "    const onMessagesSuperseded = (p: { conversationId: string; messageIds: string[] })",
   "surMessagesRemplaces", "p",
   ["activeIdRef", "setMessages"])

h("onMessagesRefreshed", "",
   "    const onMessagesRefreshed = (p: {\n      conversationId: string;\n      messages: ChatMessage[];\n      compact?: CompactInfo | null;\n    })",
   "surMessagesRafraichis", "p",
   ["activeIdRef", "setMessages", "setCompactInfo"])

h("onSystemStopping", """    // Loi « jamais bloqué » (2026-11-22) : la pile prévient AVANT de
    // s'arrêter (drapeau d'arrêt propre du lanceur) — chaque tour en vol
    // reçoit sa clôture, l'écran annonce la relance au lieu de sembler
    // mourir en silence. Les verrous clients se relâchent d'eux-mêmes
    // (événements terminaux + vigie de silence en filet).
""", "    const onSystemStopping = (p: { reason?: string; at?: string })",
   "surArretSysteme", "p",
   ["toast"],
   leaf_sig="(_p: { reason?: string; at?: string }")

# ── Déstructure du hook émondée : les 17 noms consommés uniquement par les
#    feuilles partent avec elles (forme reconnue) ; les restants servent à
#    onConnect / onDisconnect / onAnyActivity et au câblage. ───────────────
DESTRUCTURE_ANCIEN = """  const {
    setProjects,
    fetchProjects,
    projectsRef,
    setConnected,
    setServerInfo,
    setUpdateState,
    setScreenOutdated,
    setConversations,
    setActiveId,
    setMessages,
    setCompactInfo,
    setCompacting,
    activeIdRef,
    updateToastShownRef,
    screenOutdatedRef,
    screenOutdatedDismissedRef,
    wasDisconnectedRef,
    resyncConversationRef,
    fetchModels,
    refreshConversations,
    toast,
    setTurnError,
    resetStreams,
    bumpActivity,
    onStreamStart,
    onStreamDelta,
    onStreamReasoning,
    onStreamStatus,
    onStreamTool,
    onStreamDone,
    onStreamError,
    onModeFlow,
    setArtifacts,
    setStreamingArtifacts,
    setPanelOpen,
    setPanelArtifactId,
    panelKeyRef,
    fetchArtifacts,
  } = deps;"""

DESTRUCTURE_NOUVEAU = """  const {
    fetchProjects,
    setConnected,
    setServerInfo,
    setUpdateState,
    activeIdRef,
    wasDisconnectedRef,
    resyncConversationRef,
    fetchModels,
    refreshConversations,
    setTurnError,
    resetStreams,
    bumpActivity,
    onStreamStart,
    onStreamDelta,
    onStreamReasoning,
    onStreamStatus,
    onStreamTool,
    onStreamDone,
    onStreamError,
    onModeFlow,
    fetchArtifacts,
  } = deps;"""


def transformer(txt: str) -> str:
    feuilles = ["""// ── Feuilles de useChatSocketEvents (audit CRAP 2026-11, P3-c) : chaque
// handler socket devient une fonction de module pure (payload + deps),
// corps VERBATIM découpé programmatiquement entre marqueurs uniques ;
// deps est déstructuré sous SON NOM pour garder les corps identiques.
// Les commentaires d'origine accompagnent leurs corps ; onConnect /
// onDisconnect restent dans le hook (propriété du timer partagé).
"""]
    for x in H:
        open_txt = x["comment"] + x["decl"] + " => {"
        if txt.count(open_txt) != 1:
            raise SystemExit(f"ANCRE {x['name']} : {txt.count(open_txt)} occurrence(s) — abort")
        i = txt.index(open_txt)
        j = txt.index(FIN_HANDLER, i)
        corps = txt[i + len(open_txt):j]
        ancien = open_txt + corps + FIN_HANDLER
        nouveau = x["decl"] + f" => {x['leaf']}({x['paramvar']}, deps);"
        txt = txt.replace(ancien, nouveau)
        sig = x["leaf_sig"] if x["leaf_sig"] else x["decl"][len("    const " + x["name"] + " = "):]
        # sig porte la liste des paramètres AVEC sa parenthèse fermante sauf
        # pour l'override explicite (cas state?: unknown → param requis en feuille).
        params = ((sig + ", deps: ChatSocketEventsDeps)") if x["leaf_sig"]
                  else (sig[:-1] + ", deps: ChatSocketEventsDeps)"))
        bloc = (x["comment"]
                + f"function {x['leaf']}" + params + " {\n"
                + "  const { " + ", ".join(x["deps"]) + " } = deps;\n"
                + corps + "\n}\n\n")
        feuilles.append(bloc)

    # Émondage de la déstructure du hook (forme reconnue, comptée == 1).
    n = txt.count(DESTRUCTURE_ANCIEN)
    if n != 1:
        raise SystemExit(f"DESTRUCTURE : {n} occurrence(s), 1 attendu — abort")
    txt = txt.replace(DESTRUCTURE_ANCIEN, DESTRUCTURE_NOUVEAU)

    ancre = "export function useChatSocketEvents(deps: ChatSocketEventsDeps) {"
    if txt.count(ancre) != 1:
        raise SystemExit("ANCRE hook : non unique — abort")
    txt = txt.replace(ancre, "".join(feuilles) + ancre)
    return txt


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    original = charger()
    transforme = transformer(original)
    if args.dry_run:
        diff = difflib.unified_diff(
            original.splitlines(), transforme.splitlines(), "avant", "apres", lineterm=""
        )
        for ligne in diff:
            print(ligne)
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")
    print(f"feuilles insérées : {len(H)}")


if __name__ == "__main__":
    main()
