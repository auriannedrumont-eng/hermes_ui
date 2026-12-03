"""P4-i (03/12) — ChatHeader (components/chat/chat-header.tsx, CC 37) : un hook
et sept composants feuille, corps VERBATIM découpés du HEAD (aucun renommage) ;
les commentaires qui PRÉCÈDENT un bloc restent au site d'appel, ceux qui sont
DANS un bloc partent avec leur corps.

Hook : useCopyShareLink(share) — la ligne useState de `copied` et la fonction
copyLink, verbatim ; rend { copied, copyLink }.

Composants feuille (JSX) : BoutonSidebar · TitreConversation · PastillePrompt ·
StatutConnexion · MenuPartage · MenuExport · BoutonParametres — props du même nom
que les variables de l'en-tête. Les blocs `{cond ? ( … ) : null}` rendent dans un
fragment et RÉÉMETTENT leur ouvrant (avalé par l'ancre) ; BoutonParametres réémet
les quatre lignes d'ouverture du <Button> — DOM rendu identique. Le useMemo
`crumb` et le bouton Dépannage (aucune branche) restent dans l'en-tête.

Incident de séance : la première écriture laissait quatre feuilles (sidebar,
titre, pastille, statut) sans leur `{cond ? (` ouvrant — corps terminé par un
`) : null}` orphelin, tsc front l'a pris (TS1381 ×4) ; fichier remis à HEAD,
ouvrants réémis par les feuilles (la faute de P4-f, reproduite — la règle est
maintenant dans le gabarit). Seconde passe : la prop onToggleSidebar de
BoutonSidebar était typée obligatoire alors que l'en-tête la reçoit optionnelle
(TS2322) — rendue optionnelle, comme la prop d'origine.

Usage : python p4i_chat_header_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/chat-header.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4i-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = """// ── Feuilles de ChatHeader (audit CRAP 2026-11, P4-i) : corps VERBATIM découpés
// du HEAD (aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc restent au
// site d'appel, ceux qui sont DANS un bloc partent avec leur corps. Props du
// même nom que les variables de l'en-tête — le DOM rendu est identique.

/** Copie du lien public : feedback inline « Lien copié » (toast inutile ici). */
function useCopyShareLink(share: ShareView | null) {
@@etat@@
  const copyLink = async () => {
@@copylink@@
  };
  return { copied, copyLink };
}

