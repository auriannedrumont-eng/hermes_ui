"""P5-e — documentation : couverture-reelle.txt (section 52), FORK.md §9
(entree 171), docs/crap-2026-11/README.md (liste des scripts).
"""
from pathlib import Path

RACINE = Path(r"F:\hermes_web")
DOCS = RACINE / "docs/crap-2026-11"


def lit(p: Path) -> str:
    return p.read_bytes().decode("utf-8")


def ecrit(p: Path, txt: str) -> None:
    p.write_bytes(txt.encode("utf-8"))
    if lit(p) != txt:
        raise SystemExit(f"RELECTURE : differe — {p}")


COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 52 — Séance du 2026-12-04 : P5-e" in txt:
    raise SystemExit("section 52 deja presente")
SECTION = """## 52 — Séance du 2026-12-04 : P5-e — le pool LLM soldé (69 → 1, 35 → 1)

Cinquième lot du chantier SERVICE. `llm-pool.ts` portait les deux dernières
grosses fabriques : `createLlmPool` 69 (closure qui capturait `store`, le
catalogue, le garde de flux, et portait `runTurn` + `summarize`) et
`createPoolCatalog` 35 (clé, fournisseurs actifs, liste des modèles, cache).

### A. Chirurgie (trois passes calculées, bornes relues avant écriture)

1. `p5e_llm_pool_feuilles.py` — `selectionnerPourLeTour` 12,
   `modeleVisionDeRepli` 8, `executerTourDuPool` 21, `resumerParLePool` 15,
   `instantaneDesFlux` 1 ; `createLlmPool` 69 → 1. Les feuilles reçoivent sous
   le même nom ce que la closure capturait (`store`, catalogue, garde, requête),
   d'où des corps copiables tels quels.
2. `p5e2_resume_feuilles.py` — la compaction restait à 33 (somme) :
   `promptDeCompaction` 2, `entetesDeCompaction` 6, `compacterSurSurface` 13,
   `resumerParLePool` 15.
3. `p5e3_catalogue_feuilles.py` — `clesCandidates` 1, `choisirCle` 2,
   `fournisseursLlmActifs` 7, `modelesDuFournisseur` 24, `listeDesModeles` 4,
   `nomsDesFournisseursActifs` 2 ; `createPoolCatalog` 35 → 1, la fabrique ne
   garde que l'état (cache des listes, adresses signalées) et rend une table.

### B. Résultat crapper (--no-coverage ; `p5e-avant.txt`, `p5e-apres.txt`, `p5e-cliquet.txt`)

   createLlmPool        69 → 1
   createPoolCatalog    35 → 1
   GROSSIES 0, BAISSES 2, NOUVELLES 14 (feuilles de 1 à 24). llm-pool.ts
   entièrement sous 30. Zone SERVICE : 589 fonctions, 14 au-dessus de 30,
   max 68 (parseModelOptions).

### C. Vérification (`p5e-verifs.txt`, `p5e-sonde.txt`, `p5e-suite.txt`,
`p5e-preuve-verbatim.txt`)

- Les TROIS passes rejouées sur `git show HEAD:…llm-pool.ts` : 734 lignes
  identiques, fichier 100 % CRLF.
- tsc ×3 : 0 erreur. eslint : 0/0. Vitest : 144/144. Suite autonome : 24/38,
  les 13 mêmes noms d'échec que la référence.
- Sonde socket RÉELLE après redémarrage, 6/6, zéro appel sortant : `hello`
  porte `engineProviders` (feuilles `nomsDesFournisseursActifs`,
  `fournisseursLlmActifs`, `clesCandidates`), deux `hello` identiques, et
  `GET /diagnostics` du 3004 porte `pool.streams` (`instantaneDesFlux`).
- Incident de relance, dit : le premier démarrage a refusé de démarrer (« Pile
  déjà démarrée ») parce que `state.env` portait un `LAUNCHER_PID` recyclé dont
  la ligne de commande contenait `hermes-ui.ps1` ; état nettoyé, relance OK.

### D. Suite

Reste, par taille : `parseModelOptions` 68, `streamAnthropicTurn` 57,
`startFakeGateway` 56 (outil de test), `buildArtifacts` 49, `runAiStudio` 48,
`streamOpenAiTurn` 47, `buildMessagesCoreMethods` 41 et
`buildConversationMethods` 40 (mêmes fabriques de store : patron P5-d).
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 52 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (171)" in txt:
    raise SystemExit("entree 171 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (170) |"):
        index = i
if index is None:
    raise SystemExit("ligne (170) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (170) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (171) | **P5-e — le pool LLM soldé : createLlmPool 69 → 1 et createPoolCatalog 35 → 1** (cinquième lot du "
    "chantier SERVICE : la closure du pool capturait store, catalogue et garde de flux, et le catalogue portait clé, "
    "fournisseurs actifs, liste des modèles et cache). **Chirurgie** en trois passes calculées "
    "(`p5e_llm_pool_feuilles.py`, `p5e2_resume_feuilles.py` — la compaction restait à 33 —, `p5e3_catalogue_feuilles.py`) : "
    "les feuilles reçoivent sous le MÊME NOM ce que la closure capturait, d'où des corps copiables tels quels ; 14 feuilles de "
    "1 à 24. **Preuves** (`p5e-verifs.txt`, `p5e-sonde.txt`, `p5e-suite.txt`, `p5e-preuve-verbatim.txt`) : les trois passes "
    "rejouées sur `git show HEAD:…llm-pool.ts` (734 lignes identiques, 100 % CRLF) ; GROSSIES 0, BAISSES 2, NOUVELLES 14 ; "
    "fichier entièrement sous 30, zone SERVICE 589 fonctions, 14 au-dessus de 30, max 68 (parseModelOptions) ; tsc ×3, "
    "eslint 0/0, Vitest 144/144, suite 24/38 avec les 13 mêmes noms d'échec ; sonde socket RÉELLE après redémarrage — 6/6, "
    "zéro appel sortant (`hello` porte engineProviders, `/diagnostics` du 3004 porte pool.streams) ; incident de relance dit "
    "et corrigé (LAUNCHER_PID recyclé dans state.env). Aucune source d'interface touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (171) inseree apres (170)")

README = DOCS / "README.md"
txt = lit(README)
if "p5e_llm_pool_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  preuve par rejeu ; sonde socket reelle, 6 verifications sur les chemins de refus).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5e_llm_pool_feuilles.py` + `p5e2_resume_feuilles.py` + `p5e3_catalogue_feuilles.py` +\n"
    "  `preuve_p5e_verbatim.py` (P5-e 04/12 — le pool LLM en 14 feuilles : selection, tour,\n"
    "  repli vision, compaction, catalogue ; preuve par rejeu des TROIS passes ; sonde 6/6).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-e ajoutee")
