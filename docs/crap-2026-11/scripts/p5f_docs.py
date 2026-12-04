"""P5-f — documentation : couverture-reelle.txt (section 53), FORK.md §9
(entree 172), docs/crap-2026-11/README.md (liste des scripts).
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
if "## 53 — Séance du 2026-12-04 : P5-f" in txt:
    raise SystemExit("section 53 deja presente")
SECTION = """## 53 — Séance du 2026-12-04 : P5-f — parseModelOptions 68 → 1 (six feuilles)

Sixième lot du chantier SERVICE. `parseModelOptions` comptait 68 pour une
cinquantaine de lignes : le compteur additionne les `??` et les `?:` d'une
extraction tolérante. Le corps sort en six feuilles ; chaque expression est
recopiée telle quelle, seule l'enveloppe change (la closure `pushModel` devient
une fonction à paramètres, `out.push({…})` devient `return {…}`).

### A. Chirurgie (une passe calculée, tranches vérifiées)

`p5f_parse_model_options.py` : `effortsDeModele` 11 (échelle d'effort, recopie
« budget » comprise), `fenetreDeContexte` 8, `optionDeModele` 16 (les sept
champs), `ajouterModele` 12 (id + dédoublonnage + cas chaîne),
`ajouterModelesDesFournisseurs` 17, `ajouterModelesPlats` 9.
`parseModelOptions` 68 → 1.

### B. Résultat crapper (--no-coverage ; `p5f-avant.txt`, `p5f-apres.txt`, `p5f-cliquet.txt`)

   parseModelOptions   68 → 1
   GROSSIES 0, BAISSES 1, NOUVELLES 6 (feuilles de 8 à 17), plafond du fichier
   68 → 17.

### C. Vérification (`p5f-verifs.txt`, `p5f-sonde.txt`, `p5f-suite.txt`,
`p5f-preuve-verbatim.txt`)

- Rejeu sur `git show HEAD:…hermes-connector.ts` comparé au fichier livré :
  1 001 lignes identiques, fichier 100 % CRLF.
- tsc ×3 : 0 erreur. eslint : 0/0. Vitest : 144/144 — dont les 14 tests dédiés
  `test/hermes-connector-models.test.ts` qui pincent précisément
  `parseModelOptions` (formes chaîne, id/name/model, dédoublonnage, efforts).
- Suite autonome : 24/38, les 13 mêmes noms d'échec que la référence.
- Sonde socket RÉELLE, 5/5, zéro écriture : `models:list` répond 16 modèles,
  `source=providers`. LIMITE DITE : la gateway n'étant pas branchée ici, la
  réponse vient du pool et `parseModelOptions` n'est PAS exercé en direct — sa
  preuve vivante est la suite Vitest dédiée, qui appelle la fonction réelle.

### D. Suite

Reste, par taille : `streamAnthropicTurn` 57, `startFakeGateway` 56 (outil de
test), `buildArtifacts` 49, `runAiStudio` 48, `streamOpenAiTurn` 47,
`buildMessagesCoreMethods` 41, `buildConversationMethods` 40 (patron P5-d).
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 53 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (172)" in txt:
    raise SystemExit("entree 172 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (171) |"):
        index = i
if index is None:
    raise SystemExit("ligne (171) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (171) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (172) | **P5-f — parseModelOptions 68 → 1 (six feuilles)** (sixième lot du chantier SERVICE : 68 pour "
    "cinquante lignes, le compteur additionnant les `??` et les `?:` d'une extraction tolérante). **Chirurgie** calculée "
    "(`p5f_parse_model_options.py`) : les expressions sont recopiées telles quelles, seule l'enveloppe change (la closure "
    "`pushModel` devient une fonction à paramètres, `out.push({…})` devient `return {…}`) — `effortsDeModele` 11, "
    "`fenetreDeContexte` 8, `optionDeModele` 16, `ajouterModele` 12, `ajouterModelesDesFournisseurs` 17, "
    "`ajouterModelesPlats` 9 ; plafond du fichier 68 → 17. **Preuves** (`p5f-verifs.txt`, `p5f-sonde.txt`, `p5f-suite.txt`, "
    "`p5f-preuve-verbatim.txt`) : rejeu sur `git show HEAD:…hermes-connector.ts` (1 001 lignes identiques, 100 % CRLF) ; "
    "GROSSIES 0, BAISSES 1, NOUVELLES 6 ; tsc ×3, eslint 0/0, Vitest 144/144 dont les 14 tests dédiés à parseModelOptions, "
    "suite 24/38 avec les 13 mêmes noms d'échec ; sonde socket RÉELLE 5/5 (`models:list`, 16 modèles) avec la LIMITE dite : "
    "gateway non branchée, donc le chemin gateway de parseModelOptions n'est pas exercé en direct. Aucune source d'interface "
    "touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (172) inseree apres (171)")

README = DOCS / "README.md"
txt = lit(README)
if "p5f_parse_model_options.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  repli vision, compaction, catalogue ; preuve par rejeu des TROIS passes ; sonde 6/6).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5f_parse_model_options.py` + `preuve_p5f_verbatim.py` (P5-f 04/12 — l'extraction des\n"
    "  modeles en 6 feuilles, expressions recopiees telles quelles ; 14 tests Vitest dedies).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-f ajoutee")
