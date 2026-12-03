"""P4-l (03/12) — ExtensionRow (components/settings/extensions-section.tsx,
CC 54) : 5 feuilles de module + 1 fonction pure + 3 composants feuille, corps
VERBATIM découpés du HEAD (aucun renommage) ; les commentaires qui PRÉCÈDENT
un callback ou un bloc restent au site d'appel.

Feuilles de module (handlers) : basculerExtension · verifierExtension ·
mettreAJourExtension · epinglerExtension · retirerExtension — api, toast et
setters React passés en deps déstructurés sous le MÊME NOM en tête de
signature (le corps reste verbatim). Les handlers d'origine deviennent des
wrappers d'une ligne, même signature.

Fonction pure : libellesExtension — les quatre dérivations tone / statusLabel
/ typeLabel / sub (corps verbatim) ; typeLabel ne sert qu'à sub, la carte ne
déstructure que tone, statusLabel et sub.

Composants feuille (JSX) : ExtensionEntete · ActionsExtension ·
DernieresModifications — props du même nom que les variables de la carte,
corps verbatim. Entete et Actions réémettent le <div> que l'ancre avale ;
DernieresModifications rend un fragment (son corps est un `{isRepo ? … : null}`).
La boîte « Retirer … ? » et le conteneur du corps déplié restent dans la carte.

Usage : python p4l_extension_row_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/extensions-section.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4l-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = """// ── Feuilles d'ExtensionRow (audit CRAP 2026-11, P4-l) : corps VERBATIM
// découpés du HEAD (aucun renommage). api, toast et setters React passent en
// deps déstructurés sous le MÊME NOM en tête de signature — le corps reste
// verbatim ; les handlers d'origine deviennent des wrappers d'une ligne.

/** Setter d'état React (valeur ou fonctionnelle) — même forme que Dispatch<SetStateAction<T>>. */
type Setter<T> = (v: T | ((prev: T) => T)) => void;

type ToastFn = ReturnType<typeof useToast>["toast"];

type DepsBasculer = {
  ext: ExtensionView;
  api: ProvidersApi;
  toast: ToastFn;
  toggling: boolean;
  setToggling: Setter<boolean>;
};

/** Bascule de l'extension (garde double-bascule, chien de garde 8 s). */
async function basculerExtension(
  { ext, api, toast, toggling, setToggling }: DepsBasculer,
  enabled: boolean
): Promise<void> {
@@corps_basculer@@
}

type DepsActionDepot = {
  ext: ExtensionView;
  api: ProvidersApi;
  toast: ToastFn;
  busy: "check" | "update" | null;
  setBusy: Setter<"check" | "update" | null>;
  onCommits: (id: string, commits: ExtensionCommit[] | null) => void;
};

/** « Vérifier » : dernier commit distant, épingle retirée pour vérifier. */
async function verifierExtension({
  ext,
  api,
  toast,
  busy,
  setBusy,
  onCommits,
}: DepsActionDepot): Promise<void> {
@@corps_verifier@@
}

/** « Mettre à jour » : suit le dernier commit distant. */
async function mettreAJourExtension({
  ext,
  api,
  toast,
  busy,
  setBusy,
  onCommits,
}: DepsActionDepot): Promise<void> {
@@corps_mettre_a_jour@@
}

type DepsFiche = {
  ext: ExtensionView;
  api: ProvidersApi;
  toast: ToastFn;
};

/** Épingle la version courante (ou la détache). */
async function epinglerExtension({ ext, api, toast }: DepsFiche): Promise<void> {
@@corps_epingler@@
}

/** Retire l'extension d'Hermes (irréversible — la carte passe par la garde). */
async function retirerExtension({ ext, api, toast }: DepsFiche): Promise<void> {
@@corps_retirer@@
}

/** Libellés de la carte : ton de pastille, statut et ligne secondaire. */
function libellesExtension(
  ext: ExtensionView,
  isRepo: boolean
): { tone: PastilleTone; statusLabel: string | undefined; sub: string } {
@@corps_libelles@@  return { tone, statusLabel, sub };
}

"""

JSX_LEAVES = """// ── Blocs JSX d'ExtensionRow en composants feuille (P4-l) : props du même
// nom que les variables de la carte, corps VERBATIM — aucun nœud DOM ajouté.

/** En-tête : bouton d'ouverture (icône, nom, épingle, ligne secondaire,
 *  pastille, chevron) et Switch HORS du bouton. */
