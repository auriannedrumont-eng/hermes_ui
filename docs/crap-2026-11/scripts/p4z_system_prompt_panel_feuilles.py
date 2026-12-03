"""P4-z (04/12) — PromptPanelBody (settings/system-prompt-panel.tsx, CC 36) :
deux hooks (brouillon, gestes) et 5 composants feuille, blocs VERBATIM
découpés du HEAD decfbe4 (reprises comptées : seules les références sorties
de portée changent de nom).

PromptPanelBody ne garde que la coquille : deux hooks, chapeau, en-tête,
presets, zone d'édition, bloc preset, pied. SystemPromptPanel (CC 7) intact.

Usage : python p4z_system_prompt_panel_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/system-prompt-panel.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4z-panneau-dry-run.diff")

BRUT = FICHIER.read_bytes()
CRLF = b"\r\n" in BRUT


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes((txt.replace("\n", "\r\n") if CRLF else txt).encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : differe — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = '''// ── Feuilles de PromptPanelBody (audit CRAP 2026-11, P4-z) : brouillon et
// gestes dans deux hooks, blocs d'affichage en composants. Corps VERBATIM :
// seules les références sorties de portée sont reprises (liste dans la preuve).

type BrouillonPrompt = ReturnType<typeof usePromptBrouillon>;

/** Brouillon d'édition : état local, compteur, preset appliqué. */
function usePromptBrouillon(prompt: ConversationPrompt | null) {
@@etats@@@@brouillon_suite@@
  /** Écrit la frappe dans le brouillon (le badge « Non enregistré » suit). */
  const changerBrouillon = (valeur: string) => {
    setDraft(valeur);
    setDirty(true);
  };

  return {
    draft,
    presetTitle,
    dirty,
    setDraft,
    setPresetTitle,
    setDirty,
    textareaRef,
    remaining,
    canSave,
    applyPreset,
    changerBrouillon,
  };
}

interface PromptActesDeps {
  presets: SystemPromptPreset[];
  onSave: (content: string, presetTitle?: string | null) => Promise<boolean>;
  onCreatePreset: (title: string, content: string) => Promise<SystemPromptPreset | null>;
  onClear: () => Promise<boolean>;
  brouillon: BrouillonPrompt;
}

/** Gestes asynchrones : sauvegarde, preset de bibliothèque, retrait. */
function usePromptActes({ presets, onSave, onCreatePreset, onClear, brouillon }: PromptActesDeps) {
  const { draft, presetTitle, setDraft, setPresetTitle, setDirty, canSave } = brouillon;
@@actes_etats@@
@@gestes@@
  /** Retire le prompt de la conversation (un échec n'efface rien à l'écran). */
  const retirer = async () => {
@@retrait@@  };

  const fermerCreation = () => setCreating(false);

  const ouvrirCreation = () => setCreating(true);

  return {
    saving,
    clearing,
    creating,
    presetSaving,
    newPresetName,
    activePresetId,
    save,
    saveAsPreset,
    retirer,
    fermerCreation,
    ouvrirCreation,
    setNewPresetName,
  };
}

/** En-tête du panneau : icône, titre, conversation visée. */
function EntetePanneau({ conversationTitle }: { conversationTitle: string | null }) {
  return (
@@entete@@  );
}

/** Largeur du compteur : rouge au dépassement, orange à l'approche. */
function classeCompteur(remaining: number): string | undefined {
  return remaining < 0
    ? "font-semibold text-destructive"
    : remaining < 800
      ? "text-warning"
      : undefined;
}

interface PresetsBibliothequeProps {
  presets: SystemPromptPreset[];
  activePresetId: string | null;
  onAppliquer: (p: SystemPromptPreset) => void;
}

/** Pastilles des presets applicables (rien quand la bibliothèque est vide). */
function PresetsBibliotheque({ presets, activePresetId, onAppliquer }: PresetsBibliothequeProps) {
  return (
    <>
@@presets@@    </>
  );
}

interface ZoneEditionProps {
  draft: string;
  presetTitle: string | null;
  remaining: number;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onDraft: (valeur: string) => void;
}

/** Zone d'édition libre et compteur de caractères. */
function ZoneEdition({ draft, presetTitle, remaining, textareaRef, onDraft }: ZoneEditionProps) {
  return (
@@edition@@  );
}

interface BlocNouveauPresetProps {
  creating: boolean;
  newPresetName: string;
  draft: string;
  presetSaving: boolean;
  saveAsPreset: () => void;
  onNom: (valeur: string) => void;
  onOuvrir: () => void;
  onFermer: () => void;
}

/** « Enregistrer dans la bibliothèque… » et son champ de nom. */
function BlocNouveauPreset({
  creating,
  newPresetName,
  draft,
  presetSaving,
  saveAsPreset,
  onNom,
  onOuvrir,
  onFermer,
}: BlocNouveauPresetProps) {
  return (
    <>
@@preset@@    </>
  );
}

interface PiedPanneauProps {
  prompt: ConversationPrompt | null;
  dirty: boolean;
  canSave: boolean;
  saving: boolean;
  clearing: boolean;
  save: () => void;
  onRetirer: () => void;
}

/** Pied : retrait à gauche, badge « Non enregistré » et sauvegarde à droite. */
function PiedPanneau({ prompt, dirty, canSave, saving, clearing, save, onRetirer }: PiedPanneauProps) {
  return (
@@pied@@  );
}

'''

# (nom, première ligne exacte, dernière ligne exacte, nb de lignes attendu, depuis)
BLOCS = [
    ("etats", "  // Brouillon initialisé depuis l'état serveur (remontée à l'ouverture).",
     "  const [dirty, setDirty] = useState(false);", 4, 100),
    ("actes_etats", "  const [saving, setSaving] = useState(false);",
     '  const [newPresetName, setNewPresetName] = useState("");', 5, 104),
    ("brouillon_suite", "  const textareaRef = useRef<HTMLTextAreaElement>(null);",
     "  const canSave = dirty && draft.trim().length > 0 && remaining >= 0;", 13, 109),
    ("gestes", "  // Lot audit 2026-11-21 : la sauvegarde est ATTENDUE et son résultat fait",
     "  );", 31, 123),
    ("entete", '      <div className="flex flex-none items-center gap-2.5 px-5 pt-5 min-[640px]:px-6">',
     "      </div>", 13, 156),
    ("presets", "            {presets.length > 0 ? (", "            ) : null}", 31, 180),
    ("edition", '            <div className="flex min-h-[220px] flex-1 flex-col">',
     "            </div>", 38, 210),
    ("preset", "            {creating ? (", "            )}", 45, 252),
    ("retrait", "                  // Lot audit : le retrait est ATTENDU — en cas d'échec le",
     "                  setDirty(false);", 10, 300),
    ("pied", '          <div className="flex flex-none items-center justify-between gap-3 border-t border-border bg-background px-5 py-3 min-[640px]:px-6">',
     "          </div>", 46, 300),
]

REPRISES = {
    "presets": [("onClick={() => applyPreset(p)}", "onClick={() => onAppliquer(p)}")],
    "edition": [
        ("""                onChange={(e) => {
                  setDraft(e.target.value);
                  setDirty(true);
                }}""",
         "                onChange={(e) => onDraft(e.target.value)}"),
        ("""                    remaining < 0
                      ? "font-semibold text-destructive"
                      : remaining < 800
                        ? "text-warning"
                        : undefined""",
         "                    classeCompteur(remaining)"),
    ],
    "preset": [
        ("onChange={(e) => setNewPresetName(e.target.value)}",
         "onChange={(e) => onNom(e.target.value)}"),
        ('if (e.key === "Escape") setCreating(false);',
         'if (e.key === "Escape") onFermer();'),
        ("onClick={() => setCreating(false)}", "onClick={onFermer}"),
        ("onClick={() => setCreating(true)}", "onClick={onOuvrir}"),
    ],
    "pied": [
        ("""                onClick={async () => {
                  // Lot audit : le retrait est ATTENDU — en cas d'échec le
                  // prompt serveur subsiste et réapparaît à la réouverture,
                  // l'UI ne doit donc pas l'effacer localement.
                  setClearing(true);
                  const ok = await onClear();
                  setClearing(false);
                  if (!ok) return;
                  setDraft("");
                  setPresetTitle(null);
                  setDirty(false);
                }}""",
         "                onClick={() => void onRetirer()}"),
    ],
}

APPELS = '''  const brouillon = usePromptBrouillon(prompt);
  const {
    draft,
    presetTitle,
    dirty,
    textareaRef,
    remaining,
    canSave,
    applyPreset,
    changerBrouillon,
  } = brouillon;
  const {
    saving,
    clearing,
    creating,
    presetSaving,
    newPresetName,
    activePresetId,
    save,
    saveAsPreset,
    retirer,
    fermerCreation,
    ouvrirCreation,
    setNewPresetName,
  } = usePromptActes({ presets, onSave, onCreatePreset, onClear, brouillon });
'''

SITES = {
    "entete": "      <EntetePanneau conversationTitle={conversationTitle} />",
    "presets": """            <PresetsBibliotheque
              presets={presets}
              activePresetId={activePresetId}
              onAppliquer={applyPreset}
            />""",
    "edition": """            <ZoneEdition
              draft={draft}
              presetTitle={presetTitle}
              remaining={remaining}
              textareaRef={textareaRef}
              onDraft={changerBrouillon}
            />""",
    "preset": """            <BlocNouveauPreset
              creating={creating}
              newPresetName={newPresetName}
              draft={draft}
              presetSaving={presetSaving}
              saveAsPreset={saveAsPreset}
              onNom={setNewPresetName}
              onOuvrir={ouvrirCreation}
              onFermer={fermerCreation}
            />""",
    "pied": """          <PiedPanneau
            prompt={prompt}
            dirty={dirty}
            canSave={canSave}
            saving={saving}
            clearing={clearing}
            save={save}
            onRetirer={retirer}
          />""",
}


def localiser(lignes, nom, debut, fin, attendu, depuis):
    i = None
    for k in range(depuis, len(lignes)):
        if lignes[k] == debut:
            i = k
            break
    if i is None:
        _echec(f"{nom} : début introuvable « {debut[:60]} »")
    j = None
    for k in range(i + 1, len(lignes)):
        if lignes[k] == fin:
            j = k
            break
    if j is None:
        _echec(f"{nom} : fin introuvable « {fin[:60]} »")
    if j - i + 1 != attendu:
        _echec(f"{nom} : {j - i + 1} lignes, {attendu} attendues")
    return i, j


def repriser(nom, bloc):
    txt = "\n".join(bloc)
    for avant, apres in REPRISES.get(nom, []):
        if txt.count(avant) != 1:
            _echec(f"{nom} : reprise {avant.strip()[:40]!r} en {txt.count(avant)} exemplaire(s)")
        txt = txt.replace(avant, apres)
    return txt.split("\n")


def transformer(txt: str) -> str:
    if "***" in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« *** »)")
    if "..." in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« ... »)")
    lignes = txt.split("\n")
    if len(lignes) != 353 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 352 attendues (HEAD decfbe4)")

    corps = {}
    bornes = {}
    for nom, debut, fin, attendu, depuis in BLOCS:
        i, j = localiser(lignes, nom, debut, fin, attendu, depuis)
        bornes[nom] = (i, j)
        corps[nom] = repriser(nom, lignes[i:j + 1])

    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}
    if marques != set(corps):
        _echec(f"marques {sorted(marques)} != corps {sorted(corps)}")
    for nom in sorted(corps):
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, "".join(l + "\n" for l in corps[nom]))
    if "@@" in feuilles:
        _echec("marque non substituée")

    # Sites : les cinq blocs, puis l'état + les gestes remplacés par les deux hooks.
    remplacements = [(bornes[n][0], bornes[n][1], SITES[n].split("\n")) for n in SITES]
    remplacements.append((bornes["etats"][0], bornes["gestes"][1], APPELS.split("\n")[:-1]))
    for i, j, texte in sorted(remplacements, reverse=True):
        lignes[i:j + 1] = texte

    sortie = "\n".join(lignes)
    ancre = "/** Corps du sheet : en-tête, presets, zone d'édition, sauvegarde. */"
    if sortie.count(ancre) != 1:
        _echec(f"ancre du corps : {sortie.count(ancre)} occurrence(s)")
    sortie = sortie.replace(ancre, feuilles + ancre)

    impot = 'import { useEffect, useMemo, useRef, useState } from "react";'
    if sortie.count(impot) != 1:
        _echec(f"import react : {sortie.count(impot)} occurrence(s)")
    sortie = sortie.replace(
        impot,
        'import { useEffect, useMemo, useRef, useState, type RefObject } from "react";',
    )
    for garde, attendu in (
        ("<EntetePanneau conversationTitle=", 1),
        ("<PresetsBibliotheque", 1),
        ("<ZoneEdition", 1),
        ("<BlocNouveauPreset", 1),
        ("<PiedPanneau", 1),
        ("= usePromptActes({ presets, onSave, onCreatePreset, onClear, brouillon });", 1),
        ("onClick={() => applyPreset(p)}", 0),
        ("remaining < 0", 1),
        ("setNewPresetName(e.target.value)", 0),
        ("useState(prompt?.content", 1),
    ):
        if sortie.count(garde) != attendu:
            _echec(f"orchestrateur : « {garde} » en {sortie.count(garde)} exemplaire(s), {attendu} attendu(s)")

    return sortie


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    avant = charger()
    apres = transformer(avant)
    diff = list(difflib.unified_diff(avant.split("\n"), apres.split("\n"),
                                     "avant", "apres", lineterm="", n=2))
    SORTIE_DIFF.write_text("\n".join(diff), encoding="utf-8")
    print(f"diff : {len(diff)} lignes -> {SORTIE_DIFF}")
    print(f"ajoutees : {sum(1 for l in diff if l.startswith('+') and not l.startswith('+++'))}")
    if args.dry_run:
        print("DRY-RUN : rien écrit")
        return
    ecrire(apres)
    print("ECRIT", FICHIER)


if __name__ == "__main__":
    main()
