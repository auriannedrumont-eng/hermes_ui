"""P5-i — documentation : p5i-verifs.txt, couverture-reelle.txt (section 56),
FORK.md §9 (entree 175), docs/crap-2026-11/README.md (trois lignes).

Usage : python docs/crap-2026-11/scripts/p5i_docs.py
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


VERIFS = DOCS / "p5i-verifs.txt"
if VERIFS.exists():
    raise SystemExit("p5i-verifs.txt deja present")
TEXTE = """== P5-i 2026-12-04 — chantier SERVICE, lot 9 : la fabrique des artefacts du store ==
Suite de P5-h. store-artifacts.ts gardait une fabrique au-dessus de 30 :
buildArtifacts 49 (dix-sept methodes d'objet litteral, deux commentaires de
section « ── Artefacts ── » et « ── Versionnage fichiers (F-26) ── »).

1) Chirurgie CALCULEE par le MEME patron que P5-d / P5-h
   (docs/crap-2026-11/scripts/p5i_store_artifacts_feuilles.py) : membres isoles
   par equilibre d'accolades (commentaires neutralises), docblocks ET
   commentaires de section emportes avec leur methode, accolade du CORPS
   trouvee en ignorant les types de retour, corps copie tel quel. Chaque
   methode devient une feuille `this: Store` en premier parametre ; la fabrique
   rend une table `nom: feuille` et tombe a 1. Ecart avec le gabarit P5-h, dit :
   le DERNIER membre se termine par `}` sans virgule (P5-h avait une virgule
   trainante) — le separateur de membres l'accepte, a l'indentation 4 et en
   fin de bloc seulement. Garde ajoutee : aucun nom de feuille ne doit deja
   exister dans HEAD.
     17 feuilles : balayerArtefactsOrphelins 14, insererArtefact 9,
     epinglerArtefact 8, copierArtefactsVersFork 6, mettreAJourArtefact 6,
     supprimerArtefactsMessages 4, numeroProchaineVersionArtefact 3,
     lireDerniereLigneArtefact 2, lireLigneArtefact 2,
     lireLigneArtefactPrecedente 2, purgerVersionsArtefact 2,
     restaurerVersionArtefact 2, etiquetterArtefact 1,
     listerArtefactsConversation 1, listerVersionsArtefact 1,
     supprimerArtefactsConversation 1, supprimerLigneArtefact 1.

2) Preuve VERBATIM (preuve_p5i_verbatim.py, p5i-preuve-verbatim.txt) : rejeu sur
   `git show HEAD:...store-artifacts.ts`, comparaison LIGNE A LIGNE — 491 lignes
   identiques (20 742 octets), livre 100 % CRLF.

3) tsc x3 (mini-service, front, scripts) : 0 erreur. eslint du fichier : 0 erreur,
   0 avertissement — identique au HEAD (worktree detache .wt-avant, retire et
   verifie absent apres la mesure).

4) Vitest (mini-services/hermes-chat/test) : 7 fichiers, 144/144.

5) Suite autonome (p5i-suite.txt, pile VIVANTE comme la reference) : 24/38,
   1 ignore, 13 echecs — les 13 MEMES noms que la reference p5h-suite.txt (diff
   des lignes ECHEC : seule la duree de test-agent-motor-flow differe,
   3.9 s -> 3.2 s), aucun nom nouveau.

