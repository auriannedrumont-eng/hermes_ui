"""P4-e (03/12) — ModePicker (components/chat/mode-picker.tsx, CC 56) :
une feuille pure + quatre composants feuille, corps VERBATIM découpés du HEAD
(aucun renommage) ; les commentaires internes partent avec leurs corps.

Feuille pure : configEffective — le callback du useMemo `current` (tableau de
deps INCHANGÉ), paramètre `config` sous le même nom.

Composants feuille (blocs JSX coupés LIGNE À LIGNE, rendus tels quels dans un
fragment — aucun nœud DOM ajouté) : ListeModes (la listbox des 7 modes et son
clavier APG) · BornesMode (tours du débat, parallèle, membres, reprises, débat
préalable) · ModeleDuMode (chat/plan/code) · QuiTravaille (une voix par
acteur, son modèle à part). Props du même nom que les variables du composant.

Le déclencheur (PopoverTrigger asChild) et les handlers (patch, setVoiceModel,
setModeModel, switchTo : état React) restent dans ModePicker.

Usage : python p4e_mode_picker_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/mode-picker.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4e-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = """// ── Feuilles de ModePicker (audit CRAP 2026-11, P4-e) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes
// accompagnent leurs corps.

/** Le `current` du sélecteur : la config de la conversation, bornée, repli
 *  sur les réglages par défaut du registre client. */
function configEffective(config: ModeConfig | null): ModeConfig {
@@corps_config@@
}

// ── Blocs JSX de ModePicker en composants feuille (P4-e) : props du même
// nom que les variables du composant, corps VERBATIM (bloc entier, DOM identique).

/** La listbox des modes du compositeur — navigable aux flèches (APG). */
function ListeModes({
  mode,
  switchTo,
}: {
  mode: ConversationMode;
  switchTo: (next: ConversationMode) => void;
}) {
  return (
@@bloc_modes@@
  );
}

/** Bornes du mode actif — arrêtées à la saisie, comme le service. */
function BornesMode({
  mode,
  current,
  patch,
}: {
  mode: ConversationMode;
  current: ModeConfig;
  patch: (updater: (c: ModeConfig) => ModeConfig) => void;
}) {
  return (
    <>
@@bloc_bornes@@
    </>
  );
}

/** Modèle du mode (chat/plan/code) — ce que le mode utilise par défaut dans
 *  cette conversation. */
function ModeleDuMode({
  def,
  modeModelId,
  models,
  modelOpen,
  setModelOpen,
  setModeModel,
}: {
  def: ReturnType<typeof modeDef>;
  modeModelId: string | null;
  models: ModelOption[];
  modelOpen: boolean;
  setModelOpen: Dispatch<SetStateAction<boolean>>;
  setModeModel: (modelId: string | null) => void;
}) {
  return (
    <>
@@bloc_modele@@
    </>
  );
}

/** « Qui travaille » — une voix par acteur du mode, son modèle à part. */
function QuiTravaille({
  def,
  voicesOpen,
  setVoicesOpen,
  setOpenVoice,
  voices,
  modelByVoice,
  models,
  openVoice,
  setVoiceModel,
}: {
  def: ReturnType<typeof modeDef>;
  voicesOpen: boolean;
  setVoicesOpen: Dispatch<SetStateAction<boolean>>;
  setOpenVoice: Dispatch<SetStateAction<string | null>>;
  voices: ReturnType<typeof voicesFor>;
  modelByVoice: ReturnType<typeof mergedVoices>;
  models: ModelOption[];
  openVoice: string | null;
  setVoiceModel: (voiceId: string, modelId: string | null) => void;
}) {
  return (
    <>
@@bloc_voix@@
    </>
  );
}

"""

# ── Découpe « expression » : (début avalé, fin avalée, nouveau) ──
EXPRESSIONS = [
    ("config",
     "  const current = useMemo<ModeConfig>(() => {\n",
     "\n  }, [config]);\n",
     "  const current = useMemo<ModeConfig>(\n"
     "    () => configEffective(config),\n"
     "    [config]\n"
     "  );\n"),
]

# ── Découpes « bloc entier » : (ligne ouvrante avalée avec le bloc, marqueur APRÈS le bloc
#    qui reste, nouveau SANS saut de ligne final — le marqueur apporte le sien). ──
BLOCS = [
    ("modes",
     "        <div\n"
     "          className=\"max-h-[290px] overflow-y-auto p-1.5\"\n",
     "\n\n        <div className=\"border-t border-border px-3 py-2.5\">",
     "        <ListeModes mode={mode} switchTo={switchTo} />"),
    ("bornes",
     "          {mode === \"debate\" ? (\n",
     "\n\n          {/* Modèle du mode (chat/plan/code)",
     "          <BornesMode mode={mode} current={current} patch={patch} />"),
    ("modele",
     "          {!def.hasVoices ? (\n",
     "\n\n          {/* « Qui travaille »",
     "          <ModeleDuMode\n"
     "            def={def}\n"
     "            modeModelId={modeModelId}\n"
     "            models={models}\n"
     "            modelOpen={modelOpen}\n"
     "            setModelOpen={setModelOpen}\n"
     "            setModeModel={setModeModel}\n"
     "          />"),
    ("voix",
     "          {def.hasVoices ? (\n",
     "\n\n          <p className=\"mt-2 flex gap-1.5",
     "          <QuiTravaille\n"
     "            def={def}\n"
     "            voicesOpen={voicesOpen}\n"
     "            setVoicesOpen={setVoicesOpen}\n"
     "            setOpenVoice={setOpenVoice}\n"
     "            voices={voices}\n"
     "            modelByVoice={modelByVoice}\n"
     "            models={models}\n"
     "            openVoice={openVoice}\n"
     "            setVoiceModel={setVoiceModel}\n"
     "          />"),
]


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main — un reste de saisie doit
    # avorter AVANT toute écriture.
    gabarits = [FEUILLES] + [e[3] for e in EXPRESSIONS] + [b[3] for b in BLOCS]
    if any(m in g for g in gabarits for m in ("***", "...")):
        _echec("gabarit corrompu (« *** » ou « ... »)")
    corps = {}

    for nom, debut, fin, nouveau in EXPRESSIONS:
        if txt.count(debut) != 1:
            _echec(f"{nom} début : {txt.count(debut)} occurrence(s)")
        i = txt.index(debut)
        j = txt.find(fin, i + len(debut))
        if j < 0:
            _echec(f"{nom} fin : introuvable")
        corps[nom] = txt[i + len(debut):j]
        txt = txt[:i] + nouveau + txt[j + len(fin):]

    for nom, debut, marqueur, nouveau in BLOCS:
        if txt.count(debut) != 1:
            _echec(f"{nom} début : {txt.count(debut)} occurrence(s)")
        i = txt.index(debut)
        j = txt.find(marqueur, i + len(debut))
        if j < 0:
            _echec(f"{nom} marqueur : introuvable")
        bloc = txt[i:j]
        if bloc.endswith("\n") or nouveau.endswith("\n"):
            _echec(f"{nom} : bloc et nouveau doivent finir sans saut de ligne")
        corps[nom] = bloc
        txt = txt[:i] + nouveau + txt[j:]

    ancre_imp = 'import { useMemo, useState } from "react";\n'
    if txt.count(ancre_imp) != 1:
        _echec("import react : non unique")
    txt = txt.replace(ancre_imp, ancre_imp + 'import type { Dispatch, SetStateAction } from "react";\n')

    ancre_composant = "export function ModePicker({"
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
        i = transforme.index("export function ModePicker({")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
