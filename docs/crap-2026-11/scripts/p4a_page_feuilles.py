"""P4-a (02/12) — HermesWebPage (app/page.tsx, CC 93) :

  1. le bloc partage (F-13/F-03 : état, 3 effets, 2 callbacks) déménage dans
     le NOUVEAU hook src/hooks/use-share-conversation.ts — corps VERBATIM,
     renommage énuméré chat.activeId → activeId ;
  2. neuf callbacks useMemo/useCallback deviennent des feuilles de module
     (webSearchDisponible, exporterConversation, exporterConversationSidebar,
     copierIdConversation, creerBranche, outilsDuTour, redimensionSidebar,
     basculerSidebarBureau, gesteClavier) — wrappers en deps explicites,
     tableaux de deps INCHANGÉS, renommages énumérés chat.X → X.

Les corps de feuilles sont CALCULÉS (corps HEAD découpé + renommages) —
zéro transcription ; chaque découpe est vérifiée contre le fichier.

Usage : python p4a_page_feuilles.py --dry-run | écrit les deux fichiers
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
PAGE = RACINE / "src/app/page.tsx"
HOOK = RACINE / "src/hooks/use-share-conversation.ts"


def charger() -> str:
    return PAGE.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire_page(txt: str) -> None:
    PAGE.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE page : diffère — abort")


def ecrire_hook(txt: str) -> None:
    HOOK.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))


def renomme(txt, table):
    for a, b in table:
        txt = txt.replace(a, b)
    return txt


# ── 1. Bloc partage ──────────────────────────────────────────────────────
SHARE_DEBUT = "  // ── Partage public lecture seule (F-13) ────────────────────────────────\n"
SHARE_FIN = "  }, [chat.activeId, toast]);\n\n  const activeConversation"
SHARE_RENOMME = [("chat.activeId", "activeId")]

HOOK_GABARIT = """// Partage public lecture seule (F-13/F-03) — extrait de app/page.tsx
// (audit CRAP 2026-11, P4-a) : état, gardes et callbacks déplacés VERBATIM
// (renommage énuméré chat.activeId → activeId) ; la page consomme
// { share, handleShareCreate, handleShareRevoke }.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import type { ShareView } from "@/lib/chat-types";
import { useToast } from "@/hooks/use-toast";

type ToastFn = ReturnType<typeof useToast>["toast"];