6) Pile relancee (hermes-ui.ps1 -Action stop, 2 arbres superviseurs tues,
   RESTANTS=0, 5 ports fermes, state.env + arret-propre.flag supprimes,
   Hermes-Web.exe : 5 ports a +11 s, sans reconstruction — HEAD inchange).
   Le bun 3003 est ne a 04:21:08, APRES store-artifacts.ts modifie a 04:17:15 :
   il sert le nouveau code. launcher.log : « OK agent branche (9140) — c'est la
   copie du mini-service, le chat est vivant » ; mini-service.log : demarrage
   sans erreur (le balayage des orphelins du boot est passe).
   Sonde socket REELLE (db/sonde-p5i-artefacts.mjs, p5i-sonde.txt, 10/10,
   aucune ecriture : 3 lignes / 39 658 octets de contenu avant et apres) :
   artifacts:list sur une conversation reelle (feuille listerArtefactsConversation,
   + listerVersionsArtefact par ligne via wireArtifact), artifact:versions sur sa
   cle (feuille listerVersionsArtefact), artifact:retry sur un id inconnu (feuille
   lireLigneArtefact -> refus « Artefact introuvable », aucun rendu lance),
   gardes sans id et conversation inconnue, listes identiques avant/apres.
   Chemins NON exerces par la sonde (corps verbatim, ecriture, suppression ou
   amont d'une insertion) : insererArtefact, mettreAJourArtefact,
   supprimerArtefactsConversation, supprimerArtefactsMessages,
   supprimerLigneArtefact, epinglerArtefact, restaurerVersionArtefact,
   purgerVersionsArtefact, copierArtefactsVersFork, balayerArtefactsOrphelins
   (tour de boot seul), numeroProchaineVersionArtefact,
   lireDerniereLigneArtefact, lireLigneArtefactPrecedente.

7) crapper (--no-coverage ; p5i-avant.txt, p5i-apres.txt, p5i-cliquet.txt) :
   GROSSIES 0, BAISSES 1 (49 -> 1), NOUVELLES 17 (feuilles de 1 a 14).
   store-artifacts.ts : plafond 49 -> 14.
   Zone SERVICE (p5i-service-apres.txt) : 635 fonctions, mediane 4, 7 au-dessus
   de 30 — dont startFakeGateway 56, outil de test hors perimetre — contre 24 au
   debut du chantier P5.

8) Reste, par taille : runAiStudio 48, buildSettings 36, main (webchat/driver)
   36, main (preuve-debat-parallele) 35, runWebchatTurn 34, runZai 34,
   testZaiSurface 30 (au seuil). Hors perimetre : startFakeGateway 56.
"""
ecrit(VERIFS, TEXTE.replace("\n", "\r\n"))
print("p5i-verifs.txt ecrit (CRLF)")

COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 56 — Séance du 2026-12-04 : P5-i" in txt:
    raise SystemExit("section 56 deja presente")
SECTION = """## 56 — Séance du 2026-12-04 : P5-i — la fabrique des artefacts du store (49 → 1)

Neuvième lot du chantier SERVICE. `store-artifacts.ts` gardait une fabrique
au-dessus de 30 : `buildArtifacts` 49 (dix-sept méthodes d'objet littéral, deux
commentaires de section).

### A. Chirurgie (même patron que P5-d / P5-h, une passe calculée)

`p5i_store_artifacts_feuilles.py` : membres isolés par équilibre d'accolades
(commentaires neutralisés), docblocks ET commentaires de section emportés avec
leur méthode, accolade du CORPS trouvée en ignorant les types de retour, corps
copié tel quel. Chaque méthode devient une feuille `this: Store` en premier
paramètre ; la fabrique rend une table `nom: feuille`. Écart avec le gabarit
P5-h, dit : le dernier membre se termine par `}` sans virgule — le séparateur de
membres l'accepte, à l'indentation 4 et en fin de bloc seulement. Garde ajoutée :
aucun nom de feuille ne doit déjà exister dans HEAD.

17 feuilles : `balayerArtefactsOrphelins` 14, `insererArtefact` 9,
`epinglerArtefact` 8, `copierArtefactsVersFork` 6, `mettreAJourArtefact` 6,
`supprimerArtefactsMessages` 4, `numeroProchaineVersionArtefact` 3,
`lireDerniereLigneArtefact` 2, `lireLigneArtefact` 2,
`lireLigneArtefactPrecedente` 2, `purgerVersionsArtefact` 2,
`restaurerVersionArtefact` 2, `etiquetterArtefact` 1,
`listerArtefactsConversation` 1, `listerVersionsArtefact` 1,
`supprimerArtefactsConversation` 1, `supprimerLigneArtefact` 1.

### B. Résultat crapper (--no-coverage ; `p5i-avant.txt`, `p5i-apres.txt`, `p5i-cliquet.txt`)

   buildArtifacts   49 → 1
   GROSSIES 0, BAISSES 1, NOUVELLES 17 (feuilles de 1 à 14). Plafond du fichier
   49 → 14. Zone SERVICE : 635 fonctions, 7 au-dessus de 30 (dont
   `startFakeGateway` 56, outil de test hors périmètre) — contre 24 au début
   du chantier P5.

