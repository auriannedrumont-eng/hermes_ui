"""P4-j (03/12) — AgentMotorBlocs (components/settings/agent-motor-card.tsx, CC 57) :
2 hooks + 1 fonction pure + 4 composants feuille, corps VERBATIM découpés du HEAD
(aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc restent au site
d'appel, ceux qui sont DANS un bloc partent avec leur corps.

AgentMotorBlocs garde sa signature et ses props (AgentMotorCard ne bouge pas).
Son corps d'avant le return (états, message, copie, fil, notes) part en tranches
dans trois feuilles de fonction :
  messageDiagnostic   — fonction pure : le texte « message à transmettre » ;
  useCopieMessage     — hook : toast, état `copied`, copierMessage ;
  useFilOperation     — hook : verdict, fil, jalonCourant, tick, ageLigne.
Les trois blocs JSX deviennent des composants qui RÉÉMETTENT leur ouvrant
(`{cond ? (`, avalé par l'ancre) et possèdent leur état local :
  ApercuNotes (notesOpen + les 3 const de notes) · ScenarioProbleme (diagOpen)
  · FilLive (via useFilOperation). Dans la boucle du fil, le `<p>` devient
LigneFil et `key={i}` passe sur l'appel (précédent P4-c) — la seule ligne du
corps frappée à la main hors gabarits. Le docblock « Feuille 2 » est mis à jour
(commentaire, hors corps).

Usage : python p4j_agent_motor_blocs_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/agent-motor-card.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4j-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = """// ── Sous-feuilles d'AgentMotorBlocs (audit CRAP 2026-11, P4-j) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc
// restent au site d'appel, ceux qui sont DANS un bloc partent avec leur corps.
// Les états purement locaux descendent dans leur feuille, montée en continu
// (chaque bloc RÉÉMET son `{cond ? (` ouvrant) — durée de vie et DOM identiques.

/** Texte « message à transmettre » du scénario problème : vide hors problème. */
function messageDiagnostic(pbDetecte: boolean, control: MotorControl | null, previous: string | null) {
@@message@@
  return messageATransmettre;
}

/** Copie du message préparé : « Copié » 2 s, ou toast d'échec. */
function useCopieMessage(messageATransmettre: string) {
@@toast@@
@@etat_copied@@
@@copier@@
  return { copied, copierMessage };
}

/** Fil de l'opération en cours : verdict, lignes, jalon courant, âge d'une ligne. */
function useFilOperation(op: MotorOp, log: string | null) {
@@fil@@
  return { verdict, fil, jalonCourant, ageLigne };
}

/** Aperçu des changements de la release : 3 lignes, repli, marqueur « touche l'interface ». */
function ApercuNotes(props: { release: AgentRelease | null; op: MotorOp }) {
  const { release, op } = props;
@@etat_notes@@
@@notes@@
  return (
    <>
@@notes_bloc@@
    </>
  );
}

/** Scénario « problème » : retour arrière d'abord, message prêt à copier ensuite. */
function ScenarioProbleme(props: {
  pbDetecte: boolean;
  op: MotorOp;
  previous: string | null;
  control: MotorControl | null;
}) {
  const { pbDetecte, op, previous, control } = props;
@@etat_diag@@
  const messageATransmettre = messageDiagnostic(pbDetecte, control, previous);
  const { copied, copierMessage } = useCopieMessage(messageATransmettre);

  return (
    <>
@@probleme_bloc@@
    </>
  );
}

/** Une ligne du fil live : heure, texte, âge de la dernière ligne en cours. */
function LigneFil(props: {
  l: FilLigne;
  i: number;
  arr: FilLigne[];
  op: MotorOp;
  ageLigne: (l: FilLigne) => string | null;
}) {
  const { l, i, arr, op, ageLigne } = props;
  return (
@@ligne@@  );
}

/** Fil live de l'opération (ou verdict frais) : jalons, déroulé, « Terminé ». */
function FilLive(props: { op: MotorOp; log: string | null }) {
  const { op, log } = props;
  const { verdict, fil, jalonCourant, ageLigne } = useFilOperation(op, log);
  return (
    <>
@@fil_bloc@@
    </>
  );
}

