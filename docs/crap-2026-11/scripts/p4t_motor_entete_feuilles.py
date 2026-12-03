"""P4-t (03/12) — AgentMotorEnTete (components/settings/agent-motor-card.tsx, CC 43)
5 feuilles : 2 fonctions pures, 3 composants. Corps VERBATIM découpés du HEAD ae7d69d
(aucun renommage) ; fichier CRLF, la réécriture conserve le format.

AgentMotorEnTete garde sa signature, ses props et sa coquille (div + h2 + Pastille) :
  toneDuMoteur  — la chaîne de priorité de la pastille (liaison coupée > opération >
                  problème > dispo > état), ternaires imbriqués verbatim ;
  libelleEtat   — le libellé de la pastille (même priorité, texte par état) ;
  FilEntete     — le <p class="fil"> (une phrase par état), boutons lien compris ;
  CauseConnue   — le bloc « cause connue » lu dans le journal (+ remède dépendances) ;
  ActionsEntete — les boutons d'action (retour arrière, mise à jour, revérifier).
Les commentaires qui PRÉCÈDENT un bloc restent au site d'appel.

Usage : python p4t_motor_entete_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/agent-motor-card.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4t-dry-run.diff")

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


FEUILLES = '''type ToneMoteur = "ok" | "warn" | "err" | "off" | "busy";

interface ToneDuMoteurDeps {
  connected: boolean;
  op: MotorOp;
  pbDetecte: boolean;
  release: AgentRelease | null;
  installed: string | null;
}

/** Feuille d'AgentMotorEnTete (audit CRAP 2026-11, P4-t) : la chaîne de priorite
 *  de la pastille, ternaires imbriques VERBATIM decoupes du HEAD. */
function toneDuMoteur(deps: ToneDuMoteurDeps): ToneMoteur {
  const { connected, op, pbDetecte, release, installed } = deps;
@@tone@@}

interface LibelleEtatDeps {
  connected: boolean;
  op: MotorOp;
  pbDetecte: boolean;
  release: AgentRelease | null;
  installed: string | null;
}

/** Libelle de la pastille : meme priorite que la couleur, un texte par etat. */
function libelleEtat(deps: LibelleEtatDeps): string {
  const { connected, op, pbDetecte, release, installed } = deps;
@@etat@@}

interface FilEnteteProps {
  connected: boolean;
  op: MotorOp;
  pbDetecte: boolean;
  release: AgentRelease | null;
  installed: string | null;
  verifieLabel: string | null;
  previous: string | null;
  setConfirmOpen: Dispatch<SetStateAction<boolean>>;
  setAdvOpen: Dispatch<SetStateAction<boolean>>;
}

/** LE fil de l'en-tete : une phrase par etat — la version ne vit qu'ici. */
function FilEntete({
  connected,
  op,
  pbDetecte,
  release,
  installed,
  verifieLabel,
  previous,
  setConfirmOpen,
  setAdvOpen,
}: FilEnteteProps) {
  return (
@@fil@@  );
}

interface CauseConnueProps {
  connected: boolean;
  op: MotorOp;
  state: MotorState | null;
}

/** Cause connue, lue dans le journal d'Hermes (+ remede si defaut de dependances). */
function CauseConnue({ connected, op, state }: CauseConnueProps) {
  return (
    <>
@@cause@@    </>
  );
}

interface ActionsEnteteProps {
  pbDetecte: boolean;
  previous: string | null;
  release: AgentRelease | null;
  op: MotorOp;
  requesting: boolean;
  requestUpdate: () => void;
  requestCheck: () => void;
  checking: boolean;
  installed: string | null;
  connected: boolean;
  stateConnu: boolean;
  setConfirmOpen: Dispatch<SetStateAction<boolean>>;
}

/** Les boutons d'action de la carte : retour arriere, mise a jour, reverifier. */
function ActionsEntete({
  pbDetecte,
  previous,
  release,
  op,
  requesting,
  requestUpdate,
  requestCheck,
  checking,
  installed,
  connected,
  stateConnu,
  setConfirmOpen,
}: ActionsEnteteProps) {
  return (
@@actions@@  );
}

'''

ANCRE_ORCH = "export function AgentMotorCard("

# (nom, a, b, premiere ligne attendue, derniere ligne attendue) — indices 0 = ligne 140.
TRANCHES = [
    ("tone", 139, 152, '  // ── Pastille (liaison coupée', '              : "off";'),
    ("etat", 152, 166, "  const etatLabel =", '                : "Hermes non détecté";'),
    ("fil", 176, 224, '            <p className="fil mt-1 max-w-[520px]', "            </p>"),
    ("cause", 233, 248, "            {connected && !op && state?.gatewayCause ? (", "            ) : null}"),
    ("actions", 251, 287, '          <div className="flex flex-none flex-wrap items-center gap-2', "          </div>"),
]

REMPLACEMENTS = [
    (139, 152, "  const tone = toneDuMoteur({ connected, op, pbDetecte, release, installed });\n"),
    (152, 166, "  const etatLabel = libelleEtat({ connected, op, pbDetecte, release, installed });\n"),
    (176, 224, """            <FilEntete
              connected={connected}
              op={op}
              pbDetecte={pbDetecte}
              release={release}
              installed={installed}
              verifieLabel={verifieLabel}
              previous={previous}
              setConfirmOpen={setConfirmOpen}
              setAdvOpen={setAdvOpen}
            />
