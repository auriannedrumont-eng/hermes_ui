"""P3-d (02/12) — useTurnActions (CC 70) : les corps des callbacks deviennent
des feuilles de module (args + deps déstructuré sous SON NOM), VERBATIM par
découpe programmatique. modelIdFromLabel et retryAfterError restent dans le
hook ; les doc-comments d'API restent sur les wrappers ; les commentaires
internes partent avec leurs corps. Tableaux de deps des useCallback
INCHANGÉS (identités et fréquence de mémoisation conservées).

Usage :
  python p3d_turn_actions_feuilles.py --dry-run
  python p3d_turn_actions_feuilles.py
"""
import argparse
import difflib
from pathlib import Path

FICHIER = Path(__file__).resolve().parents[3] / "src/hooks/use-turn-actions.ts"


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : le fichier écrit diffère — abort")


# ── Types ajoutés après TurnActionsDeps (formes reconnues) ───────────────
# ── Feuilles : (nom du callback, open ancre, close, tableau deps exact,
#    wrapper de remplacement, feuille, params, destructure, style) ─────────
C = []


def c(name, open_txt, close, array, wrapper, leaf, params, deps_used, style="block"):
    C.append(dict(name=name, open=open_txt, close=close, array=array, wrapper=wrapper,
                  leaf=leaf, params=params, deps=deps_used, style=style))


c("autoCompactBeforeSend",
  "  const autoCompactBeforeSend = useCallback(\n    (conversationId: string) =>\n",
  "\n      }),",
  "    [toast, compactingRef, setCompacting]",
  """  const autoCompactBeforeSend = useCallback(
    (conversationId: string) =>
      compacterAvantEnvoi(conversationId, { toast, compactingRef, setCompacting }),
    [toast, compactingRef, setCompacting]
  );""",
  "compacterAvantEnvoi", '''conversationId: string, deps: Pick<TurnActionsDeps, "toast" | "compactingRef" | "setCompacting">''',
  ["toast", "compactingRef", "setCompacting"], style="expr")

c("sendMessage",
  "  const sendMessage = useCallback(\n"
  "    // Revue P1-P7 : retourne true quand l'envoi est ACCEPTÉ (le compositeur\n"
  "    // ne vide le brouillon qu'alors) — false sur chaque refus (résumé en\n"
  "    // cours, réponse en vol, échec de création de conversation).\n"
  "    async (text: string, attachments: Attachment[] = []): Promise<boolean> => {\n",
  "\n    },",
  "    [\n      toast,\n      compactingRef,\n      streaming,\n      activeIdRef,\n      newConversation,\n      setMessages,\n      selectedModelRef,\n      contextBaseRef,\n      effortRef,\n      permissionsRef,\n      expertRef,\n      webSearchRef,\n      autoCompactBeforeSend,\n      setTurnError,\n    ]",
  """  const sendMessage = useCallback(
    // Revue P1-P7 : retourne true quand l'envoi est ACCEPTÉ (le compositeur
    // ne vide le brouillon qu'alors) — false sur chaque refus (résumé en
    // cours, réponse en vol, échec de création de conversation).
    async (text: string, attachments: Attachment[] = []): Promise<boolean> =>
      envoyerMessage(text, attachments, {
        toast,
        compactingRef,
        streaming,
        activeIdRef,
        newConversation,
        setMessages,
        selectedModelRef,
        contextBaseRef,
        effortRef,
        permissionsRef,
        expertRef,
        webSearchRef,
        setTurnError,
        autoCompactBeforeSend,
      }),
    [
      toast,
      compactingRef,
      streaming,
      activeIdRef,
      newConversation,
      setMessages,
      selectedModelRef,
      contextBaseRef,
      effortRef,
      permissionsRef,
      expertRef,
      webSearchRef,
      autoCompactBeforeSend,
      setTurnError,
    ]
  );""",
  "envoyerMessage", '''text: string, attachments: Attachment[], deps: Pick<TurnActionsDeps, "toast" | "compactingRef" | "streaming" | "activeIdRef" | "newConversation" | "setMessages" | "selectedModelRef" | "contextBaseRef" | "effortRef" | "permissionsRef" | "expertRef" | "webSearchRef" | "setTurnError"> & { autoCompactBeforeSend: (conversationId: string) => Promise<void> }''',
  ["toast", "compactingRef", "streaming", "activeIdRef", "newConversation", "setMessages",
   "selectedModelRef", "contextBaseRef", "effortRef", "permissionsRef", "expertRef",
   "webSearchRef", "setTurnError", "autoCompactBeforeSend"])

