"""P5-l — le tour webchat sort en feuilles : runWebchatTurn (34), webchat/engine.ts.

runWebchatTurn n'est pas une fabrique : fonction exportee dont la quasi-totalite
de la complexite vit dans une CLOSURE interne (`job`). Patron P5-c : tranches par
INDICES 1-based relues une a une (premiere ligne, derniere ligne, ligne d'APRES)
avant toute ecriture, corps copies tel quel — indentation d'origine (4) conservee,
convention du chantier.

Quatre feuilles de module, chacune recevant un objet de dependances DESTRUCTURE
sous les memes noms (opts, site, fiche, config, json) — le corps reste verbatim :
  executerTourWebchat   : annonce (status + evenement d'outil + trace), puis
                          delegue aux trois suivantes et rend le livrable
  lancerPiloteWebchat   : arguments du pilote, sous-processus, nettoyage du
                          fichier de consigne, journal de fin -> DriverJson
  annoncerFinPilote     : evenements d'outil de fin (erreur -> throw, sinon done)
  livrerResultatWebchat : liste des fichiers re-controles sous outDir, sinon texte

Deux lignes de structure changees a la main, dites : la signature inline de
runWebchatTurn (l. 126-131) devient `opts: WebchatTurnOptions` (interface nommee,
meme forme) ; l'import de ./fiches gagne `type SiteFiche`.

Usage : python docs/crap-2026-11/scripts/p5l_webchat_engine_feuilles.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "webchat" / "engine.ts"

# (debut, fin, premiere, derniere, apres) — indices 1-based INCLUS, fichier HEAD
TRANCHES = {
    "annonce": (147, 156,
                "    opts.cb.onStatus?.(`Pilotage de ${fiche.label}…`);",
                "    );", ""),
    "pilote": (158, 196,
               '    const driverPath = join(import.meta.dir, "driver.ts");',
               "    );", "    if (!json.ok) {"),
    "fin": (197, 211,
            "    if (!json.ok) {",
            "    });", ""),
    "livrable": (213, 246,
                 "    if (json.files?.length) {",
                 "    };", "  };"),
}

IMPORT_AVANT = 'import { FICHES, parseWebchatModelId, webchatModelId, type WebchatMode, type WebchatSiteId } from "./fiches";'
IMPORT_APRES = 'import { FICHES, parseWebchatModelId, webchatModelId, type SiteFiche, type WebchatMode, type WebchatSiteId } from "./fiches";'

OPTIONS = [
    "interface WebchatTurnOptions {",
    "  modelId: string;",
    "  prompt: string;",
    "  store: WebchatSettingsReader;",
    "  cb: WebchatTurnCallbacks;",
    "}",
    "",
    "/** Dependances d'un tour webchat, destructurees sous le meme nom dans chaque feuille. */",
    "interface TourWebchatDeps {",
    "  opts: WebchatTurnOptions;",
    "  site: WebchatSiteId;",
    "  fiche: SiteFiche;",
    "  config: WebchatConfig;",
    "}",
    "",
]
SIGNATURE = "export async function runWebchatTurn(opts: WebchatTurnOptions): Promise<WebchatTurnResult> {"
JOB = [
    "  const deps: TourWebchatDeps = { opts, site, fiche, config };",
    "  const job = () => executerTourWebchat(deps);",
]

FEUILLES = [
    ("/** Le tour lui-meme : annonce, lancement du pilote, evenements d'outil, livrable. */",
     "async function executerTourWebchat({ opts, site, fiche, config }: TourWebchatDeps): Promise<WebchatTurnResult> {",
     "annonce",
     [
        "    const json = await lancerPiloteWebchat({ opts, site, fiche, config });",
        "    annoncerFinPilote({ opts, site, fiche, config, json });",
        "    return livrerResultatWebchat({ opts, site, fiche, config, json });",
     ],
     "}"),
    ("/** Arguments du pilote, sous-processus, suppression du fichier de consigne, journal de fin. */",
     "async function lancerPiloteWebchat({ opts, site, config }: TourWebchatDeps): Promise<DriverJson> {",
     "pilote",
     ["    return json;"],
     "}"),
    ("/** Evenements d'outil de fin : echec du pilote -> throw, sinon « done ». */",
     "function annoncerFinPilote({ opts, fiche, config, json }: TourWebchatDeps & { json: DriverJson }): void {",
     "fin",
     [],
     "}"),
    ("/** Livrable du tour : les fichiers re-controles sous outDir, sinon le texte. */",
     "function livrerResultatWebchat({ opts, fiche, config, json }: TourWebchatDeps & { json: DriverJson }): WebchatTurnResult {",
     "livrable",
     [],
     "}"),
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


def transformer(ls: list[str]) -> list[str]:
    attendus = {
        12: IMPORT_AVANT,
        123: "}",
        124: "",
        125: "/** Exécute un tour webchat en sous-processus (contrat : 1 ligne JSON stdout). */",
        126: "export async function runWebchatTurn(opts: {",
        131: "}): Promise<WebchatTurnResult> {",
        132: "  const parsed = parseWebchatModelId(opts.modelId);",
        144: "  }",
        145: "",
        146: "  const job = async (): Promise<WebchatTurnResult> => {",
        247: "  };",
        248: "",
        249: "  const next = queue.then(job, job);",
        252: "}",
        253: "",
        254: "/** Consigne passée par fichier (évite les limites de ligne de commande). */",
    }
    for n, texte in attendus.items():
        if ls[n - 1] != texte:
            raise SystemExit(f"ligne {n} : {ls[n - 1]!r} au lieu de {texte!r}")

    feuilles: list[str] = []
    for doc, tete, cle, pied, fermeture in FEUILLES:
        bloc = [doc, tete] + tranche(ls, TRANCHES[cle]) + pied + [fermeture]
        if feuilles:
            bloc = [""] + bloc
        feuilles.extend(bloc)

    sortie = (
        ls[:11]                                   # 1-11
        + [IMPORT_APRES]                          # 12 : + type SiteFiche
        + ls[12:124]                              # 13-124
        + OPTIONS                                 # interfaces nommees
        + [ls[124], SIGNATURE]                    # 125 (docblock verbatim), signature en une ligne
        + ls[131:145]                             # 132-145 : validation + refus site non verifie
        + JOB                                     # deps + job delegue
        + ls[248:252]                             # 249-252 : file serialise + retour + fermeture
        + [""] + feuilles                         # les quatre feuilles
        + ls[252:]                                # 253-fin : writePromptTemp, spawnDriver, etc.
    )
    return sortie


def decouper(txt: str) -> str:
    txt = txt.replace("\r\n", "\n")
    if "\r" in txt:
        raise SystemExit("CR isole detecte")
    ls = txt.split("\n")
    if len(ls) != 394:
        raise SystemExit(f"{len(ls)} lignes, 394 attendues (HEAD)")
    sortie = "\n".join(transformer(ls))

    for _, tete, _, _, _ in FEUILLES:
        nom = tete.split("function ", 1)[1].split("(", 1)[0]
        if txt.count(f"function {nom}(") != 0:
            raise SystemExit(f"nom de feuille deja present dans HEAD : {nom}")
        if sortie.count(f"function {nom}(") != 1:
            raise SystemExit(f"feuille absente ou dupliquee : {nom}")
    for garde in ("export async function runWebchatTurn(", "function spawnDriver(", "async function writePromptTemp("):
        if sortie.count(garde) != 1:
            raise SystemExit(f"fonction dupliquee ou absente : {garde}")
    if sortie.count("const job = async ()") != 0:
        raise SystemExit("l ancienne closure job subsiste")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        lignes = apres.split("\r\n")
        print(f"{len(lignes)} lignes (HEAD 394)")
        debut = next(i for i, l in enumerate(lignes) if l.startswith("interface WebchatTurnOptions"))
        fin = next(i for i, l in enumerate(lignes) if l.startswith("/** Consigne passée"))
        for i in range(debut, fin):
            l = lignes[i]
            if l.startswith(("interface", "/**", "}", "export async", "async function", "function ", "  const deps", "  const job", "  const next", "  return next", "    const json", "    annoncerFin", "    return livrer", "    return json")) or l.startswith("    opts.cb.onStatus") or l.startswith("    const driverPath") or l.startswith("    if (!json.ok)") or l.startswith("    if (json.files"):
                print(f"{i + 1:4d} {l[:120]!r}")
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
