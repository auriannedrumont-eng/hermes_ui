"""P5-d — documentation : couverture-reelle.txt (section 51), FORK.md §9
(entree 170), docs/crap-2026-11/README.md (liste des scripts).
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
if "## 51 — Séance du 2026-12-04 : P5-d" in txt:
    raise SystemExit("section 51 deja presente")
SECTION = """## 51 — Séance du 2026-12-04 : P5-d — buildMessageVersionsMethods 73 → 1 (10 feuilles)

Quatrième lot du chantier SERVICE. La plus grosse fonction du service était une
fabrique de store dont le compte est la SOMME de dix méthodes d'objet (versions
F-14, suppression, purge, édition). Chaque corps sort en feuille de module ; la
fabrique ne rend plus qu'une table nom → feuille.

### A. Chirurgie (une passe scriptée, découpage STRUCTUREL)

`p5d_store_versions_feuilles.py` : membres isolés par équilibre d'accolades
(commentaires neutralisés — un docblock cite `{2,3}`), docblock emporté avec sa
méthode, accolade du CORPS trouvée en ignorant les accolades de TYPE de retour,
corps copié tel quel. Spécificité des méthodes d'objet : la feuille reçoit
`this: Store` en premier paramètre et la fabrique rend `nom: feuille` ;
`ThisType<Store>` est inchangé, la surface publique de `Store` est identique.

Feuilles : `compterVersions` 3, `supplanterAssistantFinal` 22,
`definirVersionMessage` 6, `restaurerDerniereVersion` 4,
`restaurerVersionParId` 1, `lireMessage` 19, `supprimerMessage` 7,
`purgerVersionsInactives` 5, `supprimerAssistantFinal` 9,
`modifierMessageUtilisateurEtTronquer` 6.

### B. Résultat crapper (--no-coverage ; `p5d-avant.txt`, `p5d-apres.txt`, `p5d-cliquet.txt`)

   buildMessageVersionsMethods   73 → 1
   GROSSIES 0, BAISSES 1, NOUVELLES 10 (feuilles de 1 à 22).
   Zone SERVICE entière : 575 fonctions, 16 au-dessus de 30, max 69
   (createLlmPool) — le plafond de 73 est tombé.

### C. Vérification (`p5d-verifs.txt`, `p5d-sonde.txt`, `p5d-suite.txt`,
`p5d-preuve-verbatim.txt`)

- Rejeu sur `git show HEAD:…store-messages.ts` comparé au fichier livré :
  1 221 lignes identiques, fichier 100 % CRLF.
- tsc ×3 : 0 erreur. eslint : 0 erreur, 6 avertissements d'imports inutilisés
  identiques au HEAD. Vitest : 144/144. Suite autonome : 25/38, aucun nom
  d'échec nouveau (un échec instable de la référence est passé cette fois).
- Sonde socket RÉELLE après redémarrage, 6/6, chemins de refus donc zéro
  écriture : `message:delete` inconnu → « Message introuvable » (feuilles
  `lireMessage` puis `supprimerMessage`), `message:setVersion` inconnue →
  « Version introuvable » (feuilles `compterVersions` puis
  `definirVersionMessage`), garde du handler, et `conversations:list`
  identique avant/après.

### D. Suite

Reste, par taille : `createLlmPool` 69, `parseModelOptions` 68,
`streamAnthropicTurn` 57, `buildArtifacts` 49, `runAiStudio` 48,
`streamOpenAiTurn` 47 ; puis `buildMessagesCoreMethods` 41 et
`buildConversationMethods` 40, mêmes fabriques de store — même patron que P5-d.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 51 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (170)" in txt:
    raise SystemExit("entree 170 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (169) |"):
        index = i
if index is None:
    raise SystemExit("ligne (169) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (169) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (170) | **P5-d — buildMessageVersionsMethods 73 → 1 (dix feuilles de module)** (quatrième lot du chantier "
    "SERVICE : la fabrique de store comptait la SOMME de dix méthodes d'objet — versions F-14, suppression, purge, édition). "
    "**Chirurgie** calculée (docs/crap-2026-11/scripts/p5d_store_versions_feuilles.py) : découpage STRUCTUREL — membres isolés "
    "par équilibre d'accolades (commentaires neutralisés : un docblock cite `{2,3}`), docblock emporté avec sa méthode, accolade "
    "du CORPS trouvée en ignorant les accolades de TYPE de retour, corps copié tel quel ; la feuille reçoit `this: Store` en "
    "premier paramètre et la fabrique rend `nom: feuille`, `ThisType<Store>` inchangé — 10 feuilles de 1 à 22. **Preuves** "
    "(`p5d-verifs.txt`, `p5d-sonde.txt`, `p5d-suite.txt`, `p5d-preuve-verbatim.txt`) : rejeu sur `git show HEAD:…store-messages.ts` "
    "comparé au fichier livré (1 221 lignes identiques, 100 % CRLF) ; GROSSIES 0, BAISSES 1, NOUVELLES 10 ; zone SERVICE "
    "575 fonctions, 16 au-dessus de 30, max 69 (createLlmPool) contre 73 ; tsc ×3, eslint identique au HEAD (6 avertissements "
    "d'imports inutilisés préexistants), Vitest 144/144, suite 25/38 sans nom d'échec nouveau ; sonde socket RÉELLE après "
    "redémarrage — 6/6, chemins de refus donc zéro écriture (`message:delete` inconnu, `message:setVersion` inconnue, garde du "
    "handler, liste des conversations identique avant/après). Aucune source d'interface touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (170) inseree apres (169)")

README = DOCS / "README.md"
txt = lit(README)
if "p5d_store_versions_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  verdicts ; preuve par rejeu sur git show ; sonde socket reelle, 14 verifications).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5d_store_versions_feuilles.py` + `preuve_p5d_verbatim.py` (P5-d 04/12 — la fabrique de\n"
    "  versions du store rend une table de 10 feuilles (`this: Store` en premier parametre) ;\n"
    "  preuve par rejeu ; sonde socket reelle, 6 verifications sur les chemins de refus).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-d ajoutee")