/** Bouton bureau de masquage / réaffichage de la sidebar (F-61). */
function BoutonSidebar(props: { sidebarHidden: boolean; onToggleSidebar?: () => void }) {
  const { sidebarHidden, onToggleSidebar } = props;
  return (
    <>
      {onToggleSidebar ? (
@@sidebar@@
    </>
  );
}

/** Titre : « Sans dossier › nom » ou « parent › dossier › nom », sinon « Hermes ». */
function TitreConversation(props: {
  activeConversation: ConversationMeta | null;
  crumb: { parent: Project | null; folder: Project } | null;
}) {
  const { activeConversation, crumb } = props;
  return (
    <>
      {activeConversation ? (
@@titre@@
    </>
  );
}

/** Pastille du prompt système (F-11). */
function PastillePrompt(props: { hasPrompt: boolean; onOpenPrompt?: () => void }) {
  const { hasPrompt, onOpenPrompt } = props;
  return (
    <>
      {onOpenPrompt ? (
@@pastille@@
    </>
  );
}

/** Pastille « Hermes branché » et badge « Hors ligne ». */
function StatutConnexion(props: { mode: GatewayMode | null; connected: boolean }) {
  const { mode, connected } = props;
  return (
    <>
      {mode === "gateway" && connected ? (
@@statut@@
    </>
  );
}

/** Menu Partager : lien public, copie, vue publique, révocation. */
function MenuPartage(props: {
  activeConversation: ConversationMeta | null;
  hasMessages: boolean;
  share: ShareView | null;
  onShareCreate: () => Promise<ShareView | null>;
  setRevokeOpen: Dispatch<SetStateAction<boolean>>;
  copied: boolean;
  copyLink: () => Promise<void>;
}) {
  const {
    activeConversation,
    hasMessages,
    share,
    onShareCreate,
    setRevokeOpen,
    copied,
    copyLink,
  } = props;
  return (
    <>
      {activeConversation && hasMessages ? (
@@partage@@
    </>
  );
}

/** Menu Exporter : Markdown, JSON, PDF. */
function MenuExport(props: {
  activeConversation: ConversationMeta | null;
  hasMessages: boolean;
  onExport: (format: ExportFormat) => void;
}) {
  const { activeConversation, hasMessages, onExport } = props;
  return (
    <>
      {activeConversation && hasMessages ? (
@@export@@
    </>
  );
}

/** Bouton Paramètres ((105)) et son point de mise à jour (v0.3.3). */
function BoutonParametres(props: { updateAvailable?: string | null; onOpenSettings: () => void }) {
  const { updateAvailable, onOpenSettings } = props;
  return (
      <Button
        variant="ghost"
        size="icon"
        className="relative h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground"
@@params@@
  );
}

"""

# ── Hook : la ligne d'état part telle quelle, la fonction copyLink avec son corps.
ETAT = "  const [copied, setCopied] = useState(false);\n"
ETAT_NOUVEAU = "  const { copied, copyLink } = useCopyShareLink(share);\n"
COPYLINK_DEBUT = "  const copyLink = async () => {\n"
COPYLINK_FIN = "\n  };\n"

# ── Blocs JSX : (début, fin, pied, nouveau) — même contrat que couper_bloc (P4-c).
COND_MENU = "      {activeConversation && hasMessages ? (\n"
BLOCS = [
    ("sidebar",
     "      {onToggleSidebar ? (\n",
     "\n\n      {/* Titre de la conversation + fil d'Ariane (F-59) */}\n",
     "",
     "      <BoutonSidebar\n"
     "        sidebarHidden={sidebarHidden}\n"
     "        onToggleSidebar={onToggleSidebar}\n"
     "      />"),
    ("titre",
     "        {activeConversation ? (\n",
     "\n        {/* Prompt système (F-11) :",
     "\n",
     "        <TitreConversation\n"
     "          activeConversation={activeConversation}\n"
     "          crumb={crumb}\n"
     "        />\n"),
    ("pastille",
     "        {onOpenPrompt ? (\n",
     "\n      </div>\n",
     "\n      </div>\n",
     "        <PastillePrompt\n"
     "          hasPrompt={hasPrompt}\n"
     "          onOpenPrompt={onOpenPrompt}\n"
     "        />\n"
     "      </div>\n"),
    ("statut",
     "      {mode === \"gateway\" && connected ? (\n",
     "\n\n      {/* Dépannage (F-31)",
     "",
     "      <StatutConnexion mode={mode} connected={connected} />"),
    ("partage",
     "      {/* Partage public lecture seule (F-13) */}\n" + COND_MENU,
     "\n\n      {/* Export de la conversation */}\n",
     "",
     "      {/* Partage public lecture seule (F-13) */}\n"
     "      <MenuPartage\n"
     "        activeConversation={activeConversation}\n"
     "        hasMessages={hasMessages}\n"
     "        share={share}\n"
     "        onShareCreate={onShareCreate}\n"
     "        setRevokeOpen={setRevokeOpen}\n"
     "        copied={copied}\n"
     "        copyLink={copyLink}\n"
     "      />"),
    ("export",
     "      {/* Export de la conversation */}\n" + COND_MENU,
     "\n\n      <ThemeToggle />\n",
     "",
     "      {/* Export de la conversation */}\n"
     "      <MenuExport\n"
     "        activeConversation={activeConversation}\n"
     "        hasMessages={hasMessages}\n"
     "        onExport={onExport}\n"
     "      />"),
    ("params",
     "      <Button\n"
     "        variant=\"ghost\"\n"
     "        size=\"icon\"\n"
     "        className=\"relative h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground\"\n",
     "\n      <ConfirmDestructiveDialog\n",
     "",
     "      <BoutonParametres\n"
     "        updateAvailable={updateAvailable}\n"
     "        onOpenSettings={onOpenSettings}\n"
     "      />"),
]

ANCRE_IMPORT = 'import { useMemo, useState } from "react";\n'
IMPORT_NOUVEAU = ANCRE_IMPORT + 'import type { Dispatch, SetStateAction } from "react";\n'
ANCRE_HEADER = "export function ChatHeader({\n"


def couper_bloc(txt: str, nom: str, debut: str, fin: str, pied: str, nouveau: str):
    """Remplace [début .. fin) par `nouveau + reste` (fin == pied + reste) et
    renvoie le corps situé entre début et fin."""
    if not fin.startswith(pied):
        _echec(f"{nom} : le pied n'ouvre pas la fin")
    reste = fin[len(pied):]
    if not pied:
        # Pied vide : la fin commence par le terminateur de la dernière ligne
        # du corps — `nouveau` ne porte donc pas son propre saut de ligne final.
        if not reste.startswith("\n") or nouveau.endswith("\n"):
            _echec(f"{nom} : pied vide — fin doit commencer par \\n, nouveau sans \\n final")
    if txt.count(debut) != 1:
        _echec(f"{nom} début : {txt.count(debut)} occurrence(s)")
    i = txt.index(debut)
    j = txt.find(fin, i + len(debut))
    if j < 0:
        _echec(f"{nom} fin : introuvable après le début")
    corps = txt[i + len(debut):j]
    txt = txt[:i] + nouveau + reste + txt[j + len(fin):]
    return txt, corps


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main (contrairement aux corps) —
    # un reste de saisie (« *** », « ... ») doit avorter AVANT toute écriture.
    for nom_gab, gabarit in (("FEUILLES", FEUILLES), ("IMPORT_NOUVEAU", IMPORT_NOUVEAU),
                             ("ETAT_NOUVEAU", ETAT_NOUVEAU),
                             *((f"bloc {b[0]}", b[4]) for b in BLOCS)):
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    corps = {}

    # 1. Hook : la ligne d'état part, remplacée par l'appel ; copyLink découpée.
    if txt.count(ETAT) != 1:
        _echec(f"état copied : {txt.count(ETAT)} occurrence(s)")
    corps["etat"] = ETAT
    txt = txt.replace(ETAT, ETAT_NOUVEAU)
    if txt.count(COPYLINK_DEBUT) != 1:
        _echec(f"copyLink : {txt.count(COPYLINK_DEBUT)} occurrence(s)")
    i = txt.index(COPYLINK_DEBUT)
    j = txt.find(COPYLINK_FIN, i + len(COPYLINK_DEBUT))
    if j < 0:
        _echec("copyLink : fermeture introuvable")
    corps["copylink"] = txt[i + len(COPYLINK_DEBUT):j]
    txt = txt[:i] + "\n" + txt[j + len(COPYLINK_FIN):]

    # 2. Blocs JSX → composants feuille (ordre du document).
    for nom, debut, fin, pied, nouveau in BLOCS:
        txt, corps[nom] = couper_bloc(txt, nom, debut, fin, pied, nouveau)

    # 3. Import des types React manquants.
    if txt.count(ANCRE_IMPORT) != 1:
        _echec("import react : non unique")
    txt = txt.replace(ANCRE_IMPORT, IMPORT_NOUVEAU)

    # 4. Feuilles insérées avant l'en-tête.
    if txt.count(ANCRE_HEADER) != 1:
        _echec("ChatHeader : non unique")
    feuilles = FEUILLES
    for nom, valeur in corps.items():
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@" in feuilles:
        _echec("marque non substituée")
    return txt.replace(ANCRE_HEADER, feuilles + ANCRE_HEADER)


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
        i = transforme.index("export function ChatHeader({")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
