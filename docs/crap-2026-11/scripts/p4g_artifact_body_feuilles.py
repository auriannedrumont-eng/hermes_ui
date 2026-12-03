"""P4-g (03/12) — ArtifactBody (components/chat/artifact-panel.tsx, CC 78) :
un hook + quatre composants feuille + huit feuilles d'expression + la chaîne
de sélection, corps VERBATIM découpés du HEAD (aucun renommage) ; les
commentaires internes partent avec leurs corps, ceux qui PRÉCÈDENT un bloc
restent au site d'appel.

Hook : usePrevSource(diff, versions, artifact) — la ligne useState de
prevSource, le useMemo prevArtifact et l'effet de chargement, tous verbatim ;
rend [prevSource, setPrevSource] (le reset du corps appelle toujours le setter).

Composants feuille (JSX) : ArtifactLiveBody · ArtifactErrorBody ·
BandeauSource · ToggleVues · BarreOutils — props du même nom que les variables
du corps. Les deux premiers et BarreOutils réémettent l'ouvrant avalé par
l'ancre (le <div> racine) ; BandeauSource et ToggleVues rendent la const
verbatim (`return retryBanner;` / `return toggle;`). Le `{toggle}` de la barre
devient <ToggleVues … />.

Corps par type : la chaîne `let body = null; if (kind === "html") { body = … }
else if … else { // code … }` reste verbatim dans corpsSelonType (les lignes
de colle et les commentaires de branche), chaque EXPRESSION part dans une
feuille (corpsHtml · corpsSvg · corpsImage · corpsPdf · corpsMarkdown ·
corpsCsv · corpsJson · corpsCode) — l'expression est découpée telle quelle, seul
le `;` de fin d'instruction est retiré par le script (il devient `return …;`).

Incident de séance : la première écriture donnait à corpsImage/corpsPdf une
signature en objet (déstructurée) alors que la chaîne les appelle avec
l'artefact seul — tsc front l'a pris (TS2345 ×2) ; fichier remis à HEAD,
signatures en paramètre direct.

Usage : python p4g_artifact_body_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/chat/artifact-panel.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4g-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = """// ── Feuilles d'ArtifactBody (audit CRAP 2026-11, P4-g) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes partent avec
// leurs corps. Setters React et valeurs lues passés en deps explicites sous
// le MÊME NOM (déstructurés en tête de feuille : le corps reste verbatim).

/** Version précédente et son source : chargée quand le diff est activé. */
function usePrevSource(diff: boolean, versions: Artifact[], artifact: Artifact) {
@@etat_prev@@
@@prev@@
  return [prevSource, setPrevSource] as const;
}

// ── Un rendu par type : une feuille par expression, la chaîne dans corpsSelonType ──

/** HTML : aperçu interactif (iframe /view) ou miniature, sinon code. */
function corpsHtml(deps: {
  artifact: Artifact;
  mode: ViewMode;
  htmlInteractive: boolean;
  source: string | null;
  wrap: boolean;
}): React.ReactNode {
  const { artifact, mode, htmlInteractive, source, wrap } = deps;
  return (
@@corps_html@@
  );
}

/** SVG : image ou code. */
function corpsSvg(deps: {
  artifact: Artifact;
  mode: ViewMode;
  source: string | null;
  wrap: boolean;
}): React.ReactNode {
  const { artifact, mode, source, wrap } = deps;
  return (
@@corps_svg@@
  );
}

/** Image : l'image elle-même. */
function corpsImage(artifact: Artifact): React.ReactNode {
  return @@corps_image@@;
}

/** PDF : visionneuse intégrée. */
function corpsPdf(artifact: Artifact): React.ReactNode {
  return @@corps_pdf@@;
}

/** Markdown : diff, rendu ou code. */
function corpsMarkdown(deps: {
  mode: ViewMode;
  source: string | null;
  wrap: boolean;
  diff: boolean;
  prevSource: string | null;
}): React.ReactNode {
  const { mode, source, wrap, diff, prevSource } = deps;
  return (
@@corps_markdown@@
  );
}

