"""P5-j — documentation : p5j-verifs.txt, couverture-reelle.txt (section 57),
FORK.md §9 (entree 176), docs/crap-2026-11/README.md (trois lignes).

Usage : python docs/crap-2026-11/scripts/p5j_docs.py
"""
from pathlib import Path

RACINE = Path(r"F:\hermes_web")
DOCS = RACINE / "docs/crap-2026-11"


def lit(p: Path) -> str:
    return p.read_bytes().decode("utf-8")


def ecrit(p: Path, txt: str) -> None:
    if "\r" in txt.replace("\r\n", ""):
        raise SystemExit(f"CR isole — {p}")
    p.write_bytes(txt.encode("utf-8"))
    if lit(p) != txt:
        raise SystemExit(f"RELECTURE : differe — {p}")


VERIFS = DOCS / "p5j-verifs.txt"
if VERIFS.exists():
    raise SystemExit("p5j-verifs.txt deja present")
TEXTE = """== P5-j 2026-12-04 — chantier SERVICE, lot 10 : la fabrique des reglages du store ==
Suite de P5-i. store-settings.ts gardait une fabrique au-dessus de 30 :
buildSettings 36 (trente-sept methodes d'objet litteral, quatre commentaires de
section, et un DOCBLOCK ORPHELIN en fin d'objet — « Pieces jointes d'une
conversation », methode absente).

1) Chirurgie CALCULEE par le MEME patron que P5-d / P5-h / P5-i
   (docs/crap-2026-11/scripts/p5j_store_settings_feuilles.py) : membres isoles
   par equilibre d'accolades (commentaires neutralises), docblocks ET
   commentaires de section emportes avec leur methode, accolade du CORPS
   trouvee en ignorant les types de retour, corps copie tel quel. Chaque
   methode devient une feuille `this: Store` en premier parametre ; la fabrique
   rend une table `nom: feuille` et tombe a 1. Deux ecarts avec le gabarit
   P5-h, dits : le dernier membre se termine par `}` sans virgule (comme
   P5-i) ; le bloc final de commentaires seuls est garde tel quel a la fin de
   la table (queue), jamais perdu — garde : le texte du docblock orphelin doit
   se compter autant avant qu'apres. Aucun nom de feuille ne doit deja exister
   dans HEAD.
     37 feuilles : creerExtension 6, modifierExtension 5, creerFournisseur 4,
     definirPromptConversation 4, compterExtensionsEnAttente 3,
     creerCleFournisseur 3, lireReglage 3, lireReglageBooleen 3,
     semerPresetsPromptSiVide 3, puis 14 feuilles a 2 et 13 a 1.
     (poserStrategieFournisseur / poserAdresseFournisseur : les homonymes
     definirStrategieFournisseur / definirAdresseFournisseur sont les feuilles
     de HANDLER de P5-b, autre module — noms distincts pour la lisibilite.)

2) Preuve VERBATIM (preuve_p5j_verbatim.py, p5j-preuve-verbatim.txt) : rejeu sur
   `git show HEAD:...store-settings.ts`, comparaison LIGNE A LIGNE — 511 lignes
   identiques (22 835 octets), livre 100 % CRLF.

3) tsc x3 (mini-service, front, scripts) : 0 erreur. eslint du fichier : 0 erreur,
   1 AVERTISSEMENT preexistant (`WebSource` importe non utilise, l. 7 — hors
   zone touchee), identique au HEAD (worktree detache .wt-avant, retire et
   verifie absent apres la mesure).

4) Vitest (mini-services/hermes-chat/test) : 7 fichiers, 144/144.

5) Suite autonome (p5j-suite.txt, pile VIVANTE comme la reference) : 24/38,
   1 ignore, 13 echecs — les 13 MEMES noms que la reference p5h-suite.txt,
   aucun nom nouveau.

6) Pile relancee (hermes-ui.ps1 -Action stop, 1 arbre superviseur tue,
   RESTANTS=0, 5 ports fermes, state.env + arret-propre.flag supprimes,
   Hermes-Web.exe : 5 ports a +16 s, sans reconstruction — HEAD inchange).
   Le bun 3003 (PID 17576) est ne a 04:27:47, APRES store-settings.ts modifie
   a 04:25:36 : il sert le nouveau code. launcher.log : « OK agent branche
   (9140) — c'est la copie du mini-service, le chat est vivant » ;
   mini-service.log : demarrage sans erreur.
   Sonde socket REELLE (db/sonde-p5j-reglages.mjs, p5j-sonde.txt, 15/15,
   aucune ecriture : settings 6 / system_prompts 5 / providers 1 /
   provider_keys 2 / extensions 0 / shares 0 avant et apres ; aucune valeur
   de cle imprimee) : settings:get en liste (feuille listerReglages, 5 reglags,
   cle du jeton gateway filtree), settings:get sur une cle inconnue puis reelle
   (feuille lireReglage), memory:get (feuilles lireReglageBooleen x2 +
   lireReglage), system-prompts:list (feuille listerPresetsPrompt, 5 presets),
   system-prompt:get sur une id reelle et sans id (feuille lirePromptConversation
   + garde), providers:list (feuilles listerFournisseurs + listerClesFournisseur,
   vue masquee : secret absent), extensions:list (feuille listerExtensions),
   share:get sur une id reelle et sans id (feuille lirePartageActifConversation
   + garde), liste des reglages identique avant/apres.
   Chemins NON exerces par la sonde (corps verbatim, ecriture ou suppression) :
   definirPromptConversation, retirerPromptConversation, creerPresetPrompt,
   modifierPresetPrompt, supprimerPresetPrompt, semerPresetsPromptSiVide,
   lirePartageParJeton, creerPartage, revoquerPartageConversation,
   revoquerPartagesConversation, purgerPartagesRevoquesAnciens,
   definirReglageBooleen, definirReglage, lireFournisseur, creerFournisseur,
   supprimerFournisseur, poserStrategieFournisseur, poserAdresseFournisseur,
   lireCle, creerCleFournisseur, supprimerCle, definirStatutCle,
   marquerCleUtilisee, lireExtension, creerExtension, modifierExtension,
   supprimerExtension, compterExtensionsEnAttente.

7) crapper (--no-coverage ; p5j-avant.txt, p5j-apres.txt, p5j-cliquet.txt) :
   GROSSIES 0, BAISSES 1 (36 -> 1), NOUVELLES 37 (feuilles de 1 a 6).
   store-settings.ts : plafond 36 -> 6.
   Zone SERVICE (p5j-service-apres.txt) : 672 fonctions, mediane 4, 6 au-dessus
   de 30 — dont startFakeGateway 56, outil de test hors perimetre — contre 24 au
   debut du chantier P5.

8) Reste, par taille : runAiStudio 48, main (webchat/driver) 36, main
   (preuve-debat-parallele) 35, runWebchatTurn 34, runZai 34, testZaiSurface 30
   (au seuil). Hors perimetre : startFakeGateway 56.
"""
ecrit(VERIFS, TEXTE.replace("\n", "\r\n"))
print("p5j-verifs.txt ecrit (CRLF)")

COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 57 — Séance du 2026-12-04 : P5-j" in txt:
    raise SystemExit("section 57 deja presente")
SECTION = """## 57 — Séance du 2026-12-04 : P5-j — la fabrique des réglages du store (36 → 1)

Dixième lot du chantier SERVICE. `store-settings.ts` gardait une fabrique
au-dessus de 30 : `buildSettings` 36 (trente-sept méthodes d'objet littéral,
quatre commentaires de section, et un docblock orphelin en fin d'objet).

### A. Chirurgie (même patron que P5-d / P5-h / P5-i, une passe calculée)

`p5j_store_settings_feuilles.py` : membres isolés par équilibre d'accolades
(commentaires neutralisés), docblocks ET commentaires de section emportés avec
leur méthode, accolade du CORPS trouvée en ignorant les types de retour, corps
copié tel quel. Chaque méthode devient une feuille `this: Store` en premier
paramètre ; la fabrique rend une table `nom: feuille`. Écarts avec le gabarit
P5-h, dits : le dernier membre se termine par `}` sans virgule (comme P5-i) ;
le bloc final de commentaires seuls (docblock orphelin « Pièces jointes d'une
conversation ») est gardé tel quel à la fin de la table, jamais perdu.

37 feuilles : `creerExtension` 6, `modifierExtension` 5, `creerFournisseur` 4,
`definirPromptConversation` 4, six à 3, quatorze à 2, treize à 1.

### B. Résultat crapper (--no-coverage ; `p5j-avant.txt`, `p5j-apres.txt`, `p5j-cliquet.txt`)

   buildSettings   36 → 1
   GROSSIES 0, BAISSES 1, NOUVELLES 37 (feuilles de 1 à 6). Plafond du fichier
   36 → 6. Zone SERVICE : 672 fonctions, 6 au-dessus de 30 (dont
   `startFakeGateway` 56, outil de test hors périmètre) — contre 24 au début
   du chantier P5.

### C. Vérification (`p5j-verifs.txt`, `p5j-sonde.txt`, `p5j-suite.txt`,
`p5j-preuve-verbatim.txt`)

- Rejeu sur `git show HEAD:…store-settings.ts` : 511 lignes identiques,
  fichier 100 % CRLF.
- tsc ×3 : 0 erreur. eslint : 0 erreur, 1 avertissement préexistant
  (`WebSource` importé non utilisé), identique au HEAD. Vitest : 144/144.
  Suite autonome : 24/38, les 13 mêmes noms d'échec.
- Pile relancée (5 ports rouverts à +16 s, bun 3003 né après la modification).
  Sonde socket RÉELLE, 15/15, aucune écriture : `settings:get` en liste, sur
  une clé inconnue et une clé réelle, `memory:get`, `system-prompts:list`,
  `system-prompt:get`, `providers:list` (vue masquée), `extensions:list`,
  `share:get`, gardes sans id, liste identique avant/apres. Les chemins
  d'écriture ne sont pas exercés par la sonde : corps verbatim, dits dans
  `p5j-verifs.txt`.

### D. Suite

Reste, par taille : `runAiStudio` 48, `main` (webchat/driver) 36, `main`
(preuve-debat-parallele) 35, `runWebchatTurn` 34, `runZai` 34, `testZaiSurface`
30 (au seuil). Hors périmètre : `startFakeGateway` 56.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 57 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (176)" in txt:
    raise SystemExit("entree 176 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (175) |"):
        index = i
if index is None:
    raise SystemExit("ligne (175) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (175) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (176) | **P5-j — la fabrique des réglages du store : 36 → 1 (trente-sept feuilles)** (dixième lot du chantier "
    "SERVICE, patron P5-d). **Chirurgie** calculée (`p5j_store_settings_feuilles.py`) : membres isolés par équilibre "
    "d'accolades, docblocks ET commentaires de section emportés avec leur méthode, accolade du CORPS trouvée en ignorant les "
    "types de retour, corps copié tel quel ; 37 feuilles `this: Store` de 1 à 6 ; écarts dits avec le gabarit P5-h : dernier "
    "membre sans virgule, et docblock orphelin de fin d'objet gardé tel quel à la fin de la table. **Preuves** (`p5j-verifs.txt`, "
    "`p5j-sonde.txt`, `p5j-suite.txt`, `p5j-preuve-verbatim.txt`) : rejeu sur `git show HEAD:…store-settings.ts` (511 lignes "
    "identiques, 100 % CRLF) ; GROSSIES 0, BAISSES 1, NOUVELLES 37 ; fichier 36 → 6 ; zone SERVICE 672 fonctions, 6 au-dessus "
    "de 30 (dont startFakeGateway 56, hors périmètre) contre 24 au début du chantier P5 ; tsc ×3, eslint identique au HEAD "
    "(1 avertissement préexistant), Vitest 144/144, suite 24/38 avec les 13 mêmes noms d'échec ; pile relancée, sonde socket "
    "RÉELLE 15/15 sans écriture (`settings:get`, `memory:get`, `system-prompts:list`, `system-prompt:get`, `providers:list`, "
    "`extensions:list`, `share:get`). Aucune source d'interface touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (176) inseree apres (175)")

README = DOCS / "README.md"
txt = lit(README)
if "p5j_store_settings_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = (
    "  `p5i_store_artifacts_feuilles.py` + `preuve_p5i_verbatim.py` (P5-i 04/12 — la fabrique des\r\n"
    "  artefacts du store (buildArtifacts 49) en 17 feuilles `this: Store`, dernier membre sans virgule ;\r\n"
    "  preuve par rejeu ; sonde socket reelle, 10 verifications sans ecriture).\r\n"
)
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5j_store_settings_feuilles.py` + `preuve_p5j_verbatim.py` (P5-j 04/12 — la fabrique des\r\n"
    "  reglages du store (buildSettings 36) en 37 feuilles `this: Store`, docblock orphelin de fin garde ;\r\n"
    "  preuve par rejeu ; sonde socket reelle, 15 verifications sans ecriture, vue des cles masquee).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-j ajoutee (3 lignes)")