### C. Vérification (`p5i-verifs.txt`, `p5i-sonde.txt`, `p5i-suite.txt`,
`p5i-preuve-verbatim.txt`)

- Rejeu sur `git show HEAD:…store-artifacts.ts` : 491 lignes identiques,
  fichier 100 % CRLF.
- tsc ×3 : 0 erreur. eslint : 0 erreur, 0 avertissement, identique au HEAD.
  Vitest : 144/144. Suite autonome : 24/38, les 13 mêmes noms d'échec.
- Pile relancée (2 arbres superviseurs tués, 5 ports fermés puis rouverts à
  +11 s, bun 3003 né après la modification). Sonde socket RÉELLE, 10/10, aucune
  écriture : `artifacts:list` sur une conversation réelle (feuille
  `listerArtefactsConversation`), `artifact:versions` sur sa clé (feuille
  `listerVersionsArtefact`), `artifact:retry` sur un id inconnu (feuille
  `lireLigneArtefact`, refus « Artefact introuvable »), gardes sans id et
  conversation inconnue. Les chemins d'écriture ne sont pas exercés par la
  sonde : corps verbatim, dits dans `p5i-verifs.txt`.

### D. Suite

Reste, par taille : `runAiStudio` 48, `buildSettings` 36, `main` (webchat/driver)
36, `main` (preuve-debat-parallele) 35, `runWebchatTurn` 34, `runZai` 34,
`testZaiSurface` 30 (au seuil). Hors périmètre : `startFakeGateway` 56.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 56 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (175)" in txt:
    raise SystemExit("entree 175 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (174) |"):
        index = i
if index is None:
    raise SystemExit("ligne (174) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (174) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (175) | **P5-i — la fabrique des artefacts du store : 49 → 1 (dix-sept feuilles)** (neuvième lot du chantier "
    "SERVICE, patron P5-d). **Chirurgie** calculée (`p5i_store_artifacts_feuilles.py`) : membres isolés par équilibre "
    "d'accolades, docblocks ET commentaires de section emportés avec leur méthode, accolade du CORPS trouvée en ignorant les "
    "types de retour, corps copié tel quel ; 17 feuilles `this: Store` de 1 à 14 ; écart dit avec le gabarit P5-h : le dernier "
    "membre se termine par `}` sans virgule, le séparateur l'accepte en fin de bloc seulement. **Preuves** (`p5i-verifs.txt`, "
    "`p5i-sonde.txt`, `p5i-suite.txt`, `p5i-preuve-verbatim.txt`) : rejeu sur `git show HEAD:…store-artifacts.ts` (491 lignes "
    "identiques, 100 % CRLF) ; GROSSIES 0, BAISSES 1, NOUVELLES 17 ; fichier 49 → 14 ; zone SERVICE 635 fonctions, 7 au-dessus "
    "de 30 (dont startFakeGateway 56, hors périmètre) contre 24 au début du chantier P5 ; tsc ×3, eslint identique au HEAD, "
    "Vitest 144/144, suite 24/38 avec les 13 mêmes noms d'échec ; pile relancée, sonde socket RÉELLE 10/10 sans écriture "
    "(`artifacts:list`, `artifact:versions`, `artifact:retry` refusé sur id inconnu). Aucune source d'interface touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (175) inseree apres (174)")

README = DOCS / "README.md"
txt = lit(README)
if "p5i_store_artifacts_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = (
    "  `p5h_store_fabriques_feuilles.py` + `preuve_p5h_verbatim.py` (P5-h 04/12 — les deux\n"
    "  dernieres fabriques du store (conversations 40, messages 41) en 14 feuilles `this: Store`).\r\n"
)
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5i_store_artifacts_feuilles.py` + `preuve_p5i_verbatim.py` (P5-i 04/12 — la fabrique des\r\n"
    "  artefacts du store (buildArtifacts 49) en 17 feuilles `this: Store`, dernier membre sans virgule ;\r\n"
    "  preuve par rejeu ; sonde socket reelle, 10 verifications sans ecriture).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-i ajoutee (3 lignes)")