function ExtensionEntete(props: {
  ext: ExtensionView;
  isRepo: boolean;
  sub: string;
  tone: PastilleTone;
  statusLabel: string | undefined;
  open: boolean;
  setOpen: Setter<boolean>;
  handleToggle: (enabled: boolean) => Promise<void>;
  toggling: boolean;
}) {
  const { ext, isRepo, sub, tone, statusLabel, open, setOpen, handleToggle, toggling } = props;
  return (
      <div className="flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/60">
@@corps_entete@@      </div>
  );
}

/** Actions du corps déplié : Mettre à jour, Vérifier, Épingler, Retirer. */
function ActionsExtension(props: {
  isRepo: boolean;
  ext: ExtensionView;
  busy: "check" | "update" | null;
  handleUpdate: () => Promise<void>;
  handleCheck: () => Promise<void>;
  handlePin: () => Promise<void>;
  setPendingRemove: Setter<boolean>;
}) {
  const { isRepo, ext, busy, handleUpdate, handleCheck, handlePin, setPendingRemove } = props;
  return (
          <div className="flex flex-wrap items-center gap-2">
@@corps_actions@@          </div>
  );
}

/** Dernières modifications du dépôt (5 derniers commits), ou la relance
 *  « Vérifier » si aucune n'est encore rapatriée. */
function DernieresModifications(props: { isRepo: boolean; commits: ExtensionCommit[] | null }) {
  const { isRepo, commits } = props;
  return (
    <>
@@corps_commits@@
    </>
  );
}

