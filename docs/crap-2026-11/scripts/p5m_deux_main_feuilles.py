"""P5-m — les deux derniers `main` du perimetre sortent en feuilles :
webchat/driver.ts (36) et scripts/preuve-debat-parallele.ts (35).

Patron P5-c : tranches par INDICES 1-based relues une a une (premiere ligne,
derniere ligne, ligne d'APRES) AVANT toute ecriture, corps copies tel quel,
indentation d'origine conservee. Les `let` reassignes par des callbacks restent
dans l'appelant (regle du chantier) : les ecouteurs de socket de la preuve et
les `page` / `targetId` du pilote ne bougent pas.

driver.ts : preparerOnglet (navigateur + hygiene des onglets -> TargetInfo),
lancerFluxDuSite (URL d'accueil, ctx, flux -> FlowResult), livrerResultatPilote
(fichiers gardefous ou texte -> code), finirSurErreur (catch -> code),
libererPilote (finally). Deux imports gagnent un type (TargetInfo, SiteFiche) ;
un alias de type `FinishFn` remplace la signature de la closure `finish`.
preuve-debat-parallele.ts : lancerServiceJetable, connecterSocket,
configurerFournisseurEtLongueur, lancerDebat, rapporterChevauchementEtDeroule.
Un import gagne `type ChildProcess`.

Usage : python docs/crap-2026-11/scripts/p5m_deux_main_feuilles.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
SERVICE = RACINE / "mini-services" / "hermes-chat"
DRIVER = SERVICE / "webchat" / "driver.ts"
PREUVE = SERVICE / "scripts" / "preuve-debat-parallele.ts"


def tranche(ls: list[str], spec: tuple) -> list[str]:
    debut, fin, premiere, derniere, apres = spec
    if ls[debut - 1] != premiere:
        raise SystemExit(f"ligne {debut} : {ls[debut - 1]!r} au lieu de {premiere!r}")
    if ls[fin - 1] != derniere:
        raise SystemExit(f"ligne {fin} : {ls[fin - 1]!r} au lieu de {derniere!r}")
    if ls[fin] != apres:
        raise SystemExit(f"ligne {fin + 1} : {ls[fin]!r} au lieu de {apres!r}")
    return ls[debut - 1:fin]


def lier(feuilles: list[list[str]]) -> list[str]:
    out: list[str] = []
    for i, f in enumerate(feuilles):
        if i:
            out.append("")
        out.extend(f)
    return out


# ───────────────────────────── driver.ts ─────────────────────────────

D_CDP_AVANT = 'import { CdpPage, closeTarget, findTab, listTargets, newTab, sleep } from "./cdp";'
D_CDP_APRES = 'import { CdpPage, closeTarget, findTab, listTargets, newTab, sleep, type TargetInfo } from "./cdp";'
D_FICHES_AVANT = 'import { FICHES, type WebchatSiteId } from "./fiches";'
D_FICHES_APRES = 'import { FICHES, type SiteFiche, type WebchatSiteId } from "./fiches";'

D_TRANCHES = {
    "onglet": (137, 161,
               "    // 2. Le navigateur du profil tourne ; le lancer sinon (et armer le veilleur).",
               "    }", "    if (!tab?.webSocketDebuggerUrl) {"),
    "flux": (170, 189,
             "    // 4. URL d'accueil (z.ai : l'ACCUEIL vaut nouvelle tâche — jamais « New",
             "          : await runGeminiApp(ctx);", ""),
    "livrer": (191, 219,
               "    // 9/10. Récupération — la garde de chemin vérifie CHAQUE destination :",
               "    );", "  } catch (err) {"),
    "erreur": (221, 230,
               "    // Échec franc : ok:false + message qui dit quoi faire (jamais de succès",
               "    );", "  } finally {"),
    "liberer": (232, 247,
                "    // 11. Libérer le verrou, nettoyer les onglets (about:blank sortants).",
                "    lock.release();", "  }"),
}

D_TYPES = [
    "/** Cloture d'un tour : UNE ligne JSON sur stdout, puis le code de sortie. */",
    "type FinishFn = (payload: Record<string, unknown>, code: number) => number;",
    "",
]

D_FEUILLES = [
    ("/** Navigateur du profil (lance sinon, veilleur arme), hygiene des onglets, onglet du site retrouve ou cree. */",
     "async function preparerOnglet({ args, fiche, heartbeat }: { args: Args; fiche: SiteFiche; heartbeat: () => void }): Promise<TargetInfo | null> {",
     "onglet", ["  return tab;"]),
    ("/** URL d'accueil du site, contexte du flux, flux du site (z.ai, AI Studio ou gemini). */",
     "async function lancerFluxDuSite({ args, fiche, page, heartbeat }: { args: Args; fiche: SiteFiche; page: CdpPage; heartbeat: () => void }): Promise<FlowResult> {",
     "flux", ["  return flow;"]),
    ("/** Fichiers produits (gardes de chemin, sorties refusées rapportées) ou texte — la ligne de contrat. */",
     "function livrerResultatPilote({ args, flow, finish }: { args: Args; flow: FlowResult; finish: FinishFn }): number {",
     "livrer", []),
    ("/** Echec franc : ok:false + message qui dit quoi faire. */",
     "function finirSurErreur({ args, err, finish }: { args: Args; err: unknown; finish: FinishFn }): number {",
     "erreur", []),
    ("/** Liberation du verrou et fermeture des onglets about:blank sortants (hygiene au mieux). */",
     "async function libererPilote({ args, fiche, page, targetId, lock }: { args: Args; fiche: SiteFiche; page: CdpPage | null; targetId: string | null; lock: DriverLock }): Promise<void> {",
     "liberer", []),
]


def transformer_driver(ls: list[str]) -> list[str]:
    attendus = {
        16: D_CDP_AVANT, 20: D_FICHES_AVANT, 68: "async function main(): Promise<number> {",
        136: "  try {", 161: "    }", 162: "    if (!tab?.webSocketDebuggerUrl) {",
        165: "    targetId = tab.id;", 169: "", 189: "          : await runGeminiApp(ctx);",
        190: "", 219: "    );", 220: "  } catch (err) {", 230: "    );",
        231: "  } finally {", 247: "    lock.release();", 248: "  }", 249: "}",
        250: "", 255: "const code = await main();",
    }
    for n, texte in attendus.items():
        if ls[n - 1] != texte:
            raise SystemExit(f"driver.ts ligne {n} : {ls[n - 1]!r} au lieu de {texte!r}")
    feuilles = [
        [doc, tete] + tranche(ls, D_TRANCHES[cle]) + pied + ["}"]
        for doc, tete, cle, pied in D_FEUILLES
    ]
    return (
        ls[:15] + [D_CDP_APRES] + ls[16:19] + [D_FICHES_APRES] + ls[20:136]     # 1-136 (imports modifiés)
        + ["    const tab = await preparerOnglet({ args, fiche, heartbeat });"]
        + ls[161:169]                                                          # 162-169 verbatim
        + ["    const flow = await lancerFluxDuSite({ args, fiche, page, heartbeat });", ""]
        + ["    return livrerResultatPilote({ args, flow, finish });"]
        + [ls[219]]                                                            # 220 catch
        + ["    return finirSurErreur({ args, err, finish });"]
        + [ls[230]]                                                            # 231 finally
        + ["    await libererPilote({ args, fiche, page, targetId, lock });"]
        + ls[247:249]                                                          # 248-249
        + [""] + D_TYPES + lier(feuilles)
        + ls[249:]                                                             # 250-fin
    )


# ───────────────────────── preuve-debat-parallele.ts ─────────────────────────

P_SPAWN_AVANT = 'import { spawn } from "node:child_process";'
P_SPAWN_APRES = 'import { spawn, type ChildProcess } from "node:child_process";'

P_TRANCHES = {
    "service": (78, 94,
                '  await new Promise((r) => mock.listen(MOCK_PORT, "127.0.0.1", r));',
                "  await wait(2500);", ""),
    "socket": (96, 105,
               "  const s = await new Promise<any>((resolve, reject) => {",
               "  });", ""),
    "config": (107, 127,
               '  const add = await emitAck(s, "providers:add", {',
               "  );", ""),
    "debat": (150, 173,
              "  // SANS champ debateParallel : le DÉFAUT doit être parallèle (F-57) — c'est",
              "  }", ""),
    "rapport": (178, 201,
                "  // Preuve A — chevauchement réseau des voix du tour 1 (les 3 premières",
                "  );", ""),
}

P_FEUILLES = [
    ("/** Service jetable sur 3345/3346, base jetable, journal du service recopie. */",
     "async function lancerServiceJetable(): Promise<ChildProcess> {",
     "service", ["  return service;"]),
    ("/** Socket du service avec le jeton de la preuve. */",
     "async function connecterSocket(): Promise<any> {",
     "socket", ["  return s;"]),
    ("/** Fournisseur sur le faux serveur, cle, et reglage de longueur non standard (F-58). */",
     "async function configurerFournisseurEtLongueur(s: any): Promise<void> {",
     "config", []),
    ("/** Conversation en mode debat (1 tour, quatre voix sur le modele du faux fournisseur) et envoi. */",
     "async function lancerDebat(s: any): Promise<void> {",
     "debat", []),
    ("/** Preuves A et B : chevauchement reseau des trois premieres voix, derive a 3 « running » ; rend le chevauchement. */",
     "function rapporterChevauchementEtDeroule({ maxRunning, rowsSeen, done, finalContent }: { maxRunning: number; rowsSeen: any[]; done: boolean; finalContent: string }): boolean {",
     "rapport", ["  return overlap;"]),
]


def transformer_preuve(ls: list[str]) -> list[str]:
    attendus = {
        9: P_SPAWN_AVANT, 77: "async function main() {", 94: "  await wait(2500);", 95: "",
        105: "  });", 106: "", 127: "  );", 128: "", 129: "  let maxRunning = 0;",
        148: "  });", 149: "", 173: "  }", 174: "", 176: "  for (let i = 0; i < 90 && !done; i++) await wait(500);",
        177: "", 201: "  );", 202: "", 203: "  // Preuve C (F-58) — la longueur réglée (1200) est arrivée dans le prompt.",
        218: "  process.exit(ok ? 0 : 1);", 219: "}", 220: "main();",
    }
    for n, texte in attendus.items():
        if ls[n - 1] != texte:
            raise SystemExit(f"preuve ligne {n} : {ls[n - 1]!r} au lieu de {texte!r}")
    feuilles = [
        [doc, tete] + tranche(ls, P_TRANCHES[cle]) + pied + ["}"]
        for doc, tete, cle, pied in P_FEUILLES
    ]
    return (
        ls[:8] + [P_SPAWN_APRES] + ls[9:76]                                       # 1-76 (import modifié)
        + [ls[76]]                                                                 # 77 main
        + ["  const service = await lancerServiceJetable();",
           "  const s = await connecterSocket();",
           "  await configurerFournisseurEtLongueur(s);"]
        + ls[127:149]                                                              # 128-149 : ecouteurs (let + callbacks)
        + ["  await lancerDebat(s);"]
        + ls[173:177]                                                              # 174-176 : attente
        + ["  const overlap = rapporterChevauchementEtDeroule({ maxRunning, rowsSeen, done, finalContent });"]
        + ls[201:219]                                                              # 202-219 : preuve C + verdict
        + [""] + lier(feuilles)
        + ls[219:]                                                                 # 220-fin : main();
    )


def decouper_driver(txt: str) -> str:
    txt = txt.replace("\r\n", "\n")
    if "\r" in txt or len(txt.split("\n")) != 257:
        raise SystemExit(f"driver.ts : CR isole ou {len(txt.split(chr(10)))} lignes (257 attendues)")
    sortie = "\n".join(transformer_driver(txt.split("\n")))
    for _, tete, _, _ in D_FEUILLES:
        nom = tete.split("function ", 1)[1].split("(", 1)[0]
        if txt.count(f"function {nom}(") != 0 or sortie.count(f"function {nom}(") != 1:
            raise SystemExit(f"driver.ts : feuille absente, dupliquee ou deja presente : {nom}")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def decouper_preuve(txt: str) -> str:
    txt = txt.replace("\r\n", "\n")
    if "\r" in txt or len(txt.split("\n")) != 221:
        raise SystemExit(f"preuve : CR isole ou {len(txt.split(chr(10)))} lignes (221 attendues)")
    sortie = "\n".join(transformer_preuve(txt.split("\n")))
    for _, tete, _, _ in P_FEUILLES:
        nom = tete.split("function ", 1)[1].split("(", 1)[0]
        if txt.count(f"function {nom}(") != 0 or sortie.count(f"function {nom}(") != 1:
            raise SystemExit(f"preuve : feuille absente, dupliquee ou deja presente : {nom}")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    d_avant = DRIVER.read_bytes().decode("utf-8")
    p_avant = PREUVE.read_bytes().decode("utf-8")
    d_apres = decouper_driver(d_avant)
    p_apres = decouper_preuve(p_avant)
    if sec:
        for nom, apres in (("driver.ts", d_apres), ("preuve-debat-parallele.ts", p_apres)):
            lignes = apres.split("\r\n")
            print(f"=== {nom} : {len(lignes)} lignes ===")
            for i, l in enumerate(lignes, 1):
                s = l.strip()
                if l.startswith(("async function", "function ", "type FinishFn", "/**", "import {", "main();", "}")) or s.startswith(("const tab = await preparerOnglet", "const flow = await lancerFluxDuSite", "return livrerResultatPilote", "return finirSurErreur", "await libererPilote", "const service = await lancerServiceJetable", "const s = await connecterSocket", "await configurerFournisseurEtLongueur", "const cid = await lancerDebat", "const overlap = rapporterChevauchementEtDeroule")):
                    print(f"{i:4d} {l[:118]!r}")
        return 0
    DRIVER.write_bytes(d_apres.encode("utf-8"))
    print(f"ecrit : {DRIVER} ({len(d_apres.splitlines())} lignes)")
    PREUVE.write_bytes(p_apres.encode("utf-8"))
    print(f"ecrit : {PREUVE} ({len(p_apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
