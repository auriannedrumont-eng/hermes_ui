"""P4-n (03/12) — useChatStream (hooks/use-chat-stream.ts, CC 54) : 10 feuilles
de fonction, corps VERBATIM découpés du HEAD (aucun renommage) ; les
commentaires qui PRÉCÈDENT un callback restent au site d'appel, ceux qui sont
DANS un corps partent avec lui.

Le hook garde tout son état, ses effets et une valeur de retour de MÊME FORME
(les trois hooks consommateurs typeront `ReturnType<typeof useChatStream>`).
Les valeurs du hook passent en deps déstructurés sous le MÊME NOM (type
DepsStream, Pick par feuille) ; chaque handler d'origine devient une enveloppe
d'une ligne, MÊME paramètre (type PayloadX, lignes recopiées de sa signature
par le script) — recréée à chaque rendu comme avant (même sémantique
d'identité). Les noms des feuilles diffèrent des consts du hook (une feuille
homonyme serait masquée par la const locale : appel récursif).

Dix corps coupés par ancres (lignes de corps assertées, HEAD 9156204) :
  derivedStallNotice (l. 95-112, 18 lignes) -> noticeDeSilence(turnState, lastActivityRef, runningVoiceRef)
                     — le commentaire « tick » (l. 113) reste au site d'appel ;
  release            (l. 138-161, 24 lignes) -> declarerTourMort(deps)
  onStreamStart      (l. 184-205, 22 lignes) -> ouvrirStream(deps, p)
  onStreamDelta      (l. 214-222,  9 lignes) -> accumulerDelta(deps, p)
  onStreamReasoning  (l. 231-236,  6 lignes) -> accumulerRaisonnement(deps, p)
  onStreamStatus     (l. 245-253,  9 lignes) -> poserStatutStream(deps, p)
  onStreamTool       (l. 262-283, 22 lignes) -> ajouterEvenementOutil(deps, p)
  onStreamDone       (l. 293-330, 38 lignes) -> cloreStream(deps, p)
  onStreamError      (l. 340-372, 33 lignes) -> echouerStream(deps, p)
  onModeFlow         (l. 383-393, 11 lignes) -> pousserDeroule(deps, p)

Usage : python p4n_use_chat_stream_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parts[0] if False else Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/hooks/use-chat-stream.ts"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4n-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


def extraire(txt: str, nom: str, signature: str, fermeture: str, attendu: int,
             wrapper: str) -> tuple:
    """Coupe [signature .. fermeture) de txt : `signature` (unique) et
    `fermeture` (en DÉBUT de ligne) sont avalées, le corps (`attendu` lignes)
    part en feuille, `wrapper` remplace le tout."""
    if txt.count(signature) != 1:
        _echec(f"{nom} : signature {txt.count(signature)} occurrence(s)")
    i0 = txt.index(signature)
    i = i0 + len(signature)
    k = txt.find("\n" + fermeture, i)
    if k < 0:
        _echec(f"{nom} : fermeture introuvable en début de ligne")
    j = k + 1
    corps = txt[i:j]
    if corps.count("\n") != attendu:
        _echec(f"{nom} : corps de {corps.count(chr(10))} lignes, {attendu} attendues")
    return txt[:i0] + wrapper + txt[j + len(fermeture):], corps


FIN_SIGNATURE = "  }) => {\n"
FIN_HANDLER = "  };\n"


def extraire_handler(txt: str, const: str, attendu: int, wrapper: str) -> tuple:
    """Coupe un handler `const X = (p: { …type… }) => { …corps… };` : rend
    (txt, lignes du type du paramètre, corps)."""
    debut = f"  const {const} = (p: {{\n"
    if txt.count(debut) != 1:
        _echec(f"{const} : signature {txt.count(debut)} occurrence(s)")
    i0 = txt.index(debut)
    k = txt.find("\n" + FIN_SIGNATURE, i0)
    if k < 0:
        _echec(f"{const} : fin de signature introuvable")
    fin_sig = k + 1 + len(FIN_SIGNATURE)
    payload = txt[i0 + len(debut):k + 1]
    k2 = txt.find("\n" + FIN_HANDLER, fin_sig)
    if k2 < 0:
        _echec(f"{const} : fermeture du handler introuvable")
    corps = txt[fin_sig:k2 + 1]
    if corps.count("\n") != attendu:
        _echec(f"{const} : corps de {corps.count(chr(10))} lignes, {attendu} attendues")
    return txt[:i0] + wrapper + txt[k2 + 1 + len(FIN_HANDLER):], payload, corps


# ── Gabarits frappés à la main (contrairement aux corps) ──────────────────────
FEUILLES = """// ── Feuilles de useChatStream (audit CRAP 2026-11, P4-n) ──────────────────
// Corps VERBATIM déplacés du hook (aucun renommage) ; les commentaires qui
// PRÉCÈDENT un callback restent au site d'appel, ceux qui sont DANS un corps
// partent avec lui. Les valeurs du hook passent en deps déstructurés sous le
// MÊME NOM (type DepsStream, Pick par feuille) ; chaque handler d'origine
// devient une enveloppe d'une ligne, MÊME paramètre (type PayloadX, lignes
// recopiées de sa signature), recréée à chaque rendu comme avant. Les noms des
// feuilles diffèrent des consts du hook : une feuille homonyme serait masquée
// par la const locale (appel récursif).
//   noticeDeSilence   — la notice de silence DÉRIVÉE au rendu (F-31) ;
//   declarerTourMort  — le relâchement des verrous d'un tour sans vie (360 s) ;
//   ouvrirStream · accumulerDelta · accumulerRaisonnement · poserStatutStream ·
//   ajouterEvenementOutil · cloreStream · echouerStream — les handlers
//   stream:* (F-17, F-30) ;
//   pousserDeroule    — le handler mode:flow (déroulé vivant multi-voix, F-30).

