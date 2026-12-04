"""P5-g — documentation : couverture-reelle.txt (section 54), FORK.md §9
(entree 173), docs/crap-2026-11/README.md (liste des scripts).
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
if "## 54 — Séance du 2026-12-04 : P5-g" in txt:
    raise SystemExit("section 54 deja presente")
SECTION = """## 54 — Séance du 2026-12-04 : P5-g — les deux tours streaming (57 → 4, 47 → 6)

Septième lot du chantier SERVICE. `llm-streams.ts` portait les deux tours de
streaming : corps de requête, fetch, traduction des erreurs HTTP, boucle SSE et
consommation des trames, tout dans deux fonctions de 57 et 47.

### A. Chirurgie (deux passes calculées)

1. `p5g_llm_streams_feuilles.py` — `corpsDuTourOpenAi` 11,
   `corpsDuTourAnthropic` 6, `ouvrirFluxDuTour` 8, `consommerTrameOpenAi` 17,
   `consommerTrameAnthropic` 34 (encore), `lireFluxDuTour` 9. Deux gains de
   structure, dits : le fetch et la traduction des erreurs HTTP étaient recopiés
   à l'identique dans les deux tours et deviennent une seule feuille ; la boucle
   de lecture SSE devient une seule feuille qui reçoit la fonction de
   consommation. L'état du flux circule dans `EtatFluxDuTour`.
2. `p5g2_trames_anthropic.py` — `consommerTrameAnthropic` restait à 34 (somme de
   ses `case`) : `trameMessageStart` 12, `trameContentBlockDelta` 6,
   `trameUsageAnthropic` 8 ; le `switch` n'appelle plus que ces feuilles.

### B. Résultat crapper (--no-coverage ; `p5g-avant.txt`, `p5g-apres.txt`, `p5g-cliquet.txt`)

   streamAnthropicTurn   57 → 4
   streamOpenAiTurn      47 → 6
   GROSSIES 0, BAISSES 2, NOUVELLES 9 (feuilles de 6 à 17). Plafond du fichier
   57 → 17. Zone SERVICE : 604 fonctions, 11 au-dessus de 30.

### C. Vérification (`p5g-verifs.txt`, `p5g-sonde.txt`, `p5g-suite.txt`,
`p5g-preuve-verbatim.txt`)

- Les deux passes rejouées sur `git show HEAD:…llm-streams.ts` : 450 lignes
  identiques, fichier 100 % CRLF (corps de trames et de boucle recopiés tels
  quels ; seuls les noms d'état changent, remplacements comptés).
- tsc ×3 : 0 erreur. eslint 0/0. Vitest : 144/144. Suite autonome : 24/38, les
  13 mêmes noms d'échec que la référence. `test-zai-stream*.ts` s'arrêtent sur
  l'absence de `.z-ai-config` (limite d'environnement, antérieure),
  `test-pool-ghost-streams.ts` sur un EBUSY Windows (échec instable de la
  référence).
- Sonde socket RÉELLE : service debout, `hello` + `models:list` (16 modèles,
  options complètes, aucun doublon, deux appels identiques), 5/5. LIMITE DITE :
  un tour streaming exige un fournisseur joignable et une clé réelle, la sonde
  ne le déclenche pas ; la preuve des feuilles de flux est le rejeu verbatim plus
  tsc/eslint et le chargement réel du module.

### D. Suite

Reste, par taille : `startFakeGateway` 56 (outil de test), `buildArtifacts` 49,
`runAiStudio` 48, `buildMessagesCoreMethods` 41, `buildConversationMethods` 40.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 54 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (173)" in txt:
    raise SystemExit("entree 173 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (172) |"):
        index = i
if index is None:
    raise SystemExit("ligne (172) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (172) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (173) | **P5-g — les deux tours streaming : streamAnthropicTurn 57 → 4, streamOpenAiTurn 47 → 6** (septième "
    "lot du chantier SERVICE). **Chirurgie** en deux passes calculées : corps de tour, fetch et traduction d'erreurs HTTP "
    "partagés (`ouvrirFluxDuTour` — le bloc était recopié à l'identique dans les deux tours), boucle SSE partagée "
    "(`lireFluxDuTour` reçoit la fonction de consommation), état de flux dans `EtatFluxDuTour` ; puis les trois trames "
    "Anthropic sorties en feuilles (le `switch` de 34 devenait 11). **Preuves** (`p5g-verifs.txt`, `p5g-sonde.txt`, "
    "`p5g-suite.txt`, `p5g-preuve-verbatim.txt`) : rejeu des deux passes sur `git show HEAD:…llm-streams.ts` (450 lignes "
    "identiques, 100 % CRLF) ; GROSSIES 0, BAISSES 2, NOUVELLES 9 ; fichier 57 → 17, zone SERVICE 604 fonctions, 11 au-dessus "
    "de 30 ; tsc ×3, eslint 0/0, Vitest 144/144, suite 24/38 avec les 13 mêmes noms d'échec ; sonde socket RÉELLE 5/5 avec la "
    "LIMITE dite (un tour streaming exige un fournisseur et une clé réels, non déclenchés). Aucune source d'interface touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (173) inseree apres (172)")

README = DOCS / "README.md"
txt = lit(README)
if "p5g_llm_streams_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  modeles en 6 feuilles, expressions recopiees telles quelles ; 14 tests Vitest dedies).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5g_llm_streams_feuilles.py` + `p5g2_trames_anthropic.py` + `preuve_p5g_verbatim.py`\n"
    "  (P5-g 04/12 — les deux tours streaming : fetch et erreurs HTTP partages, boucle SSE\n"
    "  partagee, etat de flux, trames Anthropic en feuilles ; preuve par rejeu des deux passes).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-g ajoutee")
