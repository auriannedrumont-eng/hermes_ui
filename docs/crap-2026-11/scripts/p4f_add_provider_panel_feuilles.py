"""P4-f (03/12) — AddProviderPanel (components/settings/providers-section.tsx,
CC 37) : deux feuilles de module + quatre composants feuille, corps VERBATIM
découpés du HEAD (aucun renommage) ; les commentaires internes partent avec
leurs corps, ceux qui PRÉCÈDENT un bloc restent au site d'appel.

Feuilles de module : choisirPreset (ex-`pick`) · ajouterFournisseur
(ex-`handleAdd`, async) — setters React, api, toast et valeurs lues en deps
explicites sous le MÊME NOM (déstructurés en tête de feuille : le corps reste
verbatim). Les handlers d'origine deviennent des wrappers d'une ligne.

Composants feuille (JSX) : SelecteurFournisseur · AccrocheFournisseur ·
ChampAdresseFournisseur · BoutonsAjoutFournisseur — props du même nom que les
variables du panneau, corps verbatim. La ligne `const zaiSelected = …` (logique
d'affichage de l'accroche seule) est coupée du panneau et vit dans
AccrocheFournisseur, verbatim. Les quatre rendent un fragment (aucun nœud
DOM ajouté) ; SelecteurFournisseur et ChampAdresseFournisseur réémettent le
<Label …> avalé par leur ancre, AccrocheFournisseur le `{selected ? (`
ouvrant, BoutonsAjoutFournisseur le <div className="mt-2.5 flex justify-end
gap-2"> — DOM rendu identique.

Incident de séance : la première écriture laissait AccrocheFournisseur sans
son `{selected ? (` ouvrant (corps terminé par un `) : null}` orphelin) — tsc
front l'a pris (TS1381) ; fichier remis à HEAD, ouvrant réémis par la feuille.

Usage : python p4f_add_provider_panel_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/providers-section.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4f-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


FEUILLES = """// ── Feuilles de AddProviderPanel (audit CRAP 2026-11, P4-f) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes partent avec
// leurs corps. setters React, api, toast et valeurs lues passés en deps
// explicites sous le même nom.

function choisirPreset(
  value: string,
  deps: {
    entries: ProviderCatalogEntry[];
    setPreset: Dispatch<SetStateAction<string>>;
    setEndpoint: Dispatch<SetStateAction<string>>;
  }
) {
  const { entries, setPreset, setEndpoint } = deps;
@@corps_pick@@
}

async function ajouterFournisseur(deps: {
  adding: boolean;
  endpoint: string;
  isCustom: boolean;
  presetValue: string;
  selected: ProviderCatalogEntry | null;
  api: ProvidersApi;
  kind: ProviderKind;
  setAdding: Dispatch<SetStateAction<boolean>>;
  toast: ToastFn;
  onClose: () => void;
}): Promise<void> {
  const { adding, endpoint, isCustom, presetValue, selected, api, kind, setAdding, toast, onClose } = deps;
@@corps_handle_add@@
}

"""

JSX_LEAVES = """// ── Blocs JSX de AddProviderPanel en composants feuille (P4-f) : props du même
// nom que les variables du panneau, corps VERBATIM — les fragments n'ajoutent
// aucun nœud, le DOM rendu est identique.

/** Sélecteur : fournisseur connu (catalogue) ou adresse personnalisée. */
function SelecteurFournisseur(props: {
  kind: ProviderKind;
  preset: string;
  presetValue: string;
  entries: ProviderCatalogEntry[];
  pick: (value: string) => void;
}) {
  const { kind, preset, presetValue, entries, pick } = props;
  return (
    <>
      <Label
        htmlFor="add-provider-select"
@@corps_selecteur@@
    </>
  );
}