export function useShareConversation(
  activeId: string | null,
  toast: ToastFn
): {
  share: ShareView | null;
  handleShareCreate: () => Promise<ShareView | null>;
  handleShareRevoke: () => void;
} {
"""

APPEL_HOOK = "  const { share, handleShareCreate, handleShareRevoke } = useShareConversation(chat.activeId, toast);\n"

# ── 2. Feuilles : (wrapper neuf, en-tête de feuille, pied de feuille,
#    open ancre, close marqueur, renommages) ─────────────────────────────
F = []


def f(wrapper, entete, pied, open_txt, close_txt, renams):
    F.append(dict(wrapper=wrapper, entete=entete, pied=pied, open=open_txt,
                  close=close_txt, renams=renams))


f("""  const webSearchAvailable = useMemo(
    () => webSearchDisponible(providersApi.providers),
    [providersApi.providers],
  );""",
  '/** F-09 — une clé Tavily/Exa active rend le toggle « Web » du composer actionnable. */\n'
  'function webSearchDisponible(providers: ProvidersApi["providers"]): boolean {\n  return (\n',
  "\n  );\n}",
  "  const webSearchAvailable = useMemo(\n    () =>\n",
  ",\n    [providersApi.providers],\n  );",
  [("providersApi.providers", "providers")])

f("""  const handleExport = useCallback(
    (format: ExportFormat) => exporterConversation(format, activeConversation, chat.messages, toast),
    [activeConversation, chat.messages, toast]
  );""",
  "function exporterConversation(\n"
  "  format: ExportFormat,\n"
  "  conversation: ConversationMeta | null,\n"
  "  messages: ChatMessage[],\n"
  "  toast: ToastFn\n"
  "): void {\n",
  "\n}",
  "  const handleExport = useCallback(\n    (format: ExportFormat) => {\n",
  "\n    },\n    [activeConversation, chat.messages, toast]\n  );",
  [("activeConversation", "conversation"), ("chat.messages", "messages")])

f("""  const handleSidebarExport = useCallback(
    (id: string) =>
      exporterConversationSidebar(id, chat.conversations, chat.activeId, chat.messages, toast),
    [chat.conversations, chat.activeId, chat.messages, toast]
  );""",
  "function exporterConversationSidebar(\n"
  "  id: string,\n"
  "  conversations: ConversationMeta[],\n"
  "  activeId: string | null,\n"
  "  messages: ChatMessage[],\n"
  "  toast: ToastFn\n"
  "): void {\n",
  "\n}",
  "  const handleSidebarExport = useCallback(\n    (id: string) => {\n",
  "\n    },\n    [chat.conversations, chat.activeId, chat.messages, toast]\n  );",
  [("chat.conversations", "conversations"), ("chat.activeId", "activeId"),
   ("const finish = (messages: ChatMessage[], conversation: ConversationMeta) => {",
    "const finish = (messages2: ChatMessage[], conversation: ConversationMeta) => {"),
   ("exportMarkdown(conversation, messages);", "exportMarkdown(conversation, messages2);"),
   ("finish(chat.messages, conv);", "finish(messages, conv);")])

f("""  const handleCopyConversationId = useCallback(
    (id: string) => copierIdConversation(id, toast),
    [toast]
  );""",
  "function copierIdConversation(id: string, toast: ToastFn): void {\n",
  "\n}",
  "  const handleCopyConversationId = useCallback(\n    (id: string) => {\n",
  "\n    },\n    [toast]\n  );",
  [])

f("""  const handleFork = useCallback(
    (messageId: string) => creerBranche(messageId, chat.forkConversation, chat.openConversation, toast),
    [chat, toast]
  );""",
  "async function creerBranche(\n"
  "  messageId: string,\n"
  '  forkConversation: ChatApi["forkConversation"],\n'
  '  openConversation: ChatApi["openConversation"],\n'
  "  toast: ToastFn\n"
  "): Promise<void> {\n",
  "\n}",
  "  const handleFork = useCallback(\n    async (messageId: string) => {\n",
  "\n    },\n    [chat, toast]\n  );",
  [("chat.forkConversation", "forkConversation"), ("chat.openConversation", "openConversation")])

f("""  const resolveTurnTools = useCallback(
    (messageId?: string): TurnTools => outilsDuTour(messageId, chat.messages),
    [chat.messages]
  );""",
  "function outilsDuTour(messageId: string | undefined, messages: ChatMessage[]): TurnTools {\n",
  "\n}",
  "  const resolveTurnTools = useCallback(\n    (messageId?: string): TurnTools => {\n",
  "\n    },\n    [chat.messages]\n  );",
  [("chat.messages", "messages")])

f("  const handleSidebarResize = useCallback((size: number) => redimensionSidebar(size, sidebarRestoredRef), []);",
  "function redimensionSidebar(size: number, sidebarRestoredRef: RefObject<boolean>): void {\n",
  "\n}",
  "  const handleSidebarResize = useCallback((size: number) => {\n",
  "\n  }, []);",
  [])

f("  const toggleDesktopSidebar = useCallback(() => basculerSidebarBureau(setSidebarHidden), []);",
  "function basculerSidebarBureau(setSidebarHidden: Dispatch<SetStateAction<boolean>>): void {\n",
  "\n}",
  "  const toggleDesktopSidebar = useCallback(() => {\n",
  "\n  }, []);",
  [])

# ── gesteClavier : corps découpé de l'effet, renommages chat.X → X ───────
GESTE_RENOMME = [("chat.panelOpen", "panelOpen"), ("chat.closePanel", "closePanel"),
                 ("chat.isBusy", "isBusy"), ("chat.stopGeneration", "stopGeneration")]

GESTE_ENTETE = """function gesteClavier(
  e: KeyboardEvent,
  setPaletteOpen: Dispatch<SetStateAction<boolean>>,
  handleNew: (projectId?: string | null) => void,
  paletteOpen: boolean,
  panelOpen: boolean,
  closePanel: () => void,
  isBusy: boolean,
  stopGeneration: () => void
): void {
"""

GESTE_ANCIEN_EFFET = """  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        return;
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === "o") {
        e.preventDefault();
        handleNew();
        return;
      }
      if (
        e.key === "Escape" &&
        !paletteOpen
      ) {
        // Lot 5 (audit) : un dialog/sheet/popover Radix OUVERT consomme Échap —
        // ces overlays sont rendus en PORTAIL (le target n'est ni INPUT ni
        // TEXTAREA) : sans cette garde, fermer une fiche arrêtait aussi la
        // génération en cours. Un overlay vivant garde la main sur Échap.
        if (document.querySelector('[role="dialog"][data-state="open"], [data-radix-popper-content-wrapper]')) {
          return;
        }
        const target = e.target as HTMLElement | null;
        const inField =
          target &&
          (target.tagName === "TEXTAREA" ||
            target.tagName === "INPUT" ||
            target.isContentEditable);
        if (chat.panelOpen && !inField) {
          // Échap referme d'abord le panneau des artefacts
          e.preventDefault();
          chat.closePanel();
          return;
        }
        if (!inField && chat.isBusy) {
          e.preventDefault();
          chat.stopGeneration();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // Revue P1-P7 : dépendances PRÉCISES — l'objet `chat` est recréé à
    // chaque rendu, le listener clavier était donc ré-enregistré à chaque
    // frappe. closePanel/stopGeneration sont des callbacks stables.
  }, [handleNew, paletteOpen, chat.panelOpen, chat.isBusy, chat.closePanel, chat.stopGeneration]);"""

GESTE_NOUVEAU_EFFET = """  useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      gesteClavier(
        e,
        setPaletteOpen,
        handleNew,
        paletteOpen,
        chat.panelOpen,
        chat.closePanel,
        chat.isBusy,
        chat.stopGeneration,
      );
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // Revue P1-P7 : dépendances PRÉCISES — l'objet `chat` est recréé à
    // chaque rendu, le listener clavier était donc ré-enregistré à chaque
    // frappe. closePanel/stopGeneration sont des callbacks stables.
  }, [handleNew, paletteOpen, chat.panelOpen, chat.isBusy, chat.closePanel, chat.stopGeneration]);"""


# ── Bandeau « écran périmé » : JSX VERBATIM, chat.dismissScreenOutdated → prop ──
BANDEAU_ANCIEN = """      {chat.screenOutdated ? (
        <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 border-b border-warning/30 bg-background/95 px-4 py-2 text-sm text-foreground shadow-sm backdrop-blur">
          <RefreshCw className="size-4 shrink-0 text-warning" aria-hidden="true" />
          <span className="truncate">
            Hermes a été mis à jour — cette page affiche encore l'ancienne version.
          </span>
          <Button
            size="sm"
            className="h-7 shrink-0 px-2"
            onClick={() => window.location.reload()}
          >
            Recharger la page
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 shrink-0 p-0"
            aria-label="Masquer ce bandeau pour cette version"
            onClick={chat.dismissScreenOutdated}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}"""

BANDEAU_NOUVEAU = """      {chat.screenOutdated ? (
        <BandeauEcranPerime onMasquer={chat.dismissScreenOutdated} />
      ) : null}"""

BANDEAU_ENTETE = """/** §9 (61) — bandeau « écran périmé » : JSX VERBATIM de la page (P4-a). */
function BandeauEcranPerime({ onMasquer }: { onMasquer: () => void }) {
  return (
"""

BANDEAU_CORPS = """        <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 border-b border-warning/30 bg-background/95 px-4 py-2 text-sm text-foreground shadow-sm backdrop-blur">
          <RefreshCw className="size-4 shrink-0 text-warning" aria-hidden="true" />
          <span className="truncate">
            Hermes a été mis à jour — cette page affiche encore l'ancienne version.
          </span>
          <Button
            size="sm"
            className="h-7 shrink-0 px-2"
            onClick={() => window.location.reload()}
          >
            Recharger la page
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 shrink-0 p-0"
            aria-label="Masquer ce bandeau pour cette version"
            onClick={onMasquer}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>"""

BANDEAU_PIED = "\n  );\n}"

# ── Effet réglages : corps verbatim en feuille (sidebarRef/setSidebarHidden en params) ──
ONSETTINGS_ANCIEN = """  useEffect(() => {
    return onSettingsChanged(({ key, value }) => {
      if (key === SIDEBAR_WIDTH_KEY) {
        if (typeof value !== "number") return;
        const pct = Math.min(34, Math.max(12, value));
        const cur = sidebarRef.current?.getSize();
        if (cur == null || Math.abs(cur - pct) > 0.05) {
          sidebarRef.current?.resize(pct);
        }
      } else if (key === "fork.sidebar.hidden") {
        // F-61 : masquage de la sidebar appliqué en direct (volet Paramètres)
        setSidebarHidden(typeof value === "boolean" ? value : false);
      }
    });
  }, []);"""

ONSETTINGS_NOUVEAU = """  useEffect(() => {
    return onSettingsChanged(({ key, value }) =>
      appliquerChangementReglage(key, value, sidebarRef, setSidebarHidden)
    );
  }, []);"""

ONSETTINGS_ENTETE = """/** Largeur de sidebar + F-61 : application immédiate des réglages (garde-fou anti-boucle). */
function appliquerChangementReglage(
  key: string,
  value: unknown,
  sidebarRef: RefObject<ImperativePanelHandle | null>,
  setSidebarHidden: Dispatch<SetStateAction<boolean>>
): void {
"""

ONSETTINGS_CORPS = """      if (key === SIDEBAR_WIDTH_KEY) {
        if (typeof value !== "number") return;
        const pct = Math.min(34, Math.max(12, value));
        const cur = sidebarRef.current?.getSize();
        if (cur == null || Math.abs(cur - pct) > 0.05) {
          sidebarRef.current?.resize(pct);
        }
      } else if (key === "fork.sidebar.hidden") {
        // F-61 : masquage de la sidebar appliqué en direct (volet Paramètres)
        setSidebarHidden(typeof value === "boolean" ? value : false);
      }"""

ONSETTINGS_PIED = "\n}"


def transformer(txt: str):
    # 0. Bloc partage → hook neuf (corps = HEAD découpé + renommages).
    if txt.count(SHARE_DEBUT) != 1:
        raise SystemExit("ANCRE share début — abort")
    i = txt.index(SHARE_DEBUT)
    k = txt.index(SHARE_FIN, i)
    bloc = txt[i:k + len("  }, [chat.activeId, toast]);")]
    bloc_sans_commentaire = bloc[bloc.index("  const [share, setShare]"):]
    corps_hook = renomme(bloc_sans_commentaire, SHARE_RENOMME)
    hook_txt = HOOK_GABARIT + corps_hook + "\n  return { share, handleShareCreate, handleShareRevoke };\n}\n"
    txt = txt.replace(bloc, APPEL_HOOK)

    # 1. Feuilles : corps CALCULÉS (HEAD découpé + renommages), zéro transcription.
    blocs = ["// ── Feuilles de HermesWebPage (audit CRAP 2026-11, P4-a) : corps VERBATIM,",
             "// renommages énumérés chat.X → X ; wrappers en deps explicites, tableaux",
             "// de deps du useCallback/useMemo inchangés.", ""]
    for x in F:
        if txt.count(x["open"]) != 1:
            raise SystemExit(f"ANCRE {x['open'][:50]!r} : {txt.count(x['open'])} — abort")
        i = txt.index(x["open"])
        j = txt.index(x["close"], i)
        corps = txt[i + len(x["open"]):j]
        fin = j + len(x["close"])
        ancien = txt[i:fin]
        if txt.count(ancien) != 1:
            raise SystemExit(f"BLOC {x['open'][:50]!r} : non unique — abort")
        txt = txt.replace(ancien, x["wrapper"])
        blocs.append(x["entete"] + renomme(corps, x["renams"]) + x["pied"])
        blocs.append("")

    # 2. gesteClavier.
    if txt.count(GESTE_ANCIEN_EFFET) != 1:
        raise SystemExit("EFFET clavier : non unique — abort")
    corps_clavier_debut = GESTE_ANCIEN_EFFET.index("      const mod")
    corps_clavier_fin = GESTE_ANCIEN_EFFET.index("\n    };", corps_clavier_debut)
    corps_clavier = GESTE_ANCIEN_EFFET[corps_clavier_debut:corps_clavier_fin]
    txt = txt.replace(GESTE_ANCIEN_EFFET, GESTE_NOUVEAU_EFFET)
    blocs.append(GESTE_ENTETE + renomme(corps_clavier, GESTE_RENOMME) + "\n}")
    blocs.append("")

    # 3. Bandeau « écran périmé » (JSX verbatim, onMasquer en prop).
    if txt.count(BANDEAU_ANCIEN) != 1:
        raise SystemExit("BANDEAU : non unique — abort")
    txt = txt.replace(BANDEAU_ANCIEN, BANDEAU_NOUVEAU)
    blocs.append(BANDEAU_ENTETE + BANDEAU_CORPS + BANDEAU_PIED)
    blocs.append("")

    # 4. Effet réglages (corps verbatim en feuille).
    if txt.count(ONSETTINGS_ANCIEN) != 1:
        raise SystemExit("ONSETTINGS : non unique — abort")
    txt = txt.replace(ONSETTINGS_ANCIEN, ONSETTINGS_NOUVEAU)
    blocs.append(ONSETTINGS_ENTETE + ONSETTINGS_CORPS + ONSETTINGS_PIED)
    blocs.append("")

    ancre = "// LABO SIDEBAR (éphémère)"
    if txt.count(ancre) != 1:
        raise SystemExit("ANCRE LABO : non unique — abort")
    txt = txt.replace(ancre, "\n".join(blocs) + "\n" + ancre)

    # 3. Imports et types.
    ancre_imp = 'import { useHermesChat } from "@/hooks/use-hermes-chat";\n'
    if txt.count(ancre_imp) != 1:
        raise SystemExit("ANCRE import : non unique — abort")
    txt = txt.replace(ancre_imp,
                      ancre_imp + 'import { useShareConversation } from "@/hooks/use-share-conversation";\n')
    ancre_react = 'import { useCallback, useEffect, useMemo, useRef, useState } from "react";\n'
    if txt.count(ancre_react) != 1:
        raise SystemExit("ANCRE react : non unique — abort")
    txt = txt.replace(ancre_react,
                      ancre_react + 'import type { Dispatch, RefObject, SetStateAction } from "react";\n')
    ancre_types_import = 'import type { Artifact, ConversationMeta, ChatMessage, ShareView, TurnTools } from "@/lib/chat-types";\n'
    if txt.count(ancre_types_import) != 1:
        raise SystemExit("ANCRE import types : non unique — abort")
    txt = txt.replace(ancre_types_import,
                      'import type { Artifact, ConversationMeta, ChatMessage, TurnTools } from "@/lib/chat-types";\n')
    ancre_types = 'const SIDEBAR_WIDTH_KEY = "fork.ui.sidebar.width"; // registre des réglages (FORK.md §6)\n'
    if txt.count(ancre_types) != 1:
        raise SystemExit("ANCRE types : non unique — abort")
    txt = txt.replace(ancre_types, ancre_types + """
type ChatApi = ReturnType<typeof useHermesChat>;
type ProvidersApi = ReturnType<typeof useProviders>;
type ToastFn = ReturnType<typeof useToast>["toast"];
""")
    return txt, hook_txt


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    original = charger()
    transforme, hook_txt = transformer(original)
    if args.dry_run:
        diff = difflib.unified_diff(
            original.splitlines(), transforme.splitlines(), "page-avant", "page-apres", lineterm=""
        )
        for ligne in diff:
            print(ligne)
        print("=== HOOK (aperçu) ===")
        for ligne in hook_txt.splitlines()[:24]:
            print(ligne)
        return
    ecrire_hook(hook_txt)
    ecrire_page(transforme)
    print(f"écrit : {HOOK}")
    print(f"écrit : {PAGE}")


if __name__ == "__main__":
    main()
