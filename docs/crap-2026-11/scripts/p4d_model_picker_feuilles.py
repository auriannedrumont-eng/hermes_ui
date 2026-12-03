"""P4-d (03/12) — ModelPicker (components/chat/model-picker.tsx, CC 57) :
trois feuilles pures + trois composants feuille, corps VERBATIM découpés du
HEAD (aucun renommage) ; les commentaires internes partent avec leurs corps.

Feuilles pures : grouperParFournisseur (l'expression `byProvider`) ·
regrouperModeles (le callback du useMemo `grouped`, deps INCHANGÉES) ·
echelleEffort (efforts + activeEffort) — paramètres sous le même nom que les
variables du composant.

Composants feuille : LigneModele (l'ancien renderModel : les trois dérivations
+ le JSX, verbatim ; renderModel devient un wrapper qui le rend) ·
ListeModeles (le <CommandList> entier : favoris, groupes, chats IA web) ·
BlocEffort (le <div> effort / pilotage navigateur, entier). Les deux blocs
sont coupés LIGNE À LIGNE (balise ouvrante et fermante comprises) : la feuille
les rend telles quelles — DOM identique.

Le déclencheur (PopoverTrigger asChild) reste en place : enfant direct du
Slot Radix, il reçoit un ref — l'extraire exigerait de faire suivre le ref
pour trois branches seulement.

Usage : python p4d_model_picker_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/model-picker.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4d-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = """// ── Feuilles de ModelPicker (audit CRAP 2026-11, P4-d) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes
// accompagnent leurs corps.

/** L'info « fournisseur » doit rester lisible dans les titres de section. */
function grouperParFournisseur(
  source: ModelPickerProps["source"],
  mode: ModelPickerProps["mode"],
  filtered: ModelOption[]
): boolean {
  return (
@@corps_by_provider@@
  );
}

/** Groupes de la liste : hors favoris et hors chats IA web ; par fournisseur
 *  quand l'info doit rester lisible, sinon un seul groupe sans titre. */
function regrouperModeles(
  filtered: ModelOption[],
  favoriteIdSet: Set<string>,
  byProvider: boolean
) {
@@corps_grouped@@
}

/** Échelle d'effort portée par le modèle (repli générique) + valeur active. */
function echelleEffort(current: ModelOption | null, effort: string | null) {
@@corps_echelle@@
  return { efforts, activeEffort };
}

// ── Blocs JSX de ModelPicker en composants feuille (P4-d) : props du même
// nom que les variables du composant, corps VERBATIM (bloc entier, DOM identique).

/** Une ligne de modèle : coche, badge, étoile favori isolée de cmdk. */
function LigneModele({
  m,
  selectedModel,
  favoriteIds,
  toggleFavorite,
  pick,
}: {
  m: ModelOption;
  selectedModel: string | null;
  favoriteIds: string[];
  toggleFavorite: (id: string) => void;
  pick: (id: string) => void;
}) {
@@corps_ligne@@
}

/** La liste : favoris, groupes par fournisseur, chats IA web en fin. */
function ListeModeles({
  query,
  favorites,
  grouped,
  webchatRest,
  webchatProvider,
  renderModel,
}: {
  query: string;
  favorites: ModelOption[];
  grouped: ReturnType<typeof regrouperModeles>;
  webchatRest: ModelOption[];
  webchatProvider: string;
  renderModel: (m: ModelOption) => ReactNode;
}) {
  return (
@@bloc_liste@@  );
}

/** Échelle d'effort de raisonnement — ou, pour un « chat IA web », ce qu'il ne
 *  sait pas faire (spec pilotage §6). */
function BlocEffort({
  bare,
  isWebchatCurrent,
  efforts,
  activeEffort,
  onEffortChange,
}: {
  bare: boolean;
  isWebchatCurrent: boolean;
  efforts: ReturnType<typeof echelleEffort>["efforts"];
  activeEffort: string | null;
  onEffortChange: (effort: string) => void;
}) {
  return (
@@bloc_effort@@  );
}

