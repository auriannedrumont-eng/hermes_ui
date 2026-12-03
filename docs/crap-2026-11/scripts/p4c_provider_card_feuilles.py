"""P4-c (03/12) — ProviderCard (components/settings/providers-section.tsx,
CC 69) : sept feuilles de module + cinq composants feuille, corps VERBATIM
découpés du HEAD (aucun renommage) ; les commentaires internes partent avec
leurs corps, ceux qui PRÉCÈDENT un bloc restent au site d'appel.

Feuilles de module (handlers) : ajouterCle · testerCle · retirerCle ·
retirerFournisseur · appliquerStrategie · enregistrerAdresseAvancee ·
reinitialiserAdresse — api, toast et setters React passés en deps explicites
sous le MÊME NOM (déstructurés en tête de feuille : le corps reste verbatim).
Les handlers d'origine deviennent des wrappers d'une ligne.

Composants feuille (JSX) : EnTeteCarte · GardesDestructives · ListeCles ·
FormulaireAjoutCle · ReglagesAvancesFournisseur — props du même nom que les
variables de la carte, corps verbatim. EnTeteCarte réémet le
<div className="flex items-center gap-2.5"> que l'ancre avale ; les quatre
autres rendent un fragment (aucun nœud DOM ajouté) — DOM rendu identique.

Usage : python p4c_provider_card_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/providers-section.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4c-dry-run.diff")


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : diffère — abort")


FEUILLES = """// ── Feuilles de ProviderCard (audit CRAP 2026-11, P4-c) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes
// accompagnent leurs corps. api, toast et setters React passés en deps
// explicites sous le même nom.

type ToastFn = ReturnType<typeof useToast>["toast"];

async function ajouterCle(deps: {
  keySecret: string;
  addingKey: boolean;
  setAddingKey: Dispatch<SetStateAction<boolean>>;
  keyEndpoint: string;
  endpoint: string;
  api: ProvidersApi;
  provider: ProviderView;
  toast: ToastFn;
  keyLabel: string;
  setKeyLabel: Dispatch<SetStateAction<string>>;
  setKeySecret: Dispatch<SetStateAction<string>>;
  setShowAddKey: Dispatch<SetStateAction<boolean>>;
}): Promise<void> {
  const {
    keySecret,
    addingKey,
    setAddingKey,
    keyEndpoint,
    endpoint,
    api,
    provider,
    toast,
    keyLabel,
    setKeyLabel,
    setKeySecret,
    setShowAddKey,
  } = deps;
@@corps_ajouter@@
}

async function testerCle(
  keyId: string,
  deps: {
    testing: Set<string>;
    setTesting: Dispatch<SetStateAction<Set<string>>>;
    api: ProvidersApi;
    toast: ToastFn;
    provider: ProviderView;
  }
): Promise<void> {
  const { testing, setTesting, api, toast, provider } = deps;
@@corps_tester@@
}

async function retirerCle(
  keyId: string,
  label: string,
  deps: { api: ProvidersApi; toast: ToastFn }
): Promise<void> {
  const { api, toast } = deps;
@@corps_retirer_cle@@
}

async function retirerFournisseur(deps: {
  api: ProvidersApi;
  provider: ProviderView;
  toast: ToastFn;
}): Promise<void> {
  const { api, provider, toast } = deps;
@@corps_retirer_fournisseur@@
}

async function appliquerStrategie(
  strategy: ProviderStrategy,
  deps: { api: ProvidersApi; provider: ProviderView; toast: ToastFn }
): Promise<void> {
  const { api, provider, toast } = deps;
@@corps_strategie@@
}

async function enregistrerAdresseAvancee(deps: {
  savingBase: boolean;
  advEndpoint: string;
  endpoint: string;
  setSavingBase: Dispatch<SetStateAction<boolean>>;
  api: ProvidersApi;
  provider: ProviderView;
  toast: ToastFn;
}): Promise<void> {
  const { savingBase, advEndpoint, endpoint, setSavingBase, api, provider, toast } = deps;
@@corps_adresse_avancee@@
}

async function reinitialiserAdresse(deps: {
  savingBase: boolean;
  setSavingBase: Dispatch<SetStateAction<boolean>>;
  api: ProvidersApi;
  provider: ProviderView;
  toast: ToastFn;
}): Promise<void> {
  const { savingBase, setSavingBase, api, provider, toast } = deps;
@@corps_reinitialiser@@
}

"""

JSX_LEAVES = """// ── Blocs JSX de ProviderCard en composants feuille (P4-c) : props du même
// nom que les variables de la carte, corps VERBATIM — les fragments n'ajoutent
// aucun nœud, le DOM rendu est identique.

