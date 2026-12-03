"""P4-o (03/12) — AgentMotorCard (components/settings/agent-motor-card.tsx, CC 52) :
8 feuilles de fonction, corps VERBATIM découpés du HEAD (aucun renommage) ; les
commentaires qui PRÉCÈDENT un bloc restent au site d'appel, ceux qui sont DANS un
bloc partent avec leur corps.

AgentMotorCard garde sa signature et ses props, ses 9 états (source unique) et
son JSX. Son corps d'avant le return part en tranches dans neuf feuilles :
  appliquerJournalLog   — corps du useCallback appliqueLog (deps setLog, setLogAt) ;
  surEtatMoteur /
  surChangementMoteur   — corps des deux callbacks socket du useEffect (le effet
                          reste dans l'orchestrateur, tableau de deps verbatim :
                          ses setters useState y restent reconnus stables par
                          eslint — un hook externe aurait fait taire la règle
                          par une désactivation, refusé) ;
  useMotorChamps        — op, installed, release, previous, control + stateConnu ;
  useVerifieLabel       — le useMemo verifieLabel avec son commentaire ;
  problemeDetecte       — majRecente + pbDetecte (fonction pure) ;
  demanderMiseAJour / demanderRetourArriere / demanderVerification — corps des
                          trois handlers requestUpdate / requestRollback /
                          requestCheck, en wrappers d'une ligne au même nom.
Les valeurs passent par un objet `deps` déstructuré sous le MÊME nom ; le
useCallback appliqueLog garde sa signature et son tableau `[]` (seul son corps
devient un appel) ; demander reste verbatim.

Usage : python p4o_agent_motor_card_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/agent-motor-card.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4o-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = """// ── Feuilles d'AgentMotorCard (audit CRAP 2026-11, P4-o) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc
// restent au site d'appel, ceux qui sont DANS un bloc partent avec leur corps.
// Les états et le JSX restent dans l'orchestrateur (source unique) ; chaque
// feuille reçoit ses valeurs par un objet `deps` déstructuré sous le MÊME nom.

type JournalLogSnap = { exists?: boolean; text?: string; mtimeMs?: number };
type AppliqueLog = (snap?: JournalLogSnap) => void;
type ToastFn = ReturnType<typeof useToast>["toast"];
type Demander = (
  event: string,
  payload: Record<string, unknown> | undefined,
  onRes: (res: { ok?: boolean; error?: string; started?: boolean } | null) => void
) => void;

/** Corps d'appliqueLog : applique un snapshot du journal (toujours réel). */
function appliquerJournalLog(
  deps: { setLog: Dispatch<SetStateAction<string | null>>; setLogAt: Dispatch<SetStateAction<number>> },
  snap: JournalLogSnap = {},
) {
  const { setLog, setLogAt } = deps;
@@journal_log@@}

/** Corps du callback « agent:motor-state » : snapshot au montage, puis fil si frais. */
function surEtatMoteur(
  deps: {
    socket: ReturnType<typeof getSocket>;
    setState: Dispatch<SetStateAction<MotorState | null>>;
    setJournal: Dispatch<SetStateAction<JournalWire[]>>;
    appliqueLog: AppliqueLog;
  },
  res: (MotorState & { journal?: JournalWire[] }) | { installed?: string | null; journal?: JournalWire[] },
) {
  const { socket, setState, setJournal, appliqueLog } = deps;
@@etat_moteur@@}

/** Corps de onState (agent:motor-changed) : nouvel état + carnet. */
function surChangementMoteur(
  deps: {
    socket: ReturnType<typeof getSocket>;
    setState: Dispatch<SetStateAction<MotorState | null>>;
    setJournal: Dispatch<SetStateAction<JournalWire[]>>;
  },
  s: MotorState,
) {
  const { socket, setState, setJournal } = deps;
@@changement_moteur@@}

