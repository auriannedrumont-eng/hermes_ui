"""P3-b (02/12) — useHermesChat (CC 88) : les décisions deviennent des feuilles
de module, corps VERBATIM (découpés programmatiquement entre marqueurs uniques
du fichier courant — identiques par construction, zéro transcription). Le hook
ne garde que l'état, le câblage et l'ordre des morceaux.

Feuilles : promptInfoDe (idiome ×2), etatTourDe, modeEffectifDe,
chargerPromptActif + suivreChangementPrompt (effet F-11),
appliquerChangementMode, appliquerListeModeles (models:list),
brancherGateway (gateway:set), baseContexteDe (jauge), projectionServeur
(champs dérivés du return).

Usage :
  python p3b_hermes_chat_feuilles.py --dry-run   # essai à blanc, n'écrit rien
  python p3b_hermes_chat_feuilles.py             # écrit, puis relit et compare
Refuse de tourner si une ancre dévie (index() lève, rien n'est écrit avant
toutes les découpes et tous les comptes).
"""
import argparse
import difflib
from pathlib import Path

FICHIER = Path(__file__).resolve().parents[3] / "src/hooks/use-hermes-chat.ts"


def charger() -> str:
    # Normalisation : le fichier est 100 % CRLF, on travaille en \n et on
    # réécrit CRLF (aucun \n nu dans la source, vérifié par la relecture).
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : le fichier écrit diffère — abort")


def tranche(txt: str, debut: str, fin: str, nom: str) -> str:
    i = txt.index(debut, 0) if txt.count(debut) == 1 else _echec(nom, "debut")
    j = txt.index(fin, i)
    return txt[i + len(debut):j]


def _echec(nom: str, quoi: str):
    raise SystemExit(f"ANCRE {nom} ({quoi}) : introuvable ou non unique — abort")


# ── Ancres de découpe (chaîne depuis la position du match précédent) ──────
DEB_CTX = "  const contextBase = useMemo(() => {\n"
FIN_CTX = "  }, [models, selectedModel, serverInfo, messages, compactInfo, promptInfo]);"

DEB_MODE = (
    "  const setConversationMode = useCallback(\n"
    "    (mode: ConversationMode, config: ModeConfig) => {\n"
)
FIN_MODE = "\n    },\n    [toast]\n  );"

DEB_MOD = '    socket.emit("models:list", (res: ModelsResult = {} as ModelsResult) => {\n'
FIN_MOD = "\n    });\n    // (deps complètes : setters useState à identité stable)"

DEB_GW = "      new Promise((resolve) => {\n"
FIN_GW = "\n      }),"

DEB_LOAD = "    const load = (id: string | null) => {\n"
FIN_LOAD = "\n    };\n    const onPromptChanged"

DEB_CHG = "    }) => {\n      if (p.conversationId !== activeIdRef.current) return;\n"
FIN_CHG = "\n    };\n    socket.on("

# ── Formes reconnues (idiome prompt ternaire → helper promptInfoDe) ───────
IDIOME_LOAD_AVANT = """          setPromptInfo(
            res.prompt?.content
              ? { content: res.prompt.content, presetTitle: res.prompt.presetTitle ?? null }
              : null
          );"""
IDIOME_CHG_AVANT = """      setPromptInfo(
        p.prompt?.content
          ? { content: p.prompt.content, presetTitle: p.prompt.presetTitle ?? null }
          : null
      );"""


