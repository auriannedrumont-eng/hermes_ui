"""P4-v (03/12) — ModesSection (settings/modes-section.tsx, CC 40) : 8 cartes,
2 hooks et 1 fonction pure ; corps VERBATIM découpés du HEAD 5511190 (aucun
renommage sauf les 1 reprise listée : le bloc d'annulation du débounce dans
resetPrompt devient annulerEnvoi()).

L'orchestrateur garde la coquille (section, titre, chapeau, pied), les états
rev / voiceChars, l'effet du bus de réglages, mergedVoicesFor, setVoices,
setModeModelDefault, saveVoiceChars, l'objet `voices`, le contexte et 9 appels :
  lireDefautsModes  — les défauts relus du stockage client (l'ancien useMemo) ;
  useEnvoiConsignes — débounce 300 ms + flush au démontage + annulerEnvoi ;
  useConsignesModes — état des surcharges, chargement, édition, reset, valeurs ;
  BandeauConsignes  — le bandeau « service muet » (fragment) ;
  CarteGeneral / CarteChat / CartePlan / CarteCode / CarteComparer /
  CarteDebat / CarteConseil / CarteAuto — une carte par mode, JSX VERBATIM.

Usage : python p4v_modes_section_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/modes-section.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4v-dry-run.diff")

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


FEUILLES = '''// ── Feuilles de ModesSection (audit CRAP 2026-11, P4-v) : corps VERBATIM
// découpés du HEAD (aucun renommage sauf le bloc d'annulation du débounce de
// resetPrompt, remplacé par annulerEnvoi()) — les commentaires qui documentent
// un mécanisme partent AVEC lui.

/** Défauts des modes relus du stockage client (bus de réglages). */
function lireDefautsModes() {
@@defauts@@}

/** Sauvegarde débouncée des consignes (300 ms) + flush au démontage. */
function useEnvoiConsignes(reportSaveFailure: (title: string) => void) {
  /** Débounce de la sauvegarde des consignes (300 ms) : chaque frappe dans
   *  un textarea posait une écriture SQLite + un broadcast settings:changed
   *  sur la socket (200 frappes = 200 écritures). */
@@flux@@
@@flush@@
@@debounced@@
  /** Annule l'envoi en attente (reset d'une consigne : une seule écriture). */
  const annulerEnvoi = () => {
    if (saveDebounceRef.current) {
      clearTimeout(saveDebounceRef.current);
      saveDebounceRef.current = null;
    }
    pendingSaveRef.current = null;
  };
  return { flushPendingPrompts, debouncedSavePrompts, annulerEnvoi };
}

/** Consignes des modes : chargement service, édition locale, reset, valeurs. */
function useConsignesModes() {
  const { toast } = useToast();
@@etat@@
  // Le ref des surcharges suit l'état dans un EFFET (jamais pendant le rendu :
  // react-hooks/refs refuse l'affectation en corps de rendu).
  useEffect(() => {
    overridesRef.current = overrides;
  }, [overrides]);

@@load@@
@@effet_load@@

  /** Toast destructif commun aux échecs de sauvegarde (ack false ou
   *  chien de garde) — avant, l'UI affichait la valeur éditée comme si
   *  elle était enregistrée. */
@@report@@
  const { flushPendingPrompts, debouncedSavePrompts, annulerEnvoi } = useEnvoiConsignes(reportSaveFailure);
@@effet_flush@@

  /** Édite une consigne : clamp 4 000, ajout/retrait de la surcharge —
   *  l'état suit à la frappe, la sauvegarde serveur est débouncée
   *  (effet au prochain message). */
@@edit@@
@@reset@@

  const promptValue = (key: string) => overrides[key] ?? DEFAULT_PROMPTS[key] ?? "";
  const promptDirty = (key: string) => overrides[key] !== undefined;
  const retryPrompts = useCallback(() => {
    setPromptsError(false);
    loadPrompts();
  }, [loadPrompts]);

  return {
    promptsLoaded,
    promptsError,
    loadPrompts,
    retryPrompts,
    editPrompt,
    resetPrompt,
    promptValue,
    promptDirty,
    reportSaveFailure,
  };
}

/** Ce qu'une carte de mode reçoit : réglages, modèles, voix et consignes. */
interface ContexteModes {
  defaults: ReturnType<typeof lireDefautsModes>;
  models: ModelOption[];
  voices: Record<string, Record<string, string | null>>;
  setVoices: (mode: ConversationMode, voiceId: string, modelId: string | null) => void;
  setModeModelDefault: (mode: ConversationMode, modelId: string | null) => void;
  voiceChars: number;
  saveVoiceChars: (v: number) => Promise<void>;
  promptsLoaded: boolean;
  loadPrompts: () => void;
  promptValue: (key: string) => string;
  promptDirty: (key: string) => boolean;
  editPrompt: (key: string, text: string) => void;
  resetPrompt: (key: string) => Promise<void>;
}

interface BandeauConsignesProps {
  promptsLoaded: boolean;
  promptsError: boolean;
  connected: boolean;
  onRetry: () => void;
}

/** Bandeau « service muet » : explication visible + réessai (lot audit). */
function BandeauConsignes({
  promptsLoaded,
  promptsError,
  connected,
  onRetry,
}: BandeauConsignesProps) {
  return (
    <>
@@banniere@@    </>
  );
}

/** Carte « Général » : mode des nouvelles conversations, déroulé, modèles. */
function CarteGeneral(ctx: ContexteModes) {
  const { defaults } = ctx;
  return (
@@general@@  );
}

/** Carte « Chat » : modèle du mode et consigne. */
function CarteChat(ctx: ContexteModes) {
  const { defaults, models, setModeModelDefault, promptsLoaded, promptValue, promptDirty, editPrompt, resetPrompt } = ctx;
  return (
@@chat@@  );
}

/** Carte « Plan » : modèle du mode et consigne (+ note d'envoi). */
function CartePlan(ctx: ContexteModes) {
  const { defaults, models, setModeModelDefault, promptsLoaded, promptValue, promptDirty, editPrompt, resetPrompt } = ctx;
  return (
@@plan@@  );
}

/** Carte « Code » : modèle du mode et consigne. */
function CarteCode(ctx: ContexteModes) {
  const { defaults, models, setModeModelDefault, promptsLoaded, promptValue, promptDirty, editPrompt, resetPrompt } = ctx;
  return (
@@code@@  );
}

/** Carte « Comparer » : deux voix A/B et la consigne commune. */
function CarteComparer(ctx: ContexteModes) {
  const { voices, models, setVoices, promptsLoaded, promptValue, promptDirty, editPrompt, resetPrompt } = ctx;
  return (
@@comparer@@  );
}

/** Carte « Débat » : tours, longueur des interventions, quatre voix, consignes. */
function CarteDebat(ctx: ContexteModes) {
  const { defaults, voices, models, setVoices, voiceChars, saveVoiceChars, promptsLoaded, promptValue, promptDirty, editPrompt, resetPrompt } = ctx;
@@debateVoices@@
  return (
@@debate@@  );
}

/** Carte « Conseil » : membres, lecture seule, voix et consignes par rôle. */
function CarteConseil(ctx: ContexteModes) {
  const { defaults, voices, models, setVoices, promptsLoaded, promptValue, promptDirty, editPrompt, resetPrompt } = ctx;
@@conseilVoix@@
  return (
@@conseil@@  );
}

/** Carte « Auto » : débat préalable, reprises, voix et consignes par étape. */
function CarteAuto(ctx: ContexteModes) {
  const { defaults, voices, models, setVoices, promptsLoaded, promptValue, promptDirty, editPrompt, resetPrompt } = ctx;
@@autoVoices@@
  return (
@@auto@@  );
}

'''

# (nom, a, b, première ligne attendue, dernière ligne attendue) — 1-based inclus.
TRANCHES = [
    ("etat", 522, 532, "  /** Surcharges des consignes côté service (chargées à l'ouverture). */", "  overridesRef.current = overrides;"),
    ("load", 534, 550, "  const loadPrompts = useCallback(() => {", "  }, []);"),
    ("effet_load", 552, 555, "  useEffect(() => {", "  }, [loadPrompts]);"),
    ("report", 560, 570, "  const reportSaveFailure = useCallback(", "  );"),
    ("defauts", 575, 627, "    let voices: Record<string, Record<string, string | null>> = {};", "    };"),
    ("mergedVoicesFor", 630, 636, "  const mergedVoicesFor = useCallback(", "  );"),
    ("setVoices", 638, 655, "  const setVoices = (mode: ConversationMode, voiceId: string, modelId: string | null) => {", "  };"),
    ("flux", 660, 661, "  const saveDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);", "  const pendingSaveRef = useRef<Record<string, string> | null>(null);"),
    ("flush", 662, 674, "  const flushPendingPrompts = useCallback(() => {", "  }, [reportSaveFailure]);"),
    ("debounced", 675, 688, "  const debouncedSavePrompts = useCallback(", "  );"),
    ("effet_flush", 689, 698, "  useEffect(", "  );"),
    ("edit", 703, 713, "  const editPrompt = (key: string, text: string) => {", "  };"),
    ("reset", 715, 733, "  const resetPrompt = async (key: string) => {", "  };"),
    ("voix_chars", 738, 748, "  const [voiceChars, setVoiceChars] = useState(VOICE_CHARS_DEFAULT);", "  };"),
    ("voices", 753, 758, "  const voices = {", "  };"),
    ("debateVoices", 760, 765, "  const debateVoices = [", "  ];"),
    ("conseilVoix", 766, 774, "  const memberLetters = [\"A\", \"B\", \"C\", \"D\", \"E\"].slice(0, defaults.members);", "  ];"),
    ("autoVoices", 775, 782, "  const autoVoices = [", "  ];"),
    ("banniere", 796, 815, "      {!promptsLoaded && (promptsError || !connected) ? (", "      ) : null}"),
    ("general", 818, 862, '      <ModeCard icon={Layers}', "      </ModeCard>"),
    ("chat", 865, 884, "      <ModeCard {...MODE_META.chat}>", "      </ModeCard>"),
    ("plan", 887, 907, "      <ModeCard {...MODE_META.plan}>", "      </ModeCard>"),
    ("code", 910, 929, "      <ModeCard {...MODE_META.code}>", "      </ModeCard>"),
    ("comparer", 932, 964, "      <ModeCard {...MODE_META.compare}>", "      </ModeCard>"),
    ("debate", 967, 1037, "      <ModeCard {...MODE_META.debate}>", "      </ModeCard>"),
    ("conseil", 1040, 1095, "      <ModeCard {...MODE_META.council}>", "      </ModeCard>"),
    ("auto", 1098, 1157, "      <ModeCard {...MODE_META.auto}>", "      </ModeCard>"),
]

# Le seul retrait de code : l'annulation du débounce, désormais portée par la feuille.
REPRISES = {
    "etat": [("  overridesRef.current = overrides;", "")],
    "banniere": [("onClick={loadPrompts}", "onClick={onRetry}")],
    "load": [("    setPromptsError(false);\n", "")],
    "reset": [(
        """    if (saveDebounceRef.current) {
      clearTimeout(saveDebounceRef.current);
      saveDebounceRef.current = null;
    }
    pendingSaveRef.current = null;""",
        "    annulerEnvoi();")],
}

# Marques reprises telles quelles dans l'orchestrateur (pas dans les feuilles).
ORCH = "export function ModesSection("
CORPS_ORCH = ("mergedVoicesFor", "setVoices", "voix_chars", "voices")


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
    reste = FEUILLES
    for s in ("{ ...v, label }", "[...versions]"):
        reste = reste.replace(s, "")
    if "..." in reste:
        _echec("FEUILLES : gabarit corrompu (« ... »)")
    lignes = txt.split("\n")
    if len(lignes) != 1172 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 1171 attendues (HEAD 5511190)")

    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = appliquer(nom, tranche(lignes, nom, a, b, debut, fin))

    # ── Orchestrateur : tout le corps (520-1157) réassemblé ────────────────
    def bloc(nom):
        return corps[nom] + "\n"

    nouveau = []
    nouveau.append("  // Réglages client (défauts) — relus à chaque écriture du bus")
    nouveau.append("  const [defaults, setDefaults] = useState(lireDefautsModes);")
    nouveau.append("  useEffect(() => onSettingsChanged(() => setDefaults(lireDefautsModes())), []);")
    nouveau.append("")
    nouveau.append("  const consignes = useConsignesModes();")
    nouveau.append("  const { reportSaveFailure } = consignes;")
    nouveau.append("")
    nouveau.append(bloc("mergedVoicesFor").rstrip("\n"))
    nouveau.append("")
    nouveau.append(bloc("setVoices").rstrip("\n"))
    nouveau.append("")
    nouveau.append("  // F-58 — longueur visée des interventions du débat : lue au montage,")
    nouveau.append("  // réécrite à chaque clic du pas ; le service relit la valeur À CHAQUE")
    nouveau.append("  // TOUR — effet immédiat, même en plein débat, sans redémarrage.")
    nouveau.append(bloc("voix_chars").rstrip("\n"))
    nouveau.append("")
    nouveau.append(bloc("voices").rstrip("\n"))
    nouveau.append("")
    nouveau.append("  const contexte: ContexteModes = {")
    nouveau.append("    defaults,")
    nouveau.append("    models,")
    nouveau.append("    voices,")
    nouveau.append("    setVoices,")
    nouveau.append("    setModeModelDefault,")
    nouveau.append("    voiceChars,")
    nouveau.append("    saveVoiceChars,")
    nouveau.append("    promptsLoaded: consignes.promptsLoaded,")
    nouveau.append("    loadPrompts: consignes.loadPrompts,")
    nouveau.append("    promptValue: consignes.promptValue,")
    nouveau.append("    promptDirty: consignes.promptDirty,")
    nouveau.append("    editPrompt: consignes.editPrompt,")
    nouveau.append("    resetPrompt: consignes.resetPrompt,")
    nouveau.append("  };")
    nouveau.append("")
    nouveau.append("  return (")
    nouveau.append("    <section>")
    nouveau.append('      <h1 className="text-[19px] font-bold tracking-tight">Modes de chat</h1>')
    nouveau.append('      <p className="mt-1 mb-3 max-w-[560px] text-[12.5px] leading-relaxed text-muted-foreground">')
    nouveau.append("        Une carte par mode, dans l&apos;ordre du sélecteur : réglages, voix et")
    nouveau.append("        modèles, puis les consignes — ce que le mode ajoute à chaque message.")
    nouveau.append("        Une conversation peut toujours changer ces réglages depuis la zone de")
    nouveau.append("        message : c&apos;est elle qui décide du traitement du prochain message.")
    nouveau.append("      </p>")
    nouveau.append("")
    nouveau.append("      {/* Lot audit : service muet = explication visible + réessai — avant,")
    nouveau.append("          les 13 zones restaient désactivées sans spinner ni raison. */}")
    nouveau.append("      <BandeauConsignes")
    nouveau.append("        promptsLoaded={consignes.promptsLoaded}")
    nouveau.append("        promptsError={consignes.promptsError}")
    nouveau.append("        connected={connected}")
    nouveau.append("        onRetry={consignes.retryPrompts}")
    nouveau.append("      />")
    nouveau.append("")
    for nom, commentaire in (
        ("general", "      {/* ── Général — ce que toute nouvelle conversation utilise ──────── */}"),
        ("chat", "      {/* ── Chat ─────────────────────────────────────────────────────── */}"),
        ("plan", "      {/* ── Plan ─────────────────────────────────────────────────────── */}"),
        ("code", "      {/* ── Code ─────────────────────────────────────────────────────── */}"),
        ("comparer", "      {/* ── Comparer ─────────────────────────────────────────────────── */}"),
        ("debate", "      {/* ── Débat ────────────────────────────────────────────────────── */}"),
        ("conseil", "      {/* ── Conseil ──────────────────────────────────────────────────── */}"),
        ("auto", "      {/* ── Auto ─────────────────────────────────────────────────────── */}"),
    ):
        composant = {"general": "CarteGeneral", "chat": "CarteChat", "plan": "CartePlan",
                     "code": "CarteCode", "comparer": "CarteComparer", "debate": "CarteDebat",
                     "conseil": "CarteConseil", "auto": "CarteAuto"}[nom]
        nouveau.append(commentaire)
        nouveau.append(f"      <{composant} {{...contexte}} />")
        nouveau.append("")
    if nouveau and nouveau[-1] == "":
        nouveau.pop()   # la ligne 1158 d'origine (vide) apporte le sien

    lignes[519:1157] = nouveau

    # ── Feuilles : substitutions ───────────────────────────────────────────
    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}
    attendues = set(corps) - set(CORPS_ORCH)
    if marques != attendues:
        _echec(f"marques {sorted(marques)} != corps {sorted(attendues)}")
    for nom in sorted(attendues):
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, bloc(nom))
    if "@@" in feuilles:
        _echec("marque non substituée")

    sortie = "\n".join(lignes)
    orchestrateur = sortie[sortie.index(ORCH):]
    if "const { toast } = useToast();" in orchestrateur:
        _echec("orchestrateur : useToast doit vivre dans le hook")
    for garde in ("const loadPrompts = useCallback", "const editPrompt =",
                  "const resetPrompt =", "const overrides"):
        if garde in orchestrateur:
            _echec(f"orchestrateur : « {garde} » encore présent")
    if sortie.count("<CarteDebat") != 1 or sortie.count("<BandeauConsignes") != 1:
        _echec("appels de feuilles manquants")
    # useMemo n'a plus d'usage (les défauts sont un état relu au bus) : l'import suit.
    impot = 'import { useCallback, useEffect, useMemo, useRef, useState } from "react";'
    if sortie.count(impot) != 1:
        _echec(f"import react : {sortie.count(impot)} occurrence(s)")
    sortie = sortie.replace(impot, 'import { useCallback, useEffect, useRef, useState } from "react";')
    return sortie.replace("export function ModesSection(", feuilles + "export function ModesSection(")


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
