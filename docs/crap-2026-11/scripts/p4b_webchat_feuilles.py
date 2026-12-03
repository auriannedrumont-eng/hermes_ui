"""P4-b (02/12) — WebchatSection (components/settings/webchat-section.tsx, CC 75) :

  six feuilles de module (chargerStatutWebchat, enregistrerCle,
  enregistrerTout, ouvrirNavigateur, fermerNavigateur, valeursFormulaires),
  corps VERBATIM découpés du HEAD (renommage énuméré : aucun) ; les
  commentaires internes partent avec leurs corps. La dérive des champs
  (port/timeoutS/idleMin/outDir/browserPath/draftDirty) est calculée AVANT
  les callbacks qui la consomment. Tableaux de deps inchangés (load).

  Septième feuille : le bloc JSX « Réglages avancés » devient le composant
  ReglagesAvances (props du même nom que les variables de la section, corps
  verbatim). L'ancre de coupe avale le <div className="mt-4"> ouvrant et sa
  fermeture : la feuille les réémet autour du corps — DOM rendu identique.

Usage : python p4b_webchat_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/webchat-section.tsx"


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


FEUILLES = """// ── Feuilles de WebchatSection (audit CRAP 2026-11, P4-b) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes accompagnent
// leurs corps. Les setters React sont passés en deps explicites.

function chargerStatutWebchat(deps: {
  setStatus: Dispatch<SetStateAction<WebchatStatusPayload | null>>;
  setSettingsLoaded: Dispatch<SetStateAction<boolean>>;
  setLoadError: Dispatch<SetStateAction<boolean>>;
  setSettings: Dispatch<SetStateAction<ServerSettings>>;
  setDrafts: Dispatch<SetStateAction<ServerSettings>>;
}): void {
  const { setStatus, setSettingsLoaded, setLoadError, setSettings, setDrafts } = deps;
@@corps_load@@
}

async function enregistrerCle(
  key: keyof ServerSettings,
  value: string | number | undefined,
  setSettings: Dispatch<SetStateAction<ServerSettings>>
) {
@@corps_save@@
}

async function enregistrerTout(
  port: number,
  timeoutS: number,
  idleMin: number,
  outDir: string,
  browserPath: string,
  deps: {
    settingsLoaded: boolean;
    setError: Dispatch<SetStateAction<string | null>>;
    setSaving: Dispatch<SetStateAction<boolean>>;
    setDrafts: Dispatch<SetStateAction<ServerSettings>>;
    save: (key: keyof ServerSettings, value: string | number | undefined) => Promise<boolean | undefined>;
    setFlash: Dispatch<SetStateAction<string | null>>;
    setStatus: Dispatch<SetStateAction<WebchatStatusPayload | null>>;
  }
): Promise<void> {
  const { settingsLoaded, setError, setSaving, setDrafts, save, setFlash, setStatus } = deps;
  // Lot audit 2026-11-21 : un seul flash final — avant, chaque clé posait
  // son propre « Enregistré… » et un échec en milieu de série laissait le
  // vert affiché EN MÊME TEMPS que l'erreur, sans dire quelle clé a échoué.
@@corps_saveall@@
}

async function ouvrirNavigateur(
  site: string | null,
  deps: {
    setOpening: Dispatch<SetStateAction<string | null>>;
    setError: Dispatch<SetStateAction<string | null>>;
    setFlash: Dispatch<SetStateAction<string | null>>;
    setStatus: Dispatch<SetStateAction<WebchatStatusPayload | null>>;
  }
): Promise<void> {
  const { setOpening, setError, setFlash, setStatus } = deps;
@@corps_open@@
}

async function fermerNavigateur(deps: {
  setFlash: Dispatch<SetStateAction<string | null>>;
  setStatus: Dispatch<SetStateAction<WebchatStatusPayload | null>>;
}): Promise<void> {
  const { setFlash, setStatus } = deps;
@@corps_close@@
}

function valeursFormulaires(
  drafts: ServerSettings,
  settings: ServerSettings
): {
  port: number;
  timeoutS: number;
  idleMin: number;
  outDir: string;
  browserPath: string;
  draftDirty: boolean;
} {
  const port = Number(drafts["fork.webchat.port"] ?? settings["fork.webchat.port"] ?? DEFAULTS.port);
@@corps_valeurs@@
  return { port, timeoutS, idleMin, outDir, browserPath, draftDirty };
}