def transformer(txt: str) -> str:
    # 0. Corps découpés AVANT toute modification (verbatim par construction).
    corps_ctx = tranche(txt, DEB_CTX, FIN_CTX, "ctx")
    corps_mode = tranche(txt, DEB_MODE, FIN_MODE, "mode")
    corps_modeles = tranche(txt, DEB_MOD, FIN_MOD, "modeles")
    corps_gateway = tranche(txt, DEB_GW, FIN_GW, "gateway")
    corps_load = tranche(txt, DEB_LOAD, FIN_LOAD, "load")
    corps_changed = tranche(txt, DEB_CHG, FIN_CHG, "changed")

    # Idiome prompt → promptInfoDe (dans les corps découpés, compté == 1).
    if corps_load.count(IDIOME_LOAD_AVANT) != 1:
        raise SystemExit("IDIOME load : introuvable — abort")
    corps_load = corps_load.replace(IDIOME_LOAD_AVANT, "          setPromptInfo(promptInfoDe(res));")
    if corps_changed.count(IDIOME_CHG_AVANT) != 1:
        raise SystemExit("IDIOME changed : introuvable — abort")
    corps_changed = corps_changed.replace(IDIOME_CHG_AVANT, "      setPromptInfo(promptInfoDe(p));")

    # 1. Remplacements : appel de feuille à la place du bloc (ancres
    #    reconstruites depuis les découpes — exactes par construction).
    i_eff = txt.index("  useEffect(() => {\n    const socket = getSocket();\n    const load", 0)
    j_eff = txt.index("\n  }, [activeId]);", i_eff)
    effet_avant = txt[i_eff:j_eff + len("\n  }, [activeId]);")]

    remplacements = [
        (
            "  const conversationMode: ConversationMode = useMemo(() => {\n"
            "    if (activeConv) return resolveMode(activeConv.mode ?? \"chat\");\n"
            "    if (pendingMode) return pendingMode.mode;\n"
            "    return resolveMode(readClientSetting<string>(\"hermes.modes.defaultMode\"));\n"
            "  }, [activeConv, pendingMode]);",
            "  const conversationMode: ConversationMode = useMemo(\n"
            "    () => modeEffectifDe(activeConv, pendingMode),\n"
            "    [activeConv, pendingMode]\n"
            "  );",
        ),
        (
            "  const turnState: \"idle\" | \"streaming\" | \"stopped\" | \"error\" = useMemo(() => {\n"
            "    if (baseTurnState === \"streaming\") return \"streaming\";\n"
            "    if (baseTurnState === \"error\") return \"error\";\n"
            "    const last = messages[messages.length - 1];\n"
            "    if (last?.role === \"assistant\" && last.stopped) return \"stopped\";\n"
            "    return \"idle\";\n"
            "  }, [baseTurnState, messages]);",
            "  const turnState: \"idle\" | \"streaming\" | \"stopped\" | \"error\" = useMemo(\n"
            "    () => etatTourDe(baseTurnState, messages),\n"
            "    [baseTurnState, messages]\n"
            "  );",
        ),
        (
            effet_avant,
            "  useEffect(() => {\n"
            "    const socket = getSocket();\n"
            "    const onPromptChanged = (p: {\n"
            "      conversationId: string;\n"
            "      prompt?: ChatPromptInfo | null;\n"
            "    }) => suivreChangementPrompt(p, activeIdRef, setPromptInfo);\n"
            "    socket.on(\"system-prompt:changed\", onPromptChanged);\n"
            "    chargerPromptActif(socket, activeId, activeIdRef, setPromptInfo);\n"
            "    return () => {\n"
            "      socket.off(\"system-prompt:changed\", onPromptChanged);\n"
            "    };\n"
            "  }, [activeId]);",
        ),
        (
            DEB_MODE + corps_mode + FIN_MODE,
            "  const setConversationMode = useCallback(\n"
            "    (mode: ConversationMode, config: ModeConfig) => {\n"
            "      appliquerChangementMode(mode, config, activeIdRef, setPendingMode, setConversations, toast);\n"
            "    },\n"
            "    [toast]\n"
            "  );",
        ),
        (
            "  const fetchModels = useCallback(() => {\n"
            "    const socket = getSocket();\n"
            + DEB_MOD + corps_modeles + FIN_MOD + "\n"
            "  }, [setModels, setModelsSource, setSelectedModelState]);",
            "  const fetchModels = useCallback(() => {\n"
            "    getSocket().emit(\"models:list\", (res: ModelsResult = {} as ModelsResult) => {\n"
            "      appliquerListeModeles(res, setModels, setModelsSource, setSelectedModelState);\n"
            "    });\n"
            "    // (deps complètes : setters useState à identité stable)\n"
            "  }, [setModels, setModelsSource, setSelectedModelState]);",
        ),
        (
            DEB_CTX + corps_ctx + FIN_CTX,
            "  const contextBase = useMemo(\n"
            "    () => baseContexteDe(models, selectedModel, serverInfo, messages, compactInfo, promptInfo),\n"
            "    [models, selectedModel, serverInfo, messages, compactInfo, promptInfo]\n"
            "  );",
        ),
        (
            "  const connectGateway = useCallback(\n"
            "    (url: string, token?: string): Promise<{ ok: boolean; error?: string }> =>\n"
            + DEB_GW + corps_gateway + FIN_GW + "\n    []\n  );",
            "  const connectGateway = useCallback(\n"
            "    (url: string, token?: string): Promise<{ ok: boolean; error?: string }> =>\n"
            "      brancherGateway(url, token),\n"
            "    []\n"
            "  );",
        ),
        (
            "    connected,\n"
            "    mode: (serverInfo?.mode ?? null) as GatewayMode | null,\n"
            "    serverModel: serverInfo?.model ?? null,\n"
            "    // v2.4 — fournisseurs LLM actionnables (carte de statut honnête).\n"
            "    engineProviders: serverInfo?.engineProviders ?? null,\n"
            "    serverVersion: serverInfo?.version ?? null,\n"
            "    // v0.3.3 — état de mise à jour (service : démarrage + 6 h) : badge\n"
            "    // sur l'onglet Système, point sur l'engrenage, carte Mise à jour.\n"
            "    updateAvailable: (updateState?.available ?? null) as string | null,\n"
            "    updateState: updateState ?? null,\n"
            "    // v2.4 (Paramètres → Système) — sondes réelles du hello.\n"
            "    serverRevision: serverInfo?.appRevision ?? null,\n"
            "    // §9 (61) — révision du service != révision cuite dans ce bundle :\n"
            "    // l'écran affiche encore l'ancienne interface (bandeau page.tsx).\n"
            "    screenOutdated,\n"
            "    dismissScreenOutdated,\n"
            "    chromeHeadless: serverInfo?.chromeHeadless ?? null,\n"
            "    gatewayUrl: serverInfo?.gatewayUrl ?? null,\n"
            "    /** F-02 : gateway réellement CONFIGURÉE (vs défaut automatique) — le\n"
            "     *  bouton « Débrancher » ne s'affiche que pour une vraie surcharge. */\n"
            "    gatewayConfigured: serverInfo?.gatewayConfigured ?? false,\n"
            "    /** Jeton de gateway enregistré côté service (booléen honnête). */\n"
            "    gatewayTokenSet: serverInfo?.gatewayTokenSet ?? false,\n"
            "    /** Paramètres → Système : brancher l'agent Hermes réel. */\n"
            "    connectGateway,",
            "    connected,\n"
            "    ...projectionServeur(serverInfo, updateState),\n"
            "    // §9 (61) — révision du service != révision cuite dans ce bundle :\n"
            "    // l'écran affiche encore l'ancienne interface (bandeau page.tsx).\n"
            "    screenOutdated,\n"
            "    dismissScreenOutdated,\n"
            "    /** Paramètres → Système : brancher l'agent Hermes réel. */\n"
            "    connectGateway,",
        ),
    ]

    for k, (avant, apres) in enumerate(remplacements):
        n = txt.count(avant)
        if n != 1:
            raise SystemExit(f"REMPLACEMENT {k} : {n} occurrence(s), 1 attendu — abort")
        txt = txt.replace(avant, apres)

    # 2. Feuilles de module, insérées avant le hook (jetons @@nom@@ : les
    #    accolades TypeScript restent littérales, pas de str.format ici).
    feuilles = (
        FEUILLES_GABARIT
        .replace("@@corps_load@@", corps_load)
        .replace("@@corps_changed@@", corps_changed)
        .replace("@@corps_mode@@", corps_mode)
        .replace("@@corps_modeles@@", corps_modeles)
        .replace("@@corps_gateway@@", corps_gateway)
        .replace("@@corps_ctx@@", corps_ctx)
    )
    ancre = "export function useHermesChat() {"
    if txt.count(ancre) != 1:
        raise SystemExit("ANCRE hook : non unique — abort")
    txt = txt.replace(ancre, feuilles + ancre)
    return txt