/** Accroche du fournisseur choisi : son slogan, et la note des deux portefeuilles z.ai. */
function AccrocheFournisseur(props: { selected: ProviderCatalogEntry | null }) {
  const { selected } = props;
@@corps_zai@@
  return (
    <>
      {selected ? (
@@corps_accroche@@
    </>
  );
}

/** Champ de l'adresse (pré-remplie, modifiable) — Entrée valide l'ajout. */
function ChampAdresseFournisseur(props: {
  isCustom: boolean;
  endpoint: string;
  setEndpoint: Dispatch<SetStateAction<string>>;
  handleAdd: () => Promise<void>;
}) {
  const { isCustom, endpoint, setEndpoint, handleAdd } = props;
  return (
    <>
      <Label
        htmlFor="add-provider-endpoint"
@@corps_champ@@
    </>
  );
}

/** Pied : Annuler / Ajouter — désactivé tant que l'adresse personnalisée est invalide. */
function BoutonsAjoutFournisseur(props: {
  adding: boolean;
  isCustom: boolean;
  endpoint: string;
  onClose: () => void;
  handleAdd: () => Promise<void>;
}) {
  const { adding, isCustom, endpoint, onClose, handleAdd } = props;
  return (
      <div className="mt-2.5 flex justify-end gap-2">
@@corps_boutons@@
  );
}

"""

# ── Handlers : (début avalé, fin avalée) ── le corps entre les deux part en feuille.
FERMETURE = "\n  };\n"
HANDLERS = [
    ("pick", "  const pick = (value: string) => {\n"),
    ("handle_add", "  const handleAdd = async () => {\n"),
]

WRAPPERS = {
    "pick": (
        "  const pick = (value: string) =>\n"
        "    choisirPreset(value, { entries, setPreset, setEndpoint });\n"
    ),
    "handle_add": (
        "  const handleAdd = async () =>\n"
        "    ajouterFournisseur({\n"
        "      adding,\n"
        "      endpoint,\n"
        "      isCustom,\n"
        "      presetValue,\n"
        "      selected,\n"
        "      api,\n"
        "      kind,\n"
        "      setAdding,\n"
        "      toast,\n"
        "      onClose,\n"
        "    });\n"
    ),
}

# ── La const d'affichage de l'accroche : ligne coupée, réémise dans sa feuille.
ZAI = "  const zaiSelected = selected?.name === \"z.ai\" || selected?.name === \"z.ai Coding Plan\";\n"
ZAI_FIN = "\n  return (\n"

# ── Blocs JSX : début avalé, fin = pied (avalé, réémis par la feuille) + reste
#    (qui demeure dans l'appelant). Pied vide : le `nouveau` ne porte pas de
#    saut de ligne final (le marqueur suivant apporte le sien).
BLOCS = [
    # (nom, début, fin, pied, nouveau)
    ("selecteur",
     "      <Label\n"
     "        htmlFor=\"add-provider-select\"\n",
     "\n\n      {selected ? (\n",
     "",
     "      <SelecteurFournisseur\n"
     "        kind={kind}\n"
     "        preset={preset}\n"
     "        presetValue={presetValue}\n"
     "        entries={entries}\n"
     "        pick={pick}\n"
     "      />"),
    ("accroche",
     "      {selected ? (\n",
     "\n\n      <Label\n"
     "        htmlFor=\"add-provider-endpoint\"\n",
     "",
     "      <AccrocheFournisseur\n"
     "        selected={selected}\n"
     "      />"),
    ("champ",
     "      <Label\n"
     "        htmlFor=\"add-provider-endpoint\"\n",
     "\n\n      <div className=\"mt-2.5 flex justify-end gap-2\">\n",
     "",
     "      <ChampAdresseFournisseur\n"
     "        isCustom={isCustom}\n"
     "        endpoint={endpoint}\n"
     "        setEndpoint={setEndpoint}\n"
     "        handleAdd={handleAdd}\n"
     "      />"),
    ("boutons",
     "      <div className=\"mt-2.5 flex justify-end gap-2\">\n",
     "\n    </div>\n  );\n}\n\n// ── Le panneau (Fournisseurs ou Clés de services)",
     "\n    </div>\n  );\n}\n",
     "      <BoutonsAjoutFournisseur\n"
     "        adding={adding}\n"
     "        isCustom={isCustom}\n"
     "        endpoint={endpoint}\n"
     "        onClose={onClose}\n"
     "        handleAdd={handleAdd}\n"
     "      />\n"
     "    </div>\n  );\n}\n"),
]

ANCRE_IMPORT = 'import type { ProviderKind, ProviderStrategy, ProviderView } from "@/lib/chat-types";\n'
IMPORT_NOUVEAU = ('import type {\n'
                  '  ProviderCatalogEntry,\n'
                  '  ProviderKind,\n'
                  '  ProviderStrategy,\n'
                  '  ProviderView,\n'
                  '} from "@/lib/chat-types";\n')
ANCRE_PANNEAU = "// ── Panneau d'ajout : liste à sélectionner (v2.5)"


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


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
    for nom_gab, gabarit in (("FEUILLES", FEUILLES), ("JSX_LEAVES", JSX_LEAVES),
                             ("IMPORT_NOUVEAU", IMPORT_NOUVEAU),
                             *((f"bloc {b[0]}", b[4]) for b in BLOCS),
                             *((f"wrapper {w}", WRAPPERS[w]) for w in WRAPPERS)):
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    corps = {}
    # 1. Handlers → wrappers d'une ligne ; corps en feuilles de module.
    for nom, debut in HANDLERS:
        if txt.count(debut) != 1:
            _echec(f"handler {nom} : {txt.count(debut)} occurrence(s)")
        i = txt.index(debut)
        j = txt.find(FERMETURE, i + len(debut))
        if j < 0:
            _echec(f"handler {nom} : fermeture introuvable")
        corps[nom] = txt[i + len(debut):j]
        txt = txt[:i] + WRAPPERS[nom] + txt[j + len(FERMETURE):]

    # 2. La const zaiSelected : ligne coupée (le `return (` demeure).
    ancre_zai = ZAI + ZAI_FIN
    if txt.count(ancre_zai) != 1:
        _echec(f"zaiSelected : {txt.count(ancre_zai)} occurrence(s)")
    txt = txt.replace(ancre_zai, ZAI_FIN)
    corps["zai"] = ZAI

    # 3. Blocs JSX → composants feuille (ordre du document).
    for nom, debut, fin, pied, nouveau in BLOCS:
        txt, corps[nom] = couper_bloc(txt, nom, debut, fin, pied, nouveau)

    # 4. Import du type des entrées du catalogue.
    if txt.count(ANCRE_IMPORT) != 1:
        _echec("import chat-types : non unique")
    txt = txt.replace(ANCRE_IMPORT, IMPORT_NOUVEAU)

    # 5. Feuilles insérées avant le panneau.
    if txt.count(ANCRE_PANNEAU) != 1:
        _echec("panneau : commentaire non unique")
    feuilles = FEUILLES + JSX_LEAVES
    for nom, valeur in corps.items():
        marque = f"@@corps_{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@corps_" in feuilles:
        _echec("marque non substituée")
    txt = txt.replace(ANCRE_PANNEAU, feuilles + ANCRE_PANNEAU)
    return txt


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
        i = transforme.index("function AddProviderPanel(")
        j = transforme.index("// ── Le panneau (Fournisseurs")
        print(transforme[i:j])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