"""

# ── Découpes « expression » : (début avalé, fin avalée, nouveau) ── le corps entre les
#    deux part en feuille. ──
EXPRESSIONS = [
    # (nom, début avalé, fin avalée, pied de la fin, nouveau)
    ("by_provider",
     "  const byProvider =\n",
     ";\n  const grouped = useMemo",
     ";",
     "  const byProvider = grouperParFournisseur(source, mode, filtered);"),
    ("grouped",
     "  const grouped = useMemo(() => {\n",
     "\n  }, [filtered, favoriteIdSet, byProvider]);\n",
     "\n  }, [filtered, favoriteIdSet, byProvider]);\n",
     "  const grouped = useMemo(\n"
     "    () => regrouperModeles(filtered, favoriteIdSet, byProvider),\n"
     "    [filtered, favoriteIdSet, byProvider]\n"
     "  );\n"),
    ("echelle",
     "  const efforts = current?.efforts?.length ? current.efforts : GENERIC_EFFORTS;\n"
     "  const activeEffort = effort && efforts.includes(effort) ? effort : null;\n",
     "",
     "",
     "  const { efforts, activeEffort } = echelleEffort(current, effort);\n"),
    ("ligne",
     "  const renderModel = (m: ModelOption) => {\n",
     "\n  };\n",
     "\n  };\n",
     "  const renderModel = (m: ModelOption) => (\n"
     "    <LigneModele\n"
     "      key={m.id}\n"
     "      m={m}\n"
     "      selectedModel={selectedModel}\n"
     "      favoriteIds={favoriteIds}\n"
     "      toggleFavorite={toggleFavorite}\n"
     "      pick={pick}\n"
     "    />\n"
     "  );\n"),
]

# ── Découpes « bloc entier » : (ligne ouvrante avalée avec le bloc, marqueur APRÈS le bloc
#    qui reste, nouveau) — le bloc comprend ses balises ouvrante et fermante. ──
BLOCS = [
    ("liste",
     "          <CommandList className=\"max-h-[252px] overflow-y-auto p-1\">\n",
     "\n          {/* Source dégradée seulement :",
     "          <ListeModeles\n"
     "            query={query}\n"
     "            favorites={favorites}\n"
     "            grouped={grouped}\n"
     "            webchatRest={webchatRest}\n"
     "            webchatProvider={webchatProvider}\n"
     "            renderModel={renderModel}\n"
     "          />\n"),
    ("effort",
     "          <div className={bare ? \"hidden\" : \"border-t border-border/60 px-3.5 py-2.5\"}>\n",
     "\n          {/* Mode expert (F-22)",
     "          <BlocEffort\n"
     "            bare={bare}\n"
     "            isWebchatCurrent={isWebchatCurrent}\n"
     "            efforts={efforts}\n"
     "            activeEffort={activeEffort}\n"
     "            onEffortChange={onEffortChange}\n"
     "          />\n"),
]


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main — un reste de saisie doit
    # avorter AVANT toute écriture.
    gabarits = [FEUILLES] + [e[4] for e in EXPRESSIONS] + [b[3] for b in BLOCS]
    if any(m in g for g in gabarits for m in ("***", "...")):
        _echec("gabarit corrompu (« *** » ou « ... »)")
    corps = {}

    for nom, debut, fin, pied, nouveau in EXPRESSIONS:
        if txt.count(debut) != 1:
            _echec(f"{nom} début : {txt.count(debut)} occurrence(s)")
        i = txt.index(debut)
        if fin == "":
            # Fin vide : le début EST le corps (deux const verbatim qui partent
            # ensemble), remplacé par la seule ligne `nouveau`.
            corps[nom] = debut
            txt = txt[:i] + nouveau + txt[i + len(debut):]
            continue
        j = txt.find(fin, i + len(debut))
        if j < 0:
            _echec(f"{nom} fin : introuvable")
        if not fin.startswith(pied):
            _echec(f"{nom} : le pied n'ouvre pas la fin")
        reste = fin[len(pied):]
        corps[nom] = txt[i + len(debut):j]
        txt = txt[:i] + nouveau + reste + txt[j + len(fin):]

    for nom, debut, marqueur, nouveau in BLOCS:
        if txt.count(debut) != 1:
            _echec(f"{nom} début : {txt.count(debut)} occurrence(s)")
        i = txt.index(debut)
        j = txt.find(marqueur, i + len(debut))
        if j < 0:
            _echec(f"{nom} marqueur : introuvable")
        corps[nom] = txt[i:j]
        txt = txt[:i] + nouveau + txt[j:]

    ancre_imp = 'import { useEffect, useMemo, useState } from "react";\n'
    if txt.count(ancre_imp) != 1:
        _echec("import react : non unique")
    txt = txt.replace(ancre_imp, ancre_imp + 'import type { ReactNode } from "react";\n')

    ancre_composant = "export function ModelPicker({"
    if txt.count(ancre_composant) != 1:
        _echec("composant : non unique")
    feuilles = FEUILLES
    for nom, valeur in corps.items():
        for marque in (f"@@corps_{nom}@@", f"@@bloc_{nom}@@"):
            if feuilles.count(marque) == 1:
                feuilles = feuilles.replace(marque, valeur)
    if "@@corps_" in feuilles or "@@bloc_" in feuilles:
        _echec("marque non substituée")
    txt = txt.replace(ancre_composant, feuilles + ancre_composant)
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
        i = transforme.index("export function ModelPicker({")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
