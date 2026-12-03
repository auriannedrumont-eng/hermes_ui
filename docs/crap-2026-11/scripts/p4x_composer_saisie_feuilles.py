"""P4-x (03/12) — ComposerSaisie (components/chat/composer.tsx, CC 38) : 8
feuilles (2 fonctions de gestion d'événement, 1 fonction pure, 5 composants),
corps VERBATIM découpés du HEAD 62335e3 (aucun renommage de corps).

ComposerSaisie garde sa signature, ses props et sa coquille (le div de la
rangée + 5 appels) :
  texteInvite      — le libellé du placeholder selon la dictée ;
  toucheSaisie     — le clavier du textarea (menu slash, Entrée = envoi) ;
  collerFichiers   — le collage de fichiers ;
  ChampFichier     — l'input fichier caché + son onChange ;
  BoutonJoindre    — le trombone (désactivé au plafond de pièces jointes) ;
  ChampTexte       — le textarea (les trois gestionnaires deviennent des appels) ;
  BoutonDictee     — le micro : repos, écoute (pastille), transcription ;
  BoutonEnvoi      — stop / pièces jointes en cours / envoyer.

Usage : python p4x_composer_saisie_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/composer.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4x-dry-run.diff")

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


FEUILLES = '''// ── Sous-feuilles de ComposerSaisie (audit CRAP 2026-11, P4-x) : corps VERBATIM
// découpés du HEAD ; les trois gestionnaires du textarea deviennent des appels,
// les événements sont typés explicitement (convention ReactDragEvent du fichier).

/** Libellé du champ selon l'état de la dictée. */
function texteInvite(dictation: ReturnType<typeof useDictation>): string {
  return (
@@placeholder@@  );
}

interface ToucheSaisieDeps {
  showSlash: boolean;
  slashMatches: PromptTemplate[];
  slashIndex: number;
  setSlashIndex: Dispatch<SetStateAction<number>>;
  applyPrompt: (tpl: PromptTemplate) => void;
  setSlashDismissed: Dispatch<SetStateAction<boolean>>;
  submit: () => void;
}

/** Clavier du textarea : navigation du menu slash, Entrée = envoi (sauf composition). */
function toucheSaisie(
  e: ReactKeyboardEvent<HTMLTextAreaElement>,
  deps: ToucheSaisieDeps
): void {
  const { showSlash, slashMatches, slashIndex, setSlashIndex, applyPrompt, setSlashDismissed, submit } = deps;
@@touche@@}

/** Collage : des fichiers dans le presse-papiers rejoignent les pièces jointes. */
function collerFichiers(
  e: ReactClipboardEvent<HTMLTextAreaElement>,
  addFiles: ReturnType<typeof useComposerAttachments>["addFiles"]
): void {
@@coller@@}

interface ChampFichierProps {
  fileInputRef: RefObject<HTMLInputElement | null>;
  addFiles: ReturnType<typeof useComposerAttachments>["addFiles"];
}

/** Input fichier caché (le trombone l'ouvre). */
function ChampFichier({ fileInputRef, addFiles }: ChampFichierProps) {
  return (
@@fichier@@  );
}

interface BoutonJoindreProps {
  fileInputRef: RefObject<HTMLInputElement | null>;
  disabled: boolean;
  pending: PendingAttachment[];
}

/** Trombone : ouvre le sélecteur de fichiers, désactivé au plafond. */
function BoutonJoindre({ fileInputRef, disabled, pending }: BoutonJoindreProps) {
  return (
@@joindre@@  );
}

interface ChampTexteProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  addFiles: ReturnType<typeof useComposerAttachments>["addFiles"];
  disabled: boolean;
  value: string;
  setSlashDismissed: Dispatch<SetStateAction<boolean>>;
  setValue: Dispatch<SetStateAction<string>>;
  showSlash: boolean;
  slashMatches: PromptTemplate[];
  slashIndex: number;
  setSlashIndex: Dispatch<SetStateAction<number>>;
  applyPrompt: (tpl: PromptTemplate) => void;
  dictation: ReturnType<typeof useDictation>;
  submit: () => void;
}

/** Le champ de saisie lui-même (une ligne, hauteur libre jusqu'à 200 px). */
function ChampTexte({
  textareaRef,
  addFiles,
  disabled,
  value,
  setSlashDismissed,
  setValue,
  showSlash,
  slashMatches,
  slashIndex,
  setSlashIndex,
  applyPrompt,
  dictation,
  submit,
}: ChampTexteProps) {
  return (
@@texte@@  );
}

interface BoutonDicteeProps {
  dictation: ReturnType<typeof useDictation>;
  disabled: boolean;
}

/** Micro : repos, écoute (pastille), transcription en cours. */
function BoutonDictee({ dictation, disabled }: BoutonDicteeProps) {
  return (
    <>
@@dictee@@    </>
  );
}

interface BoutonEnvoiProps {
  isBusy: boolean;
  uploading: boolean;
  hasBlocking: boolean;
  onStop: () => void;
  submit: () => void;
  canSend: boolean;
}

/** À droite : arrêter la génération, pièces jointes en cours, ou envoyer. */
function BoutonEnvoi({ isBusy, uploading, hasBlocking, onStop, submit, canSend }: BoutonEnvoiProps) {
  return (
    <>
@@envoi@@    </>
  );
}

'''

# (nom, a, b, première ligne attendue, dernière ligne attendue) — 1-based inclus.
TRANCHES = [
    ("placeholder", 340, 344, "              dictation.recording", '                  : "Envoyer un message à Hermes… (/ pour les commandes)"'),
    ("touche", 310, 330, '              if (showSlash && (e.key === "ArrowDown" || e.key === "ArrowUp")) {', "              }"),
    ("coller", 333, 337, "              const files = Array.from(e.clipboardData?.files ?? []);", "              }"),
    ("fichier", 279, 290, "          <input", "          />"),
    ("joindre", 291, 301, "          <Button", "          </Button>"),
    ("dictee", 351, 381, "          {dictation.supported ? (", "          ) : null}"),
    ("envoi", 382, 413, "          {isBusy ? (", "          )}"),
]

# Texte du textarea : 302-308 (ouverture + onChange), les trois appels, 346-350.
TEXTE_HAUT = (302, 308, "          <textarea", "            }}")
TEXTE_BAS = (346, 350, '            aria-label="Message pour Hermes"', "          />")
APPELS_TEXTE = """            onKeyDown={(e) => toucheSaisie(e, { showSlash, slashMatches, slashIndex, setSlashIndex, applyPrompt, setSlashDismissed, submit })}
            onPaste={(e) => collerFichiers(e, addFiles)}
            placeholder={texteInvite(dictation)}