"""

# ── Corps d'avant le return (lignes 316-374 du HEAD) : UN bloc découpé, puis
# tranché par LIGNES — chaque bordure est assertée, aucun caractère de bordure
# (tirets cadratins du bandeau, accents) à recopier.
SIGNATURE = "}: AgentMotorBlocsProps) {\n"
DEBUT_ETATS = "  const { toast } = useToast();\n  const [notesOpen, setNotesOpen] = useState(false);\n"
FIN_CORPS = "  return (\n    <>\n"


def tranche(lignes, a: int, b: int, debut: str, fin: str) -> str:
    if not lignes[a].startswith(debut):
        _echec(f"corps ligne {a} : « {lignes[a][:60]} » au lieu de « {debut[:60]} »")
    if not lignes[b - 1].startswith(fin):
        _echec(f"corps ligne {b - 1} : « {lignes[b - 1][:60]} » au lieu de « {fin[:60]} »")
    return "\n".join(lignes[a:b]) + "\n"


def trancher_corps(chunk: str) -> dict:
    lignes = chunk.split("\n")
    if len(lignes) != 60 or lignes[-1] != "":
        _echec(f"corps : {len(lignes) - 1} lignes, 59 attendues")
    corps = {}
    corps["toast"] = tranche(lignes, 0, 1, "  const { toast } = useToast();", "  const { toast } = useToast();")
    corps["etat_notes"] = tranche(lignes, 1, 2, "  const [notesOpen, setNotesOpen] = useState(false);",
                                  "  const [notesOpen, setNotesOpen] = useState(false);")
    corps["etat_diag"] = tranche(lignes, 2, 3, "  const [diagOpen, setDiagOpen] = useState(false);",
                                 "  const [diagOpen, setDiagOpen] = useState(false);")
    corps["etat_copied"] = tranche(lignes, 3, 4, "  const [copied, setCopied] = useState(false);",
                                   "  const [copied, setCopied] = useState(false);")
    corps["message"] = tranche(lignes, 4, 15, "  /** Message à transmettre", '    : "";')
    tranche(lignes, 15, 16, "", "")
    corps["copier"] = tranche(lignes, 16, 31, "  const copierMessage = async () => {", "  };")
    tranche(lignes, 31, 32, "", "")
    corps["fil"] = tranche(lignes, 32, 50, "  // ", "  };")
    tranche(lignes, 50, 51, "", "")
    corps["notes"] = tranche(lignes, 51, 58, "  // Notes de version",
                             "  const notesReste = notesToutes.length - notesApercu.length;")
    tranche(lignes, 58, 59, "", "")
    return corps


# ── Docblock « Feuille 2 » : il décrivait les états vivant dans la feuille.
ANCRE_DOC = (
    " *  purement locaux de ces blocs (replis notes/diagnostic, copie) descendent\n"
    " *  ici — même durée de vie (la feuille est montée en continu). */\n"
)
DOC_NOUVEAU = (
    " *  purement locaux de ces blocs (replis notes/diagnostic, copie) descendent\n"
    " *  dans leurs sous-feuilles (ApercuNotes, ScenarioProbleme, FilLive — audit\n"
    " *  CRAP 2026-11, P4-j) ; mêmes nœuds, même durée de vie (les feuilles sont\n"
    " *  montées en continu et réémettent leur ouvrant). */\n"
)

# ── Blocs JSX : (nom, début, fin, pied, nouveau) — même contrat que couper_bloc (P4-i).
PIED = "        ) : null}\n"
BLOCS = [
    ("notes_bloc",
     "        {release && !op ? (\n",
     "        ) : null}\n\n        {/* Scénario problème",
     PIED,
     "        <ApercuNotes\n"
     "          release={release}\n"
     "          op={op}\n"
     "        />\n"),
    ("probleme_bloc",
     "        {pbDetecte && !op ? (\n",
     "        ) : null}\n\n        {/* Opération en cours (ou verdict frais)",
     PIED,
     "        <ScenarioProbleme\n"
     "          pbDetecte={pbDetecte}\n"
     "          op={op}\n"
     "          previous={previous}\n"
     "          control={control}\n"
     "        />\n"),
    ("fil_bloc",
     "        {(op || (log !== null && verdict !== null)) && log !== null ? (\n",
     "        ) : null}\n    </>\n  );\n}\n",
     PIED,
     "        <FilLive\n"
     "          op={op}\n"
     "          log={log}\n"
     "        />\n"),
]

# ── Boucle du fil : le `<p>` de la map devient <LigneFil key={i} …/>.
MAP_DEBUT = "                {fil.slice(-6).map((l, i, arr) => (\n"
P_OUVRANT = "                  <p\n"
KEY_LIGNE = "                    key={i}\n"
P_FERMANT = "                  </p>\n"
MAP_FIN = "                ))}\n"
LIGNEFIL_APPEL = (
    "                  <LigneFil\n"
    "                    key={i}\n"
    "                    l={l}\n"
    "                    i={i}\n"
    "                    arr={arr}\n"
    "                    op={op}\n"
    "                    ageLigne={ageLigne}\n"
    "                  />\n"
)

ANCRE_FEUILLE2 = "/** Feuille 2 — les blocs d'état conditionnels"


def couper_bloc(txt: str, nom: str, debut: str, fin: str, pied: str, nouveau: str):
    """Remplace [début .. fin) par `nouveau + reste` (fin == pied + reste) et
    renvoie le bloc entier (début + corps + pied), ouvrant réémis compris."""
    if not fin.startswith(pied):
        _echec(f"{nom} : le pied n'ouvre pas la fin")
    reste = fin[len(pied):]
    if pied and not nouveau.endswith("\n"):
        _echec(f"{nom} : pied non vide — nouveau doit finir par \\n")
    if txt.count(debut) != 1:
        _echec(f"{nom} début : {txt.count(debut)} occurrence(s)")
    i = txt.index(debut)
    j = txt.find(fin, i + len(debut))
    if j < 0:
        _echec(f"{nom} fin : introuvable après le début")
    bloc = txt[i:j] + pied
    txt = txt[:i] + nouveau + reste + txt[j + len(fin):]
    return txt, bloc


def remplacer_ligne_fil(bloc: str):
    """Dans le bloc fil, remplace le `<p>…</p>` de la boucle par l'appel
    <LigneFil key={i} …/> ; renvoie (bloc, ligne) où `ligne` est le corps de
    LigneFil : ouvrant `<p` + intérieur, la ligne `key={i}` ôtée (elle passe
    sur l'appel)."""
    if bloc.count(MAP_DEBUT) != 1:
        _echec(f"map : {bloc.count(MAP_DEBUT)} occurrence(s)")
    m = bloc.index(MAP_DEBUT)
    p = m + len(MAP_DEBUT)
    if not bloc.startswith(P_OUVRANT, p):
        _echec("map : le `<p` ne suit pas l'ouvrant")
    p += len(P_OUVRANT)
    if not bloc.startswith(KEY_LIGNE, p):
        _echec("map : `key={i}` ne suit pas le `<p`")
    p += len(KEY_LIGNE)
    f = bloc.find(P_FERMANT, p)
    if f < 0:
        _echec("map : `</p>` introuvable")
    ligne = P_OUVRANT + bloc[p:f + len(P_FERMANT)]
    q = f + len(P_FERMANT)
    if not bloc.startswith(MAP_FIN, q):
        _echec("map : `))}` ne suit pas le `</p>`")
    q += len(MAP_FIN)
    return bloc[:m] + MAP_DEBUT + LIGNEFIL_APPEL + MAP_FIN + bloc[q:], ligne


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main (contrairement aux corps) —
    # un reste de saisie (« *** », « ... ») doit avorter AVANT toute écriture.
    for nom_gab, gabarit in (("FEUILLES", FEUILLES), ("DOC_NOUVEAU", DOC_NOUVEAU),
                             ("LIGNEFIL_APPEL", LIGNEFIL_APPEL),
                             *((f"bloc {b[0]}", b[4]) for b in BLOCS)):
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    corps = {}

    # 1. Corps d'avant le return : un bloc, tranché en 8 feuilles de fonction.
    if txt.count(SIGNATURE) != 1:
        _echec(f"signature AgentMotorBlocs : {txt.count(SIGNATURE)} occurrence(s)")
    p = txt.index(SIGNATURE) + len(SIGNATURE)
    if not txt.startswith(DEBUT_ETATS, p):
        _echec("états : ne suivent pas la signature")
    k = txt.find(FIN_CORPS, p)
    if k < 0:
        _echec("return : introuvable après les états")
    corps.update(trancher_corps(txt[p:k]))
    txt = txt[:p] + txt[k:]

    # 2. Docblock « Feuille 2 ».
    if txt.count(ANCRE_DOC) != 1:
        _echec(f"docblock Feuille 2 : {txt.count(ANCRE_DOC)} occurrence(s)")
    txt = txt.replace(ANCRE_DOC, DOC_NOUVEAU)

    # 3. Blocs JSX → composants feuille (ordre du document).
    for nom, debut, fin, pied, nouveau in BLOCS:
        txt, bloc = couper_bloc(txt, nom, debut, fin, pied, nouveau)
        if nom == "fil_bloc":
            bloc, corps["ligne"] = remplacer_ligne_fil(bloc)
        corps[nom] = bloc

    # 4. Feuilles insérées avant le docblock « Feuille 2 ».
    if txt.count(ANCRE_FEUILLE2) != 1:
        _echec(f"ancre Feuille 2 : {txt.count(ANCRE_FEUILLE2)} occurrence(s)")
    feuilles = FEUILLES
    attendues = set()
    for marque in feuilles.split("@@")[1::2]:
        attendues.add(marque)
    if attendues != set(corps):
        _echec(f"marques {sorted(attendues)} ≠ corps {sorted(corps)}")
    for nom, valeur in corps.items():
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@" in feuilles:
        _echec("marque non substituée")
    return txt.replace(ANCRE_FEUILLE2, feuilles + ANCRE_FEUILLE2)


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
        i = transforme.index("function AgentMotorBlocs(")
        j = transforme.index("/** Feuille 3", i)
        print(transforme[i:j])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