"""

DECOUPE = [
    # (open, close, renommages)
    ("  const load = useCallback(() => {\n", "\n  }, []);", []),
    ("  const save = async (key: keyof ServerSettings, value: string | number | undefined) => {\n",
     "\n  };", []),
    ("  // Lot audit 2026-11-21 : un seul flash final — avant, chaque clé posait\n"
     "  // son propre « Enregistré… » et un échec en milieu de série laissait le\n"
     "  // vert affiché EN MÊME TEMPS que l'erreur, sans dire quelle clé a échoué.\n"
     "  const saveAll = async () => {\n",
     "\n  };", []),
    ("  const openBrowser = async (site: string | null) => {\n", "\n  };", []),
    ("  const closeBrowser = async () => {\n", "\n  };", []),
    ("  const port = Number(drafts[\"fork.webchat.port\"] ?? settings[\"fork.webchat.port\"] ?? DEFAULTS.port);\n",
     "\n\n  return (", []),
]

WRAPPERS = {
    "load": "  const load = useCallback(() =>\n"
            "    chargerStatutWebchat({ setStatus, setSettingsLoaded, setLoadError, setSettings, setDrafts }), []);",
    "save": "  const save = async (key: keyof ServerSettings, value: string | number | undefined) =>\n"
            "    enregistrerCle(key, value, setSettings);",
    "saveAll": "  const saveAll = async () =>\n"
               "    enregistrerTout(port, timeoutS, idleMin, outDir, browserPath, {\n"
               "      settingsLoaded,\n      setError,\n      setSaving,\n      setDrafts,\n      save,\n"
               "      setFlash,\n      setStatus,\n    });",
    "openBrowser": "  const openBrowser = async (site: string | null) =>\n"
                   "    ouvrirNavigateur(site, { setOpening, setError, setFlash, setStatus });",
    "closeBrowser": "  const closeBrowser = async () => fermerNavigateur({ setFlash, setStatus });",
}

LIGNES_VALEURS = ("  const { port, timeoutS, idleMin, outDir, browserPath, draftDirty } =\n"
                  "    valeursFormulaires(drafts, settings);\n")


def renomme(txt, table):
    for a, b in table:
        txt = txt.replace(a, b)
    return txt


# ── Réglages avancés : bloc JSX VERBATIM en composant feuille (props du même nom) ──
REGLAGES_ANCIEN = """      {/* ── Réglages avancés — repliés par défaut (v2.6) ──────────────── */}
      <div className="mt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={() => setShowAdv((v) => !v)}"""

REGLAGES_NOUVEAU = """      {/* ── Réglages avancés — repliés par défaut (v2.6) ──────────────── */}
      <ReglagesAvances
        cfg={cfg}
        draftDirty={draftDirty}
        saving={saving}
        settingsLoaded={settingsLoaded}
        saveAll={saveAll}
        showAdv={showAdv}
        setShowAdv={setShowAdv}
        port={port}
        timeoutS={timeoutS}
        idleMin={idleMin}
        outDir={outDir}
        browserPath={browserPath}
        setDrafts={setDrafts}
        loadError={loadError}
      />"""

REGLAGES_FIN_ANCIEN = """        ) : null}
      </div>

      {flash ? ("""

REGLAGES_FIN_NOUVEAU = """

      {flash ? ("""

REGLAGES_ENTETE = """/** Réglages avancés (v2.6) — JSX VERBATIM de la section (P4-b). */
function ReglagesAvances(props: {
  cfg: WebchatStatusPayload["config"] | undefined;
  draftDirty: boolean;
  saving: boolean;
  settingsLoaded: boolean;
  saveAll: () => Promise<void>;
  showAdv: boolean;
  setShowAdv: Dispatch<SetStateAction<boolean>>;
  port: number;
  timeoutS: number;
  idleMin: number;
  outDir: string;
  browserPath: string;
  setDrafts: Dispatch<SetStateAction<ServerSettings>>;
  loadError: boolean;
}) {
  const {
    cfg,
    draftDirty,
    saving,
    settingsLoaded,
    saveAll,
    showAdv,
    setShowAdv,
    port,
    timeoutS,
    idleMin,
    outDir,
    browserPath,
    setDrafts,
    loadError,
  } = props;
  return (
      <div className="mt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={() => setShowAdv((v) => !v)}
"""