/** Champs dérivés de l'état moteur : opération, versions, contrôle, état connu. */
function useMotorChamps(state: MotorState | null) {
@@champs@@  return { op, installed, release, previous, control, stateConnu };
}

/** Libellé « vérifiée » : la vraie date si ce n'est pas aujourd'hui. */
function useVerifieLabel(state: MotorState | null) {
@@verifie@@  return verifieLabel;
}

/** Scénario problème : mise à jour récente réussie + contrôle en échec, hors opération. */
function problemeDetecte(journal: JournalWire[], control: MotorControl | null, op: MotorOp) {
@@probleme@@  return pbDetecte;
}

/** Corps de requestUpdate : demande de mise à jour (garde requesting, toasts, fil). */
function demanderMiseAJour(deps: {
  requesting: boolean;
  setRequesting: Dispatch<SetStateAction<boolean>>;
  demander: Demander;
  toast: ToastFn;
  appliqueLog: AppliqueLog;
}) {
  const { requesting, setRequesting, demander, toast, appliqueLog } = deps;
@@maj@@}

/** Corps de requestRollback : retour arrière demandé depuis la confirmation. */
function demanderRetourArriere(deps: {
  setConfirmOpen: Dispatch<SetStateAction<boolean>>;
  requesting: boolean;
  setRequesting: Dispatch<SetStateAction<boolean>>;
  demander: Demander;
  toast: ToastFn;
  appliqueLog: AppliqueLog;
}) {
  const { setConfirmOpen, requesting, setRequesting, demander, toast, appliqueLog } = deps;
@@retour@@}

/** Corps de requestCheck : revérification (garde checking, toasts). */
function demanderVerification(deps: {
  checking: boolean;
  setChecking: Dispatch<SetStateAction<boolean>>;
  demander: Demander;
  toast: ToastFn;
}) {
  const { checking, setChecking, demander, toast } = deps;
@@check@@}