/** En-tête : icône + nom + pastille + endpoint. */
function EnTeteCarte(props: {
  isLlm: boolean;
  provider: ProviderView;
  status: ReturnType<typeof providerCardStatus>;
  endpoint: string;
  keyCount: number;
  setPendingRemoveProvider: Dispatch<SetStateAction<boolean>>;
}) {
  const { isLlm, provider, status, endpoint, keyCount, setPendingRemoveProvider } = props;
  return (
      <div className="flex items-center gap-2.5">
@@corps_entete@@
      </div>
  );
}

/** Gardes destructives : retirer le fournisseur (et ses clés), supprimer une clé. */
function GardesDestructives(props: {
  pendingRemoveProvider: boolean;
  setPendingRemoveProvider: Dispatch<SetStateAction<boolean>>;
  provider: ProviderView;
  keyCount: number;
  handleRemoveProvider: () => Promise<void>;
  pendingRemoveKey: { id: string; label: string } | null;
  setPendingRemoveKey: Dispatch<SetStateAction<{ id: string; label: string } | null>>;
  handleRemoveKey: (keyId: string, label: string) => Promise<void>;
}) {
  const {
    pendingRemoveProvider,
    setPendingRemoveProvider,
    provider,
    keyCount,
    handleRemoveProvider,
    pendingRemoveKey,
    setPendingRemoveKey,
    handleRemoveKey,
  } = props;
  return (
    <>
@@corps_gardes@@
    </>
  );
}

/** Porte-clés : une ligne par clé (tester, supprimer). */
function ListeCles(props: {
  provider: ProviderView;
  testing: Set<string>;
  handleTest: (keyId: string) => Promise<void>;
  setPendingRemoveKey: Dispatch<SetStateAction<{ id: string; label: string } | null>>;
}) {
  const { provider, testing, handleTest, setPendingRemoveKey } = props;
  return (
    <>
@@corps_liste@@
    </>
  );
}

/** + Ajouter une clé — avec le détail éditable de l'adresse. */
function FormulaireAjoutCle(props: {
  provider: ProviderView;
  showAddKey: boolean;
  setShowAddKey: Dispatch<SetStateAction<boolean>>;
  keyLabel: string;
  setKeyLabel: Dispatch<SetStateAction<string>>;
  keySecret: string;
  setKeySecret: Dispatch<SetStateAction<string>>;
  handleAddKey: () => Promise<void>;
  addingKey: boolean;
  keyEndpoint: string;
  setKeyEndpoint: Dispatch<SetStateAction<string>>;
}) {
  const {
    provider,
    showAddKey,
    setShowAddKey,
    keyLabel,
    setKeyLabel,
    keySecret,
    setKeySecret,
    handleAddKey,
    addingKey,
    keyEndpoint,
    setKeyEndpoint,
  } = props;
  return (
    <>
@@corps_formulaire@@
    </>
  );
}

/** Réglages avancés : adresse + ordre d'utilisation des clés. */
function ReglagesAvancesFournisseur(props: {
  showAdv: boolean;
  setShowAdv: Dispatch<SetStateAction<boolean>>;
  advEndpoint: string;
  setAdvEndpoint: Dispatch<SetStateAction<string>>;
  handleSaveAdvEndpoint: () => Promise<void>;
  savingBase: boolean;
  endpoint: string;
  hasDefault: boolean;
  provider: ProviderView;
  handleResetEndpoint: () => Promise<void>;
  isLlm: boolean;
  handleStrategy: (strategy: ProviderStrategy) => Promise<void>;
}) {
  const {
    showAdv,
    setShowAdv,
    advEndpoint,
    setAdvEndpoint,
    handleSaveAdvEndpoint,
    savingBase,
    endpoint,
    hasDefault,
    provider,
    handleResetEndpoint,
    isLlm,
    handleStrategy,
  } = props;
  return (
    <>
@@corps_reglages@@
    </>
  );
}

