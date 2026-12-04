"""P5-k — les deux flux de pilotage par site sortent en feuilles :
runZai (34) et runAiStudio (48), webchat/flows.ts.

Ces deux fonctions NE SONT PAS des fabriques d'objet litteral : le gabarit
P5-d/P5-h (membres par equilibre d'accolades) ne s'applique pas. On reprend le
patron P5-c : tranches par INDICES 1-based relues une a une (premiere ligne,
derniere ligne, ligne d'APRES) avant toute ecriture, corps copies tel quel.

Chaque phase (A/B/C/D/E des annexes A et B) devient une feuille de module
`async function xxx(ctx: FlowCtx)` qui recoit le contexte et le DESTRUCTURE
sous les memes noms (`page`, `fiche`) — le corps reste verbatim. Les
commentaires de phase qui precedent un bloc partent avec lui.

runZai : envoyerConsigneZai, attendreGenerationZai (rend producedFiles),
recupererFichiersZai, lireTexteZai.
runAiStudio : ouvrirDiscussionNeuveAiStudio, choisirModeleAiStudio,
envoyerConsigneAiStudio, attendreGenerationAiStudio, lireTexteAiStudio.

Usage : python docs/crap-2026-11/scripts/p5k_webchat_flows_feuilles.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "webchat" / "flows.ts"

# (debut, fin, premiere, derniere, apres) — indices 1-based INCLUS, fichier HEAD
ZAI_TRANCHES = {
    "envoi": (141, 171,
              "  // B. Taper et envoyer — vérifier le vidage du compositeur (≤ 12 essais).",
              "  }", ""),
    "generation": (173, 217,
                   "  // C. Savoir où en est la génération — un état, pas une durée. La FORME de",
                   "  }", ""),
    "fichiers": (221, 272,
                 '    ctx.onStep("Récupération des fichiers produits (crochet fetch dans la page)");',
                 "    return { url: String(url ?? fiche.url_accueil), files };", "  }"),
    "texte": (275, 281,
              '  ctx.onStep("Lecture du texte de réponse");',
              "  return { url: String(url ?? fiche.url_accueil), text };", "}"),
}

AI_TRANCHES = {
    "ouverture": (345, 380,
                  "  ctx.onStep(\"Discussion neuve : about:blank, puis l'accueil, puis 0 tour\");",
                  "  }", ""),
    "modele": (382, 483,
               "  // B. Choisir le modèle demandé — vérifier le sous-titre après le clic.",
               "  }", ""),
    "envoi": (485, 517,
              "  // C. Taper et envoyer — double vérification (textarea vidé + 30 premiers",
              "  }", ""),
    "generation": (519, 549,
                   "  // D. Attendre la fin — un état, pas une durée.",
                   "  }", ""),
    "texte": (551, 560,
              "  // E. Extraire le texte.",
              "  return { url: String(url ?? fiche.url_accueil), text };", "}"),
}

# (nom, tranche, retour, destructure, pied, doc) — doc = None quand le corps
# commence deja par son commentaire de phase.
ZAI_FEUILLES = [
    ("envoyerConsigneZai", "envoi", "Promise<void>", "page, fiche", None, None),
    ("attendreGenerationZai", "generation", "Promise<boolean>", "page", "  return producedFiles;", None),
    ("recupererFichiersZai", "fichiers", "Promise<FlowResult>", "page, fiche", None,
     "/** z.ai — D. Récupérer les fichiers produits : crochet fetch dans la page, clic réel sur chaque bouton de téléchargement. */"),
    ("lireTexteZai", "texte", "Promise<FlowResult>", "page, fiche", None,
     "/** z.ai — E. Lire le texte de réponse ; échec franc si vide. */"),
]

AI_FEUILLES = [
    ("ouvrirDiscussionNeuveAiStudio", "ouverture", "Promise<void>", "page, fiche", None,
     "/** AI Studio — A. Discussion neuve : about:blank, accueil, bandeau de consentement, 0 tour (rechargement sans cache sinon). */"),
    ("choisirModeleAiStudio", "modele", "Promise<void>", "page, fiche", None, None),
    ("envoyerConsigneAiStudio", "envoi", "Promise<void>", "page, fiche", None, None),
    ("attendreGenerationAiStudio", "generation", "Promise<void>", "page", None, None),
    ("lireTexteAiStudio", "texte", "Promise<FlowResult>", "page, fiche", None, None),
]


def tranche(ls: list[str], spec: tuple) -> list[str]:
    debut, fin, premiere, derniere, apres = spec
    if ls[debut - 1] != premiere:
        raise SystemExit(f"ligne {debut} : {ls[debut - 1]!r} au lieu de {premiere!r}")
    if ls[fin - 1] != derniere:
        raise SystemExit(f"ligne {fin} : {ls[fin - 1]!r} au lieu de {derniere!r}")
    if ls[fin] != apres:
        raise SystemExit(f"ligne {fin + 1} : {ls[fin]!r} au lieu de {apres!r}")
    return ls[debut - 1:fin]


def feuille(nom: str, corps: list[str], retour: str, destructure: str, pied, doc) -> list[str]:
    lignes: list[str] = []
    if doc:
        lignes.append(doc)
    lignes.append(f"async function {nom}(ctx: FlowCtx): {retour} {{")
    lignes.append(f"  const {{ {destructure} }} = ctx;")
    lignes.extend(corps)
    if pied:
        lignes.append(pied)
    lignes.append("}")
    return lignes


def transformer(ls: list[str]) -> list[str]:
    # Bornes des deux orchestrateurs, relues AVANT toute ecriture
    if ls[135] != "export async function runZai(ctx: FlowCtx): Promise<FlowResult> {":
        raise SystemExit(f"ligne 136 : {ls[135]!r}")
    if ls[136] != "  const { page, fiche } = ctx;":
        raise SystemExit(f"ligne 137 : {ls[136]!r}")
    if ls[137] != '  ctx.onStep("Attente du compositeur (accueil = nouvelle tâche — jamais « New Chat »)");':
        raise SystemExit(f"ligne 138 : {ls[137]!r}")
    if ls[138] != '  await waitFor(ctx, `!!(${fiche.compositeur_pret})`, "compositeur z.ai prêt", 40_000);':
        raise SystemExit(f"ligne 139 : {ls[138]!r}")
    if ls[139] != "" or ls[170] != "  }" or ls[171] != "" or ls[272] != "  }":
        raise SystemExit("bornes runZai (l. 140/171/172/273) inattendues")
    if ls[218] != "  // D/E. Récupérer ce que le site a produit : ses fichiers, sinon son texte.":
        raise SystemExit(f"ligne 219 : {ls[218]!r}")
    if ls[219] != "  if (producedFiles) {":
        raise SystemExit(f"ligne 220 : {ls[219]!r}")
    if ls[281] != "}" or ls[282] != "":
        raise SystemExit("bornes runZai (l. 282/283) inattendues")
    if ls[342] != "export async function runAiStudio(ctx: FlowCtx): Promise<FlowResult> {":
        raise SystemExit(f"ligne 343 : {ls[342]!r}")
    if ls[343] != "  const { page, fiche } = ctx;" or ls[344] != ZAI_AI_PREMIERE:
        raise SystemExit(f"lignes 344-345 : {ls[343]!r} / {ls[344]!r}")
    if ls[560] != "}" or ls[561] != "":
        raise SystemExit("bornes runAiStudio (l. 561/562) inattendues")

    zai = [feuille(n, tranche(ls, ZAI_TRANCHES[t]), r, d, p, doc) for n, t, r, d, p, doc in ZAI_FEUILLES]
    ai = [feuille(n, tranche(ls, AI_TRANCHES[t]), r, d, p, doc) for n, t, r, d, p, doc in AI_FEUILLES]

    run_zai = (
        [ls[135], "  const { fiche } = ctx;", ls[137], ls[138],
         "", "  await envoyerConsigneZai(ctx);",
         "", "  const producedFiles = await attendreGenerationZai(ctx);",
         "", ls[218], "  if (producedFiles) return recupererFichiersZai(ctx);",
         "", "  return lireTexteZai(ctx);", ls[281]]
    )
    run_ai = (
        [ls[342],
         "  await ouvrirDiscussionNeuveAiStudio(ctx);",
         "", "  await choisirModeleAiStudio(ctx);",
         "", "  await envoyerConsigneAiStudio(ctx);",
         "", "  await attendreGenerationAiStudio(ctx);",
         "", "  return lireTexteAiStudio(ctx);", ls[560]]
    )

    def lier(feuilles):
        out: list[str] = []
        for i, f in enumerate(feuilles):
            if i:
                out.append("")
            out.extend(f)
        return out

    sortie = (
        ls[:135]                 # 1-135 : jusqu'au bout des ZAI_*_EXPR (ligne vide comprise)
        + lier(zai) + [""]
        + run_zai
        + ls[282:342]            # 283-342 : vide, section AI Studio, AI_*_EXPR, aiExtractExpr, vide
        + lier(ai) + [""]
        + run_ai
        + ls[561:]               # 562-fin : vide, section gemini
    )
    return sortie


ZAI_AI_PREMIERE = AI_TRANCHES["ouverture"][2]


def decouper(txt: str) -> str:
    txt = txt.replace("\r\n", "\n")
    if "\r" in txt:
        raise SystemExit("CR isole detecte")
    ls = txt.split("\n")
    if len(ls) != 573:
        raise SystemExit(f"{len(ls)} lignes, 573 attendues (HEAD)")
    sortie = "\n".join(transformer(ls))

    for nom, *_ in ZAI_FEUILLES + AI_FEUILLES:
        if txt.count(f"function {nom}(") != 0:
            raise SystemExit(f"nom de feuille deja present dans HEAD : {nom}")
        if sortie.count(f"async function {nom}(ctx: FlowCtx)") != 1:
            raise SystemExit(f"feuille absente ou dupliquee : {nom}")
    for fab in ("export async function runZai(", "export async function runAiStudio(", "export async function runGeminiApp("):
        if sortie.count(fab) != 1:
            raise SystemExit(f"orchestrateur duplique ou absent : {fab}")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        lignes = apres.split("\r\n")
        print(f"{len(lignes)} lignes (HEAD 573)")
        for i, l in enumerate(lignes, 1):
            if l.startswith(("async function", "export async function")) or l.startswith("  await ") or l.startswith("  return lire") or l.startswith("  if (producedFiles)") or l.startswith("  const { fiche }") or l.startswith("  const { page") or l.startswith("  return producedFiles"):
                print(f"{i:4d} {l[:110]!r}")
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