type RefVoix = RefObject<{ label: string; since: number } | null>;

type DepsStream = {
  activeIdRef: StreamDeps["activeIdRef"];
  setMessages: StreamDeps["setMessages"];
  refreshConversations: StreamDeps["refreshConversations"];
  setStreamsRecord: typeof streamStore.setStreamsRecord;
  setModeFlowLive: typeof streamStore.setModeFlowLive;
  setTurnError: typeof streamStore.setTurnError;
  runningVoiceRef: RefVoix;
};

type DepsVigie = {
  lastActivityRef: RefObject<number>;
  runningVoiceRef: RefVoix;
  refreshConversations: StreamDeps["refreshConversations"];
};

type PayloadStreamStart = {
@@type_start@@};

type PayloadStreamDelta = {
@@type_delta@@};

type PayloadStreamReasoning = {
@@type_reasoning@@};

type PayloadStreamStatus = {
@@type_status@@};

type PayloadStreamTool = {
@@type_tool@@};

type PayloadStreamDone = {
@@type_done@@};

type PayloadStreamError = {
@@type_error@@};

type PayloadModeFlow = {
@@type_modeflow@@};

/** Corps VERBATIM du useMemo derivedStallNotice (P4-n) : notice de silence
 *  dérivée au rendu (F-31). */
function noticeDeSilence(
  turnState: "idle" | "streaming" | "stopped" | "error",
  lastActivityRef: RefObject<number>,
  runningVoiceRef: RefVoix
): string | null {
@@notice@@}

/** Corps VERBATIM du release de la vigie « jamais bloqué » (P4-n). */
function declarerTourMort({ lastActivityRef, runningVoiceRef, refreshConversations }: DepsVigie) {
@@release@@}