"""

# ── Handlers : (début avalé, fin avalée) ── le corps entre les deux part en feuille.
FERMETURE = "\n  };\n"
HANDLERS = [
    ("ajouter", "  const handleAddKey = async () => {\n"),
    ("tester", "  const handleTest = async (keyId: string) => {\n"),
    ("retirer_cle", "  const handleRemoveKey = async (keyId: string, label: string) => {\n"),
    ("retirer_fournisseur", "  const handleRemoveProvider = async () => {\n"),
    ("strategie", "  const handleStrategy = async (strategy: ProviderStrategy) => {\n"),
    ("adresse_avancee", "  const handleSaveAdvEndpoint = async () => {\n"),
    ("reinitialiser", "  const handleResetEndpoint = async () => {\n"),
]

WRAPPERS = {
    "ajouter": (
        "  const handleAddKey = async () =>\n"
        "    ajouterCle({\n"
        "      keySecret,\n"
        "      addingKey,\n"
        "      setAddingKey,\n"
        "      keyEndpoint,\n"
        "      endpoint,\n"
        "      api,\n"
        "      provider,\n"
        "      toast,\n"
        "      keyLabel,\n"
        "      setKeyLabel,\n"
        "      setKeySecret,\n"
        "      setShowAddKey,\n"
        "    });\n"
    ),
    "tester": (
        "  const handleTest = async (keyId: string) =>\n"
        "    testerCle(keyId, { testing, setTesting, api, toast, provider });\n"
    ),
    "retirer_cle": (
        "  const handleRemoveKey = async (keyId: string, label: string) =>\n"
        "    retirerCle(keyId, label, { api, toast });\n"
    ),
    "retirer_fournisseur": (
        "  const handleRemoveProvider = async () =>\n"
        "    retirerFournisseur({ api, provider, toast });\n"
    ),
    "strategie": (
        "  const handleStrategy = async (strategy: ProviderStrategy) =>\n"
        "    appliquerStrategie(strategy, { api, provider, toast });\n"
    ),
    "adresse_avancee": (
        "  const handleSaveAdvEndpoint = async () =>\n"
        "    enregistrerAdresseAvancee({ savingBase, advEndpoint, endpoint, setSavingBase, api, provider, toast });\n"
    ),
    "reinitialiser": (
        "  const handleResetEndpoint = async () =>\n"
        "    reinitialiserAdresse({ savingBase, setSavingBase, api, provider, toast });\n"
    ),
}

# ── Blocs JSX : début avalé, fin = pied (avalé, réémis par la feuille) + reste
#    (qui demeure dans l'appelant). ──
COMMENTAIRE_GARDES = "      {/* Garde destructive — retire le fournisseur ET toutes ses clés. */}\n"

BLOCS = [
    # (nom, début, fin, pied, nouveau)
    ("entete",
     "      {/* En-tête : icône + nom + pastille + endpoint */}\n"
     '      <div className="flex items-center gap-2.5">\n',
     "\n      </div>\n" + COMMENTAIRE_GARDES,
     "\n      </div>\n",
     "      {/* En-tête : icône + nom + pastille + endpoint */}\n"
     "      <EnTeteCarte\n"
     "        isLlm={isLlm}\n"
     "        provider={provider}\n"
     "        status={status}\n"
     "        endpoint={endpoint}\n"
     "        keyCount={keyCount}\n"
     "        setPendingRemoveProvider={setPendingRemoveProvider}\n"
     "      />\n"),
    ("gardes",
     COMMENTAIRE_GARDES,
     "\n\n      {/* Porte-clés */}\n",
     "",
     COMMENTAIRE_GARDES
     + "      <GardesDestructives\n"
     "        pendingRemoveProvider={pendingRemoveProvider}\n"
     "        setPendingRemoveProvider={setPendingRemoveProvider}\n"
     "        provider={provider}\n"
     "        keyCount={keyCount}\n"
     "        handleRemoveProvider={handleRemoveProvider}\n"
     "        pendingRemoveKey={pendingRemoveKey}\n"
     "        setPendingRemoveKey={setPendingRemoveKey}\n"
     "        handleRemoveKey={handleRemoveKey}\n"
     "      />"),
    ("liste",
     "      {/* Porte-clés */}\n",
     "\n\n      {/* + Ajouter une clé — avec le détail éditable de l'endpoint */}\n",
     "",
     "      {/* Porte-clés */}\n"
     "      <ListeCles\n"
     "        provider={provider}\n"
     "        testing={testing}\n"
     "        handleTest={handleTest}\n"
     "        setPendingRemoveKey={setPendingRemoveKey}\n"
     "      />"),
    ("formulaire",
     "      {/* + Ajouter une clé — avec le détail éditable de l'endpoint */}\n",
     "\n\n      {/* Réglages avancés : endpoint + ordre d'utilisation des clés */}\n",
     "",
     "      {/* + Ajouter une clé — avec le détail éditable de l'endpoint */}\n"
     "      <FormulaireAjoutCle\n"
     "        provider={provider}\n"
     "        showAddKey={showAddKey}\n"
     "        setShowAddKey={setShowAddKey}\n"
     "        keyLabel={keyLabel}\n"
     "        setKeyLabel={setKeyLabel}\n"
     "        keySecret={keySecret}\n"
     "        setKeySecret={setKeySecret}\n"
     "        handleAddKey={handleAddKey}\n"
     "        addingKey={addingKey}\n"
     "        keyEndpoint={keyEndpoint}\n"
     "        setKeyEndpoint={setKeyEndpoint}\n"
     "      />"),
    ("reglages",
     "      {/* Réglages avancés : endpoint + ordre d'utilisation des clés */}\n",
     "\n    </div>\n  );\n}\n\n// ── Panneau d'ajout : liste à sélectionner (v2.5)",
     "\n    </div>\n  );\n}\n",
     "      {/* Réglages avancés : endpoint + ordre d'utilisation des clés */}\n"
     "      <ReglagesAvancesFournisseur\n"
     "        showAdv={showAdv}\n"
     "        setShowAdv={setShowAdv}\n"
     "        advEndpoint={advEndpoint}\n"
     "        setAdvEndpoint={setAdvEndpoint}\n"
     "        handleSaveAdvEndpoint={handleSaveAdvEndpoint}\n"
     "        savingBase={savingBase}\n"
     "        endpoint={endpoint}\n"
     "        hasDefault={hasDefault}\n"
     "        provider={provider}\n"
     "        handleResetEndpoint={handleResetEndpoint}\n"
     "        isLlm={isLlm}\n"
     "        handleStrategy={handleStrategy}\n"
     "      />\n"
     "    </div>\n  );\n}\n"),
]


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


def couper_bloc(txt: str, nom: str, debut: str, fin: str, pied: str, nouveau: str):
    """Remplace [début .. fin) par `nouveau + reste` (fin == pied + reste) et
    renvoie le corps situé entre début et fin."""
    if not fin.startswith(pied):
        _echec(f"{nom} : le pied n'ouvre pas la fin")
    reste = fin[len(pied):]
    if not pied:
        # Pied vide : la fin commence par le terminateur de la dernière ligne
        # du corps — `nouveau` ne porte donc pas son propre saut de ligne final.
        if not reste.startswith("\n") or nouveau.endswith("\n"):
            _echec(f"{nom} : pied vide — fin doit commencer par \\n, nouveau sans \\n final")
    if txt.count(debut) != 1:
        _echec(f"{nom} début : {txt.count(debut)} occurrence(s)")
    i = txt.index(debut)
    j = txt.find(fin, i + len(debut))
    if j < 0:
        _echec(f"{nom} fin : introuvable après le début")
    corps = txt[i + len(debut):j]
    txt = txt[:i] + nouveau + reste + txt[j + len(fin):]
    return txt, corps


def transformer(txt: str) -> str:
    # Garde : les gabarits sont frappés à la main (contrairement aux corps) —
    # un reste de saisie (« *** », « ... ») doit avorter AVANT toute écriture.
    for nom_gab, gabarit in (("FEUILLES", FEUILLES), ("JSX_LEAVES", JSX_LEAVES),
                             *((f"bloc {b[0]}", b[4]) for b in BLOCS),
                             *((f"wrapper {w}", WRAPPERS[w]) for w in WRAPPERS)):
        for motif in ("***", "..."):
            if motif in gabarit:
                _echec(f"{nom_gab} : gabarit corrompu (« {motif} »)")
    corps = {}
    # 1. Handlers → wrappers d'une ligne ; corps en feuilles de module.
    for nom, debut in HANDLERS:
        if txt.count(debut) != 1:
            _echec(f"handler {nom} : {txt.count(debut)} occurrence(s)")
        i = txt.index(debut)
        j = txt.find(FERMETURE, i + len(debut))
        if j < 0:
            _echec(f"handler {nom} : fermeture introuvable")
        corps[nom] = txt[i + len(debut):j]
        txt = txt[:i] + WRAPPERS[nom] + txt[j + len(FERMETURE):]

    # 2. Blocs JSX → composants feuille (ordre du document).
    for nom, debut, fin, pied, nouveau in BLOCS:
        txt, corps[nom] = couper_bloc(txt, nom, debut, fin, pied, nouveau)

    # 3. Import des types React manquants.
    ancre_imp = 'import { useEffect, useState } from "react";\n'
    if txt.count(ancre_imp) != 1:
        _echec("import react : non unique")
    txt = txt.replace(ancre_imp,
                      ancre_imp + 'import type { Dispatch, SetStateAction } from "react";\n')

    # 4. Feuilles insérées avant la carte.
    ancre_carte = "// ── Une carte fournisseur (porte-clés)"
    if txt.count(ancre_carte) != 1:
        _echec("carte : commentaire non unique")
    feuilles = FEUILLES + JSX_LEAVES
    for nom, valeur in corps.items():
        marque = f"@@corps_{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, valeur)
    if "@@corps_" in feuilles:
        _echec("marque non substituée")
    txt = txt.replace(ancre_carte, feuilles + ancre_carte)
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
        i = transforme.index("function ProviderCard(")
        j = transforme.index("// ── Panneau d'ajout")
        print(transforme[i:j])
        return
    ecrire(transforme)
    print(f"écrit : {FICHIER}")


if __name__ == "__main__":
    main()
