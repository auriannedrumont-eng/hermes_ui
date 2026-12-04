"""P5-f — parseModelOptions (CC 68, gonfle par les `??` et `?:`) sort en six
feuilles : efforts, fenetre de contexte, option d'un modele, ajout dedouble,
listes par fournisseur et liste plate.

Les EXPRESSIONS sont recopiees telles quelles (tranches de lignes verifiees un
par un) ; seule l'enveloppe change (la closure pushModel devient une fonction a
parametres, le `out.push({...})` devient `return {...}`).

Usage : python docs/crap-2026-11/scripts/p5f_parse_model_options.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "hermes-connector.ts"


def remplacer(texte: str, avant: str, apres: str, fois: int = 1) -> str:
    if texte.count(avant) != fois:
        raise SystemExit(f"{avant!r} en {texte.count(avant)} exemplaire(s) au lieu de {fois}")
    return texte.replace(avant, apres)


def decouper(txt: str) -> str:
    txt = txt.replace("\r\n", "\n")
    if "\r" in txt:
        raise SystemExit("CR isole detecte")
    ls = txt.split("\n")

    def l(n: int) -> str:
        return ls[n - 1]

    def attendu(n: int, valeur: str) -> None:
        if l(n) != valeur:
            raise SystemExit(f"ligne {n} inattendue:\n  attendu {valeur!r}\n  trouve  {l(n)!r}")

    def bloc(a: int, b: int) -> str:
        return "\n".join(ls[a - 1:b])

    # ── Bornes verifiees AVANT toute ecriture ─────────────────────────
    attendu(203, "/** Extrait tolérant d'une liste de modèles depuis la réponse de /api/model/options.")
    attendu(205, "export function parseModelOptions(data: any): ModelOption[] {")
    attendu(207, "  const pushModel = (m: any, provider?: string) => {")
    attendu(208, '    const id = typeof m === "string" ? m : (m?.id ?? m?.name ?? m?.model);')
    attendu(221, '      efforts = ["off", "on"];')
    attendu(229, "    out.push({")
    attendu(237, "    });")
    attendu(238, "  };")
    attendu(239, "    const providers = data?.providers ?? data?.result?.providers;")
    attendu(251, "  const flat = data?.models ?? data?.result?.models ?? data?.options;")
    attendu(255, "  return out;")
    attendu(256, "}")

    # ── Tranches verbatim ────────────────────────────────────────────
    identite = bloc(208, 210)     # id + gardes + dedoublonnage
    chaine = bloc(211, 214)       # cas « modele = chaine »
    efforts = bloc(216, 224)      # echelle d'effort, y compris la recopie budget
    fenetre = bloc(226, 226)      # rawWindow
    champs = bloc(230, 236)       # les sept champs de l'option
    fournisseurs = remplacer(bloc(239, 250), "pushModel(", "ajouterModele(out, ")
    plats = remplacer(bloc(251, 254), "pushModel(m)", "ajouterModele(out, m)")

    nouveau = "\n".join(
        [
            "export function parseModelOptions(data: any): ModelOption[] {",
            "  const out: ModelOption[] = [];",
            "  ajouterModelesDesFournisseurs(data, out);",
            "  ajouterModelesPlats(data, out);",
            "  return out;",
            "}",
            "",
            "/** Échelle d'effort d'un modèle : tableau de crans (off, low…), booléen",
            " *  (budget) ou rien. Rend le modèle éventuellement recopié avec son libellé. */",
            "function effortsDeModele(m: any): { efforts: string[] | undefined; m: any } {",
            efforts,
            "  return { efforts, m };",
            "}",
            "",
            "/** Fenêtre de contexte si exposée. */",
            "function fenetreDeContexte(m: any): number | undefined {",
            fenetre,
            "  return typeof rawWindow === \"number\" && rawWindow > 0 ? rawWindow : undefined;",
            "}",
            "",
            "function optionDeModele(m: any, id: string, provider: string | undefined): ModelOption {",
            "  const normalise = effortsDeModele(m);",
            "  const efforts = normalise.efforts;",
            "  m = normalise.m;",
            "  const contextWindow = fenetreDeContexte(m);",
            "  return {",
            champs,
            "  };",
            "}",
            "",
            "function ajouterModele(out: ModelOption[], m: any, provider?: string): void {",
            identite,
            chaine,
            "  out.push(optionDeModele(m, id, provider));",
            "}",
            "",
            "function ajouterModelesDesFournisseurs(data: any, out: ModelOption[]): void {",
            fournisseurs,
            "}",
            "",
            "function ajouterModelesPlats(data: any, out: ModelOption[]): void {",
            plats,
            "}",
        ]
    )

    avant = ls[:204]        # lignes 1..204 (docblock et signature gardes)
    apres = ls[256:]        # a partir de la ligne 257
    sortie = "\n".join(avant + [nouveau] + apres)

    if sortie.count("export function parseModelOptions(") != 1:
        raise SystemExit("parseModelOptions duplique ou absent")
    for nom in (
        "effortsDeModele",
        "fenetreDeContexte",
        "optionDeModele",
        "ajouterModele",
        "ajouterModelesDesFournisseurs",
        "ajouterModelesPlats",
    ):
        if f"function {nom}(" not in sortie:
            raise SystemExit(f"feuille absente : {nom}")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        deb = apres.split("export function parseModelOptions(")[0]
        print(deb[-1200:])
        print(apres.split("export function parseModelOptions(")[1][:2600])
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