/** Corps VERBATIM de onStreamStart (P4-n). */
function ouvrirStream(
  { activeIdRef, setTurnError, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setTurnError" | "setStreamsRecord">,
  p: PayloadStreamStart
) {
@@start@@}

/** Corps VERBATIM de onStreamDelta (P4-n). */
function accumulerDelta(
  { activeIdRef, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setStreamsRecord">,
  p: PayloadStreamDelta
) {
@@delta@@}

/** Corps VERBATIM de onStreamReasoning (P4-n). */
function accumulerRaisonnement(
  { activeIdRef, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setStreamsRecord">,
  p: PayloadStreamReasoning
) {
@@reasoning@@}

/** Corps VERBATIM de onStreamStatus (P4-n). */
function poserStatutStream(
  { activeIdRef, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setStreamsRecord">,
  p: PayloadStreamStatus
) {
@@status@@}

/** Corps VERBATIM de onStreamTool (P4-n). */
function ajouterEvenementOutil(
  { activeIdRef, setStreamsRecord }: Pick<DepsStream, "activeIdRef" | "setStreamsRecord">,
  p: PayloadStreamTool
) {
@@tool@@}

/** Corps VERBATIM de onStreamDone (P4-n). */
function cloreStream(
  {
    activeIdRef,
    refreshConversations,
    setMessages,
    setModeFlowLive,
    setStreamsRecord,
    setTurnError,
  }: Pick<
    DepsStream,
    "activeIdRef" | "refreshConversations" | "setMessages" | "setModeFlowLive" | "setStreamsRecord" | "setTurnError"
  >,
  p: PayloadStreamDone
) {
@@done@@}

/** Corps VERBATIM de onStreamError (P4-n). */
function echouerStream(
  {
    activeIdRef,
    refreshConversations,
    setMessages,
    setModeFlowLive,
    setStreamsRecord,
    setTurnError,
  }: Pick<
    DepsStream,
    "activeIdRef" | "refreshConversations" | "setMessages" | "setModeFlowLive" | "setStreamsRecord" | "setTurnError"
  >,
  p: PayloadStreamError
) {
@@error@@}

/** Corps VERBATIM de onModeFlow (P4-n). */
function pousserDeroule(
  { activeIdRef, setModeFlowLive, runningVoiceRef }: Pick<DepsStream, "activeIdRef" | "setModeFlowLive" | "runningVoiceRef">,
  p: PayloadModeFlow
) {
@@modeflow@@}

"""

# ── Enveloppes (les commentaires qui précèdent restent au site d'appel) ───────
W_NOTICE = """  const derivedStallNotice: string | null = useMemo(
    () => noticeDeSilence(turnState, lastActivityRef, runningVoiceRef),
    // tick : relance la dérivation quand l'horloge avance pendant un tour
    [turnState, tick]
  );
"""
W_RELEASE = "    const release = () => declarerTourMort({ lastActivityRef, runningVoiceRef, refreshConversations });\n"
W_START = """  const onStreamStart = (p: PayloadStreamStart) =>
    ouvrirStream({ activeIdRef, setTurnError, setStreamsRecord }, p);
"""
W_DELTA = """  const onStreamDelta = (p: PayloadStreamDelta) =>
    accumulerDelta({ activeIdRef, setStreamsRecord }, p);
"""
W_REASONING = """  const onStreamReasoning = (p: PayloadStreamReasoning) =>
    accumulerRaisonnement({ activeIdRef, setStreamsRecord }, p);
"""
W_STATUS = """  const onStreamStatus = (p: PayloadStreamStatus) =>
    poserStatutStream({ activeIdRef, setStreamsRecord }, p);
"""
W_TOOL = """  const onStreamTool = (p: PayloadStreamTool) =>
    ajouterEvenementOutil({ activeIdRef, setStreamsRecord }, p);
"""
W_DONE = """  const onStreamDone = (p: PayloadStreamDone) =>
    cloreStream(
      { activeIdRef, refreshConversations, setMessages, setModeFlowLive, setStreamsRecord, setTurnError },
      p
    );
"""
W_ERROR = """  const onStreamError = (p: PayloadStreamError) =>
    echouerStream(
      { activeIdRef, refreshConversations, setMessages, setModeFlowLive, setStreamsRecord, setTurnError },
      p
    );
"""
W_MODEFLOW = """  const onModeFlow = (p: PayloadModeFlow) =>
    pousserDeroule({ activeIdRef, setModeFlowLive, runningVoiceRef }, p);
"""

IMPORT_AVANT = 'import { useCallback, useEffect, useMemo, useRef, useState } from "react";\n'
IMPORT_APRES = 'import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";\n'
ANCRE_BANDEAU = "// pour ne plus re-rendre toute la page à chaque delta (16 ms).\n"
NOTE_P4N = """// P4-n (audit CRAP 2026-11, 03/12) : les corps des handlers stream:* / mode:flow,
// de la notice de silence et du relâchement de la vigie partent en feuilles de
// module (deps déstructurés sous le même nom, enveloppes d'une ligne) — le hook
// garde son état, ses effets et une valeur de retour de même forme.
"""


def transformer(txt: str) -> str:
    gabarits = {"FEUILLES": FEUILLES, "NOTE_P4N": NOTE_P4N, "W_NOTICE": W_NOTICE, "W_RELEASE": W_RELEASE,
                "W_START": W_START, "W_DELTA": W_DELTA, "W_REASONING": W_REASONING, "W_STATUS": W_STATUS,
                "W_TOOL": W_TOOL, "W_DONE": W_DONE, "W_ERROR": W_ERROR, "W_MODEFLOW": W_MODEFLOW}
    for nom_gab, gabarit in gabarits.items():
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    corps = {}

    # 1. Notice de silence (le commentaire « tick » reste au site d'appel).
    txt, corps["notice"] = extraire(
        txt, "derivedStallNotice",
        "  const derivedStallNotice: string | null = useMemo(() => {\n",
        "    // tick : relance la dérivation quand l'horloge avance pendant un tour\n  }, [turnState, tick]);\n",
        18, W_NOTICE)

    # 2. Release de la vigie.
    txt, corps["release"] = extraire(txt, "release", "    const release = () => {\n", "    };\n", 24, W_RELEASE)

    # 3. Les huit handlers : corps + lignes du type du paramètre.
    for const, attendu, wrapper, cle in (
        ("onStreamStart", 22, W_START, "start"),
        ("onStreamDelta", 9, W_DELTA, "delta"),
        ("onStreamReasoning", 6, W_REASONING, "reasoning"),
        ("onStreamStatus", 9, W_STATUS, "status"),
        ("onStreamTool", 22, W_TOOL, "tool"),
        ("onStreamDone", 38, W_DONE, "done"),
        ("onStreamError", 33, W_ERROR, "error"),
        ("onModeFlow", 11, W_MODEFLOW, "modeflow"),
    ):
        txt, payload, c = extraire_handler(txt, const, attendu, wrapper)
        corps[cle] = c
        corps["type_" + cle] = payload
        if not payload.endswith(";\n") or "  " not in payload[:4]:
            _echec(f"{const} : type de paramètre inattendu « {payload[:60]!r} »")

    # 4. Gabarits substitués.
    feuilles = FEUILLES
    attendues = set(feuilles.split("@@")[1::2])
    if attendues != set(corps):
        _echec(f"marques {sorted(attendues)} ≠ corps {sorted(corps)}")
    for nom, valeur in corps.items():
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@" in feuilles:
        _echec("marque non substituée")

    # 5. Import du type RefObject, note P4-n, feuilles avant le hook.
    if txt.count(IMPORT_AVANT) != 1:
        _echec(f"import react : {txt.count(IMPORT_AVANT)} occurrence(s)")
    txt = txt.replace(IMPORT_AVANT, IMPORT_APRES)
    if txt.count(ANCRE_BANDEAU) != 1:
        _echec(f"bandeau : {txt.count(ANCRE_BANDEAU)} occurrence(s)")
    txt = txt.replace(ANCRE_BANDEAU, ANCRE_BANDEAU + NOTE_P4N)
    ancre = "export function useChatStream({"
    if txt.count(ancre) != 1:
        _echec(f"ancre useChatStream : {txt.count(ancre)} occurrence(s)")
    return txt.replace(ancre, feuilles + ancre)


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
        i = transforme.index("export function useChatStream(")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