"""),
    (233, 248, "            <CauseConnue connected={connected} op={op} state={state} />\n"),
    (251, 287, """          <ActionsEntete
            pbDetecte={pbDetecte}
            previous={previous}
            release={release}
            op={op}
            requesting={requesting}
            requestUpdate={requestUpdate}
            requestCheck={requestCheck}
            checking={checking}
            installed={installed}
            connected={connected}
            stateConnu={stateConnu}
            setConfirmOpen={setConfirmOpen}
          />
"""),
]


def trancher_corps(lignes):
    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        bloc = lignes[a:b]
        if not bloc[0].startswith(debut):
            _echec(f"{nom} : ligne {a + 1} « {bloc[0][:70]} » au lieu de « {debut[:70]} »")
        if bloc[-1].rstrip() != fin.rstrip():
            _echec(f"{nom} : ligne {b} « {bloc[-1][:70]} » au lieu de « {fin[:70]} »")
        corps[nom] = bloc
    return corps


def transformer(txt: str) -> str:
    for nom_gab, gabarit in (("FEUILLES", FEUILLES),):
        if "***" in gabarit:
            _echec(f"{nom_gab} : gabarit corrompu (« *** »)")
        if "..." in gabarit:
            _echec(f"{nom_gab} : gabarit corrompu (« ... »)")
    if txt.count(ANCRE_ORCH) != 1:
        _echec(f"ancre orchestrateur : {txt.count(ANCRE_ORCH)} occurrence(s)")
    lignes = txt.split("\n")
    # Les tranches sont données sur le HEAD ae7d69d : vérifier la forme du fichier.
    if len(lignes) != 1207 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 1206 attendues (HEAD ae7d69d)")

    corps = trancher_corps(lignes)

    # tone : le commentaire reste, la déclaration devient un return parenthésé.
    tone = list(corps["tone"])
    if tone[1] != '  const tone: "ok" | "warn" | "err" | "off" | "busy" =':
        _echec(f"tone : déclaration inattendue « {tone[1][:70]} »")
    tone[1] = "  return ("
    if tone[-1] != '              : "off";':
        _echec(f"tone : fin inattendue « {tone[-1][:70]} »")
    tone[-1] = '              : "off"\n  );'
    corps["tone"] = tone

    etat = list(corps["etat"])
    if etat[0] != "  const etatLabel =":
        _echec(f"etat : déclaration inattendue « {etat[0][:70]} »")
    etat[0] = "  return ("
    if etat[-1] != '                : "Hermes non détecté";':
        _echec(f"etat : fin inattendue « {etat[-1][:70]} »")
    etat[-1] = '                : "Hermes non détecté"\n  );'
    corps["etat"] = etat

    # Orchestrateur : remplacer les tranches, de la dernière à la première.
    for a, b, texte in sorted(REMPLACEMENTS, reverse=True):
        lignes[a:b] = texte.split("\n")[:-1]

    # Aucun nœud JSX du corps ne doit disparaître : contrôle de forme.
    texte_final = "\n".join(lignes)
    if texte_final.count("<AgentMotorEnTete") != 1:
        _echec("appel AgentMotorEnTete perdu")

    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}
    if marques != set(corps):
        _echec(f"marques {sorted(marques)} != corps {sorted(corps)}")
    for nom, bloc in corps.items():
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, "".join(l + "\n" for l in bloc))
    if "@@" in feuilles:
        _echec("marque non substituée")
    return texte_final.replace(ANCRE_ORCH, feuilles + ANCRE_ORCH)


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
    ajoutees = [l for l in diff if l.startswith("+") and not l.startswith("+++")]
    print(f"ajoutees : {len(ajoutees)}")
    if args.dry_run:
        print("DRY-RUN : rien écrit")
        return
    ecrire(apres)
    print("ECRIT", FICHIER)


if __name__ == "__main__":
    main()
