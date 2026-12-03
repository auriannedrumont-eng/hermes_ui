"""P4-k (03/12) — SystemSection (components/settings/system-section.tsx, CC 55) :
3 hooks + 9 feuilles de fonction, corps VERBATIM découpés du HEAD (aucun
renommage) ; les commentaires qui PRÉCÈDENT un callback restent au site d'appel,
ceux qui sont DANS un corps partent avec lui.

Trois plages de l'orchestrateur sont coupées par ancres (comptage de lignes
asserté) :
  R1 (lignes 371-429)  -> useVerificationMaj()   : état disponibilité + LA sonde ;
  R2 (lignes 431-613)  -> useJournalMaj(prodeMajCheck) : journal, fil, garde-fou ;
  SYNC (lignes 449-464, DANS R2) -> useSynchroUpdateDispo(...) : synchro du prop
                                                  pendant le rendu.
Puis, DANS chaque plage, les corps des callbacks partent en feuilles (patron
P4-h : signature et fermeture avalées, `attendu` lignes de corps assertées) ;
le useCallback / useMemo / useEffect d'origine devient un wrapper — tableau de
deps INCHANGÉ. Les valeurs du hook passent en deps déstructurés sous le MÊME
nom (type Setter<T> = même forme que Dispatch<SetStateAction<T>>).
SystemSection garde signature, props et JSX (verbatim) : trois hooks
déstructurés sous les mêmes noms + le rendu.

Usage : python p4k_system_section_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/system-section.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4k-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


def debut_ligne(txt: str, motif: str) -> int:
    """Index du DÉBUT de la ligne qui contient `motif` (unique) — évite de
    recopier les tirets cadratins du bandeau."""
    if txt.count(motif) != 1:
        _echec(f"motif « {motif[:50]} » : {txt.count(motif)} occurrence(s)")
    return txt.rfind("\n", 0, txt.index(motif)) + 1


def couper(txt: str, nom: str, debut: int, fin: int, fermeture: str, attendu: int) -> str:
    """Retire [debut .. fin+len(fermeture)) de txt, asserte `fermeture` à cet
    endroit et `attendu` lignes ; renvoie le bloc retiré."""
    if not txt.startswith(fermeture, fin):
        _echec(f"{nom} : fermeture « {txt[fin:fin + 60]!r} » au lieu de « {fermeture[:60]!r} »")
    bloc = txt[debut:fin + len(fermeture)]
    if bloc.count("\n") != attendu:
        _echec(f"{nom} : {bloc.count(chr(10))} lignes, {attendu} attendues")
    return bloc


def extraire(chunk: str, nom: str, signature: str, fermeture: str, attendu: int,
             wrapper: str, repere: str | None = None) -> tuple:
    """Coupe [signature .. fermeture) DANS chunk ; le corps (`attendu` lignes)
    part en feuille, `wrapper` remplace signature + corps + fermeture. `repere`
    (optionnel) : signature + première ligne du corps, pour localiser un
    `useEffect(() => {` non unique."""
    cible = repere or signature
    if chunk.count(cible) != 1:
        _echec(f"{nom} : signature {chunk.count(cible)} occurrence(s)")
    i0 = chunk.index(cible)
    i = i0 + len(signature)
    j = chunk.find(fermeture, i)
    if j < 0:
        _echec(f"{nom} : fermeture introuvable")
    corps = chunk[i:j]
    if corps.count("\n") != attendu:
        _echec(f"{nom} : corps de {corps.count(chr(10))} lignes, {attendu} attendues")
    return chunk[:i0] + wrapper + chunk[j + len(fermeture):], corps


# ── Gabarits frappés à la main (contrairement aux corps) ──────────────────────
FEUILLES = """// ── Sous-feuilles de SystemSection (audit CRAP 2026-11, P4-k) : corps VERBATIM
// déplacés de l'orchestrateur (aucun renommage) ; les commentaires qui PRÉCÈDENT
// un callback restent au site d'appel, ceux qui sont DANS un corps partent avec
// lui. Trois hooks appelés par SystemSection dans l'ordre du rendu d'avant :
//   useVerificationMaj    — disponibilité (à jour / disponible / erreur) + LA sonde ;
//   useJournalMaj         — journal MAJ, fil dérivé, garde-fou, reprise ;
//   useSynchroUpdateDispo — synchro du prop updateAvailable pendant le rendu.
// Les callbacks lourds des deux hooks partent en feuilles de fonction : les
// valeurs du hook passent en deps déstructurés sous le MÊME NOM (le corps reste
// verbatim), le useCallback / useMemo / useEffect d'origine devient un wrapper
// d'une ligne — tableau de deps inchangé.