/** CSV : tableau ou texte. */
function corpsCsv(deps: { mode: ViewMode; source: string | null; wrap: boolean }): React.ReactNode {
  const { mode, source, wrap } = deps;
  return (
@@corps_csv@@
  );
}

/** JSON : vue arborescente ou texte. */
function corpsJson(deps: { mode: ViewMode; source: string | null; wrap: boolean }): React.ReactNode {
  const { mode, source, wrap } = deps;
  return (
@@corps_json@@
  );
}

/** Code (défaut) : diff ou code colorié. */
function corpsCode(deps: {
  artifact: Artifact;
  source: string | null;
  wrap: boolean;
  diff: boolean;
  prevSource: string | null;
}): React.ReactNode {
  const { artifact, source, wrap, diff, prevSource } = deps;
  return @@corps_code@@;
}

/** Le corps selon le type : la chaîne if / else if d'origine, chaque expression en feuille. */
function corpsSelonType(deps: {
  artifact: Artifact;
  mode: ViewMode;
  htmlInteractive: boolean;
  source: string | null;
  wrap: boolean;
  diff: boolean;
  prevSource: string | null;
}): React.ReactNode {
  const { artifact, mode, htmlInteractive, source, wrap, diff, prevSource } = deps;
@@chaine@@
  return body;
}

"""

JSX_LEAVES = """// ── Blocs JSX d'ArtifactBody en composants feuille (P4-g) : props du même
// nom que les variables du corps, corps VERBATIM — le DOM rendu est identique.

/** Génération / rendu en cours : bandeau d'état, source brut ou squelette. */
function ArtifactLiveBody(props: { artifact: Artifact; streamingContent?: string }) {
  const { artifact, streamingContent } = props;
  return (
@@live@@
  );
}

/** Rendu échoué : message d'erreur et relance (HTML). */
function ArtifactErrorBody(props: { artifact: Artifact; onRetry: (id: string) => void }) {
  const { artifact, onRetry } = props;
  return (
@@error@@
  );
}

/** Bandeau d'échec de chargement du source, avec relance. */
function BandeauSource(props: {
  sourceError?: boolean;
  isLive: boolean;
  source: string | null;
  onRetrySource?: () => void;
}) {
  const { sourceError, isLive, source, onRetrySource } = props;
@@bandeau@@
  return retryBanner;
}

/** Bascule Aperçu / Code, et Interactif / Miniature pour le HTML. */
function ToggleVues(props: {
  artifact: Artifact;
  mode: ViewMode;
  setMode: Dispatch<SetStateAction<ViewMode>>;
  htmlInteractive: boolean;
  setHtmlInteractive: Dispatch<SetStateAction<boolean>>;
}) {
  const { artifact, mode, setMode, htmlInteractive, setHtmlInteractive } = props;
@@has_toggle@@
@@toggle@@
  return toggle;
}

/** Barre d'outils du corps prêt : vues, retour à la ligne, diff, PDF. */
function BarreOutils(props: {
  artifact: Artifact;
  mode: ViewMode;
  setMode: Dispatch<SetStateAction<ViewMode>>;
  htmlInteractive: boolean;
  setHtmlInteractive: Dispatch<SetStateAction<boolean>>;
  wrap: boolean;
  setWrap: Dispatch<SetStateAction<boolean>>;
  canDiff: boolean;
  diff: boolean;
  setDiff: Dispatch<SetStateAction<boolean>>;
}) {
  const {
    artifact,
    mode,
    setMode,
    htmlInteractive,
    setHtmlInteractive,
    wrap,
    setWrap,
    canDiff,
    diff,
    setDiff,
  } = props;
  return (
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-border/60 px-3 py-2">
@@barre@@
  );
}