"""

# ── Handlers : (début avalé, fin avalée) ── le corps entre les deux part en feuille.
FERMETURE = "\n  };\n"
HANDLERS = [
    # (nom, signature, lignes de corps attendues — la dernière sans son saut
    #  de ligne, avalé par la fermeture ; le gabarit le rapporte, wrapper)
    ("basculer", "  const handleToggle = async (enabled: boolean) => {\n", 15,
     "  const handleToggle = async (enabled: boolean) =>\n"
     "    basculerExtension({ ext, api, toast, toggling, setToggling }, enabled);\n"),
    ("verifier", "  const handleCheck = async () => {\n", 22,
     "  const handleCheck = async () =>\n"
     "    verifierExtension({ ext, api, toast, busy, setBusy, onCommits });\n"),
    ("mettre_a_jour", "  const handleUpdate = async () => {\n", 16,
     "  const handleUpdate = async () =>\n"
     "    mettreAJourExtension({ ext, api, toast, busy, setBusy, onCommits });\n"),
    ("epingler", "  const handlePin = async () => {\n", 14,
     "  const handlePin = async () => epinglerExtension({ ext, api, toast });\n"),
    ("retirer", "  const handleRemove = async () => {\n", 9,
     "  const handleRemove = async () => retirerExtension({ ext, api, toast });\n"),
]

# ── Libellés : les quatre dérivations partent en fonction pure.
DEBUT_LIBELLES = "  const tone = !ext.enabled ? \"off\" : ext.updateAvailable ? \"warn\" : \"ok\";\n"
FIN_LIBELLES = "    .join(\" · \");\n"
W_LIBELLES = "  const { tone, statusLabel, sub } = libellesExtension(ext, isRepo);\n"

# ── Blocs JSX : début avalé, fin = pied (avalé, réémis par la feuille) + reste
#    (qui demeure dans l'appelant). ──
COMMENTAIRE_CORPS = "      {/* Corps déplié : actions + dernières modifications */}\n"
COMMENTAIRE_COMMITS = "          {/* Dernières modifications (dépôts) */}\n"

BLOCS = [
    # (nom, début, fin, pied, nouveau, lignes de corps attendues)
    ("entete",
     "      <div className=\"flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/60\">\n",
     "      </div>\n\n" + COMMENTAIRE_CORPS,
     "      </div>\n",
     "      <ExtensionEntete\n"
     "        ext={ext}\n"
     "        isRepo={isRepo}\n"
     "        sub={sub}\n"
     "        tone={tone}\n"
     "        statusLabel={statusLabel}\n"
     "        open={open}\n"
     "        setOpen={setOpen}\n"
     "        handleToggle={handleToggle}\n"
     "        toggling={toggling}\n"
     "      />\n",
     38),
    ("actions",
     "          <div className=\"flex flex-wrap items-center gap-2\">\n",
     "          </div>\n\n" + COMMENTAIRE_COMMITS,
     "          </div>\n",
     "          <ActionsExtension\n"
     "            isRepo={isRepo}\n"
     "            ext={ext}\n"
     "            busy={busy}\n"
     "            handleUpdate={handleUpdate}\n"
     "            handleCheck={handleCheck}\n"
     "            handlePin={handlePin}\n"
     "            setPendingRemove={setPendingRemove}\n"
     "          />\n",
     53),
    ("commits",
     COMMENTAIRE_COMMITS,
     "\n        </div>\n      ) : null}\n",
     "",
     COMMENTAIRE_COMMITS
     + "          <DernieresModifications isRepo={isRepo} commits={commits} />",
     20),
]

ANCRE_IMP = 'import { Pastille } from "@/components/settings/bits";\n'
IMP_NOUVEAU = 'import { Pastille, type PastilleTone } from "@/components/settings/bits";\n'
ANCRE_CARTE = " Une extension (d"


def debut_ligne(txt: str, motif: str) -> int:
    """Index du DÉBUT de la ligne qui contient `motif` (unique) — évite de
    recopier les tirets cadratins du commentaire de section."""
    if txt.count(motif) != 1:
        _echec(f"motif « {motif[:50]} » : {txt.count(motif)} occurrence(s)")
    return txt.rfind("\n", 0, txt.index(motif)) + 1


def couper_bloc(txt: str, nom: str, debut: str, fin: str, pied: str, nouveau: str, attendu: int):
    """Remplace [début .. fin) par `nouveau + reste` (fin == pied + reste) et
    renvoie le corps situé entre début et fin (lignes assertées)."""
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
    if corps.count("\n") != attendu:
        _echec(f"{nom} : corps de {corps.count(chr(10))} lignes, {attendu} attendues")
    txt = txt[:i] + nouveau + reste + txt[j + len(fin):]
    return txt, corps


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main (contrairement aux corps) —
    # un reste de saisie (« *** », « ... ») doit avorter AVANT toute écriture.
    gabarits = (("FEUILLES", FEUILLES), ("JSX_LEAVES", JSX_LEAVES), ("W_LIBELLES", W_LIBELLES),
                ("IMP_NOUVEAU", IMP_NOUVEAU),
                *((f"wrapper {h[0]}", h[3]) for h in HANDLERS),
                *((f"bloc {b[0]}", b[4]) for b in BLOCS))
    for nom_gab, gabarit in gabarits:
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    corps = {}

    # 1. Handlers → wrappers d'une ligne ; corps en feuilles de module.
    for nom, debut, attendu, wrapper in HANDLERS:
        if txt.count(debut) != 1:
            _echec(f"handler {nom} : {txt.count(debut)} occurrence(s)")
        i = txt.index(debut)
        j = txt.find(FERMETURE, i + len(debut))
        if j < 0:
            _echec(f"handler {nom} : fermeture introuvable")
        bloc = txt[i + len(debut):j]
        if bloc.count("\n") != attendu:
            _echec(f"handler {nom} : corps de {bloc.count(chr(10))} lignes, {attendu} attendues")
        corps[nom] = bloc
        txt = txt[:i] + wrapper + txt[j + len(FERMETURE):]

    # 2. Libellés → fonction pure.
    if txt.count(DEBUT_LIBELLES) != 1 or txt.count(FIN_LIBELLES) != 1:
        _echec("libellés : ancres non uniques")
    i = txt.index(DEBUT_LIBELLES)
    j = txt.index(FIN_LIBELLES) + len(FIN_LIBELLES)
    corps["libelles"] = txt[i:j]
    if corps["libelles"].count("\n") != 10:
        _echec(f"libellés : {corps['libelles'].count(chr(10))} lignes, 10 attendues")
    txt = txt[:i] + W_LIBELLES + txt[j:]

    # 3. Blocs JSX → composants feuille (ordre du document).
    for nom, debut, fin, pied, nouveau, attendu in BLOCS:
        txt, corps[nom] = couper_bloc(txt, nom, debut, fin, pied, nouveau, attendu)

    # 4. Import du type PastilleTone (pas d'autre import : Setter/ToastFn sont locaux).
    if txt.count(ANCRE_IMP) != 1:
        _echec("import Pastille : non unique")
    txt = txt.replace(ANCRE_IMP, IMP_NOUVEAU)

    # 5. Feuilles insérées avant le commentaire de section de la carte.
    feuilles = FEUILLES + JSX_LEAVES
    attendues = {marque[len("corps_"):] for marque in feuilles.split("@@")[1::2]}
    if attendues != set(corps):
        _echec(f"marques {sorted(attendues)} ≠ corps {sorted(corps)}")
    for nom, valeur in corps.items():
        marque = f"@@corps_{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@corps_" in feuilles:
        _echec("marque non substituée")
    ancre = debut_ligne(txt, ANCRE_CARTE)
    return txt[:ancre] + feuilles + txt[ancre:]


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
        i = transforme.index(ANCRE_CARTE)
        i = transforme.rfind("\n", 0, i) + 1
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