REGLAGES_PIED = """
        ) : null}
      </div>
  );
}"""


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


def transformer(txt: str):
    corps = {}
    ordre = ["load", "save", "saveall", "open", "close", "valeurs"]
    for (open_txt, close_txt, renams), nom in zip(DECOUPE, ordre):
        if txt.count(open_txt) != 1:
            raise SystemExit(f"ANCRE {nom} : {txt.count(open_txt)} occurrence(s) — abort")
        i = txt.index(open_txt)
        j = txt.index(close_txt, i)
        brut = txt[i + len(open_txt):j]
        corps[nom] = renomme(brut, renams)

    # Remplacements dans le hook : wrappers à la place des blocs (ordre inverse
    # pour ne pas déplacer les ancres suivantes… ici ancres disjointes, ordre direct).
    txt = txt.replace(DECOUPE[0][0] + corps["load"] + DECOUPE[0][1], WRAPPERS["load"])
    txt = txt.replace(DECOUPE[1][0] + corps["save"] + DECOUPE[1][1], WRAPPERS["save"])
    txt = txt.replace(DECOUPE[2][0] + corps["saveall"] + DECOUPE[2][1], WRAPPERS["saveAll"])
    txt = txt.replace(DECOUPE[3][0] + corps["open"] + DECOUPE[3][1], WRAPPERS["openBrowser"])
    txt = txt.replace(DECOUPE[4][0] + corps["close"] + DECOUPE[4][1], WRAPPERS["closeBrowser"])

    # La dérive (valeurs) est calculée AVANT les callbacks qui la consomment :
    # bloc retiré de sa position d'origine (SANS le "return (" du composant),
    # appel inséré après les états.
    bloc_valeurs = DECOUPE[5][0] + corps["valeurs"]
    if txt.count("\n" + bloc_valeurs) != 1:
        raise SystemExit("BLOC valeurs : non unique — abort")
    txt = txt.replace("\n" + bloc_valeurs, "")
    ancre_etats = "  const [showAdv, setShowAdv] = useState(false);\n"
    if txt.count(ancre_etats) != 1:
        raise SystemExit("ANCRE états : non unique — abort")
    txt = txt.replace(ancre_etats, ancre_etats + "\n" + LIGNES_VALEURS)

    # Réglages avancés : bloc JSX → composant feuille (corps découpé du HEAD).
    i = txt.index(REGLAGES_ANCIEN) if txt.count(REGLAGES_ANCIEN) == 1 else _echec("réglages début")
    j = txt.index(REGLAGES_FIN_ANCIEN, i)
    corps_jsx = txt[i + len(REGLAGES_ANCIEN):j]
    txt = txt.replace(txt[i:j + len(REGLAGES_FIN_ANCIEN)],
                      REGLAGES_NOUVEAU + REGLAGES_FIN_NOUVEAU)
    feuilles_reglages = (REGLAGES_ENTETE + corps_jsx + REGLAGES_PIED)

    # Import des types React manquants.
    ancre_imp = 'import { useCallback, useEffect, useState } from "react";\n'
    if txt.count(ancre_imp) != 1:
        raise SystemExit("ANCRE import : non unique — abort")
    txt = txt.replace(ancre_imp,
                      'import { useCallback, useEffect, useState } from "react";\n'
                      'import type { Dispatch, SetStateAction } from "react";\n')

    # Feuilles insérées avant le composant.
    ancre_hook = "export function WebchatSection() {"
    if txt.count(ancre_hook) != 1:
        raise SystemExit("ANCRE hook : non unique — abort")
    feuilles = (FEUILLES
                .replace("@@corps_load@@", corps["load"])
                .replace("@@corps_save@@", corps["save"])
                .replace("@@corps_saveall@@", corps["saveall"])
                .replace("@@corps_open@@", corps["open"])
                .replace("@@corps_close@@", corps["close"])
                .replace("@@corps_valeurs@@", corps["valeurs"]))
    txt = txt.replace(ancre_hook, feuilles + feuilles_reglages + "\n\n" + ancre_hook)
    return txt


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    original = charger()
    transforme = transformer(original)
    if args.dry_run:
        diff = difflib.unified_diff(
            original.splitlines(), transforme.splitlines(), "avant", "apres", lineterm=""
        )
        for ligne in diff:
            print(ligne)
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