/** Setter d'état React (valeur ou fonctionnelle) — même forme que Dispatch<SetStateAction<T>>. */
type Setter<T> = (v: T | ((prev: T) => T)) => void;

/** Libellé « aujourd'hui à HH:MM » / « le 3 déc. à HH:MM » de la dernière vérification réussie. */
function libelleVerification(majVerifieAt: string | null): string | null {
@@libelle@@}

type DepsSondeMajCheck = {
  setMajEtat: Setter<"inconnu" | "ajour" | "disponible" | "erreur">;
  setMajMotif: Setter<string | null>;
  setMajVerifieAt: Setter<string | null>;
};

/** LA sonde de mise à jour (system:update-check) : chien de garde 8 s, forme silencieuse (B-6). */
function sondeMajCheck(
  { setMajEtat, setMajMotif, setMajVerifieAt }: DepsSondeMajCheck,
  silencieux = false
) {
@@sonde@@}

/** Disponibilité d'une mise à jour de l'application : état, instant de la
 *  dernière vérification réussie, LA sonde (un seul exemplaire : montage,
 *  bouton, B-6). Corps VERBATIM déplacé de l'orchestrateur (P4-k). */
function useVerificationMaj() {
@@verif@@
  return { majEtat, setMajEtat, majMotif, setMajVerifieAt, majVerifieLabel, prodeMajCheck };
}

type DepsAppliquerJournal = {
  majLastChangeRef: { current: number };
  setMajStale: Setter<boolean>;
  setMajReconnect: Setter<boolean>;
  setMajLog: Setter<string | null>;
  setMajLogAt: Setter<number>;
  setMajDone: Setter<null | "ok" | "erreur">;
  setMajFinA: Setter<string | null>;
};

/** Applique un snapshot du journal MAJ au fil : battement sur l'ÂGE DU JOURNAL
 *  (mtimeMs, horloge du service) — un journal inchangé ne ressuscite jamais le fil. */
function appliquerJournal(
  {
    majLastChangeRef,
    setMajStale,
    setMajReconnect,
    setMajLog,
    setMajLogAt,
    setMajDone,
    setMajFinA,
  }: DepsAppliquerJournal,
  text: string,
  mtimeMs?: number
) {
@@applique@@}

/** Relit le journal MAJ auprès du service et l'applique s'il existe. */
function lireJournalMaj(appliqueJournal: (text: string, mtimeMs?: number) => void) {
@@fetch@@}

type DepsDemanderMaj = {
  updating: boolean;
  majActif: boolean;
  setUpdating: Setter<boolean>;
  setUpdateError: Setter<string | null>;
  setMajDone: Setter<null | "ok" | "erreur">;
  majFetch: () => void;
};

/** Demande la mise à jour au service : garde anti double-demande (B-2), chien de garde 8 s. */
function demanderMaj({
  updating,
  majActif,
  setUpdating,
  setUpdateError,
  setMajDone,
  majFetch,
}: DepsDemanderMaj) {
@@demande@@}

type DepsRelais = {
  majFetch: () => void;
  appliqueJournal: (text: string, mtimeMs?: number) => void;
  setMajReconnect: Setter<boolean>;
};

/** Abonnement PERMANENT au relais du journal + reprise à la reconnexion ;
 *  rend le désabonnement. */
function brancherRelaisJournal({ majFetch, appliqueJournal, setMajReconnect }: DepsRelais) {
@@relais@@}

type DepsSondeSilence = {
  majAttendGitHub: boolean;
  majLastChangeRef: { current: number };
  setMajStale: Setter<boolean>;
};

/** Garde-fou « aucune nouvelle depuis 30 s » (45 s en phase GitHub). */
function sondeSilence({ majAttendGitHub, majLastChangeRef, setMajStale }: DepsSondeSilence) {
@@silence@@}

/** Reprise au montage : un F5 pendant la mise à jour ne perd pas le fil
 *  (journal frais, moins de 10 min sur mtimeMs). */
function reprendreJournal(appliqueJournal: (text: string, mtimeMs?: number) => void) {
@@reprise@@}

/** Jalon courant du fil : le max atteint par les lignes, sauf si verdict final. */
function jalonDuFil(fil: FilLigne[], majDone: null | "ok" | "erreur"): number {
@@jalon@@}

/** Journal de la mise à jour en cours : journal + fil + garde-fou. Corps VERBATIM
 *  déplacé de l'orchestrateur (P4-k) ; LA sonde vient de useVerificationMaj (B-6). */
function useJournalMaj(prodeMajCheck: (silencieux?: boolean) => void) {
@@journal@@  return {
    updating,
    updateError,
    majDone,
    majActif,
    majReconnect,
    majStale,
    majAttendGitHub,
    majFinA,
    fil,
    jalonCourant,
    updateNow,
    ageLigne,
    ageJournal,
  };
}

