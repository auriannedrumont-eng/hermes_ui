"""P4-ac (04/12) — AgentMotorReplis (components/settings/agent-motor-card.tsx,
CC 30) : les deux gestes de la gateway distante passent en fonctions de module
(`relierGateway`, `debrancherGateway`), l'historique en deux composants
(`HistoriqueEtapes`, `LigneJournal`). Corps VERBATIM coupes du HEAD 327a6a8 ;
seuls les deux `onClick` et l'item de la boucle deviennent des appels d'une
ligne.

Le formulaire « autre poste » reste dans l'orchestrateur : son état (advUrl,
advToken, advBusy) et `toast` y vivent deja, et le JSX n'ajoute que des appels.

Usage : python p4ac_agent_motor_replis_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/agent-motor-card.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4ac-replis-dry-run.diff")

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


FEUILLES = '''// ── Feuilles d'AgentMotorReplis (audit CRAP 2026-11, P4-ac) : gestes de la
// gateway distante en fonctions de module, historique en composants. Corps
// VERBATIM : seules les références sorties de portée sont reprises (liste dans
// la preuve).

interface RepliGatewayDeps {
  onConnectGateway?: (
    url: string,
    token?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  advUrl: string;
  advToken: string;
  setAdvBusy: Dispatch<SetStateAction<boolean>>;
  setAdvOpen: Dispatch<SetStateAction<boolean>>;
  setAdvUrl: Dispatch<SetStateAction<string>>;
  setAdvToken: Dispatch<SetStateAction<string>>;
  toast: ToastFn;
}

interface LigneJournalProps {
  e: JournalWire;
}

/** Relie cette application à une gateway distante (rien ne part sans validation). */
async function relierGateway(deps: RepliGatewayDeps) {
  const {
    onConnectGateway,
    advUrl,
    advToken,
    setAdvBusy,
    setAdvOpen,
    setAdvUrl,
    setAdvToken,
    toast,
  } = deps;
@@relier@@}

/** Débranche la gateway distante : retour au défaut automatique (agent local). */
async function debrancherGateway(deps: RepliGatewayDeps) {
  const {
    onConnectGateway,
    setAdvBusy,
    setAdvOpen,
    setAdvUrl,
    setAdvToken,
    toast,
  } = deps;
@@debrancher@@}

/** Une ligne d'historique : heure, libellé, version et verdict. */
function LigneJournal({ e }: LigneJournalProps) {
  return (
@@ligne@@  );
}

/** Historique de la carte : les huit dernières étapes, compte honnête. */
function HistoriqueEtapes({ journal }: { journal: JournalWire[] }) {
  return (
@@historique@@  );
}

'''

# nom, premiere ligne (1-based), derniere ligne (1-based), nb attendu,
# texte exact de la premiere ligne, texte exact de la derniere ligne
BLOCS = [
    ("relier", 628, 655, 28,
     "                    if (!onConnectGateway || !advUrl.trim()) return;",
     "                    }"),
    ("debrancher", 671, 689, 19,
     "                      if (!onConnectGateway) return;",
     "                      }"),
    ("historique", 704, 748, 45,
     '        <details className="mt-2 group">', "        </details>"),
    ("ligne", 717, 736, 20, "                  <div", "                  </div>"),
]

SITES = {
    "historique": "        <HistoriqueEtapes journal={journal} />",
}

RELIER_CALL = """                  onClick={() =>
                    void relierGateway({
                      onConnectGateway,
                      advUrl,
                      advToken,
                      setAdvBusy,
                      setAdvOpen,
                      setAdvUrl,
                      setAdvToken,
                      toast,
                    })
                  }"""

DEBRANCHER_CALL = """                    onClick={() =>
                      void debrancherGateway({
                        onConnectGateway,
                        advUrl,
                        advToken,
                        setAdvBusy,
                        setAdvOpen,
                        setAdvUrl,
                        setAdvToken,
                        toast,
                      })
                    }"""

LIGNE_CALL = "                  <LigneJournal key={e.id} e={e} />"


def extraire_bloc(lignes, nom, debut, fin, attendu, premiere, derniere):
    if lignes[debut - 1] != premiere:
        _echec(f"{nom} : ligne {debut} = {lignes[debut - 1]!r}, attendu {premiere!r}")
    if lignes[fin - 1] != derniere:
        _echec(f"{nom} : ligne {fin} = {lignes[fin - 1]!r}, attendu {derniere!r}")
    if fin - debut + 1 != attendu:
        _echec(f"{nom} : {fin - debut + 1} lignes, {attendu} attendues")
    return lignes[debut - 1:fin]


def remplacer_plage(bloc, nom, ouverture, fermeture, nouveau):
    """Remplace une plage par bornes TEXTUELLES (prefixe de ligne) dans un bloc."""
    debuts = [k for k, l in enumerate(bloc) if l.startswith(ouverture)]
    if len(debuts) != 1:
        _echec(f"{nom} : ouverture {ouverture!r} en {len(debuts)} exemplaire(s)")
    i = debuts[0]
    fermetures = [k for k in range(i + 1, len(bloc)) if bloc[k].startswith(fermeture)]
    if not fermetures:
        _echec(f"{nom} : fermeture {fermeture!r} introuvable apres la ligne {i}")
    bloc[i:fermetures[0] + 1] = [nouveau]


def corps_verbatim(lignes):
    """Tranches qui doivent se retrouver TELLES QUELLES dans le fichier livre."""
    return [
        ("geste relier (628-655)", lignes[627:655]),
        ("geste debrancher (671-689)", lignes[670:689]),
        ("ligne de journal (717-736)", lignes[716:736]),
        ("historique sans la boucle : 704-716", lignes[703:716]),
        ("historique sans la boucle : 737-748", lignes[736:748]),
    ]


def transformer(txt: str) -> str:
    if "***" in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (triple etoile)")
    if "..." in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (points de suspension)")
    lignes = txt.split("\n")
    if len(lignes) != 1342 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 1341 attendues (HEAD 327a6a8)")

    blocs = {}
    for nom, debut, fin, attendu, premiere, derniere in BLOCS:
        blocs[nom] = extraire_bloc(lignes, nom, debut, fin, attendu, premiere, derniere)

    # L'item de la boucle devient un appel : key sur l'appel, prop `e` sous son nom.
    remplacer_plage(blocs["historique"], "historique", "                  <div",
                    "                  </div>", LIGNE_CALL)

    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}
    if marques != set(blocs):
        _echec(f"marques {sorted(marques)} != corps {sorted(blocs)}")
    for nom in sorted(blocs):
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, "".join(l + "\n" for l in blocs[nom]))
    if "@@" in feuilles:
        _echec("marque non substituee")

    # Sites dans l'orchestrateur : deux onClick, puis le bloc historique.
    remplacements = [
        (627 - 1, 656 - 1, RELIER_CALL.split("\n")),
        (670 - 1, 690 - 1, DEBRANCHER_CALL.split("\n")),
    ]
    debut, fin = 704, 748
    remplacements.append((debut - 1, fin - 1, [SITES["historique"]]))
    for i, j, texte in sorted(remplacements, reverse=True):
        lignes[i:j + 1] = texte

    sortie = "\n".join(lignes)

    ancre = '/** Feuille 3 — les replis et le pied de carte : étape guidée « autre poste »'
    if sortie.count(ancre) != 1:
        _echec(f"ancre des feuilles : {sortie.count(ancre)} occurrence(s)")
    sortie = sortie.replace(ancre, feuilles + ancre)

    for garde, attendu in (
        ("async function relierGateway(", 1),
        ("async function debrancherGateway(", 1),
        ("function LigneJournal(", 1),
        ("function HistoriqueEtapes(", 1),
        ("<HistoriqueEtapes journal={journal} />", 1),
        ("<LigneJournal key={e.id} e={e} />", 1),
        ("onClick={async () => {", 0),
        ("const [advBusy, setAdvBusy] = useState(false);", 1),
        ("const { toast } = useToast();", 3),
    ):
        if sortie.count(garde) != attendu:
            _echec(f"apres : « {garde} » en {sortie.count(garde)} exemplaire(s), {attendu} attendu(s)")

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
    print(f"retirees : {sum(1 for l in diff if l.startswith('-') and not l.startswith('---'))}")
    if args.dry_run:
        print("DRY-RUN : rien ecrit")
        return
    ecrire(apres)
    print("ECRIT", FICHIER)


if __name__ == "__main__":
    main()