"""

REMPLACEMENTS = [
    (382, 413, """          <BoutonEnvoi
            isBusy={isBusy}
            uploading={uploading}
            hasBlocking={hasBlocking}
            onStop={onStop}
            submit={submit}
            canSend={canSend}
          />
"""),
    (351, 381, "          <BoutonDictee dictation={dictation} disabled={disabled} />\n"),
    (302, 350, """          <ChampTexte
            textareaRef={textareaRef}
            addFiles={addFiles}
            disabled={disabled}
            value={value}
            setSlashDismissed={setSlashDismissed}
            setValue={setValue}
            showSlash={showSlash}
            slashMatches={slashMatches}
            slashIndex={slashIndex}
            setSlashIndex={setSlashIndex}
            applyPrompt={applyPrompt}
            dictation={dictation}
            submit={submit}
          />
"""),
    (291, 301, "          <BoutonJoindre fileInputRef={fileInputRef} disabled={disabled} pending={pending} />\n"),
    (279, 290, "          <ChampFichier fileInputRef={fileInputRef} addFiles={addFiles} />\n"),
]


def tranche(lignes, nom, a, b, debut, fin):
    bloc = lignes[a - 1:b]
    if not bloc or not bloc[0].startswith(debut):
        _echec(f"{nom} : ligne {a} « {(bloc[0] if bloc else '')[:70]} » au lieu de « {debut[:70]} »")
    if bloc[-1].rstrip() != fin.rstrip():
        _echec(f"{nom} : ligne {b} « {bloc[-1][:70]} » au lieu de « {fin[:70]} »")
    return list(bloc)


def transformer(txt: str) -> str:
    if "***" in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« *** »)")
    if "..." in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« ... »)")
    lignes = txt.split("\n")
    if len(lignes) != 1122 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 1121 attendues (HEAD 62335e3)")

    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = tranche(lignes, nom, a, b, debut, fin)

    # Le textarea : en-tête verbatim (302-308), les trois appels, pied verbatim (346-350).
    a, b, debut, fin = TEXTE_HAUT
    haut = tranche(lignes, "texte_haut", a, b, debut, fin)
    a, b, debut, fin = TEXTE_BAS
    bas = tranche(lignes, "texte_bas", a, b, debut, fin)
    corps["texte"] = haut + APPELS_TEXTE.split("\n")[:-1] + bas

    for a, b, texte in sorted(REMPLACEMENTS, reverse=True):
        lignes[a - 1:b] = texte.split("\n")[:-1]

    sortie = "\n".join(lignes)
    for garde in ("onKeyDown={(e) => {", "onPaste={(e) => {", "<textarea", "dictation.supported ?"):
        if garde in sortie and sortie.index(garde) > sortie.index("function ComposerSaisie("):
            # les gardes vivent désormais dans les feuilles, pas dans l'orchestrateur
            fin_orch = sortie.index("function ComposerBarre(")
            if sortie.index(garde) < fin_orch:
                _echec(f"orchestrateur : « {garde} » encore présent dans ComposerSaisie")
    if sortie.count("<ChampTexte") != 1 or sortie.count("<BoutonEnvoi") != 1:
        _echec("appels de feuilles manquants")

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

    impot = '''  type Dispatch,
  type DragEvent as ReactDragEvent,'''
    if sortie.count(impot) != 1:
        _echec(f"import react : {sortie.count(impot)} occurrence(s)")
    sortie = sortie.replace(impot, '''  type ClipboardEvent as ReactClipboardEvent,
  type Dispatch,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,''')

    ancre = "function ComposerSaisie("
    if sortie.count(ancre) != 1:
        _echec("signature ComposerSaisie : introuvable ou multiple")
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