/** Synchro pendant le rendu du prop updateAvailable (pattern officiel React). */
function useSynchroUpdateDispo(
  updateAvailable: string | null,
  majActif: boolean,
  majDone: null | "ok" | "erreur",
  setMajEtat: Setter<"inconnu" | "ajour" | "disponible" | "erreur">,
  setMajVerifieAt: Setter<string | null>
) {
@@synchro@@}

"""

# ── SystemSection : corps vidé, trois hooks déstructurés sous les mêmes noms ──
CORPS_SYSTEM = """}: SystemSectionProps) {
  const { majEtat, setMajEtat, majMotif, setMajVerifieAt, majVerifieLabel, prodeMajCheck } =
    useVerificationMaj();
  const {
    updating,
    updateError,
    majDone,
    majActif,
    majReconnect,
    majStale,
    majAttendGitHub,
    majFinA,
    fil,
    jalonCourant,
    updateNow,
    ageLigne,
    ageJournal,
  } = useJournalMaj(prodeMajCheck);
  useSynchroUpdateDispo(updateAvailable, majActif, majDone, setMajEtat, setMajVerifieAt);

  return (
"""
CORPS_VIDE = "}: SystemSectionProps) {\n\n\n  return (\n"

# ── Bandeau « Découpage en feuilles » (vague 7) : note P4-k ajoutée après lui ──
ANCRE_BANDEAU = "// est enveloppée dans un fragment — aucun nœud DOM ajouté.\n"
NOTE_P4K = """//
// P4-k (audit CRAP 2026-11, 03/12) : l'état et les effets de l'orchestrateur
// vivent dans trois hooks appelés par SystemSection dans le même ordre —
// useVerificationMaj (disponibilité + LA sonde), useJournalMaj (journal, fil,
// garde-fou), useSynchroUpdateDispo (synchro du prop pendant le rendu) — corps
// VERBATIM ; les callbacks lourds partent en feuilles de fonction (deps
// déstructurés sous le même nom). Mêmes props pour SystemEnteteApp /
// SystemFilApp, DOM inchangé.
"""

# ── Wrappers (les commentaires qui précèdent restent au site d'appel) ──────────
W_LABEL = "  const majVerifieLabel = useMemo(() => libelleVerification(majVerifieAt), [majVerifieAt]);\n"
W_SONDE = """  const prodeMajCheck = useCallback(
    (silencieux = false) =>
      sondeMajCheck({ setMajEtat, setMajMotif, setMajVerifieAt }, silencieux),
    []
  );
"""
W_APPLIQUE = """  const appliqueJournal = useCallback(
    (text: string, mtimeMs?: number) =>
      appliquerJournal(
        { majLastChangeRef, setMajStale, setMajReconnect, setMajLog, setMajLogAt, setMajDone, setMajFinA },
        text,
        mtimeMs
      ),
    []
  );
"""
W_FETCH = "  const majFetch = useCallback(() => lireJournalMaj(appliqueJournal), [appliqueJournal]);\n"
W_DEMANDE = """  const updateNow = () =>
    demanderMaj({ updating, majActif, setUpdating, setUpdateError, setMajDone, majFetch });
"""
W_RELAIS = "  useEffect(() => brancherRelaisJournal({ majFetch, appliqueJournal, setMajReconnect }), [majFetch, appliqueJournal]);\n"
W_SILENCE = "    const timer = setInterval(() => sondeSilence({ majAttendGitHub, majLastChangeRef, setMajStale }), 5_000);\n"
W_REPRISE = "  useEffect(() => reprendreJournal(appliqueJournal), [appliqueJournal]);\n"
W_JALON = "  const jalonCourant = useMemo(() => jalonDuFil(fil, majDone), [fil, majDone]);\n"


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main (contrairement aux corps) —
    # un reste de saisie (« *** », « ... ») doit avorter AVANT toute écriture.
    gabarits = {"FEUILLES": FEUILLES, "CORPS_SYSTEM": CORPS_SYSTEM, "NOTE_P4K": NOTE_P4K,
                "W_LABEL": W_LABEL, "W_SONDE": W_SONDE, "W_APPLIQUE": W_APPLIQUE,
                "W_FETCH": W_FETCH, "W_DEMANDE": W_DEMANDE, "W_RELAIS": W_RELAIS,
                "W_SILENCE": W_SILENCE, "W_REPRISE": W_REPRISE, "W_JALON": W_JALON}
    for nom_gab, gabarit in gabarits.items():
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    corps = {}

    # 1. Trois plages coupées du HEAD (ordres : SYNC d'abord, dans R2).
    fin_r1 = "  useEffect(() => {\n    prodeMajCheck();\n  }, [prodeMajCheck]);\n"
    if txt.count(fin_r1) != 1:
        _echec(f"effet de montage : {txt.count(fin_r1)} occurrence(s)")
    d1 = debut_ligne(txt, "État de vérification (à jour / disponible / erreur)")
    f1 = txt.index(fin_r1) + len(fin_r1)
    r1 = couper(txt, "R1", d1, f1 - len(fin_r1), fin_r1, 59)
    txt = txt[:d1] + txt[f1:]

    d2 = debut_ligne(txt, "La mise à jour en cours : journal + fil + garde-fou")
    fin_r2 = "  const ageJournal = majLogAt > 0 ? Math.max(1, Math.round((tick - majLogAt) / 1000)) : null;\n"
    if txt.count(fin_r2) != 1:
        _echec(f"ageJournal : {txt.count(fin_r2)} occurrence(s)")
    f2 = txt.index(fin_r2) + len(fin_r2)
    r2 = couper(txt, "R2", d2, f2 - len(fin_r2), fin_r2, 183)
    txt = txt[:d2] + txt[f2:]

    debut_sync = "  // Synchro pendant le rendu (pattern officiel React — le prop peut\n"
    fin_sync = '      setMajEtat((e) => (e === "disponible" ? "ajour" : e));\n    }\n  }\n'
    if r2.count(debut_sync) != 1 or r2.count(fin_sync) != 1:
        _echec("SYNC : ancres non uniques dans R2")
    ds = r2.index(debut_sync)
    fs = r2.index(fin_sync) + len(fin_sync)
    synchro = couper(r2, "SYNC", ds, fs - len(fin_sync), fin_sync, 16)
    r2 = r2[:ds] + r2[fs:]

    # 2. Feuilles DANS R1 (disponibilité).
    r1, corps["libelle"] = extraire(r1, "majVerifieLabel", "  const majVerifieLabel = useMemo(() => {\n",
                                    "  }, [majVerifieAt]);\n", 8, W_LABEL)
    r1, corps["sonde"] = extraire(r1, "prodeMajCheck",
                                  "  const prodeMajCheck = useCallback((silencieux = false) => {\n",
                                  "  }, []);\n", 23, W_SONDE)

    # 3. Feuilles DANS R2 (journal).
    r2, corps["applique"] = extraire(r2, "appliqueJournal",
                                     "  const appliqueJournal = useCallback((text: string, mtimeMs?: number) => {\n",
                                     "  }, []);\n", 13, W_APPLIQUE)
    r2, corps["fetch"] = extraire(r2, "majFetch", "  const majFetch = useCallback(() => {\n",
                                  "  }, [appliqueJournal]);\n", 7, W_FETCH)
    r2, corps["demande"] = extraire(r2, "updateNow", "  const updateNow = () => {\n",
                                    "  };\n", 24, W_DEMANDE)
    r2, corps["relais"] = extraire(r2, "relais", "  useEffect(() => {\n",
                                   "  }, [majFetch, appliqueJournal]);\n", 17, W_RELAIS,
                                   repere="  useEffect(() => {\n    const socket = getSocket();\n")
    r2, corps["silence"] = extraire(r2, "garde-fou", "    const timer = setInterval(() => {\n",
                                    "    }, 5_000);\n", 2, W_SILENCE)
    r2, corps["reprise"] = extraire(r2, "reprise", "  useEffect(() => {\n",
                                    "  }, [appliqueJournal]);\n", 10, W_REPRISE,
                                    repere="  useEffect(() => {\n    getSocket().emit(\n")
    r2, corps["jalon"] = extraire(r2, "jalonCourant", "  const jalonCourant = useMemo(() => {\n",
                                  "  }, [fil, majDone]);\n", 4, W_JALON)
    corps["verif"], corps["journal"], corps["synchro"] = r1, r2, synchro

    # 4. Gabarits substitués, insérés avant SystemSection.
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

    # 5. Corps de SystemSection vidé -> trois hooks.
    if txt.count(CORPS_VIDE) != 1:
        _echec(f"corps vidé : {txt.count(CORPS_VIDE)} occurrence(s)")
    txt = txt.replace(CORPS_VIDE, CORPS_SYSTEM)

    # 6. Bandeau : note P4-k.
    if txt.count(ANCRE_BANDEAU) != 1:
        _echec(f"bandeau : {txt.count(ANCRE_BANDEAU)} occurrence(s)")
    txt = txt.replace(ANCRE_BANDEAU, ANCRE_BANDEAU + NOTE_P4K)

    ancre = "export function SystemSection({\n"
    if txt.count(ancre) != 1:
        _echec(f"ancre SystemSection : {txt.count(ancre)} occurrence(s)")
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
        i = transforme.index("export function SystemSection(")
        print(transforme[i:])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
