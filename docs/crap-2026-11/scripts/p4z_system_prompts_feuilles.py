"""P4-z (04/12) — useSystemPrompts (hooks/use-system-prompts.ts, CC 36) :
7 feuilles de module, corps VERBATIM découpés du HEAD decfbe4 (les corps des
six `.then` d'ack et du chargement d'ouverture ; aucun renommage de corps).

Le hook garde ses états, la remise à null « adjust state », l'effet de
chargement du prompt, le bus des trois diffusions et ses huit callbacks.
Les useCallback ne changent ni de signature ni de tableau de dépendances :
seul le corps de `.then` devient un appel de feuille.

Usage : python p4z_system_prompts_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/hooks/use-system-prompts.ts"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4z-prompts-dry-run.diff")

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


FEUILLES = '''// ── Feuilles de useSystemPrompts (audit CRAP 2026-11, P4-z) : corps VERBATIM
// découpés du HEAD ; les dépendances arrivent par un objet `deps` déstructuré
// sous le MÊME nom, les useCallback gardent signature et deps inchangés.

type PromptToast = ReturnType<typeof useToast>["toast"];
type ChatSocket = ReturnType<typeof getSocket>;

interface DepsPrompt {
  setPrompt: Dispatch<SetStateAction<ConversationPrompt | null>>;
  toast: PromptToast;
}

/** Ack de `system-prompt:set` : pose le prompt, ou toasté l'échec. */
function resoudreSauvegardePrompt(
  res: { prompt?: ConversationPrompt; error?: string } | null,
  deps: DepsPrompt
): ConversationPrompt | null {
  const { setPrompt, toast } = deps;
@@save@@}

/** Ack de `system-prompt:clear` : retire le prompt affiché sur succès. */
function resoudreRetraitPrompt(
  res: { ok?: boolean; error?: string } | null,
  deps: DepsPrompt
): boolean {
  const { setPrompt, toast } = deps;
@@clear@@}

/** Ack de `system-prompts:create` (bibliothèque de presets). */
function resoudreCreationPreset(
  res: { preset?: SystemPromptPreset; error?: string } | null,
  deps: { toast: PromptToast }
): SystemPromptPreset | null {
  const { toast } = deps;
@@create@@}

/** Ack de `system-prompts:update`. */
function resoudreMajPreset(
  res: { preset?: SystemPromptPreset; error?: string } | null,
  deps: { toast: PromptToast }
): SystemPromptPreset | null {
  const { toast } = deps;
@@update@@}

/** Ack de `system-prompts:delete`. */
function resoudreSuppressionPreset(
  res: { ok?: boolean; error?: string } | null,
  deps: { toast: PromptToast }
): boolean {
  const { toast } = deps;
@@delete@@}

/** Ack de `custom-instructions:set` (F-19). */
function resoudreInstructions(
  res: { ok?: boolean; error?: string } | null,
  deps: {
    setCustomInstructions: Dispatch<SetStateAction<string | null>>;
    toast: PromptToast;
    /** Valeur envoyée : le corps la cite (« setCustomInstructions(value) »). */
    value: string;
  }
): boolean {
  const { setCustomInstructions, toast, value } = deps;
@@instructions@@}

interface DepsChargement {
  setPresets: Dispatch<SetStateAction<SystemPromptPreset[]>>;
  setCustomInstructions: Dispatch<SetStateAction<string | null>>;
  setCustomMaxChars: Dispatch<SetStateAction<number>>;
}

/** Charge la bibliothèque de presets et les instructions globales. */
function rafraichirBibliotheque(socket: ChatSocket, deps: DepsChargement): void {
  const { setPresets, setCustomInstructions, setCustomMaxChars } = deps;
@@refresh@@}

'''


def indice(lignes, motif, depuis, nom):
    for i in range(depuis, len(lignes)):
        if lignes[i] == motif:
            return i
    _echec(f"{nom} : ancre absente « {motif[:60]} »")


def decouper(lignes, nom, ouvre, ferme, remplacement, depuis):
    i = indice(lignes, ouvre, depuis, nom)
    j = indice(lignes, ferme, i + 1, nom)
    corps = lignes[i + 1:j]
    if not corps:
        _echec(f"{nom} : corps vide")
    tete = corps[0].strip()
    if tete not in ("if (res === null) {", "socket.emit(\"system-prompts:list\","):
        if not tete.startswith("socket.emit(\"system-prompts:list\""):
            _echec(f"{nom} : première ligne « {tete[:60]} »")
    queue = corps[-1].strip()
    if queue not in ("return null;", "return false;", "return true;", ");"):
        _echec(f"{nom} : dernière ligne « {queue[:60]} »")
    return i, j, corps, remplacement


OUVRE_TON = "      }).then((res) => {"
OUVRE_PAR = "        (res) => {"
# (nom, ancre ouvrante, ancre fermante, ligne de remplacement) — ordre du fichier.
POSTES = [
    ("refresh", "    const refresh = () => {", "    };",
     "    const refresh = () =>\n      rafraichirBibliotheque(socket, { setPresets, setCustomInstructions, setCustomMaxChars });"),
    ("save", OUVRE_TON, "      }),",
     "      }).then((res) => resoudreSauvegardePrompt(res, { setPrompt, toast })),"),
    ("clear", OUVRE_TON, "      });",
     "      }).then((res) => resoudreRetraitPrompt(res, { setPrompt, toast }));"),
    ("create", OUVRE_TON, "      }),",
     "      }).then((res) => resoudreCreationPreset(res, { toast })),"),
    ("update", OUVRE_TON, "      }),",
     "      }).then((res) => resoudreMajPreset(res, { toast })),"),
    ("delete", OUVRE_PAR, "        }",
     "        (res) => resoudreSuppressionPreset(res, { toast })"),
    ("instructions", OUVRE_PAR, "        }",
     "        (res) => resoudreInstructions(res, { setCustomInstructions, toast, value })"),
]


def collecter(lignes):
    """Découpe les sept corps ; rend (corps, coupes) — partagé avec la preuve."""
    corps = {}
    coupes = []
    depuis = 0
    for nom, ouvre, ferme, remplacement in POSTES:
        i, j, bloc, remplacement = decouper(lignes, nom, ouvre, ferme, remplacement, depuis)
        corps[nom] = bloc
        coupes.append((i, j, remplacement))
        depuis = j + 1
    return corps, coupes


def transformer(txt: str) -> str:
    if "***" in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« *** »)")
    if "..." in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« ... »)")
    lignes = txt.split("\n")
    if len(lignes) != 317 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 316 attendues (HEAD decfbe4)")

    corps, coupes = collecter(lignes)

    # La remise a null « adjust state » et le bus restent dans le hook.
    for garde in ("if ((activeConversationId ?? null) !== lastActiveId) {",
                  "socket.on(\"system-prompt:changed\", onPromptChanged);"):
        if garde not in "\n".join(lignes):
            _echec(f"orchestrateur : « {garde} » introuvable")

    for i, j, remplacement in sorted(coupes, reverse=True):
        lignes[i:j + 1] = remplacement.split("\n")

    sortie = "\n".join(lignes)
    for garde in ("const res = ", "if (res === null) {"):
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
        feuilles = feuilles.replace(marque, "".join(l + "\n" for l in corps[nom]))
    if "@@" in feuilles:
        _echec("marque non substituée")

    impot = 'import { useCallback, useEffect, useState } from "react";'
    if sortie.count(impot) != 1:
        _echec(f"import react : {sortie.count(impot)} occurrence(s)")
    sortie = sortie.replace(
        impot,
        'import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";',
    )

    ancre = "export function useSystemPrompts(activeConversationId: string | null) {"
    if sortie.count(ancre) != 1:
        _echec("signature useSystemPrompts : introuvable ou multiple")
    return sortie.replace(ancre, feuilles + ancre)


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