FEUILLES_GABARIT = """// ── Feuilles de useHermesChat (audit CRAP 2026-11, P3-b) : une décision =
// une fonction de module, corps VERBATIM du hook (découpés programmatiquement,
// indentation d'origine conservée) ; le hook ne garde que l'état, le câblage
// et l'ordre des morceaux.

/** Normalise une réponse du bus prompt en état affichable (idiome ×2). */
function promptInfoDe(p: { prompt?: ChatPromptInfo | null } = {}): ChatPromptInfo | null {
  return p.prompt?.content
    ? { content: p.prompt.content, presetTitle: p.prompt.presetTitle ?? null }
    : null;
}

/** F-01 — état du tour : base du hook de stream + « stopped » déduit du fil. */
function etatTourDe(
  baseTurnState: "idle" | "streaming" | "stopped" | "error",
  messages: ChatMessage[]
): "idle" | "streaming" | "stopped" | "error" {
  if (baseTurnState === "streaming") return "streaming";
  if (baseTurnState === "error") return "error";
  const last = messages[messages.length - 1];
  if (last?.role === "assistant" && last.stopped) return "stopped";
  return "idle";
}

/** F-30 — mode effectif : la liste fait foi, sinon l'état « nouveau », sinon
 *  le réglage hermes.modes.defaultMode. */
function modeEffectifDe(
  activeConv: ConversationMeta | null,
  pendingMode: { mode: ConversationMode } | null
): ConversationMode {
  if (activeConv) return resolveMode(activeConv.mode ?? "chat");
  if (pendingMode) return pendingMode.mode;
  return resolveMode(readClientSetting<string>("hermes.modes.defaultMode"));
}

/** F-11 — charge le prompt actif de la conversation ouverte (ack du bus). */
function chargerPromptActif(
  socket: ReturnType<typeof getSocket>,
  id: string | null,
  activeIdRef: { current: string | null },
  setPromptInfo: (value: ChatPromptInfo | null) => void
) {
@@corps_load@@
}

/** F-11 — rediffusion system-prompt:changed : ne suit que la conversation
 *  ouverte (une mise à jour d'une autre conversation ne déclenche rien). */
function suivreChangementPrompt(
  p: { conversationId: string; prompt?: ChatPromptInfo | null },
  activeIdRef: { current: string | null },
  setPromptInfo: (value: ChatPromptInfo | null) => void
) {
@@corps_changed@@
}

/** F-30 — change le mode de la conversation (ou prépare l'état « nouveau »).
 *  Le service résout, borne et persiste ; l'écran suit son ack. */
function appliquerChangementMode(
  mode: ConversationMode,
  config: ModeConfig,
  activeIdRef: { current: string | null },
  setPendingMode: (value: { mode: ConversationMode; config: ModeConfig } | null) => void,
  setConversations: (update: (prev: ConversationMeta[]) => ConversationMeta[]) => void,
  toast: (t: { title: string; description?: string; variant?: "destructive" }) => void
) {
@@corps_mode@@
}

/** models:list — sème la liste et garde la sélection valide. */
function appliquerListeModeles(
  res: ModelsResult,
  setModels: (list: ModelOption[]) => void,
  setModelsSource: (source: ModelsResult["source"]) => void,
  setSelectedModelState: (update: (current: string | null) => string | null) => void
) {
@@corps_modeles@@
}

/** Paramètres → Système : brancher (ou débrancher, url vide) la gateway —
 *  le hello rediffusé met mode, statut et modèles à jour sur tous les clients. */
function brancherGateway(url: string, token?: string): Promise<{ ok: boolean; error?: string }> {
  return new Promise((resolve) => {
@@corps_gateway@@
  });
}

/** Jauge de contexte du tour courant : corps verbatim du useMemo. */
function baseContexteDe(
  models: ModelOption[],
  selectedModel: string | null,
  serverInfo: ServerHello | null,
  messages: ChatMessage[],
  compactInfo: CompactInfo | null,
  promptInfo: ChatPromptInfo | null
) {
@@corps_ctx@@
}

/** Projection affichable du hello + état de mise à jour (champs dérivés du
 *  return du hook, verbatim champ par champ). */
function projectionServeur(serverInfo: ServerHello | null, updateState: UpdateCheckResult | null) {
  return {
    mode: (serverInfo?.mode ?? null) as GatewayMode | null,
    serverModel: serverInfo?.model ?? null,
    // v2.4 — fournisseurs LLM actionnables (carte de statut honnête).
    engineProviders: serverInfo?.engineProviders ?? null,
    serverVersion: serverInfo?.version ?? null,
    // v0.3.3 — état de mise à jour (service : démarrage + 6 h) : badge
    // sur l'onglet Système, point sur l'engrenage, carte Mise à jour.
    updateAvailable: (updateState?.available ?? null) as string | null,
    updateState: updateState ?? null,
    // v2.4 (Paramètres → Système) — sondes réelles du hello.
    serverRevision: serverInfo?.appRevision ?? null,
    chromeHeadless: serverInfo?.chromeHeadless ?? null,
    gatewayUrl: serverInfo?.gatewayUrl ?? null,
    /** F-02 : gateway réellement CONFIGURÉE (vs défaut automatique) — le
     *  bouton « Débrancher » ne s'affiche que pour une vraie surcharge. */
    gatewayConfigured: serverInfo?.gatewayConfigured ?? false,
    /** Jeton de gateway enregistré côté service (booléen honnête). */
    gatewayTokenSet: serverInfo?.gatewayTokenSet ?? false,
  };
}

"""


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
    print(f"formes remplacées : 8 + feuilles insérées (idiome ×2 reconnu)")


if __name__ == "__main__":
    main()