c("stopGeneration",
  "  const stopGeneration = useCallback(() => {\n",
  "\n  }, [activeIdRef]);",
  "",
  "  const stopGeneration = useCallback(() => arreterGeneration({ activeIdRef }), [activeIdRef]);",
  "arreterGeneration", '''deps: Pick<TurnActionsDeps, "activeIdRef">''',
  ["activeIdRef"])

c("regenerate",
  "  const regenerate = useCallback(\n    (rawVariant?: \"a\" | \"b\") => {\n",
  "\n    },",
  "    [\n      activeIdRef,\n      streaming,\n      effortRef,\n      permissionsRef,\n      expertRef,\n      webSearchRef,\n      messages,\n      modelIdFromLabel,\n      selectedModelRef,\n      setMessages,\n      openConversation,\n    ]",
  """  const regenerate = useCallback(
    (rawVariant?: "a" | "b") =>
      regenererTour(rawVariant, {
        activeIdRef,
        streaming,
        effortRef,
        permissionsRef,
        expertRef,
        webSearchRef,
        messages,
        modelIdFromLabel,
        selectedModelRef,
        setMessages,
        openConversation,
      }),
    [
      activeIdRef,
      streaming,
      effortRef,
      permissionsRef,
      expertRef,
      webSearchRef,
      messages,
      modelIdFromLabel,
      selectedModelRef,
      setMessages,
      openConversation,
    ]
  );""",
  "regenererTour", '''rawVariant: "a" | "b" | undefined, deps: Pick<TurnActionsDeps, "activeIdRef" | "streaming" | "effortRef" | "permissionsRef" | "expertRef" | "webSearchRef" | "messages" | "selectedModelRef" | "setMessages" | "openConversation"> & { modelIdFromLabel: (label?: string) => string | null }''',
  ["activeIdRef", "streaming", "effortRef", "permissionsRef", "expertRef", "webSearchRef",
   "messages", "selectedModelRef", "setMessages", "openConversation", "modelIdFromLabel"])

c("setMessageVersion",
  "  const setMessageVersion = useCallback(\n    (message: ChatMessage, index: number) => {\n",
  "\n    },",
  "    [activeIdRef, streaming, openConversation]",
  """  const setMessageVersion = useCallback(
    (message: ChatMessage, index: number) =>
      definirVersionMessage(message, index, { activeIdRef, streaming, openConversation }),
    [activeIdRef, streaming, openConversation]
  );""",
  "definirVersionMessage", '''message: ChatMessage, index: number, deps: Pick<TurnActionsDeps, "activeIdRef" | "streaming" | "openConversation">''',
  ["activeIdRef", "streaming", "openConversation"])

c("editMessage",
  "  const editMessage = useCallback(\n    (messageId: string, content: string) => {\n",
  "\n    },",
  "    [\n      activeIdRef,\n      streaming,\n      openConversation,\n      setMessages,\n      selectedModelRef,\n      effortRef,\n      permissionsRef,\n      expertRef,\n      webSearchRef,\n    ]",
  """  const editMessage = useCallback(
    (messageId: string, content: string) =>
      modifierMessage(messageId, content, {
        activeIdRef,
        streaming,
        openConversation,
        setMessages,
        selectedModelRef,
        effortRef,
        permissionsRef,
        expertRef,
        webSearchRef,
      }),
    [
      activeIdRef,
      streaming,
      openConversation,
      setMessages,
      selectedModelRef,
      effortRef,
      permissionsRef,
      expertRef,
      webSearchRef,
    ]
  );""",
  "modifierMessage", '''messageId: string, content: string, deps: Pick<TurnActionsDeps, "activeIdRef" | "streaming" | "openConversation" | "setMessages" | "selectedModelRef" | "effortRef" | "permissionsRef" | "expertRef" | "webSearchRef">''',
  ["activeIdRef", "streaming", "openConversation", "setMessages", "selectedModelRef",
   "effortRef", "permissionsRef", "expertRef", "webSearchRef"])

