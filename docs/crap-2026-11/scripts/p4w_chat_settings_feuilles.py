"""P4-w (03/12) — useChatSettings (hooks/use-chat-settings.ts, CC 39) : 5
feuilles de module (4 fonctions pures + la chaîne du bus), corps VERBATIM
découpés du HEAD a0c8047 (aucun renommage de corps).

Le hook garde ses états, ses six effets de synchronisation de refs, l'ajustement
d'état au rendu (« adjust state on prop change »), toggleWebSearch et son retour :
  lireExpertPersiste      — l'initialiseur du state expert (champs persistés) ;
  fusionnerReglageExpert  — un champ expert touché par le bus (null = retiré) ;
  appliquerReglageReglages — la chaîne if / else if du bus hermes-ui:settings-changed ;
  cranEffortPourEchelle   — le cran d'effort résolu pour l'échelle du modèle ;
  persisterCranEffort     — l'écriture du cran résolu (comparée au PERSISTÉ, B17).

Usage : python p4w_chat_settings_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/hooks/use-chat-settings.ts"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4w-dry-run.diff")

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


FEUILLES = '''// ── Feuilles de useChatSettings (audit CRAP 2026-11, P4-w) : corps VERBATIM
// découpés du HEAD ; les setters du bus arrivent par un objet `deps` déstructuré
// sous le MÊME nom, les autres valeurs sont des paramètres.

/** Réglages expert persistés (champs absents = valeur par défaut). */
function lireExpertPersiste(): ExpertSettings {
@@expertInit@@}

/** Applique un réglage expert venu du bus : chaque champ vit sa clé (null = retiré). */
function fusionnerReglageExpert(prev: ExpertSettings, key: string, value: unknown): ExpertSettings {
@@fusion@@}

/** Réglages modifiés depuis le sheet Paramètres (hermes-ui:settings-changed). */
function appliquerReglageReglages(
  key: string,
  value: unknown,
  deps: {
    setSelectedModelState: Dispatch<SetStateAction<string | null>>;
    setEffortState: Dispatch<SetStateAction<string | null>>;
    setPermissionsMode: Dispatch<SetStateAction<PermissionsMode>>;
    setExpertState: Dispatch<SetStateAction<ExpertSettings>>;
    setWebSearchState: Dispatch<SetStateAction<boolean>>;
  }
): void {
  const { setSelectedModelState, setEffortState, setPermissionsMode, setExpertState, setWebSearchState } = deps;
@@chain@@}

/** Cran d'effort résolu pour l'échelle du modèle choisi (standard > medium > milieu). */
function cranEffortPourEchelle(
  models: ModelOption[],
  selectedModel: string | null,
  effort: string | null
): string | null {
@@memo@@}

/** Persiste le cran résolu (comparé à la valeur PERSISTÉE, B17). */
function persisterCranEffort(
  effortResolvedFor: string | null,
  effortForScale: string | null
): void {
@@persister@@}

'''

# (nom, a, b, première ligne attendue, dernière ligne attendue) — 1-based inclus.
TRANCHES = [
    ("expertInit", 44, 52, "    // Mode expert (F-22) : champs individuels, absents = défaut du fournisseur", "    };"),
    ("chain", 103, 128, '      if (key === MODEL_SETTING_KEY && typeof value === "string") {', "      }"),
    ("fusion", 116, 123, "          const next = { ...prev };", "          return next;"),
    ("memo", 173, 183, "    if (!models.length || !selectedModel) return effort;", "    );"),
    ("persister", 209, 218, "    if (effortResolvedFor === null) return; // premier rendu : rien à écrire", "    }"),
]

# La chaîne du bus délègue la fusion expert à la feuille (1 reprise, comptée).
REPRISES = {
    "chain": [(
        """        setExpertState((prev) => {
          const next = { ...prev };
          if (key === EXPERT_TEMPERATURE_KEY)
            next.temperature = typeof value === "number" ? value : undefined;
          if (key === EXPERT_MAX_TOKENS_KEY)
            next.maxTokens = typeof value === "number" ? value : undefined;
          if (key === EXPERT_SEED_KEY)
            next.seed = typeof value === "number" ? value : undefined;
          return next;
        });""",
        "        setExpertState((prev) => fusionnerReglageExpert(prev, key, value));")],
}

REMPLACEMENTS = [
    (208, 219, """  useEffect(() => {
    persisterCranEffort(effortResolvedFor, effortForScale);
  }, [effortResolvedFor, effortForScale]);
"""),
    (172, 184, """  const effortForScale = useMemo(
    () => cranEffortPourEchelle(models, selectedModel, effort),
    [models, selectedModel, effort]
  );
"""),
    (101, 130, """  useEffect(() => {
    return onSettingsChanged(({ key, value }) =>
      appliquerReglageReglages(key, value, {
        setSelectedModelState,
        setEffortState,
        setPermissionsMode,
        setExpertState,
        setWebSearchState,
      })
    );
  }, []);
"""),
    (43, 53, "  const [expert, setExpertState] = useState<ExpertSettings>(lireExpertPersiste);\n"),
]


def tranche(lignes, nom, a, b, debut, fin):
    bloc = lignes[a - 1:b]
    if not bloc or not bloc[0].startswith(debut):
        _echec(f"{nom} : ligne {a} « {(bloc[0] if bloc else '')[:70]} » au lieu de « {debut[:70]} »")
    if bloc[-1].rstrip() != fin.rstrip():
        _echec(f"{nom} : ligne {b} « {bloc[-1][:70]} » au lieu de « {fin[:70]} »")
    return list(bloc)


def appliquer(nom, bloc):
    txt = "\n".join(bloc)
    for avant, apres in REPRISES.get(nom, []):
        if txt.count(avant) != 1:
            _echec(f"{nom} : reprise en {txt.count(avant)} exemplaire(s)")
        txt = txt.replace(avant, apres)
    return txt


def transformer(txt: str) -> str:
    if "***" in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« *** »)")
    if "..." in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« ... »)")
    lignes = txt.split("\n")
    if len(lignes) != 253 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 252 attendues (HEAD a0c8047)")

    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = appliquer(nom, tranche(lignes, nom, a, b, debut, fin))

    for a, b, texte in sorted(REMPLACEMENTS, reverse=True):
        lignes[a - 1:b] = texte.split("\n")[:-1]

    sortie = "\n".join(lignes)
    fantomes = ("const effortForScale = useMemo(() => {", "if (key === MODEL_SETTING_KEY",
                "const savedTemperature", "if (effortResolvedFor === null) return;")
    for garde in fantomes:
        if garde in sortie:
            _echec(f"orchestrateur : « {garde} » encore présent")

    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}
    if marques != set(corps):
        _echec(f"marques {sorted(marques)} != corps {sorted(corps)}")
    for nom in sorted(corps):
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, corps[nom] + "\n")
    if "@@" in feuilles:
        _echec("marque non substituée")

    impot = 'import { useCallback, useEffect, useMemo, useRef, useState } from "react";'
    if sortie.count(impot) != 1:
        _echec(f"import react : {sortie.count(impot)} occurrence(s)")
    sortie = sortie.replace(
        impot,
        'import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";',
    )
    return sortie.replace("export function useChatSettings()", feuilles + "export function useChatSettings()")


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