"""

# ── Corps d'avant le return (lignes 865-1027 du HEAD) : UN bloc découpé, puis
# tranché par LIGNES — chaque bordure est assertée, aucun caractère de bordure
# à recopier. Indices 0 = ligne 865.
SIGNATURE = "}: AgentMotorCardProps) {\n"
FIN_CORPS = "  return (\n    <>\n"
ANCRE_ORCH = "export function AgentMotorCard("

# (nom, a, b, préfixe_ligne_a, préfixe_ligne_b-1)
TRANCHES = [
    ("journal_log", 18, 21, "    if (!snap?.exists", "    if (typeof snap.mtimeMs"),
    ("etat_moteur", 28, 43, "        const st = res as MotorState;", "        });"),
    ("changement_moteur", 46, 50, "      setState(s);", "      );"),
    ("champs", 64, 69, "  const op = state?.op ?? null;", "  const control = state?.lastControl ?? null;"),
    ("verifie", 69, 82, "  // Lot audit :", "  }, [state?.checkedAt]);"),
    ("champs2", 82, 85, "  /** État moteur reçu", "  const stateConnu = state !== null;"),
    ("probleme", 86, 97, "  /** Mise à jour récente", "    !!control && !control.ok"),
    ("maj", 116, 131, "    if (requesting) return;", "    });"),
    ("retour", 133, 147, "    setConfirmOpen(false);", "    });"),
    ("check", 149, 161, "    if (checking) return;", "    });"),
]
# Lignes conservées dont le préfixe est asserté (bordures des wrappers).
GARDEES = {
    0: "  const { toast } = useToast();",
    17: "  const appliqueLog = useCallback(",
    21: "  }, []);",
    23: "  useEffect(() => {",
    27: "      (res: (MotorState &",
    43: "      }",
    44: "    );",
    50: "    };",
    51: "    // Le relais ne diffuse",
    62: "  }, [appliqueLog]);",
    104: "  const demander = useCallback(",
    113: "  );",
    115: "  const requestUpdate = () => {",
    131: "  };",
    132: "  const requestRollback = () => {",
    147: "  };",
    148: "  const requestCheck = () => {",
    161: "  };",
    162: "",
}
# Remplacements au site d'appel : a → (b, texte).
REMPLACEMENTS = {
    18: (21, "    appliquerJournalLog({ setLog, setLogAt }, snap);\n"),
    28: (43, "        surEtatMoteur({ socket, setState, setJournal, appliqueLog }, res);\n"),
    45: (51, "    const onState = (s: MotorState) =>\n      surChangementMoteur({ socket, setState, setJournal }, s);\n"),
    64: (69, "  const { op, installed, release, previous, control, stateConnu } = useMotorChamps(state);\n"),
    69: (82, "  const verifieLabel = useVerifieLabel(state);\n"),
    82: (85, ""),
    86: (97, "  const pbDetecte = problemeDetecte(journal, control, op);\n"),
    116: (131, "    demanderMiseAJour({ requesting, setRequesting, demander, toast, appliqueLog });\n"),
    133: (147, "    demanderRetourArriere({ setConfirmOpen, requesting, setRequesting, demander, toast, appliqueLog });\n"),
    149: (161, "    demanderVerification({ checking, setChecking, demander, toast });\n"),
}


def tranche(lignes, a: int, b: int, debut: str, fin: str) -> str:
    if not lignes[a].startswith(debut):
        _echec(f"corps ligne {a} : « {lignes[a][:60]} » au lieu de « {debut[:60]} »")
    if not lignes[b - 1].startswith(fin):
        _echec(f"corps ligne {b - 1} : « {lignes[b - 1][:60]} » au lieu de « {fin[:60]} »")
    return "".join(l + "\n" for l in lignes[a:b])


def trancher_corps(chunk: str):
    lignes = chunk.split("\n")
    if len(lignes) != 164 or lignes[-1] != "":
        _echec(f"corps : {len(lignes) - 1} lignes, 163 attendues")
    for i, prefixe in GARDEES.items():
        if not lignes[i].startswith(prefixe):
            _echec(f"ligne gardée {i} : « {lignes[i][:60]} » au lieu de « {prefixe[:60]} »")
    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = tranche(lignes, a, b, debut, fin)
    corps["champs"] = corps.pop("champs") + corps.pop("champs2")
    # Reconstitution du corps de l'orchestrateur : lignes gardées + appels.
    sortie = []
    i = 0
    while i < 163:
        if i in REMPLACEMENTS:
            b, texte = REMPLACEMENTS[i]
            sortie.append(texte)
            i = b
        else:
            sortie.append(lignes[i] + "\n")
            i += 1
    return corps, "".join(sortie)


def transformer(txt: str) -> str:
    for nom_gab, gabarit in (("FEUILLES", FEUILLES),):
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    if txt.count(SIGNATURE) != 1:
        _echec(f"signature AgentMotorCard : {txt.count(SIGNATURE)} occurrence(s)")
    p = txt.index(SIGNATURE) + len(SIGNATURE)
    k = txt.find(FIN_CORPS, p)
    if k < 0:
        _echec("return : introuvable après la signature")
    corps, nouveau_corps = trancher_corps(txt[p:k])
    txt = txt[:p] + nouveau_corps + txt[k:]

    if txt.count(ANCRE_ORCH) != 1:
        _echec(f"ancre orchestrateur : {txt.count(ANCRE_ORCH)} occurrence(s)")
    feuilles = FEUILLES
    marques = set(feuilles.split("@@")[1::2])
    if marques != set(corps):
        _echec(f"marques {sorted(marques)} ≠ corps {sorted(corps)}")
    for nom, valeur in corps.items():
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@" in feuilles:
        _echec("marque non substituée")
    return txt.replace(ANCRE_ORCH, feuilles + ANCRE_ORCH)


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
        i = transforme.index(ANCRE_ORCH)
        print("\n===== ORCHESTRATEUR APRES =====")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