c("deleteMessage",
  "  const deleteMessage = useCallback(\n    (messageId: string) => {\n",
  "\n    },",
  "    [activeIdRef, openConversation, setMessages]",
  """  const deleteMessage = useCallback(
    (messageId: string) =>
      supprimerMessage(messageId, { activeIdRef, openConversation, setMessages }),
    [activeIdRef, openConversation, setMessages]
  );""",
  "supprimerMessage", '''messageId: string, deps: Pick<TurnActionsDeps, "activeIdRef" | "openConversation" | "setMessages">''',
  ["activeIdRef", "setMessages", "openConversation"])

c("compactConversation",
  "  const compactConversation = useCallback(() => {\n",
  "\n  }, [activeIdRef, streaming, compactingRef, setCompacting, toast]);",
  "",
  """  const compactConversation = useCallback(
    () =>
      compacterConversation({ activeIdRef, streaming, compactingRef, setCompacting, toast }),
    [activeIdRef, streaming, compactingRef, setCompacting, toast]
  );""",
  "compacterConversation", '''deps: Pick<TurnActionsDeps, "activeIdRef" | "streaming" | "compactingRef" | "setCompacting" | "toast">''',
  ["activeIdRef", "streaming", "compactingRef", "setCompacting", "toast"])


def transformer(txt: str) -> str:
    feuilles = ["""// ── Feuilles de useTurnActions (audit CRAP 2026-11, P3-d) : chaque action
// de tour devient une fonction de module (args + deps déstructuré sous SON
// NOM), corps VERBATIM découpé programmatiquement ; les commentaires
// internes accompagnent leurs corps. Les doc-comments d'API restent sur les
// wrappers du hook, dont les tableaux de deps sont inchangés.
"""]
    for x in C:
        open_txt = x["open"]
        if txt.count(open_txt) != 1:
            raise SystemExit(f"ANCRE {x['name']} : {txt.count(open_txt)} occurrence(s) — abort")
        i = txt.index(open_txt)
        j = txt.index(x["close"], i)
        corps = txt[i + len(open_txt):j]
        fin_array = x["close"] + ("\n" + x["array"] + "\n  );" if x["array"] else "")
        k = txt.index(fin_array, i)
        ancien = txt[i:k + len(fin_array)]
        if txt.count(ancien) != 1:
            raise SystemExit(f"BLOC {x['name']} : non unique — abort")
        txt = txt.replace(ancien, x["wrapper"])

        destr = "  const { " + ", ".join(x["deps"]) + " } = deps;\n"
        if x["style"] == "expr":
            # La fermeture de l'expression (ex. "      })" du new Promise)
            # fait partie du corps : elle est dans le marqueur close, on la
            # réinjecte avant la parenthèse du return.
            corps_feuille = "  return (\n" + corps + "\n      })\n  );\n"
        else:
            corps_feuille = corps + "\n"
        if x["leaf"] == "envoyerMessage":
            feuilles.append("/** Envoi d'un message (voir le contrat sur le wrapper du hook). */\n"
                            + "async function " + x["leaf"] + "(" + x["params"] + ") {\n"
                            + destr + corps_feuille + "}\n\n")
        else:
            feuilles.append("function " + x["leaf"] + "(" + x["params"] + ") {\n"
                            + destr + corps_feuille + "}\n\n")

    ancre = "export function useTurnActions(deps: TurnActionsDeps) {"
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
    print(f"feuilles insérées : {len(C)}")


if __name__ == "__main__":
    main()