"""

# ── 1. L'état prevSource : ligne verbatim, remplacée par l'appel du hook.
ETAT_PREV = "  const [prevSource, setPrevSource] = useState<string | null>(null);\n"
APPEL_PREV = "  const [prevSource, setPrevSource] = usePrevSource(diff, versions, artifact);\n"

# ── 2. hasPreviewToggle : part dans ToggleVues.
HAS_TOGGLE_DEBUT = "  const hasPreviewToggle =\n"
HAS_TOGGLE_FIN = "  const isLive = "

# ── 3. useMemo prevArtifact + effet : partent dans usePrevSource.
PREV_DEBUT = "  const prevArtifact = useMemo(\n"
PREV_FIN = "  // ── Génération / rendu en cours ────────────────────────────────────\n"

# ── 4-5. Retours anticipés : le JSX part en composant, le `if … return ( ); }` reste.
LIVE_DEBUT = "  if (isLive) {\n    return (\n"
LIVE_NOUVEAU = (
    "      <ArtifactLiveBody\n"
    "        artifact={artifact}\n"
    "        streamingContent={streamingContent}\n"
    "      />\n"
)
ERROR_DEBUT = '  if (artifact.status === "error") {\n    return (\n'
ERROR_NOUVEAU = "      <ArtifactErrorBody artifact={artifact} onRetry={onRetry} />\n"
RETOUR_FIN = "    );\n  }\n"

# ── 6-7. Bandeau + bascule : la région part entière, coupée en deux corps.
BANDEAU_DEBUT = "  const sourceFailed = "
BANDEAU_FIN = "  let body: React.ReactNode = null;\n"
TOGGLE_SEP = "\n\n  const toggle = "

# ── 8. Chaîne par type : les expressions partent en feuilles, la colle reste.
#       (nom, glue OUVRANT la branche suivante — la dernière se ferme sur `  }\n` final)
BRANCHES = [
    ("html", "corpsHtml({ artifact, mode, htmlInteractive, source, wrap })"),
    ("svg", "corpsSvg({ artifact, mode, source, wrap })"),
    ("image", "corpsImage(artifact)"),
    ("pdf", "corpsPdf(artifact)"),
    ("markdown", "corpsMarkdown({ mode, source, wrap, diff, prevSource })"),
    ("csv", "corpsCsv({ mode, source, wrap })"),
    ("json", "corpsJson({ mode, source, wrap })"),
    ("code", "corpsCode({ artifact, source, wrap, diff, prevSource })"),
]
GLUE_SUIVANT = [
    '  } else if (artifact.kind === "svg") {\n',
    '  } else if (artifact.kind === "image") {\n',
    '  } else if (artifact.kind === "pdf") {\n',
    '  } else if (artifact.kind === "markdown") {\n',
    '  } else if (artifact.kind === "csv") {\n',
    '  } else if (artifact.kind === "json") {\n',
    "  } else {\n",
]
CHAINE_FIN = '\n  return (\n    <div className="flex min-h-0 flex-1 flex-col">\n'
CHAINE_NOUVEAU = (
    "  const body = corpsSelonType({ artifact, mode, htmlInteractive, source, wrap, diff, prevSource });\n"
)

# ── 9. Retour : bandeau et barre d'outils en composants, {body} et le reste restent.
RETRY_BANNER = "      {retryBanner}\n"
BANDEAU_APPEL = (
    "      <BandeauSource\n"
    "        sourceError={sourceError}\n"
    "        isLive={isLive}\n"
    "        source={source}\n"
    "        onRetrySource={onRetrySource}\n"
    "      />\n"
)
BARRE_DEBUT = '      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-border/60 px-3 py-2">\n'
BARRE_FIN = "      {body}\n"
BARRE_APPEL = (
    "      <BarreOutils\n"
    "        artifact={artifact}\n"
    "        mode={mode}\n"
    "        setMode={setMode}\n"
    "        htmlInteractive={htmlInteractive}\n"
    "        setHtmlInteractive={setHtmlInteractive}\n"
    "        wrap={wrap}\n"
    "        setWrap={setWrap}\n"
    "        canDiff={canDiff}\n"
    "        diff={diff}\n"
    "        setDiff={setDiff}\n"
    "      />\n"
)
TOGGLE_LIGNE = "        {toggle}\n"
TOGGLE_APPEL = (
    "        <ToggleVues\n"
    "          artifact={artifact}\n"
    "          mode={mode}\n"
    "          setMode={setMode}\n"
    "          htmlInteractive={htmlInteractive}\n"
    "          setHtmlInteractive={setHtmlInteractive}\n"
    "        />\n"
)

ANCRE_IMPORT = 'import { useCallback, useEffect, useMemo, useRef, useState } from "react";\n'
IMPORT_NOUVEAU = ANCRE_IMPORT + 'import type { Dispatch, SetStateAction } from "react";\n'
ANCRE_CORPS = "function ArtifactBody({\n"


def couper(txt: str, debut: str, fin: str, nouveau: str, garder_fin: bool = True):
    """[début .. fin) → nouveau (+ fin si garder_fin) ; renvoie le texte ENTRE
    début et fin (fin non comprise)."""
    if txt.count(debut) != 1:
        _echec(f"{debut[:50]!r} : {txt.count(debut)} occurrence(s)")
    i = txt.index(debut)
    j = txt.find(fin, i + len(debut))
    if j < 0:
        _echec(f"{debut[:50]!r} : fin introuvable")
    corps = txt[i + len(debut):j]
    txt = txt[:i] + nouveau + (fin if garder_fin else "") + txt[j + len(fin):]
    return txt, corps


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main (contrairement aux corps) —
    # un reste de saisie (« *** », « ... ») doit avorter AVANT toute écriture.
    gabarits = [FEUILLES, JSX_LEAVES, IMPORT_NOUVEAU, APPEL_PREV, LIVE_NOUVEAU, ERROR_NOUVEAU,
                CHAINE_NOUVEAU, BANDEAU_APPEL, BARRE_APPEL, TOGGLE_APPEL, BARRE_DEBUT]
    gabarits += [f"branche {k}: {a}" for k, a in BRANCHES]
    for gabarit in gabarits:
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"gabarit corrompu (« {motif} ») : {gabarit[:60]!r}")
    corps = {}

    # 1. prevSource : la ligne d'état part dans le hook, l'appel la remplace.
    if txt.count(ETAT_PREV) != 1:
        _echec(f"état prevSource : {txt.count(ETAT_PREV)} occurrence(s)")
    corps["etat_prev"] = ETAT_PREV
    txt = txt.replace(ETAT_PREV, APPEL_PREV)

    # 2. hasPreviewToggle → ToggleVues (la ligne d'ouverture est le début avalé,
    #    réémise dans la feuille).
    txt, has_toggle = couper(txt, HAS_TOGGLE_DEBUT, HAS_TOGGLE_FIN, "")
    corps["has_toggle"] = HAS_TOGGLE_DEBUT + has_toggle

    # 3. useMemo + effet → usePrevSource (la ligne d'ouverture du useMemo est le
    #    début avalé, réémise dans le hook ; le saut de ligne final demeure).
    txt, prev = couper(txt, PREV_DEBUT, PREV_FIN, "\n")
    corps["prev"] = PREV_DEBUT + prev.rstrip("\n") + "\n"

    # 4-5. Retours anticipés.
    txt, corps["live"] = couper(txt, LIVE_DEBUT, RETOUR_FIN, LIVE_DEBUT + LIVE_NOUVEAU)
    txt, corps["error"] = couper(txt, ERROR_DEBUT, RETOUR_FIN, ERROR_DEBUT + ERROR_NOUVEAU)
    for nom in ("live", "error"):
        if not corps[nom].endswith("\n"):
            _echec(f"{nom} : le corps ne finit pas par un saut de ligne")
        corps[nom] = corps[nom][:-1]

    # 6-7. Bandeau + bascule : la région part entière, coupée en deux corps
    #      (le début `const sourceFailed = ` est avalé, réémis dans la feuille).
    txt, region = couper(txt, BANDEAU_DEBUT, BANDEAU_FIN, "")
    region = BANDEAU_DEBUT + region
    if region.count(TOGGLE_SEP) != 1:
        _echec(f"séparateur bascule : {region.count(TOGGLE_SEP)} occurrence(s)")
    k = region.index(TOGGLE_SEP)
    corps["bandeau"] = region[:k]
    # Le séparateur avale `const toggle = ` : réémis en tête du corps de la bascule.
    corps["toggle"] = "  const toggle = " + region[k + len(TOGGLE_SEP):].rstrip("\n")
    if not corps["bandeau"].endswith("  ) : null;") or not corps["toggle"].endswith("  ) : null;"):
        _echec("bandeau/bascule : fin inattendue")
    if not corps["toggle"].startswith("  const toggle = hasPreviewToggle ? ("):
        _echec("bascule : début inattendu")

    # 8. Chaîne par type : les expressions en feuilles, la colle verbatim
    #    (la ligne `let body` est le début avalé, réémise dans la feuille).
    txt, chaine = couper(txt, BANDEAU_FIN, CHAINE_FIN, CHAINE_NOUVEAU)
    if not chaine.startswith('  if (artifact.kind === "html") {\n'):
        _echec("chaîne : ne commence pas par la branche html")
    if not chaine.endswith("  }\n"):
        _echec("chaîne : ne finit pas par `  }`")
    out = ""
    pos = 0
    for n, (nom, appel) in enumerate(BRANCHES):
        j = chaine.find("    body =", pos)
        if j < 0:
            _echec(f"branche {nom} : `body =` introuvable")
        out += chaine[pos:j] + f"    body = {appel};\n"
        k = j + len("    body =")
        if chaine[k] == "\n":
            k += 1
        elif chaine[k] == " ":
            k += 1
        else:
            _echec(f"branche {nom} : après `body =`")
        if n + 1 < len(BRANCHES):
            e = chaine.find(GLUE_SUIVANT[n], k)
            if e < 0:
                _echec(f"branche {nom} : glue suivante introuvable")
        else:
            e = len(chaine) - len("  }\n")
        expr = chaine[k:e].rstrip("\n")
        if not expr.endswith(";"):
            _echec(f"branche {nom} : l'expression ne finit pas par `;`")
        corps[nom] = expr[:-1]
        pos = e
    out += chaine[pos:]
    corps["chaine"] = BANDEAU_FIN + out.rstrip("\n")
    # Les feuilles par type s'appellent corpsXxx : leurs marques portent le préfixe.
    for nom, _ in BRANCHES:
        corps[f"corps_{nom}"] = corps.pop(nom)

    # 9. Retour : bandeau, barre d'outils (la bascule y devient un composant).
    if txt.count(RETRY_BANNER) != 1:
        _echec("{retryBanner} : non unique")
    txt = txt.replace(RETRY_BANNER, BANDEAU_APPEL)
    txt, barre = couper(txt, BARRE_DEBUT, BARRE_FIN, BARRE_APPEL)
    if barre.count(TOGGLE_LIGNE) != 1:
        _echec(f"{{toggle}} dans la barre : {barre.count(TOGGLE_LIGNE)} occurrence(s)")
    barre = barre.replace(TOGGLE_LIGNE, TOGGLE_APPEL).rstrip("\n")
    if not barre.endswith("      </div>"):
        _echec("barre : ne finit pas par </div>")
    corps["barre"] = barre

    # 10. Import des types React manquants.
    if txt.count(ANCRE_IMPORT) != 1:
        _echec("import react : non unique")
    txt = txt.replace(ANCRE_IMPORT, IMPORT_NOUVEAU)

    # 11. Feuilles insérées avant le corps.
    if txt.count(ANCRE_CORPS) != 1:
        _echec("ArtifactBody : non unique")
    feuilles = FEUILLES + JSX_LEAVES
    for nom, valeur in corps.items():
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@" in feuilles:
        _echec("marque non substituée")
    txt = txt.replace(ANCRE_CORPS, feuilles + ANCRE_CORPS)
    return txt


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
        i = transforme.index("function ArtifactBody({")
        j = transforme.index("// ── En-tête partagé")
        print(transforme[i:j])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
